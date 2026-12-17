"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { getAccount } from "@/app/actions";
import { submitConsultation } from "@/app/tu-van-actions";
import { tinhGiaBaoGia, type BacBaoGia, type GiaTinhBaoGia } from "@/models/bao-gia";
import BieuTuong from "./product-icon";

export type ProductQuoteHandle = { open: (initialQuantity: string) => void };

type QuoteProps = {
  ref: Ref<ProductQuoteHandle>;
  slug: string;
  productName: string;
  imageId?: number;
  sku: string;
  unit: string;
  variantName?: string;
  specs: string;
  quoteBase: number | null;
  fixedPrice: number | null;
  tiers: BacBaoGia[];
};

const whole = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const vnd = (amount: number) => `${whole.format(amount)} ₫`;

function validQuantity(quantity: number) {
  return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 999999;
}

function contactDetails(form: FormData) {
  return {
    name: String(form.get("contact_name") ?? "").trim(),
    phone: String(form.get("phone") ?? "").trim(),
    address: String(form.get("address") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    company: String(form.get("company") ?? "").trim(),
    notes: String(form.get("details") ?? "").trim(),
  };
}

export default function ProductQuoteDialog({
  ref, slug, productName, imageId, sku, unit, variantName, specs, quoteBase, fixedPrice, tiers,
}: QuoteProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const quantityField = useRef<HTMLInputElement>(null);
  const lastQuantity = useRef<string | null>(null);
  const [quantityText, setQuantityText] = useState("1");
  const [open, setOpen] = useState(false);
  const [adviceExpanded, setAdviceExpanded] = useState(false);
  const [sending, setSending] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [pdfMessage, setPdfMessage] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [deliveryNotice, setDeliveryNotice] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("dan-khue-account-token");
    if (!token) return;
    getAccount(token).then((account) => {
      if (!account) return;
      const fields = form.current?.elements;
      const name = fields?.namedItem("contact_name");
      const phone = fields?.namedItem("phone");
      const email = fields?.namedItem("email");
      const address = fields?.namedItem("address");
      if (name instanceof HTMLInputElement && !name.value) name.value = account.name;
      if (phone instanceof HTMLInputElement && !phone.value) phone.value = account.phone || "";
      if (email instanceof HTMLInputElement && !email.value) email.value = account.email;
      if (address instanceof HTMLInputElement && !address.value) address.value = account.address || "";
    }).catch(() => setError("Không thể tải hồ sơ tài khoản; bạn có thể nhập thông tin liên hệ thủ công."));
  }, []);

  const quantity = Number(quantityText);
  const valid = validQuantity(quantity);
  const activeTier = valid && quoteBase !== null
    ? tiers.find((tier) => quantity >= tier.quantity_from && quantity <= tier.quantity_to)
    : undefined;
  const nextTier = valid && quoteBase !== null ? tiers.find((tier) => tier.quantity_from > quantity) : undefined;
  const unitBase = quoteBase ?? fixedPrice;
  const productSpecs = specs.trim();
  const estimate: GiaTinhBaoGia | null = valid && unitBase !== null
    && unitBase <= Math.floor(Number.MAX_SAFE_INTEGER / quantity)
    ? tinhGiaBaoGia(unitBase, quantity, quoteBase !== null ? tiers : [])
    : null;

  function discountLabel(tier: BacBaoGia) {
    return tier.discount_type === "percent"
      ? `Giảm ${percent.format(tier.discount_value)}%`
      : `Giảm ${vnd(tier.discount_value)} / ${unit}`;
  }

  useImperativeHandle(ref, () => ({
    open(initialQuantity) {
      if (lastQuantity.current !== initialQuantity) {
        setQuantityText(initialQuantity);
        lastQuantity.current = initialQuantity;
      }
      setError("");
      setPdfMessage("");
      setSentMessage("");
      setDeliveryNotice("");
      setAdviceExpanded(false);
      dialog.current?.showModal();
      setOpen(true);
    },
  }), []);

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !valid) return;
    setSending(true);
    setError("");
    const { name, phone, address, email, company, notes } = contactDetails(new FormData(event.currentTarget));
    const message = [
      "YÊU CẦU BÁO GIÁ SẢN PHẨM",
      `Tên sản phẩm: ${productName}`,
      `Mã SKU: ${sku}`,
      variantName && `Quy cách đã chọn: ${variantName}`,
      `Số lượng: ${whole.format(quantity)} ${unit}`,
      company && `Doanh nghiệp / đơn vị: ${company}`,
      notes && `Nội dung ghi chú: ${notes}`,
      productSpecs && `Quy cách sản phẩm: ${productSpecs}`,
    ].filter(Boolean).join("\n");
    try {
      const accountToken = sessionStorage.getItem("dan-khue-account-token") || undefined;
      const result = await submitConsultation({
        kind: "quote", company, note: notes,
        name, phone, address, email, message, accountToken,
        items: [{
          name: productName,
          sku,
          unit,
          quantity,
          variantName,
          unitPrice: estimate?.unitPrice,
        }],
      });
      if (result.error) setError(result.error);
      else if (result.ok) {
        lastQuantity.current = null;
        setSentMessage(result.message);
        setDeliveryNotice(
          !result.zaloSent
            || !result.zaloDocumentSent
            || (result.emailConfigured && !result.emailSent)
            ? result.message
            : "",
        );
      } else setError("Chưa gửi được yêu cầu. Vui lòng thử lại.");
    } catch {
      setError("Chưa gửi được yêu cầu lúc này. Vui lòng thử lại sau.");
    } finally {
      setSending(false);
    }
  }

  async function exportPdf() {
    if (!form.current || !valid || exporting) return;
    setExporting(true);
    setError("");
    setPdfMessage("");
    const { name, phone, email, company, notes } = contactDetails(new FormData(form.current));
    const contact: [string, string][] = [
      ["Họ tên", name], ["Điện thoại", phone], ["Email", email], ["Doanh nghiệp / đơn vị", company],
    ];
    try {
      const { downloadProductQuote } = await import("./product-quote-pdf");
      await downloadProductQuote({
        slug, productName, sku, unit, variantName, quantity, price: estimate, notes, specs: productSpecs, activeTier,
        discount: activeTier ? discountLabel(activeTier) : "Chưa áp dụng",
        contact: contact.filter(([, value]) => value),
      });
      setPdfMessage("Đã tạo tệp PDF.");
    } catch {
      setError("Chưa xuất được PDF. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  }

  return <dialog
    className={sentMessage ? "product-quote-dialog product-quote-dialog--success" : "product-quote-dialog"}
    ref={dialog}
    aria-labelledby="quote-dialog-title"
    onClose={() => setOpen(false)}
    onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
  >
    <header className="product-quote-header">
      <h2 id="quote-dialog-title">{sentMessage ? "Yêu cầu báo giá" : "Báo giá sỉ / số lượng lớn"}</h2>
      <button type="button" className="product-quote-close" aria-label="Đóng biểu mẫu" onClick={() => dialog.current?.close()}>
        <BieuTuong name="close"/>
      </button>
    </header>
    {!sentMessage && <aside className="product-quote-advice" aria-labelledby="quote-advice-heading">
      <div className="product-quote-advice-hero">
        <p className="product-quote-advice-tag">Dành cho doanh nghiệp</p>
        <h3 id="quote-advice-heading">Tư vấn quy cách và báo giá theo số lượng</h3>
        <button type="button" className="product-quote-advice-toggle" aria-controls="quote-advice-body"
          aria-expanded={adviceExpanded} onClick={() => setAdviceExpanded(!adviceExpanded)}>
          {adviceExpanded ? "Thu gọn" : "Xem hỗ trợ"}
        </button>
      </div>
      <div className="product-quote-advice-body" id="quote-advice-body" data-expanded={adviceExpanded}>
        <div className="product-quote-advice-card">
          <BieuTuong name="quote"/>
          <div>
            <h4>Hỗ trợ chọn sản phẩm phù hợp</h4>
            <p>Cho Đan Khuê biết mục đích sử dụng và ngân sách để được tư vấn lựa chọn phù hợp.</p>
          </div>
        </div>
        <ul className="product-quote-advice-list" role="list">
          <li>Trao đổi về kích cỡ, chất liệu và quy cách cần đặt.</li>
          <li>Xác nhận đơn giá và chiết khấu theo số lượng thực tế.</li>
          <li>Thống nhất thời gian và địa điểm nhận hàng.</li>
        </ul>
      </div>
    </aside>}
    {sentMessage ? <section className="product-quote-success" role="status" aria-labelledby="quote-success-title">
      <span className="product-quote-success-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
      <div className="product-quote-success-copy">
        <h3 id="quote-success-title">Cảm ơn bạn đã gửi yêu cầu</h3>
        <p>Đan Khuê sẽ liên hệ với bạn trong thời gian sớm nhất.</p>
        {deliveryNotice && <p className="product-quote-delivery-note">{deliveryNotice}</p>}
      </div>
    </section> : <form className="product-quote-form" ref={form} onSubmit={sendRequest}>
      <div className="product-quote-content">
        <section className="product-quote-estimate" aria-label="Giá và chiết khấu">
          <div className="product-quote-order-line">
            <div className="product-quote-identity">
              {imageId && <div className="product-quote-thumbnail">
                {open && <Image src={`/api/anh-san-pham/${imageId}`} alt="" fill loading="eager" sizes="56px"/>}
              </div>}
              <div>
                <h3>{productName}</h3>
                <p className="product-quote-product-meta">SKU {sku}{variantName && ` · ${variantName}`}</p>
              </div>
            </div>
            <div className="product-quote-quantity">
              <label htmlFor="quote-order-quantity">Tổng số lượng dự kiến{unit !== "đơn vị" && ` (${unit})`}</label>
              <div className="product-quote-stepper">
                <button type="button" aria-label="Giảm số lượng báo giá" disabled={!valid || quantity <= 1}
                  onClick={() => setQuantityText(String(quantity - 1))}><BieuTuong name="minus"/></button>
                <input ref={quantityField} id="quote-order-quantity" name="quantity" type="number" inputMode="numeric" required
                  min="1" max="999999" step="1" value={quantityText}
                  aria-invalid={!valid} aria-describedby={!valid ? "quote-order-error" : undefined}
                  onChange={(event) => setQuantityText(event.target.value)}/>
                <button type="button" aria-label="Tăng số lượng báo giá" disabled={quantity >= 999999 && valid}
                  onClick={() => setQuantityText(String(valid ? quantity + 1 : 1))}><BieuTuong name="plus"/></button>
              </div>
            </div>
          </div>
          {!valid && <p className="product-quote-quantity-error" id="quote-order-error">Nhập số lượng nguyên từ 1 đến 999.999.</p>}
          {valid && <div className="product-quote-live-price" aria-live="polite" aria-atomic="true">
            {estimate ? <>
              <dl>
                <div><dt>Đơn giá gốc</dt><dd>{vnd(estimate.basePrice)}</dd></div>
                <div><dt>Chiết khấu</dt><dd>{activeTier ? discountLabel(activeTier) : "Chưa áp dụng"}</dd></div>
                <div><dt>Đơn giá sau giảm</dt><dd>{vnd(estimate.unitPrice)}</dd></div>
                <div className="product-quote-total"><dt>Tạm tính</dt><dd><bdi>{vnd(estimate.lineTotal)}</bdi></dd></div>
              </dl>
              <p>Giá tham khảo, chưa xác nhận thuế và giao nhận.</p>
            </> : <p><strong>{unitBase === null ? "Chiết khấu theo số lượng" : "Cần xác nhận giá"}</strong>
              {unitBase === null
                ? "Nhập tổng số lượng cần đặt. Đan Khuê sẽ xác nhận giá sỉ và mức chiết khấu theo quy cách, số lượng."
                : "Số lượng vượt giới hạn tính giá tự động. Bạn vẫn có thể gửi yêu cầu."}</p>}
          </div>}
          {quoteBase !== null && tiers.length > 0 && <details className="product-quote-tier-details">
            <summary>Xem các bậc chiết khấu</summary>
            <table>
              <thead><tr><th scope="col">Số lượng ({unit})</th><th scope="col">Chiết khấu</th></tr></thead>
              <tbody>{tiers.map((tier) => <tr key={tier.quantity_from} className={activeTier === tier ? "is-active-tier" : undefined}>
                <th scope="row">{whole.format(tier.quantity_from)}–{whole.format(tier.quantity_to)}</th>
                <td>{discountLabel(tier)}{activeTier === tier && <small>Đang áp dụng</small>}</td>
              </tr>)}</tbody>
            </table>
          </details>}
          {nextTier && <div className="product-quote-next-tier">
            <p>Mốc chiết khấu tiếp theo từ <strong>{whole.format(nextTier.quantity_from)} {unit}</strong> · {discountLabel(nextTier)}</p>
            <button type="button" onClick={() => {
              setQuantityText(String(nextTier.quantity_from));
              quantityField.current?.focus({ preventScroll: true });
            }}>Áp dụng mốc này</button>
          </div>}
          {productSpecs && <details className="product-quote-spec-details" key={sku}>
            <summary>Xem quy cách sản phẩm</summary>
            <p>{productSpecs}</p>
          </details>}
        </section>
        <section className="product-quote-contact" aria-labelledby="product-quote-contact-heading">
          <h3 id="product-quote-contact-heading">Thông tin liên hệ</h3>
          <div className="product-quote-form-grid">
            <label>Họ tên *<input name="contact_name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Ví dụ: Nguyễn Văn An"/></label>
            <label>Số điện thoại *<input name="phone" type="tel" required minLength={8} maxLength={30} autoComplete="tel" placeholder="Ví dụ: 09xx xxx xxx"/></label>
            <label>Email nhận báo giá *<input name="email" type="email" required maxLength={190} autoComplete="email" placeholder="ten@congty.vn"/></label>
            <label><span>Doanh nghiệp <small>(tùy chọn)</small></span><input name="company" maxLength={180} autoComplete="organization" placeholder="Tên công ty hoặc đơn vị"/></label>
            <label className="wide"><span>Địa chỉ nhận hàng <small>(tùy chọn)</small></span><input name="address" maxLength={500} autoComplete="street-address" placeholder="Địa chỉ sẽ được lấy từ hồ sơ nếu bạn đã đăng nhập"/></label>
            <label className="wide"><span>Nội dung ghi chú <small>(tùy chọn)</small></span>
              <textarea key={sku} name="details" rows={2} maxLength={2000} placeholder="Ví dụ: chia size, màu sắc hoặc yêu cầu giao hàng"/>
            </label>
          </div>
        </section>
      </div>
      <footer className="product-quote-footer">
        {error && <p className="product-quote-error" role="alert">{error}</p>}
        {pdfMessage && <p className="product-quote-pdf-status" role="status">{pdfMessage}</p>}
        <div className="product-quote-footer-actions">
          <button type="button" className="button product-quote-export" disabled={!valid || exporting} onClick={exportPdf}>
            <BieuTuong name="file"/>{exporting ? "Đang tạo PDF…" : "Xuất PDF"}
          </button>
          <button type="submit" className="button button-orange" disabled={sending}>{sending ? "Đang gửi…" : "Gửi yêu cầu báo giá sỉ"}</button>
        </div>
      </footer>
    </form>}
  </dialog>;
}
