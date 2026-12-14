"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getAccount } from "./actions";
import { submitConsultation } from "./tu-van-actions";

export type CartItem = {
  id:string;
  name:string;
  href:string;
  image:string;
  quantity:number;
  variantName?:string;
  sku?:string;
  unit?:string;
  unitPrice?:number;
};
const KEY = "dan-khue-cart";
// Đọc danh sách hiện tại để các lần thêm từ nhiều trang không ghi đè lẫn nhau.
function readCart():CartItem[] {
  const value:unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
  if (!Array.isArray(value)) throw new Error("Giỏ hàng đã lưu không hợp lệ.");
  return value.filter((item):item is CartItem => item && typeof item === "object" && typeof item.id === "string"
    && typeof item.name === "string" && typeof item.href === "string" && typeof item.image === "string"
    && Number.isSafeInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 999999);
}
export function useCart() {
  const [items,setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    const sync = () => { try { setItems(readCart()); } catch { setItems([]); } };
    sync();
    window.addEventListener("dan-khue-cart-change", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("dan-khue-cart-change", sync); window.removeEventListener("storage", sync); };
  }, []);
  function persist(next:CartItem[]) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setItems(next);
      window.dispatchEvent(new Event("dan-khue-cart-change"));
    } catch {
      throw new Error("Trình duyệt đang chặn lưu giỏ hàng. Hãy cho phép lưu trữ rồi thử lại.");
    }
  }
  function add(item:Omit<CartItem,"quantity">, quantity = 1) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999999) throw new Error("Nhập số lượng nguyên từ 1 đến 999.999.");
    const current = readCart();
    const found = current.find(x=>x.id===item.id);
    if (found && found.quantity + quantity > 999999) throw new Error("Tổng số lượng trong giỏ không được vượt quá 999.999.");
    persist(found ? current.map(x=>x.id===item.id ? {...x,...item,quantity:x.quantity+quantity}:x) : [...current,{...item,quantity}]);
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
  const [paymentMethod,setPaymentMethod]=useState<"cod"|"transfer">("cod");
  const [coupon,setCoupon]=useState("");
  const [submitError,setSubmitError]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [exportingPdf,setExportingPdf]=useState(false);
  const orderPending = useRef(false);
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
      setSubmitError("Vui lòng nhập họ tên và số điện thoại hợp lệ trước khi gửi yêu cầu báo giá.");
      return;
    }
    const addressFull = [address.trim(), ward.trim(), district.trim(), province.trim()].filter(Boolean).join(", ");
    const productLines = selectedItems.map((item, index) => {
      const details = [item.variantName, item.sku && `SKU ${item.sku}`].filter(Boolean).join(" · ");
      return `${index + 1}. ${item.name}${details ? ` (${details})` : ""} — ${item.quantity} ${item.unit || "đơn vị"}`;
    });
    const message = [
      "YÊU CẦU BÁO GIÁ TỪ GIỎ HÀNG",
      companyName.trim() && `Doanh nghiệp: ${companyName.trim()}`,
      `Danh sách sản phẩm:\n${productLines.join("\n")}`,
      note.trim() && `Ghi chú: ${note.trim()}`,
    ].filter(Boolean).join("\n\n");
    if (message.length > 3000) {
      setSubmitError("Danh sách vượt giới hạn gửi trực tuyến. Bỏ bớt sản phẩm hoặc tải PDF rồi liên hệ với Đan Khuê.");
      return;
    }

    orderPending.current = true;
    setSubmitting(true);
    try {
      const result = await submitConsultation({
        name: contactName,
        phone,
        email,
        address: addressFull,
        message,
      });
      if ("error" in result) throw new Error(result.error);
      setNotice(result.message);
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
    if (orderPending.current || selectedItems.length === 0 || needsQuote) return;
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
      const response=await fetch("/api/dat-hang",{
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({
          companyName,
          contactName,
          phone,
          email,
          address:addressFull,
          note,
          paymentMethod,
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
      if (!response.ok || !result.ok) throw new Error(result.error || "Không thể tạo đơn hàng.");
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
      <div className="cart-shell container">
        <div className="cart-heading">
          <div>
            <h1>Đơn hàng dự kiến <span>({items.length})</span></h1>
          </div>
          {items.length > 0 && <p className="cart-vat-note"><span aria-hidden="true">ⓘ</span> Báo giá đã thực hiện theo mức thuế VAT hiện hành</p>}
        </div>

        {items.length===0 ? (
          <section className="cart-empty" aria-labelledby="cart-empty-heading">
            <div className="cart-empty-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none">
                <path d="M7 10h5l4.5 20h17.8l4.2-14H13"/>
                <circle cx="20" cy="38" r="2"/>
                <circle cx="33" cy="38" r="2"/>
              </svg>
            </div>
            <h2 id="cart-empty-heading">Giỏ hàng đang trống</h2>
            <p>Thêm sản phẩm hoặc quy cách bạn quan tâm để gom thành một danh sách trao đổi.</p>
            <Link className="cart-primary-action" href="/tim-kiem">Tìm sản phẩm <span aria-hidden="true">→</span></Link>
            {notice && <p className="checkout-notice" role="status">{notice}</p>}
          </section>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-main">
              <section className="checkout-promo" aria-label="Ưu đãi đơn hàng">
                <span className="checkout-promo-icon" aria-hidden="true">%</span>
                <p>Bổ sung thêm giá trị đơn hàng để nhận ưu đãi giao hàng tân kho.</p>
                <strong>{money.format(subtotal)}đ</strong>
              </section>

              <form id="checkout-form" className="checkout-form" onSubmit={placeOrder}>
                <section className="checkout-lines" aria-label="Sản phẩm trong giỏ hàng">
                  <div className="checkout-selection">
                    <label>
                      <input type="checkbox" checked={allSelected} disabled={submitting}
                        ref={(input) => { if (input) input.indeterminate = !allSelected && selectedItems.length > 0; }}
                        onChange={(event) => selectAll(event.target.checked)} />
                      Chọn tất cả
                    </label>
                    <span role="status">Đã chọn {selectedItems.length}/{items.length} sản phẩm</span>
                  </div>
                  <div className="checkout-lines-header"><span>Sản phẩm</span><span>Đơn giá</span><span>Số lượng</span><span>Thành tiền</span></div>
                  {items.map(item=>(
                    <article className="checkout-line" key={item.id}>
                      <div className="checkout-product">
                        <label className="checkout-line-selection">
                          <input type="checkbox" checked={selectedIds.has(item.id)} disabled={submitting}
                            aria-label={`Chọn ${item.name}${item.variantName ? ` · ${item.variantName}` : ""}`}
                            onChange={(event) => selectItem(item.id, event.target.checked)} />
                        </label>
                        <Link className="checkout-product-image" href={item.href}><img src={item.image} alt="" width="72" height="72"/></Link>
                        <div><h2><Link href={item.href}>{item.name}</Link></h2>{item.variantName && <p>{item.variantName}</p>}<p>{item.sku ? `SKU: ${item.sku}` : item.unit ? `Đơn vị: ${item.unit}` : ""}</p></div>
                      </div>
                      <strong className="checkout-unit-price">{hasConfirmedPrice(item) ? `${money.format(item.unitPrice ?? 0)}đ` : "Liên hệ báo giá"}</strong>
                      <div className="checkout-quantity">
                        <button type="button" aria-label={`Giảm số lượng ${item.name}`} disabled={submitting || item.quantity<=1} onClick={()=>changeQuantity(item,item.quantity-1)}>−</button>
                        <input aria-label={`Số lượng ${item.name}`} type="number" inputMode="numeric" min="1" max="999999" value={item.quantity} disabled={submitting} onChange={(event)=>{const next=Number(event.target.value);if(event.target.value!==""&&Number.isSafeInteger(next))changeQuantity(item,next);}}/>
                        <button type="button" aria-label={`Tăng số lượng ${item.name}`} disabled={submitting || item.quantity>=999999} onClick={()=>changeQuantity(item,item.quantity+1)}>+</button>
                      </div>
                      <div className="checkout-line-end"><strong>{hasConfirmedPrice(item) ? `${money.format((item.unitPrice ?? 0)*item.quantity)}đ` : "Liên hệ báo giá"}</strong><button type="button" aria-label={`Xóa ${item.name}`} disabled={submitting} onClick={()=>removeItem(item)}>×</button></div>
                    </article>
                  ))}
                </section>

                <label className="checkout-note"><span><span aria-hidden="true">▣</span> Ghi chú đơn hàng</span><textarea value={note} onChange={(event)=>setNote(event.target.value)} maxLength={1000} placeholder="Nhập yêu cầu đóng gói, thông tin xuất hóa đơn GTGT, ghi nhận hàng thay thế..." /></label>
                <Link className="checkout-back" href="/tim-kiem"><span aria-hidden="true">←</span> Tiếp tục xem danh mục</Link>

                <section className="checkout-info" aria-labelledby="checkout-info-heading">
                  <h2 id="checkout-info-heading">Thông tin giao hàng</h2>
                  <div className="checkout-fields">
                    <label><span>Họ và tên <b>*</b></span><input value={contactName} onChange={(event)=>setContactName(event.target.value)} required placeholder="Người nhận hàng"/></label>
                    <label><span>Số điện thoại <b>*</b></span><div className="checkout-phone"><em>VN</em><input value={phone} onChange={(event)=>setPhone(event.target.value)} required inputMode="tel" placeholder="Nhập số điện thoại"/></div></label>
                    <label><span>Tên công ty <b>*</b></span><input value={companyName} onChange={(event)=>setCompanyName(event.target.value)} required placeholder="Nhập tên công ty"/></label>
                    <label><span>Email</span><input value={email} onChange={(event)=>setEmail(event.target.value)} inputMode="email" type="email" placeholder="Nhập email (không bắt buộc)"/></label>
                    <label><span>Tỉnh / thành phố <b>*</b></span><input value={province} onChange={(event)=>setProvince(event.target.value)} required placeholder="Tỉnh / thành phố"/></label>
                    <label><span>Quận / huyện</span><input value={district} onChange={(event)=>setDistrict(event.target.value)} placeholder="Quận / huyện"/></label>
                    <label><span>Phường / xã</span><input value={ward} onChange={(event)=>setWard(event.target.value)} placeholder="Phường / xã"/></label>
                    <label><span>Địa chỉ nhận hàng <b>*</b></span><input value={address} onChange={(event)=>setAddress(event.target.value)} required placeholder="Số nhà, tên đường"/></label>
                  </div>
                </section>

                <section className="checkout-method" aria-labelledby="checkout-method-heading">
                  <h2 id="checkout-method-heading">Phương thức thanh toán</h2>
                  <label className={paymentMethod==="cod"? "is-selected":""}><input type="radio" name="payment" checked={paymentMethod==="cod"} onChange={()=>setPaymentMethod("cod")}/><span className="checkout-radio" aria-hidden="true"/><span><strong>Thanh toán khi nhận hàng (COD)</strong></span></label>
                  <label className={paymentMethod==="transfer"? "is-selected":""}><input type="radio" name="payment" checked={paymentMethod==="transfer"} onChange={()=>setPaymentMethod("transfer")}/><span className="checkout-radio" aria-hidden="true"/><span><strong>Chuyển khoản qua ngân hàng</strong></span></label>
                </section>

                {submitError && <p className="checkout-error" role="alert">{submitError}</p>}
              </form>
            </div>

            <aside className="checkout-summary" aria-labelledby="checkout-summary-heading">
              <h2 id="checkout-summary-heading">Tóm tắt đơn hàng</h2>
              <div className="checkout-mini-cart">
                {selectedItems.map(item=>(
                  <article key={item.id}><Link href={item.href}><img src={item.image} alt="" width="56" height="56"/></Link><div><h3><Link href={item.href}>{item.name}</Link></h3>{item.variantName && <p>{item.variantName}</p>}<strong>{hasConfirmedPrice(item) ? `${money.format(item.unitPrice ?? 0)}đ` : "Liên hệ báo giá"}</strong></div><div className="checkout-mini-quantity">{item.quantity}</div></article>
                ))}
              </div>
              <section className="checkout-coupon" aria-labelledby="checkout-coupon-heading"><h3 id="checkout-coupon-heading">Mã khuyến mãi</h3><div><input value={coupon} onChange={(event)=>setCoupon(event.target.value)} placeholder="Nhập mã khuyến mãi"/><button type="button" onClick={()=>setNotice(coupon.trim()?`Đang chờ kiểm tra mã ${coupon.trim()}.`:"Nhập mã khuyến mãi trước.")}>Áp dụng</button></div></section>
              <dl className="checkout-totals"><div><dt>{needsQuote ? "Tạm tính hàng đã có giá" : `Tạm tính (${totalQuantity})`}</dt><dd>{money.format(subtotal)}đ</dd></div><div><dt>Phí vận chuyển</dt><dd>Tính theo địa chỉ kho nhận</dd></div><div className="checkout-total"><dt>Tổng thanh toán</dt><dd><strong>{needsQuote ? "Chờ báo giá" : `${money.format(total)}đ`}</strong><small>(Hỗ trợ xuất hóa đơn GTGT theo thông tin doanh nghiệp)</small></dd></div></dl>
              <label className="checkout-invoice"><input type="checkbox"/> Yêu cầu xuất hóa đơn GTGT (VAT) cho doanh nghiệp</label>
              <button className="checkout-submit" type="submit" form="checkout-form" disabled={submitting || !selectedItems.length || needsQuote}>{submitting?"Đang tạo đơn...":"Đặt hàng"} <span aria-hidden="true">→</span></button>
              <button className="checkout-quote" type="button" disabled={submitting || !selectedItems.length} onClick={() => void requestQuote()}>{submitting ? "Đang gửi yêu cầu…" : "Yêu cầu báo giá"}</button>
              <button className="checkout-quote" type="button" disabled={!selectedItems.length || exportingPdf} onClick={() => void exportQuotePdf()}>{exportingPdf ? "Đang tạo PDF…" : "Tải PDF danh sách"}</button>
              {!selectedItems.length && <p className="checkout-selection-help">Tích chọn sản phẩm để đặt hàng hoặc yêu cầu báo giá.</p>}
              {needsQuote && <p className="checkout-selection-help">Có sản phẩm cần báo giá. Bỏ chọn các sản phẩm này để đặt hàng, hoặc gửi yêu cầu báo giá cho cả danh sách đã chọn.</p>}
              <p className="checkout-notice" role="status" aria-live="polite">{notice}</p>
              <div className="checkout-trust"><p><span aria-hidden="true">✓</span> Kiểm soát chất lượng: Đảm bảo quy cách và hàng hóa phù hợp với đơn vị cung ứng.</p><p><span aria-hidden="true">✓</span> Đồng kiểm tại kho: Kiểm tra quy cách và số lượng hàng theo từng bản bàn giao.</p></div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
