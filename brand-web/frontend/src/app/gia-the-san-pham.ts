// Cùng quy tắc hiển thị giá trên mọi danh sách sản phẩm.
export function giaTheSanPham(product: {
  pricing_mode: "fixed" | "quote";
  price_vnd: number | null;
  sale_price_vnd: number | null;
  unit: string | null;
}): Pick<DuLieuTheSanPham, "description" | "priceDetails"> {
  const coGia = product.pricing_mode === "fixed" && product.price_vnd !== null;
  const tien = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
  return {
    description: product.pricing_mode === "quote" ? "Báo giá" : coGia ? null : "Giá cần xác nhận",
    priceDetails: coGia ? {
      listPrice: `${tien.format(product.price_vnd!)} ₫`,
      salePrice: product.sale_price_vnd === null ? null : `${tien.format(product.sale_price_vnd)} ₫`,
      unit: product.unit || null,
    } : null,
  };
}
import type { DuLieuTheSanPham } from "./the-san-pham";

