import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "./bieu-tuong";
import { getAdminUnreadCounts } from "./thong-bao-actions";

export const ADMIN_UNREAD_EVENT = "dan-khue-admin-unread-change";

export const sections = {
  "tong-quan": "Tổng quan", faq: "Câu hỏi thường gặp",
  banner: "Banner trang chủ", "san-pham": "Tất cả sản phẩm", "them-san-pham": "Thêm sản phẩm", "thuong-hieu": "Thương hiệu", "danh-muc": "Danh mục", "the": "Thẻ", "thuoc-tinh": "Thuộc tính", "bien-the": "Biến thể sản phẩm",
  "bai-viet": "Tất cả bài viết", "them-bai-viet": "Thêm bài viết", "danh-muc-bai-viet": "Danh mục bài viết", "tu-van": "Yêu cầu tư vấn", "binh-luan": "Bình luận",
};
export type Section = keyof typeof sections;
type Group = { title: string; key: Section; icon: IconName; children?: Section[] };
const groups: Group[] = [
  { title: "Vận hành", key: "tong-quan", icon: "overview" },
  { title: "Vận hành", key: "tu-van", icon: "chat" },
  { title: "Danh mục hàng", key: "san-pham", icon: "box", children: ["san-pham", "them-san-pham", "danh-muc", "thuong-hieu", "the", "thuoc-tinh", "bien-the"] },
  { title: "Nội dung website", key: "bai-viet", icon: "article", children: ["bai-viet", "them-bai-viet", "danh-muc-bai-viet"] },
  { title: "Nội dung website", key: "banner", icon: "image" },
  { title: "Nội dung website", key: "faq", icon: "help" },
  { title: "Nội dung website", key: "binh-luan", icon: "chat" },
];

export function AdminNavigation({ section, token, role }: { section: Section; token: string; role: string }) {
  const canModerate = ["admin", "editor"].includes(role);
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [unread, setUnread] = useState({ consultations: 0, comments: 0 });
  const [countError, setCountError] = useState(false);
  useEffect(() => {
    if (!token || !canModerate) return;
    let active = true;
    const loadCounts = () => {
      getAdminUnreadCounts(token).then((counts) => {
        if (!active) return;
        setUnread(counts);
        setCountError(false);
      }).catch((error: unknown) => {
        console.error("Không tải được số thông báo quản trị:", error);
        if (active) setCountError(true);
      });
    };
    loadCounts();
    window.addEventListener(ADMIN_UNREAD_EVENT, loadCounts);
    const timer = window.setInterval(loadCounts, 30000);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_UNREAD_EVENT, loadCounts);
      window.clearInterval(timer);
    };
  }, [token, canModerate]);

  function unreadBadge(key: Section) {
    const count = !token || !canModerate
      ? 0
      : key === "tu-van"
        ? unread.consultations
        : key === "binh-luan"
          ? unread.comments
          : 0;
    return count > 0
      ? <span className="desk-unread-count" aria-label={`${count} mục chưa xem`}>{count > 99 ? "99+" : count}</span>
      : null;
  }

  const visible = groups.filter(entry => canModerate || (role === "author" && entry.key === "bai-viet"));
  return <aside className="desk-rail" data-compact={compact}>
    <div className="desk-rail-head">
      <Link href="/" className="desk-brand" aria-label="Trang chủ Đan Khuê">
        <Image src="/logo-dan-khue-khien.png" width={38} height={38} alt=""/>
        <span>Đan Khuê<small>Hệ thống quản trị</small></span>
      </Link>
      {!!visible.length && <button className="desk-menu" type="button" aria-label="Danh mục quản trị" aria-expanded={open} aria-controls="desk-nav" onClick={() => setOpen(!open)}><Icon name="menu"/></button>}
    </div>
    <nav id="desk-nav" className={open ? "is-open" : ""} aria-label="Chức năng quản trị">
      {[...new Set(visible.map(entry => entry.title))].map(title => <div className="desk-group" key={title}>
        <p>{title}</p>
        {visible.filter(entry => entry.title === title).map(({ key, icon, children }) => {
          const label = key === "san-pham" ? "Sản phẩm" : key === "bai-viet" ? "Bài viết" : sections[key];
          if (!children) return <Link href={"/quan-tri?muc=" + key} key={key} title={label} aria-label={label} aria-current={section === key ? "page" : undefined} onClick={() => setOpen(false)}>
            <Icon name={icon}/><span>{label}</span>{unreadBadge(key)}
          </Link>;
          const active = children.includes(section);
          const show = expanded[key] ?? active;
          return <div key={key} className="desk-submenu">
            <button type="button" title={label} aria-label={label} aria-expanded={show} aria-controls={"nav-" + key} onClick={() => {
              setExpanded({ ...expanded, [key]: compact || !show });
              setCompact(false);
            }}><Icon name={icon}/><span>{label}</span><Icon name="chevron" size={15}/></button>
            <ul id={"nav-" + key} hidden={!show}>{children.filter(child => canModerate || child !== "danh-muc-bai-viet").map(child =>
              <li key={child}><Link href={"/quan-tri?muc=" + child} aria-current={section === child ? "page" : undefined} onClick={() => setOpen(false)}>{sections[child]}</Link></li>)}</ul>
          </div>;
        })}
      </div>)}
      {token && canModerate && countError && <p className="desk-count-error" role="status">Không tải được số mục chưa xem.</p>}
    </nav>
    <button className="desk-collapse" type="button" title={compact ? "Mở rộng menu" : "Thu gọn menu"} aria-label={compact ? "Mở rộng menu" : "Thu gọn menu"} aria-pressed={compact} onClick={() => setCompact(!compact)}><Icon name="panel"/><span>Thu gọn menu</span></button>
  </aside>;
}
