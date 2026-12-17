import "server-only";

import nodemailer from "nodemailer";

type TepEmail = {
  filename: string;
  content: Buffer;
  contentType?: string;
};

type ThongBaoEmail = {
  subject: string;
  text: string;
  to?: string;
  replyTo?: string;
  html?: string;
  attachments?: TepEmail[];
};

export type KetQuaEmail = {
  configured: boolean;
  sent: boolean;
  error?: string;
};

export async function guiThongBaoEmail({ subject, text, to: recipient, replyTo, html, attachments }: ThongBaoEmail): Promise<KetQuaEmail> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  const to = recipient?.trim() || process.env.SMTP_TO?.trim() || process.env.CONSULTATION_TO?.trim() || user;
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !password || !to) {
    return {
      configured: false,
      sent: false,
      error: "Thiếu SMTP_HOST, SMTP_USER, SMTP_PASSWORD hoặc địa chỉ email nhận.",
    };
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { configured: false, sent: false, error: "SMTP_PORT không hợp lệ." };
  }

  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE?.trim().toLowerCase() === "true",
      auth: { user, pass: password },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 15000,
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM?.trim() || user,
      to,
      subject: subject.replace(/[\r\n]+/g, " ").trim().slice(0, 180),
      text,
      ...(replyTo ? { replyTo } : {}),
      ...(html ? { html: html.slice(0, 30000) } : {}),
      ...(attachments?.length ? { attachments } : {}),
    });
    return { configured: true, sent: true };
  } catch (error) {
    return {
      configured: true,
      sent: false,
      error: error instanceof Error ? error.message.slice(0, 500) : "Không gửi được email do lỗi không xác định.",
    };
  }
}
