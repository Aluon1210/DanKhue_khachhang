"use server";

import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { normalize } from "@/models/chuan-hoa-noi-dung";
import { normalizeVariant } from "@/models/chuan-hoa-bien-the";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { createContent, deleteContent, getContent, listCategories, listContent, updateContent, listVariants, getVariant, saveVariant, deleteVariant, type ContentInput, type Resource } from "@/models/admin-content";
import { categoryTree } from "@/models/cay-danh-muc";
import { listPostCategories } from "@/models/danh-muc-bai-viet";

type Account = { id: number; name: string; email: string; phone: string | null; address: string | null; role: string; created_at: string };
type AdminUser = { id: number; role: string };
type CartItem = { id: string; name: string; href: string; image: string; quantity: number; variantName?: string; sku?: string; unit?: string; unitPrice?: number };
type AdminListItem = { id: number; title: string; slug: string; status: string; excerpt?: string | null; sku?: string; pricing_mode?: string; price_vnd?: number | null; sale_price_vnd?: number | null; updated_at: string };
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const plain = <T,>(value: unknown): T => JSON.parse(JSON.stringify(value)) as T;

export async function getAccount(token: string): Promise<Account | null> {
  if (!token) return null;
  const [rows] = await db.execute<RowDataPacket[]>("SELECT u.id,u.name,u.email,u.phone,u.address,u.role,u.created_at FROM users u JOIN api_tokens t ON t.user_id=u.id WHERE t.token_hash=? AND t.expires_at>NOW() AND u.is_active=1 LIMIT 1", [digest(token)]);
  if (!rows[0]) return null;
  await db.execute("UPDATE api_tokens SET last_used_at=NOW() WHERE token_hash=?", [digest(token)]);
  return plain<Account>(rows[0]);
}

function validCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return typeof item.id === "string" && typeof item.name === "string" && typeof item.href === "string"
    && typeof item.image === "string" && Number.isSafeInteger(item.quantity)
    && (item.quantity ?? 0) >= 1 && (item.quantity ?? 0) <= 999999;
}

export async function loadAccountCart(token: string): Promise<CartItem[]> {
  const account = await getAccount(token);
  if (!account) return [];
  const [rows] = await db.execute<RowDataPacket[]>("SELECT cart_json FROM account_carts WHERE user_id=? LIMIT 1", [account.id]);
  if (!rows[0]?.cart_json) return [];
  try {
    const value: unknown = JSON.parse(rows[0].cart_json);
    return Array.isArray(value) ? value.filter(validCartItem).slice(0, 500) : [];
  } catch {
    return [];
  }
}

export async function saveAccountCart(token: string, items: unknown): Promise<{ ok: boolean; error?: string }> {
  const account = await getAccount(token);
  if (!account) return { ok: false, error: "Phiên đăng nhập đã hết hạn." };
  if (!Array.isArray(items) || items.length > 500) return { ok: false, error: "Giỏ hàng không hợp lệ." };
  const validItems = items.filter(validCartItem).slice(0, 500);
  if (validItems.length !== items.length) return { ok: false, error: "Giỏ hàng chứa dữ liệu không hợp lệ." };
  await db.execute(
    "INSERT INTO account_carts (user_id,cart_json,updated_at) VALUES (?,?,NOW()) ON DUPLICATE KEY UPDATE cart_json=VALUES(cart_json),updated_at=NOW()",
    [account.id, JSON.stringify(validItems)],
  );
  return { ok: true };
}

export async function authenticate(mode: "login" | "register", body: Record<string, FormDataEntryValue>): Promise<{ token?: string; error?: string }> {
  if (mode !== "login" && mode !== "register") return { error: "Thông tin không hợp lệ." };
  const requestHeaders = await headers();
  const address = process.env.TRUST_PROXY === "true" ? requestHeaders.get("x-real-ip") : null;
  const key = digest(`auth/${mode}:${address || "unknown"}`);
  await db.execute("INSERT INTO api_rate_limits (rate_key,attempts,expires_at) VALUES (?,1,DATE_ADD(NOW(),INTERVAL 1 MINUTE)) ON DUPLICATE KEY UPDATE attempts=IF(expires_at<=NOW(),1,attempts+1),expires_at=IF(expires_at<=NOW(),DATE_ADD(NOW(),INTERVAL 1 MINUTE),expires_at)", [key]);
  const [limits] = await db.execute<RowDataPacket[]>("SELECT attempts FROM api_rate_limits WHERE rate_key=?", [key]);
  if (limits[0].attempts > (mode === "register" ? 5 : 10)) return { error: "Bạn đã thử quá nhiều lần. Vui lòng chờ một phút rồi thử lại." };

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;
  if (email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Vui lòng nhập email hợp lệ." };
  if (typeof password !== "string" || !password || Buffer.byteLength(password, "utf8") > 72) return { error: "Mật khẩu không hợp lệ." };

  if (mode === "register") {
    const name = body.name;
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    if (typeof name !== "string" || !name.trim() || name.length > 120 || !/^(0|\+84)[0-9]{8,10}$/.test(phone) || !address || address.length > 500 || password.length < 8 || password !== body.password_confirmation) return { error: "Vui lòng kiểm tra họ tên, số điện thoại, địa chỉ và mật khẩu." };
    const connection = await db.getConnection();
    try {
      const hash = await bcrypt.hash(password, 10);
      await connection.beginTransaction();
      const [created] = await connection.execute<ResultSetHeader>("INSERT INTO users (name,email,phone,address,password_hash,role,is_active,created_at,updated_at) VALUES (?,?,?,?,?, 'customer',1,NOW(),NOW())", [name.trim(), email, phone, address, hash]);
      const token = randomBytes(32).toString("hex");
      await connection.execute("INSERT INTO api_tokens (user_id,token_hash,expires_at,created_at) VALUES (?,?,DATE_ADD(NOW(),INTERVAL 7 DAY),NOW())", [created.insertId, digest(token)]);
      await connection.commit();
      return { token };
    } catch (error) {
      await connection.rollback();
      if ((error as { code?: string }).code === "ER_DUP_ENTRY") return { error: "Email đã được đăng ký." };
      throw error;
    } finally { connection.release(); }
  }

  const [users] = await db.execute<RowDataPacket[]>("SELECT id,password_hash,is_active FROM users WHERE email=? LIMIT 1", [email]);
  const user = users[0];
  if (!user || !user.is_active || !await bcrypt.compare(password, user.password_hash.replace(/^\$2y\$/, "$2b$"))) return { error: "Email hoặc mật khẩu không đúng." };
  const token = randomBytes(32).toString("hex");
  await db.execute("INSERT INTO api_tokens (user_id,token_hash,expires_at,created_at) VALUES (?,?,DATE_ADD(NOW(),INTERVAL 7 DAY),NOW())", [user.id, digest(token)]);
  return { token };
}

export async function saveAccountProfile(token: string, data: { phone?: string; address?: string }) {
  const account = await getAccount(token);
  if (!account) return { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";
  const address = typeof data.address === "string" ? data.address.trim() : "";
  if (!/^(0|\+84)[0-9]{8,10}$/.test(phone)) return { error: "Số điện thoại chưa đúng định dạng." };
  if (!address || address.length > 500) return { error: "Vui lòng nhập địa chỉ không quá 500 ký tự." };
  await db.execute("UPDATE users SET phone=?,address=?,updated_at=NOW() WHERE id=?", [phone,address,account.id]);
  return { ok: true, phone, address };
}

export async function logout(token: string): Promise<void> {
  if (token) await db.execute("DELETE FROM api_tokens WHERE token_hash=?", [digest(token)]);
}

async function adminUser(token: string, resource: Resource): Promise<AdminUser> {
  if (resource !== "products" && resource !== "posts") throw new Error("Không tìm thấy mục quản trị.");
  const account = await getAccount(token);
  if (!account || (resource === "products" ? !["editor", "admin"].includes(account.role) : !["author", "editor", "admin"].includes(account.role))) {
    throw new Error("Vui lòng đăng nhập bằng tài khoản có quyền quản trị nội dung.");
  }
  return account;
}

// Dùng chung quy tắc dữ liệu giữa trình soạn sản phẩm và bài viết.

export async function listAdminContent(token: string, resource: Resource, search: string, status: string, page: number) {
  const user = await adminUser(token, resource);
  if (search.length > 120 || !["", "draft", "published", "archived", "in_review"].includes(status) || !Number.isSafeInteger(page) || page < 1) throw new Error("Bộ lọc không hợp lệ.");
  const data = await listContent(resource, search.trim(), status, page, user.role === "author" ? user.id : undefined);
  const categories = resource === "products" ? await listCategories() : categoryTree(await listPostCategories())
    .map(({ id, name, ancestors }) => ({ id, name: "— ".repeat(ancestors.length) + name }));
  return plain<{ data: { items: AdminListItem[]; total: number; page: number; perPage: number }; categories: { id: number; name: string }[] }>({ data, categories });
}

export async function getAdminContent(token: string, resource: Resource, id: number) {
  const user = await adminUser(token, resource);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Mã nội dung không hợp lệ.");
  const item = await getContent(resource, id);
  if (!item || (user.role === "author" && Number(item.author_id) !== user.id)) throw new Error("Không tìm thấy nội dung.");
  return plain<Record<string, unknown>>(item);
}

export async function saveAdminContent(token: string, resource: Resource, id: number | null, data: Record<string, string>) {
  const user = await adminUser(token, resource);
  const values = normalize(resource, data);
  if (user.role === "author" && values.status === "published") throw new Error("Chỉ biên tập viên hoặc quản trị viên được xuất bản.");
  try {
    if (id === null) return await createContent(resource, values, user.id);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Mã nội dung không hợp lệ.");
    const item = await getContent(resource, id);
    if (!item || (user.role === "author" && Number(item.author_id) !== user.id)) throw new Error("Không tìm thấy nội dung.");
    await updateContent(resource, id, values, user.id);
    return id;
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") throw new Error("Đường dẫn hoặc mã SKU đã tồn tại.");
    if (resource === "posts" && (error as { code?: string }).code === "ER_NO_REFERENCED_ROW_2") {
      throw new Error("Danh mục bài viết đã thay đổi. Hãy tải lại trang và chọn lại danh mục.");
    }
    throw error;
  }
}

export async function deleteAdminContent(token: string, resource: Resource, id: number) {
  await getAdminContent(token, resource, id);
  try { await deleteContent(resource, id); }
  catch (error) {
    if ((error as { code?: string }).code === "ER_ROW_IS_REFERENCED_2") throw new Error("Nội dung đang được sử dụng nên không thể xóa.");
    throw error;
  }
}

export async function listAdminVariants(token: string, search: string) { await adminUser(token, "products"); return plain(await listVariants(search.trim())); }
export async function getAdminVariant(token: string, id: number) { await adminUser(token, "products"); return plain(await getVariant(id)); }
export async function saveAdminVariant(token: string, id: number | null, data: Record<string, string>) { await adminUser(token, "products"); try { return await saveVariant(id, normalizeVariant(data), data.variant_field_slug); } catch (error) { if ((error as { code?: string }).code === "ER_DUP_ENTRY") throw new Error("SKU biến thể đã tồn tại."); throw error; } }
export async function deleteAdminVariant(token: string, id: number) { await adminUser(token, "products"); await deleteVariant(id); }
