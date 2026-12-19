import { diaChiGoc } from "@/lib/dia-chi-goc";

// Nhúng JSON-LD cho công cụ tìm kiếm; mã hóa dấu "<" để nội dung không thoát khỏi thẻ script.
export default function DuLieuCauTruc({ duLieu }: { duLieu: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(duLieu).replace(/</g, "\\u003c") }} />;
}

// Khai báo đường dẫn từ trang chủ tới trang hiện tại theo từng cặp tên, đường dẫn.
export async function DuongDanCauTruc({ muc }: { muc: [ten: string, duongDan: string][] }) {
  const goc = await diaChiGoc();
  return <DuLieuCauTruc duLieu={{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Trang chủ", "/"], ...muc].map(([name, duongDan], index) => ({
      "@type": "ListItem", position: index + 1, name, item: goc + duongDan,
    })),
  }} />;
}
