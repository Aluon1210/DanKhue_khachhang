import { categoryMenu } from "@/models/cay-danh-muc";
import { listCategories } from "@/models/danh-muc-san-pham";

export async function GET() {
  return Response.json(categoryMenu(await listCategories()), { headers: { "Cache-Control": "no-store" } });
}
