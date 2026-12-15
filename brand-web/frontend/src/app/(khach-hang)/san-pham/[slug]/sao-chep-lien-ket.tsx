// Lucian UX/UI Prompt #008 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#008
"use client";

import { useEffect, useRef, useState } from "react";

export default function SaoChepLienKet() {
  const [trangThai, datTrangThai] = useState<"ready" | "copied" | "error">("ready");
  const henGio = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (henGio.current !== null) clearTimeout(henGio.current);
  }, []);

  async function saoChep() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      if (henGio.current !== null) clearTimeout(henGio.current);
      datTrangThai("copied");
      henGio.current = setTimeout(() => {
        datTrangThai("ready");
        henGio.current = null;
      }, 1800);
    } catch {
      if (henGio.current !== null) clearTimeout(henGio.current);
      henGio.current = null;
      datTrangThai("error");
    }
  }

  return <div className={`u008${trangThai === "ready" ? "" : ` is-${trangThai}`}`}>
    <button className="u008-btn" type="button" aria-label="Sao chép liên kết sản phẩm" title="Sao chép liên kết" onClick={saoChep}>
      <svg className="u008-cp" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></svg>
      <svg className="u008-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 8"/></svg>
    </button>
    <span className="u008-tip" role="status">
      {trangThai === "copied" ? "Đã sao chép liên kết" : trangThai === "error" ? "Hãy sao chép liên kết từ thanh địa chỉ." : ""}
    </span>
  </div>;
}
