import type { CartItem } from "./gio-hang";

type SanPham = Pick<CartItem, "id" | "name" | "quantity" | "sku" | "unit" | "variantName">;
type BanNhap = { items: SanPham[]; note: string };
const KEY = "dan-khue-bao-gia-tu-gio-hang";

export function luuBaoGiaTuGioHang(items: CartItem[], note: string) {
  const draft: BanNhap = {
    items: items.map(({ id, name, quantity, sku, unit, variantName }) => ({
      id, name, quantity, sku, unit, variantName,
    })),
    note: note.trim(),
  };
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

export function docBaoGiaTuGioHang(): BanNhap | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as BanNhap | null;
    if (!draft || typeof draft.note !== "string" || !Array.isArray(draft.items) || !draft.items.length) return null;
    const valid = draft.items.every((item) => item && typeof item.id === "string"
      && typeof item.name === "string" && Number.isSafeInteger(item.quantity)
      && item.quantity >= 1 && item.quantity <= 999999
      && [item.sku, item.unit, item.variantName].every((value) => value === undefined || typeof value === "string"));
    return valid ? draft : null;
  } catch {
    return null;
  }
}

export function xoaBaoGiaTuGioHang() {
  sessionStorage.removeItem(KEY);
}
