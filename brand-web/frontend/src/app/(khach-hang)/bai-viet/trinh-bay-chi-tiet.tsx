import type { ReactNode } from "react";
import Link from "next/link";
import type { MucBaiViet } from "@/models/lam-sach-mo-ta";
import { AnhBiaBaiViet, AnhDaiDien, KhungBaiViet, LienKetBaiViet, MuiTen, type AnhBaiViet } from "./khung-bai-viet";
import NutSaoChep from "./nut-sao-chep";

export type BaiKhac = {
  href: string;
  title: string;
  description: string | null;
  image?: AnhBaiViet;
  optimize: boolean;
  publishedAt?: Date | null;
  viewCount: number;
};

export type GoiYBaiViet = {
  lienKet: string;
  xemNhieu: BaiKhac[];
  tuongTu: BaiKhac[];
  chuDe: { name: string; href: string }[];
};

type Props = {
  title: string;
  intro?: string | null;
  meta?: ReactNode;
  cover?: AnhBaiViet;
  optimizeCover?: boolean;
  mucLuc: MucBaiViet[];
  tags?: string[];
  // Bỏ trống trong bản xem trước ở trang quản trị.
  goiY?: GoiYBaiViet;
  children: ReactNode;
};

const dinhDangNgay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short" });

export default function TrinhBayChiTiet({
  title, intro, meta, cover, optimizeCover, mucLuc, tags = [], goiY, children,
}: Props) {
  return (
    <KhungBaiViet detail>
      <div className="bv-wrap bv-detail">
        <article className="bv-detail-main">
          <header className="bv-detail-header">
            <h1>{title}</h1>
            {meta && <div className="bv-meta">{meta}</div>}
          </header>
          {cover && <AnhBiaBaiViet
            image={cover}
            detail
            optimize={optimizeCover}
            sizes="(max-width: 959px) calc(100vw - 32px), (max-width: 1512px) 62vw, 930px"
            uuTien
          />}
          {intro && <p className="bv-intro">{intro}</p>}
          {mucLuc.length > 1 && <details className="bv-toc" open>
            <summary>Mục lục</summary>
            <nav aria-label="Mục lục bài viết">
              <ul>
                {mucLuc.map((muc) => <li key={muc.id} className={muc.capCon ? "bv-toc-sub" : undefined}>
                  <a href={`#${muc.id}`}>{muc.title}</a>
                </li>)}
              </ul>
            </nav>
          </details>}
          {children}
          {(tags.length > 0 || goiY) && <div className="bv-end">
            {tags.length > 0 && <div className="bv-end-row">
              <span id="bv-tags-label">Chủ đề:</span>
              <ul className="bv-tags" aria-labelledby="bv-tags-label">
                {tags.map((tag) => <li key={tag}><Link href={`/bai-viet?q=${encodeURIComponent(tag)}`}>{tag}</Link></li>)}
              </ul>
            </div>}
            {goiY && <div className="bv-end-row">
              <span>Chia sẻ bài viết</span>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(goiY.lienKet)}`}
                target="_blank" rel="noreferrer" aria-label="Chia sẻ lên Facebook (mở thẻ mới)"
              >Facebook</a>
              <NutSaoChep />
            </div>}
          </div>}
          <LienKetBaiViet />
        </article>

        {goiY && <aside className="bv-sidebar" aria-label="Khám phá bài viết">
          <div className="bv-sidebar-inner">
            {goiY.xemNhieu.length > 0 && <section aria-labelledby="bv-popular-title">
              <h2 id="bv-popular-title">Được xem nhiều</h2>
              <ul className="bv-popular">
                {goiY.xemNhieu.map((bai) => <li key={bai.href}>
                  <Link href={bai.href} aria-label={bai.title}>
                    <AnhDaiDien bai={bai} sizes="112px" />
                    <div>
                      <h3>{bai.title}</h3>
                      <p>
                        {bai.publishedAt && <time dateTime={bai.publishedAt.toISOString()}>{dinhDangNgay.format(bai.publishedAt)}</time>}
                        <span>{bai.viewCount.toLocaleString("vi-VN")} lượt xem</span>
                      </p>
                    </div>
                  </Link>
                </li>)}
              </ul>
            </section>}
            <nav aria-labelledby="bv-topics-title">
              <h2 id="bv-topics-title">Chủ đề bài viết</h2>
              <ul className="bv-topics">
                {goiY.chuDe.map((item) => <li key={item.href}><Link href={item.href}>{item.name}<MuiTen /></Link></li>)}
              </ul>
            </nav>
          </div>
        </aside>}
      </div>

      {goiY && goiY.tuongTu.length > 0 && <section className="bv-wrap bv-related" aria-labelledby="bv-related-title">
        <div className="bv-related-heading">
          <h2 id="bv-related-title">Bài viết tương tự</h2>
          <Link href="/bai-viet">Tất cả bài viết<MuiTen /></Link>
        </div>
        <ul>
          {goiY.tuongTu.map((bai) => <li key={bai.href}>
            <Link href={bai.href} className="bv-related-link" aria-label={bai.title}>
              <AnhDaiDien bai={bai} sizes="(max-width: 600px) 40vw, (max-width: 959px) 46vw, 330px" />
              <div>
                <h3>{bai.title}</h3>
                {bai.description && <p className="bv-summary">{bai.description}</p>}
              </div>
            </Link>
          </li>)}
        </ul>
      </section>}
    </KhungBaiViet>
  );
}
