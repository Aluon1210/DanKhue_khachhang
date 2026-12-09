"use client";

import Image from "next/image";
import { useEffect, useState, type TransitionEvent } from "react";
import { listBanners } from "./banner-actions";

const anhMacDinh = [
  { src: "/khong-gian-trung-bay.jpg", alt: "Không gian trưng bày Đan Khuê", position: "center 52%" },
  { src: "/khong-gian-bao-ho.jpg", alt: "Khu trưng bày bảo hộ lao động", position: "center 52%" },
  { src: "/khong-gian-van-phong-pham.jpg", alt: "Khu trưng bày văn phòng phẩm", position: "center 55%" },
];

export default function AnhBanner() {
  const [anhBanner, datAnhBanner] = useState(anhMacDinh);
  useEffect(() => { listBanners().then(items => datAnhBanner(items.map(item => ({ src: item.src, alt: item.title, position: "center 52%" })))).catch(() => {}); }, []);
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
        return <div className="dk-hero-slide" key={slide}>
          <Image
            src={anh.src}
            unoptimized={anh.src.startsWith("/api/banner/")}
            alt={anh.alt}
            fill
            priority={index === anhHienTai}
            loading={index === anhHienTai ? undefined : "eager"}
            sizes="100vw"
            className="dk-hero-image"
            style={{ objectPosition: anh.position }}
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
