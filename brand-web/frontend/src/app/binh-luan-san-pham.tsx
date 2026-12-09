"use client";

import { useEffect, useState, type FormEvent } from "react";
import { listApprovedComments, submitComment, type Comment } from "./binh-luan-actions";

export default function BinhLuanSanPham({ productKey }: { productKey: string }) {
  const [rows, setRows] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listApprovedComments(productKey).then(setRows).catch(() => setError("Không tải được bình luận."));
  }, [productKey]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await submitComment({ productKey, name, email, rating, content });
      if (result.error) {
        setError(result.error);
        return;
      }
      setNotice("Bình luận đã được gửi và đang chờ duyệt.");
      setName("");
      setEmail("");
      setContent("");
    } catch {
      setError("Không gửi được bình luận. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="product-comments" aria-labelledby="product-comments-heading">
    <div className="comments-heading">
      <h2 id="product-comments-heading">Bình luận sản phẩm</h2>
      <span>{rows.length} bình luận</span>
    </div>
    <div className="comments-list">
      {rows.map((row) => <article key={row.id}>
        <div><strong>{row.name}</strong><span className="comment-stars" aria-label={`${row.rating} trên 5 sao`}>{"★".repeat(row.rating)}{"☆".repeat(5 - row.rating)}</span></div>
        <p>{row.content}</p>
        <small>{new Date(row.created_at).toLocaleDateString("vi-VN")}</small>
      </article>)}
    </div>
    <form className="comment-form" onSubmit={send}>
      <div className="comment-fields">
        <label>Họ và tên<input required maxLength={120} value={name} onChange={(event) => setName(event.target.value)}/></label>
        <label><span>Email <small>(không bắt buộc)</small></span><input type="email" maxLength={190} value={email} onChange={(event) => setEmail(event.target.value)}/></label>
      </div>
      <fieldset className="rating-picker">
        <legend>Đánh giá</legend>
        {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" aria-label={`${value} sao`} aria-pressed={rating === value} onClick={() => setRating(value)}>{value <= rating ? "★" : "☆"}</button>)}
      </fieldset>
      <label>Nội dung<textarea required maxLength={2000} rows={3} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Chia sẻ nhận xét của bạn"/></label>
      <button className="button button-orange" disabled={busy}>{busy ? "Đang gửi…" : "Gửi bình luận"}</button>
      {notice && <p role="status" className="comment-notice">{notice}</p>}
      {error && <p role="alert" className="comment-error">{error}</p>}
    </form>
  </section>;
}
