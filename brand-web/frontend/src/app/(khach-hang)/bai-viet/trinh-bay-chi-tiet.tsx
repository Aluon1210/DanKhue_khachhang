import type { ReactNode } from "react";
import Link from "next/link";
import { baiTuVan } from "@/app/noi-dung-tu-van";
import type { MucBaiViet } from "@/models/lam-sach-mo-ta";
import { AnhBiaBaiViet, KhungBaiViet, LienKetBaiViet, type AnhBaiViet } from "./khung-bai-viet";

type BaiDocTiep = {
  href: string;
  title: string;
  image?: AnhBaiViet;
  optimize?: boolean;
};

type Props = {
  title: string;
  intro?: string | null;
  field?: string;
  meta?: ReactNode;
  cover?: AnhBaiViet;
  optimizeCover?: boolean;
  mucLuc: MucBaiViet[];
  baiKhac?: BaiDocTiep[];
  slugTuVan?: string;
  children: ReactNode;
};

export default function TrinhBayChiTiet({
  title, intro, field, meta, cover, optimizeCover, mucLuc, baiKhac = [], slugTuVan, children,
}: Props) {
  const coMucLuc = mucLuc.length > 1;
  const docTiep = [
    ...baiKhac,
    ...baiTuVan.filter((bai) => bai.slug !== slugTuVan).map((bai) => ({
      href: `/tu-van/${bai.slug}`,
      title: bai.title,
      image: bai.image,
      optimize: true,
    })),
  ].slice(0, 2);

  return (
    <KhungBaiViet detail>
      <article className="bv-wrap bv-detail">
        <div className="bv-detail-hero">
          <header className="bv-detail-header">
            {field && <p className="bv-field">{field}</p>}
            <h1>{title}</h1>
            {intro && <p className="bv-intro">{intro}</p>}
            {meta && <div className="bv-meta">{meta}</div>}
          </header>
          {cover && <AnhBiaBaiViet
            image={cover}
            detail
            optimize={optimizeCover}
            sizes="(max-width: 860px) calc(100vw - 40px), (max-width: 1440px) 53vw, 720px"
            uuTien
          />}
        </div>

        <div className={coMucLuc ? "bv-detail-grid bv-detail-has-toc" : "bv-detail-grid"}>
          {coMucLuc && <aside className="bv-article-rail">
            <details className="bv-toc" open>
              <summary>Mục lục</summary>
              <nav aria-label="Mục lục bài viết">
                <ul>
                  {mucLuc.map((muc) => <li key={muc.id} className={muc.capCon ? "bv-toc-sub" : undefined}>
                    <a href={`#${muc.id}`}>{muc.title}</a>
                  </li>)}
                </ul>
              </nav>
            </details>
          </aside>}
          <div className="bv-reading">
            {children}
            <LienKetBaiViet />
          </div>
        </div>
      </article>

      {docTiep.length > 0 && <section className="bv-wrap bv-related" aria-labelledby="bv-related-title">
        <h2 id="bv-related-title">Đọc tiếp</h2>
        <ul>
          {docTiep.map((bai) => <li key={bai.href}>
            <Link href={bai.href} className="bv-related-link" aria-label={bai.title}>
              {bai.image && <AnhBiaBaiViet image={{ ...bai.image, alt: "" }} optimize={bai.optimize} sizes="(max-width: 520px) 94px, 144px" />}
              <h3>{bai.title}</h3>
              <span aria-hidden="true">→</span>
            </Link>
          </li>)}
        </ul>
      </section>}
    </KhungBaiViet>
  );
}
