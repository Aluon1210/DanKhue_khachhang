import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "./bieu-tuong";

export const sections = {
  faq: "Câu hỏi thường gặp",
  banner: "Banner trang chủ", "san-pham": "Tất cả sản phẩm", "them-san-pham": "Thêm sản phẩm", "thuong-hieu": "Thương hiệu", "danh-muc": "Danh mục", "the": "Thẻ", "thuoc-tinh": "Thuộc tính", "bien-the": "Biến thể sản phẩm",
  "bai-viet": "Tất cả bài viết", "them-bai-viet": "Thêm bài viết", "tu-van": "Yêu cầu tư vấn", "binh-luan": "Bình luận",
};
export type Section = keyof typeof sections;
type Entry = { icon: IconName; key: Section } | { icon: IconName; label: string };
const groups: { title: string; entries: Entry[] }[] = [
  { title: "Danh mục hàng", entries: [{ key: "san-pham", icon: "box" }] },
  { title: "Nội dung website", entries: [{ key: "banner", icon: "image" }, { key: "bai-viet", icon: "article" }, { key: "faq", icon: "article" }, { key: "binh-luan", icon: "chat" }] },
  { title: "Bán hàng", entries: [{ key: "tu-van", icon: "chat" }, { label: "Đơn hàng", icon: "orders" }, { label: "Vận đơn", icon: "truck" }] },
];

export function AdminNavigation({ section, name }: { section: Section; name: string }) {
  const [open, setOpen] = useState(false);
  const productLinks = ["san-pham","them-san-pham","thuong-hieu","danh-muc","the","thuoc-tinh"] as const;
  const productActive = productLinks.some(key=>key===section);
  const [expanded,setExpanded] = useState<boolean | null>(null);
  const showProducts = expanded ?? productActive;
  const postLinks = ["bai-viet","them-bai-viet"] as const;
  const postActive = postLinks.some(key=>key===section);
  const [postsExpanded,setPostsExpanded] = useState<boolean | null>(null);
  const showPosts = postsExpanded ?? postActive;
  return <aside className="desk-rail">
    <div className="desk-rail-head">
      <Link href="/" className="desk-brand"><i aria-hidden="true">ĐK</i><span>ĐAN KHUÊ<small>Quản trị website</small></span></Link>
      <button className="btn desk-menu" aria-label="Danh mục quản trị" aria-expanded={open} aria-controls="desk-nav" onClick={() => setOpen(!open)}><Icon name="menu" /></button>
    </div>
    <nav id="desk-nav" className={open ? "is-open" : ""} aria-label="Chức năng quản trị">
      {groups.map(group => <div className="desk-group" key={"key" in group.entries[0] ? group.entries[0].key : group.title}><p>{group.title}</p>
        {group.entries.map(entry => "key" in entry && entry.key==="san-pham"
          ? <div key={entry.key} className="desk-submenu">
            <button type="button" aria-controls="desk-product-links" aria-expanded={showProducts} onClick={()=>setExpanded(!showProducts)}><Icon name="box"/>Sản phẩm<Icon name="chevron" size={15}/></button>
            <ul hidden={!showProducts} id="desk-product-links">{productLinks.map(key=><li key={key}><Link href={"/quan-tri?muc="+key} aria-current={section===key?"page":undefined} onClick={()=>{setOpen(false);setExpanded(true)}}>{sections[key]}</Link></li>)}</ul>
          </div>
          : "key" in entry && entry.key==="bai-viet"
          ? <div key={entry.key} className="desk-submenu">
            <button type="button" aria-controls="desk-post-links" aria-expanded={showPosts} onClick={()=>setPostsExpanded(!showPosts)}><Icon name={entry.icon}/>Bài viết<Icon name="chevron" size={15}/></button>
            <ul hidden={!showPosts} id="desk-post-links">
              {postLinks.map(key=><li key={key}><Link href={"/quan-tri?muc="+key} aria-current={section===key?"page":undefined} onClick={()=>{setOpen(false);setPostsExpanded(true)}}>{sections[key]}</Link></li>)}
              <li><button type="button" disabled><Icon name="folder"/>Danh mục bài viết<small>Sắp có</small></button></li>
            </ul>
          </div>
          : "key" in entry
          ? <Link key={entry.key} aria-current={section === entry.key ? "page" : undefined} href={entry.key === "banner" ? "/quan-tri" : "/quan-tri?muc=" + entry.key} onClick={() => setOpen(false)}><Icon name={entry.icon} />{sections[entry.key]}</Link>
          : <button key={entry.label} disabled><Icon name={entry.icon} />{entry.label}<small>Sắp có</small></button>)}
      </div>)}
    </nav>
    <Link className="desk-profile" href="/tai-khoan"><Icon name="user" /><span>{name || "Tài khoản"}<small>Trang tài khoản</small></span></Link>
  </aside>;
}
