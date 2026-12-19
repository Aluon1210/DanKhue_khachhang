"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteAdminContent, getAdminContent, listAdminContent } from "@/app/actions";
import { Icon } from "./bieu-tuong";
import SoanBaiViet, { trangThai, tuBanGhi } from "./soan-bai-viet";
import { layTheBaiViet } from "./thao-tac-bai-viet";
import PostStatusFilter from "./loc-trang-thai-bai-viet";
import "./bai-viet.css";

type BaiViet = Awaited<ReturnType<typeof listAdminContent>>["data"]["items"][number];
type BoLoc = { search: string; status: string; page: number };
type DanhSach = { filters: BoLoc; data?: Awaited<ReturnType<typeof listAdminContent>>["data"]; error?: string };

const danhSachHref = "/quan-tri?muc=bai-viet";
const boLocMacDinh: BoLoc = { search: "", status: "", page: 1 };
const tuyChonTrangThai = [["", "Tất cả"], ...Object.entries(trangThai)];
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

// Tạo đường dẫn từ tiêu đề khi người dùng chưa đặt đường dẫn riêng.
export default function QuanLyBaiViet({ token, role, loading, initialCreate = false }: {
  token: string;
  role: string;
  loading: boolean;
  initialCreate?: boolean;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<BoLoc>(boLocMacDinh);
  const [search, setSearch] = useState("");
  const [list, setList] = useState<DanhSach>();
  const [categories, setCategories] = useState<Awaited<ReturnType<typeof listAdminContent>>["categories"]>();
  const [entry, setEntry] = useState<"new" | ReturnType<typeof tuBanGhi> | null>(initialCreate ? "new" : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const access = !!token && ["admin", "editor", "author"].includes(role);
  const [now] = useState(() => Date.now());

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

  function startCreate() {
    setEntry("new");
    setError("");
    setNotice("");
  }

  async function startEdit(id: number) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const [item, tags] = await Promise.all([getAdminContent(token, "posts", id), layTheBaiViet(token, id)]);
      setEntry(tuBanGhi(item, tags.selected));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không mở được bài viết.");
    } finally {
      setBusy(false);
    }
  }

  function closeEditor() {
    if (initialCreate) router.push(danhSachHref);
    else {
      setEntry(null);
      setFilters(current => ({ ...current }));
    }
    setError("");
    setNotice("");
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

  return <div className="sp-admin post-admin">
    {!entry && <header className="admin-top">
      <h1>Bài viết</h1>
      <button className="admin-primary" type="button" onClick={startCreate} disabled={busy}><Icon name="plus"/> Viết bài mới</button>
    </header>}

    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}

    {entry ? <SoanBaiViet key={entry === "new" ? "new" : entry.id} token={token} role={role} initial={entry === "new" ? null : entry}
      categories={categories} onCategory={category => setCategories(current => [...(current ?? []), category])} onClose={closeEditor}/> : <section className="admin-list catalog-list" aria-label="Danh sách bài viết">
      <div className="catalog-toolbar">
        <PostStatusFilter options={tuyChonTrangThai} value={filters.status} onChange={status => {
          if (filters.status !== status) setFilters({ ...filters, status, page: 1 });
        }}/>
        <form className="catalog-actions" role="search" aria-label="Tìm bài viết" onSubmit={event => {
          event.preventDefault();
          const query = search.trim();
          if (filters.search !== query || filters.page !== 1) setFilters({ ...filters, search: query, page: 1 });
        }}>
          <label className="catalog-search">
            <Icon name="search"/>
            <input type="search" aria-label="Tiêu đề hoặc đường dẫn bài viết" maxLength={120} placeholder="Tiêu đề hoặc đường dẫn" value={search} onChange={event => {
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
            <th scope="col">Ngày đăng</th>
            <th scope="col">Lượt xem</th>
            <th scope="col"><span className="visually-hidden">Thao tác</span></th>
          </tr></thead>
          <tbody role="rowgroup">
            {data?.items.map(item => {
              const date = item.published_at ? new Date(item.published_at) : null;
              const scheduled = item.status === "published" && !!date && date.valueOf() > now;
              return <tr key={item.id} role="row">
                <td className="post-title-cell" role="cell">
                  <button className="post-title" type="button" aria-label={`Chỉnh sửa ${item.title}`} disabled={busy} onClick={() => void startEdit(item.id)}>{item.title}</button>
                  <small>/{item.slug}</small>
                </td>
                <td className="post-summary" role="cell"><span>{item.excerpt?.trim() || "—"}</span></td>
                <td className="post-status-cell" role="cell"><span className={`badge catalog-status ${scheduled ? "in_review" : item.status}`}>{scheduled ? "Đã lên lịch" : trangThai[item.status] || item.status}</span></td>
                <td className="post-date" role="cell">{!date || Number.isNaN(date.valueOf()) ? "—" : <time dateTime={date.toISOString()}>{dinhDangNgay.format(date)}</time>}</td>
                <td className="post-date" role="cell">{Number(item.view_count ?? 0).toLocaleString("vi-VN")}</td>
                <td className="post-row-actions" role="cell">
                  {item.status === "published" && !scheduled && <a href={`/bai-viet/${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener" aria-label={`Xem ${item.title} trên website`}>Xem</a>}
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
