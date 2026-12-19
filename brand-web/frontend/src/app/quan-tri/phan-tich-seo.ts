export type MucKiemTra = { ok: boolean; text: string };
export type DuLieuSeo = { keyword: string; title: string; description: string; slug: string; content: string; cover: string };

const chuThuong = (value: string) => value.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim();
const boThe = (html: string) => html.replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

export function taoDuongDan(title: string) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replaceAll("đ", "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function demTu(html: string) {
  return boThe(html).split(/\s+/).filter(tu => /[\p{L}\p{N}]/u.test(tu)).length;
}

// Danh sách kiểm tra SEO cơ bản của bài viết; chỉ là gợi ý, không chặn việc lưu.
export function phanTichSeo({ keyword, title, description, slug, content, cover }: DuLieuSeo): MucKiemTra[] {
  const tu = chuThuong(keyword);
  const words = demTu(content);
  const images = content.match(/<img\b[^>]*>/gi) ?? [];
  const links = [...content.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(match => match[1]);
  const doan = chuThuong(boThe(content.match(/<p\b[^>]*>(?=[\s\S]*?\S)[\s\S]*?<\/p>/i)?.[0] ?? ""));
  const tieuDePhu = [...content.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)].map(match => chuThuong(boThe(match[1])));
  const checks: MucKiemTra[] = [
    { ok: title.length >= 30 && title.length <= 60, text: `Tiêu đề SEO dài 30–60 ký tự (hiện ${title.length})` },
    { ok: description.length >= 120 && description.length <= 160, text: `Mô tả SEO dài 120–160 ký tự (hiện ${description.length})` },
    { ok: words >= 600, text: `Nội dung từ 600 từ trở lên (hiện ${words})` },
    { ok: tieuDePhu.length >= 2, text: "Có ít nhất hai tiêu đề phụ (Tiêu đề 2, 3)" },
    { ok: !!cover, text: "Có ảnh đại diện" },
    { ok: images.length > 0 && images.every(image => /\balt="[^"]*\S[^"]*"/i.test(image)), text: "Có ảnh trong bài và mọi ảnh đều có văn bản thay thế" },
    { ok: links.some(href => href.startsWith("/")), text: "Có liên kết tới trang khác trên website" },
    { ok: links.some(href => /^https?:/i.test(href)), text: "Có liên kết tới nguồn tham khảo bên ngoài" },
  ];
  if (!tu) return [{ ok: false, text: "Nhập từ khóa chính để kiểm tra cách dùng từ khóa" }, ...checks];
  const soLan = chuThuong(boThe(content)).split(tu).length - 1;
  const matDo = words ? soLan * tu.split(" ").length / words * 100 : 0;
  return [
    { ok: chuThuong(title).includes(tu), text: "Từ khóa có trong tiêu đề SEO" },
    { ok: chuThuong(description).includes(tu), text: "Từ khóa có trong mô tả SEO" },
    { ok: slug.includes(taoDuongDan(keyword)), text: "Từ khóa có trong đường dẫn" },
    { ok: doan.includes(tu), text: "Từ khóa có trong đoạn mở đầu" },
    { ok: tieuDePhu.some(heading => heading.includes(tu)), text: "Từ khóa có trong một tiêu đề phụ" },
    { ok: soLan >= 2 && matDo <= 5, text: `Từ khóa lặp lại vừa phải (${soLan} lần)` },
    ...checks,
  ];
}
