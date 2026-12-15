"use server";

import type { RowDataPacket } from "mysql2";
import { getAccount } from "@/app/actions";
import { db } from "@/lib/co-so-du-lieu";

type CountRow = RowDataPacket & { total: number | string };

export async function getAdminUnreadCounts(token: string) {
  const account = await getAccount(token);
  if (!account || !["admin", "editor"].includes(account.role)) {
    throw new Error("Bạn không có quyền xem số thông báo quản trị.");
  }

  const [[consultations], [comments]] = await Promise.all([
    db.execute<CountRow[]>("SELECT COUNT(*) AS total FROM consultation_requests WHERE viewed_at IS NULL"),
    db.execute<CountRow[]>("SELECT COUNT(*) AS total FROM product_comments WHERE viewed_at IS NULL AND status='pending'"),
  ]);
  return {
    consultations: Number(consultations[0]?.total ?? 0),
    comments: Number(comments[0]?.total ?? 0),
  };
}
