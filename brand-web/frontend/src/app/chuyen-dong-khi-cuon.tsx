"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className: string;
};

export default function ChuyenDongKhiCuon({ children, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.remove("dk-reveal-pending");
          element.classList.add("dk-reveal-visible");
          observer.unobserve(element);
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -36px 0px" },
    );

    element.classList.add("dk-reveal-pending");
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
