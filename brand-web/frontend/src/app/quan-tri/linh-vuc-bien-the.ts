export const sectors = {
  "bao-ho-lao-dong": "Bảo hộ lao động",
  "thiet-bi-vat-tu": "Thiết bị vật tư",
  "van-phong-pham-tron-goi": "Văn phòng phẩm trọn gói",
} as const;
export type Sector = keyof typeof sectors;
export const sectorIds = Object.keys(sectors) as Sector[];
export function isSector(value: unknown): value is Sector {
  return typeof value === "string" && Object.hasOwn(sectors, value);
}
export type Attribute = {
  field_slug: Sector; code: string; label: string; unit: string | null;
  data_type: "text"|"option"|"integer"|"decimal"|"boolean";
  allowed_values: string[]; is_required: number;
};
type Category = { id: number; slug: string; parent_id: number|null };
export function productSector(
  product: { variant_field_slug?: string|null; category_id: number|null; category_ids?: string|null },
  categories: Map<number,Category>,
): Sector|null {
  if (isSector(product.variant_field_slug)) return product.variant_field_slug;
  function root(id: number) {
    const seen = new Set<number>();
    let cat = categories.get(Number(id));
    while (cat && !seen.has(cat.id)) {
      if (isSector(cat.slug)) return cat.slug;
      if (cat.slug === "van-phong-pham") return "van-phong-pham-tron-goi";
      seen.add(cat.id);
      cat = cat.parent_id ? categories.get(Number(cat.parent_id)) : undefined;
    }
    return null;
  }
  const main = product.category_id && root(Number(product.category_id));
  if (main) return main;
  const linked = new Set((product.category_ids || "").split(",").map(id=>root(Number(id))).filter(id=>id!==null));
  return linked.size===1 ? [...linked][0] : null;
}
