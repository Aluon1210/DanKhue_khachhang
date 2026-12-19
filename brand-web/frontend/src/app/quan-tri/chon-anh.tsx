"use client";

import { useEffect, useState } from "react";
import { getMedia, uploadMedia } from "./thu-vien-mo-ta";

type Anh = { id: number; title: string };
export const duongDanAnhThuVien = (id: number) => `/api/anh-mo-ta/${id}`;

export async function taiAnhLen(token: string, file: File) {
  if (file.size > 4 * 1024 * 1024) throw new Error("Ảnh vượt quá 4 MB.");
  const form = new FormData();
  form.set("file", file);
  try {
    return await uploadMedia(token, form);
  } catch {
    throw new Error("Không tải lên được ảnh. Hãy dùng ảnh JPG, PNG hoặc WebP rồi thử lại.");
  }
}

// Thư viện ảnh dùng chung cho nội dung và ảnh đại diện.
export default function ChonAnh({ token, value, onPick }: {
  token: string;
  value: string;
  onPick: (src: string, title: string) => void;
}) {
  const [media, setMedia] = useState<Anh[]>([]);
  const [offset, setOffset] = useState(0);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMedia(token, offset).then(rows => {
      if (!active) return;
      setMedia(previous => [...previous, ...rows.filter(row => !previous.some(item => item.id === row.id))]);
      setMore(rows.length === 24);
    }).catch(() => {
      if (active) setError("Không tải được thư viện ảnh. Hãy đóng rồi mở lại.");
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => { active = false; };
  }, [token, offset]);

  return <>
    <label>Tải ảnh JPG, PNG hoặc WebP (tối đa 4 MB)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async event => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      setBusy(true);
      setError("");
      try {
        const image = await taiAnhLen(token, file);
        setMedia(items => [image, ...items]);
        onPick(duongDanAnhThuVien(image.id), image.title);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Không tải lên được ảnh.");
      } finally {
        setBusy(false);
      }
    }}/></label>
    <small>Ảnh thư viện có đường dẫn công khai ngay khi tải lên.</small>
    <div className="wp-library">{media.map(image => {
      const src = duongDanAnhThuVien(image.id);
      return <button key={image.id} type="button" title={image.title} aria-pressed={value === src} onClick={() => onPick(src, image.title)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh nhỏ lấy trực tiếp từ API thư viện */}
        <img src={src} alt={image.title} loading="lazy"/>
      </button>;
    })}</div>
    {more && <button type="button" disabled={busy} onClick={() => { setBusy(true); setError(""); setOffset(media.length); }}>Xem thêm ảnh</button>}
    {error && <p role="alert">{error}</p>}
  </>;
}
