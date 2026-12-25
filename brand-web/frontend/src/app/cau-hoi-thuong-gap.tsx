"use client";

import Image from "next/image";
import { useState } from "react";
import BieuTuong from "./bieu-tuong-trang-chu";

type FAQItem = { id: string; question: string; answer: string; image: string };
/* const questions = [
  { question: "Đan Khuê có cung cấp theo danh sách không?", answer: "Bạn có thể tập hợp nhiều nhóm hàng trong cùng một danh sách và gửi yêu cầu báo giá cho Đan Khuê.", image: "/khong-gian-trung-bay.jpg", alt: "Không gian trưng bày Đan Khuê" },
  { question: "Tôi cần chuẩn bị gì khi yêu cầu báo giá?", answer: "Hãy gửi tên hoặc hình ảnh sản phẩm, mã hàng nếu có, quy cách, số lượng, thời điểm cần và nơi nhận hàng.", image: "/khong-gian-van-phong-pham.jpg", alt: "Khu vực trưng bày văn phòng phẩm" },
  { question: "Tôi chưa biết chính xác mã hàng thì sao?", answer: "Bạn có thể gửi hình ảnh, tên gọi, công dụng hoặc thông số của sản phẩm đang sử dụng để cùng đối chiếu.", image: "/khong-gian-bao-ho.jpg", alt: "Khu vực trưng bày đồ bảo hộ" },
  { question: "Giá và điều kiện giao nhận được xác nhận thế nào?", answer: "Giá, tình trạng hàng và điều kiện giao nhận được xác nhận khi trao đổi về nhu cầu cụ thể.", image: "/khong-gian-thiet-bi.jpg", alt: "Khu vực trưng bày thiết bị và vật tư" },
]; */

export default function CauHoiThuongGap({ questions }: { questions: FAQItem[] }) {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section className="home-section dk-faq" id="cau-hoi" aria-labelledby="home-faq-title">
      <div className="dk-container">
        <div className="home-section-heading">
          <h2 id="home-faq-title" className="home-heading-title"><BieuTuong name="headset" />Những câu hỏi thường gặp</h2>
          <p>Thông tin giúp bạn chuẩn bị nhu cầu trước khi liên hệ.</p>
        </div>
        <div className="dk-faq-layout">
          <div className="dk-faq-image">
            {questions.map((item, index) => (
              <Image key={item.id} src={item.image} alt={index === (active ?? 0) ? item.question : ""} aria-hidden={index !== (active ?? 0)} fill sizes="(max-width: 767px) 100vw, 40vw" style={{ transform: `translateY(${(index - (active ?? 0)) * 100}%)` }} />
            ))}
          </div>
          <div className="dk-faq-list">
            {questions.map((item, index) => (
              <div className={`dk-faq-item${index === active ? " is-active" : ""}`} key={item.question}>
                <h3>
                  <button type="button" aria-expanded={index === active} aria-controls={`faq-answer-${index}`} onClick={() => setActive(active === index ? null : index)}>
                    <span>{item.question}</span>
                    <span className="dk-faq-toggle" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14" /><path className="dk-faq-toggle-vertical" d="M12 5v14" /></svg></span>
                  </button>
                </h3>
                <div id={`faq-answer-${index}`} className="dk-faq-answer" role="region" aria-hidden={index !== active}><div><p>{item.answer}</p></div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
