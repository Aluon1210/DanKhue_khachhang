"use client";

import { useEffect, useRef, useState } from "react";
import type { BacBaoGia } from "@/models/bao-gia";
import type { LinhVuc } from "./du-lieu-danh-muc";
import { useCart, type CartItem } from "./gio-hang";
import TheSanPham, { LuoiSanPham } from "./the-san-pham";
import { giaTheSanPham } from "./gia-the-san-pham";
import ProductQuoteDialog, { type ProductQuoteHandle } from "./(khach-hang)/san-pham/[slug]/product-quote-dialog";

export type SanPhamNhom = {
  slug: string;
  description: string | null;
  pricing_mode: "fixed" | "quote";
  price_vnd: number | null;
  sale_price_vnd: number | null;
  card_unit: string | null;
  cartItem: Omit<CartItem, "quantity">;
  imageId?: number;
  sku: string;
  unit: string;
  specs: string;
  basePrice: number | null;
  tiers: BacBaoGia[];
};

function TieuDeBoLoc() {
  return <>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
      <circle cx="8.5" cy="7" r="2.5" />
      <circle cx="15.5" cy="17" r="2.5" />
    </svg>
    Nhóm hàng
  </>;
}

// Lọc theo nhóm và mở báo giá từ cùng kiểu thẻ sản phẩm ở trang chủ.
// nhomCon cho biết tên bộ lọc của từng sản phẩm được gán thêm từ trang quản trị, theo slug.
export default function BoLocDanhMuc({ field, products, nhomCon }: {
  field: Pick<LinhVuc, "groups">; products: SanPhamNhom[]; nhomCon: Record<string, string>;
}) {
  const [filter, setFilter] = useState("Tất cả");
  const [expanded, setExpanded] = useState(false);
  const filterToggle = useRef<HTMLButtonElement>(null);
  const { add: addToCart } = useCart();
  const quoteDialogRef = useRef<ProductQuoteHandle>(null);
  const [quoteProduct, setQuoteProduct] = useState<SanPhamNhom | null>(null);
  const items = [
    ...field.groups.map((group) => ({
      id: group.id, name: group.name, image: group.image, description: group.examples as string | null,
      slug: group.productSlug, filter: group.filter, price: null as number | null, unit: "",
    })),
    ...products.filter((product) => product.slug in nhomCon).map((product) => ({
      id: `san-pham-${product.slug}`, name: product.cartItem.name,
      image: product.imageId ? `/api/anh-san-pham/${product.imageId}` : null, description: product.description,
      slug: product.slug, filter: nhomCon[product.slug], price: product.cartItem.basePrice ?? null, unit: product.unit,
    })),
  ];
  const filters = ["Tất cả", ...new Set(items.map((item) => item.filter))];
  const shown = filter === "Tất cả" ? items : items.filter((item) => item.filter === filter);

  useEffect(() => {
    if (quoteProduct) quoteDialogRef.current?.open("1");
  }, [quoteProduct]);

  function openQuote(product: SanPhamNhom) {
    if (quoteProduct === product) quoteDialogRef.current?.open("1");
    else setQuoteProduct(product);
  }

  function addProductToCart(product: SanPhamNhom) {
    addToCart(product.cartItem);
  }

  function closeFilter() {
    setExpanded(false);
    filterToggle.current?.focus({ preventScroll: true });
  }

  return <section className="catalog-section container" id="danh-sach" aria-label="Danh sách nhóm hàng" onKeyDown={(event) => {
    if (expanded && event.key === "Escape") closeFilter();
  }}>
    <div className="catalog-filter-toolbar">
      <button
        className="catalog-filter-toggle"
        type="button"
        ref={filterToggle}
        aria-label={`Lọc nhóm hàng, đang chọn ${filter}`}
        aria-expanded={expanded}
        aria-controls="catalog-filter-options"
        onClick={() => setExpanded((open) => !open)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>
    </div>
    <div className="catalog-workspace">
      <aside className="catalog-filter" aria-label="Lọc nhóm hàng" data-expanded={expanded}>
        <fieldset>
          <legend><TieuDeBoLoc /></legend>
          <div className="catalog-filter-options" id="catalog-filter-options">
            {filters.map((label) => {
              const count = label === "Tất cả" ? items.length : items.filter((item) => item.filter === label).length;
              return (
                <label key={label}>
                  <input
                    type="radio" name="nhom-hang" value={label} checked={filter === label}
                    onChange={() => setFilter(label)}
                    onClick={(event) => {
                      // Giữ danh sách mở khi dùng phím mũi tên để duyệt nhóm.
                      if (expanded && event.detail > 0) closeFilter();
                    }}
                  />
                  <span>{label}</span>
                  <span className="catalog-filter-count">{count}<span className="visually-hidden"> mặt hàng</span></span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="catalog-help"><h3>Chưa rõ mã hàng?</h3><p>Gửi ảnh, nhãn hoặc mô tả để cùng đối chiếu.</p><a href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Trao đổi qua Zalo</a></div>
      </aside>
      {filter !== "Tất cả" && <div className="catalog-result-line">
        <button type="button" onClick={() => setFilter("Tất cả")}>Xóa bộ lọc</button>
      </div>}
      <div className="catalog-results">
        {shown.length ? <LuoiSanPham>{shown.map((item) => {
          const product = products.find(({ slug }) => slug === item.slug);
          const gia = product ? giaTheSanPham({ ...product, unit: product.card_unit }) : { description: null, priceDetails: null };
          return (
            <TheSanPham
              key={item.id} product={{ id: item.id, name: product?.cartItem.name ?? item.name,
                image: product ? (product.imageId ? `/api/anh-san-pham/${product.imageId}` : null) : item.image,
                description: product ? gia.description : item.description,
                priceDetails: gia.priceDetails, href: `/san-pham/${item.slug}` }}
              action={product ? "Báo giá" : "Xem nhóm hàng"}
              onAction={product && (() => openQuote(product))}
              onAddToCart={product && (() => addProductToCart(product))}
            />
          );
        })}</LuoiSanPham> : <div className="catalog-empty"><h3>Chưa có nhóm hàng</h3><p>Nếu bạn đã có ảnh hay mã hàng, hãy gửi cho Đan Khuê để cùng đối chiếu.</p><a className="text-link" href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Gửi thông tin qua Zalo</a></div>}
      </div>
    </div>
    {quoteProduct && <div className="product-detail-surface">
      <ProductQuoteDialog
        ref={quoteDialogRef}
        slug={quoteProduct.slug}
        productName={quoteProduct.cartItem.name}
        imageId={quoteProduct.imageId}
        sku={quoteProduct.sku}
        unit={quoteProduct.unit}
        variantName={quoteProduct.cartItem.variantName}
        specs={quoteProduct.specs}
        basePrice={quoteProduct.basePrice}
        tiers={quoteProduct.tiers}
      />
    </div>}
  </section>;
}
