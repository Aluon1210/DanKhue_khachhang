// Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039
"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { SanPhamTrangChu } from "@/models/san-pham-trang-chu";
import { useCart } from "./gio-hang";
import BieuTuong from "./bieu-tuong-trang-chu";
import TheSanPham, { LuoiSanPham } from "./the-san-pham";
import { giaTheSanPham } from "./gia-the-san-pham";
import ProductQuoteDialog, { type ProductQuoteHandle } from "./(khach-hang)/san-pham/[slug]/product-quote-dialog";

type NhomHang = { id: string; name: string; image: string; href: string };
type DanhMuc = { id: string; title: string; href: string; products: SanPhamTrangChu[]; groups: NhomHang[] };

export default function SanPhamNoiBat({ tabs }: { tabs: DanhMuc[] }) {
  const id = useId();
  const [expandedTabs, setExpandedTabs] = useState<string[]>([]);
  const controls = useRef<HTMLDivElement>(null);
  const quoteDialogRef = useRef<ProductQuoteHandle>(null);
  const [quoteProduct, setQuoteProduct] = useState<SanPhamTrangChu | null>(null);
  const { add: addToCart } = useCart();
  const [{ active, direction, animate }, setTab] = useState({ active: 0, direction: 1, animate: false });

  useEffect(() => {
    if (quoteProduct) quoteDialogRef.current?.open("1");
  }, [quoteProduct]);

  function select(index: number) {
    if (index !== active) setTab({ active: index, direction: index > active ? 1 : -1, animate: true });
  }

  function openQuote(product: SanPhamTrangChu | undefined) {
    if (!product) return;
    if (quoteProduct?.id === product.id) quoteDialogRef.current?.open("1");
    else setQuoteProduct(product);
  }

  function addProductToCart(product: SanPhamTrangChu) {
    addToCart({
      id: `san-pham/${product.id}`,
      name: product.name,
      href: `/san-pham/${product.slug}`,
      image: product.image_id ? `/api/anh-san-pham/${product.image_id}` : "/nhom-dung-cu-van-phong.png",
      sku: product.sku,
      unit: product.unit || "đơn vị",
      ...(product.pricing_mode === "fixed" && product.price_vnd !== null
        ? { basePrice: product.price_vnd, priceTiers: product.quote_tiers } : {}),
    });
  }

  return (
    <div className="ux u039">
      <div className="home-products-heading">
        <h2 id="home-products-title" className="home-heading-title"><BieuTuong name="box" />Sản phẩm và danh mục nổi bật</h2>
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
        <Link href="/danh-muc" className="home-text-link home-wide-only">Xem tất cả sản phẩm <BieuTuong name="arrow" /></Link>
      </div>

      {tabs.map((tab, index) => {
        const hasProducts = tab.products.length > 0;
        const cards = hasProducts ? tab.products.map((product) => {
          return {
            id: product.id, name: product.name, href: "/san-pham/" + product.slug,
            image: product.image_id ? "/api/anh-san-pham/" + product.image_id : null,
            ...giaTheSanPham({ ...product, price_vnd: product.list_price_vnd ?? product.price_vnd }),
          };
        }) : tab.groups.map((group) => ({ ...group, description: null, priceDetails: null }));

        return (
          <div
            className="u039-panel" role="tabpanel" key={tab.id} id={`${id}-panel-${tab.id}`}
            aria-labelledby={`${id}-tab-${tab.id}`} hidden={active !== index}
          >
            {active === index && (
              <>
                <LuoiSanPham collapsed={!expandedTabs.includes(tab.id)} animate={animate} style={{ "--enter-from": `${direction * 12}px` } as CSSProperties}>
                  {cards.map((card, cardIndex) => {
                    const cardProduct = hasProducts ? tab.products.find((product) => product.id === card.id) : undefined;
                    return <TheSanPham
                        key={card.id} product={{ id: String(card.id), name: card.name, image: card.image, href: card.href,
                          description: card.description, priceDetails: card.priceDetails }}
                        action={hasProducts ? "Báo giá" : "Xem nhóm hàng"}
                        onAction={cardProduct ? () => openQuote(cardProduct) : undefined}
                        onAddToCart={cardProduct ? () => addProductToCart(cardProduct) : undefined}
                        style={{ "--delay": `${cardIndex * 45}ms` } as CSSProperties}
                      />;
                  })}
                </LuoiSanPham>
                {cards.length > 4 && <button className="home-products-more" type="button"
                  aria-expanded={expandedTabs.includes(tab.id)}
                  onClick={() => setExpandedTabs((current) => current.includes(tab.id)
                    ? current.filter((key) => key !== tab.id) : [...current, tab.id])}>
                  {expandedTabs.includes(tab.id) ? "Thu gọn" : `Xem thêm ${cards.length - 4} ${hasProducts ? "sản phẩm" : "nhóm hàng"}`}
                </button>}
              </>
            )}
          </div>
        );
      })}
      {tabs[active] && <Link className="home-mobile-category-link" href={tabs[active].href}>
        Xem danh mục {tabs[active].title} <BieuTuong name="arrow" />
      </Link>}
      {quoteProduct && <div className="product-detail-surface">
        <ProductQuoteDialog
          ref={quoteDialogRef}
          slug={quoteProduct.slug}
          productName={quoteProduct.name}
          imageId={quoteProduct.image_id ?? undefined}
          sku={quoteProduct.sku}
          unit={quoteProduct.unit || "đơn vị"}
          specs={quoteProduct.short_description || ""}
          basePrice={quoteProduct.price_vnd}
          tiers={quoteProduct.quote_tiers}
        />
      </div>}
    </div>
  );
}
