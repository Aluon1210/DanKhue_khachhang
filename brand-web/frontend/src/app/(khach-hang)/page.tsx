import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { diaChiGoc } from "@/lib/dia-chi-goc";
import { taoSieuDuLieu } from "@/lib/sieu-du-lieu";
import { categoryTree } from "@/models/cay-danh-muc";
import { listCategories } from "@/models/danh-muc-san-pham";
import { laySanPhamTrangChu } from "@/models/san-pham-trang-chu";
import BannerBaNganh from "../banner-ba-nganh";
import AnhGiaiPhap from "../anh-giai-phap";
import BaiVietTrangChu from "../bai-viet-trang-chu";
import { listBanners } from "../banner-actions";
import BieuTuong, { type BieuTuongTrangChu } from "../bieu-tuong-trang-chu";
import CauHoiThuongGap from "../cau-hoi-thuong-gap";
import DaiGiaiPhap from "../dai-giai-phap";
import DuLieuCauTruc from "../du-lieu-cau-truc";
import { linhVuc } from "../du-lieu-danh-muc";
import FormTuVan from "../form-tu-van";
import GioiThieuDanKhue from "../gioi-thieu-dan-khue";
import SanPhamNoiBat from "../san-pham-noi-bat";
import ThuGonTrangChu from "../thu-gon-trang-chu";
import TienDoCuonTrangChu from "../tien-do-cuon-trang-chu";
import "../danh-muc.css";
import "../gioi-thieu-dan-khue.css";
import "../trang-chu-cung-ung.css";
import "../trang-chu-mobile.css";
import "../chieu-sau-trang-chu.css";
import "../banner-ba-nganh.css";
import "../bai-viet-trang-chu.css";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return taoSieuDuLieu({
    title: "Bảo hộ lao động, đồng phục, văn phòng phẩm Đà Nẵng | Đan Khuê",
    description: "Đan Khuê cung ứng bảo hộ lao động, đồng phục in thêu và văn phòng phẩm cho doanh nghiệp tại Đà Nẵng. Gửi danh sách hàng để nhận báo giá.",
    duongDan: "/",
  });
}

type FAQItem = { id: string; question: string; answer: string; image: string };

const giaiPhap = [
  {
    slug: "bao-ho-lao-dong", sector: "bao-ho-lao-dong", title: "Bảo hộ lao động", icon: "helmet",
    subtitle: "Trang bị an toàn theo công việc", image: "/trang-chu-bao-ho.webp",
    description: "Mũ, áo phản quang, găng tay và giày bảo hộ cho công trường, nhà xưởng.",
    groupOrder: ["trang-phuc", "dau-mat", "gang-tay", "ho-hap", "giay-ung", "tren-cao"],
  },
  {
    slug: "trang-phuc-dong-phuc", sector: "trang-phuc-dong-phuc", title: "Đồng phục", icon: "shirt",
    subtitle: "May, in và thêu theo yêu cầu", image: "/trang-chu-dong-phuc.webp",
    description: "Đồng phục công ty, áo polo và trang phục hội nhóm, có in hoặc thêu logo.",
    groupOrder: ["ao-polo", "dong-phuc-lao-dong", "the-thao", "hoi-nhom"],
  },
  {
    slug: "van-phong-pham", sector: "van-phong-pham-tron-goi", title: "Văn phòng phẩm", icon: "layers",
    subtitle: "Gom nhu cầu cho từng bộ phận", image: "/trang-chu-van-phong-pham.webp",
    description: "Giấy in, bút viết, bìa hồ sơ và dụng cụ cho các đợt mua sắm định kỳ.",
    groupOrder: ["giay", "but", "bia", "dung-cu"],
  },
] as const satisfies ReadonlyArray<{
  slug: string; sector: string; title: string; icon: BieuTuongTrangChu;
  subtitle: string; image: string; description: string; groupOrder: readonly string[];
}>;

const loiIch = [
  ["truck", "Giao nhận thuận tiện", "Trao đổi thời gian và nơi nhận hàng"],
  ["tag", "Báo giá theo nhu cầu", "Đối chiếu số lượng và quy cách"],
  ["layers", "Nhiều nhóm hàng", "Gom danh sách trong một đầu mối"],
  ["headset", "Hỗ trợ doanh nghiệp", "Tư vấn, báo giá và giao nhận"],
] as const;

const hoTro = [
  ["chart", "Phù hợp mọi quy mô", "Từ văn phòng, nhà máy đến hệ thống nhiều chi nhánh."],
  ["tag", "Tối ưu chi phí mua sắm", "Báo giá theo số lượng và đề xuất phương án phù hợp với ngân sách."],
  ["shield", "Đảm bảo chất lượng và tiêu chuẩn", "Đối chiếu nguồn gốc, quy cách và hồ sơ sản phẩm trước khi đặt."],
  ["people", "Đồng hành dài hạn", "Tư vấn, hỗ trợ giao nhận và bảo hành theo từng sản phẩm."],
] as const;

const quyTrinh = [
  ["Tiếp nhận nhu cầu và đánh giá đơn hàng", "Ghi nhận danh sách, số lượng và yêu cầu kỹ thuật."],
  ["Tư vấn sản phẩm phù hợp", "Đề xuất sản phẩm theo mục đích sử dụng và ngân sách."],
  ["Gửi báo giá doanh nghiệp", "Gửi báo giá chi tiết kèm thời hạn và điều khoản áp dụng."],
  ["Xác nhận đơn hàng và hợp đồng", "Thống nhất sản phẩm, số lượng, tiến độ và điều khoản mua bán."],
  ["Lập phiếu giao hàng và vận đơn", "Chuẩn bị, đóng gói và vận chuyển theo lịch hẹn."],
  ["Giao hàng, nghiệm thu và hỗ trợ sau bán", "Bàn giao, kiểm tra hàng và hỗ trợ kỹ thuật, bảo hành khi cần."],
] as const;

const processIcons = ["fileList", "headset", "quote", "handshake", "truck", "check"] as const;
const tieuDeQuyTrinh = "Quy trình báo giá và giao hàng cho doanh nghiệp";

function DanhSachHoTro() {
  return (
    <ul className="home-partner-list" role="list">
      {hoTro.map(([icon, title, description]) => (
        <li key={title}><span><BieuTuong name={icon} /></span><div><strong>{title}</strong><p>{description}</p></div></li>
      ))}
    </ul>
  );
}

function CacBuocBaoGia() {
  return (
    <>
      <ol className="home-process-steps" role="list">
        {quyTrinh.map(([title, description], index) => (
          <li className="home-process-step" key={title}>
            <span className="home-process-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h3><span className="home-mobile-only"><BieuTuong name={processIcons[index]} /></span>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/yeu-cau-bao-gia" className="home-text-link home-process-link">
        Gửi yêu cầu báo giá <BieuTuong name="arrow" />
      </Link>
    </>
  );
}

export default async function Home() {
  const goc = await diaChiGoc();
  const [categoryRows, faqFile, banners] = await Promise.all([
    listCategories(),
    readFile(path.join(process.cwd(), "src/data/faq.json"), "utf8"),
    listBanners().catch(() => []),
  ]);
  const questions = JSON.parse(faqFile) as FAQItem[];
  const categories = categoryTree(categoryRows);

  const solutions = giaiPhap.map((item) => {
    const category = categories.find((entry) => entry.slug === item.slug)
      ?? categories.find((entry) => entry.sector_slug === item.sector);
    return { ...item, category, href: "/danh-muc/" + (category?.slug ?? item.slug) };
  });

  const tabs = await Promise.all(solutions.slice(0, 3).map(async (item) => {
    const categoryId = item.category?.id;
    const categoryIds = categoryId !== undefined
      ? categories.filter((entry) => entry.id === categoryId || entry.ancestors.includes(categoryId)).map((entry) => entry.id)
      : [];
    const products = await laySanPhamTrangChu(categoryIds);
    const field = linhVuc.find((entry) => entry.slug === item.slug);
    const groups = item.groupOrder.flatMap((id) => {
      const group = field?.groups.find((entry) => entry.id === id);
      return group ? [{
        id: group.id, name: group.name, image: group.image, href: item.href + "#" + group.id,
      }] : [];
    });
    return { id: item.slug, title: item.title, href: item.href, products, groups };
  }));

  return (
    <div className="dk-home home-supply" id="dau-trang">
      <DuLieuCauTruc duLieu={{
        "@context": "https://schema.org",
        "@type": "Store",
        "@id": `${goc}/#cua-hang`,
        name: "Đan Khuê",
        legalName: "Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê",
        url: `${goc}/`,
        logo: `${goc}/logo-dan-khue-khien.png`,
        image: `${goc}/cua-hang-dan-khue.jpg`,
        taxID: "4001342275",
        telephone: "+84989062212",
        email: "baoholaodongdankhue@gmail.com",
        address: { "@type": "PostalAddress", streetAddress: "69 Trần Thủ Độ, Phường Điện Bàn Đông", addressLocality: "Đà Nẵng", addressCountry: "VN" },
      }} />
      <TienDoCuonTrangChu />
      <main id="noi-dung" tabIndex={-1}>
        <BannerBaNganh
          nganh={solutions.slice(0, 3).map(({ slug, title, subtitle, description, image, href, icon }) => ({ slug, title, subtitle, description, image, href, icon }))}
          anhNen={banners.length ? banners.map((item) => ({ src: item.src, alt: item.title })) : [{ src: "/trang-chu-kho-hang.webp", alt: "" }]}
        />

        <nav className="dk-container home-categories" aria-label="Danh mục nổi bật">
          {solutions.slice(0, 3).map((item) => (
            <Link href={item.href} className="home-category" key={item.slug}>
              <BieuTuong name={item.icon} />
              <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
              <BieuTuong name="right" />
            </Link>
          ))}
        </nav>

        <ul className="dk-container home-benefits" aria-label="Hỗ trợ mua hàng">
          {loiIch.map(([icon, title, description]) => (
            <li key={title}><BieuTuong name={icon} /><div><strong>{title}</strong><p>{description}</p></div></li>
          ))}
        </ul>

        <section className="dk-container home-section" id="nhom-hang-chu-luc" aria-label="Ngành hàng chủ lực">
          <DaiGiaiPhap items={solutions.map(({ slug, title, description, image, href }) => ({ slug, title, description, image, href }))} />
        </section>

        <section className="dk-container home-section" id="danh-muc" aria-labelledby="home-products-title">
          <SanPhamNoiBat tabs={tabs} />
        </section>

        <section className="dk-container home-section home-partner" id="doi-tac-cung-ung" aria-labelledby="home-partner-title">
          <div className="home-partner-banner">
            <div className="home-partner-photo">
              <Image src="/trang-chu-kho-hang.webp" alt="" fill sizes="(max-width: 767px) calc(100vw - 36px), (max-width: 1514px) 56vw, 820px" />
            </div>
            <div className="home-partner-copy">
              <h2 id="home-partner-title">Giải pháp cung ứng<br /> cho doanh nghiệp</h2>
              <p>Từ đơn vị vừa và nhỏ đến doanh nghiệp lớn, Đan Khuê cung ứng trọn gói theo nhu cầu và ngân sách.</p>
              <a href="#tu-van" className="home-action home-action-inverse">Tư vấn giải pháp <BieuTuong name="arrow" /></a>
            </div>
          </div>
          <div className="home-partner-support home-desktop-content"><DanhSachHoTro /></div>
          <ThuGonTrangChu tieuDe="Đan Khuê hỗ trợ doanh nghiệp">
            <DanhSachHoTro />
          </ThuGonTrangChu>
        </section>

        <section className="dk-container home-section home-process" id="quy-trinh" aria-labelledby="home-process-title">
          <div className="home-desktop-content">
            <div className="home-section-heading">
              <h2 id="home-process-title">{tieuDeQuyTrinh}</h2>
              <p>Từ tiếp nhận yêu cầu đến hỗ trợ sau bán trên toàn quốc.</p>
            </div>
            <CacBuocBaoGia />
          </div>
          <ThuGonTrangChu tieuDe={tieuDeQuyTrinh}>
            <CacBuocBaoGia />
          </ThuGonTrangChu>
        </section>

        <section className="home-section" id="giai-phap" aria-labelledby="home-gallery-title">
          <div className="dk-container">
            <div className="home-section-heading">
              <h2 id="home-gallery-title">Đáp ứng trọn vẹn nhu cầu cung ứng</h2>
            </div>
            <AnhGiaiPhap />
          </div>
        </section>

        <GioiThieuDanKhue />
        <CauHoiThuongGap questions={questions} />
        <BaiVietTrangChu />
        <FormTuVan />
      </main>
    </div>
  );
}
