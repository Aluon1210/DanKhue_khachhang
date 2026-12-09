import { notFound, redirect } from "next/navigation";
import { laySlugSanPhamDaXuatBan } from "@/models/san-pham-chi-tiet";

type TrangProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ChuyenDenSanPham({ params, searchParams }: TrangProps) {
  const { slug } = await params;
  if (slug.length > 240 || !/^[\p{L}\p{N}_-]+$/u.test(slug)) notFound();

  const publishedSlug = await laySlugSanPhamDaXuatBan(slug);
  if (!publishedSlug) notFound();

  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(await searchParams)) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      if (entry !== undefined) query.append(name, entry);
    }
  }
  redirect(`/san-pham/${encodeURIComponent(publishedSlug)}${query.size ? `?${query}` : ""}`);
}
