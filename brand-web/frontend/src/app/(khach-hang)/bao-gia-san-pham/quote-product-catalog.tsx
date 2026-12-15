"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { tinhGiaBaoGia } from "@/models/bao-gia";
import type { SanPhamBaoGia } from "@/models/san-pham-bao-gia";

type DongBaoGia = { id: number; quantity: number; variantId?: number };
type DongHienThi = DongBaoGia & {
  product: SanPhamBaoGia;
  variant?: SanPhamBaoGia["quote_variants"][number];
  price: ReturnType<typeof tinhGiaBaoGia>;
};
const STORAGE_KEY = "dan-khue-bao-gia-san-pham-v1";
const currency = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

function dinhDangTien(value: number) {
  return `${currency.format(value)} ₫`;
}

function baoVeCsv(value: string | number) {
  const text = String(value);
  const safe = /^[\s\u0000-\u001f]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function xuatCsv(rows: DongHienThi[]) {
  const values = [
    ["Sản phẩm", "SKU", "Số lượng", "Đơn vị", "Giá nền (VND)", "Mức giảm", "Đơn giá sau giảm (VND)", "Thành tiền (VND)"],
    ...rows.map(({ product, variant, quantity, price }) => [
      variant ? `${product.name} · ${variant.name}` : product.name,
      variant?.sku ?? product.sku,
      quantity,
      variant?.unit || product.unit || "",
      price.basePrice,
      price.discountType === "percent" ? `${price.discountValue}%` : price.discountType === "amount" ? `${price.discountValue} VND / ${variant?.unit || product.unit || "đơn vị"}` : "Không giảm",
      price.unitPrice,
      price.lineTotal,
    ]),
  ];
  const csv = "\uFEFF" + values.map((row) => row.map(baoVeCsv).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `danh-sach-bao-gia-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function QuoteProductCatalog({ products }: { products: SanPhamBaoGia[] }) {
  const [selected, setSelected] = useState<DongBaoGia[]>([]);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [quantityDrafts, setQuantityDrafts] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [quoteDate, setQuoteDate] = useState("");

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (Array.isArray(parsed)) {
          const seen = new Set<string>();
          const valid = parsed.filter((row): row is DongBaoGia => {
            const product = row && typeof row === "object" ? products.find((candidate) => candidate.id === row.id) : undefined;
            if (!row || typeof row !== "object" || !Number.isSafeInteger(row.id) || !product
              || !Number.isSafeInteger(row.quantity) || row.quantity < 1 || row.quantity > 999999
              || (row.variantId !== undefined && (!Number.isSafeInteger(row.variantId)
                || !product.quote_variants.some((variant) => variant.id === row.variantId)))) return false;
            try {
              tinhGiaBaoGia(product.quote_base_price_vnd, row.quantity, product.quote_tiers);
            } catch {
              return false;
            }
            const key = `${row.id}:${row.variantId ?? "product"}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          if (valid.length < parsed.length) setNotice("Đã bỏ qua một số dòng báo giá cũ hoặc không còn hợp lệ.");
          setSelected(valid);
        }
      } catch {
        setNotice("Không đọc được danh sách đã lưu trên thiết bị. Bạn vẫn có thể lập báo giá trong phiên này.");
      }
      setQuoteDate(new Date().toLocaleDateString("vi-VN"));
    });
    return () => { active = false; };
  }, [products]);

  function persistSelection(next: DongBaoGia[]) {
    setSelected(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setNotice("Trình duyệt không lưu được danh sách. Hãy xuất tệp trước khi rời trang.");
    }
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("vi");
    return products.filter((product) => !term || `${product.name} ${product.sku}`.toLocaleLowerCase("vi").includes(term));
  }, [products, search]);

  const rows = useMemo<DongHienThi[]>(() => selected.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    if (!product) return [];
    const variant = product.quote_variants.find((candidate) => candidate.id === item.variantId);
    return [{ ...item, product, variant, price: tinhGiaBaoGia(product.quote_base_price_vnd, item.quantity, product.quote_tiers) }];
  }), [products, selected]);
  const total = rows.reduce((sum, row) => sum + row.price.lineTotal, 0);
  const totalSafe = Number.isSafeInteger(total);

  function addProduct(product: SanPhamBaoGia) {
    const quantity = Number(drafts[product.id] ?? "1");
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999999) {
      setNotice("Nhập số lượng nguyên từ 1 đến 999.999.");
      return;
    }
    try {
      tinhGiaBaoGia(product.quote_base_price_vnd, quantity, product.quote_tiers);
      const next = selected.some((item) => item.id === product.id && item.variantId === undefined)
        ? selected.map((item) => item.id === product.id && item.variantId === undefined ? { ...item, quantity } : item)
        : [...selected, { id: product.id, quantity }];
      persistSelection(next);
      setNotice(`${product.name} đã được thêm vào bảng báo giá.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Không thể tính giá sản phẩm.");
    }
  }

  function updateQuantity(id: number, variantId: number | undefined, value: string) {
    const draftId = `${id}:${variantId ?? "product"}`;
    if (!value) {
      setQuantityDrafts((current) => ({ ...current, [draftId]: value }));
      setNotice("");
      return;
    }
    const quantity = Number(value);
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999999) {
      setNotice("Số lượng phải là số nguyên từ 1 đến 999.999.");
      return;
    }
    const product = products.find((candidate) => candidate.id === id);
    if (!product) {
      setNotice("Không tìm thấy sản phẩm trong danh sách hiện tại.");
      return;
    }
    try {
      tinhGiaBaoGia(product.quote_base_price_vnd, quantity, product.quote_tiers);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Không thể tính giá cho số lượng này.");
      return;
    }
    persistSelection(selected.map((item) => item.id === id && item.variantId === variantId ? { ...item, quantity } : item));
    setQuantityDrafts((current) => { const next = { ...current }; delete next[draftId]; return next; });
    setNotice("");
  }

  function removeProduct(id: number, variantId: number | undefined) {
    persistSelection(selected.filter((item) => !(item.id === id && item.variantId === variantId)));
    const draftId = `${id}:${variantId ?? "product"}`;
    setQuantityDrafts((current) => { const next = { ...current }; delete next[draftId]; return next; });
    setNotice("Đã xóa sản phẩm khỏi bảng báo giá.");
  }

  const valid = rows.length > 0 && rows.every((row) => Number.isSafeInteger(row.quantity) && row.quantity > 0) && totalSafe && Object.keys(quantityDrafts).length === 0;
  const discountText = (row: DongHienThi) => row.price.discountType === "percent"
    ? `${row.price.discountValue}%`
    : row.price.discountType === "amount" ? `${dinhDangTien(row.price.discountValue)} / ${row.variant?.unit || row.product.unit || "đơn vị"}` : "Không giảm";

  return <div className="quote-product-workspace">
    <section className="quote-product-browser" aria-labelledby="products-heading">
      <header><h2 id="products-heading">Sản phẩm có giá nền báo giá</h2><p>Chỉ sản phẩm đã xuất bản và được cấu hình giá nền mới xuất hiện ở đây.</p></header>
      {products.length === 0 ? <div className="catalog-empty"><h3>Chưa có sản phẩm sẵn sàng tính báo giá</h3><p>Nhân viên cần nhập giá nền cho sản phẩm có hình thức “Liên hệ báo giá” và xuất bản sản phẩm.</p><Link className="text-link" href="/yeu-cau-bao-gia">Gửi nhu cầu chưa có mã hàng</Link></div> : <>
        <label className="quote-product-search">Tìm theo tên hoặc SKU<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ví dụ: găng tay, mã hàng"/></label>
        <p className="quote-product-count" aria-live="polite">{filtered.length} sản phẩm phù hợp</p>
        {filtered.length ? <div className="dk-product-grid quote-product-list">{filtered.map((product) => {
          const quantity = Number(drafts[product.id] ?? "1");
          const canPreview = Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 999999
            && product.quote_base_price_vnd <= Math.floor(Number.MAX_SAFE_INTEGER / quantity);
          const pricePreview = canPreview ? tinhGiaBaoGia(product.quote_base_price_vnd, quantity, product.quote_tiers) : null;
          const discountLabel = pricePreview?.discountType === "percent"
            ? `${pricePreview.discountValue}%`
            : pricePreview?.discountType === "amount" ? `${dinhDangTien(pricePreview.discountValue)} / ${product.unit || "đơn vị"}` : null;
          return <article className="quote-product-item" key={product.id}>
            <Link className="quote-product-info" href={`/san-pham/${product.slug}`}><h3>{product.name}</h3><p className="quote-product-sku">SKU: {product.sku}{product.unit ? ` · Đơn vị: ${product.unit}` : ""}</p>{product.short_description && <p>{product.short_description}</p>}
              <div className="quote-product-price"><span>Đơn giá</span><strong>{pricePreview ? `${dinhDangTien(pricePreview.unitPrice)} / ${product.unit || "đơn vị"}` : "Nhập số lượng hợp lệ để xem đơn giá"}</strong>
                {pricePreview && <small>{discountLabel ? `Đã áp dụng mức giảm ${discountLabel}.` : `Đơn giá tham khảo cho ${quantity} ${product.unit || "đơn vị"}.`}</small>}
              </div>
              {product.quote_variants.length > 0 && <p className="quote-product-tier">Có {product.quote_variants.length} quy cách có thể chọn</p>}
              {product.quote_tiers.length > 0 && <p className="quote-product-tier">Có {product.quote_tiers.length} bậc giảm theo số lượng</p>}
              {product.stock_status === "on_request" && <p className="quote-stock-note">Tình trạng hàng cần xác nhận</p>}
            </Link>
            <div className="quote-product-add"><label htmlFor={`so-luong-san-pham-${product.id}`}>Số lượng</label><input id={`so-luong-san-pham-${product.id}`} type="number" min="1" max="999999" step="1" inputMode="numeric" value={drafts[product.id] ?? "1"} onChange={(event) => setDrafts((current) => ({ ...current, [product.id]: event.target.value }))}/><button type="button" className="button button-orange" onClick={() => addProduct(product)}>{selected.some((item) => item.id === product.id && item.variantId === undefined) ? "Cập nhật trong báo giá" : "Thêm vào báo giá"}</button></div>
          </article>;
        })}</div> : <div className="catalog-empty"><h3>Không tìm thấy sản phẩm</h3><p>Thử tên khác hoặc tìm bằng mã SKU.</p></div>}
      </>}
    </section>

    <section className="quote-product-summary" aria-labelledby="quote-summary-heading">
      <header><div><h2 id="quote-summary-heading">Bảng báo giá của bạn</h2><p>Nhập số lượng để áp dụng mức giá phù hợp. Mốc không nằm trong bậc giảm sẽ dùng giá nền.</p></div><Link className="text-link" href="/yeu-cau-bao-gia">Yêu cầu theo nhóm hàng</Link></header>
      {rows.length === 0 ? <div className="quote-summary-empty">
        <p>{products.length
          ? "Thêm ít nhất một sản phẩm vào bảng báo giá để in hoặc lưu PDF."
          : "Hiện chưa có sản phẩm đã cấu hình giá nền để lập bảng báo giá PDF."}</p>
      </div> : <>
        <div className="quote-summary-table-wrap"><table className="quote-summary-table"><thead><tr><th scope="col">Sản phẩm</th><th scope="col">Số lượng</th><th scope="col">Chiết khấu</th><th scope="col">Đơn giá</th><th scope="col">Thành tiền</th><th scope="col"><span className="visually-hidden">Thao tác</span></th></tr></thead><tbody>
          {rows.map((row) => {
            const lineId = `${row.id}:${row.variantId ?? "product"}`;
            const name = row.variant ? `${row.product.name} · ${row.variant.name}` : row.product.name;
            return <tr key={lineId}><th scope="row"><strong>{name}</strong><small>SKU: {row.variant?.sku ?? row.product.sku}</small></th><td><label className="visually-hidden" htmlFor={`so-luong-trong-bao-gia-${lineId}`}>Số lượng của {name}</label><input id={`so-luong-trong-bao-gia-${lineId}`} type="number" min="1" max="999999" step="1" value={quantityDrafts[lineId] ?? row.quantity} onChange={(event) => updateQuantity(row.id, row.variantId, event.target.value)}/><small>{row.variant?.unit || row.product.unit || "đơn vị"}</small></td><td>{discountText(row)}</td><td>{dinhDangTien(row.price.unitPrice)}</td><td>{dinhDangTien(row.price.lineTotal)}</td><td><button className="quote-remove" type="button" onClick={() => removeProduct(row.id, row.variantId)}>Xóa</button></td></tr>;
          })}
        </tbody><tfoot><tr><th colSpan={4}>Tổng cộng tham khảo</th><td colSpan={2}>{totalSafe ? dinhDangTien(total) : "Vượt giới hạn"}</td></tr></tfoot></table></div>
        <section className="quote-print" id="bang-bao-gia">
          <h1>Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</h1><h2>Bảng báo giá tham khảo</h2><p>Ngày lập: {quoteDate || "—"}</p>
          <table><thead><tr><th>Sản phẩm</th><th>SKU</th><th>Số lượng</th><th>Đơn vị</th><th>Giá nền</th><th>Chiết khấu</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>
            {rows.map((row) => <tr key={`${row.id}:${row.variantId ?? "product"}`}><td>{row.variant ? `${row.product.name} · ${row.variant.name}` : row.product.name}</td><td>{row.variant?.sku ?? row.product.sku}</td><td>{row.quantity}</td><td>{row.variant?.unit || row.product.unit || "đơn vị"}</td><td>{dinhDangTien(row.price.basePrice)}</td><td>{discountText(row)}</td><td>{dinhDangTien(row.price.unitPrice)}</td><td>{dinhDangTien(row.price.lineTotal)}</td></tr>)}
          </tbody><tfoot><tr><th colSpan={7}>Tổng cộng tham khảo</th><td>{totalSafe ? dinhDangTien(total) : "Vượt giới hạn"}</td></tr></tfoot></table>
          <p>Đơn giá được tính từ giá nền và bậc số lượng đã cấu hình tại thời điểm lập. Khả năng cung ứng, thuế và điều kiện giao nhận cần được xác nhận trước khi chốt đơn.</p>
        </section>
        <p className="quote-disclaimer">Bảng trên là báo giá tham khảo tự tính theo dữ liệu sản phẩm hiện tại, chưa phải xác nhận đơn hàng.</p>
      </>}
      <div className="quote-export-actions">
        <button type="button" className="button button-outline-dark" disabled={!valid} onClick={() => xuatCsv(rows)}>Tải CSV danh sách</button>
        <button type="button" className="button button-orange" disabled={!valid} onClick={() => window.print()}>In / lưu PDF</button>
      </div>
    </section>
    <p className="quote-product-status" role="status">{notice}</p>
  </div>;
}
