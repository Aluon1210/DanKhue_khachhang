import { NextResponse } from "next/server";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { db } from "@/lib/co-so-du-lieu";
import { dangCongKhai, tangLuotXemBaiViet } from "@/models/bai-viet";
import type { RowDataPacket } from "mysql2";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu lượt xem không hợp lệ." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || !("type" in body) || !("slug" in body)
    || (body.type !== "post" && body.type !== "guide")
    || typeof body.slug !== "string" || !body.slug.trim() || body.slug.length > 240) {
    return NextResponse.json({ error: "Dữ liệu lượt xem không hợp lệ." }, { status: 400 });
  }

  if (body.type === "guide") {
    if (!baiTuVan.some((bai) => bai.slug === body.slug)) {
      return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
    }
  } else {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT 1 FROM posts WHERE ${dangCongKhai} AND slug = ? LIMIT 1`,
      [body.slug],
    );
    if (!rows.length) return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  // shortcut: lượt xem chưa lọc bot hoặc tải lặp; thêm chống gian lận nếu cần số liệu phân tích.
  const viewCount = await tangLuotXemBaiViet(body.type, body.slug);
  return NextResponse.json({ viewCount });
}
