import type { MetadataRoute } from "next";
import { diaChiGoc } from "@/lib/dia-chi-goc";

// Khu quản trị dùng thẻ noindex nên không chặn ở đây; nếu chặn, công cụ tìm kiếm không đọc được thẻ đó.
export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/anh-mo-ta/", "/api/anh-san-pham/", "/api/banner/"], disallow: ["/tai-khoan", "/gio-hang", "/lich-su-don-hang", "/api/"] },
    sitemap: `${await diaChiGoc()}/sitemap.xml`,
  };
}
