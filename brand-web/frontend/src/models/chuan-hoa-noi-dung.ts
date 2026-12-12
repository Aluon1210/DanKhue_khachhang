import { cleanDescription } from "./lam-sach-mo-ta";
import type { ContentInput, Resource } from "./admin-content";

export class LoiNoiDung extends Error {}

export function normalize(resource: Resource, data: Record<string, string>): ContentInput {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new LoiNoiDung("Dữ liệu gửi lên không hợp lệ.");
  const field = (key: string, max: number, required = false) => {
    const value = data[key];
    if (typeof value !== "string") return null;
    const text = value.trim();
    return (!required || text.length > 0) && text.length <= max ? text : null;
  };
  const title = field(resource === "products" ? "name" : "title", 220, true);
  const slug = field("slug", 240, true);
  const status = field("status", 20, true);
  if (!title || !slug || !/^[\p{L}\p{N}_-]+$/u.test(slug) || !status || !(resource === "products" ? ["draft","published","archived"] : ["draft","published"]).includes(status)) throw new LoiNoiDung("Tên, đường dẫn hoặc trạng thái không hợp lệ.");
  if (resource === "posts") {
    const excerpt = field("excerpt", 320), content = field("content", 100000, true);
    if (excerpt === null || content === null) throw new LoiNoiDung("Tóm tắt hoặc nội dung bài viết không hợp lệ.");
    const categoryId = data.category_id ? Number(data.category_id) : null;
    if (categoryId !== null && (!Number.isSafeInteger(categoryId) || categoryId <= 0)) {
      throw new LoiNoiDung("Danh mục bài viết không hợp lệ.");
    }
    return { title, slug, excerpt, content, status, ...(data.category_id === undefined ? {} : { category_id: categoryId }) };
  }
  const sku = field("sku", 80, true), short_description = field("short_description", 10000), description = field("description", 100000), unit = field("unit", 50), stock_status = field("stock_status", 20, true), pricing_mode = field("pricing_mode", 10, true);
  const price_vnd = data.price_vnd === "" ? null : Number(data.price_vnd);
  const sale_price_vnd = data.sale_price_vnd === "" ? null : Number(data.sale_price_vnd);
  const category_id = data.category_id === "" ? null : Number(data.category_id);
  if (!sku || short_description === null || description === null || unit === null || !stock_status || !["in_stock", "on_request", "out_of_stock"].includes(stock_status) || !pricing_mode || !["fixed", "quote"].includes(pricing_mode) || (category_id !== null && (!Number.isSafeInteger(category_id) || category_id <= 0))) throw new LoiNoiDung("Thông tin sản phẩm không hợp lệ.");
  if (pricing_mode === "fixed" && (price_vnd === null || !Number.isSafeInteger(price_vnd) || price_vnd <= 0)) throw new LoiNoiDung("Vui lòng nhập giá niêm yết hợp lệ.");
  if (sale_price_vnd !== null && (!Number.isSafeInteger(sale_price_vnd) || sale_price_vnd <= 0 || price_vnd === null || sale_price_vnd >= price_vnd)) throw new LoiNoiDung("Giá khuyến mãi phải thấp hơn giá niêm yết.");
  return { name: title, slug, sku, short_description: cleanDescription(short_description), description: cleanDescription(description), unit, stock_status, category_id, pricing_mode, price_vnd: pricing_mode === "quote" ? null : price_vnd, sale_price_vnd: pricing_mode === "quote" ? null : sale_price_vnd, status };
}
