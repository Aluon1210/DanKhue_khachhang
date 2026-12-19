"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getAccount } from "./actions";
import { docBaoGiaTuGioHang, xoaBaoGiaTuGioHang } from "./bao-gia-tu-gio-hang";
import { linhVuc, tatCaNhom } from "./du-lieu-danh-muc";
import { chonNhom, suaDong, useYeuCau } from "./kho-yeu-cau";
import { submitConsultation } from "./tu-van-actions";

// Cho phép sửa nhu cầu, lưu yêu cầu báo giá và gửi thông tin liên hệ cho nhân viên xử lý.
export default function BangYeuCau({ tuGioHang = false }: { tuGioHang?: boolean }) {
  const { items, persistent } = useYeuCau();
  const [banNhap, setBanNhap] = useState<ReturnType<typeof docBaoGiaTuGioHang> | undefined>(undefined);
  const [copyStatus, setCopyStatus] = useState("");
  const [removeStatus, setRemoveStatus] = useState("");
  const [ten, setTen] = useState("");
  const [dienThoai, setDienThoai] = useState("");
  const [email, setEmail] = useState("");
  const [doanhNghiep, setDoanhNghiep] = useState("");
  const [noiNhan, setNoiNhan] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [thongBao, setThongBao] = useState("");
  const [loi, setLoi] = useState("");
  const preview = useRef<HTMLTextAreaElement>(null);
  const rows = items.map((item) => ({ ...item, group: tatCaNhom.find((group) => group.key === item.key)! }));
  const body = tuGioHang
    ? [
        "Kính gửi Đan Khuê,\nTôi muốn nhận báo giá cho các sản phẩm sau:",
        ...((banNhap?.items ?? []).map((item, index) => {
          const details = [item.variantName, item.sku && `SKU ${item.sku}`].filter(Boolean).join(" · ");
          return `SẢN PHẨM ${index + 1}\n${item.name}${details ? `\n${details}` : ""}\nSố lượng: ${item.quantity} ${item.unit || "đơn vị"}`;
        })),
        banNhap?.note && `Ghi chú: ${banNhap.note}`,
      ].filter(Boolean).join("\n\n")
    : `Kính gửi Đan Khuê,\nTôi muốn trao đổi báo giá cho các nhu cầu sau:\n\n${rows.map((row, index) => `${index + 1}. ${row.group.name} (${row.group.field})\nTên hàng / mã / quy cách: ${row.specification || "Cần trao đổi thêm"}\nSố lượng: ${row.quantity} ${row.unit}`).join("\n\n")}\n\nThời điểm cần:\nNơi nhận:\nTên người liên hệ / đơn vị:\nThông tin liên hệ phản hồi:\n\nTôi sẽ đính kèm ảnh hoặc tài liệu nếu có.`;
  const subject = tuGioHang ? "Yêu cầu báo giá từ giỏ hàng Đan Khuê" : "Yêu cầu báo giá từ danh mục Đan Khuê";
  const fullMail = `mailto:baoholaodongdankhue@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const needsPaste = fullMail.length > 1800;
  const mail = needsPaste ? `mailto:baoholaodongdankhue@gmail.com?subject=${encodeURIComponent(subject)}` : fullMail;
  const noiDung = [
    tuGioHang ? "YÊU CẦU BÁO GIÁ TỪ GIỎ HÀNG" : "YÊU CẦU BÁO GIÁ TỪ DANH SÁCH NHÓM HÀNG",
    doanhNghiep.trim() && `Doanh nghiệp / đơn vị: ${doanhNghiep.trim()}`,
    noiNhan.trim() && `Nơi nhận dự kiến: ${noiNhan.trim()}`,
    body,
  ].filter(Boolean).join("\n");
  // Giữ đầy đủ các dòng trước giới hạn nội dung của submitConsultation.
  const quaDai = tuGioHang && noiDung.length > 3000;
  const valid = tuGioHang ? Boolean(banNhap?.items.length) && !quaDai
    : rows.every((row) => /^[1-9]\d{0,5}$/.test(row.quantity) && row.unit.trim().length > 0);

  useEffect(() => {
    if (!tuGioHang) return;
    let active = true;
    queueMicrotask(() => { if (active) setBanNhap(docBaoGiaTuGioHang()); });
    return () => { active = false; };
  }, [tuGioHang]);

  useEffect(() => {
    const token = sessionStorage.getItem("dan-khue-account-token");
    if (!token) return;
    getAccount(token).then((account) => {
      if (!account) return;
      setTen((value) => value || account.name);
      setDienThoai((value) => value || account.phone || "");
      setEmail((value) => value || account.email);
      setNoiNhan((value) => value || account.address || "");
    }).catch(() => setLoi("Không thể tải thông tin tài khoản; bạn có thể nhập thông tin liên hệ thủ công."));
  }, []);

  // Sao chép danh sách làm bản tham khảo; nếu clipboard bị chặn, chọn sẵn văn bản.
  async function copy() {
    try { await navigator.clipboard.writeText(body); setCopyStatus("Đã sao chép danh sách. Bạn có thể dán vào email hoặc Zalo."); }
    catch { preview.current?.focus(); preview.current?.select(); setCopyStatus("Không thể sao chép tự động. Nội dung đã được chọn; dùng lệnh Sao chép trên thiết bị."); }
  }

  async function guiYeuCau(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dangGui || !valid) return;
    setDangGui(true);
    setLoi("");
    setThongBao("");
    try {
      const accountToken = sessionStorage.getItem("dan-khue-account-token") || undefined;
      const result = await submitConsultation({
        kind: "quote",
        company: doanhNghiep,
        note: tuGioHang ? banNhap?.note : undefined,
        name: ten,
        phone: dienThoai,
        email,
        address: noiNhan,
        message: noiDung,
        accountToken,
        items: tuGioHang ? (banNhap?.items ?? []).map((item) => ({
          name: item.name,
          sku: item.sku,
          unit: item.unit,
          quantity: item.quantity,
          variantName: item.variantName,
        })) : rows.map((row) => ({
          name: row.group.name,
          unit: row.unit,
          quantity: Number(row.quantity),
          variantName: row.specification,
        })),
      });
      if (result.error) setLoi(result.error);
      else if (result.ok) {
        setThongBao(result.message);
        setCopyStatus("");
        if (tuGioHang) xoaBaoGiaTuGioHang();
      }
    } catch {
      setLoi("Chưa gửi được yêu cầu lúc này. Danh sách vẫn được giữ trên thiết bị; vui lòng thử lại.");
    } finally {
      setDangGui(false);
    }
  }

  if (tuGioHang && banNhap === undefined) return <p role="status">Đang tải sản phẩm đã chọn…</p>;
  if (tuGioHang && !banNhap) return <div className="request-empty"><h2>Chưa có sản phẩm để báo giá</h2><p>Tích chọn sản phẩm trong giỏ hàng để tạo yêu cầu.</p><Link className="text-link" href="/gio-hang">Về giỏ hàng</Link></div>;
  if (!tuGioHang && !rows.length) return <div className="request-empty"><h2>Danh sách của bạn đang trống</h2><p>Vào danh mục, chọn “Báo giá nhanh” cho một sản phẩm, hoặc thêm nhiều sản phẩm vào <Link href="/gio-hang">giỏ hàng</Link> rồi yêu cầu báo giá một lần.</p><div className="request-category-links">{linhVuc.map((field) => <Link key={field.slug} href={`/danh-muc/${field.slug}`}>{field.name}</Link>)}</div><p>Đã có danh sách riêng? <Link href="/#bao-gia">Gửi danh sách hoặc mô tả nhu cầu</Link>.</p><p role="status">{removeStatus}</p></div>;

  return <>
    {tuGioHang && banNhap ? <>
      <div className="request-status">
        <strong>{banNhap.items.length} sản phẩm trong yêu cầu</strong>
        <Link className="text-link" href="/gio-hang">Về giỏ hàng</Link>
      </div>
      <ul className="request-cart-items">
        {banNhap.items.map((item) => (
          <li key={item.id}>
            <div><strong>{item.name}</strong>
              {(item.variantName || item.sku) && <small>{[item.variantName, item.sku && `SKU: ${item.sku}`].filter(Boolean).join(" · ")}</small>}
            </div>
            <span>{item.quantity.toLocaleString("vi-VN")} {item.unit || "đơn vị"}</span>
          </li>
        ))}
      </ul>
    </> : <>
    <div className="request-status"><strong>{rows.length} nhóm hàng trong yêu cầu</strong><span>{persistent ? "Danh sách được giữ trên thiết bị này." : "Trình duyệt chặn lưu trữ. Hãy sao chép danh sách trước khi đóng trang."}</span></div>
    <div>
      <div className="request-rows">{rows.map((row, index) => <article className="request-row" key={row.key}>
        <div className="request-row-title"><div><h2>{row.group.name}</h2><Link href={`/danh-muc/${row.group.slug}#${row.group.id}`}>{row.group.field}</Link></div><button type="button" aria-label={`Xóa ${row.group.name} khỏi yêu cầu`} onClick={() => { chonNhom(row.key); setRemoveStatus(`Đã xóa ${row.group.name} khỏi yêu cầu.`); }}>Xóa</button></div>
        <div className="request-row-fields"><div className="request-spec"><label htmlFor={`quy-cach-${index}`}>Tên hàng, mã hoặc quy cách</label><textarea id={`quy-cach-${index}`} rows={2} maxLength={400} placeholder="Ghi chi tiết bạn đã biết; phần chưa rõ có thể trao đổi thêm." value={row.specification} onChange={(event) => suaDong(row.key, { specification: event.target.value })}/></div><div><label htmlFor={`so-luong-${index}`}>Số lượng <span>(bắt buộc)</span></label><input id={`so-luong-${index}`} type="text" pattern="[1-9][0-9]{0,5}" maxLength={6} title="Nhập số nguyên từ 1 đến 999999" required inputMode="numeric" value={row.quantity} onChange={(event) => suaDong(row.key, { quantity: event.target.value })}/></div><div><label htmlFor={`don-vi-${index}`}>Đơn vị <span>(bắt buộc)</span></label><input id={`don-vi-${index}`} required maxLength={30} pattern=".*\S.*" placeholder="Đôi, cái, bộ, ram…" value={row.unit} onChange={(event) => suaDong(row.key, { unit: event.target.value })}/></div></div>
      </article>)}</div>
      <p className="request-feedback" role="status">{removeStatus}</p>
      <div className="request-form-actions"><Link className="text-link" href="/danh-muc/bao-ho-lao-dong">Thêm nhóm hàng khác</Link></div>
      <p className="request-explanation">Mỗi dòng là một nhóm cần tìm. Giá, quy cách, đơn vị và khả năng cung ứng sẽ được xác nhận khi trao đổi.</p>
    </div>
    </>}
    <section className="request-preview" aria-labelledby="preview-heading">
      <h2 id="preview-heading">{thongBao ? "Đã tiếp nhận yêu cầu báo giá" : "Gửi danh sách để Đan Khuê liên hệ"}</h2>
      {thongBao ? <p role="status">{thongBao}</p> : <>
        <p>Đan Khuê dùng thông tin liên hệ để xác nhận nhu cầu và trao đổi báo giá. Việc gửi yêu cầu chưa phải là xác nhận đơn hàng.</p>
        <form onSubmit={guiYeuCau}>
          <label htmlFor="yeu-cau-ten">Họ và tên <span>(bắt buộc)</span></label>
          <input id="yeu-cau-ten" autoComplete="name" required maxLength={120} value={ten} onChange={(event) => setTen(event.target.value)} />
          <label htmlFor="yeu-cau-dien-thoai">Số điện thoại <span>(bắt buộc)</span></label>
          <input id="yeu-cau-dien-thoai" type="tel" autoComplete="tel" required minLength={8} maxLength={30} value={dienThoai} onChange={(event) => setDienThoai(event.target.value)} />
          <label htmlFor="yeu-cau-email">Email</label>
          <input id="yeu-cau-email" type="email" autoComplete="email" maxLength={190} value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="yeu-cau-doanh-nghiep">Doanh nghiệp / đơn vị</label>
          <input id="yeu-cau-doanh-nghiep" autoComplete="organization" maxLength={180} value={doanhNghiep} onChange={(event) => setDoanhNghiep(event.target.value)} />
          <label htmlFor="yeu-cau-noi-nhan">Nơi nhận dự kiến</label>
          <input id="yeu-cau-noi-nhan" autoComplete="street-address" maxLength={500} value={noiNhan} onChange={(event) => setNoiNhan(event.target.value)} />
          <label htmlFor="noi-dung-thu">Nội dung danh sách</label>
          <textarea id="noi-dung-thu" ref={preview} readOnly value={body} rows={12}/>
          {quaDai && <p className="catalog-warning" role="status">Danh sách vượt giới hạn gửi trực tuyến. Bạn có thể chia thành nhiều yêu cầu từ giỏ hàng, hoặc sao chép danh sách đầy đủ để gửi qua email.</p>}
          <div className="request-send-actions">
            <button className="button button-outline-dark" type="button" onClick={copy}>Sao chép danh sách</button>
            <button className="button button-orange" type="submit" disabled={dangGui||!valid}>{dangGui ? "Đang gửi…" : "Gửi yêu cầu báo giá"}</button>
            <a className="text-link" href={mail}>Mở email thay thế</a>
          </div>
          <p role="status">{copyStatus}</p>
          {needsPaste && <p className="catalog-warning">Danh sách dài: hãy sao chép rồi dán vào email nếu bạn chọn gửi bằng email.</p>}
          {loi && <p role="alert">{loi}</p>}
        </form>
      </>}
    </section>
  </>;
}
