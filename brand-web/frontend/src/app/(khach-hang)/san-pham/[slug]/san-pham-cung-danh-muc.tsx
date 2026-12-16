"use client";

import { useEffect, useRef, useState } from "react";
import type { SanPhamTrangChu } from "@/models/san-pham-trang-chu";
import TheSanPham, { LuoiSanPham } from "@/app/the-san-pham";
import ProductQuoteDialog, { type ProductQuoteHandle } from "./product-quote-dialog";

export default function SanPhamCungDanhMuc({ products }: { products: SanPhamTrangChu[] }) {
  const quoteDialogRef = useRef<ProductQuoteHandle>(null);
  const [quoteProduct, setQuoteProduct] = useState<SanPhamTrangChu | null>(null);

  useEffect(() => {
    if (quoteProduct) quoteDialogRef.current?.open("1");
  }, [quoteProduct]);

  return <>
    <LuoiSanPham>
      {products.map((product) => (
        <TheSanPham
          key={product.id}
          href={`/san-pham/${product.slug}`}
          name={product.name}
          image={product.image_id ? `/api/anh-san-pham/${product.image_id}` : null}
          description={product.short_description}
          action="Nhận báo giá"
          onAction={() => setQuoteProduct(product)}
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
      quoteBase={null}
      fixedPrice={quoteProduct.pricing_mode === "fixed" ? quoteProduct.price_vnd : null}
      tiers={[]}
    />}
  </>;
}
