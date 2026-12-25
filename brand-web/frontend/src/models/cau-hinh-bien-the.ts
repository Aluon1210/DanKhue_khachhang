import type { Attribute, Sector } from "@/app/quan-tri/linh-vuc-bien-the";

export type GiaTriBienThe = string | number | boolean;

export type ThuocTinhSanPham = {
  key: string;
  label: string;
  global: Sector | null;
  type: Attribute["data_type"];
  unit: string | null;
  values: string[];
  visible: boolean;
  variation: boolean;
};

export type CauHinhBienThe = {
  attributes: ThuocTinhSanPham[];
  defaults: Record<string, string>;
};

export type DongBienThe = {
  id: number | null;
  key: string;
  name: string;
  sku: string;
  attributes: unknown;
  unit: string;
  status: string;
  pricing_mode: string;
  price_vnd: string;
  stock_status: string;
  is_default: boolean;
  sort_order: number;
  image_ids: number[];
};

export type DuLieuBienThe = {
  revision: string;
  config: CauHinhBienThe;
  definitions: Attribute[];
  rows: DongBienThe[];
};

export const MAX_BIEN_THE_MOI = 200;
export const MAX_THUOC_TINH = 50;

export function doiTuong(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function docJson(value: unknown): unknown {
  return typeof value === "string" ? JSON.parse(value) : value;
}

export function docCauHinh(value: unknown): CauHinhBienThe | null {
  return (docJson(value) ?? null) as CauHinhBienThe | null;
}

export function tachGiaTri(value: string) {
  return [...new Set(value.split(/[|\r\n]+/).map(item => item.trim()).filter(Boolean))];
}

export function giaTriTheoKieu(value: string, type: Attribute["data_type"]): GiaTriBienThe | undefined {
  if (!value) return undefined;
  if (type === "boolean") return value === "true" ? true : value === "false" ? false : undefined;
  if (type === "integer" || type === "decimal") {
    if (!/^-?\d+(?:[.,]\d+)?$/.test(value)) return undefined;
    const number = Number(value.replace(",", "."));
    return (type === "integer" ? Number.isSafeInteger(number) : Number.isFinite(number)) ? number : undefined;
  }
  return value;
}

export function nhanGiaTri(value: string, type: Attribute["data_type"]) {
  return type === "boolean" ? (value === "true" ? "Có" : "Không") : value;
}

export function giaTriDaChon(raw: unknown, key: string) {
  return doiTuong(raw) && Object.hasOwn(raw, key) ? String(raw[key] ?? "") : "";
}

export function cacTruc(attributes: ThuocTinhSanPham[]) {
  return attributes.filter(attribute => attribute.variation && attribute.values.length);
}

export function maToHop(raw: unknown, axes: ThuocTinhSanPham[]) {
  const values = axes.map(axis => giaTriDaChon(raw, axis.key));
  return axes.length && values.every(Boolean) ? JSON.stringify(values) : "";
}

// Chỉ sinh các tổ hợp còn thiếu và giới hạn số dòng tạo trong một lần lưu.
export function taoToHop(axes: ThuocTinhSanPham[], rows: DongBienThe[]) {
  if (!axes.length) return [];
  const used = new Set(rows.map(row => maToHop(row.attributes, axes)).filter(Boolean));
  const count = axes.reduce((total, axis) => total * axis.values.length, 1);
  if (count > used.size + MAX_BIEN_THE_MOI) throw new Error("Có quá nhiều tổ hợp. Giảm bớt giá trị hoặc thêm biến thể thủ công.");
  const batches = axes.reduce<Record<string, GiaTriBienThe>[]>((combinations, axis) => {
    const options = axis.values.map(value => {
      const parsed = giaTriTheoKieu(value, axis.type);
      if (parsed === undefined) throw new Error(`Kiểm tra giá trị “${value}” của ${axis.label} trước khi tạo biến thể.`);
      return parsed;
    });
    return combinations.flatMap(combination => options.map(option => ({ ...combination, [axis.key]: option })));
  }, [{}]);
  const missing = batches.filter(combination => !used.has(maToHop(combination, axes)));
  if (missing.length > MAX_BIEN_THE_MOI) throw new Error("Chỉ có thể tạo tối đa 200 biến thể mỗi lần lưu.");
  return missing;
}

export function nhanThuocTinh(attribute: Pick<ThuocTinhSanPham, "label" | "unit">) {
  return attribute.unit ? `${attribute.label} (${attribute.unit})` : attribute.label;
}

export function thongSoTuCauHinh(config: CauHinhBienThe) {
  return config.attributes.filter(attribute => attribute.visible && attribute.values.length).map(attribute =>
    `${nhanThuocTinh(attribute)}: ${attribute.values.map(value => nhanGiaTri(value, attribute.type)).join(", ")}`,
  ).join("\n");
}
