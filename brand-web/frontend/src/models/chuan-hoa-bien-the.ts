// Chuẩn hóa thông tin thương mại dùng chung cho hai màn hình quản trị biến thể.
export function normalizeVariant(data: Record<string, string>) {
  const product_id = Number(data.product_id);
  const price = data.price_vnd === "" ? null : Number(data.price_vnd);
  const attributes = data.attributes?.trim() || "{}";
  const sku = data.sku?.trim();
  const name = data.name?.trim();
  const unit = data.unit?.trim() || null;
  if (!Number.isSafeInteger(product_id) || product_id <= 0 ||
    !sku || sku.length > 80 || !name || name.length > 180 || (unit && unit.length > 50) ||
    !["fixed", "quote"].includes(data.pricing_mode) ||
    !["in_stock", "on_request", "out_of_stock"].includes(data.stock_status) ||
    !["draft", "published", "archived"].includes(data.status)) {
    throw new Error("Kiểm tra tên, SKU, đơn vị và trạng thái của biến thể.");
  }
  try { JSON.parse(attributes); } catch { throw new Error("Thuộc tính biến thể phải là JSON hợp lệ."); }
  if (data.pricing_mode === "fixed" && (price === null || !Number.isSafeInteger(price) || price <= 0)) {
    throw new Error("Biến thể có giá cố định cần nhập giá hợp lệ.");
  }
  return {
    product_id, sku, name, attributes, unit, pricing_mode: data.pricing_mode,
    price_vnd: data.pricing_mode === "quote" ? null : price, stock_status: data.stock_status,
    status: data.status, is_default: data.is_default === "1" ? 1 : 0, sort_order: Number(data.sort_order) || 0,
  };
}
