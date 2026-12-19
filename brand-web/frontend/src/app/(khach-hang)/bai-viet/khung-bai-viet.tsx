import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import { categorySlug } from "@/models/cay-danh-muc";
import "./bai-viet.css";

export type AnhBaiViet = { src: string; alt: string };

export const chuDeTuVan = baiTuVan.map(({ field }) => ({ name: field, slug: categorySlug(field) }));

export function KhungBaiViet({ children, detail = false }: { children: ReactNode; detail?: boolean }) {
  return <div className={detail ? "bv-site bv-site-detail" : "bv-site bv-site-listing"}>
    <main id="noi-dung" tabIndex={-1}>
      <div className="bv-wrap">
        <nav className="bv-breadcrumb" aria-label="Đường dẫn">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          {detail ? <Link href="/bai-viet">Bài viết</Link> : <span aria-current="page">Bài viết</span>}
        </nav>
      </div>
      {children}
    </main>
  </div>;
}

export function AnhBiaBaiViet({ image, detail = false, optimize = false, sizes, uuTien = false }: {
  image: AnhBaiViet;
  detail?: boolean;
  optimize?: boolean;
  sizes?: string;
  uuTien?: boolean;
}) {
  const kichThuoc = sizes ?? (detail
    ? "(max-width: 767px) calc(100vw - 36px), (max-width: 1514px) calc(100vw - 64px), 1450px"
    : "(max-width: 620px) calc(100vw - 36px), (max-width: 920px) 45vw, 470px");

  return <div className={detail ? "bv-photo bv-photo-detail" : "bv-photo"}>
    <Image
      src={image.src} alt={image.alt} fill sizes={kichThuoc} unoptimized={!optimize}
      loading={uuTien ? "eager" : undefined} fetchPriority={uuTien ? "high" : undefined}
    />
  </div>;
}

export function AnhDaiDien({ bai, sizes, uuTien }: {
  bai: { image?: AnhBaiViet; optimize: boolean };
  sizes: string;
  uuTien?: boolean;
}) {
  if (bai.image) {
    return <AnhBiaBaiViet image={{ ...bai.image, alt: "" }} optimize={bai.optimize} sizes={sizes} uuTien={uuTien} />;
  }

  return <div className="bv-photo bv-photo-empty" aria-hidden="true">
    <Image src="/logo-dan-khue-khien.png" alt="" width={40} height={40} />
  </div>;
}

export function MuiTen({ lui = false }: { lui?: boolean }) {
  return <svg className="bv-arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path d={lui ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
  </svg>;
}

export function LienKetBaiViet() {
  return <div className="bv-next">
    <Link className="bv-back" href="/bai-viet"><MuiTen lui />Trở về trang Bài viết</Link>
    <Link className="bv-quote" href="/yeu-cau-bao-gia">Trao đổi nhu cầu mua sắm<MuiTen /></Link>
  </div>;
}
