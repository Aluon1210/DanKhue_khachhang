"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const giaiPhap = [
  {
    name: "Bảo hộ lao động",
    description: "Trang bị cho người lao động với các nhóm hàng như mũ, áo phản quang, giày và găng tay bảo hộ.",
    image: "/khong-gian-bao-ho.jpg",
    href: "/danh-muc/bao-ho-lao-dong",
  },
  {
    name: "Thiết bị vật tư",
    description: "Tìm thiết bị, dụng cụ và vật tư theo nhu cầu vận hành thực tế của doanh nghiệp.",
    image: "/khong-gian-thiet-bi.jpg",
    href: "/danh-muc/thiet-bi-vat-tu",
  },
  {
    name: "Văn phòng phẩm trọn gói",
    description: "Tập hợp giấy in, bìa hồ sơ, bút viết và những vật dụng cần thiết cho công việc mỗi ngày.",
    image: "/khong-gian-van-phong-pham.jpg",
    href: "/danh-muc/van-phong-pham",
  },
  {
    name: "Trang phục và đồng phục",
    description: "Trao đổi về kiểu dáng, kích cỡ và yêu cầu in thêu cho trang phục của đơn vị.",
    image: "/xuong-dong-phuc.png",
    href: "/danh-muc/trang-phuc-dong-phuc",
  },
  {
    name: "Nội thất văn phòng",
    description: "Tìm bàn ghế, tủ kệ và các giải pháp lưu trữ cho không gian làm việc.",
    image: "/nhom-ban-ghe.png",
    href: "/danh-muc/thiet-bi-vat-tu#ban-ghe",
  },
];

export default function AnhGiaiPhap() {
  const [dangChon, datDangChon] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const activePanelRef = useRef<HTMLElement>(null);
  const viTriTruocKhiChon = useRef<Map<number, DOMRect> | null>(null);

  function chonGiaiPhap(index: number) {
    if (index === dangChon) return;

    const panels = stripRef.current?.children;
    viTriTruocKhiChon.current = panels
      ? new Map(Array.from(panels, (panel, panelIndex) => [panelIndex, panel.getBoundingClientRect()]))
      : null;
    datDangChon(index);
  }

  useLayoutEffect(() => {
    const previousRects = viTriTruocKhiChon.current;
    viTriTruocKhiChon.current = null;
    const strip = stripRef.current;
    if (
      !previousRects
      || !strip
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    Array.from(strip.children).forEach((panel, index) => {
      const previous = previousRects.get(index);
      const current = panel.getBoundingClientRect();
      if (!previous || previous.width === 0 || previous.height === 0 || current.width === 0 || current.height === 0) return;

      const x = previous.left - current.left;
      const y = previous.top - current.top;
      const scaleX = previous.width / current.width;
      const scaleY = previous.height / current.height;
      if (x === 0 && y === 0 && scaleX === 1 && scaleY === 1) return;

      panel.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})`, transformOrigin: "top left" },
          { transform: "translate(0, 0) scale(1, 1)", transformOrigin: "top left" },
        ],
        { duration: 480, easing: "cubic-bezier(.22, 1, .36, 1)" },
      );
    });
  }, [dangChon]);

  useEffect(() => {
    const strip = stripRef.current;
    const panel = activePanelRef.current;
    if (!strip || !panel) return;

    function centerPanel() {
      if (!strip || !panel || !window.matchMedia("(max-width: 767px)").matches) return;
      const stripRect = strip.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      const left = strip.scrollLeft + panelRect.left - stripRect.left - (stripRect.width - panelRect.width) / 2;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      strip.scrollTo({ left, behavior });
    }

    function handleTransitionEnd(event: TransitionEvent) {
      if (event.target === panel && event.propertyName === "flex-basis") centerPanel();
    }

    centerPanel();
    panel.addEventListener("transitionend", handleTransitionEnd);
    return () => panel.removeEventListener("transitionend", handleTransitionEnd);
  }, [dangChon]);

  return (<>
    <div className="home-solution-mobile">
      {giaiPhap.map((item, index) => (
        <details key={item.href} name="home-solution" open={index === 0}>
          <summary>{item.name}<span aria-hidden="true">+</span></summary>
          <div>
            <Image src={item.image} alt="" width={640} height={360} sizes="(max-width: 767px) 90vw, 1px" />
            <p>{item.description}</p>
            <Link className="home-text-link" href={item.href}>Xem giải pháp <span aria-hidden="true">→</span></Link>
          </div>
        </details>
      ))}
    </div>
    <div className="dk-solution-frame home-wide-only">
      <div ref={stripRef} className="dk-solution-strip" role="group" aria-label="Ảnh các giải pháp cung ứng">
        {giaiPhap.map((muc, index) => {
          const active = dangChon === index;
          const previousIndex = (dangChon - 1 + giaiPhap.length) % giaiPhap.length;
          const nextIndex = (dangChon + 1) % giaiPhap.length;
          const panelState = active
            ? "is-active"
            : index === previousIndex
              ? "is-preview-previous"
              : index === nextIndex
                ? "is-preview-next"
                : "is-hidden";
          return (
            <article
              key={muc.name}
              ref={active ? activePanelRef : null}
              className={`dk-solution-panel ${panelState}`}
            >
              <div className="dk-solution-panel-content">
                <Image
                  src={muc.image}
                  alt=""
                  fill
                  sizes={active ? "(max-width: 767px) 86vw, 65vw" : "(max-width: 767px) 62px, 104px"}
                />
                <button
                  type="button"
                  className="dk-solution-select"
                  aria-label={`Xem ảnh ${muc.name}`}
                  aria-pressed={active}
                  onClick={() => chonGiaiPhap(index)}
                />
                <div className="dk-solution-caption">
                  <h3>{muc.name}</h3>
                  {active && (
                    <>
                      <p>{muc.description}</p>
                      <Link href={muc.href}>Xem giải pháp <span aria-hidden="true">→</span></Link>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  </>);
}
