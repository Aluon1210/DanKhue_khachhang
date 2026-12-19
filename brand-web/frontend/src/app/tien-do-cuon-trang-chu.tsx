"use client";

import { useEffect, useRef } from "react";

export default function TienDoCuonTrangChu() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const page = document.scrollingElement;
    if (!bar || !page) return;

    const update = () => {
      const scrollRange = page.scrollHeight - document.documentElement.clientHeight;
      const progress = scrollRange > 0 ? Math.min(1, Math.max(0, page.scrollTop / scrollRange)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="home-scroll-track" aria-hidden="true">
      <div className="home-scroll-progress" ref={barRef} />
    </div>
  );
}
