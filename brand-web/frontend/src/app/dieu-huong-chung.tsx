"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import type { CategoryMenuItem } from "@/models/cay-danh-muc";
import { getAccount } from "./actions";
import { useCart } from "./gio-hang";
import BieuTuong from "./bieu-tuong-trang-chu";
import MenuDanhMuc from "./menu-danh-muc";
import TimKiemNhanh from "./tim-kiem-nhanh";
import { ACCOUNT_TOKEN_CHANGE, ACCOUNT_TOKEN_KEY, setAccountToken } from "./phien-tai-khoan";

export default function DieuHuongChung() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [categories, setCategories] = useState<CategoryMenuItem[]>([]);
  const [postCategories, setPostCategories] = useState<CategoryMenuItem[]>([]);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const router = useRouter();
  const home = usePathname() === "/";
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!home) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const closeOnResize = () => { if (!mobile.matches) drawerRef.current?.close(); };
    mobile.addEventListener("change", closeOnResize);
    return () => mobile.removeEventListener("change", closeOnResize);
  }, [home]);
  const { items } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    async function loadMenu(url: string, setMenu: (menu: CategoryMenuItem[]) => void) {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;
        const menu = await response.json();
        if (!controller.signal.aborted) setMenu(menu);
      } catch {
        // Liên kết chính vẫn hoạt động khi danh mục chưa tải được.
      }
    }
    void loadMenu("/api/danh-muc-san-pham", setCategories);
    void loadMenu("/api/danh-muc-bai-viet", setPostCategories);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    function closeOnOutsidePress(event: PointerEvent) {
      const target = event.target as Node;
      if (!accountMenuRef.current?.contains(target)) setAccountOpen(false);
      if (!mobileMenuRef.current?.contains(target)) closeMobileMenu();
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, []);

  useEffect(() => {
    let latestRequest = 0;
    async function syncAccountName() {
      const request = ++latestRequest;
      const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
      const account = token ? await getAccount(token).catch(() => null) : null;
      if (request === latestRequest) setAccountName(account?.name || "");
    }
    void syncAccountName();
    window.addEventListener(ACCOUNT_TOKEN_CHANGE, syncAccountName);
    return () => {
      latestRequest++;
      window.removeEventListener(ACCOUNT_TOKEN_CHANGE, syncAccountName);
    };
  }, []);

  function logout() {
    setAccountToken(null);
    setAccountOpen(false);
    router.push("/");
  }

  function handleAccountClick() {
    if (!accountName) {
      setAccountOpen(false);
      router.push("/tai-khoan");
      return;
    }
    setAccountOpen((open) => !open);
  }

  function closeAccountMenuOnBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setAccountOpen(false);
  }

  function closeMobileMenu() {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
  }

  const productMenu = { name: "Sản phẩm", href: "/#danh-muc", categoryPath: "/danh-muc/", categories };
  const postMenu = { name: "Bài viết", href: "/bai-viet", categoryPath: "/bai-viet?danh-muc=", categories: postCategories };

  return (
    <header className={`dk-header${searchOpen ? " dk-header--search-open" : ""}`}>
      <div className="dk-container dk-header-inner">
        <Link className="dk-brand" href="/" aria-label="Đan Khuê, trang chủ">
          <Image className="dk-logo" src="/logo-dan-khue-khien.png" alt="" width={52} height={52} loading="eager" />
          <span>ĐAN KHUÊ<small>Bảo hộ lao động</small></span>
        </Link>
        <nav className="dk-desktop-nav" aria-label="Điều hướng chính">
          <Link href="/">Trang chủ</Link>
          <Link href="/#ve-dan-khue">Về Đan Khuê</Link>
          <Link href="/#giai-phap">Giải pháp</Link>
          <MenuDanhMuc {...productMenu} desktop />
          <MenuDanhMuc {...postMenu} desktop />
          <Link href="/#cau-hoi">Hỗ trợ</Link>
        </nav>
        <div className="dk-header-actions">
          <TimKiemNhanh open={searchOpen} onOpenChange={setSearchOpen} />
          <div className="dk-account-menu" ref={accountMenuRef} onMouseEnter={() => setAccountOpen(true)} onMouseLeave={() => setAccountOpen(false)} onFocus={() => setAccountOpen(true)} onBlur={closeAccountMenuOnBlur}>
            <button className="dk-account-link dk-account-trigger" type="button" aria-label={accountName ? `Tài khoản của ${accountName}` : "Đăng nhập hoặc đăng ký"} title={accountName || "Đăng nhập hoặc đăng ký"} aria-expanded={accountOpen} aria-haspopup="menu" onClick={handleAccountClick}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6" /></svg>
            </button>
            {accountOpen && <div className="dk-account-dropdown" role="menu">
              {accountName ? <>
                <Link href="/tai-khoan" role="menuitem" onClick={() => setAccountOpen(false)}>Thông tin cá nhân</Link>
                <Link href="/lich-su-don-hang" role="menuitem" onClick={() => setAccountOpen(false)}>Lịch sử đơn hàng</Link>
                <button type="button" role="menuitem" onClick={logout}>Đăng xuất</button>
              </> : <Link href="/tai-khoan" role="menuitem" onClick={() => setAccountOpen(false)}>Đăng nhập / Đăng ký</Link>}
            </div>}
          </div>
          <Link className="dk-account-link dk-cart-link" href="/gio-hang" aria-label={`Giỏ hàng${items.length > 0 ? `, ${items.length} dòng sản phẩm` : ""}`} title="Giỏ hàng">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L20.5 8H7" /><circle cx="10" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>
            {items.length > 0 && <span className="dk-cart-count" aria-hidden="true">{items.length}</span>}
          </Link>
          <Link className="dk-button" href="/yeu-cau-bao-gia">
            Yêu cầu báo giá <span>→</span>
          </Link>
        </div>
        {home && <>
          <Link className="home-header-quote" href="/yeu-cau-bao-gia" aria-label="Yêu cầu báo giá">
            <BieuTuong name="quote" />
          </Link>
          <button className="home-menu-open" type="button" aria-label="Mở menu" aria-haspopup="dialog"
            onClick={() => { setSearchOpen(false); drawerRef.current?.showModal(); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
          </button>
          <dialog className="home-menu-dialog" ref={drawerRef} aria-labelledby="home-menu-title">
            <div className="home-menu-heading">
              <strong id="home-menu-title">Danh mục</strong>
              <button type="button" aria-label="Đóng menu" onClick={() => drawerRef.current?.close()}>×</button>
            </div>
            <nav aria-label="Điều hướng trang chủ" onClick={(event) => {
              if ((event.target as Element).closest("a")) drawerRef.current?.close();
            }}>
              {[
                ["bao-ho-lao-dong", "Bảo hộ lao động"],
                ["trang-phuc-dong-phuc", "Đồng phục"],
                ["van-phong-pham", "Văn phòng phẩm"],
              ].map(([slug, title]) => {
                const category = categories.find((item) => item.slug === slug || item.name === title);
                return <MenuDanhMuc key={slug} name={title} href={"/danh-muc/" + (category?.slug ?? slug)}
                  categories={category?.children ?? []} categoryPath="/danh-muc/" />;
              })}
              <MenuDanhMuc {...productMenu} />
              <MenuDanhMuc {...postMenu} />
              <Link href="/">Trang chủ</Link>
              <Link href="/#ve-dan-khue">Về Đan Khuê</Link>
              <Link href="/#giai-phap">Giải pháp</Link>
              <Link href="/#cau-hoi">Hỗ trợ</Link>
              <Link href="/tai-khoan">Tài khoản</Link>
              {accountName && <Link href="/lich-su-don-hang">Lịch sử đơn hàng</Link>}
              <Link href="/gio-hang">Giỏ hàng{items.length > 0 && ` (${items.length})`}</Link>
              <Link className="home-menu-quote" href="/yeu-cau-bao-gia">Yêu cầu báo giá <BieuTuong name="arrow" /></Link>
            </nav>
          </dialog>
        </>}
        <details
          className="dk-mobile-menu"
          ref={mobileMenuRef}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeMobileMenu();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            closeMobileMenu();
            event.currentTarget.querySelector("summary")?.focus();
          }}
        >
          <summary aria-label="Menu điều hướng">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path className="dk-menu-open-icon" d="M4 6h16M4 12h16M4 18h16" />
              <path className="dk-menu-close-icon" d="m6 6 12 12M18 6 6 18" />
            </svg>
          </summary>
          <nav aria-label="Điều hướng chính thu gọn">
            <Link href="/" onClick={closeMobileMenu}>Trang chủ</Link>
            <Link href="/#ve-dan-khue" onClick={closeMobileMenu}>Về Đan Khuê</Link>
            <Link href="/#giai-phap" onClick={closeMobileMenu}>Giải pháp</Link>
            <MenuDanhMuc {...productMenu} onNavigate={closeMobileMenu} />
            <MenuDanhMuc {...postMenu} onNavigate={closeMobileMenu} />
            <Link href="/#cau-hoi" onClick={closeMobileMenu}>Hỗ trợ</Link>
            <Link className="dk-mobile-account" href="/tai-khoan" onClick={closeMobileMenu}>Tài khoản</Link>
            {accountName && <Link className="dk-mobile-account" href="/lich-su-don-hang" onClick={closeMobileMenu}>Lịch sử đơn hàng</Link>}
            <Link className="dk-mobile-quote" href="/yeu-cau-bao-gia" onClick={closeMobileMenu}>Yêu cầu báo giá</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
