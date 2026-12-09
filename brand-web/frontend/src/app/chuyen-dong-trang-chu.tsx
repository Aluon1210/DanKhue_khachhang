"use client";
import { useEffect } from "react";

// Nội dung luôn hiển thị; chuyển động chỉ thêm khi phần tử vào khung nhìn.
export default function ChuyenDongTrangChu() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = document.querySelectorAll<HTMLElement>(":is(.trang-chu, .trang-mau) :is(.section-heading, .field-feature, .featured-item, .scenario, .dong-phuc-luoi, .advice-list article)");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.animate(
          [{ opacity: 0.55, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        );
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
