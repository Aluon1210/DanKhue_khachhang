"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const giaiPhap = [
  { name: "Bảo hộ lao động", desc: "Trang bị cho người lao động với các nhóm hàng như mũ, áo phản quang, giày và găng tay bảo hộ.", image: "/khong-gian-bao-ho.jpg", href: "/danh-muc/bao-ho-lao-dong" },
  { name: "Thiết bị vật tư", desc: "Tìm thiết bị, dụng cụ và vật tư theo nhu cầu vận hành thực tế của doanh nghiệp.", image: "/khong-gian-thiet-bi.jpg", href: "/danh-muc/thiet-bi-vat-tu" },
  { name: "Văn phòng phẩm trọn gói", desc: "Tập hợp giấy in, bìa hồ sơ, bút viết và những vật dụng cần thiết cho công việc mỗi ngày.", image: "/khong-gian-van-phong-pham.jpg", href: "/danh-muc/van-phong-pham" },
  { name: "Trang phục và đồng phục", desc: "Trao đổi về kiểu dáng, kích cỡ và yêu cầu in thêu cho trang phục của đơn vị.", image: "/xuong-dong-phuc.png", href: "/danh-muc/trang-phuc-dong-phuc" },
  { name: "Nội thất văn phòng", desc: "Tìm bàn ghế, tủ kệ và các giải pháp lưu trữ cho không gian làm việc.", image: "/nhom-ban-ghe.png", href: "/danh-muc/thiet-bi-vat-tu#ban-ghe" },
];

// Chọn một lĩnh vực để mở rộng ảnh và xem liên kết đến danh mục tương ứng.
export default function DaiGiaiPhap() {
  const [dangChon, datDangChon] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const activePanelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const panel = activePanelRef.current;
    if (!strip || !panel || !window.matchMedia("(max-width: 767px)").matches) return;

    const centerPanel = () => {
      const stripRect = strip.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      const left = panelRect.left - stripRect.left + strip.scrollLeft
        - (strip.clientWidth - panel.clientWidth) / 2;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      strip.scrollTo({ left, behavior });
    };

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target === panel && event.propertyName === "flex") centerPanel();
    };

    panel.addEventListener("transitionend", handleTransitionEnd);
    centerPanel();
    return () => panel.removeEventListener("transitionend", handleTransitionEnd);
  }, [dangChon]);

  return <div className="dk-solution-frame"><div ref={stripRef} className="dk-solution-strip" aria-label="Các giải pháp cung ứng">
    {giaiPhap.map((muc, index) => <article ref={dangChon === index ? activePanelRef : null} className={`dk-solution-panel${dangChon === index ? " is-active" : ""}`} key={muc.name}>
      <div className="dk-solution-panel-content">
      <Image src={muc.image} alt="" fill sizes="(max-width: 767px) 80vw, 60vw" />
      <button type="button" className="dk-solution-select" aria-label={`Xem ${muc.name}`} aria-pressed={dangChon === index} onClick={() => datDangChon(index)} />
      <div className="dk-solution-overlay" />
      <div className="dk-solution-caption"><h3>{muc.name}</h3>{dangChon === index && <><p>{muc.desc}</p><Link href={muc.href}>Xem giải pháp <span aria-hidden="true">→</span></Link></>}</div>
      </div>
    </article>)}
  </div></div>;
}
