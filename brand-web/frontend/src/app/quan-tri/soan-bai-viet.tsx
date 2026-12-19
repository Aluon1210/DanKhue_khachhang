"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import TrinhBayChiTiet from "@/app/(khach-hang)/bai-viet/trinh-bay-chi-tiet";
import ChonAnh from "./chon-anh";
import { demTu, taoDuongDan } from "./phan-tich-seo";
import PhienBanBaiViet from "./phien-ban-bai-viet";
import SeoBaiViet from "./seo-bai-viet";
import Description from "./soan-mo-ta";
import { saveCategory } from "./thao-tac-danh-muc";
import { doiTenAnh, layTenAnh, layTheBaiViet, luuBaiViet, xemTruocBaiViet } from "./thao-tac-bai-viet";

export const trangThai: Record<string, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  in_review: "Chờ duyệt",
  archived: "Đã lưu trữ",
};

const baiVietTrong = {
  id: null as number | null, title: "", slug: "", excerpt: "", content: "", status: "draft", category_id: "",
  seo_title: "", meta_description: "", canonical_url: "", og_image_url: "", noindex: false, published_at: "", tags: [] as string[],
};
type BaiSoan = typeof baiVietTrong;
type DanhMuc = { id: number; name: string };

const khoaLuuTam = (id: number | null) => `dk-bai-viet-tam:${id ?? "moi"}`;
const khoaTuKhoa = (id: number | null) => `dk-bai-viet-tu-khoa:${id ?? "moi"}`;
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });
// Ô ngày giờ luôn theo giờ Việt Nam, không phụ thuộc múi giờ của máy.
const gioVietNam = (iso: string) => iso && new Date(Date.parse(iso) + 7 * 36e5).toISOString().slice(0, 16);
const tuGioVietNam = (value: string) => new Date(`${value}:00+07:00`);
const maAnh = (src: string) => Number(src.match(/^\/api\/anh-mo-ta\/(\d+)$/)?.[1] ?? 0);

export function tuBanGhi(item: Record<string, unknown>, tags: string[]): BaiSoan {
  const text = (key: string) => String(item[key] ?? "");
  return {
    id: Number(item.id), title: text("title"), slug: text("slug"), excerpt: text("excerpt"), content: text("content"),
    status: text("status") || "draft", category_id: text("category_id"), seo_title: text("seo_title"),
    meta_description: text("meta_description"), canonical_url: text("canonical_url"), og_image_url: text("og_image_url"),
    noindex: Boolean(item.noindex), published_at: gioVietNam(text("published_at")), tags,
  };
}

// Trình duyệt có thể chặn localStorage; khi đó chỉ mất phần ghi nhớ, không ảnh hưởng việc lưu bài.
function docNho(key: string) {
  try { return localStorage.getItem(key) ?? ""; } catch { return ""; }
}
function ghiNho(key: string, value: string | null) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch { /* xem ghi chú ở docNho */ }
}
function docLuuTam(id: number | null): { at: number; entry: BaiSoan } | null {
  try {
    const value = JSON.parse(docNho(khoaLuuTam(id)) || "null");
    return value?.entry ? value : null;
  } catch {
    return null;
  }
}

export default function SoanBaiViet({ token, role, initial, categories, onCategory, onClose }: {
  token: string;
  role: string;
  initial: BaiSoan | null;
  categories?: DanhMuc[];
  onCategory: (category: DanhMuc) => void;
  onClose: () => void;
}) {
  const formId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const [entry, setEntry] = useState<BaiSoan>(initial ?? baiVietTrong);
  const [saved, setSaved] = useState(initial ? { status: initial.status, slug: initial.slug, published_at: initial.published_at } : null);
  const [editorKey, setEditorKey] = useState(0);
  const [backup, setBackup] = useState(() => docLuuTam(initial?.id ?? null));
  const [keyword, setKeyword] = useState(() => docNho(khoaTuKhoa(initial?.id ?? null)));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [knownTags, setKnownTags] = useState<string[]>([]);
  const [tag, setTag] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [pickCover, setPickCover] = useState(false);
  const [coverAlt, setCoverAlt] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof xemTruocBaiViet>> & { title: string; intro: string }>();
  // Mốc lấy khi mở bài và khi lưu; đủ để phân biệt đăng ngay với lên lịch.
  const [now, setNow] = useState(() => Date.now());

  const change = useCallback((patch: Partial<BaiSoan>) => {
    setEntry(current => ({ ...current, ...patch }));
    setDirty(true);
    setNotice("");
  }, []);
  const changeContent = useCallback((content: string) => change({ content }), [change]);

  useEffect(() => { heading.current?.focus(); }, []);

  useEffect(() => {
    let active = true;
    layTheBaiViet(token, null).then(({ all }) => { if (active) setKnownTags(all); }).catch(() => {});
    return () => { active = false; };
  }, [token]);

  const coverId = maAnh(entry.og_image_url);
  useEffect(() => {
    if (!coverId) return;
    let active = true;
    layTenAnh(token, coverId).then(name => { if (active) setCoverAlt(name); }).catch(() => {});
    return () => { active = false; };
  }, [token, coverId]);

  // Giữ một bản tạm trên trình duyệt để không mất bài khi đóng nhầm tab hoặc hết phiên.
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => ghiNho(khoaLuuTam(entry.id), JSON.stringify({ at: Date.now(), entry })), 800);
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => { clearTimeout(timer); window.removeEventListener("beforeunload", warn); };
  }, [dirty, entry]);

  useEffect(() => { if (preview) previewDialog.current?.showModal(); }, [preview]);

  function changeKeyword(value: string) {
    setKeyword(value);
    ghiNho(khoaTuKhoa(entry.id), value);
  }

  // Đường dẫn chỉ tự đổi theo tiêu đề khi bài chưa từng công khai.
  function changeTitle(title: string) {
    const follow = saved?.status !== "published" && entry.slug === taoDuongDan(entry.title);
    change({ title, slug: follow ? taoDuongDan(title) : entry.slug });
  }

  function addTags(value: string) {
    const tags = [...entry.tags];
    for (const name of value.split(",").map(part => part.trim().slice(0, 80)).filter(Boolean)) {
      if (!tags.some(item => taoDuongDan(item) === taoDuongDan(name))) tags.push(name);
    }
    setTag("");
    if (tags.length !== entry.tags.length) change({ tags: tags.slice(0, 20) });
  }

  async function addCategory() {
    const name = newCategory.trim();
    if (!name || busy) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("name", name);
      const result = await saveCategory(token, null, form, true);
      if (result.category) {
        onCategory({ id: result.category.id, name });
        change({ category_id: String(result.category.id) });
        setNewCategory("");
      } else setError(result.error);
    } catch {
      setError("Không thêm được danh mục. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const { id, tags, noindex, published_at, ...fields } = entry;
    setBusy(true);
    setError("");
    setNotice("");
    // Bỏ cờ trước khi gửi: gõ thêm trong lúc chờ sẽ bật lại cờ chưa lưu.
    setDirty(false);
    try {
      const result = await luuBaiViet(token, id, {
        ...fields, noindex: noindex ? "1" : "0", published_at: published_at ? tuGioVietNam(published_at).toISOString() : "",
      }, tags);
      if (result.error !== undefined) {
        setError(result.error);
        setDirty(true);
        return;
      }
      ghiNho(khoaLuuTam(id), null);
      if (id === null) {
        ghiNho(khoaTuKhoa(null), null);
        ghiNho(khoaTuKhoa(result.id), keyword);
      }
      const publishedAt = gioVietNam(result.publishedAt ?? "");
      setEntry(current => ({ ...current, id: result.id, published_at: publishedAt }));
      setSaved({ status: fields.status, slug: fields.slug, published_at: publishedAt });
      setNow(Date.now());
      setBackup(null);
      setNotice(fields.status !== "published" ? `Đã lưu bài viết (${trangThai[fields.status].toLowerCase()}).`
        : result.publishedAt && Date.parse(result.publishedAt) > Date.now() ? `Đã lên lịch đăng lúc ${dinhDangNgay.format(new Date(result.publishedAt))}.`
          : "Đã xuất bản bài viết.");
    } catch {
      setDirty(true);
      setError("Không kết nối được máy chủ. Nội dung vẫn được giữ trên trang này.");
    } finally {
      setBusy(false);
    }
  }

  async function openPreview({ title, excerpt, content }: { title: string; excerpt: string; content: string } = entry) {
    setBusy(true);
    setError("");
    try {
      setPreview({ ...await xemTruocBaiViet(token, content), title, intro: excerpt });
    } catch {
      setError("Không mở được bản xem trước. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  const allowed = role === "author" ? ["draft", "in_review"] : ["draft", "in_review", "published", "archived"];
  const validStatus = allowed.includes(entry.status);
  const isFuture = (value: string) => !!value && tuGioVietNam(value).valueOf() > now;
  const liveHref = saved?.status === "published" && !isFuture(saved.published_at) ? `/bai-viet/${encodeURIComponent(saved.slug)}` : "";
  const saveLabel = busy ? "Đang xử lý…"
    : entry.status === "published" ? isFuture(entry.published_at) ? "Lên lịch đăng" : liveHref ? "Cập nhật" : "Xuất bản"
      : entry.status === "in_review" ? "Gửi duyệt" : entry.status === "archived" ? "Lưu trữ" : "Lưu nháp";
  const words = demTu(entry.content);
  const liveLink = liveHref && <a href={liveHref} target="_blank" rel="noopener">Xem bài trên website</a>;

  return <>
    <header className="admin-top">
      <h1 ref={heading} tabIndex={-1}>{entry.id === null ? "Viết bài mới" : "Chỉnh sửa bài viết"}</h1>
      <div className="post-edit-actions">
        <button type="button" disabled={busy} onClick={() => {
          if (!dirty || window.confirm("Bài có thay đổi chưa lưu. Rời trang soạn thảo?")) onClose();
        }}>Danh sách bài viết</button>
        <button type="button" onClick={() => void openPreview()} disabled={busy}>Xem trước</button>
        <button className="admin-primary" type="submit" form={formId} disabled={busy || !validStatus}>{saveLabel}</button>
      </div>
    </header>

    {notice && <p className="admin-notice" role="status">{notice} {liveLink}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    {backup && !dirty && <p className="admin-notice post-backup" role="status">
      Có bản soạn chưa lưu lúc {dinhDangNgay.format(backup.at)}.
      <button type="button" onClick={() => {
        setEntry({ ...baiVietTrong, ...backup.entry, id: entry.id });
        setEditorKey(key => key + 1);
        setDirty(true);
        setBackup(null);
      }}>Khôi phục</button>
      <button type="button" onClick={() => { ghiNho(khoaLuuTam(entry.id), null); setBackup(null); }}>Bỏ bản này</button>
    </p>}

    <form className="sp-layout" id={formId} onSubmit={save} onKeyDown={event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        event.currentTarget.requestSubmit();
      }
    }}>
      <div className="sp-stack">
        <section className="sp-box">
          <label>Tiêu đề<input className="sp-title" required maxLength={220} value={entry.title} onChange={event => changeTitle(event.target.value)}/></label>
          <label>Đường dẫn (slug)<input required maxLength={240} pattern={"[\\p{L}\\p{N}_\\-]+"} title="Chỉ dùng chữ, số, dấu gạch ngang và gạch dưới" value={entry.slug} onChange={event => change({ slug: event.target.value })}/></label>
        </section>
        <div>
          <Description key={editorKey} name="content" value={entry.content} label="Nội dung bài viết" token={token} article onChange={changeContent}/>
          <p className="post-word-count">{words.toLocaleString("vi-VN")} từ · đọc khoảng {Math.max(1, Math.round(words / 220))} phút</p>
        </div>
        <section className="sp-box">
          <label>Tóm tắt <small>{entry.excerpt.length}/320</small><textarea rows={3} maxLength={320} value={entry.excerpt} onChange={event => change({ excerpt: event.target.value })}/></label>
        </section>
        <SeoBaiViet entry={entry} keyword={keyword} onKeyword={changeKeyword} onChange={change}/>
      </div>

      <aside className="sp-stack">
        <section className="sp-box">
          <h2>Xuất bản</h2>
          <label>Trạng thái
            <select value={entry.status} onChange={event => change({ status: event.target.value })}>
              {!validStatus && <option value={entry.status} disabled>{trangThai[entry.status] || "Chưa xác định"}</option>}
              {allowed.map(status => <option key={status} value={status}>{trangThai[status]}</option>)}
            </select>
          </label>
          {!validStatus && <p className="post-field-note">Chọn trạng thái được phép trước khi lưu bài viết.</p>}
          {validStatus && entry.status === "published" && <>
            <label>Thời gian đăng (giờ Việt Nam)<input type="datetime-local" value={entry.published_at} onChange={event => change({ published_at: event.target.value })}/></label>
            <p className="post-field-note">{liveHref ? "Đổi sang giờ sau hiện tại sẽ ẩn bài tới lúc đó." : "Để trống để đăng ngay. Chọn giờ sau hiện tại để lên lịch."}</p>
          </>}
          <button className="admin-primary" type="submit" disabled={busy || !validStatus}>{saveLabel}</button>
          {liveLink && <p className="post-live">{liveLink}</p>}
        </section>

        <section className="sp-box post-cover">
          <h2>Ảnh đại diện</h2>
          {entry.og_image_url
            // eslint-disable-next-line @next/next/no-img-element -- ảnh xem nhanh từ thư viện hoặc URL bất kỳ
            ? <img src={entry.og_image_url} alt={coverAlt || "Ảnh đại diện đang chọn"}/>
            : <p className="post-field-note">Dùng ở đầu bài, danh sách bài viết và khi chia sẻ liên kết. Nên dùng ảnh 1200 × 630.</p>}
          {!!coverId && <label>Văn bản thay thế<input value={coverAlt} maxLength={180} onChange={event => setCoverAlt(event.target.value)} onBlur={async () => {
            const result = await doiTenAnh(token, coverId, coverAlt).catch(() => ({ error: "Chưa lưu được văn bản thay thế." }));
            if (result.error) setError(result.error);
          }}/></label>}
          <div className="post-edit-actions">
            <button type="button" aria-expanded={pickCover} onClick={() => setPickCover(!pickCover)}>{pickCover ? "Đóng thư viện" : entry.og_image_url ? "Đổi ảnh" : "Chọn ảnh"}</button>
            {entry.og_image_url && <button type="button" onClick={() => change({ og_image_url: "" })}>Gỡ ảnh</button>}
          </div>
          {pickCover && <ChonAnh token={token} value={entry.og_image_url} onPick={src => change({ og_image_url: src })}/>}
        </section>

        <section className="sp-box">
          <h2>Danh mục</h2>
          <label>Danh mục bài viết
            <select disabled={busy || !categories} value={entry.category_id} onChange={event => change({ category_id: event.target.value })}>
              <option value="">Chưa phân loại</option>
              {entry.category_id && !categories?.some(category => String(category.id) === entry.category_id) && <option value={entry.category_id}>Danh mục hiện tại</option>}
              {categories?.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          {role !== "author" && <details>
            <summary>Thêm danh mục mới</summary>
            <label>Tên danh mục<input value={newCategory} maxLength={160} onChange={event => setNewCategory(event.target.value)} onKeyDown={event => {
              if (event.key === "Enter") { event.preventDefault(); void addCategory(); }
            }}/></label>
            <button type="button" disabled={busy || !newCategory.trim()} onClick={() => void addCategory()}>Thêm danh mục</button>
          </details>}
        </section>

        <section className="sp-box">
          <h2>Thẻ</h2>
          {entry.tags.length > 0 && <ul className="post-tags">{entry.tags.map(name => <li key={name}>{name}
            <button type="button" aria-label={`Gỡ thẻ ${name}`} onClick={() => change({ tags: entry.tags.filter(item => item !== name) })}>×</button>
          </li>)}</ul>}
          <label>Thêm thẻ<input value={tag} list={`${formId}-tags`} maxLength={400} placeholder="Nhập rồi nhấn Enter" onChange={event => setTag(event.target.value)} onBlur={() => addTags(tag)} onKeyDown={event => {
            if (event.key === "Enter" || event.key === ",") { event.preventDefault(); addTags(tag); }
          }}/></label>
          <datalist id={`${formId}-tags`}>{knownTags.map(name => <option key={name} value={name}/>)}</datalist>
        </section>

        {entry.id !== null && <PhienBanBaiViet token={token} postId={entry.id} savedAt={now} onPreview={revision => void openPreview(revision)} onRestore={revision => {
          if (dirty && !window.confirm("Thay nội dung đang soạn bằng phiên bản này?")) return;
          change(revision);
          setEditorKey(key => key + 1);
          setNotice("Đã nạp phiên bản cũ. Bấm lưu để áp dụng.");
        }}/>}
      </aside>
    </form>

    {preview && <dialog ref={previewDialog} className="post-preview" aria-label="Xem trước bài viết" onClose={() => setPreview(undefined)}>
      <div className="post-preview-bar"><strong>Xem trước bài viết</strong><button type="button" onClick={() => previewDialog.current?.close()}>Đóng xem trước</button></div>
      <div className="dk-site" onClickCapture={event => {
        // Liên kết trong bản xem trước không được đưa người viết rời trang soạn thảo.
        const link = (event.target as HTMLElement).closest("a");
        if (link && !link.getAttribute("href")?.startsWith("#")) { event.preventDefault(); event.stopPropagation(); }
      }}>
        <TrinhBayChiTiet title={preview.title || "Chưa có tiêu đề"} intro={preview.intro} tags={entry.tags} mucLuc={preview.mucLuc}
          cover={entry.og_image_url ? { src: entry.og_image_url, alt: coverAlt } : undefined}>
          <div className="bv-prose" dangerouslySetInnerHTML={{ __html: preview.content }}/>
        </TrinhBayChiTiet>
      </div>
    </dialog>}
  </>;
}
