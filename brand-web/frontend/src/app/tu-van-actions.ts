"use server";

import nodemailer from "nodemailer";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { guiThongBaoZalo } from "@/lib/thong-bao-zalo";
import { getAccount } from "@/app/actions";

type Consultation = { id: number; name: string; phone: string; address: string | null; email: string | null; message: string | null; status: string; email_status: string; email_error: string | null; created_at: string };
const plain = <T,>(value: unknown): T => JSON.parse(JSON.stringify(value)) as T;
const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

function mailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) return null;
  return nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === "true", auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } });
}

export async function submitConsultation(data: { name?: string; phone?: string; address?: string; email?: string; message?: string; accountToken?: string }) {
  const profile = data.accountToken ? await getAccount(data.accountToken) : null;
  if (data.accountToken && !profile) return { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  const name = text(profile?.name || data.name, 120), phone = text(profile?.phone || data.phone, 30),
    address = text(profile?.address || data.address, 500), email = text(data.email || profile?.email, 190).toLowerCase() || null,
    message = text(data.message, 3000);
  if (!name || name.length < 2 || !phone || phone.length < 8) return { error: "Vui lòng nhập họ tên và số điện thoại hợp lệ." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Email chưa đúng định dạng." };
  const [created] = await db.execute<ResultSetHeader>("INSERT INTO consultation_requests (name,phone,address,email,message) VALUES (?,?,?,?,?)", [name, phone, address || null, email, message || null]);
  const nhuCau = (message || "Chưa ghi nội dung")
    .split(/\r?\n/)
    .map((dong) => dong.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 2500);
  const zalo = await guiThongBaoZalo([
    `BÁO GIÁ / TƯ VẤN MỚI · TV${created.insertId}`,
    `Tên khách hàng: ${name}`,
    `Số điện thoại: ${phone}`,
    `Địa chỉ: ${address || "Chưa cung cấp"}`,
    "",
    "Thông tin báo giá:",
    nhuCau,
    "",
    "Vui lòng liên hệ khách hàng để tư vấn và gửi báo giá.",
  ].join("\n"));
  if (zalo.error) console.error("Thông báo yêu cầu tư vấn qua Zalo thất bại:", zalo.error);
  if (!zalo.configured) console.warn("Chưa cấu hình ZALO_BOT_TOKEN và ZALO_CHAT_ID; yêu cầu tư vấn đã được lưu nhưng chưa gửi Zalo.");
  const transport = mailer();
  if (!transport) return { ok: true, emailSent: false, zaloSent: zalo.sent, zaloConfigured: zalo.configured, message: "Đã tiếp nhận thông tin. Bộ phận tư vấn sẽ liên hệ lại sớm." };
  try {
    const to = process.env.CONSULTATION_TO || process.env.SMTP_USER!;
    await transport.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, replyTo: email || undefined, subject: `Yêu cầu tư vấn mới từ ${name}`, text: `Họ và tên: ${name}\nSố điện thoại: ${phone}\nĐịa chỉ: ${address || "Chưa cung cấp"}\nEmail: ${email || "Không cung cấp"}\n\nThông tin báo giá:\n${message || "Chưa có nội dung"}\n\nVui lòng liên hệ khách hàng để tư vấn và gửi báo giá.` });
    await db.execute("UPDATE consultation_requests SET email_status='sent' WHERE id=?", [created.insertId]);
    return { ok: true, emailSent: true, zaloSent: zalo.sent, zaloConfigured: zalo.configured, message: "Đã gửi yêu cầu. Đan Khuê sẽ liên hệ lại sớm." };
  } catch (error) {
    const reason = error instanceof Error ? error.message.slice(0, 500) : "Không xác định";
    await db.execute("UPDATE consultation_requests SET email_status='failed', email_error=? WHERE id=?", [reason, created.insertId]);
    return { ok: true, emailSent: false, zaloSent: zalo.sent, zaloConfigured: zalo.configured, message: "Đã lưu yêu cầu, nhưng email chưa gửi được. Đan Khuê sẽ kiểm tra và liên hệ lại." };
  }
}

export async function listConsultations(token: string): Promise<Consultation[]> {
  const account = await getAccount(token);
  if (!account || !["admin", "editor"].includes(account.role)) throw new Error("Bạn không có quyền xem yêu cầu tư vấn.");
  const [rows] = await db.execute<RowDataPacket[]>("SELECT id,name,phone,address,email,message,status,email_status,email_error,created_at FROM consultation_requests ORDER BY created_at DESC LIMIT 200");
  return plain<Consultation[]>(rows);
}

export async function replyConsultation(token: string, id: number, subject: string, html: string) {
  const account = await getAccount(token);
  if (!account || !["admin", "editor"].includes(account.role)) throw new Error("Bạn không có quyền gửi thư.");
  const [rows] = await db.execute<RowDataPacket[]>("SELECT name,email FROM consultation_requests WHERE id=? LIMIT 1", [id]);
  const recipient = rows[0]; if (!recipient?.email) throw new Error("Yêu cầu này chưa có email người nhận.");
  const transport = mailer(); if (!transport) throw new Error("Chưa cấu hình SMTP. Hãy bổ sung SMTP_HOST, SMTP_USER và SMTP_PASSWORD.");
  await transport.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: recipient.email, subject: text(subject, 180) || "Phản hồi yêu cầu tư vấn", html: html.slice(0, 30000), text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() });
  await db.execute("UPDATE consultation_requests SET status='processing', updated_at=NOW() WHERE id=?", [id]);
  return { ok: true };
}
