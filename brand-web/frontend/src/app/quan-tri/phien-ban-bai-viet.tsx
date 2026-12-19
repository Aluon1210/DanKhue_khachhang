"use client";

import { useEffect, useState } from "react";
import { layPhienBan, layPhienBans } from "./thao-tac-bai-viet";

type MucPhienBan = Awaited<ReturnType<typeof layPhienBans>>[number];
export type PhienBan = NonNullable<Awaited<ReturnType<typeof layPhienBan>>>;
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

// savedAt đổi sau mỗi lần lưu để tải lại danh sách.
export default function PhienBanBaiViet({ token, postId, savedAt, onPreview, onRestore }: {
  token: string;
  postId: number;
  savedAt: number;
  onPreview: (revision: PhienBan) => void;
  onRestore: (revision: PhienBan) => void;
}) {
  const [items, setItems] = useState<MucPhienBan[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    layPhienBans(token, postId).then(rows => { if (active) { setItems(rows); setError(""); } })
      .catch(() => { if (active) setError("Không tải được lịch sử phiên bản."); });
    return () => { active = false; };
  }, [token, postId, savedAt]);

  async function open(id: number, apply: (revision: PhienBan) => void) {
    setBusy(true);
    setError("");
    try {
      const revision = await layPhienBan(token, postId, id);
      if (revision) apply(revision);
      else setError("Phiên bản này không còn.");
    } catch {
      setError("Không mở được phiên bản. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="sp-box">
    <h2>Lịch sử phiên bản</h2>
    {error && <p role="alert">{error}</p>}
    {!items ? !error && <p className="post-field-note">Đang tải…</p>
      : !items.length ? <p className="post-field-note">Phiên bản đầu tiên được ghi ở lần lưu kế tiếp.</p>
        : <ul className="post-revisions">{items.map((item, index) => <li key={item.id}>
          <span><time dateTime={item.createdAt}>{dinhDangNgay.format(new Date(item.createdAt))}</time>{index === 0 && " (mới nhất)"}<small>{item.author}</small></span>
          <button type="button" disabled={busy} onClick={() => void open(item.id, onPreview)}>Xem</button>
          <button type="button" disabled={busy} onClick={() => void open(item.id, onRestore)}>Khôi phục</button>
        </li>)}</ul>}
    <p className="post-field-note">Giữ 30 lần lưu gần nhất. Khôi phục chỉ áp dụng sau khi bạn bấm lưu.</p>
  </section>;
}
