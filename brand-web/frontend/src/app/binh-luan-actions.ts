"use server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { getAccount } from "@/app/actions";
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
const COMMUNITY_FILTERS = [
  /https?:\/\//i, /www\./i, /telegram|whatsapp|zalo\.me/i,
  /đm|dm|địt|dit|lồn|lon|cặc|cac|fuck|shit|asshole/i,
  /(.)\1{7,}/i,
];
function violatesCommunityRules(value: string) {
  const normalized = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return COMMUNITY_FILTERS.some(pattern => pattern.test(value) || pattern.test(normalized));
}
export type Comment = { id:number; product_key:string; name:string; email:string|null; rating:number; content:string; status:string; viewed_at?:string|null; created_at:string };
export async function listApprovedComments(productKey:string) { const [rows] = await db.execute<RowDataPacket[]>("SELECT id,product_key,name,rating,content,created_at FROM product_comments WHERE product_key=? AND status='approved' ORDER BY created_at DESC", [clean(productKey,180)]); return rows as Comment[]; }
export async function submitComment(data:{productKey?:string;name?:string;email?:string;rating?:number;content?:string}) { const productKey=clean(data.productKey,180),name=clean(data.name,120),email=clean(data.email,190).toLowerCase(),content=clean(data.content,2000),rating=Number(data.rating); if(!productKey||!name||!content||!Number.isInteger(rating)||rating<1||rating>5) return {error:"Vui lòng nhập đủ thông tin và chọn số sao từ 1 đến 5."}; if(email&&!/^\S+@\S+\.\S+$/.test(email)) return {error:"Email chưa đúng định dạng."}; const status = violatesCommunityRules(`${name} ${content}`) ? "rejected" : "pending"; await db.execute<ResultSetHeader>("INSERT INTO product_comments (product_key,name,email,rating,content,status) VALUES (?,?,?,?,?,?)",[productKey,name,email||null,rating,content,status]); return {ok:true, filtered:status === "rejected"}; }
export async function listAdminComments(token:string) { const account=await getAccount(token); if(!account||!["admin","editor"].includes(account.role)) throw new Error("Bạn không có quyền quản lý bình luận."); const [rows]=await db.execute<RowDataPacket[]>("SELECT id,product_key,name,email,rating,content,status,viewed_at,created_at FROM product_comments ORDER BY created_at DESC LIMIT 300"); return rows as Comment[]; }
export async function markCommentViewed(token:string,id:number) { const account=await getAccount(token); if(!account||!["admin","editor"].includes(account.role)) throw new Error("Bạn không có quyền quản lý bình luận."); if(!Number.isSafeInteger(id)||id<1) throw new Error("Bình luận không hợp lệ."); await db.execute("UPDATE product_comments SET viewed_at=COALESCE(viewed_at,NOW()) WHERE id=?",[id]); }
export async function setCommentStatus(token:string,id:number,status:"approved"|"rejected"|"pending") { const account=await getAccount(token); if(!account||!["admin","editor"].includes(account.role)) throw new Error("Bạn không có quyền quản lý bình luận."); await db.execute("UPDATE product_comments SET status=?,viewed_at=COALESCE(viewed_at,NOW()) WHERE id=?",[status,id]); }
export async function deleteComment(token:string,id:number) { const account=await getAccount(token); if(!account||account.role!=="admin") throw new Error("Chỉ quản trị viên mới được xóa bình luận."); await db.execute("DELETE FROM product_comments WHERE id=?",[id]); }
