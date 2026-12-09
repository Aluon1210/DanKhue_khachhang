// Dữ liệu minh họa chỉ dành cho môi trường phát triển; chạy lại không ghi đè thay đổi.
const target = db.getSiblingDB(process.env.MONGO_DATABASE || 'dankhue');
if (process.env.MONGO_SEED_DEMO !== 'yes') throw new Error('Chỉ chạy dữ liệu mẫu khi MONGO_SEED_DEMO=yes');
const categories = [
  { _id: 'demo-bao-ho', slug: 'bao-ho-lao-dong', name: 'Bảo hộ lao động', parent_id: null, sort_order: 1 },
  { _id: 'demo-thiet-bi', slug: 'thiet-bi-vat-tu', name: 'Thiết bị vật tư', parent_id: null, sort_order: 2 },
  { _id: 'demo-van-phong', slug: 'van-phong-pham', name: 'Văn phòng phẩm trọn gói', parent_id: null, sort_order: 3 },
  { _id: 'demo-giay', slug: 'giay-van-phong', name: 'Giấy văn phòng', parent_id: 'demo-van-phong', sort_order: 1 }
];
for (const item of categories) target.categories.updateOne({ _id: item._id }, { $setOnInsert: { ...item, is_demo: true } }, { upsert: true });
const products = [
  { _id: 'demo-giay-in', slug: 'mau-giay-in', name: 'Giấy in văn phòng (minh họa)', category_ids: ['demo-van-phong','demo-giay'], attributes: { dinh_luong: '80 gsm' }, status: 'draft' },
  { _id: 'demo-gang-tay', slug: 'mau-gang-tay', name: 'Găng tay bảo hộ (minh họa)', category_ids: ['demo-bao-ho'], attributes: { chat_lieu: 'vải' }, status: 'draft' }
];
for (const item of products) target.products.updateOne({ _id: item._id }, { $setOnInsert: { ...item, is_demo: true } }, { upsert: true });
const variants = [
  { _id: 'demo-a4', product_id: 'demo-giay-in', sku: 'DEMO-GIAY-A4', name: 'A4', attributes: { kho: 'A4' }, unit: 'ram', pricing_mode: 'fixed', price_vnd: 50000, stock_status: 'on_request', status: 'draft' },
  { _id: 'demo-gang', product_id: 'demo-gang-tay', sku: 'DEMO-GANG-M', name: 'Cỡ M', attributes: { kich_co: 'M' }, unit: 'đôi', pricing_mode: 'quote', stock_status: 'on_request', status: 'draft' }
];
for (const item of variants) target.product_variants.updateOne({ _id: item._id }, { $setOnInsert: { ...item, is_demo: true } }, { upsert: true });
print('Đã kiểm tra dữ liệu minh họa (chưa xuất bản)');
