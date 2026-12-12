import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import type { Category } from "./cay-danh-muc";

export const listPostCategories = cache(async (): Promise<Category[]> => {
  const [rows] = await db.query<(Category & RowDataPacket)[]>(
    `SELECT id, parent_id, name, slug, description, sort_order,
      NULL AS image_id, NULL AS sector_slug, 'default' AS display_type
      FROM post_categories ORDER BY sort_order, id`,
  );
  return rows.map(row => ({ ...row }));
});
