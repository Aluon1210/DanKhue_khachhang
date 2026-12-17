import { useEffect, useState, type FormEvent } from "react";
import { deleteBanner, listAdminBanners, saveBanner, type Banner } from "../banner-actions";
import { Icon } from "./bieu-tuong";

export default function BannerManager({ token }: { token: string }) {
  const [items, setItems] = useState<Banner[]>([]);
  const [editing, setEditing] = useState<Banner | null | "new">(null);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listAdminBanners(token)
      .then(banners => { if (active) setItems(banners); })
      .catch(() => { if (active) setError("Không tải được danh sách banner. Vui lòng tải lại trang."); })
      .finally(() => { if (active) setBannersLoading(false); });
    return () => { active = false; };
  }, [token]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveBanner(token, new FormData(event.currentTarget));
      setEditing(null);
      setNotice("Đã lưu banner.");
      setItems(await listAdminBanners(token));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật danh sách banner.");
    } finally { setBusy(false); }
  }

  async function remove(item: Banner) {
    if (!window.confirm(`Xóa banner “${item.title}” khỏi trang chủ?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await deleteBanner(token, item.id);
      setNotice("Đã xóa banner.");
      setItems(await listAdminBanners(token));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật danh sách banner.");
    } finally { setBusy(false); }
  }

  return <> <header className="admin-top"><div><h1>Banner trang chủ</h1><p>Quản lý hình ảnh xuất hiện ở đầu trang chủ của bạn.</p></div><button className="admin-primary" onClick={() => { setEditing("new"); setError(""); setNotice(""); }}><Icon name="plus"/> Thêm banner</button></header>
 {notice && <p className="admin-notice" role="status">{notice}</p>}{error && <p className="admin-error" role="alert">{error}</p>}
 {editing && <section className="admin-editor"><div className="admin-section-head"><div><h2>{editing === "new" ? "Thêm banner" : "Chỉnh sửa banner"}</h2><p>Ảnh sẽ được hiển thị trên trang chủ sau khi lưu.</p></div><button className="admin-text-button" onClick={() => setEditing(null)}>Đóng</button></div><form onSubmit={save} key={editing === "new" ? "new" : editing.id}><input type="hidden" name="id" value={editing === "new" ? "" : editing.id}/><div className="banner-form"><label>Tên ảnh<input name="title" required maxLength={180} defaultValue={editing === "new" ? "" : editing.title} placeholder="Ví dụ: Không gian trưng bày"/><small>Mô tả ảnh giúp nhận biết và hỗ trợ người dùng trình đọc màn hình.</small></label><label>Thứ tự hiển thị<input name="position" type="number" min="0" max="9999" required defaultValue={editing === "new" ? items.length + 1 : editing.position}/><small>Số nhỏ hơn hiển thị trước.</small></label><label className="banner-file">{editing === "new" ? "Chọn ảnh" : "Thay ảnh"}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={editing === "new"}/><small>JPG, PNG hoặc WebP, tối đa 4 MB. Nên dùng ảnh ngang chất lượng cao.</small></label></div><div className="admin-actions"><button className="admin-primary" disabled={busy} aria-busy={busy}>{busy ? "Đang lưu…" : "Lưu banner"}</button><button className="admin-secondary" type="button" onClick={() => setEditing(null)}>Hủy</button></div></form></section>}
 <section className="banner-list"><div className="banner-list-heading"><div><h2>Danh sách banner</h2><p>Ảnh được sắp xếp theo thứ tự hiển thị trên trang chủ.</p></div><span>{items.length} ảnh</span></div>{items.length ? <div className="banner-rows">{items.map((item, index) => <article className="banner-row" key={item.id}><span className="banner-number">{String(index + 1).padStart(2, "0")}</span><img src={item.src} alt=""/><div className="banner-detail"><h3>{item.title}</h3><p>Thứ tự hiển thị: {item.position}</p></div><div className="banner-actions"><button disabled={busy} onClick={() => { setEditing(item); setError(""); setNotice(""); }}>Chỉnh sửa</button><button className="danger" disabled={busy} onClick={() => void remove(item)}>Xóa</button></div></article>)}</div> : bannersLoading ? <p className="desk-loading" role="status">Đang tải banner…</p> : error ? null : <div className="banner-empty"><h3>Chưa có ảnh banner</h3><p>Thêm ảnh đầu tiên để hiển thị trên trang chủ.</p><button className="admin-secondary" onClick={() => setEditing("new")}>Thêm banner</button></div>}</section>
 <p className="banner-hint">Gợi ý: Chọn ảnh ngang, rõ nét và tránh đặt chữ quan trọng ở cạnh ảnh để hiển thị tốt trên nhiều màn hình.</p>
  </>;
}
