"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getAccount } from "./actions";
import { useCart } from "./gio-hang";

export default function DieuHuongChung({ showMobileShoppingLinks = false }: { showMobileShoppingLinks?: boolean }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountName, setAccountName] = useState("");
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { items } = useCart();

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!accountMenuRef.current?.contains(event.target as Node)) setAccountOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem("dan-khue-account-token");
    if (!token) return;
    getAccount(token).then((account) => setAccountName(account?.name || "")).catch(() => setAccountName(""));
  }, []);

  function logout() {
    sessionStorage.removeItem("dan-khue-account-token");
    setAccountOpen(false);
    router.push("/");
  }

  return (
    <header className="dk-header">
      <div className="dk-container dk-header-inner">
        <Link className="dk-brand" href="/" aria-label="Đan Khuê, trang chủ">
          <span className="dk-mark">ĐK</span>
          <span>ĐAN KHUÊ<small>Giải pháp cung ứng B2B toàn diện</small></span>
        </Link>
        <nav className="dk-desktop-nav" aria-label="Điều hướng chính">
          <Link href="/">Trang chủ</Link>
          <Link href="/#ve-dan-khue">Về Đan Khuê</Link>
          <Link href="/#giai-phap">Giải pháp</Link>
          <Link href="/#danh-muc">Sản phẩm</Link>
          <Link href="/bai-viet">Bài viết</Link>
          <Link href="/#cau-hoi">Hỗ trợ</Link>
        </nav>
        <div className="dk-header-actions">
          <div className="dk-account-menu" ref={accountMenuRef} onMouseEnter={() => setAccountOpen(true)} onMouseLeave={() => setAccountOpen(false)}>
            <button className="dk-account-link dk-account-trigger" type="button" aria-expanded={accountOpen} aria-haspopup="menu" onClick={() => setAccountOpen((open) => !open)}>
              {accountName || "Tài khoản"} <span aria-hidden="true">⌄</span>
            </button>
            {accountOpen && <div className="dk-account-dropdown" role="menu">
              <Link href="/tai-khoan" role="menuitem" onClick={() => setAccountOpen(false)}>Thông tin cá nhân</Link>
              <Link href="/lich-su-don-hang" role="menuitem" onClick={() => setAccountOpen(false)}>Lịch sử đơn hàng</Link>
              <button type="button" role="menuitem" onClick={logout}>Đăng xuất</button>
            </div>}
          </div>
          <Link className="dk-account-link dk-cart-link" href="/gio-hang">Giỏ hàng{items.length > 0 && <span className="dk-cart-count" aria-label={`${items.length} dòng trong giỏ hàng`}>{items.length}</span>}</Link>
          <Link className="dk-search-button" href="/tim-kiem" aria-label="Tìm hàng" title="Tìm hàng">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m15.4 15.4 4.2 4.2" />
            </svg>
          </Link>
          <Link className="dk-button" href="/yeu-cau-bao-gia">
            Yêu cầu báo giá <span>→</span>
          </Link>
        </div>
        <details className="dk-mobile-menu">
          <summary>Menu</summary>
          <nav aria-label="Điều hướng chính trên điện thoại">
            <Link href="/">Trang chủ</Link>
            <Link href="/#ve-dan-khue">Về Đan Khuê</Link>
            <Link href="/#giai-phap">Giải pháp</Link>
            <Link href="/#danh-muc">Sản phẩm</Link>
            <Link href="/bai-viet">Bài viết</Link>
            <Link href="/#cau-hoi">Hỗ trợ</Link>
            <Link href="/tai-khoan">Tài khoản</Link>
            <Link href="/gio-hang">Giỏ hàng{items.length > 0 ? ` (${items.length})` : ""}</Link>
            {showMobileShoppingLinks && <>
              <Link className="dk-mobile-shopping-link" href="/gio-hang">Giỏ hàng</Link>
              <Link className="dk-mobile-shopping-link" href="/yeu-cau-bao-gia">Báo giá nhiều sản phẩm</Link>
            </>}
          </nav>
        </details>
      </div>
    </header>
  );
}
