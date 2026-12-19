import Image from "next/image";
import Link from "next/link";
import { layBaiVietDaXuatBan, layLuotXemNhieuBaiViet } from "@/models/bai-viet";
import BieuTuong from "./bieu-tuong-trang-chu";
import { baiTuVan } from "./noi-dung-tu-van";

const soBaiHienThi = 4;
const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

export default async function BaiVietTrangChu() {
  const baiDaDang = await layBaiVietDaXuatBan(undefined, soBaiHienThi).catch(() => []);
  const luotXemTuVan = await layLuotXemNhieuBaiViet("guide", baiTuVan.map((bai) => bai.slug));
  const danhSach = [
    ...baiDaDang.map((bai) => ({
      href: `/bai-viet/${encodeURIComponent(bai.slug)}`,
      title: bai.title, description: bai.excerpt, field: null, image: bai.image?.src, optimize: false, publishedAt: bai.publishedAt, viewCount: bai.viewCount,
    })),
    ...baiTuVan.map((bai) => ({
      href: `/tu-van/${bai.slug}`,
      title: bai.title, description: bai.description, field: bai.field, image: bai.image.src, optimize: true, publishedAt: null, viewCount: luotXemTuVan[bai.slug] ?? 0,
    })),
  ].slice(0, soBaiHienThi);

  return (
    <section className="dk-container home-section bm" id="bai-viet" aria-labelledby="home-articles-title">
      <div className="home-section-heading">
        <h2 id="home-articles-title">
          <Image src="/logo-dan-khue-khien.png" alt="" width={32} height={32} />
          Bài viết mới
        </h2>
        <Link href="/bai-viet" className="home-text-link" aria-label="Xem thêm bài viết">Xem thêm <BieuTuong name="arrow" /></Link>
      </div>
      <ul className="bm-luoi" role="list">
        {danhSach.map((bai, index) => (
          <li key={bai.href}>
            <Link href={bai.href} className="bm-bai" aria-labelledby={`bm-tieu-de-${index}`}>
              <div className="bm-anh">
                {bai.image
                  ? <Image src={bai.image} alt="" fill unoptimized={!bai.optimize} sizes={index === 0 ? "(max-width: 959px) 100vw, (max-width: 1500px) 54vw, 780px" : "(max-width: 599px) 33vw, (max-width: 959px) 40vw, (max-width: 1500px) 20vw, 280px"} />
                  : <Image className="bm-logo" src="/logo-dan-khue-khien.png" alt="" width={56} height={56} />}
              </div>
              <div className="bm-chu">
                <h3 id={`bm-tieu-de-${index}`}>{bai.title}</h3>
                {bai.description && <p className="bm-tom-tat">{bai.description}</p>}
                <div className="bm-thong-ke">
                  {bai.publishedAt && <time className="bm-meta" dateTime={bai.publishedAt.toISOString()}>{dinhDangNgay.format(bai.publishedAt)}</time>}
                  {bai.field && <span className="bm-meta">{bai.field}</span>}
                  <span className="bm-meta">{bai.viewCount.toLocaleString("vi-VN")} lượt xem</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
