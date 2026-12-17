"use client";

import { useState } from "react";
import BieuTuong from "./bieu-tuong-trang-chu";
import { submitConsultation } from "./tu-van-actions";

// Tiếp nhận thông tin để Đan Khuê liên hệ tư vấn.
export default function FormTuVan() {
  const [ten, datTen] = useState("");
  const [dienThoai, datDienThoai] = useState("");
  const [daMo, datDaMo] = useState(false);
  const [email, datEmail] = useState("");
  const [nhuCau, datNhuCau] = useState("");
  const [dangGui, datDangGui] = useState(false);
  const [loi, datLoi] = useState("");
  return <section className="home-section dk-consult" id="tu-van" aria-labelledby="tieu-de-tu-van">
    <div className="dk-consult-inner">
      <h2 id="tieu-de-tu-van">Nhận tư vấn</h2>
      <p>Để lại thông tin để chuẩn bị yêu cầu tư vấn cùng Đan Khuê.</p>
      <form onSubmit={async (event) => {
        event.preventDefault();
        if (dangGui) return;
        datDaMo(false);
        datLoi("");
        datDangGui(true);
        try {
          const accountToken = sessionStorage.getItem("dan-khue-account-token") || undefined;
          const result = await submitConsultation({ kind: "consultation", name: ten, phone: dienThoai, email, message: nhuCau, accountToken });
          if (result.ok) datDaMo(true);
          else datLoi(result.error || "Chưa gửi được yêu cầu. Vui lòng thử lại.");
        } catch {
          datLoi("Chưa gửi được yêu cầu. Vui lòng kiểm tra kết nối và thử lại.");
        } finally {
          datDangGui(false);
        }
      }}>
        <div className="dk-consult-fields">
          <div>
            <label htmlFor="tu-van-ten">Họ và tên <span aria-hidden="true">*</span></label>
            <input id="tu-van-ten" name="ten" autoComplete="name" required maxLength={100} value={ten} onChange={(event) => datTen(event.target.value)} placeholder="Ví dụ: Nguyễn Văn An" />
          </div>
          <div>
            <label htmlFor="tu-van-dien-thoai">Số điện thoại <span aria-hidden="true">*</span></label>
            <input id="tu-van-dien-thoai" name="dien-thoai" type="tel" inputMode="tel" autoComplete="tel" required minLength={8} maxLength={20} value={dienThoai} onChange={(event) => datDienThoai(event.target.value)} placeholder="Ví dụ: 0912 345 678" />
          </div>
          <div>
            <label htmlFor="tu-van-email">Email</label>
            <input id="tu-van-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={190} value={email} onChange={(event) => datEmail(event.target.value)} placeholder="Bạn có thể để trống" />
          </div>
          <div>
            <label htmlFor="tu-van-noi-dung">Nhu cầu cần tư vấn</label>
            <input id="tu-van-noi-dung" name="noi-dung" maxLength={3000} value={nhuCau} onChange={(event) => datNhuCau(event.target.value)} placeholder="Ví dụ: cần tư vấn đồng phục" />
          </div>
        </div>
        <button type="submit" className="home-action home-action-primary" disabled={dangGui}>
          {dangGui ? "Đang gửi…" : "Gửi yêu cầu tư vấn"} <BieuTuong name="arrow" />
        </button>
        {loi && <p className="dk-consult-error" role="alert">{loi}</p>}
        <p className="dk-consult-note" data-success={daMo} role="status">{daMo ? "Đã tiếp nhận yêu cầu. Đan Khuê sẽ liên hệ lại sớm." : "Thông tin được bảo mật và dùng để trao đổi về yêu cầu tư vấn."}</p>
      </form>
    </div>
  </section>;
}
