import assert from "node:assert/strict";
import { test } from "node:test";
import { chuanHoaBacBaoGia, giaTheoQuyCach, tinhDonGiaBaoGia } from "../src/models/bao-gia.ts";

const tier = (discount_type, discount_value) => ({ quantity_from: 10, quantity_to: 50, discount_type, discount_value });
const product = { pricing_mode: "fixed", price_vnd: 200000, sale_price_vnd: 180000, quote_base_price_vnd: null, quote_tiers: [tier("percent", 5)] };

test("Bậc số lượng giảm trên giá khuyến mãi, hoặc giá niêm yết khi không có khuyến mãi", () => {
  const sale = giaTheoQuyCach(product);
  assert.deepEqual([sale.basePrice, sale.confirmed], [180000, true]);
  assert.equal(tinhDonGiaBaoGia(sale.basePrice, 9, sale.tiers).unitPrice, 180000);
  assert.equal(tinhDonGiaBaoGia(sale.basePrice, 10, sale.tiers).unitPrice, 171000);
  assert.equal(giaTheoQuyCach({ ...product, sale_price_vnd: null }).basePrice, 200000);
});

test("Biến thể dùng giá riêng, nếu không có thì theo giá sản phẩm", () => {
  assert.equal(giaTheoQuyCach(product, { pricing_mode: "fixed", price_vnd: 90000 }).basePrice, 90000);
  assert.deepEqual(giaTheoQuyCach(product, { pricing_mode: "quote", price_vnd: null }), giaTheoQuyCach(product));
});

test("Mức giảm tiền không nhỏ hơn giá biến thể thì không áp dụng", () => {
  const cheap = giaTheoQuyCach({ ...product, quote_tiers: [tier("amount", 50000)] }, { pricing_mode: "fixed", price_vnd: 40000 });
  assert.deepEqual(cheap.tiers, []);
});

test("Sản phẩm liên hệ giữ giá nền cũ làm giá tham khảo", () => {
  const quote = { ...product, pricing_mode: "quote", price_vnd: null, sale_price_vnd: null };
  assert.deepEqual(giaTheoQuyCach(quote), { basePrice: null, confirmed: false, tiers: [] });
  const legacy = giaTheoQuyCach({ ...quote, quote_base_price_vnd: 250 });
  assert.deepEqual([legacy.basePrice, legacy.confirmed, legacy.tiers.length], [250, false, 1]);
  assert.throws(() => chuanHoaBacBaoGia(JSON.stringify([tier("percent", 5)]), null), /giá niêm yết/);
});
