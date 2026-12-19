"use client";

import { phanTichSeo } from "./phan-tich-seo";

type TruongSeo = {
  title: string; slug: string; excerpt: string; content: string; seo_title: string;
  meta_description: string; canonical_url: string; og_image_url: string; noindex: boolean;
};

export default function SeoBaiViet({ entry, keyword, onKeyword, onChange }: {
  entry: TruongSeo;
  keyword: string;
  onKeyword: (value: string) => void;
  onChange: (patch: Partial<TruongSeo>) => void;
}) {
  const title = entry.seo_title.trim() || (entry.title.trim() && `${entry.title.trim()} | Đan Khuê`);
  const description = entry.meta_description.trim() || entry.excerpt.trim();
  const checks = phanTichSeo({ keyword, title, description, slug: entry.slug, content: entry.content, cover: entry.og_image_url });
  const passed = checks.filter(check => check.ok).length;

  return <section className="sp-box post-seo">
    <h2>Tối ưu tìm kiếm (SEO)</h2>
    <div className="post-seo-preview" role="group" aria-label="Xem trước trên kết quả tìm kiếm">
      <span>Đan Khuê › bai-viet › {entry.slug || "duong-dan"}</span>
      <strong>{title || "Tiêu đề bài viết"}</strong>
      <p>{description || "Mô tả SEO hoặc tóm tắt sẽ hiện ở đây."}</p>
    </div>
    <label>Từ khóa chính
      <input value={keyword} maxLength={80} placeholder="Ví dụ: giày bảo hộ lao động" onChange={event => onKeyword(event.target.value)}/>
    </label>
    <p className="post-field-note">Chỉ dùng để kiểm tra bài khi viết, được nhớ trên trình duyệt này.</p>
    <label>Tiêu đề SEO <small>{entry.seo_title.length}/70</small>
      <input value={entry.seo_title} maxLength={70} placeholder={title} onChange={event => onChange({ seo_title: event.target.value })}/>
    </label>
    <label>Mô tả SEO <small>{entry.meta_description.length}/160</small>
      <textarea rows={3} value={entry.meta_description} maxLength={160} placeholder="Để trống sẽ dùng phần tóm tắt" onChange={event => onChange({ meta_description: event.target.value })}/>
    </label>
    <details>
      <summary>Tùy chọn nâng cao</summary>
      <label>URL chuẩn (canonical)
        <input type="url" value={entry.canonical_url} maxLength={500} placeholder="Để trống nếu bài chỉ đăng ở website này" onChange={event => onChange({ canonical_url: event.target.value })}/>
      </label>
      <label><input type="checkbox" checked={entry.noindex} onChange={event => onChange({ noindex: event.target.checked })}/> Ẩn bài khỏi công cụ tìm kiếm (noindex)</label>
    </details>
    <h3>Kiểm tra SEO: đạt {passed}/{checks.length}</h3>
    <ul className="post-seo-checks">
      {checks.map(check => <li key={check.text} data-ok={check.ok}><span>{check.ok ? "Đạt" : "Nên sửa"}</span> {check.text}</li>)}
    </ul>
  </section>;
}
