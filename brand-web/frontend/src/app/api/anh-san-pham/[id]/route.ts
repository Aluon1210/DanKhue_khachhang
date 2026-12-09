import { db } from "@/lib/co-so-du-lieu";
import { getAccount } from "@/app/actions";
import type { RowDataPacket } from "mysql2";

export async function GET(request: Request, {params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT image_blob,mime_type,p.status FROM product_images i JOIN product_image_albums a ON a.id=i.album_id JOIN products p ON p.id=a.product_id WHERE i.id=?",
    [id],
  );
  const row = rows[0];
  if (!row?.image_blob) return new Response(null, {status: 404});

  if (row.status !== "published") {
    const authorization = request.headers.get("Authorization");
    const token = authorization?.toLowerCase().startsWith("bearer ") ? authorization.slice(7).trim() : "";
    const user = await getAccount(token);
    if (!user || !["admin", "editor"].includes(user.role)) return new Response(null, {status: 404});
  }

  return new Response(new Uint8Array(row.image_blob), {
    headers: {
      "Content-Type": row.mime_type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
