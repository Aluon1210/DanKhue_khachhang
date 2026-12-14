import { timKiemSanPham } from "@/models/tim-kiem-san-pham";

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim();
  const headers = { "Cache-Control": "no-store" };
  if (query.length > 100) return Response.json({ error: "Từ khóa tối đa 100 ký tự." }, { status: 400, headers });
  try {
    return Response.json(await timKiemSanPham(query), { headers });
  } catch {
    return Response.json({ error: "Chưa tải được sản phẩm. Vui lòng thử lại." }, { status: 503, headers });
  }
}
