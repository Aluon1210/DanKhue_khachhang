"use client";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { AdminNavigation, sections, type Section } from "./dieu-huong";
import { Icon } from "./bieu-tuong";
import { getAccount } from "@/app/actions";
import { deleteBanner, listAdminBanners, saveBanner, type Banner } from "@/app/banner-actions";
import "./quan-tri.css";
import QuanLyBaiViet from "./noi-dung-cu";
import Catalogue from "./danh-sach-san-pham";
import CategoryManager from "./quan-ly-danh-muc";
import { ProductClassification } from "./phan-loai-san-pham";
import DanhSachTuVan from "./danh-sach-tu-van";
import QuanLyBinhLuan from "./quan-ly-binh-luan";
import QuanLyFAQ from "./quan-ly-faq";
import "./ban-lam-viec.css";
export default function AdminPage() {
 return <Suspense fallback={<p role="status">Đang mở trang quản trị…</p>}><Workspace /></Suspense>;
}
function Workspace() {
 const params = useSearchParams();
 const requested = (params.get("muc") === "faq" ? "bai-viet" : params.get("muc")) || "banner";
 const section = Object.hasOwn(sections, requested) ? requested as Section : "banner";
 const [token, setToken] = useState(""); const [role, setRole] = useState(""); const [name, setName] = useState("");
 const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false);
 const [items, setItems] = useState<Banner[]>([]); const [editing, setEditing] = useState<Banner | null | "new">(null);
 const [notice, setNotice] = useState(""); const [error, setError] = useState("");
 useEffect(() => { const saved = sessionStorage.getItem("dan-khue-account-token") || ""; queueMicrotask(() => { setToken(saved); if (!saved) setLoading(false); }); if (!saved) return; getAccount(saved).then(account => { setRole(account?.role || ""); setName(account?.name || ""); }).catch(() => setError("Không thể kiểm tra tài khoản. Vui lòng thử lại.")).finally(() => setLoading(false)); }, []);
 const load = useCallback(async () => { try { setItems(await listAdminBanners(token)); } catch { setError("Không tải được banner. Hãy kiểm tra kết nối và cập nhật cơ sở dữ liệu."); } }, [token]);
 useEffect(() => { if (token && ["admin", "editor"].includes(role)) queueMicrotask(() => { void load(); }); }, [token, role, load]);
 async function save(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(""); setNotice(""); try { await saveBanner(token, new FormData(event.currentTarget)); setEditing(null); await load(); setNotice("Đã lưu banner. Trang chủ sẽ hiển thị thay đổi khi tải lại."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể lưu banner."); } finally { setBusy(false); } }
 async function remove(item: Banner) { if (!window.confirm('Xóa banner “' + item.title + '”?')) return; setBusy(true); setError(""); try { await deleteBanner(token, item.id); await load(); setNotice("Đã xóa banner."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể xóa banner."); } finally { setBusy(false); } }
 const access = ["admin", "editor"].includes(role);
 if(params.get("muc")==="faq") return <div className="admin-page desk"><AdminNavigation section="faq" name={name} token={token} canModerate={["admin","editor"].includes(role)}/><main className="admin-main"><div className="desk-toolbar"><span>Quản trị / <strong>Câu hỏi thường gặp</strong></span></div>{loading?<p role="status">Đang kiểm tra tài khoản…</p>:!token||!role?<section className="admin-message"><h2>Cần đăng nhập</h2><p>Đăng nhập bằng tài khoản nhân viên để quản lý câu hỏi thường gặp.</p><Link href="/tai-khoan">Đến trang đăng nhập →</Link></section>:!access?<section className="admin-message"><h2>Không có quyền truy cập</h2><p>Tài khoản này chưa được cấp quyền quản lý câu hỏi thường gặp.</p></section>:<QuanLyFAQ token={token}/>}</main></div>;
 const productWorkspace = ["san-pham","them-san-pham","bien-the","thuong-hieu","danh-muc","the","thuoc-tinh"].includes(section);
 const postWorkspace = section === "bai-viet" || section === "them-bai-viet" || (role === "author" && section === "san-pham");
 return <div className={`admin-page desk${postWorkspace ? " desk-posts" : productWorkspace ? " desk-hang" : ""}`}><AdminNavigation section={section} name={name} token={token} canModerate={["admin","editor"].includes(role)} />
 <main className="admin-main"><div className="desk-toolbar"><span>Quản trị <b aria-hidden="true">/</b> <strong>{sections[section]}</strong></span><Link href="/" target="_blank">Xem website <Icon name="external" size={15}/></Link></div>
 {section === "danh-muc" || section === "thuong-hieu" || section === "the" || section === "thuoc-tinh"
 ? loading ? <p role="status">Đang kiểm tra tài khoản…</p> : !access ? <section className="admin-message"><h2>Cần quyền quản lý sản phẩm</h2><Link href="/tai-khoan">Đăng nhập bằng tài khoản nhân viên</Link></section>
 : section === "danh-muc" ? <CategoryManager token={token}/> : <ProductClassification key={section} section={section} token={token}/>
 : section === "danh-muc-bai-viet" ? loading ? <p role="status">Đang kiểm tra tài khoản…</p> : access ? <CategoryManager key={section} token={token} posts/> : <section className="admin-message"><h2>Cần quyền quản lý danh mục bài viết</h2><Link href="/tai-khoan">Đăng nhập bằng tài khoản nhân viên</Link></section>
 : section === "binh-luan" ? loading ? <p role="status">Đang kiểm tra tài khoản…</p> : token ? <QuanLyBinhLuan token={token}/> : <section className="admin-message"><h2>Cần đăng nhập</h2><Link href="/tai-khoan">Đăng nhập tài khoản quản trị</Link></section>
 : section === "tu-van" ? <DanhSachTuVan token={token}/>
 : postWorkspace
 ? <QuanLyBaiViet key={section} token={token} role={role} loading={loading} initialCreate={section === "them-bai-viet"}/>
 : section !== "banner" ? <Catalogue key={params.toString()} token={token} access={access} loading={loading} variants={section==="bien-the"} create={section==="them-san-pham"}/> : <>
 <header className="admin-top"><div><h1>Banner trang chủ</h1><p>Quản lý hình ảnh xuất hiện ở đầu trang chủ của bạn.</p></div>{access && <button className="admin-primary" onClick={() => { setEditing("new"); setError(""); setNotice(""); }}>＋ Thêm banner</button>}</header>
 {loading ? <section className="admin-message">Đang kiểm tra tài khoản…</section> : !token || !role ? <section className="admin-message"><h2>Cần đăng nhập</h2><p>Đăng nhập bằng tài khoản nhân viên để quản lý nội dung.</p><Link href="/tai-khoan">Đến trang đăng nhập →</Link></section> : !access ? <section className="admin-message"><h2>Không có quyền truy cập</h2><p>Tài khoản này chưa được cấp quyền quản lý banner.</p></section> : <>
 {notice && <p className="admin-notice" role="status">{notice}</p>}{error && <p className="admin-error" role="alert">{error}</p>}
 {editing && <section className="admin-editor"><div className="admin-section-head"><div><h2>{editing === "new" ? "Thêm banner" : "Chỉnh sửa banner"}</h2><p>Ảnh sẽ được hiển thị trên trang chủ sau khi lưu.</p></div><button className="admin-text-button" onClick={() => setEditing(null)}>Đóng</button></div><form onSubmit={save} key={editing === "new" ? "new" : editing.id}><input type="hidden" name="id" value={editing === "new" ? "" : editing.id}/><div className="banner-form"><label>Tên ảnh<input name="title" required maxLength={180} defaultValue={editing === "new" ? "" : editing.title} placeholder="Ví dụ: Không gian trưng bày"/><small>Mô tả ảnh giúp nhận biết và hỗ trợ người dùng trình đọc màn hình.</small></label><label>Thứ tự hiển thị<input name="position" type="number" min="0" max="9999" required defaultValue={editing === "new" ? items.length + 1 : editing.position}/><small>Số nhỏ hơn hiển thị trước.</small></label><label className="banner-file">{editing === "new" ? "Chọn ảnh" : "Thay ảnh"}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={editing === "new"}/><small>JPG, PNG hoặc WebP, tối đa 4 MB. Nên dùng ảnh ngang chất lượng cao.</small></label></div><div className="admin-actions"><button className="admin-primary" disabled={busy}>{busy ? "Đang lưu…" : "Lưu banner"}</button><button className="admin-secondary" type="button" onClick={() => setEditing(null)}>Hủy</button></div></form></section>}
 <section className="banner-list"><div className="banner-list-heading"><div><h2>Danh sách banner</h2><p>Ảnh được sắp xếp theo thứ tự hiển thị trên trang chủ.</p></div><span>{items.length} ảnh</span></div>{items.length ? <div className="banner-rows">{items.map((item, index) => <article className="banner-row" key={item.id}><span className="banner-number">{String(index + 1).padStart(2, "0")}</span><img src={item.src} alt=""/><div className="banner-detail"><h3>{item.title}</h3><p>Thứ tự hiển thị: {item.position}</p></div><div className="banner-actions"><button disabled={busy} onClick={() => { setEditing(item); setError(""); setNotice(""); }}>Chỉnh sửa</button><button className="danger" disabled={busy} onClick={() => void remove(item)}>Xóa</button></div></article>)}</div> : <div className="banner-empty"><h3>Chưa có ảnh banner</h3><p>Thêm ảnh đầu tiên để hiển thị trên trang chủ.</p><button className="admin-secondary" onClick={() => setEditing("new")}>Thêm banner</button></div>}</section>
 <p className="banner-hint">Gợi ý: Chọn ảnh ngang, rõ nét và tránh đặt chữ quan trọng ở cạnh ảnh để hiển thị tốt trên nhiều màn hình.</p></>}</>}</main></div>;
}
