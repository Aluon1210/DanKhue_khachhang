"use server";

import type { ContentTable, TDocumentDefinitions } from "pdfmake/interfaces";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { guiThongBaoEmail } from "@/lib/thong-bao-email";
import { guiThongBaoZalo, guiTepZalo } from "@/lib/thong-bao-zalo";
import { soanThongBao } from "@/lib/noi-dung-thong-bao";
import { readQuoteMessage } from "./(khach-hang)/lich-su-don-hang/noi-dung-bao-gia";
import { getAccount } from "@/app/actions";

type Consultation = { id: number; name: string; phone: string; address: string | null; email: string | null; message: string | null; status: string; email_status: string; email_error: string | null; viewed_at: string | null; created_at: string };
type QuoteItem = { name?: string; sku?: string; unit?: string; quantity?: number; variantName?: string; unitPrice?: number };
const plain = <T,>(value: unknown): T => JSON.parse(JSON.stringify(value)) as T;
const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

async function createQuotePdf(name: string, phone: string, address: string, email: string | null, items: QuoteItem[]) {
  if (!items.length) return null;
  const { default: pdfMake } = await import("pdfmake");
  const { default: fonts } = await import("pdfmake/build/vfs_fonts");
  const regular = fonts["Roboto-Regular.ttf"];
  const medium = fonts["Roboto-Medium.ttf"];
  if (typeof regular !== "string" || typeof medium !== "string") throw new Error("Thiếu phông chữ cho báo giá.");
  pdfMake.setFonts({
    Roboto: {
      normal: Buffer.from(regular, "base64"),
      bold: Buffer.from(medium, "base64"),
    },
  });
  const money = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
  const date = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  const rows: ContentTable["table"]["body"] = [
    [
      { text: "STT", bold: true, color: "#ffffff", fillColor: "#030382", alignment: "center" as const },
      { text: "Sản phẩm", bold: true, color: "#ffffff", fillColor: "#030382" },
      { text: "Quy cách", bold: true, color: "#ffffff", fillColor: "#030382" },
      { text: "Số lượng", bold: true, color: "#ffffff", fillColor: "#030382", alignment: "right" as const },
      { text: "Đơn giá", bold: true, color: "#ffffff", fillColor: "#030382", alignment: "right" as const },
    ],
    ...items.map((item, index) => {
      const quantity = Number.isSafeInteger(item.quantity) ? item.quantity as number : 0;
      const unitPrice = Number.isSafeInteger(item.unitPrice) && (item.unitPrice as number) > 0 ? item.unitPrice as number : null;
      return [
        { text: String(index + 1), alignment: "center" as const, bold: true, color: "#030382" },
        { text: `${item.name || "Sản phẩm chưa có tên"}${item.sku ? `\nSKU: ${item.sku}` : ""}`, bold: true },
        { text: item.variantName || item.unit || "Chưa xác nhận", fontSize: 9 },
        { text: `${money.format(quantity)} ${item.unit || "đơn vị"}`, alignment: "right" as const },
        { text: unitPrice === null ? "Chờ xác nhận" : `${money.format(unitPrice)} ₫`, alignment: "right" as const },
      ];
    }),
  ];
  const document: TDocumentDefinitions = {
    pageSize: "A4",
    pageMargins: [36, 34, 36, 44],
    info: { title: "Phiếu yêu cầu báo giá", author: "Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê" },
    defaultStyle: { fontSize: 9.5, color: "#030382" },
    content: [
      { text: "ĐAN KHUÊ", bold: true, fontSize: 18, color: "#030382", margin: [0, 0, 0, 4] },
      { text: "PHIẾU YÊU CẦU BÁO GIÁ", bold: true, fontSize: 16, margin: [0, 12, 0, 2] },
      { text: `Ngày lập: ${date}`, fontSize: 9, alignment: "right", margin: [0, 0, 0, 12] },
      { text: "Thông tin liên hệ", bold: true, margin: [0, 0, 0, 6] },
      { text: `Người liên hệ: ${name}\nSố điện thoại: ${phone}\nEmail: ${email || "Chưa cung cấp"}\nNơi nhận: ${address || "Chưa cung cấp"}`, margin: [0, 0, 0, 16] },
      {
        table: { headerRows: 1, keepWithHeaderRows: 1, widths: [28, "*", 110, 72, 76], body: rows },
        layout: "lightHorizontalLines",
      },
      { text: "Tài liệu này là phiếu yêu cầu, chưa phải báo giá hoặc xác nhận đơn hàng. Đan Khuê sẽ liên hệ xác nhận quy cách, giá, số lượng và giao nhận.", fontSize: 8, margin: [0, 18, 0, 0] },
    ],
  };
  return pdfMake.createPdf(document).getBuffer();
}

export async function submitConsultation(data: {
  kind?: "quote" | "consultation";
  name?: string; phone?: string; address?: string; email?: string;
  company?: string; note?: string; message?: string; accountToken?: string; items?: QuoteItem[];
}) {
  const profile = data.accountToken ? await getAccount(data.accountToken) : null;
  if (data.accountToken && !profile) return { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  const name = text(profile?.name || data.name, 120), phone = text(profile?.phone || data.phone, 30),
    address = text(profile?.address || data.address, 500), email = text(data.email || profile?.email, 190).toLowerCase() || null,
    message = text(data.message, 3000);
  if (!name || name.length < 2 || !phone || phone.length < 8) return { error: "Vui lòng nhập họ tên và số điện thoại hợp lệ." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Email chưa đúng định dạng." };
  const [created] = await db.execute<ResultSetHeader>("INSERT INTO consultation_requests (user_id,name,phone,address,email,message) VALUES (?,?,?,?,?,?)", [profile?.id ?? null, name, phone, address || null, email, message || null]);
  const requestCode = `TV${created.insertId}`;
  const quoteItems = Array.isArray(data.items)
    ? data.items.filter((item) => item && typeof item.name === "string").slice(0, 100)
    : [];
  const hasProductList = quoteItems.length > 0;
  // Biểu mẫu cũ có thể chỉ gửi bản mô tả đã định dạng.
  const legacyQuote = data.kind === undefined ? readQuoteMessage(message) : null;
  const isQuote = data.kind === "quote" || (data.kind === undefined && (hasProductList || !!legacyQuote));
  const company = text(data.company, 180) || legacyQuote?.description.match(/^Doanh nghiệp(?: \/ đơn vị)?: (.+)$/m)?.[1];
  const contact = { name, phone, email, address, company };
  const notification = isQuote
    ? soanThongBao({
        kind: "quote", code: requestCode, contact,
        items: hasProductList ? quoteItems : (legacyQuote?.items ?? []).map(item => ({
          name: item.category || item.name, sku: item.sku, quantity: item.quantity,
          variantName: item.category ? item.name : item.specification,
        })),
        note: text(data.note ?? legacyQuote?.note, 3000),
      })
    : soanThongBao({ kind: "consultation", code: requestCode, contact, note: message });
  let pdfBuffer: Buffer | null = null;
  if (hasProductList) {
    try {
      pdfBuffer = await createQuotePdf(name, phone, address || "", email, quoteItems);
      if (!pdfBuffer) console.error(`Không tạo được PDF báo giá cho ${requestCode}.`);
    } catch (error) {
      console.error(`Không tạo được PDF báo giá cho ${requestCode}:`, error);
    }
  }
  const pdfFileName = `yeu-cau-bao-gia-${requestCode}.pdf`;
  const zalo = hasProductList && pdfBuffer
    ? await guiTepZalo(notification.text, new Blob([new Uint8Array(pdfBuffer)], { type: "application/pdf" }), pdfFileName)
    : await guiThongBaoZalo(notification.text);
  const zaloPdfSent = hasProductList && Boolean(pdfBuffer) && zalo.documentSent === true;
  if (zalo.error) console.error(`Thông báo yêu cầu tư vấn qua Zalo thất bại (${requestCode}):`, zalo.error);
  if (!zalo.configured) console.warn(`Chưa cấu hình ZALO_BOT_TOKEN và ZALO_CHAT_ID; yêu cầu ${requestCode} đã được lưu nhưng chưa gửi Zalo.`);
  const mail = await guiThongBaoEmail({
    ...notification,
    replyTo: email || undefined,
    ...(hasProductList && pdfBuffer ? { attachments: [{ filename: pdfFileName, content: pdfBuffer, contentType: "application/pdf" }] } : {}),
  });
  if (mail.error) console.error(`Thông báo yêu cầu tư vấn qua email thất bại (${requestCode}):`, mail.error);
  if (!mail.configured) console.warn(`Yêu cầu ${requestCode} đã được lưu nhưng chưa gửi email:`, mail.error);
  if (!mail.configured) return {
    ok: true,
    requestCode,
    emailSent: false,
    emailConfigured: false,
    zaloSent: zalo.sent,
    zaloConfigured: zalo.configured,
    zaloDocumentSent: zaloPdfSent,
    message: hasProductList
      ? !pdfBuffer
        ? `Đã tiếp nhận yêu cầu báo giá nhưng chưa tạo được PDF; email chưa cấu hình.${zalo.sent ? " Tin nhắn Zalo đã gửi." : " Zalo chưa gửi được thông báo."}`
        : zaloPdfSent
          ? "Đã tiếp nhận yêu cầu báo giá. Email chưa được cấu hình; PDF đã gửi qua Zalo."
          : zalo.sent
            ? "Đã tiếp nhận yêu cầu báo giá. Email chưa cấu hình; tin nhắn Zalo đã gửi nhưng chưa đính kèm được PDF."
            : "Đã tiếp nhận yêu cầu báo giá nhưng email chưa cấu hình và Zalo chưa gửi được PDF."
      : `Đã tiếp nhận thông tin. ${zalo.sent ? "Thông báo Zalo đã gửi." : "Thông báo Zalo chưa gửi được."} Bộ phận tư vấn sẽ liên hệ lại sớm.`,
  };

  if (mail.sent) {
    await db.execute("UPDATE consultation_requests SET email_status='sent' WHERE id=?", [created.insertId]);
    return {
      ok: true,
      requestCode,
      emailSent: true,
      emailConfigured: true,
      zaloSent: zalo.sent,
      zaloConfigured: zalo.configured,
      zaloDocumentSent: zaloPdfSent,
      message: hasProductList
        ? !pdfBuffer
          ? "Đã gửi yêu cầu báo giá qua email nhưng chưa tạo được PDF."
          : zaloPdfSent
            ? "Đã gửi yêu cầu báo giá kèm PDF qua email và Zalo."
            : zalo.sent
              ? "Đã gửi yêu cầu báo giá kèm PDF qua email; tin nhắn Zalo đã gửi nhưng chưa đính kèm được PDF."
              : "Đã gửi yêu cầu báo giá kèm PDF qua email; Zalo chưa gửi được thông báo."
        : `Đã gửi yêu cầu qua email. ${zalo.sent ? "Thông báo Zalo đã gửi." : "Thông báo Zalo chưa gửi được."} Đan Khuê sẽ liên hệ lại sớm.`,
    };
  }
  const reason = mail.error || "Không gửi được email do lỗi không xác định.";
  await db.execute("UPDATE consultation_requests SET email_status='failed', email_error=? WHERE id=?", [reason, created.insertId]);
  return {
    ok: true,
    requestCode,
    emailSent: false,
    emailConfigured: true,
    zaloSent: zalo.sent,
    zaloConfigured: zalo.configured,
    zaloDocumentSent: zaloPdfSent,
    message: hasProductList
      ? zaloPdfSent
        ? "Đã lưu yêu cầu báo giá nhưng email chưa gửi được; PDF đã gửi qua Zalo."
        : zalo.sent
          ? "Đã lưu yêu cầu báo giá nhưng email chưa gửi được; tin nhắn Zalo đã gửi nhưng chưa đính kèm được PDF."
        : !pdfBuffer
          ? "Đã lưu yêu cầu báo giá nhưng email chưa gửi được và chưa tạo được PDF."
          : "Đã lưu yêu cầu báo giá nhưng email và Zalo chưa gửi được PDF."
      : `Đã lưu yêu cầu, nhưng email chưa gửi được. ${zalo.sent ? "Thông báo Zalo đã gửi." : "Thông báo Zalo chưa gửi được."} Đan Khuê sẽ kiểm tra và liên hệ lại.`,
  };
}

export async function listConsultations(token: string): Promise<Consultation[]> {
  const account = await getAccount(token);
  if (!account || !["admin", "editor"].includes(account.role)) throw new Error("Bạn không có quyền xem yêu cầu tư vấn.");
  const [rows] = await db.execute<RowDataPacket[]>("SELECT id,name,phone,address,email,message,status,email_status,email_error,viewed_at,created_at FROM consultation_requests ORDER BY created_at DESC LIMIT 200");
  return plain<Consultation[]>(rows);
}

export async function markConsultationViewed(token: string, id: number) {
  const account = await getAccount(token);
  if (!account || !["admin", "editor"].includes(account.role)) throw new Error("Bạn không có quyền xem yêu cầu tư vấn.");
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Yêu cầu tư vấn không hợp lệ.");
  await db.execute("UPDATE consultation_requests SET viewed_at=COALESCE(viewed_at,NOW()) WHERE id=?", [id]);
}

export async function replyConsultation(token: string, id: number, subject: string, html: string) {
  const account = await getAccount(token);
  if (!account || !["admin", "editor"].includes(account.role)) throw new Error("Bạn không có quyền gửi thư.");
  const [rows] = await db.execute<RowDataPacket[]>("SELECT name,email FROM consultation_requests WHERE id=? LIMIT 1", [id]);
  const recipient = rows[0]; if (!recipient?.email) throw new Error("Yêu cầu này chưa có email người nhận.");
  const mail = await guiThongBaoEmail({
    subject: text(subject, 180) || "Phản hồi yêu cầu tư vấn",
    to: recipient.email,
    text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    html,
  });
  if (!mail.configured) throw new Error("Chưa cấu hình SMTP. Hãy bổ sung SMTP_HOST, SMTP_USER và SMTP_PASSWORD.");
  if (!mail.sent) throw new Error(`Không gửi được email trả lời: ${mail.error || "Lỗi SMTP không xác định."}`);
  await db.execute("UPDATE consultation_requests SET status='processing', email_status='sent', email_error=NULL, viewed_at=COALESCE(viewed_at,NOW()), updated_at=NOW() WHERE id=?", [id]);
  return { ok: true };
}
