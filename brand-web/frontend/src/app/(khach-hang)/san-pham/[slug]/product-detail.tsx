"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useCart } from "@/app/gio-hang";
import { giaTheoQuyCach, tinhDonGiaBaoGia, tinhGiaBaoGia } from "@/models/bao-gia";
import type { SanPhamChiTiet } from "@/models/san-pham-chi-tiet";
import BieuTuong from "./product-icon";
import ProductQuoteDialog, { type ProductQuoteHandle } from "./product-quote-dialog";
import SaoChepLienKet from "./sao-chep-lien-ket";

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

function mauSac(value: string) {
  const normalized = value.toLocaleLowerCase("vi");
  if (normalized.includes("đỏ") || normalized.includes("do")) return "#e43d3d";
  if (normalized.includes("cam")) return "#ed742c";
  if (normalized.includes("vàng") || normalized.includes("vang")) return "#f2c94c";
  if (normalized.includes("xanh rêu") || normalized.includes("reu")) return "#3f8f62";
  if (normalized.includes("xanh chuối") || normalized.includes("chuối")) return "#8ac926";
  if (normalized.includes("xanh biển") || normalized.includes("xanh dương") || normalized.includes("dương")) return "#3478d4";
  if (normalized.includes("xám") || normalized.includes("xam")) return "#87909b";
  if (normalized.includes("đen") || normalized.includes("den")) return "#1e293b";
  if (normalized.includes("trắng") || normalized.includes("trang")) return "#f8fafc";
  return "#d8dee8";
}

// Khi mô tả chỉ chứa liên kết đến hồ sơ, hiển thị mô tả ngắn kèm liên kết đó.
const catalogLinkOnly = /^(?:<p\b[^>]*>\s*)?<a\b[^>]*\bhref="\/ho-so-dan-khue\.pdf(?:#[^"]*)?"[^>]*>[^<]+<\/a>\s*(?:<\/p>)?$/i;

export default function ChiTietSanPham({ product, children }: { product: SanPhamChiTiet; children: ReactNode }) {
  const quoteDialogRef = useRef<ProductQuoteHandle>(null);
  const imageDialogRef = useRef<HTMLDialogElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const addCartButtonRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const catalogDocument = catalogLinkOnly.test(product.description?.trim() ?? "") ? product.description : null;
  const description = catalogDocument ? null : product.description?.trim();
  const [activeTab, setActiveTab] = useState("description");
  const { add: addCart } = useCart();
  const [cartFeedback, setCartFeedback] = useState<{ target: HTMLElement; message: string; version: number } | null>(null);
  const [cartError, setCartError] = useState("");
  const [variantId, setVariantId] = useState<number | null>(() =>
    product.variants.find((variant) => variant.is_default)?.id ?? product.variants[0]?.id ?? null,
  );
  const [quantityInput, setQuantityInput] = useState("1");
  const [activeImage, setActiveImage] = useState(0);
  const [imageExpanded, setImageExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const variant = product.variants.find((item) => item.id === variantId);
  const variantGroups = [...product.variants.reduce((groups, item) => {
    for (const attribute of item.attributes) {
      const values = groups.get(attribute.label) ?? [];
      if (!values.includes(attribute.value)) values.push(attribute.value);
      groups.set(attribute.label, values);
    }
    return groups;
  }, new Map<string, string[]>())];
  const gallery = variant?.image_ids.length
    ? variant.image_ids.map((id) => ({ id, alt_text: `${product.name} · ${variant.name}`, caption: null, source: "media" as const }))
    : product.images.map((image) => ({ ...image, source: "product" as const }));
  const { basePrice, confirmed, tiers } = giaTheoQuyCach(product, variant);
  const unit = variant?.unit || product.unit || "đơn vị";
  const sku = variant?.sku ?? product.sku;
  const stock = variant?.stock_status ?? product.stock_status;
  const quantity = Number(quantityInput);
  const validQuantity = Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 999999;
  const price = basePrice !== null && validQuantity && basePrice <= Math.floor(Number.MAX_SAFE_INTEGER / quantity)
    ? tinhGiaBaoGia(basePrice, quantity, tiers)
    : null;
  // Khi số lượng chưa hợp lệ vẫn hiển thị giá bán lẻ đã xác nhận.
  const unitPrice = price?.unitPrice ?? (confirmed ? basePrice : null);
  const displayedPrice = unitPrice !== null ? displayMoney(unitPrice) : "Liên hệ báo giá";
  const specs = specRows(product);
  const activeQuoteTier = validQuantity
    ? tiers.find((tier) => quantity >= tier.quantity_from && quantity <= tier.quantity_to)
    : undefined;
  const activePhoto = gallery[activeImage];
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
    { id: "description", label: "Mô tả sản phẩm" },
    { id: "specs", label: "Thông số kỹ thuật" },
    ...(basePrice !== null && tiers.length ? [{ id: "pricing", label: "Bảng giá theo số lượng" }] : []),
    { id: "reviews", label: "Đánh giá & bình luận" },
  ];
  const visibleTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : tabs[0].id;

  function changeImage(offset: number) {
    setActiveImage((current) => (current + offset + gallery.length) % gallery.length);
  }

  function openQuote() {
    quoteDialogRef.current?.open(validQuantity ? quantityInput : "");
  }

  function chooseAttribute(label: string, value: string) {
    const current = new Map((variant?.attributes ?? []).map((attribute) => [attribute.label, attribute.value]));
    current.set(label, value);
    const candidates = product.variants.filter((item) => item.attributes.some((attribute) => attribute.label === label && attribute.value === value));
    const next = candidates.sort((a, b) => {
      const score = (item: SanPhamChiTiet["variants"][number]) => item.attributes.reduce((total, attribute) => total + (current.get(attribute.label) === attribute.value ? 1 : 0), 0);
      return score(b) - score(a);
    })[0];
    if (next) {
      setVariantId(next.id);
      setActiveImage(0);
      setNotice("");
      setCartFeedback(null);
      setCartError("");
    }
  }

  // Giỏ hàng gom nhu cầu báo giá, giữ riêng từng quy cách và số lượng đã chọn.
  function addToCart() {
    setCartError("");
    try {
      addCart({
        id: `san-pham/${product.id}${variant ? `/bien-the/${variant.id}` : ""}`,
        name: product.name,
        href: `/san-pham/${product.slug}`,
        image: gallery[0] ? gallery[0].source === "media" ? `/api/anh-mo-ta/${gallery[0].id}` : `/api/anh-san-pham/${gallery[0].id}` : "/nhom-dung-cu-van-phong.png",
        sku,
        unit,
        ...(confirmed && basePrice !== null ? { basePrice, priceTiers: tiers } : {}),
        ...(variant ? { variantName: variant.name } : {}),
      }, quantity);
      const target = document.body;
      const message = "Thêm sản phẩm vào giỏ hàng thành công";
      setCartFeedback((current) => ({ target, message, version: (current?.version ?? 0) + 1 }));
    } catch (error) {
      setCartFeedback(null);
      setCartError(error instanceof Error ? error.message : "Chưa lưu được giỏ hàng. Vui lòng thử lại.");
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

  const quoteTierLabel = (tier: SanPhamChiTiet["quote_tiers"][number]) =>
    tier.discount_type === "percent" ? `Giảm ${tier.discount_value}%` : `Giảm ${displayMoney(tier.discount_value)} / ${unit}`;
  return <>
    <section className="product-detail-grid" aria-labelledby="product-title">
      <header className="product-heading">
        <div className="product-title-row">
          <h1 id="product-title">{product.name}</h1>
          <SaoChepLienKet/>
        </div>
        <div className="product-meta">
          <span>Mã SKU <strong>{sku}</strong></span>
          <span className={`product-stock${stock === "in_stock" ? " is-stock" : stock === "out_of_stock" ? " is-out" : ""}`}>{stockLabels[stock] ?? "Tình trạng cần xác nhận"}</span>
        </div>
      </header>

      <figure className="product-gallery" aria-label="Ảnh sản phẩm">
        <div className="product-main-image">
          {activePhoto ? <Image src={activePhoto.source === "media" ? `/api/anh-mo-ta/${activePhoto.id}` : `/api/anh-san-pham/${activePhoto.id}`} alt={activePhoto.alt_text || product.name} width={1380} height={1160} loading="eager" sizes="(max-width: 800px) calc(100vw - 32px), 50vw"/> : <p><BieuTuong name="image"/>Chưa có ảnh sản phẩm</p>}
          {activePhoto && <button type="button" className="product-image-zoom" aria-label="Phóng lớn ảnh sản phẩm" onClick={() => {
            imageDialogRef.current?.showModal();
            setImageExpanded(true);
          }}><BieuTuong name="zoom"/></button>}
          {gallery.length > 1 && <div className="product-gallery-arrows">
            <button type="button" aria-label="Ảnh trước" onClick={() => changeImage(-1)}><BieuTuong name="left"/></button>
            <button type="button" aria-label="Ảnh tiếp theo" onClick={() => changeImage(1)}><BieuTuong name="right"/></button>
          </div>}
          {gallery.length > 1 && <span className="product-gallery-count" aria-live="polite" aria-atomic="true" aria-label={`Ảnh ${activeImage + 1} trên ${gallery.length}`}>{activeImage + 1} / {gallery.length}</span>}
        </div>
        {gallery.length > 0 && <div className="product-thumbnails" role="group" aria-label="Chọn ảnh sản phẩm">
          {gallery.map((image, index) => <button type="button" key={`${image.source}-${image.id}`} aria-label={`Xem ảnh ${index + 1}`} aria-pressed={activeImage === index} onClick={() => setActiveImage(index)}>
            <Image src={image.source === "media" ? `/api/anh-mo-ta/${image.id}` : `/api/anh-san-pham/${image.id}`} alt="" fill sizes="64px"/>
          </button>)}
        </div>}
        {activePhoto?.caption && <figcaption className="product-gallery-caption">{activePhoto.caption}</figcaption>}
      </figure>

      <div className="product-purchase">
        {product.short_description && <p className="product-summary-copy">{product.short_description}</p>}

        {variant && variantGroups.length > 0 && <div className="product-configuration" aria-label="Chọn quy cách sản phẩm">
          {variantGroups.map(([label, values]) => {
            const selected = variant.attributes.find((attribute) => attribute.label === label)?.value;
            const isColor = label.toLocaleLowerCase("vi").includes("màu");
            return <fieldset className={`product-option-group${isColor ? " product-option-group--color" : ""}`} key={label}>
              <legend>{label}</legend>
              <div className="product-option-list">
                {values.map((value) => <button
                  type="button"
                  key={value}
                  className={`product-option${selected === value ? " is-selected" : ""}`}
                  aria-pressed={selected === value}
                  title={value}
                  onClick={() => chooseAttribute(label, value)}
                  {...(isColor ? { style: { "--option-color": mauSac(value) } as CSSProperties } : {})}
                >{isColor ? <span className="product-option-dot" aria-hidden="true" /> : value}</button>)}
              </div>
            </fieldset>;
          })}
          <p className="product-variant-summary">Đang chọn: <strong>{variant.name}</strong></p>
        </div>}

        <div className="product-order-line">
          <div className={`product-price-panel${unitPrice !== null ? " has-price" : ""}`}>
            <div className="product-price-readout" aria-live="polite" aria-atomic="true">
              <div className="product-price-value">{displayedPrice}{unitPrice !== null && <span> / {unit}</span>}</div>
              <span>{unitPrice !== null ? confirmed ? activeQuoteTier ? `Đơn giá sỉ · ${quoteTierLabel(activeQuoteTier)}` : "Đơn giá sản phẩm" : "Đơn giá tham khảo" : "Xác nhận giá theo quy cách và số lượng"}</span>
            </div>
            {unitPrice === null && <a className="product-price-phone" href={quotePhone.href}><BieuTuong name="phone"/>Gọi {quotePhone.display}</a>}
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
        {price && <p className="product-subtotal"><span>Tạm tính · {money.format(quantity)} {unit}</span><strong>{displayMoney(price.lineTotal)}</strong></p>}

        <div className="product-detail-actions">
          <button type="button" className="button product-primary-action" onClick={openQuote}><BieuTuong name="quote"/>Yêu cầu báo giá sỉ</button>
          <button ref={addCartButtonRef} type="button" className="button button-outline-dark product-add-cart" disabled={!validQuantity} onClick={addToCart}><BieuTuong name="cart"/>Thêm vào giỏ hàng</button>
        </div>
        {cartError && <p className="product-quote-error" role="alert">{cartError}</p>}
        {notice && <p className="product-detail-status" role="status">{notice}</p>}
        <Link className="product-return-link" href="/yeu-cau-bao-gia">
          <BieuTuong name="file"/>Báo giá sỉ
        </Link>
        <p className="product-detail-disclaimer">Điều kiện cung ứng, thuế và giao nhận cần được xác nhận trước khi chốt đơn.</p>
      </div>

      {quickSpecs.length > 0 && <section className="product-quick-specs" aria-labelledby="product-quick-spec-heading">
        <div className="product-quick-spec-header">
          <h2 id="product-quick-spec-heading">Thuộc tính sản phẩm</h2>
          <button type="button" onClick={() => showTab("specs")}>Xem đầy đủ<BieuTuong name="right"/></button>
        </div>
        <dl>{quickSpecs.slice(0, 4).map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
      </section>}
    </section>

    {cartFeedback && createPortal(
      <div className="dk-cart-feedback-viewport" aria-live="polite" aria-atomic="true">
        <div className="dk-cart-feedback" key={cartFeedback.version}>
          <p>{cartFeedback.message}</p>
          <Link href="/gio-hang">Xem giỏ hàng<BieuTuong name="right"/></Link>
          <button type="button" aria-label="Đóng thông báo" onClick={() => {
            setCartFeedback(null);
            addCartButtonRef.current?.focus({ preventScroll: true });
          }}><BieuTuong name="close"/></button>
        </div>
      </div>,
      cartFeedback.target,
    )}

    <div className="product-detail-secondary">
      <div className="product-information" ref={detailRef}>
        <div className="product-detail-tabs" role="tablist" aria-label="Thông tin sản phẩm">{tabs.map((tab) => <button key={tab.id} type="button" role="tab" id={`product-tab-${tab.id}`} aria-controls={`product-panel-${tab.id}`} aria-selected={visibleTab === tab.id} tabIndex={visibleTab === tab.id ? 0 : -1} ref={(node) => { tabRefs.current[tab.id] = node; }} onClick={() => setActiveTab(tab.id)} onKeyDown={(event) => moveTab(event, tab.id)}>{tab.label}</button>)}</div>
        <section className="product-info-panel product-detail-description" id="product-panel-description" role="tabpanel" aria-labelledby="product-tab-description" tabIndex={0} hidden={visibleTab !== "description"}>
          <h2>Mô tả sản phẩm</h2>
          {description
            ? <div className="product-description" dangerouslySetInnerHTML={{ __html: description }}/>
            : <div className="product-description"><p>{product.short_description?.trim() || "Mô tả sản phẩm đang được cập nhật."}</p></div>}
          {catalogDocument && <div className="product-catalog-document">
            <BieuTuong name="file"/>
            <div className="product-description" dangerouslySetInnerHTML={{ __html: catalogDocument }}/>
          </div>}
        </section>
        <section className="product-info-panel" id="product-panel-specs" role="tabpanel" aria-labelledby="product-tab-specs" tabIndex={0} hidden={visibleTab !== "specs"}>
          <h2>Thông số kỹ thuật</h2>
          <div className="product-specification"><dl>{fullSpecs.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></div>
        </section>
        {basePrice !== null && tiers.length > 0 && <section className="product-info-panel product-discount-tiers" id="product-panel-pricing" role="tabpanel" aria-labelledby="product-tab-pricing" tabIndex={0} hidden={visibleTab !== "pricing"}>
            <h2 id="product-quote-tiers-heading">Bảng giá theo số lượng</h2>
            <div className="product-quote-tier-table-wrap"><table>
              <thead><tr><th scope="col">Số lượng</th><th scope="col">Mức giảm</th><th scope="col">Đơn giá</th></tr></thead>
              <tbody>
                {tiers.map((tier) => {
                  const tierPrice = tinhDonGiaBaoGia(basePrice, tier.quantity_from, tiers);
                  return <tr className={activeQuoteTier === tier ? "is-current" : undefined} key={`${tier.quantity_from}-${tier.quantity_to}`}>
                    <th scope="row">{money.format(tier.quantity_from)}–{money.format(tier.quantity_to)} {unit}</th>
                    <td>{quoteTierLabel(tier)}</td>
                    <td>{displayMoney(tierPrice.unitPrice)} / {unit}</td>
                  </tr>;
                })}
                <tr className={!activeQuoteTier && validQuantity ? "is-current" : undefined}>
                  <th scope="row">Ngoài các bậc trên</th>
                  <td>Không giảm</td>
                  <td>{displayMoney(basePrice)} / {unit}</td>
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
          <Link href="/yeu-cau-bao-gia">Gửi yêu cầu báo giá<BieuTuong name="right"/></Link>
          <a href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer"><BieuTuong name="file"/>Hồ sơ năng lực</a>
        </div>
      </aside>
    </div>

    <dialog className="product-image-dialog" ref={imageDialogRef} aria-label={`Ảnh phóng lớn: ${product.name}`} onClose={() => setImageExpanded(false)} onKeyDown={(event) => {
      if (gallery.length > 1 && event.key === "ArrowLeft") changeImage(-1);
      if (gallery.length > 1 && event.key === "ArrowRight") changeImage(1);
    }} onClick={(event) => { if (event.target === imageDialogRef.current) imageDialogRef.current.close(); }}>
      <button type="button" className="product-image-close" aria-label="Đóng ảnh phóng lớn" onClick={() => imageDialogRef.current?.close()}><BieuTuong name="close"/></button>
      <div className="product-image-expanded">{imageExpanded && activePhoto && <Image src={activePhoto.source === "media" ? `/api/anh-mo-ta/${activePhoto.id}` : `/api/anh-san-pham/${activePhoto.id}`} alt={activePhoto.alt_text || product.name} fill sizes="90vw"/>}</div>
      {gallery.length > 1 && <div className="product-image-dialog-footer">
        <button type="button" aria-label="Ảnh phóng lớn trước" onClick={() => changeImage(-1)}><BieuTuong name="left"/></button>
        <p aria-live="polite">Ảnh {activeImage + 1} / {gallery.length}</p>
        <button type="button" aria-label="Ảnh phóng lớn tiếp theo" onClick={() => changeImage(1)}><BieuTuong name="right"/></button>
      </div>}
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
      basePrice={basePrice}
      tiers={tiers}
    />
  </>;
}
