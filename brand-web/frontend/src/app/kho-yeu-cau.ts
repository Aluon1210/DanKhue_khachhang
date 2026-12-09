"use client";

import { useSyncExternalStore } from "react";
import { tatCaNhom } from "./du-lieu-danh-muc";

// Mỗi dòng chỉ lưu nhu cầu sản phẩm trên thiết bị; không thu thập thông tin cá nhân.
export type DongYeuCau = { key: string; quantity: string; unit: string; specification: string };
type TrangThai = { items: DongYeuCau[]; persistent: boolean };
const EMPTY: TrangThai = { items: [], persistent: true };
const STORAGE_KEY = "dan-khue-yeu-cau-v1";
const EVENT = "dan-khue-cap-nhat-yeu-cau";
const validKeys = new Set(tatCaNhom.map((item) => item.key));
let current = EMPTY;
let previousRaw: string | null | undefined;
let memoryOnly = false;

// Chỉ nhận cấu trúc và nhóm hàng hợp lệ từ dữ liệu đã lưu, bỏ bản ghi hỏng hoặc trùng.
function validate(value: unknown): DongYeuCau[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.filter((item): item is DongYeuCau => {
    if (!item || typeof item !== "object" || !validKeys.has(item.key) || seen.has(item.key)) return false;
    if (![item.quantity, item.unit, item.specification].every((field) => typeof field === "string")) return false;
    seen.add(item.key);
    return true;
  }).map((item) => ({ key: item.key, quantity: item.quantity.slice(0, 7), unit: item.unit.slice(0, 30), specification: item.specification.slice(0, 400) }));
}

// Đồng bộ dữ liệu localStorage, giữ tham chiếu snapshot ổn định và có chế độ chỉ lưu trong phiên.
function snapshot(): TrangThai {
  if (memoryOnly) return current;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== previousRaw) {
      previousRaw = raw;
      let items: DongYeuCau[] = [];
      try { items = validate(raw ? JSON.parse(raw) : []); } catch { /* Bản lưu lỗi được mở thành danh sách trống. */ }
      current = { items, persistent: true };
    }
  } catch {
    memoryOnly = true;
    current = { ...current, persistent: false };
  }
  return current;
}

// Lắng nghe chỉnh sửa trong cùng trang và ở tab khác để số nhóm luôn nhất quán.
function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(EVENT, callback); window.removeEventListener("storage", callback); };
}

// Snapshot rỗng phía máy chủ tránh sai khác HTML trước khi dữ liệu trên thiết bị sẵn sàng.
function serverSnapshot() { return EMPTY; }

// Đưa trạng thái danh sách báo giá dùng chung vào các thành phần giao diện.
export function useYeuCau() { return useSyncExternalStore(subscribe, snapshot, serverSnapshot); }

// Lưu thay đổi, phát thông báo; nếu trình duyệt chặn bộ nhớ, giữ dữ liệu trong phiên hiện tại.
function save(items: DongYeuCau[]) {
  current = { items, persistent: !memoryOnly };
  if (!memoryOnly) {
    try {
      previousRaw = JSON.stringify(items);
      window.localStorage.setItem(STORAGE_KEY, previousRaw);
    } catch { memoryOnly = true; current = { items, persistent: false }; }
  }
  window.dispatchEvent(new Event(EVENT));
}

// Chọn hoặc bỏ một nhóm; nhóm vừa chọn để trống số lượng và đơn vị cho khách xác nhận.
export function chonNhom(key: string) {
  if (!validKeys.has(key)) return;
  const { items } = snapshot();
  save(items.some((item) => item.key === key) ? items.filter((item) => item.key !== key) : [...items, { key, quantity: "", unit: "", specification: "" }]);
}

// Cập nhật một trường nhu cầu mà không làm mất các nhóm đã chọn ở trang khác.
export function suaDong(key: string, patch: Partial<Pick<DongYeuCau, "quantity" | "unit" | "specification">>) {
  save(validate(snapshot().items.map((item) => item.key === key ? { ...item, ...patch } : item)));
}
