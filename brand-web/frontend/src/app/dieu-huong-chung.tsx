"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import type { CategoryMenuItem } from "@/models/cay-danh-muc";
import { getAccount } from "./actions";
import { useCart } from "./gio-hang";
import BieuTuong from "./bieu-tuong-trang-chu";
import MenuDanhMuc from "./menu-danh-muc";
import TimKiemNhanh from "./tim-kiem-nhanh";
import { ACCOUNT_TOKEN_CHANGE, ACCOUNT_TOKEN_KEY, setAccountToken } from "./phien-tai-khoan";
import "./dau-trang.css";

const nganhChinh = [
  ["bao-ho-lao-dong", "Bảo hộ lao động"],
  ["trang-phuc-dong-phuc", "Đồng phục"],
  ["van-phong-pham-tron-goi", "Văn phòng phẩm"],
] as const;

/* Mục menu có gạch chân xanh; mục đang xem giữ gạch chân. */
function MucMenu({ active, children }: { active?: boolean; children: ReactNode }) {
  return <span className="dt-nav-item" data-active={active ? "" : undefined}>{children}</span>;
}

/*
  Đầu trang dùng chung cho mọi trang khách hàng: một hàng gồm logo, menu, tìm kiếm,
  tài khoản, giỏ hàng và nút báo giá; thu gọn khi cuộn. Dưới 1180px menu chuyển vào ngăn kéo.
*/
export default function DieuHuongChung() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [categories, setCategories] = useState<CategoryMenuItem[]>([]);
  const [postCategories, setPostCategories] = useState<CategoryMenuItem[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { items } = useCart();

  // Bật trạng thái thu gọn khi trang đã cuộn quá mép trên.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Đóng ngăn kéo khi màn hình đủ rộng để hiện menu ngang.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1180px)");
    const close = () => { if (wide.matches) drawerRef.current?.close(); };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  // Đóng ngăn kéo khi chuyển trang.
  useEffect(() => { drawerRef.current?.close(); }, [pathname]);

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
      if (!accountMenuRef.current?.contains(event.target as Node)) setAccountOpen(false);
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

  const closeDrawer = () => drawerRef.current?.close();
  const productMenu = { name: "Sản phẩm", href: "/danh-muc", categoryPath: "/danh-muc/", categories };
  const postMenu = { name: "Bài viết", href: "/bai-viet", categoryPath: "/bai-viet?danh-muc=", categories: postCategories };
  const onProducts = pathname.startsWith("/danh-muc") || pathname.startsWith("/san-pham");

  return (
    <header className="dt-header" data-scrolled={scrolled ? "" : undefined} data-search={searchOpen ? "" : undefined}>
      <div className="dk-container dt-bar">
        <Link className="dt-brand" href="/" aria-label="Đan Khuê, trang chủ">
          <Image className="dt-logo" src="/logo-dan-khue-khien.png" alt="" width={52} height={52} loading="eager" />
          <span>ĐAN KHUÊ<small>Bảo hộ lao động</small></span>
        </Link>

        <nav className="dt-nav" aria-label="Điều hướng chính">
          <MucMenu active={pathname === "/"}><Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Trang chủ</Link></MucMenu>
          <MucMenu><Link href="/#ve-dan-khue">Về Đan Khuê</Link></MucMenu>
          <MucMenu><Link href="/#giai-phap">Giải pháp</Link></MucMenu>
          <MucMenu active={onProducts}><MenuDanhMuc {...productMenu} desktop /></MucMenu>
          <MucMenu active={pathname.startsWith("/bai-viet")}><MenuDanhMuc {...postMenu} desktop /></MucMenu>
          <MucMenu><Link href="/#cau-hoi">Hỗ trợ</Link></MucMenu>
        </nav>

        <div className="dt-actions">
          <TimKiemNhanh open={searchOpen} onOpenChange={setSearchOpen} />
          <div className="dt-account" ref={accountMenuRef} onMouseEnter={() => setAccountOpen(true)} onMouseLeave={() => setAccountOpen(false)} onBlur={closeAccountMenuOnBlur}
            onKeyDown={(event) => { if (event.key === "Escape" && accountOpen) { setAccountOpen(false); event.currentTarget.querySelector("button")?.focus(); } }}>
            <button className="dt-icon-button" type="button" aria-label={accountName ? `Tài khoản của ${accountName}` : "Đăng nhập hoặc đăng ký"} title={accountName || "Đăng nhập hoặc đăng ký"} aria-expanded={accountOpen} aria-controls="dt-account-menu" onClick={handleAccountClick}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6" /></svg>
            </button>
            {accountOpen && <div className="dt-account-menu" id="dt-account-menu">
              {accountName ? <>
                <p className="dt-account-name">{accountName}</p>
                <Link href="/tai-khoan" onClick={() => setAccountOpen(false)}>Thông tin cá nhân</Link>
                <Link href="/lich-su-don-hang" onClick={() => setAccountOpen(false)}>Lịch sử đơn hàng</Link>
                <button type="button" onClick={logout}>Đăng xuất</button>
              </> : <Link href="/tai-khoan" onClick={() => setAccountOpen(false)}>Đăng nhập / Đăng ký</Link>}
            </div>}
          </div>
          <Link className="dt-icon-button dt-cart" href="/gio-hang" aria-label={`Giỏ hàng${items.length > 0 ? `, ${items.length} dòng sản phẩm` : ""}`} title="Giỏ hàng">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L20.5 8H7" /><circle cx="10" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>
            {items.length > 0 && <span className="dt-cart-count" aria-hidden="true">{items.length}</span>}
          </Link>
          <Link className="dt-quote" href="/yeu-cau-bao-gia">
            <BieuTuong name="quote" /><span>Yêu cầu báo giá</span>
          </Link>
          <button className="dt-icon-button dt-menu-open" type="button" aria-label="Mở menu" aria-haspopup="dialog"
            onClick={() => { setSearchOpen(false); drawerRef.current?.showModal(); }}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path className="dt-menu-line dt-menu-line-top" d="M4 8h16" />
              <path className="dt-menu-line dt-menu-line-bottom" d="M4 16h16" />
            </svg>
          </button>
        </div>
      </div>

      <dialog className="dt-drawer" ref={drawerRef} aria-labelledby="dt-drawer-title"
        onClick={(event) => { if (event.target === event.currentTarget) closeDrawer(); }}>
        <div className="dt-drawer-panel">
          <div className="dt-drawer-head">
            <strong id="dt-drawer-title">Danh mục</strong>
            <button className="dt-icon-button" type="button" aria-label="Đóng menu" onClick={closeDrawer}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <nav aria-label="Điều hướng thu gọn" onClick={(event) => {
            if ((event.target as Element).closest("a")) closeDrawer();
          }}>
            <p className="dt-drawer-group">Ngành hàng</p>
            {nganhChinh.map(([slug, title]) => {
              const category = categories.find((item) => item.slug === slug || item.name === title);
              return <MenuDanhMuc key={slug} name={title} href={"/danh-muc/" + (category?.slug ?? slug)}
                categories={category?.children ?? []} categoryPath="/danh-muc/" />;
            })}
            <p className="dt-drawer-group">Khám phá</p>
            <Link href="/">Trang chủ</Link>
            <Link href="/#ve-dan-khue">Về Đan Khuê</Link>
            <Link href="/#giai-phap">Giải pháp</Link>
            <MenuDanhMuc {...productMenu} />
            <MenuDanhMuc {...postMenu} />
            <Link href="/#cau-hoi">Hỗ trợ</Link>
            <p className="dt-drawer-group">Tài khoản</p>
            <Link href="/tai-khoan">{accountName ? `Tài khoản của ${accountName}` : "Đăng nhập / Đăng ký"}</Link>
            {accountName && <Link href="/lich-su-don-hang">Lịch sử đơn hàng</Link>}
            <Link href="/gio-hang">Giỏ hàng{items.length > 0 && ` (${items.length})`}</Link>
          </nav>
          <Link className="dt-quote dt-drawer-quote" href="/yeu-cau-bao-gia" onClick={closeDrawer}>
            <BieuTuong name="quote" /><span>Yêu cầu báo giá</span>
          </Link>
        </div>
      </dialog>
    </header>
  );
}
