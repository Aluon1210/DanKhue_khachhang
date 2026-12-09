// Lucian UX/UI Prompt #002 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#002
"use client";

import { useEffect, useRef } from "react";
import "./nut-lucian.css";

// Giữ chuyển động từ Lucian, đồng thời dùng liên kết thật để điều hướng bàn phím.
export default function NutLucian() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const btn = node.querySelector<HTMLAnchorElement>(".u002-btn")!;
    const mag = node.querySelector<HTMLElement>(".u002-mag")!;
    const txt = node.querySelector<HTMLElement>(".u002-txt")!;
    const orb = node.querySelector<HTMLElement>(".u002-orb")!;
    const move = (event: PointerEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = btn.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const p = Math.max(0, 1 - Math.hypot(dx, dy) / 240);
      mag.style.translate = `${(dx * 0.12 * p).toFixed(1)}px ${(dy * 0.22 * p).toFixed(1)}px`;
      txt.style.translate = `${(dx * 0.05 * p).toFixed(1)}px ${(dy * 0.08 * p).toFixed(1)}px`;
      orb.style.translate = `${(dx * 0.1 * p).toFixed(1)}px ${(dy * 0.14 * p).toFixed(1)}px`;
    };
    const leave = () => { mag.style.translate = txt.style.translate = orb.style.translate = "0px 0px"; };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => { node.removeEventListener("pointermove", move); node.removeEventListener("pointerleave", leave); };
  }, []);
  return <div ref={root} className="ux u002" data-state="idle">
    <span className="u002-glow" aria-hidden="true" />
    <div className="u002-mag"><a className="u002-btn" href="#bao-gia">
      <span className="u002-fill" aria-hidden="true" />
      <span className="u002-txt"><span>Gửi yêu cầu báo giá</span></span>
      <span className="u002-orb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span>
    </a></div>
  </div>;
}
