import { db } from "@/lib/co-so-du-lieu";
import type { RowDataPacket } from "mysql2";
// Địa chỉ có mã phiên bản được lưu đệm lâu dài; đổi ảnh sẽ sinh địa chỉ mới.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; phienBan?: string[] }> }) {
 const { id: rawId, phienBan } = await params; const id = Number(rawId); if (!Number.isSafeInteger(id) || id < 1) return new Response(null, { status: 404 });
 const [rows] = await db.execute<RowDataPacket[]>("SELECT image_data, mime_type FROM homepage_banners WHERE id=?", [id]);
 if (!rows[0]?.image_data) return new Response(null, { status: 404 });
 return new Response(new Uint8Array(rows[0].image_data), { headers: { "Content-Type": rows[0].mime_type, "Cache-Control": phienBan ? "public, max-age=31536000, immutable" : "no-store", "X-Content-Type-Options": "nosniff" } });
}
