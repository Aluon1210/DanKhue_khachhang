import { NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { guiThongBaoZalo } from "@/lib/thong-bao-zalo";

type CartInput = {
  id:string;
  name:string;
  sku?:string;
  unit?:string;
  quantity:number;
  unitPrice:number;
};

function clean(value:unknown,max:number) {
  return typeof value==="string" ? value.trim().slice(0,max) : "";
}

export async function POST(request:Request) {
  try {
    const body=await request.json() as {
      companyName?:unknown;
      contactName?:unknown;
      phone?:unknown;
      email?:unknown;
      address?:unknown;
      note?:unknown;
      paymentMethod?:unknown;
      items?:unknown;
    };
    const companyName=clean(body.companyName,180);
    const contactName=clean(body.contactName,120);
    const phone=clean(body.phone,32);
    const email=clean(body.email,190);
    const address=clean(body.address,1000);
    const note=clean(body.note,1000);
    if (!contactName || !phone || !address) {
      return NextResponse.json({error:"Vui lòng nhập đầy đủ thông tin giao hàng."},{status:400});
    }
    if (!/^(0|\+84)[0-9]{8,10}$/.test(phone)) {
      return NextResponse.json({error:"Số điện thoại chưa đúng định dạng."},{status:400});
    }
    if (!Array.isArray(body.items) || body.items.length===0 || body.items.length>100) {
      return NextResponse.json({error:"Giỏ hàng không hợp lệ."},{status:400});
    }
    const items=body.items as CartInput[];
    if (items.some((item)=>!item || typeof item.name!=="string" || !Number.isSafeInteger(item.quantity) || item.quantity<1 || item.quantity>999999 || !Number.isSafeInteger(item.unitPrice) || item.unitPrice<=0)) {
      return NextResponse.json({error:"Giỏ hàng chứa sản phẩm hoặc số lượng không hợp lệ."},{status:400});
    }
    const subtotal=items.reduce((sum,item)=>sum+item.quantity*item.unitPrice,0);
    if (!Number.isSafeInteger(subtotal) || subtotal>Number.MAX_SAFE_INTEGER) {
      return NextResponse.json({error:"Tổng giá trị đơn hàng vượt giới hạn."},{status:400});
    }

    const connection=await db.getConnection();
    let orderCode="";
    try {
      await connection.beginTransaction();
      orderCode=`DK${Date.now().toString().slice(-10)}`;
      const [orderResult]=await connection.execute<ResultSetHeader>(
        `INSERT INTO orders
          (order_code,cart_id,company_name,contact_name,phone,email,shipping_address,note,subtotal_vnd,shipping_fee_vnd,total_vnd,status,created_at,updated_at)
         VALUES (?,NULL,?,?,?,?,?,?,?,0,?,'pending_confirmation',NOW(),NOW())`,
        [orderCode,companyName||contactName,contactName,phone,email||null,address,note||null,subtotal,subtotal],
      );
      const orderId=orderResult.insertId;

      for (const item of items) {
        const productMatch=item.id.match(/^san-pham\/(\d+)/);
        const productId=productMatch ? Number(productMatch[1]) : null;
        const sku=item.sku?.trim().slice(0,80) || "CHUA-CAP-NHAT";
        const name=item.name.trim().slice(0,220);
        const unit=item.unit?.trim().slice(0,50) || "don vi";
        const lineTotal=item.quantity*item.unitPrice;
        if (productId) {
          const [products]=await connection.execute<RowDataPacket[]>(`SELECT id FROM products WHERE id=? LIMIT 1`,[productId]);
          if (!products.length) continue;
        }
        await connection.execute(
          `INSERT INTO order_items
            (order_id,product_id,sku_snapshot,name_snapshot,unit_snapshot,quantity,unit_price_vnd,line_total_vnd,created_at)
           VALUES (?,?,?,?,?,?, ?,?,NOW())`,
          [orderId,productId,sku,name,unit,item.quantity,item.unitPrice,lineTotal],
        );
      }
      await connection.execute(
        `INSERT INTO payments
          (order_id,method,status,amount_vnd,reference_code,created_at,updated_at)
         VALUES (?,'${body.paymentMethod==="transfer"?"bank_transfer":"cod"}','${body.paymentMethod==="transfer"?"pending":"unpaid"}',?,?,NOW(),NOW())`,
        [orderId,subtotal,orderCode],
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    const danhSachSanPham=items.slice(0,4).map((item)=>
      `${item.name.trim().slice(0,55)} × ${item.quantity}`,
    ).join("\n");
    const themSanPham=items.length>4 ? `\n+${items.length-4} sản phẩm` : "";
    const thongBao=[
      `ĐƠN MỚI · ${orderCode} · CHỜ XÁC NHẬN`,
      `${contactName} · ${phone}`,
      `ĐC: ${address}`,
      `${items.length} sản phẩm · ${new Intl.NumberFormat("vi-VN").format(subtotal)} ₫`,
      danhSachSanPham+themSanPham,
    ].join("\n");
    const zalo=await guiThongBaoZalo(thongBao);
    if (zalo.error) console.error("Thông báo đơn hàng qua Zalo thất bại:",zalo.error);
    if (!zalo.configured) console.warn("Chưa cấu hình ZALO_BOT_TOKEN và ZALO_CHAT_ID; đơn hàng đã được lưu nhưng chưa gửi Zalo.");
    return NextResponse.json({ok:true,orderCode,zaloSent:zalo.sent,zaloConfigured:zalo.configured});
  } catch (error) {
    console.error("Không thể tạo đơn hàng:",error);
    return NextResponse.json({error:"Không thể tạo đơn hàng lúc này. Vui lòng thử lại."},{status:500});
  }
}
