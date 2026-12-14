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
  return <section className="home-section dk-consult" id="tu-van" aria-labelledby="tieu-de-tu-van">
    <div className="dk-consult-inner">
      <h2 id="tieu-de-tu-van">Nhận tư vấn</h2>
      <p>Để lại thông tin để chuẩn bị yêu cầu tư vấn cùng Đan Khuê.</p>
      <form onSubmit={async (event) => {
        event.preventDefault();
        datDangGui(true); const accountToken = sessionStorage.getItem("dan-khue-account-token") || undefined; const result = await submitConsultation({ name: ten, phone: dienThoai, email, message: nhuCau, accountToken }); datDangGui(false); if (result.ok) datDaMo(true); else alert(result.error);
      }}>
        <div className="dk-consult-fields">
          <div>
            <label htmlFor="tu-van-ten">Họ và tên <span aria-hidden="true">*</span></label>
            <input id="tu-van-ten" name="ten" autoComplete="name" required maxLength={100} value={ten} onChange={(event) => datTen(event.target.value)} placeholder="Ví dụ: Nguyễn Văn An" />
          </div>
          <div>
            <label htmlFor="tu-van-dien-thoai">Số điện thoại <span aria-hidden="true">*</span></label>
            <input id="tu-van-dien-thoai" name="dien-thoai" type="tel" autoComplete="tel" required minLength={8} maxLength={20} value={dienThoai} onChange={(event) => datDienThoai(event.target.value)} placeholder="Ví dụ: 0912 345 678" />
          </div>
          <div>
            <label htmlFor="tu-van-email">Email</label>
            <input id="tu-van-email" name="email" type="email" autoComplete="email" maxLength={190} value={email} onChange={(event) => datEmail(event.target.value)} placeholder="Bạn có thể để trống" />
          </div>
          <div>
            <label htmlFor="tu-van-noi-dung">Nhu cầu cần tư vấn</label>
            <input id="tu-van-noi-dung" name="noi-dung" maxLength={3000} value={nhuCau} onChange={(event) => datNhuCau(event.target.value)} placeholder="Ví dụ: cần tư vấn đồng phục" />
          </div>
        </div>
        <button type="submit" className="home-action home-action-primary" disabled={dangGui}>
          {dangGui ? "Đang gửi…" : "Gửi yêu cầu tư vấn"} <BieuTuong name="arrow" />
        </button>
        <p className="dk-consult-note" role="status">{daMo ? "Đã tiếp nhận yêu cầu. Đan Khuê sẽ liên hệ lại sớm." : "Thông tin được bảo mật và dùng để trao đổi về yêu cầu tư vấn."}</p>
      </form>
    </div>
  </section>;
}
