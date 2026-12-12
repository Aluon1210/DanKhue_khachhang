"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useCart } from "@/app/gio-hang";
import { tinhDonGiaBaoGia, tinhGiaBaoGia } from "@/models/bao-gia";
import type { SanPhamChiTiet } from "@/models/san-pham-chi-tiet";
import BieuTuong from "./product-icon";
import ProductQuoteDialog, { type ProductQuoteHandle } from "./product-quote-dialog";

const STORAGE_KEY = "dan-khue-bao-gia-san-pham-v1";
const quotePhone = { href: "tel:0989062212", display: "0989 062 212" };
const money = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const displayMoney = (value: number) => `${money.format(value)} ₫`;
const stockLabels: Record<string, string> = {
  in_stock: "Còn hàng",
  on_request: "Tình trạng cần xác nhận",
  out_of_stock: "Tạm hết hàng",
};

function readCatalogAttributes(value: string | null) {
  if (!value) return [];
  return value.split(/\r?\n/).flatMap((line) => {
    const separator = line.indexOf(":");
    if (separator <= 0) return [];
    return [{ label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() }].filter((item) => item.label && item.value);
  });
}

function specRows(product: SanPhamChiTiet) {
  const rows = readCatalogAttributes(product.catalog_attributes);
  const seen = new Set(rows.map((row) => row.label.toLocaleLowerCase("vi")));
  if (product.brand_name && !seen.has("thương hiệu")) rows.push({ label: "Thương hiệu", value: product.brand_name });
  return rows;
}

export default function ChiTietSanPham({ product, children }: { product: SanPhamChiTiet; children: ReactNode }) {
  const quoteDialogRef = useRef<ProductQuoteHandle>(null);
  const imageDialogRef = useRef<HTMLDialogElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const primarySlotRef = useRef<HTMLDivElement>(null);
  const cartFeedbackRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activeTab, setActiveTab] = useState(product.description ? "description" : "specs");
  const [shareNotice, setShareNotice] = useState("");
  const { add: addCart } = useCart();
  const [cartNotice, setCartNotice] = useState("");
  const [cartFeedbackVersion, setCartFeedbackVersion] = useState(0);
  const [cartError, setCartError] = useState("");
  const [variantId, setVariantId] = useState<number | null>(() =>
    product.variants.find((variant) => variant.is_default)?.id ?? product.variants[0]?.id ?? null,
  );
  const [quantityInput, setQuantityInput] = useState("1");
  const [activeImage, setActiveImage] = useState(0);
  const [imageExpanded, setImageExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const variant = product.variants.find((item) => item.id === variantId);
  const pricingMode = variant?.pricing_mode ?? product.pricing_mode;
  const unit = variant?.unit || product.unit || "đơn vị";
  const sku = variant?.sku ?? product.sku;
  const stock = variant?.stock_status ?? product.stock_status;
  const quantity = Number(quantityInput);
  const validQuantity = Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 999999;
  const quoteBase = pricingMode === "quote" && product.pricing_mode === "quote" ? product.quote_base_price_vnd : null;
  const quotePrice = quoteBase && validQuantity && quoteBase <= Math.floor(Number.MAX_SAFE_INTEGER / quantity)
    ? tinhGiaBaoGia(quoteBase, quantity, product.quote_tiers)
    : null;
  const fixedPrice = pricingMode === "fixed" ? variant?.price_vnd ?? product.sale_price_vnd ?? product.price_vnd : null;
  const hasDisplayedPrice = pricingMode === "fixed" ? fixedPrice !== null : quotePrice !== null;
  const displayedPrice = pricingMode === "fixed"
    ? fixedPrice !== null ? displayMoney(fixedPrice) : "Giá cần được xác nhận"
    : quotePrice ? displayMoney(quotePrice.unitPrice) : "Liên hệ báo giá";
  const specs = specRows(product);
  const activeQuoteTier = validQuantity
    ? product.quote_tiers.find((tier) => quantity >= tier.quantity_from && quantity <= tier.quantity_to)
    : undefined;
  const activePhoto = product.images[activeImage];
  const unitPrice = fixedPrice ?? quotePrice?.unitPrice;
  const total = validQuantity && unitPrice !== undefined ? unitPrice * quantity : null;
  const quickSpecs = [
    ...(variant?.attributes ?? []),
    ...specs,
  ].filter((row, index, rows) => rows.findIndex((item) => item.label.toLocaleLowerCase("vi") === row.label.toLocaleLowerCase("vi")) === index);
  const fullSpecs = [
    { label: "Mã sản phẩm", value: sku },
    ...(product.category_name ? [{ label: "Nhóm sản phẩm", value: product.category_name }] : []),
    ...quickSpecs,
    ...(unit !== "đơn vị" ? [{ label: "Đơn vị tính", value: unit }] : []),
    { label: "Tình trạng", value: stockLabels[stock] ?? "Tình trạng cần xác nhận" },
  ];
  const tabs = [
    ...(product.description ? [{ id: "description", label: "Mô tả sản phẩm" }] : []),
    { id: "specs", label: "Thông số kỹ thuật" },
    ...(pricingMode === "quote" && quoteBase ? [{ id: "pricing", label: "Bảng giá theo số lượng" }] : []),
    { id: "reviews", label: "Đánh giá & bình luận" },
  ];
  const visibleTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : tabs[0].id;

  useEffect(() => {
    const feedback = cartFeedbackRef.current;
    const toolbar = primarySlotRef.current;
    if (feedback && toolbar && getComputedStyle(toolbar).position === "fixed"
      && feedback.getBoundingClientRect().bottom > toolbar.getBoundingClientRect().top) {
      feedback.scrollIntoView({ block: "nearest" });
    }
  }, [cartFeedbackVersion]);

  function changeImage(offset: number) {
    setActiveImage((current) => (current + offset + product.images.length) % product.images.length);
  }

  function openQuote() {
    quoteDialogRef.current?.open(validQuantity ? quantityInput : "");
  }

  // Giỏ hàng gom nhu cầu báo giá, giữ riêng từng quy cách và số lượng đã chọn.
  function addToCart() {
    setCartNotice("");
    setCartError("");
    if (pricingMode === "fixed" && unitPrice === undefined) {
      setCartError("Sản phẩm chưa có giá bán được xác nhận. Vui lòng yêu cầu báo giá.");
      return;
    }
    try {
      addCart({
        id: `san-pham/${product.id}${variant ? `/bien-the/${variant.id}` : ""}`,
        name: product.name,
        href: `/san-pham/${product.slug}`,
        image: product.images[0] ? `/api/anh-san-pham/${product.images[0].id}` : "/nhom-dung-cu-van-phong.png",
        sku,
        unit,
        ...(pricingMode === "fixed" && unitPrice !== undefined ? { unitPrice } : {}),
        ...(variant ? { variantName: variant.name } : {}),
      }, quantity);
      setCartNotice(`Đã thêm ${money.format(quantity)} ${unit} ${product.name}${variant ? ` · ${variant.name}` : ""} vào giỏ hàng.${pricingMode === "quote" ? " Giá sẽ được xác nhận khi gửi yêu cầu báo giá." : ""}`);
      setCartFeedbackVersion((current) => current + 1);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : "Chưa lưu được giỏ hàng. Vui lòng thử lại.");
    }
  }

  async function copyProductLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareNotice("Đã sao chép liên kết sản phẩm.");
    } catch {
      setShareNotice("Bạn có thể sao chép liên kết từ thanh địa chỉ trình duyệt.");
    }
  }

  function showTab(id: string) {
    setActiveTab(id);
    detailRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    tabRefs.current[id]?.focus({ preventScroll: true });
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, current: string) {
    const index = tabs.findIndex((tab) => tab.id === current);
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
      : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
      : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setActiveTab(tabs[next].id);
    tabRefs.current[tabs[next].id]?.focus();
  }

  function addToQuoteList() {
    if (!quoteBase || !validQuantity || quoteBase > Math.floor(Number.MAX_SAFE_INTEGER / quantity)) {
      setNotice("Không thể tính báo giá cho số lượng này. Kiểm tra giá nền và nhập số lượng hợp lệ.");
      return;
    }
    try {
      tinhGiaBaoGia(quoteBase, quantity, product.quote_tiers);
      const current: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(current)) throw new Error("Danh sách báo giá đã lưu không đúng định dạng.");
      const next = current.filter((entry) => entry && typeof entry === "object" && Number.isSafeInteger(entry.id)
        && Number.isSafeInteger(entry.quantity) && entry.quantity >= 1 && entry.quantity <= 999999);
      const item = { id: product.id, quantity, ...(variant ? { variantId: variant.id } : {}) };
      const existing = next.findIndex((entry) => entry.id === product.id && (entry.variantId ?? null) === (variant?.id ?? null));
      if (existing >= 0) next[existing] = item;
      else next.push(item);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice(`${variant ? `${variant.name} của ` : ""}${product.name} đã được thêm vào bảng báo giá.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Không lưu được danh sách báo giá. Hãy thử lại.");
    }
  }

  const quoteTierLabel = (tier: SanPhamChiTiet["quote_tiers"][number]) =>
    tier.discount_type === "percent" ? `Giảm ${tier.discount_value}%` : `Giảm ${displayMoney(tier.discount_value)} / ${unit}`;
  return <>
    <section className="product-detail-grid" aria-labelledby="product-title">
      <header className="product-heading">
        <div className="product-title-row">
          <h1 id="product-title">{product.name}</h1>
          <button type="button" className="product-share-button" aria-label="Sao chép liên kết sản phẩm" title="Sao chép liên kết" onClick={copyProductLink}><BieuTuong name="link"/></button>
        </div>
        {shareNotice && <p className="product-share-notice" role="status">{shareNotice}</p>}
        <div className="product-meta">
          <span>Mã SKU <strong>{sku}</strong></span>
          <span className={`product-stock${stock === "in_stock" ? " is-stock" : stock === "out_of_stock" ? " is-out" : ""}`}>{stockLabels[stock] ?? "Tình trạng cần xác nhận"}</span>
        </div>
      </header>

      <div className="product-overview">
        <figure className="product-gallery" aria-label="Ảnh sản phẩm">
          <div className="product-main-image">
            {activePhoto ? <Image src={`/api/anh-san-pham/${activePhoto.id}`} alt={activePhoto.alt_text || product.name} fill loading="eager" sizes="(max-width: 760px) calc(100vw - 36px), (max-width: 1320px) 50vw, 640px"/> : <p><BieuTuong name="image"/>Chưa có ảnh sản phẩm</p>}
            {activePhoto && <button type="button" className="product-image-zoom" aria-label="Phóng lớn ảnh sản phẩm" onClick={() => {
              imageDialogRef.current?.showModal();
              setImageExpanded(true);
            }}><BieuTuong name="zoom"/></button>}
            {product.images.length > 1 && <div className="product-gallery-arrows">
              <button type="button" aria-label="Ảnh trước" onClick={() => changeImage(-1)}><BieuTuong name="left"/></button>
              <button type="button" aria-label="Ảnh tiếp theo" onClick={() => changeImage(1)}><BieuTuong name="right"/></button>
            </div>}
            {product.images.length > 1 && <span className="product-gallery-count" aria-live="polite" aria-atomic="true" aria-label={`Ảnh ${activeImage + 1} trên ${product.images.length}`}>{activeImage + 1} / {product.images.length}</span>}
          </div>
          {product.images.length > 0 && <div className="product-thumbnails" role="group" aria-label="Chọn ảnh sản phẩm">
            {product.images.map((image, index) => <button type="button" key={image.id} aria-label={`Xem ảnh ${index + 1}`} aria-pressed={activeImage === index} onClick={() => setActiveImage(index)}>
              <Image src={`/api/anh-san-pham/${image.id}`} alt="" fill loading={index === 0 ? "eager" : "lazy"} sizes="(max-width: 760px) 54px, 64px"/>
            </button>)}
          </div>}
          {activePhoto?.caption && <figcaption className="product-gallery-caption">{activePhoto.caption}</figcaption>}
        </figure>
        {specs.length > 0 && <section className="product-quick-specs" aria-labelledby="product-quick-spec-heading">
          <div className="product-quick-spec-header">
            <h2 id="product-quick-spec-heading">Thuộc tính sản phẩm</h2>
            <button type="button" onClick={() => showTab("specs")}>Xem đầy đủ<BieuTuong name="right"/></button>
          </div>
          <dl>{specs.slice(0, 4).map((row, index) => <div key={index}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
        </section>}
      </div>

      <div className="product-purchase">
        {product.short_description && <p className="product-summary-copy">{product.short_description}</p>}

        {variant && <div className="product-configuration">
          <label htmlFor="product-variant">Quy cách sản phẩm</label>
          <select id="product-variant" value={variant.id} onChange={(event) => {
            setVariantId(Number(event.target.value));
            setNotice("");
            setCartNotice("");
            setCartError("");
          }}>
            {product.variants.map((item) => <option key={item.id} value={item.id}>
              {item.name} · {item.sku}
            </option>)}
          </select>
          {variant.attributes.length > 0 && <dl className="product-variant-attributes" aria-label="Thuộc tính quy cách đang chọn" aria-live="polite">
            {variant.attributes.map((attribute, index) => <div key={index}>
              <dt>{attribute.label}</dt><dd>{attribute.value}</dd>
            </div>)}
          </dl>}
        </div>}

        <div className="product-order-line">
          <div className={`product-price-panel${hasDisplayedPrice ? " has-price" : ""}`}>
            <div className="product-price-readout" aria-live="polite" aria-atomic="true">
              <div className="product-price-value">{displayedPrice}{hasDisplayedPrice && <span> / {unit}</span>}</div>
              <span>{hasDisplayedPrice ? pricingMode === "quote" ? "Đơn giá tham khảo" : "Đơn giá sản phẩm" : "Xác nhận giá theo quy cách và số lượng"}</span>
            </div>
            {!hasDisplayedPrice && <a className="product-price-phone" href={quotePhone.href}><BieuTuong name="phone"/>Gọi {quotePhone.display}</a>}
          </div>
          <div className="product-quantity-control">
            <label htmlFor="product-quote-quantity">Số lượng{unit !== "đơn vị" && <span> ({unit})</span>}</label>
            <div>
              <button type="button" aria-label="Giảm số lượng" disabled={quantity <= 1} onClick={() => setQuantityInput(String(validQuantity ? quantity - 1 : 1))}><BieuTuong name="minus"/></button>
              <input id="product-quote-quantity" type="number" inputMode="numeric" min="1" max="999999" step="1" value={quantityInput} aria-invalid={!validQuantity} aria-describedby={!validQuantity ? "product-quantity-error" : undefined} onChange={(event) => setQuantityInput(event.target.value)}/>
              <button type="button" aria-label="Tăng số lượng" disabled={quantity >= 999999 && validQuantity} onClick={() => setQuantityInput(String(validQuantity ? quantity + 1 : 1))}><BieuTuong name="plus"/></button>
            </div>
          </div>
        </div>
        {!validQuantity && <p id="product-quantity-error" className="product-quote-error" role="alert">Nhập số lượng nguyên từ 1 đến 999.999.</p>}
        {total !== null && Number.isSafeInteger(total) && <p className="product-subtotal"><span>Tạm tính · {money.format(quantity)} {unit}</span><strong>{displayMoney(total)}</strong></p>}

        <div className="product-detail-actions">
          <div className="product-primary-slot" ref={primarySlotRef}><button type="button" className="button button-orange product-primary-action" onClick={openQuote}><BieuTuong name="quote"/>Yêu cầu báo giá sỉ</button></div>
          <button type="button" className="button button-outline-dark product-add-cart" disabled={!validQuantity} onClick={addToCart}><BieuTuong name="cart"/>Thêm vào giỏ hàng</button>
          {pricingMode === "quote" && quoteBase && <button type="button" className="button button-outline-dark product-save-quote" disabled={!validQuantity || !quotePrice} onClick={addToQuoteList}><BieuTuong name="list"/>Lưu vào bảng báo giá</button>}
        </div>
        {cartNotice && <div className="product-cart-feedback" ref={cartFeedbackRef}><p key={cartFeedbackVersion} role="status">{cartNotice}</p><Link href="/gio-hang">Xem giỏ hàng<BieuTuong name="right"/></Link></div>}
        {cartError && <p className="product-quote-error" role="alert">{cartError}</p>}
        {notice && <p className="product-detail-status" role="status">{notice}</p>}
        <Link className="product-return-link" href="/bao-gia-san-pham#quote-summary-heading">
          <BieuTuong name="file"/>Báo giá sỉ
        </Link>
        <p className="product-detail-disclaimer">Điều kiện cung ứng, thuế và giao nhận cần được xác nhận trước khi chốt đơn.</p>
      </div>
    </section>

    <div className="product-detail-secondary">
      <div className="product-information" ref={detailRef}>
        <div className="product-detail-tabs" role="tablist" aria-label="Thông tin sản phẩm">{tabs.map((tab) => <button key={tab.id} type="button" role="tab" id={`product-tab-${tab.id}`} aria-controls={`product-panel-${tab.id}`} aria-selected={visibleTab === tab.id} tabIndex={visibleTab === tab.id ? 0 : -1} ref={(node) => { tabRefs.current[tab.id] = node; }} onClick={() => setActiveTab(tab.id)} onKeyDown={(event) => moveTab(event, tab.id)}>{tab.label}</button>)}</div>
        {product.description && <section className="product-info-panel product-detail-description" id="product-panel-description" role="tabpanel" aria-labelledby="product-tab-description" tabIndex={0} hidden={visibleTab !== "description"}>
          <h2>Mô tả sản phẩm</h2>
          <div className="product-description" dangerouslySetInnerHTML={{ __html: product.description }}/>
        </section>}
        <section className="product-info-panel" id="product-panel-specs" role="tabpanel" aria-labelledby="product-tab-specs" tabIndex={0} hidden={visibleTab !== "specs"}>
          <h2>Thông số kỹ thuật</h2>
          <div className="product-specification"><dl>{fullSpecs.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></div>
        </section>
        {pricingMode === "quote" && quoteBase !== null && <section className="product-info-panel product-discount-tiers" id="product-panel-pricing" role="tabpanel" aria-labelledby="product-tab-pricing" tabIndex={0} hidden={visibleTab !== "pricing"}>
            <h2 id="product-quote-tiers-heading">Bảng giá theo số lượng</h2>
            <div className="product-quote-tier-table-wrap"><table>
              <thead><tr><th scope="col">Số lượng</th><th scope="col">Mức giảm</th><th scope="col">Đơn giá</th></tr></thead>
              <tbody>
                {product.quote_tiers.map((tier) => {
                  const tierPrice = tinhDonGiaBaoGia(quoteBase, tier.quantity_from, product.quote_tiers);
                  return <tr className={activeQuoteTier === tier ? "is-current" : undefined} key={`${tier.quantity_from}-${tier.quantity_to}`}>
                    <th scope="row">{money.format(tier.quantity_from)}–{money.format(tier.quantity_to)} {unit}</th>
                    <td>{quoteTierLabel(tier)}</td>
                    <td>{displayMoney(tierPrice.unitPrice)} / {unit}</td>
                  </tr>;
                })}
                <tr className={!activeQuoteTier && validQuantity ? "is-current" : undefined}>
                  <th scope="row">{product.quote_tiers.length ? "Ngoài các bậc trên" : "Mọi số lượng"}</th>
                  <td>Không giảm</td>
                  <td>{displayMoney(quoteBase)} / {unit}</td>
                </tr>
              </tbody>
            </table></div>
            <p>Đơn giá trong bảng áp dụng theo quy cách đã chọn. Thành tiền được cập nhật theo số lượng bạn nhập ở trên.</p>
        </section>}
        <div className="product-info-panel" id="product-panel-reviews" role="tabpanel" aria-labelledby="product-tab-reviews" tabIndex={0} hidden={visibleTab !== "reviews"}>{children}</div>
      </div>
      <aside className="product-support" aria-labelledby="product-support-title">
        <h2 id="product-support-title">Hỗ trợ mua hàng</h2>
        <div className="product-contact-options">
          <a href={quotePhone.href}><BieuTuong name="phone"/><span><strong>{quotePhone.display}</strong><span>Tư vấn sản phẩm</span></span></a>
          <a href="mailto:baoholaodongdankhue@gmail.com"><BieuTuong name="mail"/><span>Gửi email cho Đan Khuê</span></a>
        </div>
        <div className="product-purchase-links">
          <Link href="/bao-gia-san-pham">Xem sản phẩm báo giá<BieuTuong name="right"/></Link>
          <a href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer"><BieuTuong name="file"/>Hồ sơ năng lực</a>
        </div>
      </aside>
    </div>

    <dialog className="product-image-dialog" ref={imageDialogRef} aria-label={`Ảnh phóng lớn: ${product.name}`} onClose={() => setImageExpanded(false)} onKeyDown={(event) => {
      if (product.images.length > 1 && event.key === "ArrowLeft") changeImage(-1);
      if (product.images.length > 1 && event.key === "ArrowRight") changeImage(1);
    }} onClick={(event) => { if (event.target === imageDialogRef.current) imageDialogRef.current.close(); }}>
      <button type="button" className="product-image-close" aria-label="Đóng ảnh phóng lớn" onClick={() => imageDialogRef.current?.close()}><BieuTuong name="close"/></button>
      <div className="product-image-expanded">{imageExpanded && activePhoto && <Image src={`/api/anh-san-pham/${activePhoto.id}`} alt={activePhoto.alt_text} fill sizes="90vw"/>}</div>
      <div className="product-image-dialog-footer">
        <button type="button" aria-label="Ảnh phóng lớn trước" disabled={product.images.length < 2} onClick={() => changeImage(-1)}><BieuTuong name="left"/></button>
        <p aria-live="polite">Ảnh {activeImage + 1} / {product.images.length}</p>
        <button type="button" aria-label="Ảnh phóng lớn tiếp theo" disabled={product.images.length < 2} onClick={() => changeImage(1)}><BieuTuong name="right"/></button>
      </div>
    </dialog>

    <ProductQuoteDialog
      ref={quoteDialogRef}
      slug={product.slug}
      productName={product.name}
      imageId={product.images[0]?.id}
      sku={sku}
      unit={unit}
      variantName={variant?.name}
      specs={variant ? quickSpecs.map(({label, value}) => `${label}: ${value}`).join("\n") : product.catalog_attributes || ""}
      quoteBase={quoteBase}
      fixedPrice={fixedPrice}
      tiers={product.quote_tiers}
    />
  </>;
}
