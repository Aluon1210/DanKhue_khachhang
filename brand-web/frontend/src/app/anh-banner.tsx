"use client";

import Image from "next/image";
import { useEffect, useState, type TransitionEvent } from "react";
import type { Banner } from "./banner-actions";

const anhMacDinh = [
  { src: "/trang-chu-kho-hang.webp", alt: "Minh họa nhân viên kiểm tra hàng trong kho" },
  { src: "/khong-gian-bao-ho.jpg", alt: "Khu trưng bày bảo hộ lao động" },
  { src: "/khong-gian-van-phong-pham.jpg", alt: "Khu trưng bày văn phòng phẩm" },
];

export default function AnhBanner({ banners }: { banners: Banner[] }) {
  const anhBanner = banners.length
    ? [anhMacDinh[0], ...banners.map((item) => ({ src: item.src, alt: item.title }))]
    : anhMacDinh;
  const [anhHienTai, datAnhHienTai] = useState(0);
  const [huongChuyen, datHuongChuyen] = useState<number | null>(null);
  const [anhDichDen, datAnhDichDen] = useState<number | null>(null);
  const [batDauTruot, datBatDauTruot] = useState(false);

  useEffect(() => {
    if (huongChuyen === null) return;
    const frame = window.requestAnimationFrame(() => datBatDauTruot(true));
    return () => window.cancelAnimationFrame(frame);
  }, [huongChuyen]);

  const chuyenDenAnh = (index: number) => {
    if (huongChuyen !== null || index === anhHienTai || index < 0 || index >= anhBanner.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      datAnhHienTai(index);
      return;
    }
    const khoangCachTien = (index - anhHienTai + anhBanner.length) % anhBanner.length;
    datBatDauTruot(false);
    datAnhDichDen(index);
    datHuongChuyen(khoangCachTien <= anhBanner.length / 2 ? 1 : -1);
  };

  const hoanTatChuyenAnh = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform" || anhDichDen === null) return;
    datAnhHienTai(anhDichDen);
    datAnhDichDen(null);
    datHuongChuyen(null);
    datBatDauTruot(false);
  };

  if (!anhBanner.length) return null;
  const viTriBatDau = 100 / 3;
  const viTriHienTai = huongChuyen !== null && batDauTruot
    ? huongChuyen > 0 ? 0 : viTriBatDau * 2
    : viTriBatDau;
  const chiSoAnh = [
    huongChuyen === 1 && anhDichDen !== null ? anhDichDen : (anhHienTai + 1) % anhBanner.length,
    anhHienTai,
    huongChuyen === -1 && anhDichDen !== null ? anhDichDen : (anhHienTai - 1 + anhBanner.length) % anhBanner.length,
  ];

  return <>
    <div
      className={`dk-hero-track${huongChuyen !== null ? " is-animating" : ""}`}
      style={{
        transform: `translate3d(-${viTriHienTai}%, 0, 0)`,
      }}
      onTransitionEnd={hoanTatChuyenAnh}
    >
      {chiSoAnh.map((index, slide) => {
        const anh = anhBanner[index];
        return <div className="dk-hero-slide" key={slide} aria-hidden={slide !== 1}>
          <Image
            src={anh.src}
            unoptimized={anh.src.startsWith("/api/banner/")}
            alt={anh.alt}
            fill
            preload={slide === 1}
            sizes="100vw"
            className={anh.src === anhMacDinh[0].src ? "dk-hero-image home-hero-default" : "dk-hero-image"}
          />
        </div>;
      })}
    </div>
    {anhBanner.length > 1 && <div className="dk-hero-controls" aria-label="Điều khiển ảnh banner">
      <div className="dk-hero-indicators" role="group" aria-label="Chọn ảnh banner">
        {anhBanner.map((anh, index) => (
          <button
            key={anh.src}
            type="button"
            className={index === anhHienTai ? "is-active" : ""}
            aria-label={`Xem ảnh ${index + 1}`}
            aria-pressed={index === anhHienTai}
            disabled={huongChuyen !== null}
            onClick={() => chuyenDenAnh(index)}
          />
        ))}
      </div>
      <button type="button" className="dk-hero-next" aria-label="Xem ảnh tiếp theo" disabled={huongChuyen !== null} onClick={() => chuyenDenAnh((anhHienTai + 1) % anhBanner.length)}>
        <span aria-hidden="true">→</span>
      </button>
    </div>}
  </>;
}
