"use client";

import { useEffect, useState, type FormEvent, type SyntheticEvent } from "react";
import { listConsultations, markConsultationViewed, replyConsultation } from "../tu-van-actions";
import { ADMIN_UNREAD_EVENT } from "./dieu-huong";
import { getAdminUnreadCounts } from "./thong-bao-actions";

type Row = Awaited<ReturnType<typeof listConsultations>>[number];

export default function DanhSachTuVan({ token }: { token: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState<Row | null>(null);
  const [subject, setSubject] = useState("Phản hồi yêu cầu tư vấn");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    Promise.all([listConsultations(token), getAdminUnreadCounts(token)])
      .then(([consultations, counts]) => {
        setRows(consultations);
        setUnreadCount(counts.consultations);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Không tải được danh sách."))
      .finally(() => setLoading(false));
  }, [token]);

  async function markViewed(id: number) {
    setError("");
    try {
      await markConsultationViewed(token, id);
      const counts = await getAdminUnreadCounts(token);
      setRows((current) => current.map((row) => row.id === id ? { ...row, viewed_at: row.viewed_at || new Date().toISOString() } : row));
      setUnreadCount(counts.consultations);
      window.dispatchEvent(new Event(ADMIN_UNREAD_EVENT));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật trạng thái đã xem.");
    }
  }

  function onRequestToggle(id: number, row: Row, event: SyntheticEvent<HTMLDetailsElement>) {
    if (event.currentTarget.open && !row.viewed_at) void markViewed(id);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reply) return;
    setSending(true);
    setError("");
    try {
      await replyConsultation(token, reply.id, subject, body || `<p>Kính gửi ${reply.name},</p><p>Cảm ơn anh/chị đã gửi yêu cầu tư vấn đến Đan Khuê.</p><p>Đội ngũ tư vấn sẽ trao đổi thêm với anh/chị về nhu cầu trên.</p><p>Trân trọng,<br/>Đan Khuê</p>`);
      setNotice("Đã gửi email trả lời cho khách hàng.");
      setReply(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không gửi được email.");
    } finally {
      setSending(false);
    }
  }

  return <>
    {reply ? <section className="admin-editor reply-editor">
      <div className="admin-section-head">
        <div><h2>Trả lời yêu cầu tư vấn</h2><p>Người nhận: <strong>{reply.name}</strong> · {reply.email}</p></div>
        <button className="admin-text-button" type="button" onClick={() => setReply(null)}>Trở lại</button>
      </div>
      <form onSubmit={send}>
        <label className="reply-label">Tiêu đề<input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={180} required /></label>
        <label className="reply-label">Nội dung xác nhận</label>
        <div className="reply-toolbar" aria-label="Công cụ định dạng">
          <button type="button" onClick={() => document.execCommand("bold")}>B</button>
          <button type="button" onClick={() => document.execCommand("italic")}><i>I</i></button>
          <button type="button" onClick={() => document.execCommand("insertUnorderedList")}>☷</button>
          <button type="button" onClick={() => document.execCommand("createLink", false, prompt("Nhập liên kết") || "")}>Liên kết</button>
        </div>
        <div className="reply-content" contentEditable suppressContentEditableWarning onInput={(event) => setBody(event.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: body || `<p>Kính gửi ${reply.name},</p><p>Cảm ơn anh/chị đã gửi yêu cầu tư vấn đến Đan Khuê.</p><p>Đội ngũ tư vấn sẽ trao đổi thêm với anh/chị về nhu cầu trên.</p><p>Trân trọng,<br/>Đan Khuê</p>` }} />
        <div className="admin-actions">
          <button className="admin-primary" disabled={sending}>{sending ? "Đang gửi…" : "Xác nhận và gửi Email"}</button>
          <button className="admin-secondary" type="button" onClick={() => setReply(null)}>Hủy</button>
        </div>
      </form>
    </section> : <>
      <header className="admin-top">
        <div><h1>Yêu cầu tư vấn</h1><p>Thông tin khách hàng gửi từ biểu mẫu trên website.</p></div>
        <span className="admin-count">{unreadCount} chưa xem · {rows.length} yêu cầu</span>
      </header>
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      {loading ? <section className="admin-message">Đang tải danh sách…</section> : <section className="admin-list">
        <div className="admin-table-wrap"><table>
          <thead><tr><th>Khách hàng</th><th>Liên hệ</th><th>Địa chỉ</th><th>Nhu cầu</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id} data-unread={!row.viewed_at || undefined}>
            <td><strong>{row.name}</strong><small>Email: {row.email || "Không cung cấp"}</small>{!row.viewed_at && <small className="admin-unread-label">Chưa xem</small>}</td>
            <td><a href={`tel:${row.phone}`}>{row.phone}</a></td>
            <td>{row.address || "Chưa cung cấp"}</td>
            <td className="consultation-message">
              <details onToggle={(event) => onRequestToggle(row.id, row, event)}>
                <summary>{row.viewed_at ? "Xem nội dung" : "Mở yêu cầu mới"}</summary>
                <p>{row.message || "Chưa có nội dung"}</p>
              </details>
            </td>
            <td><span className={`admin-status ${row.email_status === "sent" ? "status-published" : ""}`}>{row.email_status === "sent" ? "Đã gửi email" : row.email_status === "failed" ? "Email lỗi" : "Chưa cấu hình email"}</span></td>
            <td><button className="admin-primary" type="button" onClick={() => { setReply(row); setBody(""); setError(""); if (!row.viewed_at) void markViewed(row.id); }}>{row.email ? "Trả lời" : "Thiếu email"}</button></td>
          </tr>)}</tbody>
        </table></div>
        {!rows.length && <div className="admin-empty">Chưa có yêu cầu tư vấn nào.</div>}
      </section>}
    </>}
  </>;
}
