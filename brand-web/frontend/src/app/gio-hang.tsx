"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getAccount } from "./actions";
import { submitConsultation } from "./tu-van-actions";
import { CartCheck, QuantityStepper } from "./dieu-khien-gio-hang";
import { KienHangGioHang } from "./kien-hang-gio-hang";
import { loadAccountCart, saveAccountCart } from "./actions";
import { ACCOUNT_TOKEN_CHANGE, ACCOUNT_TOKEN_KEY } from "./phien-tai-khoan";
import { tinhDonGiaBaoGia, type BacBaoGia } from "@/models/bao-gia";

export type CartItem = {
  id:string;
  name:string;
  href:string;
  image:string;
  quantity:number;
  variantName?:string;
  sku?:string;
  unit?:string;
  // Đơn giá ở số lượng hiện tại, tính lại từ giá bán và các bậc giảm mỗi khi số lượng thay đổi.
  unitPrice?:number;
  basePrice?:number;
  priceTiers?:BacBaoGia[];
};
const KEY = "dan-khue-cart";
// Đọc danh sách hiện tại để các lần thêm từ nhiều trang không ghi đè lẫn nhau.
function readCart():CartItem[] {
  let value:unknown;
  try {
    value = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  return value.filter((item):item is CartItem => item && typeof item === "object" && typeof item.id === "string"
    && typeof item.name === "string" && typeof item.href === "string" && typeof item.image === "string"
    && Number.isSafeInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 999999);
}
function withQuantityPrice(item: CartItem): CartItem {
  if (!Number.isSafeInteger(item.basePrice) || (item.basePrice ?? 0) <= 0 || !Array.isArray(item.priceTiers)) return item;
  return { ...item, unitPrice: tinhDonGiaBaoGia(item.basePrice!, item.quantity, item.priceTiers).unitPrice };
}
function mergeWithAccountCart(local: CartItem[], account: CartItem[]) {
  const serverIds = new Set(account.map((item) => item.id));
  return [...account, ...local.filter((item) => !serverIds.has(item.id))];
}
function saveAccountCartIfLoggedIn(items: CartItem[]) {
  const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
  if (!token) return;
  void saveAccountCart(token, items).catch(() => {
    // Giữ giỏ cục bộ; lần thay đổi hoặc tải lại kế tiếp sẽ thử đồng bộ lại.
  });
}
export function useCart() {
  const [items,setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    const sync = () => { try { setItems(readCart()); } catch { setItems([]); } };
    sync();
    async function syncAccountCart() {
      const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
      if (!token) return;
      try {
        const serverItems = await loadAccountCart(token);
        const next = mergeWithAccountCart(readCart(), serverItems);
        localStorage.setItem(KEY, JSON.stringify(next));
        setItems(next);
        window.dispatchEvent(new Event("dan-khue-cart-change"));
        await saveAccountCart(token, next);
      } catch {
        // Giữ giỏ cục bộ nếu máy chủ giỏ hàng chưa sẵn sàng.
      }
    }
    void syncAccountCart();
    window.addEventListener("dan-khue-cart-change", sync);
    window.addEventListener("storage", sync);
    window.addEventListener(ACCOUNT_TOKEN_CHANGE, syncAccountCart);
    return () => {
      window.removeEventListener("dan-khue-cart-change", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener(ACCOUNT_TOKEN_CHANGE, syncAccountCart);
    };
  }, []);
  function persist(items:CartItem[]) {
    const next = items.map(withQuantityPrice);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setItems(next);
      window.dispatchEvent(new Event("dan-khue-cart-change"));
      saveAccountCartIfLoggedIn(next);
    } catch {
      throw new Error("Trình duyệt đang chặn lưu giỏ hàng. Hãy cho phép lưu trữ rồi thử lại.");
    }
  }
  function add(item:Omit<CartItem,"quantity">, quantity = 1) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999999) throw new Error("Nhập số lượng nguyên từ 1 đến 999.999.");
    const current = readCart();
    const found = current.find(x=>x.id===item.id);
    if (found && found.quantity + quantity > 999999) throw new Error("Tổng số lượng trong giỏ không được vượt quá 999.999.");
    persist(found ? current.map(x=>x.id===item.id ? {...item,quantity:x.quantity+quantity}:x) : [...current,{...item,quantity}]);
  }
  function remove(id:string) { persist(readCart().filter(item=>item.id!==id)); }
  function updateQuantity(id:string, quantity:number) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999999) throw new Error("Nhập số lượng nguyên từ 1 đến 999.999.");
    persist(readCart().map(item=>item.id===id ? {...item,quantity}:item));
  }
  function removeOrdered(ordered: CartItem[]) {
    const quantities = new Map(ordered.map(({ id, quantity }) => [id, quantity]));
    persist(readCart().flatMap((item) => {
      const orderedQuantity = quantities.get(item.id);
      if (orderedQuantity === undefined) return [item];
      const quantity = item.quantity - orderedQuantity;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  }
  return {items,add,remove,updateQuantity,removeOrdered};
}

function hasConfirmedPrice(item: CartItem) {
  return Number.isSafeInteger(item.unitPrice) && (item.unitPrice ?? 0) > 0;
}

export default function GioHang() {
  const {items,remove,updateQuantity,removeOrdered}=useCart();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [notice,setNotice]=useState("");
  const [companyName,setCompanyName]=useState("");
  const [contactName,setContactName]=useState("");
  const [phone,setPhone]=useState("");
  const [email,setEmail]=useState("");
  const [address,setAddress]=useState("");
  const [province,setProvince]=useState("");
  const [district,setDistrict]=useState("");
  const [ward,setWard]=useState("");
  const [note,setNote]=useState("");
  const [coupon,setCoupon]=useState("");
  const [submitError,setSubmitError]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [exportingPdf,setExportingPdf]=useState(false);
  const orderPending = useRef(false);
  const successDialogRef=useRef<HTMLDialogElement>(null);
  const [successDetails,setSuccessDetails]=useState("");
  const [receipt,setReceipt]=useState<{code:string; quote:boolean; signedIn:boolean} | null>(null);
  useEffect(() => {
    const token = sessionStorage.getItem("dan-khue-account-token");
    if (!token) return;
    getAccount(token).then((account) => {
      if (!account) return;
      setContactName((value) => value || account.name);
      setPhone((value) => value || account.phone || "");
      setEmail((value) => value || account.email);
      setAddress((value) => value || account.address || "");
    }).catch(() => setSubmitError("Không thể tải hồ sơ tài khoản; bạn có thể nhập thông tin giao hàng thủ công."));
  }, []);
  const selectedItems = items.filter((item) => selectedIds.has(item.id));
  const allSelected = items.length > 0 && selectedItems.length === items.length;
  const needsQuote = selectedItems.some((item) => !hasConfirmedPrice(item));
  const totalQuantity = selectedItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = selectedItems.reduce((total, item) =>
    total + (hasConfirmedPrice(item) ? (item.unitPrice ?? 0) * item.quantity : 0), 0);
  const shippingFee = 0;
  const total = subtotal+shippingFee;
  const money = new Intl.NumberFormat("vi-VN",{maximumFractionDigits:0});

  function selectItem(id: string, checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
    setSubmitError("");
  }

  function selectAll(checked: boolean) {
    setSelectedIds(new Set(checked ? items.map((item) => item.id) : []));
    setSubmitError("");
  }

  async function requestQuote() {
    if (orderPending.current || selectedItems.length === 0) return;
    setSubmitError("");
    if (contactName.trim().length < 2 || phone.trim().length < 8) {
      document.getElementById(contactName.trim().length < 2 ? "checkout-name" : "checkout-phone")?.focus();
      setSubmitError("Vui lòng nhập họ tên và số điện thoại hợp lệ trước khi gửi yêu cầu báo giá.");
      return;
    }
    const addressFull = [address.trim(), ward.trim(), district.trim(), province.trim()].filter(Boolean).join(", ");
    const productLines = selectedItems.map((item, index) => {
      const details = [item.variantName, item.sku && `SKU ${item.sku}`].filter(Boolean).join(" · ");
      return `SẢN PHẨM ${index + 1}\n${item.name}${details ? `\n${details}` : ""}\nSố lượng: ${item.quantity} ${item.unit || "đơn vị"}`;
    });
    const message = [
      "YÊU CẦU BÁO GIÁ TỪ GIỎ HÀNG",
      companyName.trim() && `Doanh nghiệp: ${companyName.trim()}`,
      `Danh sách sản phẩm:\n\n${productLines.join("\n\n")}`,
      note.trim() && `Ghi chú: ${note.trim()}`,
    ].filter(Boolean).join("\n\n");
    if (message.length > 3000) {
      setSubmitError("Danh sách vượt giới hạn gửi trực tuyến. Bỏ bớt sản phẩm hoặc tải PDF rồi liên hệ với Đan Khuê.");
      return;
    }

    orderPending.current = true;
    setSubmitting(true);
    try {
      const accountToken = sessionStorage.getItem(ACCOUNT_TOKEN_KEY) || undefined;
      const result = await submitConsultation({
        kind: "quote",
        company: companyName,
        note,
        name: contactName,
        phone,
        email,
        address: addressFull,
        message,
        items: selectedItems.map((item) => ({
          name: item.name,
          sku: item.sku,
          unit: item.unit,
          quantity: item.quantity,
          variantName: item.variantName,
          unitPrice: item.unitPrice,
        })),
        accountToken,
      });
      if ("error" in result) throw new Error(result.error);
      try {
        removeOrdered(selectedItems);
      } catch {
        // Yêu cầu đã được lưu; giỏ hàng cục bộ sẽ được đồng bộ ở lần thay đổi kế tiếp.
      }
      setSelectedIds(new Set());
      const emailDelivery = "emailSent" in result && result.emailSent
        ? "đã gửi"
        : "emailConfigured" in result && result.emailConfigured
          ? "chưa gửi được"
          : "chưa cấu hình";
      const zaloDelivery = "zaloDocumentSent" in result && result.zaloDocumentSent
        ? "đã gửi tin nhắn kèm PDF"
        : "zaloSent" in result && result.zaloSent
          ? "đã gửi tin nhắn nhưng chưa đính kèm được PDF"
          : "zaloConfigured" in result && result.zaloConfigured
            ? "chưa gửi được"
            : "chưa cấu hình";
      setSuccessDetails(`Kênh thông báo: email ${emailDelivery}; Zalo ${zaloDelivery}.`);
      setReceipt({code:result.requestCode,quote:true,signedIn:!!accountToken});
      setNotice(`${result.requestCode} · ${result.message}`);
      queueMicrotask(() => {
        if (successDialogRef.current && !successDialogRef.current.open) successDialogRef.current.showModal();
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Chưa gửi được yêu cầu báo giá. Vui lòng thử lại.");
    } finally {
      orderPending.current = false;
      setSubmitting(false);
    }
  }

  async function exportQuotePdf() {
    if (!selectedItems.length || exportingPdf) return;
    setSubmitError("");
    setExportingPdf(true);
    try {
      const { downloadCartQuotePdf } = await import("./bao-gia-gio-hang-pdf");
      const addressFull = [address.trim(), ward.trim(), district.trim(), province.trim()].filter(Boolean).join(", ");
      await downloadCartQuotePdf(selectedItems, {
        companyName,
        contactName,
        phone,
        email,
        address: addressFull,
        note,
      });
      setNotice("Đã tải PDF danh sách sản phẩm đã chọn.");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Chưa xuất được PDF. Vui lòng thử lại.");
    } finally {
      setExportingPdf(false);
    }
  }

  function changeQuantity(item:CartItem, quantity:number) {
    try {
      updateQuantity(item.id,quantity);
      setNotice(`Đã cập nhật số lượng ${item.name}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Không thể cập nhật số lượng.");
    }
  }

  function removeItem(item:CartItem) {
    try {
      remove(item.id);
      selectItem(item.id, false);
      setNotice(`Đã xóa ${item.name} khỏi giỏ hàng.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Không thể xóa sản phẩm.");
    }
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (orderPending.current || selectedItems.length === 0) return;
    if (needsQuote) {
      await requestQuote();
      return;
    }
    setSubmitError("");
    if (!companyName.trim() || !contactName.trim() || !phone.trim() || !address.trim() || !province.trim()) {
      setSubmitError("Vui lòng nhập đầy đủ các trường bắt buộc.");
      return;
    }
    if (!/^(0|\+84)[0-9]{8,10}$/.test(phone.trim())) {
      setSubmitError("Số điện thoại chưa đúng định dạng.");
      return;
    }
    orderPending.current = true;
    setSubmitting(true);
    try {
      const addressFull=[address.trim(),ward.trim(),district.trim(),province.trim()].filter(Boolean).join(", ");
      const accountToken = sessionStorage.getItem(ACCOUNT_TOKEN_KEY) || undefined;
      const response=await fetch("/api/dat-hang",{
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({
          accountToken,
          companyName,
          contactName,
          phone,
          email,
          address:addressFull,
          note,
          items:selectedItems.map((item)=>({
            id:item.id,
            name:item.name,
            sku:item.sku,
            unit:item.unit,
            quantity:item.quantity,
            unitPrice:item.unitPrice,
          })),
        }),
      });
      const result=await response.json() as {ok?:boolean;orderCode?:string;error?:string;zaloSent?:boolean;zaloConfigured?:boolean};
      if (!response.ok || !result.ok || !result.orderCode) throw new Error(result.error || "Không thể tạo đơn hàng.");
      setReceipt({code:result.orderCode,quote:false,signedIn:!!accountToken});
      setSelectedIds(new Set());
      let cartNotice = "";
      try {
        removeOrdered(selectedItems);
      } catch {
        cartNotice = " Chưa cập nhật được giỏ hàng trên thiết bị.";
      }
      const thongBaoZalo=result.zaloSent
        ? " Thông báo đã gửi đến bộ phận phụ trách."
        : result.zaloConfigured
          ? " Đơn đã được lưu nhưng thông báo Zalo chưa gửi được; bộ phận phụ trách cần kiểm tra."
          : " Đơn đã được lưu; thông báo Zalo chưa được cấu hình.";
      setNotice(`Đã ghi nhận yêu cầu ${result.orderCode}. Đan Khuê sẽ gọi xác nhận giá, hàng và giao nhận.${thongBaoZalo}${cartNotice}`);
      setSuccessDetails(thongBaoZalo.trim());
      queueMicrotask(() => {
        if (successDialogRef.current && !successDialogRef.current.open) successDialogRef.current.showModal();
      });
      setCompanyName("");
      setContactName("");
      setPhone("");
      setEmail("");
      setAddress("");
      setProvince("");
      setDistrict("");
      setWard("");
      setNote("");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Không thể tạo đơn hàng.");
    } finally {
      orderPending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main id="noi-dung" tabIndex={-1} className="cart-page">
      <div className="cart-shell dk-container">
        <header className="cart-heading">
          <div className="cart-heading-copy">
            {!!items.length && <Link className="checkout-back" href="/danh-muc/bao-ho-lao-dong"><CartIcon name="back"/>Tiếp tục xem danh mục</Link>}
            <div className="cart-heading-title">
              <h1>Giỏ hàng</h1>
              <span>{items.length} sản phẩm</span>
            </div>
          </div>
          <KienHangGioHang><CartIcon name="box"/></KienHangGioHang>
        </header>

        {!items.length ? (
          <section className="cart-empty" aria-labelledby="cart-empty-heading">
            <CartIcon name="cart"/>
            <h2 id="cart-empty-heading">Giỏ hàng đang trống</h2>
            <p>Thêm sản phẩm để đặt hàng hoặc yêu cầu báo giá.</p>
            <Link className="cart-primary-action" href="/danh-muc/bao-ho-lao-dong">Tìm sản phẩm <CartIcon name="arrow"/></Link>
            {notice && <p className="checkout-notice" role="status">{notice}</p>}
          </section>
        ) : (
          <div className="checkout-layout">
            <form id="checkout-form" className="checkout-form" onSubmit={placeOrder}>
              <section className="checkout-lines" aria-labelledby="checkout-lines-heading">
                <h2 id="checkout-lines-heading">Danh sách sản phẩm</h2>
                <div className="checkout-selection">
                  <label className="u433-row">
                    <CartCheck checked={allSelected} disabled={submitting}
                      mixed={!allSelected && selectedItems.length > 0}
                      onChange={event => selectAll(event.target.checked)} />
                    Chọn tất cả
                  </label>
                  <span role="status">Đã chọn <b>{selectedItems.length}/{items.length}</b> sản phẩm</span>
                </div>
                <div className="checkout-lines-header" aria-hidden="true">
                  <span>Sản phẩm</span><span>Đơn giá</span><span>Số lượng</span><span>Thành tiền</span>
                </div>
                {items.map(item => {
                  const priced = hasConfirmedPrice(item);
                  const variantName = item.variantName?.trim();
                  const hasDistinctVariant = variantName && variantName !== item.name.trim();
                  const displayName = hasDistinctVariant ? variantName : item.name;
                  return (
                    <article className="checkout-line" key={item.id} data-selected={selectedIds.has(item.id)}>
                      <div className="checkout-product">
                        <label className="u433-row">
                          <CartCheck checked={selectedIds.has(item.id)} disabled={submitting}
                            aria-label={`Chọn ${displayName}${hasDistinctVariant ? ` · ${item.name}` : ""}`}
                            onChange={event => selectItem(item.id, event.target.checked)} />
                        </label>
                        <Link className="checkout-product-image" href={item.href} tabIndex={-1} aria-hidden="true">
                          <Image src={item.image} alt="" width={96} height={96} unoptimized/>
                        </Link>
                        <div>
                          <h3><Link href={item.href}>{displayName}</Link></h3>
                          {hasDistinctVariant && <p>{item.name}</p>}
                          {(item.sku || item.unit) && <small>{item.sku ? `SKU: ${item.sku}` : `Đơn vị: ${item.unit}`}</small>}
                        </div>
                      </div>
                      <span className="checkout-unit-price">
                        {priced ? `${money.format(item.unitPrice ?? 0)}đ` : <span className="checkout-price-status">Cần báo giá</span>}
                      </span>
                      <QuantityStepper item={item} disabled={submitting} onChange={changeQuantity}/>
                      <strong className="checkout-amount" key={priced ? item.quantity : "quote"}>
                        {priced ? `${money.format((item.unitPrice ?? 0) * item.quantity)}đ` : <span aria-label="Chưa có giá">—</span>}
                      </strong>
                      <button className="checkout-remove" type="button" aria-label={`Xóa ${displayName}`} disabled={submitting} onClick={() => removeItem(item)}>
                        <CartIcon name="remove"/>
                      </button>
                    </article>
                  );
                })}
                <div className="checkout-promo">
                  <CartIcon name="truck"/>
                  <p>Thêm sản phẩm để nhận ưu đãi giao hàng tận kho.</p>
                </div>
                <a className="cart-summary-jump" href="#checkout-summary-heading">
                  <span>Tóm tắt đơn hàng</span>
                  {!!selectedItems.length && <strong>{needsQuote ? "Chờ báo giá" : `${money.format(total)}đ`}</strong>}
                  <CartIcon name="down"/>
                </a>
              </section>

              <section className="checkout-info" aria-labelledby="checkout-info-heading">
                <h2 id="checkout-info-heading"><CartIcon name="location"/>Thông tin giao hàng</h2>
                <div className="checkout-fields">
                  <label><span>Họ và tên <b>*</b></span><input id="checkout-name" autoComplete="name" value={contactName} onChange={(event)=>setContactName(event.target.value)} required placeholder="Người nhận hàng"/></label>
                  <label><span>Số điện thoại <b>*</b></span><div className="checkout-phone"><em>VN</em><input id="checkout-phone" type="tel" autoComplete="tel" value={phone} onChange={(event)=>setPhone(event.target.value)} required inputMode="tel" placeholder="Nhập số điện thoại"/></div></label>
                  <label><span>Tên công ty{!needsQuote && <b> *</b>}</span><input autoComplete="organization" value={companyName} onChange={(event)=>setCompanyName(event.target.value)} required={!needsQuote} placeholder="Nhập tên công ty"/></label>
                  <label><span>Email</span><input autoComplete="email" value={email} onChange={(event)=>setEmail(event.target.value)} inputMode="email" type="email" placeholder="Nhập email (không bắt buộc)"/></label>
                  <label><span>Tỉnh / thành phố{!needsQuote && <b> *</b>}</span><input value={province} onChange={(event)=>setProvince(event.target.value)} required={!needsQuote} placeholder="Tỉnh / thành phố"/></label>
                  <label><span>Quận / huyện</span><input value={district} onChange={(event)=>setDistrict(event.target.value)} placeholder="Quận / huyện"/></label>
                  <label><span>Phường / xã</span><input value={ward} onChange={(event)=>setWard(event.target.value)} placeholder="Phường / xã"/></label>
                  <label><span>Địa chỉ nhận hàng{!needsQuote && <b> *</b>}</span><input autoComplete="street-address" value={address} onChange={(event)=>setAddress(event.target.value)} required={!needsQuote} placeholder="Số nhà, tên đường"/></label>
                </div>
                <label className="checkout-note">
                  <span>Ghi chú đơn hàng</span>
                  <textarea value={note} onChange={event => setNote(event.target.value)} maxLength={1000}
                    placeholder="Yêu cầu đóng gói, thông tin xuất hóa đơn GTGT hoặc hàng thay thế…"/>
                </label>
              </section>

            </form>

            <aside className="checkout-summary" aria-labelledby="checkout-summary-heading">
              <h2 id="checkout-summary-heading" tabIndex={-1}><CartIcon name="receipt"/>Tóm tắt đơn hàng</h2>
              <dl className="checkout-totals">
                <div>
                  <dt>{needsQuote && subtotal > 0 ? "Tạm tính hàng đã có giá" : `Tạm tính (${totalQuantity})`}</dt>
                  <dd>{needsQuote && subtotal === 0 ? "Chờ báo giá" : `${money.format(subtotal)}đ`}</dd>
                </div>
                <div><dt>Phí vận chuyển</dt><dd>Tính theo địa chỉ kho nhận</dd></div>
                <div className="checkout-total">
                  <dt>Tổng thanh toán</dt>
                  <dd aria-live="polite"><strong key={needsQuote ? "quote" : total}>{needsQuote ? "Chờ báo giá" : `${money.format(total)}đ`}</strong></dd>
                </div>
              </dl>
              <p className="cart-vat-note">Báo giá áp dụng mức thuế VAT hiện hành.</p>
              <label className="checkout-invoice u433-row"><CartCheck/> Xuất hóa đơn GTGT (VAT) cho doanh nghiệp</label>
              <div className="checkout-actions">
                <button className="checkout-submit" type="submit" form="checkout-form" disabled={submitting || !selectedItems.length || needsQuote}>
                  {submitting ? "Đang xử lý…" : "Đặt hàng"} <CartIcon name="arrow"/>
                </button>
                <button className={needsQuote ? "checkout-quote primary" : "checkout-quote"} type="button" disabled={submitting || !selectedItems.length} onClick={() => void requestQuote()}>
                  <CartIcon name="quote"/>{submitting ? "Đang xử lý…" : "Yêu cầu báo giá"}
                </button>
                <button className="checkout-pdf" type="button" disabled={!selectedItems.length || exportingPdf} onClick={() => void exportQuotePdf()}>
                  <CartIcon name="download"/>{exportingPdf ? "Đang tạo PDF…" : "Tải PDF danh sách"}
                </button>
              </div>
              <details className="checkout-coupon">
                <summary>Mã khuyến mãi <CartIcon name="chevron"/></summary>
                <div>
                  <input id="coupon" aria-label="Mã khuyến mãi" value={coupon} onChange={event => setCoupon(event.target.value)} placeholder="Nhập mã khuyến mãi"/>
                  <button type="button" onClick={()=>setNotice(coupon.trim()?`Đang chờ kiểm tra mã ${coupon.trim()}.`:"Nhập mã khuyến mãi trước.")}>Áp dụng</button>
                </div>
              </details>
              {!selectedItems.length && <p className="checkout-selection-help">Chọn sản phẩm để đặt hàng hoặc yêu cầu báo giá.</p>}
              {needsQuote && <p className="checkout-selection-help">Gửi yêu cầu báo giá cho cả danh sách hoặc bỏ chọn sản phẩm chưa có giá để đặt hàng.</p>}
              {submitError && <p className="checkout-error" role="alert">{submitError}</p>}
              <p className="checkout-notice" role="status">{notice}</p>
              <div className="checkout-trust">
                <p><CartIcon name="shield"/>Kiểm soát chất lượng và quy cách hàng hóa theo đơn vị cung ứng.</p>
                <p><CartIcon name="box"/>Đồng kiểm quy cách và số lượng tại kho theo biên bản bàn giao.</p>
              </div>
            </aside>
            <div className="checkout-mobile-bar" role="group" aria-label="Thanh toán giỏ hàng">
              <a className="checkout-mobile-total" href="#checkout-summary-heading"
                aria-label={`Xem tóm tắt đơn hàng. ${selectedItems.length} sản phẩm đã chọn. ${needsQuote ? "Chờ báo giá" : `${money.format(total)}đ`}`}>
                <span>{selectedItems.length ? `Đã chọn ${selectedItems.length} sản phẩm` : "Chưa chọn sản phẩm"}</span>
                <strong>{needsQuote ? "Chờ báo giá" : `${money.format(total)}đ`}</strong>
              </a>
              <button
                type={needsQuote ? "button" : "submit"}
                form="checkout-form"
                disabled={submitting || !selectedItems.length}
                onClick={needsQuote ? () => void requestQuote() : undefined}>
                {submitting ? "Đang xử lý…" : needsQuote ? "Yêu cầu báo giá" : "Đặt hàng"}
              </button>
            </div>
          </div>
        )}
      </div>
      <dialog
        ref={successDialogRef}
        className="checkout-success-dialog"
        aria-labelledby="checkout-success-title"
        onClick={(event) => {
          if (event.target === successDialogRef.current) successDialogRef.current?.close();
        }}
      >
        <div className="checkout-success-dialog-inner">
          <span className="checkout-success-icon"><CartIcon name="check"/></span>
          <h2 id="checkout-success-title">{receipt?.quote ? "Đã gửi yêu cầu báo giá" : "Đã đặt hàng"} {receipt?.code}</h2>
          <p>Đan Khuê đã tiếp nhận yêu cầu của bạn. Chúng tôi sẽ liên hệ xác nhận giá, hàng và thời gian giao nhận.</p>
          {successDetails && <p className="checkout-success-detail">{successDetails}</p>}
          {receipt?.signedIn && <Link className="text-link" href="/lich-su-don-hang" onClick={() => successDialogRef.current?.close()}>Xem lịch sử đơn hàng</Link>}
          <button type="button" onClick={() => successDialogRef.current?.close()}>Đóng</button>
        </div>
      </dialog>
    </main>
  );
}

const paths = {
  check: "m5 12 4 4L19 6",
  down: "M12 4v16m-6-6 6 6 6-6",
  chevron: "m6 9 6 6 6-6",
  back: "M20 12H4m7-7-7 7 7 7",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  cart: "M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  box: "m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
  truck: "M3 17H1V5h13v12H8m6-9h5l4 5v4h-2m-5 0h-2M8 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m13 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  location: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  remove: "M3 6h18M9 6V3h6v3M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7m4-7v7",
  receipt: "M4 22V2l4 2 4-2 4 2 4-2v20l-4-2-4 2-4-2zM8 9h8m-8 5h5",
  quote: "M4 4h16q2 0 2 2v10q0 2-2 2H9l-6 4v-4q-1 0-1-2V6q0-2 2-2ZM7 9h10M7 13h6",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
};

function CartIcon({name}: {name: keyof typeof paths}) {
  return <svg aria-hidden="true" className="cart-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]}/>
  </svg>;
}
