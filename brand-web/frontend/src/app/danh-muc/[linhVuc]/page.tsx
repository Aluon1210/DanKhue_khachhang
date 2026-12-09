import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Fragment } from "react";
import { categoryTree } from "@/models/cay-danh-muc";
import { listCategories, publishedInCategories } from "@/models/danh-muc-san-pham";
import { linhVuc } from "../../du-lieu-danh-muc";
import { DauTrangDanhMuc, ChanTrangDanhMuc } from "../../khung-danh-muc";
import BoLocDanhMuc from "../../bo-loc-danh-muc";
import "../../danh-muc.css";

export const dynamic = "force-dynamic";

// Giữ liên kết và nội dung hồ sơ cũ khi quản trị viên thay đổi slug của lĩnh vực.
async function loadCategory(slug:string) {
  const categories = await listCategories();
  const sector = slug === "van-phong-pham" ? "van-phong-pham-tron-goi" : slug;
  const category = categories.find(c=>c.slug===slug) ?? categories.find(c=>c.sector_slug===sector);
  const fieldSlug = category?.sector_slug ?? slug;
  const field = linhVuc.find(f=>f.slug===(fieldSlug==="van-phong-pham-tron-goi"?"van-phong-pham":fieldSlug));
  return {categories,category,field};
}

// Đặt tiêu đề và mô tả theo lĩnh vực để phân biệt khi tìm kiếm hoặc chia sẻ.
export async function generateMetadata({ params }: { params: Promise<{ linhVuc: string }> }): Promise<Metadata> {
  const slug = (await params).linhVuc;
  const {category,field} = await loadCategory(slug);
  const name = category?.name ?? field?.name;
  return { title: name ? `${name} | Đan Khuê` : "Không tìm thấy danh mục | Đan Khuê", description: category?.description ?? field?.description };
}

// Kết hợp giới thiệu, nhóm hàng có tìm/lọc và hướng dẫn chuẩn bị báo giá cho từng lĩnh vực.
export default async function TrangDanhMuc({ params }: { params: Promise<{ linhVuc: string }> }) {
  const slug = (await params).linhVuc;
  const {categories,category,field} = await loadCategory(slug);
  if (!field && !category) notFound();
  if (category && category.slug!==slug) redirect("/danh-muc/"+category.slug);
  const tree = categoryTree(categories);
  const ancestors = tree.find(c=>c.id===category?.id)?.ancestors ?? [];
  const children = tree.filter(c=>c.parent_id===category?.id);
  const showProducts = category && category.display_type!=="children";
  const products = showProducts ? await publishedInCategories(tree.filter(c=>c.id===category.id || c.ancestors.includes(category.id)).map(c=>c.id)) : [];
  const title = category?.name ?? field!.name;
  const description = category?.description ?? field?.description;
  const cover = category?.image_id ? "/api/anh-mo-ta/"+category.image_id : field?.image;
  return <div className="catalog-page">
    <a className="skip" href="#noi-dung-danh-muc">Đến nội dung chính</a>
    <DauTrangDanhMuc current={slug}/>
    <main id="noi-dung-danh-muc">
      <div className="container"><nav className="catalog-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        {ancestors.map(id=>{const parent=categories.find(c=>c.id===id)!;return <Fragment key={id}><Link href={"/danh-muc/"+parent.slug}>{parent.name}</Link><span aria-hidden="true">/</span></Fragment>})}
        <span aria-current="page">{title}</span></nav></div>
      <section className="catalog-hero"><div className={cover?"container catalog-hero-grid":"container"}><div className="catalog-hero-copy"><h1>{title}</h1>{description&&<p>{description}</p>}{field&&<div className="catalog-hero-actions"><a className="button button-orange" href="#danh-sach">Khám phá nhóm hàng</a><Link className="text-link light" href="/yeu-cau-bao-gia">Xem yêu cầu báo giá</Link></div>}</div>{cover&&<div className="catalog-hero-image"><Image src={cover} alt={category?.image_id?"":field?.imageAlt??""} fill priority sizes="(max-width: 700px) 100vw, 45vw"/></div>}</div></section>
      {category && <div className="container category-archive">
        {category.display_type!=="products" && (children.length>0 || category.display_type==="children") && <section><h2>Danh mục con</h2>{children.length?<ul>{children.map(c=><li key={c.id}><Link href={"/danh-muc/"+c.slug}>{c.image_id&&<img src={"/api/anh-mo-ta/"+c.image_id} alt="" loading="lazy"/>}{c.name}</Link></li>)}</ul>:<p>Chưa có danh mục con.</p>}</section>}
        {showProducts && <section><h2>Sản phẩm</h2>{products.length?<ul>{products.map(p=><li key={p.id}><Link href={"/san-pham/"+p.slug}>{p.name}<small>{p.sku}</small></Link></li>)}</ul>:<p>Chưa có sản phẩm được đăng trong danh mục này.</p>}</section>}
      </div>}
      {field && <><BoLocDanhMuc field={field}/>
      <section className="catalog-guidance"><div className="container"><div className="catalog-guide-heading"><h2>{field.guidance}</h2><p>Chưa cần biết đủ mọi thông tin. Bắt đầu với những gì bạn đang có và đánh dấu phần cần trao đổi thêm.</p></div><div className="catalog-checklist">{field.checklist.map((item) => <div key={item.title}><h3>{item.title}</h3><p>{item.text}</p></div>)}</div><div className="catalog-guidance-footer">{field.article ? <Link className="text-link" href={`/tu-van/${field.article}`}>Đọc hướng dẫn chuẩn bị yêu cầu</Link> : <a className="text-link" href="/ho-so-dan-khue.pdf#page=13" target="_blank" rel="noreferrer">Xem trang phục trong hồ sơ</a>}{field.slug === "bao-ho-lao-dong" && <p>Đối chiếu tài liệu nhà sản xuất và trao đổi với người phụ trách an toàn trước khi chọn trang bị.</p>}{field.slug === "trang-phuc-dong-phuc" && <p>Mẫu và hình ảnh trong hồ sơ là thông tin tham khảo; chất liệu, bảng cỡ và nội dung in/thêu được thống nhất theo yêu cầu.</p>}</div></div></section>
      <section className="catalog-other container"><h2>Gom thêm nhu cầu khác</h2><div>{linhVuc.filter((item) => item.slug !== field.slug).map((item) => <Link key={item.slug} href={`/danh-muc/${item.slug}`}>{item.name}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></Link>)}</div></section></>}
    </main><ChanTrangDanhMuc/>
  </div>;
}
