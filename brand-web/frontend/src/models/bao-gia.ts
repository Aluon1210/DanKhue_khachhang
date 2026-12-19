export type KieuGiam = "percent" | "amount";
export class LoiBacBaoGia extends Error {}
export type BacBaoGia = {
  quantity_from: number;
  quantity_to: number;
  discount_type: KieuGiam;
  discount_value: number;
};

export type GiaTinhBaoGia = {
  basePrice: number;
  discountType: KieuGiam | null;
  discountValue: number;
  unitPrice: number;
  lineTotal: number;
};

type GiaBienThe = { pricing_mode: string; price_vnd: number | null };
type GiaSanPham = GiaBienThe & {
  sale_price_vnd: number | null;
  quote_base_price_vnd: number | null;
  quote_tiers: BacBaoGia[];
};

// Giá riêng của biến thể được ưu tiên; không có thì theo giá khuyến mãi hoặc niêm yết của sản phẩm.
// Giá nền của sản phẩm lưu theo hình thức cũ chỉ là giá tham khảo, chưa dùng để đặt hàng.
export function giaTheoQuyCach(product: GiaSanPham, variant?: GiaBienThe | null) {
  const productPrice = product.pricing_mode === "fixed" ? product.sale_price_vnd ?? product.price_vnd : null;
  const price = (variant?.pricing_mode === "fixed" ? variant.price_vnd : null) ?? productPrice;
  const basePrice = price ?? product.quote_base_price_vnd;
  return {
    basePrice,
    confirmed: price !== null,
    tiers: basePrice === null ? [] : product.quote_tiers.filter((tier) =>
      tier.discount_type === "percent" || tier.discount_value < basePrice),
  };
}

export function tinhDonGiaBaoGia(giaNen: number, soLuong: number, bacGia: BacBaoGia[]): Omit<GiaTinhBaoGia, "lineTotal"> {
  if (!Number.isSafeInteger(giaNen) || giaNen <= 0 || !Number.isSafeInteger(soLuong) || soLuong < 1 || soLuong > 999999) {
    throw new Error("Giá nền hoặc số lượng không hợp lệ.");
  }
  const tier = bacGia.find((item) => soLuong >= item.quantity_from && soLuong <= item.quantity_to);
  const discountValue = tier?.discount_value ?? 0;
  const unitPrice = tier?.discount_type === "percent"
    ? Math.round(giaNen * (1 - discountValue / 100))
    : giaNen - discountValue;
  return { basePrice: giaNen, discountType: tier?.discount_type ?? null, discountValue, unitPrice };
}

export function chuanHoaBacBaoGia(raw: string, giaNen: number | null): BacBaoGia[] {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new LoiBacBaoGia("Bảng giá theo số lượng không đúng định dạng.");
  }
  if (!Array.isArray(value)) throw new LoiBacBaoGia("Bảng giá theo số lượng không đúng định dạng.");
  if (value.length > 20) throw new LoiBacBaoGia("Mỗi sản phẩm được nhập tối đa 20 bậc giá.");
  if (value.length > 0 && giaNen === null) throw new LoiBacBaoGia("Nhập giá niêm yết trước khi cấu hình bậc giảm theo số lượng.");

  const tiers = value.map((row, index): BacBaoGia => {
    const label = `Bậc ${index + 1}`;
    if (!row || typeof row !== "object") throw new LoiBacBaoGia(`${label} không hợp lệ.`);
    const item = row as Record<string, unknown>;
    if ([item.quantity_from, item.quantity_to].some(quantity => quantity == null || quantity === "")) {
      throw new LoiBacBaoGia(`${label} cần nhập cả số lượng bắt đầu và kết thúc.`);
    }
    const quantity_from = Number(item.quantity_from);
    const quantity_to = Number(item.quantity_to);
    const discount_value = Number(item.discount_value);
    const discount_type = item.discount_type;
    if (!Number.isSafeInteger(quantity_from) || !Number.isSafeInteger(quantity_to) || quantity_from < 1 || quantity_to < quantity_from || quantity_to > 999999) {
      throw new LoiBacBaoGia(`${label} cần khoảng số lượng hợp lệ từ 1 đến 999.999, với số kết thúc lớn hơn hoặc bằng số bắt đầu.`);
    }
    if (discount_type !== "percent" && discount_type !== "amount") throw new LoiBacBaoGia(`${label} cần chọn kiểu giảm theo phần trăm hoặc số tiền.`);
    const hasExcessPrecision = Math.abs(discount_value * 100 - Math.round(discount_value * 100)) > 1e-8;
    if (discount_type === "percent" && (!Number.isFinite(discount_value) || discount_value <= 0 || discount_value > 100 || hasExcessPrecision)) {
      throw new LoiBacBaoGia(`${label} cần mức giảm từ 0,01% đến 100%, tối đa hai chữ số thập phân.`);
    }
    if (discount_type === "amount" && (!Number.isSafeInteger(discount_value) || discount_value <= 0 || giaNen === null || discount_value >= giaNen)) {
      throw new LoiBacBaoGia(`${label} cần mức giảm nguyên dương và nhỏ hơn giá bán.`);
    }
    return { quantity_from, quantity_to, discount_type, discount_value };
  }).sort((a, b) => a.quantity_from - b.quantity_from);

  for (let index = 1; index < tiers.length; index += 1) {
    const previous = tiers[index - 1];
    const current = tiers[index];
    if (current.quantity_from <= previous.quantity_to) {
      throw new LoiBacBaoGia(`Hai khoảng ${previous.quantity_from}–${previous.quantity_to} và ${current.quantity_from}–${current.quantity_to} bị chồng lấn. Số lượng bắt đầu của bậc sau phải lớn hơn số lượng kết thúc của bậc trước.`);
    }
  }
  return tiers;
}

export function tinhGiaBaoGia(giaNen: number, soLuong: number, bacGia: BacBaoGia[]): GiaTinhBaoGia {
  const unit = tinhDonGiaBaoGia(giaNen, soLuong, bacGia);
  const lineTotal = unit.unitPrice * soLuong;
  if (!Number.isSafeInteger(lineTotal)) throw new Error("Thành tiền vượt giới hạn tính toán.");
  return { ...unit, lineTotal };
}
