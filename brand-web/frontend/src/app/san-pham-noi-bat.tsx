// Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039
"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type CSSProperties } from "react";
import type { SanPhamTrangChu } from "@/models/san-pham-trang-chu";
import BieuTuong from "./bieu-tuong-trang-chu";

type NhomHang = { id: string; name: string; image: string; href: string };
type DanhMuc = { id: string; title: string; href: string; products: SanPhamTrangChu[]; groups: NhomHang[] };
const tien = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

export default function SanPhamNoiBat({ tabs }: { tabs: DanhMuc[] }) {
  const id = useId();
  const controls = useRef<HTMLDivElement>(null);
  const [{ active, direction, animate }, setTab] = useState({ active: 0, direction: 1, animate: false });

  function select(index: number) {
    if (index !== active) setTab({ active: index, direction: index > active ? 1 : -1, animate: true });
  }

  return (
    <div className="ux u039">
      <div className="home-products-heading">
        <h2 id="home-products-title">Sản phẩm và danh mục nổi bật</h2>
        <div className="u039-tabs" role="tablist" aria-label="Lọc theo danh mục" ref={controls} style={{ "--x": `${active * 100}%` } as CSSProperties}>
          <span className="u039-pill" aria-hidden="true" />
          {tabs.map((tab, index) => (
            <button
              type="button" role="tab" id={`${id}-tab-${tab.id}`} aria-controls={`${id}-panel-${tab.id}`}
              aria-selected={active === index} tabIndex={active === index ? 0 : -1}
              className="u039-tab" key={tab.id} onClick={() => select(index)}
              onKeyDown={(event) => {
                let next: number;
                switch (event.key) {
                  case "ArrowRight": next = (index + 1) % tabs.length; break;
                  case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
                  case "Home": next = 0; break;
                  case "End": next = tabs.length - 1; break;
                  default: return;
                }
                event.preventDefault();
                select(next);
                controls.current?.querySelectorAll("button")[next]?.focus();
              }}
            >{tab.title}</button>
          ))}
        </div>
        <Link href="/bao-gia-san-pham" className="home-text-link">Xem tất cả sản phẩm <BieuTuong name="arrow" /></Link>
      </div>

      {tabs.map((tab, index) => {
        const hasProducts = tab.products.length > 0;
        const cards = hasProducts ? tab.products.map((product) => ({
          id: product.id, name: product.name, href: "/san-pham/" + product.slug,
          image: product.image_id ? "/api/anh-san-pham/" + product.image_id : null,
          price: product.pricing_mode === "fixed"
            ? product.price_vnd ? `${tien.format(product.price_vnd)} ₫${product.unit ? ` / ${product.unit}` : ""}` : "Giá cần xác nhận"
            : "Liên hệ báo giá",
        })) : tab.groups.map((group) => ({ ...group, price: null }));

        return (
          <div
            className="u039-panel" role="tabpanel" key={tab.id} id={`${id}-panel-${tab.id}`}
            aria-labelledby={`${id}-tab-${tab.id}`} hidden={active !== index}
          >
            {active === index && (
              <ul className={animate ? "dk-product-grid u039-list is-changing" : "dk-product-grid u039-list"} style={{ "--enter-from": `${direction * 70}%` } as CSSProperties}>
                {cards.map((card, cardIndex) => (
                  <li key={card.id} className="u039-row" style={{ "--delay": `${cardIndex * 45}ms` } as CSSProperties}>
                    <Link href={card.href} className="home-product">
                      <div className="home-product-image">
                        {card.image ? <Image src={card.image} alt="" fill sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 280px" /> : <BieuTuong name="box" />}
                      </div>
                      <div className="home-product-copy">
                        <h3>{card.name}</h3>
                        {card.price && <p>{card.price}</p>}
                        <span className="home-product-link">{hasProducts ? "Xem chi tiết" : "Xem nhóm hàng"} <BieuTuong name="arrow" /></span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
