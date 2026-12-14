"use client";

import { useEffect, useState, type FormEvent } from "react";
import { listApprovedComments, submitComment, type Comment } from "./binh-luan-actions";
import styles from "./binh-luan-san-pham.module.css";

const ratingLabels = ["Rất không hài lòng", "Chưa hài lòng", "Bình thường", "Hài lòng", "Rất hài lòng"];

function Star() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.78 5.63L21 9.54l-4.5 4.39 1.06 6.2L12 17.2l-5.56 2.93 1.06-6.2L3 9.54l6.22-.91L12 3Z"/></svg>;
}

export default function BinhLuanSanPham({ productKey }: { productKey: string }) {
  const [rows, setRows] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listApprovedComments(productKey)
      .then((comments) => { if (active) setRows(comments); })
      .catch(() => { if (active) setLoadError("Chưa tải được bình luận. Vui lòng tải lại trang."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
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

  const previewRating = hoverRating || rating;

  return <section className={`product-comments ${styles.comments}`} aria-labelledby="product-comments-heading">
    <div className={styles.layout}>
      <div className={styles.intro}>
        <span className={styles.eyebrow}>GÓC CHIA SẺ</span>
        <h2 id="product-comments-heading">Bình luận <br/>sản phẩm</h2>
        <p>Trải nghiệm của bạn giúp mọi người lựa chọn sản phẩm phù hợp hơn.</p>
        <div className={styles.summary} aria-live="polite">
          {loading ? <p>Đang tải bình luận…</p> : loadError ? <p role="alert">{loadError}</p> : <>
            <span className={styles.count}>{rows.length}<span>bình luận</span></span>
            <p>{rows.length ? "Cảm ơn bạn đã chia sẻ trải nghiệm cùng Đan Khuê." : "Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nhận!"}</p>
          </>}
        </div>
      </div>
      <form className={styles.form} onSubmit={send} aria-busy={busy}>
        <h3>Viết bình luận của bạn</h3>
        <fieldset className={styles.rating} disabled={busy}>
          <legend>Đánh giá của bạn</legend>
          <div className={styles.ratingRow}>
            <div className={styles.stars} onMouseLeave={() => setHoverRating(0)}>
              {[1, 2, 3, 4, 5].map((value) => <label key={value} className={`${styles.star} ${value <= previewRating ? styles.selected : ""}`} onMouseEnter={() => setHoverRating(value)}>
                <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} aria-label={`${value} sao — ${ratingLabels[value - 1]}`}/>
                <Star/>
              </label>)}
            </div>
            <span className={styles.ratingLabel}>{ratingLabels[previewRating - 1]}</span>
          </div>
        </fieldset>
        <div className={styles.fields}>
          <label className={styles.field}><span>Họ và tên <span className={styles.required} aria-hidden="true">*</span></span><input name="name" autoComplete="name" required maxLength={120} disabled={busy} value={name} onChange={(event) => setName(event.target.value)} placeholder="Nhập họ và tên"/></label>
          <label className={styles.field}><span>Email <small>(không bắt buộc)</small></span><input name="email" type="email" autoComplete="email" maxLength={190} disabled={busy} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ban@email.com"/></label>
        </div>
        <label className={styles.field}>
          <span>Nội dung bình luận <span className={styles.required} aria-hidden="true">*</span></span>
          <textarea name="content" required maxLength={2000} rows={4} disabled={busy} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Bạn cảm nhận thế nào về chất lượng và trải nghiệm sử dụng sản phẩm?"/>
          <span className={styles.characterCount}>{content.length.toLocaleString("vi-VN")} / 2.000 ký tự</span>
        </label>
        <div className={styles.footer}>
          <p>Bình luận sẽ được hiển thị <br/>sau khi được duyệt.</p>
          <button type="submit" className={styles.submit} disabled={busy}>{busy ? "Đang gửi…" : "Gửi bình luận"}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
        </div>
        {notice && <p role="status" className={styles.notice}>{notice}</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </form>
    </div>
    {rows.length > 0 && <div className={styles.list}>
      <h3>Chia sẻ từ khách hàng <span>({rows.length})</span></h3>
      {rows.map((row) => <article key={row.id} className={styles.review}>
        <span className={styles.avatar} aria-hidden="true">{row.name.trim().charAt(0).toLocaleUpperCase("vi-VN")}</span>
        <div className={styles.reviewBody}>
          <div className={styles.reviewHeading}><strong>{row.name}</strong><time dateTime={row.created_at}>{new Date(row.created_at).toLocaleDateString("vi-VN")}</time></div>
          <span className={styles.reviewStars} role="img" aria-label={`${row.rating} trên 5 sao`}>{[1, 2, 3, 4, 5].map((value) => <span key={value} className={value <= row.rating ? styles.selected : undefined}><Star/></span>)}</span>
          <p>{row.content}</p>
        </div>
      </article>)}
    </div>}
  </section>;
}
