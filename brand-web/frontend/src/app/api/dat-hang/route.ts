import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getAccount } from "@/app/actions";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { guiThongBaoEmail } from "@/lib/thong-bao-email";
import { guiThongBaoZalo } from "@/lib/thong-bao-zalo";
import { soanThongBao } from "@/lib/noi-dung-thong-bao";
import { layBacBaoGia } from "@/models/bac-bao-gia";
import { giaTheoQuyCach, tinhDonGiaBaoGia } from "@/models/bao-gia";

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
      accountToken?:unknown;
      companyName?:unknown;
      contactName?:unknown;
      phone?:unknown;
      email?:unknown;
      address?:unknown;
      note?:unknown;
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
    if (items.some((item)=>!item || typeof item.id!=="string" || !/^san-pham\/\d+(?:\/bien-the\/\d+)?$/.test(item.id) || !Number.isSafeInteger(item.quantity) || item.quantity<1 || item.quantity>999999 || !Number.isSafeInteger(item.unitPrice) || item.unitPrice<=0)) {
      return NextResponse.json({error:"Giỏ hàng chứa sản phẩm hoặc số lượng không hợp lệ."},{status:400});
    }
    const subtotal=items.reduce((sum,item)=>sum+item.quantity*item.unitPrice,0);
    if (!Number.isSafeInteger(subtotal) || subtotal>Number.MAX_SAFE_INTEGER) {
      return NextResponse.json({error:"Tổng giá trị đơn hàng vượt giới hạn."},{status:400});
    }

    const token = body.accountToken;
    const account = typeof token === "string" && token.length <= 128 ? await getAccount(token) : null;
    if (token != null && !account) {
      return NextResponse.json({error:"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."},{status:401});
    }
    const connection=await db.getConnection();
    let orderCode="";
    try {
      await connection.beginTransaction();
      orderCode=`DK${randomBytes(6).toString("hex").toUpperCase()}`;
      const [orderResult]=await connection.execute<ResultSetHeader>(
        `INSERT INTO orders
          (order_code,user_id,company_name,contact_name,phone,email,shipping_address,note,subtotal_vnd,shipping_fee_vnd,total_vnd,status,created_at,updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,0,?,'pending_confirmation',NOW(),NOW())`,
        [orderCode,account?.id ?? null,companyName||contactName,contactName,phone,email||account?.email||null,address,note||null,subtotal,subtotal],
      );
      const orderId=orderResult.insertId;
      const tiers=await layBacBaoGia([...new Set(items.map((item)=>Number(item.id.split("/")[1])))]);

      for (const item of items) {
        // Chốt quy cách và giá từ danh mục để tổng đơn luôn khớp các dòng lịch sử.
        const [,productId,,variantId] = item.id.split("/");
        const [products] = await connection.execute<RowDataPacket[]>(
          `SELECT p.name,v.name AS variant_name,COALESCE(v.sku,p.sku) AS sku,
                  COALESCE(NULLIF(v.unit,''),p.unit) AS unit,
                  p.pricing_mode,p.price_vnd,p.sale_price_vnd,
                  v.pricing_mode AS variant_mode,v.price_vnd AS variant_price
           FROM products p LEFT JOIN product_variants v ON v.product_id=p.id AND v.id=? AND v.status='published'
           WHERE p.id=? AND p.status='published' AND (? IS NULL OR v.id IS NOT NULL)`,
          [variantId ?? null, productId, variantId ?? null],
        );
        const product = products[0];
        const price = product && giaTheoQuyCach({
          pricing_mode: product.pricing_mode,
          price_vnd: product.price_vnd,
          sale_price_vnd: product.sale_price_vnd,
          quote_base_price_vnd: null,
          quote_tiers: tiers.get(Number(productId)) ?? [],
        }, product.variant_mode ? { pricing_mode: product.variant_mode, price_vnd: product.variant_price } : null);
        if (!price || price.basePrice === null
          || tinhDonGiaBaoGia(price.basePrice, item.quantity, price.tiers).unitPrice !== item.unitPrice) {
          await connection.rollback();
          return NextResponse.json({error:"Sản phẩm hoặc giá đã thay đổi. Vui lòng kiểm tra lại giỏ hàng."},{status:409});
        }
        const name = [product.name, product.variant_name].filter(Boolean).join(" · ").slice(0,220);
        item.name = name;
        item.sku = product.sku;
        item.unit = product.unit;
        const lineTotal=item.quantity*item.unitPrice;
        await connection.execute(
          `INSERT INTO order_items
            (order_id,product_id,sku_snapshot,name_snapshot,unit_snapshot,quantity,unit_price_vnd,line_total_vnd,created_at)
           VALUES (?,?,?,?,?,?, ?,?,NOW())`,
          [orderId,productId,product.sku,name,product.unit,item.quantity,item.unitPrice,lineTotal],
        );
      }
      await connection.execute(
        `INSERT INTO payments
          (order_id,method,status,amount_vnd,reference_code,created_at,updated_at)
         VALUES (?,'cod','unpaid',?,?,NOW(),NOW())`,
        [orderId,subtotal,orderCode],
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    const thongBao = soanThongBao({
      kind: "order", code: orderCode, items, subtotal, note,
      contact: { name: contactName, phone, company: companyName, email: email || account?.email, address },
    });
    const [zalo,emailNotification]=await Promise.all([
      guiThongBaoZalo(thongBao.text),
      guiThongBaoEmail(thongBao),
    ]);
    if (zalo.error) console.error("Thông báo đơn hàng qua Zalo thất bại:",zalo.error);
    if (!zalo.configured) console.warn("Chưa cấu hình ZALO_BOT_TOKEN và ZALO_CHAT_ID; đơn hàng đã được lưu nhưng chưa gửi Zalo.");
    if (emailNotification.error) console.error(`Thông báo đơn hàng qua email thất bại (${orderCode}):`,emailNotification.error);
    if (!emailNotification.configured) console.warn(`Đơn hàng ${orderCode} đã được lưu nhưng chưa gửi email:`,emailNotification.error);
    return NextResponse.json({ok:true,orderCode,emailSent:emailNotification.sent,emailConfigured:emailNotification.configured,zaloSent:zalo.sent,zaloConfigured:zalo.configured});
  } catch (error) {
    console.error("Không thể tạo đơn hàng:",error);
    return NextResponse.json({error:"Không thể tạo đơn hàng lúc này. Vui lòng thử lại."},{status:500});
  }
}
