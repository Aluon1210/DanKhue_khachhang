"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import BieuTuong, { type BieuTuongTrangChu } from "./bieu-tuong-trang-chu";

export type NganhBanner = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  href: string;
  icon: BieuTuongTrangChu;
};
export type AnhNen = { src: string; alt: string };

/*
  Banner trang chủ kiểu "ảnh tràn + thẻ ngành": ảnh nền phủ toàn banner, chữ lớn bên trái,
  ba thẻ ảnh ngành bên phải (thẻ đang chọn nổi lên). Nút trước/sau ở giữa chân banner.
  Tự chuyển sau mỗi vòng thanh tiến trình (CSS), dừng khi rê chuột, lấy nét, bấm tạm dừng
  hoặc khi người dùng giảm chuyển động. Ảnh nền lấy từ banner quản trị.
*/
export default function BannerBaNganh({ nganh, anhNen }: { nganh: NganhBanner[]; anhNen: AnhNen[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [anhDauDaTai, setAnhDauDaTai] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const current = nganh[active];

  function chon(index: number) {
    setActive((index + nganh.length) % nganh.length);
  }

  function dieuHuongPhim(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const target = event.key === "Home" ? 0 : event.key === "End" ? nganh.length - 1 : active + step;
    if (!step && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next = (target + nganh.length) % nganh.length;
    chon(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  }

  if (!current) return null;

  return (
    <section className="bn" aria-labelledby="home-title" aria-roledescription="băng chuyền" data-paused={paused ? "" : undefined}>
      <div className="bn-backdrop" aria-hidden="true">
        {/* Ảnh đầu tải trước; các ảnh sau chỉ tải khi ảnh đầu đã xong để trang hiện nhanh. */}
        {anhNen.map((anh, index) => (index === 0 || anhDauDaTai) && (
          <Image key={anh.src} src={anh.src} alt="" fill sizes="100vw"
            preload={index === 0} onLoad={() => setAnhDauDaTai(true)} onError={() => setAnhDauDaTai(true)} className={index === active % anhNen.length ? "is-active" : undefined} />
        ))}
      </div>

      <div className="dk-container bn-grid">
        <div className="bn-copy" role="tabpanel" id="bn-panel" aria-labelledby={`bn-tab-${current.slug}`}>
          <div className="bn-eyebrow">
            <h1 id="home-title">Đan Khuê · Cung ứng cho doanh nghiệp tại Đà Nẵng</h1>
            <span className="bn-count" aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(nganh.length).padStart(2, "0")}</span>
          </div>
          <div className="bn-copy-body" key={current.slug}>
            <h2 className="bn-title">{current.title}</h2>
            <p className="bn-lead"><strong>{current.subtitle}.</strong> {current.description}</p>
          </div>
          <div className="bn-actions">
            <Link href="/yeu-cau-bao-gia" className="bn-action bn-action--primary">Yêu cầu báo giá <BieuTuong name="arrow" /></Link>
            <Link href={current.href} className="bn-action bn-action--ghost">Xem danh mục</Link>
          </div>
        </div>

        <div className="bn-cards" role="tablist" aria-label="Chọn ngành hàng" ref={tabsRef} onKeyDown={dieuHuongPhim}>
          {nganh.map((item, index) => (
            <button key={item.slug} id={`bn-tab-${item.slug}`} type="button" role="tab" className="bn-card"
              aria-selected={index === active} aria-controls="bn-panel" tabIndex={index === active ? 0 : -1}
              onClick={() => chon(index)}>
              <Image src={item.image} alt="" fill sizes="(max-width: 1023px) 34vw, 240px" preload={index === 0} />
              <span className="bn-card-label">
                <BieuTuong name={item.icon} />
                <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
              </span>
              <span className="bn-progress" aria-hidden="true">
                {index === active && <span onAnimationEnd={() => chon(active + 1)} />}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="bn-nav">
        <button type="button" className="bn-round" aria-label="Ngành trước" onClick={() => chon(active - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" className="bn-round bn-round--small" aria-label={paused ? "Tiếp tục tự chuyển ngành" : "Tạm dừng tự chuyển ngành"}
          onClick={() => setPaused((value) => !value)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path className="is-fill" d="M8 5.5v13l10-6.5-10-6.5Z" /> : <path d="M9 6v12M15 6v12" />}</svg>
        </button>
        <button type="button" className="bn-round" aria-label="Ngành tiếp theo" onClick={() => chon(active + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </section>
  );
}
