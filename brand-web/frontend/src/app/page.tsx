import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import Image from "next/image";
import GioiThieuDanKhue from "./gioi-thieu-dan-khue";
import DaiGiaiPhap from "./dai-giai-phap";
import FormTuVan from "./form-tu-van";
import ChuyenDongNhomHang from "./chuyen-dong-nhom-hang";
import ChuyenDongCungUng from "./chuyen-dong-cung-ung";
import CauHoiThuongGap from "./cau-hoi-thuong-gap";
import AnhBanner from "./anh-banner";
import DieuHuongChung from "./dieu-huong-chung";
import { listCategories } from "@/models/danh-muc-san-pham";
import { categoryTree } from "@/models/cay-danh-muc";
import { laySanPhamTrangChu } from "@/models/san-pham-trang-chu";
import "./gioi-thieu-dan-khue.css";

export const dynamic = "force-dynamic";
type FAQItem = { id: string; question: string; answer: string; image: string };
const money = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const categoryDetails:Record<string,{desc:string;icon:string}> = {
  "bao-ho-lao-dong":{desc:"An toàn cho người lao động",icon:"helmet"},
  "thiet-bi-vat-tu":{desc:"Vật tư, thiết bị cho vận hành",icon:"gear"},
  "van-phong-pham-tron-goi":{desc:"Giải pháp văn phòng trọn gói",icon:"layers"}
};
function Icon({name}:{name:string}) { const paths:Record<string,React.ReactNode> = {
 helmet:<><path d="M4 16v-2a8 8 0 0 1 16 0v2M2 16h20v3H2zM12 6v5M8 7l1 4m7-4-1 4"/></>, gear:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-1.87 3.24-.09-.02a1.7 1.7 0 0 0-1.8.64l-.06.08h-3.74l-.03-.1a1.7 1.7 0 0 0-1.42-1.25 1.7 1.7 0 0 0-1.57.64l-.06.08-3.24-1.87.02-.1a1.7 1.7 0 0 0-.64-1.79l-.08-.06v-3.74l.1-.03a1.7 1.7 0 0 0 1.25-1.42 1.7 1.7 0 0 0-.64-1.57l-.08-.06 1.87-3.24.1.02a1.7 1.7 0 0 0 1.79-.64l.06-.08h3.74l.03.1a1.7 1.7 0 0 0 1.42 1.25 1.7 1.7 0 0 0 1.57-.64l.06-.08 3.24 1.87-.02.1a1.7 1.7 0 0 0 .64 1.79l.08.06v3.74z"/></>, layers:<><path d="m12 3 10 6-10 6L2 9l10-6ZM2 13l10 6 10-6M2 17l10 6 10-6"/></>, shield:<><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/></>, box:<><path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7 4.8l9 5"/></>, message:<><path d="M21 11a8 8 0 0 1-8 8H7l-4 3v-5a8 8 0 1 1 18-6Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/></>, truck:<><path d="M2 5h13v11H2zM15 9h4l3 3v4h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>, head:<><path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1v-5Zm16 0h-3v6h2a1 1 0 0 0 1-1v-5ZM17 19c0 2-2 3-5 3"/></>, check:<><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>}; return <svg className="dk-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg> }
export default async function Home(){
 const [categoryRows,faqFile,products]=await Promise.all([
  listCategories(),
  readFile(path.join(process.cwd(),"src/data/faq.json"),"utf8"),
  laySanPhamTrangChu(),
 ]);
 const categories=categoryTree(categoryRows).filter(c=>c.parent_id===null);
 const questions=JSON.parse(faqFile) as FAQItem[];
 return <div className="dk-home" id="dau-trang">
 <a className="skip" href="#noi-dung">Đến nội dung chính</a>
 <DieuHuongChung />
 <main id="noi-dung"><section className="dk-hero"><AnhBanner/><div className="dk-container dk-hero-content"><p className="dk-hero-brand">ĐAN KHUÊ</p><h1>Giải pháp cung ứng B2B<br/><span>một đầu mối – toàn diện</span></h1><p className="dk-hero-description">Cung cấp bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trọn gói cho doanh nghiệp, tổ chức và dự án.</p><div className="dk-actions"><Link href="/yeu-cau-bao-gia" className="dk-button">Yêu cầu báo giá <span>→</span></Link><a className="dk-button dk-button-outline" href="#giai-phap">Tư vấn giải pháp</a></div><div className="dk-hero-benefits"><div><Icon name="shield"/><span>Đối chiếu thông tin<br/>theo nhu cầu</span></div><div><Icon name="truck"/><span>Trao đổi rõ ràng<br/>về giao nhận</span></div><div><Icon name="box"/><span>Tập hợp nhiều nhóm hàng<br/>trong một yêu cầu</span></div><div><Icon name="head"/><span>Hỗ trợ tư vấn<br/>và báo giá</span></div></div></div></section>
 <nav className="dk-categories" aria-label="Danh mục chính"><div className="dk-container row g-3">{categories.map(c=>{const detail=categoryDetails[c.sector_slug??""];return <div className="col-12 col-md-4" key={c.id}><Link href={"/danh-muc/"+c.slug} className="dk-category"><Icon name={detail?.icon??"box"}/><span><strong>{c.name}</strong>{(c.description||detail?.desc)&&<small>{c.description||detail?.desc}</small>}</span><b>›</b></Link></div>})}</div></nav>
 <section className="dk-section" id="danh-muc"><ChuyenDongNhomHang /><div className="dk-container"><div className="dk-section-heading"><h2>Sản phẩm mới cập nhật</h2><p>Thông tin sản phẩm đang được công bố trong danh mục Đan Khuê.</p></div>{products.length ? <div className="dk-db-product-grid">{products.map(product=><article className="dk-db-product" key={product.id}><Link href={`/san-pham/${product.slug}`} className="dk-db-product-image" aria-label={`Xem ${product.name}`}>{product.image_id ? <Image src={`/api/anh-san-pham/${product.image_id}`} alt={product.name} fill sizes="(max-width: 575px) 50vw, (max-width: 1199px) 33vw, 20vw"/> : <span>Chưa có hình ảnh sản phẩm</span>}</Link><div className="dk-db-product-copy"><p className="dk-db-product-sku">Mã hàng: {product.sku}</p><h3><Link href={`/san-pham/${product.slug}`}>{product.name}</Link></h3>{product.short_description && <p className="dk-db-product-description">{product.short_description}</p>}<strong className="dk-db-product-price">{product.pricing_mode === "fixed" ? product.price_vnd ? `${money.format(product.price_vnd)} ₫${product.unit ? ` / ${product.unit}` : ""}` : "Giá cần xác nhận" : "Liên hệ báo giá"}</strong><Link className="dk-text-link" href={`/san-pham/${product.slug}`} aria-label={`Xem chi tiết ${product.name}`}>Xem chi tiết <span aria-hidden="true">→</span></Link></div></article>)}</div> : <div className="dk-db-products-empty"><p>Danh mục chưa có sản phẩm được công bố.</p><Link href="/bao-gia-san-pham" className="dk-text-link">Khám phá danh mục sản phẩm <span aria-hidden="true">→</span></Link></div>}</div></section>
 <ChuyenDongCungUng /><section className="dk-value" id="doi-tac-cung-ung"><div className="dk-container"><div className="dk-section-heading"><h2>Đối tác cung ứng cùng doanh nghiệp</h2><p>Một đầu mối để bạn tập hợp nhu cầu và trao đổi về những nhóm hàng cần tìm.</p></div><div className="row g-3">{[["shield","Thông tin rõ ràng","Đối chiếu quy cách và yêu cầu trước khi lựa chọn."],["box","Nhiều nhóm hàng","Tập hợp bảo hộ, thiết bị và văn phòng phẩm."],["check","Báo giá theo nhu cầu","Trao đổi số lượng, quy cách và điều kiện cụ thể."],["head","Hỗ trợ tận tâm","Liên hệ để được hỗ trợ tìm và đối chiếu sản phẩm."]].map(v=><div className="col-12 col-sm-6 col-lg-3" key={v[1]}><div className="dk-value-card"><Icon name={v[0]}/><h3>{v[1]}</h3><p>{v[2]}</p></div></div>)}</div></div></section>
 <section className="dk-section dk-solutions" id="giai-phap"><div className="dk-container"><div className="dk-section-heading"><h2>Đáp ứng trọn vẹn nhu cầu cung ứng</h2></div><DaiGiaiPhap /></div></section>
 <section className="dk-section dk-process" id="quy-trinh"><div className="dk-container"><div className="dk-process-intro"><div><h2>Quy trình cung ứng B2B đơn giản</h2><p>Chia sẻ nhu cầu để cùng trao đổi phương án phù hợp.</p></div><Link className="dk-process-link" href="/yeu-cau-bao-gia">Gửi yêu cầu báo giá <span aria-hidden="true">→</span></Link></div><div className="dk-process-timeline"><span className="dk-process-track" aria-hidden="true" /><ol className="dk-process-steps">{[["Tiếp nhận nhu cầu","Ghi nhận danh sách, số lượng và yêu cầu."],["Trao đổi & báo giá","Đối chiếu quy cách và gửi báo giá."],["Xác nhận đơn hàng","Thống nhất sản phẩm và điều kiện mua hàng."],["Giao nhận","Trao đổi thời gian và địa điểm nhận hàng."]].map((step, index)=><li className="dk-process-step" key={step[0]}><span className="dk-process-number" aria-hidden="true"><Icon name={["box", "message", "check", "truck"][index]}/></span><h3>{step[0]}</h3><p>{step[1]}</p></li>)}</ol></div></div></section>
 <GioiThieuDanKhue />
 <CauHoiThuongGap questions={questions} />
 <FormTuVan /></main>
 <footer className="dk-footer"><div className="dk-container row g-4"><div className="col-lg-4"><Link className="dk-brand" href="/"><span className="dk-mark">ĐK</span><span>ĐAN KHUÊ<small>Giải pháp cung ứng B2B toàn diện</small></span></Link><p>Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</p></div><div className="col-6 col-lg-2"><strong>Giải pháp</strong><Link href="/danh-muc/bao-ho-lao-dong">Bảo hộ lao động</Link><Link href="/danh-muc/thiet-bi-vat-tu">Thiết bị vật tư</Link><Link href="/danh-muc/van-phong-pham">Văn phòng phẩm</Link></div><div className="col-6 col-lg-2"><strong>Về Đan Khuê</strong><a href="#ve-dan-khue">Giới thiệu</a><a href="/ho-so-dan-khue.pdf">Hồ sơ năng lực</a></div><div className="col-6 col-lg-2"><strong>Hỗ trợ</strong><a href="#cau-hoi">Câu hỏi thường gặp</a><Link href="/yeu-cau-bao-gia">Yêu cầu báo giá</Link></div><div className="col-6 col-lg-2"><strong>Liên hệ</strong><a href="tel:0989062212">0989 062 212</a><a href="mailto:baoholaodongdankhue@gmail.com">Email Đan Khuê</a></div></div><div className="dk-container dk-copyright">© Đan Khuê. Đồng hành cùng nhu cầu mua sắm của bạn.</div></footer>
 </div>}
