import Image from "next/image";
import Link from "next/link";
import { layBaiVietDaXuatBan } from "@/models/bai-viet";
import BieuTuong from "./bieu-tuong-trang-chu";
import { baiTuVan } from "./noi-dung-tu-van";

const soBaiHienThi = 3;

// Hiện ba bài mới nhất từ trang quản trị; chưa đủ ba bài thì bổ sung bằng bài tư vấn có sẵn.
export default async function BaiVietTrangChu() {
  const baiDaDang = await layBaiVietDaXuatBan(undefined, soBaiHienThi).catch(() => []);
  const danhSach = [
    ...baiDaDang.map((bai) => ({
      href: `/bai-viet/${encodeURIComponent(bai.slug)}`,
      title: bai.title, description: bai.excerpt, field: null, image: bai.image?.src, optimize: false,
    })),
    ...baiTuVan.map((bai) => ({
      href: `/tu-van/${bai.slug}`,
      title: bai.title, description: bai.description, field: bai.field, image: bai.image.src, optimize: true,
    })),
  ].slice(0, soBaiHienThi);

  return (
    <section className="dk-container home-section home-articles" id="bai-viet" aria-labelledby="home-articles-title">
      <div className="home-section-heading">
        <h2 id="home-articles-title">Bài viết mới</h2>
        <Link href="/bai-viet" className="home-text-link">Tất cả bài viết <BieuTuong name="arrow" /></Link>
      </div>
      <ul className="home-article-list" role="list">
        {danhSach.map((bai) => (
          <li key={bai.href}>
            <Link href={bai.href} className="home-article">
              <div className="home-article-image">
                {bai.image
                  ? <Image src={bai.image} alt="" fill unoptimized={!bai.optimize} sizes="(max-width: 767px) 112px, (max-width: 1514px) 31vw, 470px" />
                  : <Image className="home-article-logo" src="/logo-dan-khue-khien.png" alt="" width={56} height={56} />}
              </div>
              <div className="home-article-copy">
                {bai.field && <p className="home-article-field">{bai.field}</p>}
                <h3>{bai.title}</h3>
                {bai.description && <p className="home-article-summary">{bai.description}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
