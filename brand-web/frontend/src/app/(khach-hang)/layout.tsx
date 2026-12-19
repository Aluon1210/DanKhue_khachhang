import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ChuyenDongKhiCuon from "../chuyen-dong-khi-cuon";
import DieuHuongChung from "../dieu-huong-chung";
import "./khung-khach-hang.css";

const giaiPhap = [
  ["bao-ho-lao-dong", "Bảo hộ lao động"],
  ["trang-phuc-dong-phuc", "Đồng phục"],
  ["van-phong-pham-tron-goi", "Văn phòng phẩm"],
  ["thiet-bi-vat-tu", "Thiết bị vật tư"],
] as const;

function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  return <>
    <div className="dk-footer-wide"><strong>{title}</strong>{children}</div>
    <details className="dk-footer-fold"><summary>{title}</summary>{children}</details>
  </>;
}

export default function KhungKhachHang({ children }: { children: ReactNode }) {
  return (
    <div className="dk-site">
      <a className="skip" href="#noi-dung">Đến nội dung chính</a>
      <DieuHuongChung />
      <ChuyenDongKhiCuon>{children}</ChuyenDongKhiCuon>
      <footer className="dk-footer">
        <div className="dk-container dk-footer-grid">
          <div>
            <Link className="dk-brand" href="/">
              <Image className="dk-logo" src="/logo-dan-khue-khien.png" alt="" width={44} height={44} />
              ĐAN KHUÊ
            </Link>
            <p>Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</p>
          </div>
          <FooterGroup title="Giải pháp">{giaiPhap.map(([slug, title]) => <Link key={slug} href={`/danh-muc/${slug}`}>{title}</Link>)}</FooterGroup>
          <FooterGroup title="Về Đan Khuê"><Link href="/#ve-dan-khue">Giới thiệu</Link><a href="/ho-so-dan-khue.pdf">Hồ sơ năng lực</a></FooterGroup>
          <FooterGroup title="Hỗ trợ"><Link href="/bai-viet">Bài viết</Link><Link href="/#cau-hoi">Câu hỏi thường gặp</Link><Link href="/yeu-cau-bao-gia">Yêu cầu báo giá</Link></FooterGroup>
          <div>
            <strong>Liên hệ</strong>
            <a href="tel:0989062212">Điện thoại: 0989 062 212</a>
            <a href="mailto:baoholaodongdankhue@gmail.com">Email: baoholaodongdankhue@gmail.com</a>
            <a href="https://zalo.me/0989062212" target="_blank" rel="noopener noreferrer">Zalo: 0989 062 212</a>
          </div>
        </div>
        <div className="dk-container dk-copyright">© Đan Khuê</div>
      </footer>
    </div>
  );
}
