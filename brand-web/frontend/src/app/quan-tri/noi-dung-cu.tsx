"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { deleteAdminContent, getAdminContent, listAdminContent, saveAdminContent } from "@/app/actions";
import { Icon } from "./bieu-tuong";
import Description from "./soan-mo-ta";
import "./bai-viet.css";

type BaiViet = Awaited<ReturnType<typeof listAdminContent>>["data"]["items"][number];
type BoLoc = { search: string; status: string; page: number };
type DanhSach = { filters: BoLoc; data?: Awaited<ReturnType<typeof listAdminContent>>["data"]; error?: string };

const danhSachHref = "/quan-tri?muc=bai-viet";
const boLocMacDinh: BoLoc = { search: "", status: "", page: 1 };
const baiVietTrong = { id: null as number | null, title: "", slug: "", excerpt: "", content: "", status: "draft", category_id: "" };
const trangThai: Record<string, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  in_review: "Chờ duyệt",
  archived: "Đã lưu trữ",
};
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN");

// Tạo đường dẫn từ tiêu đề khi người dùng chưa đặt đường dẫn riêng.
function taoDuongDan(title: string) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replaceAll("đ", "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function QuanLyBaiViet({ token, role, loading, initialCreate = false }: {
  token: string;
  role: string;
  loading: boolean;
  initialCreate?: boolean;
}) {
  const router = useRouter();
  const formId = useId();
  const editorHeading = useRef<HTMLHeadingElement>(null);
  const [filters, setFilters] = useState<BoLoc>(boLocMacDinh);
  const [search, setSearch] = useState("");
  const [list, setList] = useState<DanhSach>();
  const [categories, setCategories] = useState<Awaited<ReturnType<typeof listAdminContent>>["categories"]>();
  const [entry, setEntry] = useState(initialCreate ? { ...baiVietTrong } : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const access = !!token && ["admin", "editor", "author"].includes(role);
  const editing = !!entry;

  useEffect(() => {
    if (!access) return;
    let active = true;
    listAdminContent(token, "posts", filters.search, filters.status, filters.page)
      .then(({ data, categories }) => {
        if (active) {
          setList({ filters, data });
          setCategories(categories);
        }
      })
      .catch(cause => {
        if (active) setList({ filters, error: cause instanceof Error ? cause.message : "Không tải được danh sách bài viết." });
      });
    return () => { active = false; };
  }, [access, filters, token]);

  useEffect(() => { if (editing && access) editorHeading.current?.focus(); }, [editing, access]);

  function startCreate() {
    setEntry({ ...baiVietTrong });
    setError("");
    setNotice("");
  }

  async function startEdit(id: number) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const item = await getAdminContent(token, "posts", id);
      setEntry({
        id,
        title: String(item.title ?? ""),
        slug: String(item.slug ?? ""),
        excerpt: String(item.excerpt ?? ""),
        content: String(item.content ?? ""),
        status: String(item.status ?? "draft"),
        category_id: String(item.category_id ?? ""),
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không mở được bài viết.");
    } finally {
      setBusy(false);
    }
  }

  function changeTitle(title: string) {
    setEntry(current => current && ({
      ...current,
      title,
      slug: current.id === null || current.slug === taoDuongDan(current.title) ? taoDuongDan(title) : current.slug,
    }));
  }

  function closeEditor() {
    if (initialCreate) router.push(danhSachHref);
    else setEntry(null);
    setError("");
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!entry || busy) return;
    const { id, title, slug, excerpt, status, category_id } = entry;
    const content = String(new FormData(event.currentTarget).get("content") ?? "");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveAdminContent(token, "posts", id, { title, slug, excerpt, content, status, category_id });
      setEntry(null);
      setNotice("Đã lưu bài viết.");
      setFilters(current => ({ ...current, page: 1 }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể lưu bài viết.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: BaiViet) {
    if (busy || !window.confirm(`Xóa vĩnh viễn bài viết “${item.title}”? Thao tác này không thể hoàn tác.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await deleteAdminContent(token, "posts", item.id);
      setNotice("Đã xóa bài viết.");
      setFilters(current => current === filters && current.page > 1 && list?.data?.items.length === 1
        ? { ...current, page: current.page - 1 }
        : { ...current });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể xóa bài viết.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p role="status">Đang kiểm tra tài khoản…</p>;
  if (!access) return <>
    <header className="admin-top"><h1>Bài viết</h1></header>
    <section className="admin-message">
      <h2>{token && role ? "Không có quyền truy cập" : "Cần đăng nhập"}</h2>
      <p>{token && role ? "Tài khoản hiện tại chưa được cấp quyền quản trị bài viết." : "Đăng nhập bằng tài khoản nhân viên để quản lý bài viết."}</p>
      {(!token || !role) && <Link href="/tai-khoan">Đến trang đăng nhập</Link>}
    </section>
  </>;

  const currentList = list?.filters === filters ? list : undefined;
  const data = currentList?.data;
  const filtered = !!(filters.search || filters.status);
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;
  const validStatus = entry?.status === "draft" || (entry?.status === "published" && role !== "author");
  const saveLabel = busy ? "Đang lưu…" : "Lưu bài viết";

  return <div className="sp-admin post-admin">
    {entry ? <header className="admin-top">
      <h1 ref={editorHeading} tabIndex={-1}>{entry.id === null ? "Viết bài mới" : "Chỉnh sửa bài viết"}</h1>
      <div className="post-edit-actions">
        <button type="button" onClick={closeEditor} disabled={busy}>Danh sách bài viết</button>
        <button className="admin-primary post-mobile-save" type="submit" form={formId} disabled={busy || !validStatus}>{saveLabel}</button>
      </div>
    </header> : <header className="admin-top">
      <h1>Bài viết</h1>
      <button className="admin-primary" type="button" onClick={startCreate} disabled={busy}><Icon name="plus"/> Viết bài mới</button>
    </header>}

    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}

    {entry ? <form className="sp-layout" id={formId} onSubmit={save}>
      <div className="sp-stack">
        <section className="sp-box">
          <label>Tiêu đề<input className="sp-title" required maxLength={220} value={entry.title} onChange={event => changeTitle(event.target.value)}/></label>
          <label>Đường dẫn (slug)<input required maxLength={240} pattern={"[\\p{L}\\p{N}_\\-]+"} value={entry.slug} onChange={event => setEntry({ ...entry, slug: event.target.value })}/></label>
        </section>
        <Description name="content" value={entry.content} label="Nội dung bài viết" token={token}/>
        <section className="sp-box">
          <label>Tóm tắt<textarea rows={3} maxLength={320} value={entry.excerpt} onChange={event => setEntry({ ...entry, excerpt: event.target.value })}/></label>
        </section>
      </div>
      <aside className="sp-stack">
        <section className="sp-box">
          <label>Danh mục bài viết
            <select disabled={busy || !categories} value={entry.category_id} onChange={event => setEntry({ ...entry, category_id: event.target.value })}>
              <option value="">Chưa phân loại</option>
              {entry.category_id && !categories?.some(category => String(category.id) === entry.category_id) &&
                <option value={entry.category_id}>Danh mục hiện tại</option>}
              {categories?.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
        </section>
        <section className="sp-box">
          <h2>Xuất bản</h2>
          <label>Trạng thái
            <select value={entry.status} onChange={event => setEntry({ ...entry, status: event.target.value })}>
              {!validStatus && <option value={entry.status} disabled>{trangThai[entry.status] || "Chưa xác định"}</option>}
              <option value="draft">Bản nháp</option>
              {role !== "author" && <option value="published">Đã xuất bản</option>}
            </select>
          </label>
          {!validStatus && <p className="post-field-note">Chọn trạng thái được phép trước khi lưu bài viết.</p>}
          <button className="admin-primary" type="submit" disabled={busy || !validStatus}>{saveLabel}</button>
        </section>
      </aside>
    </form> : <section className="admin-list catalog-list" aria-label="Danh sách bài viết">
      <div className="catalog-toolbar">
        <div className="catalog-tabs" role="group" aria-label="Lọc bài viết theo trạng thái">
          {[["", "Tất cả"], ...Object.entries(trangThai)].map(([status, label]) =>
            <button key={status} type="button" aria-pressed={filters.status === status} onClick={() => {
              if (filters.status !== status) setFilters({ ...filters, status, page: 1 });
            }}>{label}</button>
          )}
        </div>
        <form className="catalog-actions" onSubmit={event => {
          event.preventDefault();
          const query = search.trim();
          if (filters.search !== query || filters.page !== 1) setFilters({ ...filters, search: query, page: 1 });
        }}>
          <label className="catalog-search">
            <Icon name="search"/>
            <input type="search" aria-label="Tìm bài viết" maxLength={120} placeholder="Tìm theo tiêu đề hoặc đường dẫn" value={search} onChange={event => {
              setSearch(event.target.value);
              if (event.target.value === "" && filters.search) setFilters({ ...filters, search: "", page: 1 });
            }}/>
          </label>
          <button type="submit">Tìm</button>
        </form>
      </div>
      <div className="admin-table-wrap">
        <table className="post-table" role="table">
          <thead role="rowgroup"><tr role="row">
            <th scope="col">Tiêu đề</th>
            <th scope="col" className="post-summary">Tóm tắt</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Cập nhật</th>
            <th scope="col"><span className="visually-hidden">Thao tác</span></th>
          </tr></thead>
          <tbody role="rowgroup">
            {data?.items.map(item => {
              const date = new Date(item.updated_at);
              return <tr key={item.id} role="row">
                <td className="post-title-cell" role="cell">
                  <button className="post-title" type="button" aria-label={`Chỉnh sửa ${item.title}`} disabled={busy} onClick={() => void startEdit(item.id)}>{item.title}</button>
                  <small>/{item.slug}</small>
                </td>
                <td className="post-summary" role="cell"><span>{item.excerpt?.trim() || "—"}</span></td>
                <td className="post-status-cell" role="cell"><span className={`badge catalog-status ${item.status}`}>{trangThai[item.status] || item.status}</span></td>
                <td className="post-date" role="cell">{Number.isNaN(date.valueOf()) ? "—" : <time dateTime={date.toISOString()}>{dinhDangNgay.format(date)}</time>}</td>
                <td className="post-row-actions" role="cell">
                  <button type="button" aria-label={`Xóa bài viết ${item.title}`} disabled={busy} onClick={() => void remove(item)}>Xóa</button>
                </td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
      {!currentList ? <p className="admin-empty" role="status">Đang tải bài viết…</p>
        : currentList.error ? <p className="admin-empty" role="alert">{currentList.error} <button type="button" onClick={() => setFilters({ ...filters })}>Thử lại</button></p>
        : !data?.items.length ? <p className="admin-empty" role="status">{filtered ? <>Không tìm thấy bài viết. <button type="button" onClick={() => {
            setSearch("");
            setFilters(boLocMacDinh);
          }}>Xóa bộ lọc</button></> : "Chưa có bài viết."}</p> : null}
      {data && <footer className="admin-pagination">
        <span>{data.total ? `${(data.page - 1) * data.perPage + 1}–${Math.min(data.page * data.perPage, data.total)} trên ` : ""}{data.total} bài viết</span>
        <div>
          <button disabled={data.page <= 1} onClick={() => setFilters({ ...filters, page: data.page - 1 })}>Trước</button>
          <strong>{data.page} / {pageCount}</strong>
          <button disabled={data.page >= pageCount} onClick={() => setFilters({ ...filters, page: data.page + 1 })}>Sau</button>
        </div>
      </footer>}
    </section>}
  </div>;
}
