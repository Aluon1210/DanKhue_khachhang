"use client";

import { useEffect, useRef, useState } from "react";
import type { SanPhamTrangChu } from "@/models/san-pham-trang-chu";
import TheSanPham, { LuoiSanPham } from "@/app/the-san-pham";
import { giaTheSanPham } from "@/app/gia-the-san-pham";
import ProductQuoteDialog, { type ProductQuoteHandle } from "./product-quote-dialog";
import { useCart } from "@/app/gio-hang";

export default function SanPhamCungDanhMuc({ products }: { products: SanPhamTrangChu[] }) {
  const quoteDialogRef = useRef<ProductQuoteHandle>(null);
  const [quoteProduct, setQuoteProduct] = useState<SanPhamTrangChu | null>(null);
  const { add: addToCart } = useCart();

  useEffect(() => {
    if (quoteProduct) quoteDialogRef.current?.open("1");
  }, [quoteProduct]);

  return <>
    <LuoiSanPham>
      {products.map((product) => (
        <TheSanPham
          key={product.id}
          product={{ id: String(product.id), href: `/san-pham/${product.slug}`, name: product.name,
            image: product.image_id ? `/api/anh-san-pham/${product.image_id}` : null,
            ...giaTheSanPham({ ...product, price_vnd: product.list_price_vnd ?? product.price_vnd }) }}
          action="Báo giá"
          onAction={() => setQuoteProduct(product)}
          onAddToCart={() => addToCart({
            id: `san-pham/${product.id}`,
            name: product.name,
            href: `/san-pham/${product.slug}`,
            image: product.image_id ? `/api/anh-san-pham/${product.image_id}` : "/nhom-dung-cu-van-phong.png",
            sku: product.sku,
            unit: product.unit || "đơn vị",
            ...(product.pricing_mode === "fixed" && product.price_vnd !== null
              ? { basePrice: product.price_vnd, priceTiers: product.quote_tiers } : {}),
          })}
        />
      ))}
    </LuoiSanPham>
    {quoteProduct && <ProductQuoteDialog
      ref={quoteDialogRef}
      slug={quoteProduct.slug}
      productName={quoteProduct.name}
      imageId={quoteProduct.image_id ?? undefined}
      sku={quoteProduct.sku}
      unit={quoteProduct.unit || "đơn vị"}
      specs={quoteProduct.short_description || ""}
      basePrice={quoteProduct.price_vnd}
      tiers={quoteProduct.quote_tiers}
    />}
  </>;
}
