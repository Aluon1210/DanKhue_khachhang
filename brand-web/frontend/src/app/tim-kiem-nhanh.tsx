"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SearchProduct } from "@/models/tim-kiem-san-pham";
import "./tim-kiem-nhanh.css";

type SearchResult = { query: string; products: SearchProduct[]; hasMore: boolean; error?: boolean };

export default function TimKiemNhanh({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const term = query.trim();
  const current = result?.query === term ? result : null;
  const loading = !!term && !current;

  useEffect(() => {
    if (!open) {
      if (restoreFocusRef.current) {
        triggerRef.current?.focus();
        restoreFocusRef.current = false;
      }
      return;
    }

    inputRef.current?.focus();
    function outside(event: PointerEvent) {
      if ((event.target as Element).closest(".dk-mobile-menu")) return;
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open || !term) return;
    const controller = new AbortController();
    async function search() {
      try {
        const response = await fetch(`/api/tim-kiem-san-pham?q=${encodeURIComponent(term)}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Search unavailable");
        const data = await response.json();
        if (!controller.signal.aborted) setResult({ query: term, products: data.products, hasMore: data.hasMore });
      } catch {
        if (!controller.signal.aborted) setResult({ query: term, products: [], hasMore: false, error: true });
      }
    }
    void search();
    return () => controller.abort();
  }, [open, term, attempt]);

  function close(restoreFocus = false) {
    restoreFocusRef.current = restoreFocus;
    onOpenChange(false);
  }

  return <div className="dk-live-search" ref={rootRef}
    onBlur={(event) => {
      if ((event.relatedTarget as Element | null)?.closest(".dk-mobile-menu")) return;
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(false);
    }}
    onKeyDown={(event) => {
      if (event.key === "Escape") { event.preventDefault(); close(true); }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const links = Array.from(rootRef.current?.querySelectorAll<HTMLAnchorElement>(".dk-search-result") ?? []);
        if (!links.length) return;
        event.preventDefault();
        const index = links.indexOf(document.activeElement as HTMLAnchorElement);
        if (event.key === "ArrowUp" && index === 0) inputRef.current?.focus();
        else links[event.key === "ArrowDown" ? (index + 1) % links.length : (index - 1 + links.length) % links.length]?.focus();
      }
    }}>
    <button ref={triggerRef} className="dk-search-button" type="button" aria-label="Tìm kiếm" aria-expanded={open} aria-controls={open && term ? "dk-search-panel" : undefined}
      aria-hidden={open} tabIndex={open ? -1 : 0} onClick={() => { setQuery(""); setResult(null); onOpenChange(true); }}>
      <SearchIcon /><span>Tìm kiếm</span>
    </button>
    <>
      <form className="dk-search-field" role="search" aria-hidden={!open} inert={!open} onSubmit={(event) => event.preventDefault()}>
        <SearchIcon />
        <input ref={inputRef} type="search" tabIndex={open ? 0 : -1} aria-label="Tìm sản phẩm" aria-controls={open && term ? "dk-search-panel" : undefined} aria-describedby={open && term ? "dk-search-status" : undefined}
          placeholder="Tìm tên hoặc mã sản phẩm…" value={query} maxLength={100} autoComplete="off"
          onChange={(event) => { setQuery(event.target.value); setResult(null); }} />
        {query && <button type="button" className="dk-search-clear" aria-label="Xóa từ khóa" onClick={() => { setQuery(""); setResult(null); inputRef.current?.focus(); }}>×</button>}
        <button type="button" className="dk-search-close" aria-label="Đóng tìm kiếm" onClick={() => close(true)}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </form>
      {open && !!term && <div className="dk-search-panel" id="dk-search-panel">
        <p className="dk-search-status" id="dk-search-status" role="status" aria-live="polite">
          {loading ? "Đang tìm sản phẩm…" : current?.error ? "Chưa tải được sản phẩm" : current?.products.length ? `${current.hasMore ? "8 sản phẩm phù hợp nhất" : `${current.products.length} sản phẩm phù hợp`}` : "Chưa tìm thấy sản phẩm phù hợp"}
        </p>
        {loading && <div className="dk-search-loading" aria-hidden="true"><span /><span /><span /></div>}
        {current?.error && <div className="dk-search-hint">Vui lòng kiểm tra kết nối và <button type="button" onClick={() => { setResult(null); setAttempt((value) => value + 1); }}>thử lại</button>.</div>}
        {term && current && !current.error && !current.products.length && <p className="dk-search-hint">Thử tên ngắn hơn hoặc kiểm tra lại mã sản phẩm.</p>}
        {!!current?.products.length && <ul className="dk-search-results">
          {current.products.map((product) => <li key={product.id}>
            <Link className="dk-search-result" href={`/san-pham/${encodeURIComponent(product.slug)}`} prefetch={false} onClick={() => onOpenChange(false)}>
              <span className="dk-search-image">{product.imageId ? <Image src={`/api/anh-san-pham/${product.imageId}`} alt="" width={56} height={56} unoptimized /> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10 9-5M12 13 3 8m9 5v9" /></svg>}</span>
              <span className="dk-search-product"><strong>{product.name}</strong><small>{product.sku}</small><span>{product.price !== null ? `${product.price.toLocaleString("vi-VN")} ₫` : "Liên hệ báo giá"}</span></span>
              <span className="dk-search-arrow" aria-hidden="true">↗</span>
            </Link>
          </li>)}
        </ul>}
        {current?.hasMore && <p className="dk-search-hint dk-search-more">Nhập thêm từ khóa để thu hẹp kết quả.</p>}
      </div>}
    </>
  </div>;
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.1 15.1 5 5" /></svg>;
}
