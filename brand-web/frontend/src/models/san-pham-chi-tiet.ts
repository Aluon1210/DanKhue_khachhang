import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { isSector, productSector } from "@/app/quan-tri/linh-vuc-bien-the";
import { chuanHoaBacBaoGia, type BacBaoGia } from "./bao-gia";
import { cleanDescription } from "./lam-sach-mo-ta";
import { laySanPhamTrangChu } from "./san-pham-trang-chu";
import { docCauHinh, giaTriDaChon, docJson, thongSoTuCauHinh, nhanThuocTinh, type CauHinhBienThe } from "./cau-hinh-bien-the";

type ThuocTinh = { label: string; value: string };
type DinhNghiaThuocTinh = RowDataPacket & { code: string; label: string; unit: string | null };

export type BienTheCongKhai = {
  id: number;
  name: string;
  sku: string;
  unit: string | null;
  pricing_mode: "fixed" | "quote";
  price_vnd: number | null;
  stock_status: string;
  is_default: boolean;
  attributes: ThuocTinh[];
  image_ids: number[];
};

export type SanPhamChiTiet = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  short_description: string | null;
  description: string | null;
  brand_name: string | null;
  catalog_attributes: string | null;
  pricing_mode: "fixed" | "quote";
  price_vnd: number | null;
  sale_price_vnd: number | null;
  quote_base_price_vnd: number | null;
  quote_tiers: BacBaoGia[];
  unit: string | null;
  stock_status: string;
  category_name: string | null;
  images: { id: number; alt_text: string; caption: string | null }[];
  variants: BienTheCongKhai[];
};

function optionalPrice(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const price = Number(value);
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error("Giá sản phẩm vượt giới hạn tính toán.");
  return price;
}

function readVariantAttributes(value: unknown, definitions: Map<string, DinhNghiaThuocTinh>, config: CauHinhBienThe | null): ThuocTinh[] {
  let parsed = value;
  if (typeof parsed === "string" && parsed) {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      throw new Error("Thuộc tính biến thể không đúng định dạng.");
    }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];

  const attributes: ThuocTinh[] = [];
  const raw = parsed as Record<string, unknown>;
  const codes = config ? config.attributes.filter(attr => attr.visible).map(attr => attr.key) : Object.keys(raw);
  for (const code of codes) {
    if (!Object.hasOwn(raw, code)) continue;
    const item = raw[code];
    const configured = config?.attributes.find(attr => attr.key === code);
    const definition = configured ?? definitions.get(code);
    const label = configured ? nhanThuocTinh(configured) : definition?.label ?? code.replaceAll("_", " ");
    if (typeof item === "boolean") attributes.push({label, value: item ? "Có" : "Không"});
    if (typeof item === "number" && Number.isFinite(item)) {
      attributes.push({label, value: [item.toLocaleString("vi-VN", {maximumFractionDigits: 20}), configured ? null : definition?.unit].filter(part => part != null).join(" ")});
    }
    if (typeof item === "string" && item.trim()) attributes.push({label, value: item.trim()});
  }
  return attributes;
}

async function loadVariantDefinitions(product: RowDataPacket) {
  let sector: unknown = product.variant_field_slug;
  if (!isSector(sector)) {
    const [categories] = await db.query<RowDataPacket[]>("SELECT id,COALESCE(sector_slug,slug) slug,parent_id FROM product_categories");
    const [links] = await db.execute<RowDataPacket[]>("SELECT category_id FROM product_category_links WHERE product_id=?", [product.id]);
    sector = productSector(
      {category_id: product.category_id, category_ids: links.map(link => link.category_id).join(",")},
      new Map(categories.map(category => [category.id, {id: category.id, slug: category.slug, parent_id: category.parent_id}])),
    );
  }
  if (!isSector(sector)) return new Map<string, DinhNghiaThuocTinh>();
  const [definitions] = await db.execute<DinhNghiaThuocTinh[]>(
    "SELECT code,label,unit FROM variant_attribute_definitions WHERE field_slug=?",
    [sector],
  );
  return new Map(definitions.map(definition => [definition.code, definition]));
}

export async function laySlugSanPhamDaXuatBan(slug: string): Promise<string | null> {
  const [rows] = await db.execute<(RowDataPacket & { slug: string })[]>(
    "SELECT slug FROM products WHERE slug=? AND status='published' LIMIT 1",
    [slug],
  );
  return rows[0]?.slug ?? null;
}

export async function laySanPhamCungDanhMuc(productId: number) {
  const [rows] = await db.execute<(RowDataPacket & { category_id: number })[]>(`
    SELECT category_id FROM products WHERE id=? AND category_id IS NOT NULL
    UNION
    SELECT category_id FROM product_category_links WHERE product_id=?
  `, [productId, productId]);
  const products = await laySanPhamTrangChu(rows.map(({ category_id }) => Number(category_id)));
  return products.filter(({ id }) => id !== productId).slice(0, 4);
}

export async function laySanPhamChiTiet(slug: string): Promise<SanPhamChiTiet | null> {
  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT p.*,CAST(p.price_vnd AS CHAR) public_price_vnd,CAST(p.sale_price_vnd AS CHAR) public_sale_price_vnd,
      CAST(p.quote_base_price_vnd AS CHAR) public_quote_base_price_vnd,c.name category_name
    FROM products p
    LEFT JOIN product_categories c ON c.id=p.category_id
    WHERE p.slug=? AND p.status='published'
    LIMIT 1
  `, [slug]);
  const row = rows[0];
  if (!row) return null;

  const productId = Number(row.id);
  const [imageRows] = await db.execute<RowDataPacket[]>(`
    SELECT i.id,i.alt_text,i.caption
    FROM product_images i
    JOIN product_image_albums a ON a.id=i.album_id
    WHERE a.product_id=?
    ORDER BY i.is_cover DESC,i.sort_order,i.id
  `, [productId]);
  const [tierRows] = await db.execute<RowDataPacket[]>(`
    SELECT quantity_from,quantity_to,discount_type,discount_value
    FROM product_quote_tiers WHERE product_id=? ORDER BY quantity_from
  `, [productId]);
  const quoteBase = optionalPrice(row.public_quote_base_price_vnd);
  const quoteTiers = chuanHoaBacBaoGia(JSON.stringify(tierRows.map((tier) => ({
    quantity_from: Number(tier.quantity_from),
    quantity_to: Number(tier.quantity_to),
    discount_type: tier.discount_type,
    discount_value: Number(tier.discount_value),
  }))), row.pricing_mode === "quote" ? quoteBase : optionalPrice(row.public_sale_price_vnd ?? row.public_price_vnd));
  const [variantRows] = await db.execute<RowDataPacket[]>(`
    SELECT id,name,sku,unit,pricing_mode,CAST(price_vnd AS CHAR) price_vnd,stock_status,is_default,attributes,sort_order
    FROM product_variants
    WHERE product_id=? AND status='published'
    ORDER BY is_default DESC,sort_order,id
  `, [productId]);
  const [variantImages] = await db.execute<RowDataPacket[]>(`
    SELECT vi.variant_id, vi.media_id
    FROM product_variant_images vi JOIN product_variants v ON v.id=vi.variant_id
    WHERE v.product_id=? AND v.status='published'
    ORDER BY vi.variant_id,vi.sort_order
  `, [productId]);
  const imageIds = new Map<number, number[]>();
  for (const image of variantImages) {
    const variantId = Number(image.variant_id);
    imageIds.set(variantId, [...(imageIds.get(variantId) ?? []), Number(image.media_id)]);
  }
  const config = row.product_type === "simple" ? null : docCauHinh(row.variation_configuration);
  const definitions = variantRows.length && !config ? await loadVariantDefinitions(row) : new Map<string, DinhNghiaThuocTinh>();
  const defaults = Object.entries(config?.defaults ?? {});
  const preferred = defaults.length ? [...variantRows]
    .sort((a, b) => Number(a.sort_order) - Number(b.sort_order) || Number(a.id) - Number(b.id))
    .find(variant => {
      const attributes = docJson(variant.attributes);
      return defaults.every(([key, value]) => giaTriDaChon(attributes, key) === value);
    })?.id : undefined;

  return {
    id: productId,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    short_description: row.short_description,
    // Tên sản phẩm đã là H1 nên tiêu đề lớn trong mô tả được hạ xuống H2.
    description: typeof row.description === "string" ? cleanDescription(row.description).replace(/<(\/?)h1\b/g, "<$1h2") : null,
    brand_name: row.brand_name,
    catalog_attributes: config ? thongSoTuCauHinh(config) || null : row.catalog_attributes,
    pricing_mode: row.pricing_mode,
    price_vnd: optionalPrice(row.public_price_vnd),
    sale_price_vnd: optionalPrice(row.public_sale_price_vnd),
    quote_base_price_vnd: quoteBase,
    quote_tiers: quoteTiers,
    unit: row.unit,
    stock_status: row.stock_status,
    category_name: row.category_name,
    images: imageRows.map((image) => ({
      id: Number(image.id),
      alt_text: image.alt_text || row.name,
      caption: image.caption,
    })),
    variants: variantRows.map((variant) => ({
      id: Number(variant.id),
      name: variant.name,
      sku: variant.sku,
      unit: variant.unit,
      pricing_mode: variant.pricing_mode,
      price_vnd: optionalPrice(variant.price_vnd),
      stock_status: variant.stock_status,
      is_default: preferred !== undefined ? variant.id === preferred : Boolean(variant.is_default),
      attributes: readVariantAttributes(variant.attributes, definitions, config),
      image_ids: imageIds.get(Number(variant.id)) ?? [],
    })),
  };
}
