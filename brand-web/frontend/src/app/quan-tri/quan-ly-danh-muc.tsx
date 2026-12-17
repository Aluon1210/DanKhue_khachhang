"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { categorySlug, categoryTree, displayTypes, type Category } from "@/models/cay-danh-muc";
import { adminCategories, deleteCategories, saveCategory } from "./thao-tac-danh-muc";
import { uploadMedia } from "./thu-vien-mo-ta";
import { Icon } from "./bieu-tuong";
import "./danh-muc-san-pham.css";

type Row = Category & {total: number};
const pageSize = 20;

export default function CategoryManager({token, posts = false}:{token:string; posts?: boolean}) {
  const contentName = posts ? "bài viết" : "sản phẩm";
  const title = "Danh mục " + contentName;
  const [rows,setRows] = useState<Row[]>([]);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [editing,setEditing] = useState<Row | null>(null);
  const [formKey,setFormKey] = useState(0);
  const [selected,setSelected] = useState<number[]>([]);
  const [bulk,setBulk] = useState("");
  const [query,setQuery] = useState("");
  const [page,setPage] = useState(1);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const firstInput = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => setRows(await adminCategories(token, posts)),[token, posts]);
  useEffect(() => {
    let active = true;
    adminCategories(token, posts)
      .then(rows => { if (active) setRows(rows); })
      .catch(() => { if (active) setError("Không tải được danh mục. Hãy tải lại trang."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  },[token, posts]);
  const tree = categoryTree(rows);
  const filtered = tree.filter(c=>categorySlug(c.name+" "+c.slug).includes(categorySlug(query)));
  const pages = Math.max(1, Math.ceil(filtered.length/pageSize));
  const current = Math.min(page,pages);
  const visible = filtered.slice((current-1)*pageSize,current*pageSize);

  function openForm(row:Row|null) {
    setEditing(row);
    setFormKey(key=>key+1);
    requestAnimationFrame(()=>firstInput.current?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError(""); setMessage("");
    try {
      const file = form.get("file");
      if (file instanceof File && file.size) {
        const image = await uploadMedia(token,form);
        form.set("image_id",String(image.id));
      } else if (form.has("remove_image")) form.delete("image_id");
      form.delete("file");
      const result = await saveCategory(token,editing?.id ?? null,form,posts);
      if (!result.category) {setError(result.error);return}
      await load();
      setMessage(`Đã ${editing?"cập nhật":"thêm"} danh mục “${result.category.name}”.`);
      openForm(null);
    } catch (cause) {setError(cause instanceof Error ? cause.message : "Không thể lưu danh mục. Kiểm tra thông tin và ảnh JPG, PNG hoặc WebP tối đa 4 MB.")}
    finally {setBusy(false)}
  }

  async function remove(ids:number[]) {
    if (!ids.length || !window.confirm(`Xóa ${ids.length === 1 ? "danh mục “" + rows.find(row => row.id === ids[0])?.name + "”" : ids.length + " danh mục đã chọn"}? Các ${contentName} được giữ lại. Danh mục con sẽ chuyển lên cấp trên.`)) return;
    setBusy(true); setMessage(""); setError("");
    try {
      await deleteCategories(token,ids,posts);
      await load();
      if (editing && ids.includes(editing.id)) openForm(null);
      setSelected([]); setBulk(""); setMessage("Đã xóa danh mục.");
    } catch {setError("Không thể xóa danh mục. Hãy tải lại trang và thử lại.")}
    finally {setBusy(false)}
  }

  return <section className="taxonomy" aria-labelledby="taxonomy-title">
    <h1 id="taxonomy-title">{title}</h1>
    {message && <p className="admin-notice" role="status">{message}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="taxonomy-layout">
      <form className="taxonomy-editor" key={formKey} onSubmit={submit}>
        <h2>{editing?"Chỉnh sửa danh mục":"Thêm danh mục mới"}</h2>
        <fieldset disabled={busy || loading}>
          <label>Tên<input ref={firstInput} name="name" maxLength={160} required defaultValue={editing?.name}/></label>
          <label>Đường dẫn<input name="slug" maxLength={180} defaultValue={editing?.slug} aria-describedby="slug-help"/></label>
          <p id="slug-help">Để trống để tự tạo đường dẫn từ tên danh mục.</p>
          <label>Danh mục cha<select name="parent_id" defaultValue={editing?.parent_id ?? ""}>
            <option value="">Không có</option>
            {tree.filter(c=>!editing || (c.id!==editing.id && !c.ancestors.includes(editing.id))).map(c=><option key={c.id} value={c.id}>{"— ".repeat(c.ancestors.length)}{c.name}</option>)}
          </select></label>
          <label>Miêu tả<textarea name="description" rows={4} maxLength={10000} defaultValue={editing?.description ?? ""}/></label>
          <div className="taxonomy-pair">
            {!posts && <label>Kiểu hiển thị<select name="display_type" defaultValue={editing?.display_type ?? "default"}>
              {Object.entries(displayTypes).map(([value,label])=><option key={value} value={value}>{label}</option>)}
            </select></label>}
            <label>Thứ tự<input name="sort_order" type="number" min={0} max={4294967295} defaultValue={editing?.sort_order ?? 0}/></label>
          </div>
          {!posts && <label>Ảnh đại diện<input type="file" name="file" accept="image/jpeg,image/png,image/webp"/></label>}
          {editing?.image_id && <div className="taxonomy-image"><img src={"/api/anh-mo-ta/"+editing.image_id} alt="Ảnh danh mục hiện tại"/><input type="hidden" name="image_id" value={editing.image_id}/><label><input name="remove_image" type="checkbox"/> Gỡ ảnh</label></div>}
          <div className="taxonomy-actions"><button className="taxonomy-primary">{busy?"Đang xử lý…":editing?"Lưu thay đổi":"Thêm danh mục mới"}</button>
          {editing && <button type="button" onClick={()=>openForm(null)}>Hủy</button>}</div>
        </fieldset>
      </form>
      <div className="taxonomy-list">
        <label className="taxonomy-search"><Icon name="search"/><input aria-label="Tìm kiếm danh mục" type="search" placeholder="Tìm kiếm danh mục" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);setSelected([])}}/></label>
        <div className="taxonomy-tools">
          <div><select aria-label="Hành động hàng loạt" value={bulk} onChange={e=>setBulk(e.target.value)}><option value="">Hành động hàng loạt</option><option value="delete">Xóa</option></select><button disabled={busy || !selected.length || !bulk} onClick={()=>void remove(selected)}>Áp dụng</button></div>
          <div className="taxonomy-pager"><span>{filtered.length} mục</span>{pages>1 && <><button aria-label="Trang trước" disabled={current===1} onClick={()=>setPage(current-1)}>‹</button><span>{current} / {pages}</span><button aria-label="Trang sau" disabled={current===pages} onClick={()=>setPage(current+1)}>›</button></>}</div>
        </div>
        <div className="taxonomy-scroll"><table><caption className="visually-hidden">{title} theo cấp</caption>
          <thead><tr><th><input type="checkbox" aria-label="Chọn tất cả danh mục trên trang" checked={visible.length>0 && visible.every(c=>selected.includes(c.id))} onChange={e=>setSelected(e.target.checked?[...new Set([...selected,...visible.map(c=>c.id)])]:selected.filter(id=>!visible.some(c=>c.id===id)))}/></th>{!posts && <th>Ảnh</th>}<th>Tên</th><th>Miêu tả</th><th>Đường dẫn</th><th>{posts ? "Bài viết" : "Sản phẩm"}</th></tr></thead>
          <tbody>{visible.map(c=><tr key={c.id}>
            <td><input type="checkbox" aria-label={"Chọn "+c.name} checked={selected.includes(c.id)} onChange={e=>setSelected(e.target.checked?[...selected,c.id]:selected.filter(id=>id!==c.id))}/></td>
            {!posts && <td>{c.image_id?<img src={"/api/anh-mo-ta/"+c.image_id} alt="" loading="lazy"/>:<span className="taxonomy-placeholder"><Icon name="image"/></span>}</td>}
            <td className="taxonomy-name-cell"><button className="taxonomy-name" disabled={busy} onClick={()=>openForm(c)}>{"— ".repeat(c.ancestors.length)}{c.name}</button>
              <div className="taxonomy-row-actions"><Link href={(posts ? "/bai-viet?danh-muc=" : "/danh-muc/")+encodeURIComponent(c.slug)}>Xem</Link><button disabled={busy} onClick={()=>openForm(c)}>Sửa</button><button className="taxonomy-danger" disabled={busy} onClick={()=>void remove([c.id])}>Xóa</button></div></td>
            <td className="taxonomy-description">{c.description || "—"}</td><td>{c.slug}</td>
            <td>{posts ? c.total : <Link aria-label={`Xem ${c.total} sản phẩm gán vào ${c.name}`} href={`/quan-tri?muc=san-pham&danh-muc=${c.id}`}>{c.total}</Link>}</td>
          </tr>)}</tbody>
        </table></div>
        {!error && !visible.length && <p className="taxonomy-empty" role="status">{loading?"Đang tải danh mục…":query?"Không tìm thấy danh mục phù hợp.":`Chưa có danh mục ${contentName}.`}</p>}
      </div>
    </div>
  </section>;
}
