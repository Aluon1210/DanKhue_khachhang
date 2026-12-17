"use client";

import { useCallback, useEffect, useState, type SyntheticEvent } from "react";
import { deleteComment, listAdminComments, markCommentViewed, setCommentStatus, type Comment } from "../binh-luan-actions";
import { ADMIN_UNREAD_EVENT } from "./dieu-huong";
import { getAdminUnreadCounts } from "./thong-bao-actions";

export default function QuanLyBinhLuan({ token, canDelete }: { token: string; canDelete: boolean }) {
  const [rows, setRows] = useState<Comment[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [comments, counts] = await Promise.all([listAdminComments(token), getAdminUnreadCounts(token)]);
      setRows(comments);
      setUnreadCount(counts.comments);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không tải được bình luận.");
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void load(); });
    return () => { active = false; };
  }, [load]);

  async function markViewed(id: number) {
    setError("");
    try {
      await markCommentViewed(token, id);
      await load();
      window.dispatchEvent(new Event(ADMIN_UNREAD_EVENT));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật trạng thái đã xem.");
    }
  }

  function onCommentToggle(row: Comment, event: SyntheticEvent<HTMLDetailsElement>) {
    if (event.currentTarget.open && !row.viewed_at) void markViewed(row.id);
  }

  async function status(id: number, value: "approved" | "rejected" | "pending") {
    try {
      await setCommentStatus(token, id, value);
      await load();
      window.dispatchEvent(new Event(ADMIN_UNREAD_EVENT));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không cập nhật được bình luận.");
    }
  }

  async function remove(id: number) {
    if (!confirm("Xóa bình luận này?")) return;
    try {
      await deleteComment(token, id);
      await load();
      window.dispatchEvent(new Event(ADMIN_UNREAD_EVENT));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không xóa được bình luận.");
    }
  }

  return <>
    <header className="admin-top">
      <div><h1>Bình luận sản phẩm</h1><p>Duyệt, ẩn hoặc xóa nhận xét của khách hàng.</p></div>
      <span className="admin-count">{unreadCount} chưa xem · {rows.length} bình luận</span>
    </header>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <section className="admin-list"><div className="admin-table-wrap"><table>
      <thead><tr><th>Khách hàng</th><th>Sản phẩm</th><th>Đánh giá</th><th>Nội dung</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id} data-unread={!row.viewed_at && row.status === "pending" || undefined}>
        <td><strong>{row.name}</strong><small>{row.email || "Không có email"}</small>{!row.viewed_at && row.status === "pending" && <small className="admin-unread-label">Chưa xem</small>}</td>
        <td>{row.product_key}</td>
        <td><span className="comment-stars">{"★".repeat(row.rating)}{"☆".repeat(5 - row.rating)}</span></td>
        <td className="consultation-message">
          <details onToggle={(event) => onCommentToggle(row, event)}>
            <summary>{!row.viewed_at && row.status === "pending" ? "Mở bình luận mới" : "Xem nội dung"}</summary>
            <p>{row.content}</p>
          </details>
        </td>
        <td><span className={`admin-status ${row.status === "approved" ? "status-published" : row.status === "pending" ? "status-pending" : "status-neutral"}`}>{row.status === "approved" ? "Đã duyệt" : row.status === "rejected" ? "Đã ẩn" : "Chờ duyệt"}</span></td>
        <td className="admin-row-actions">
          <button type="button" onClick={() => void status(row.id, "approved")}>Duyệt</button>
          <button type="button" onClick={() => void status(row.id, "rejected")}>Ẩn</button>
          {canDelete && <button className="danger" type="button" onClick={() => void remove(row.id)}>Xóa</button>}
        </td>
      </tr>)}</tbody>
    </table>{loading && <p className="desk-loading" role="status">Đang tải bình luận…</p>}{!loading && !error && !rows.length && <p className="admin-empty">Chưa có bình luận nào.</p>}</div></section>
  </>;
}
