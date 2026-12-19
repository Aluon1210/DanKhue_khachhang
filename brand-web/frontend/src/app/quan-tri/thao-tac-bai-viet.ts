"use server";

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { categorySlug } from "@/models/cay-danh-muc";
import { LoiNoiDung, normalize } from "@/models/chuan-hoa-noi-dung";
import { cleanArticleContent } from "@/models/lam-sach-mo-ta";
import { getAccount } from "../actions";

type KetQuaLuu = { id: number; publishedAt: string | null; error?: never } | { error: string };

async function nguoiViet(token: string) {
  const user = await getAccount(token);
  return user && ["author", "editor", "admin"].includes(user.role) ? user : null;
}

export async function layTheBaiViet(token: string, postId: number | null) {
  if (!await nguoiViet(token)) throw new Error("Bạn cần quyền biên tập bài viết.");
  const [[all], [selected]] = await Promise.all([
    db.query<RowDataPacket[]>("SELECT name FROM tags ORDER BY name LIMIT 500"),
    db.execute<RowDataPacket[]>("SELECT t.name FROM tags t JOIN post_tags pt ON pt.tag_id=t.id WHERE pt.post_id=? ORDER BY t.name", [postId]),
  ]);
  return { all: all.map(row => String(row.name)), selected: selected.map(row => String(row.name)) };
}

// Trả lỗi dưới dạng dữ liệu: bản build production ẩn nội dung của lỗi được ném ra.
export async function luuBaiViet(token: string, id: number | null, data: Record<string, string>, tags: string[]): Promise<KetQuaLuu> {
  const user = await nguoiViet(token);
  if (!user) return { error: "Phiên đăng nhập đã hết hạn. Đăng nhập lại ở tab khác rồi bấm lưu." };
  if (id !== null && (!Number.isSafeInteger(id) || id <= 0)) return { error: "Mã bài viết không hợp lệ." };
  if (!Array.isArray(tags) || tags.length > 20 || tags.some(tag => typeof tag !== "string" || tag.length > 80)) {
    return { error: "Tối đa 20 thẻ, mỗi thẻ không quá 80 ký tự." };
  }
  const tagRows = [...new Map(tags.map(tag => [categorySlug(tag), tag.trim()])).entries()].filter(([slug]) => slug);

  const conn = await db.getConnection();
  try {
    const values = normalize("posts", data);
    if (user.role === "author" && !["draft", "in_review"].includes(String(values.status))) {
      return { error: "Chỉ biên tập viên hoặc quản trị viên được xuất bản." };
    }
    const requested = user.role !== "author" && data.published_at ? new Date(data.published_at) : null;
    if (requested && Number.isNaN(requested.valueOf())) return { error: "Thời gian đăng không hợp lệ." };

    // Không chọn giờ: giữ ngày đăng cũ, còn giờ hẹn chưa tới thì đổi thành đăng ngay.
    await conn.beginTransaction();
    let postId = id;
    const next = [String(values.title), values.excerpt || null, String(values.content)];
    let changed = true;
    if (postId === null) {
      const [result] = await conn.query<ResultSetHeader>(
        "INSERT INTO posts SET ?, published_at=IF(?='published',COALESCE(?,NOW()),NULL)",
        [{ ...values, author_id: user.id }, values.status, requested],
      );
      postId = result.insertId;
    } else {
      const [rows] = await conn.execute<RowDataPacket[]>("SELECT author_id,title,excerpt,content,updated_at FROM posts WHERE id=? FOR UPDATE", [postId]);
      if (!rows.length || (user.role === "author" && Number(rows[0].author_id) !== user.id)) throw new LoiNoiDung("Không tìm thấy bài viết.");
      const old = [rows[0].title, rows[0].excerpt || null, rows[0].content];
      changed = old.some((value, index) => value !== next[index]);
      // Bài có từ trước khi có lịch sử: giữ lại nội dung cũ làm phiên bản đầu.
      if (changed) await conn.query(
        "INSERT INTO post_revisions (post_id,user_id,title,excerpt,content,created_at) SELECT ?,?,?,?,?,? FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM post_revisions WHERE post_id=?)",
        [postId, rows[0].author_id, ...old, rows[0].updated_at, postId],
      );
      await conn.query(
        "UPDATE posts SET ?, published_at=IF(?='published',COALESCE(?,LEAST(published_at,NOW()),NOW()),NULL) WHERE id=?",
        [values, values.status, requested, postId],
      );
    }
    if (changed) {
      await conn.query("INSERT INTO post_revisions (post_id,user_id,title,excerpt,content) VALUES (?)", [[postId, user.id, ...next]]);
      await conn.query(
        "DELETE FROM post_revisions WHERE post_id=? AND id NOT IN (SELECT id FROM (SELECT id FROM post_revisions WHERE post_id=? ORDER BY id DESC LIMIT 30) giu)",
        [postId, postId],
      );
    }
    await conn.execute("DELETE FROM post_tags WHERE post_id=?", [postId]);
    if (tagRows.length) {
      await conn.query("INSERT INTO tags (slug,name) VALUES ? ON DUPLICATE KEY UPDATE slug=VALUES(slug)", [tagRows]);
      await conn.query("INSERT INTO post_tags (post_id,tag_id) SELECT ?,id FROM tags WHERE slug IN (?)", [postId, tagRows.map(([slug]) => slug)]);
    }
    const [saved] = await conn.execute<RowDataPacket[]>("SELECT published_at FROM posts WHERE id=?", [postId]);
    await conn.commit();
    return { id: postId, publishedAt: saved[0].published_at?.toISOString() ?? null };
  } catch (error) {
    await conn.rollback();
    if (error instanceof LoiNoiDung) return { error: error.message };
    const code = (error as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") return { error: "Đường dẫn (slug) đã được dùng cho bài khác. Hãy đổi đường dẫn." };
    if (code === "ER_NO_REFERENCED_ROW_2") return { error: "Danh mục bài viết đã thay đổi. Hãy chọn lại danh mục." };
    console.error("Không lưu được bài viết.", error);
    return { error: "Máy chủ chưa lưu được bài viết. Hãy thử lại." };
  } finally {
    conn.release();
  }
}

// Lọc nội dung giống trang công khai để bản xem trước đúng với bài sẽ đăng.
export async function xemTruocBaiViet(token: string, content: string) {
  if (!await nguoiViet(token)) throw new Error("Bạn cần quyền biên tập bài viết.");
  return cleanArticleContent(content);
}

// Tên ảnh trong thư viện cũng là văn bản thay thế của ảnh đại diện.
export async function doiTenAnh(token: string, id: number, title: string): Promise<{ error?: string }> {
  if (!await nguoiViet(token)) return { error: "Phiên đăng nhập đã hết hạn." };
  const name = title.trim();
  if (!Number.isSafeInteger(id) || id < 1 || !name || name.length > 180) return { error: "Văn bản thay thế cần từ 1 đến 180 ký tự." };
  await db.execute("UPDATE product_description_media SET title=? WHERE id=?", [name, id]);
  return {};
}

export async function layTenAnh(token: string, id: number) {
  if (!await nguoiViet(token) || !Number.isSafeInteger(id)) return "";
  const [rows] = await db.execute<RowDataPacket[]>("SELECT title FROM product_description_media WHERE id=?", [id]);
  return String(rows[0]?.title ?? "");
}

// Tác giả chỉ xem được lịch sử bài của mình, giống quyền sửa bài.
async function duocSuaBai(token: string, postId: number) {
  const user = await nguoiViet(token);
  if (!user || !Number.isSafeInteger(postId)) return false;
  const [rows] = await db.execute<RowDataPacket[]>("SELECT author_id FROM posts WHERE id=?", [postId]);
  return !!rows.length && (user.role !== "author" || Number(rows[0].author_id) === user.id);
}

export async function layPhienBans(token: string, postId: number) {
  if (!await duocSuaBai(token, postId)) throw new Error("Bạn không có quyền xem bài viết này.");
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT r.id,r.created_at,u.name FROM post_revisions r LEFT JOIN users u ON u.id=r.user_id WHERE r.post_id=? ORDER BY r.id DESC",
    [postId],
  );
  return rows.map(row => ({ id: Number(row.id), createdAt: new Date(row.created_at).toISOString(), author: String(row.name ?? "") }));
}

export async function layPhienBan(token: string, postId: number, id: number) {
  if (!await duocSuaBai(token, postId) || !Number.isSafeInteger(id)) return null;
  const [rows] = await db.execute<RowDataPacket[]>("SELECT title,excerpt,content FROM post_revisions WHERE id=? AND post_id=?", [id, postId]);
  return rows.length ? { title: String(rows[0].title), excerpt: String(rows[0].excerpt ?? ""), content: String(rows[0].content) } : null;
}
