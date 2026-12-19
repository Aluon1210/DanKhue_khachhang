import { headers } from "next/headers";

// Địa chỉ gốc của website: ưu tiên SITE_URL, nếu trống thì lấy theo tên miền của yêu cầu.
export async function diaChiGoc() {
  const configured = URL.parse(process.env.SITE_URL ?? "");
  if (configured) return configured.origin;
  const requestHeaders = await headers();
  const protocol = requestHeaders.get("x-forwarded-proto") === "https" ? "https" : "http";
  return `${protocol}://${requestHeaders.get("host") ?? "localhost:3000"}`;
}
