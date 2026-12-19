"use client";

import { useState } from "react";

export default function NutSaoChep() {
  const [thongBao, datThongBao] = useState("");

  async function saoChep() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      datThongBao("Đã sao chép liên kết");
    } catch {
      datThongBao("Hãy sao chép liên kết từ thanh địa chỉ.");
    }
  }

  return <>
    <button type="button" className="bv-copy" onClick={saoChep}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></svg>
      Sao chép liên kết
    </button>
    <span role="status">{thongBao}</span>
  </>;
}
