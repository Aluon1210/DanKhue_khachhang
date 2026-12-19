"use server";
import { db } from "@/lib/co-so-du-lieu";
import { getAccount } from "@/app/actions";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { revalidatePath } from "next/cache";
export type Banner = { id: number; title: string; src: string; position: number };
async function authorize(token: string) { const account = await getAccount(token); if (!account || !["admin", "editor"].includes(account.role)) throw new Error("Bạn không có quyền quản lý banner."); }
export async function listBanners(): Promise<Banner[]> {
 const [rows] = await db.query<RowDataPacket[]>("SELECT id, title, image_path, sort_order, LEFT(MD5(image_data), 12) AS phien_ban FROM homepage_banners ORDER BY sort_order, id");
 return rows.map(row => ({ id: row.id, title: row.title, src: row.image_path || `/api/banner/${row.id}/${row.phien_ban}`, position: row.sort_order }));
}
export async function listAdminBanners(token: string) { await authorize(token); return listBanners(); }
export async function saveBanner(token: string, form: FormData) {
 await authorize(token);
 const rawId = String(form.get("id") || ""); const id = rawId ? Number(rawId) : null;
 const title = String(form.get("title") || "").trim(); const position = Number(form.get("position")); const file = form.get("image");
 if (!title || title.length > 180 || !Number.isSafeInteger(position) || position < 0 || position > 9999 || (id !== null && (!Number.isSafeInteger(id) || id < 1))) throw new Error("Vui lòng kiểm tra tên và thứ tự hiển thị.");
 let bytes: Buffer | null = null; let mime = "";
 if (file instanceof File && file.size) {
  if (file.size > 4 * 1024 * 1024) throw new Error("Ảnh phải nhỏ hơn 4 MB.");
  bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 3).equals(Buffer.from([255,216,255]))) mime = "image/jpeg";
  else if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mime = "image/png";
  else if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP") mime = "image/webp";
  else throw new Error("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
 }
 if (!id && !bytes) throw new Error("Vui lòng chọn ảnh banner.");
 if (id) {
  const [result] = bytes ? await db.execute<ResultSetHeader>("UPDATE homepage_banners SET title=?, sort_order=?, image_data=?, mime_type=?, image_path=NULL WHERE id=?", [title, position, bytes, mime, id]) : await db.execute<ResultSetHeader>("UPDATE homepage_banners SET title=?, sort_order=? WHERE id=?", [title, position, id]);
  if (!result.affectedRows) throw new Error("Không tìm thấy banner.");
 } else await db.execute("INSERT INTO homepage_banners (title, sort_order, image_data, mime_type) VALUES (?, ?, ?, ?)", [title, position, bytes, mime]);
 revalidatePath("/");
}
export async function deleteBanner(token: string, id: number) {
 await authorize(token); if (!Number.isSafeInteger(id) || id < 1) throw new Error("Banner không hợp lệ.");
 const [result] = await db.execute<ResultSetHeader>("DELETE FROM homepage_banners WHERE id=?", [id]);
 if (!result.affectedRows) throw new Error("Không tìm thấy banner."); revalidatePath("/");
}
