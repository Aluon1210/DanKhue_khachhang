"use client";

import { useEffect } from "react";

// Kích hoạt chuyển động từng thẻ khi thẻ đi vào vùng nhìn thấy.
export default function ChuyenDongNhomHang() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const cards = document.querySelectorAll<HTMLElement>("#danh-muc .dk-product");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("dk-product-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return null;
}
