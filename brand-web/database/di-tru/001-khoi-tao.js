// Tạo collection và chỉ mục có thể chạy lại; không xóa dữ liệu hiện hữu.
const target = db.getSiblingDB(process.env.MONGO_DATABASE || 'dankhue');
const migration = '001-khoi-tao';
const names = ['categories','brands','products','product_variants','customers','addresses','carts','quote_requests','quotations','orders','payments','shipments','shipment_events','invoices','users','audit_logs','pages','banners','posts','shipping_providers'];
for (const name of [...names, 'schema_migrations']) {
  if (!target.getCollectionNames().includes(name)) target.createCollection(name);
}
if (!target.schema_migrations.findOne({ _id: migration })) {
  target.categories.createIndex({ slug: 1 }, { unique: true });
  target.categories.createIndex({ parent_id: 1, sort_order: 1 });
  target.brands.createIndex({ slug: 1 }, { unique: true });
  target.products.createIndex({ slug: 1 }, { unique: true });
  target.products.createIndex({ category_ids: 1, status: 1 });
  target.products.createIndex({ name: 'text', description: 'text' });
  target.product_variants.createIndex({ sku: 1 }, { unique: true });
  target.product_variants.createIndex({ product_id: 1, status: 1 });
  target.customers.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: 'string' } } });
  target.users.createIndex({ email: 1 }, { unique: true });
  target.addresses.createIndex({ customer_id: 1 });
  target.carts.createIndex({ customer_id: 1 }, { unique: true });
  for (const name of ['quote_requests','quotations','orders','invoices']) target[name].createIndex({ code: 1 }, { unique: true });
  target.orders.createIndex({ customer_id: 1, created_at: -1 });
  target.payments.createIndex({ order_id: 1 });
  target.shipments.createIndex({ order_id: 1 });
  target.shipments.createIndex({ provider: 1, tracking_number: 1 }, { unique: true, partialFilterExpression: { tracking_number: { $type: 'string' } } });
  target.shipment_events.createIndex({ provider: 1, event_id: 1 }, { unique: true, partialFilterExpression: { event_id: { $type: 'string' } } });
  target.shipment_events.createIndex({ shipment_id: 1, occurred_at: -1 });
  target.schema_migrations.insertOne({ _id: migration, applied_at: new Date() });
}
print('Đã kiểm tra migration ' + migration);
