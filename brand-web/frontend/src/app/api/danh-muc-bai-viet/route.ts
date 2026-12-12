import { categoryMenu } from "@/models/cay-danh-muc";
import { listPostCategories } from "@/models/danh-muc-bai-viet";

export async function GET() {
  return Response.json(categoryMenu(await listPostCategories()), { headers: { "Cache-Control": "no-store" } });
}
