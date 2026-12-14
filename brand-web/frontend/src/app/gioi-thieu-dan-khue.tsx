import Image from "next/image";
import BieuTuong from "./bieu-tuong-trang-chu";
import ChuyenDongKhiCuon from "./chuyen-dong-khi-cuon";
import ThuGonTrangChu from "./thu-gon-trang-chu";

const nhuCau = [
  { boPhan: "Công trường", mucDich: "Trang bị cho đội thi công vào công trình", danhSach: "Mũ, áo phản quang và giày bảo hộ cho đội thi công, bình chữa cháy cho khu làm việc." },
  { boPhan: "Nhà xưởng", mucDich: "Bổ sung đồ bảo hộ và thiết bị cho khu sản xuất", danhSach: "Găng tay, kính bảo hộ, thiết bị bảo vệ hô hấp, bình chữa cháy." },
  { boPhan: "Văn phòng", mucDich: "Bổ sung vật tư hành chính và lưu trữ hồ sơ", danhSach: "Giấy in, bút viết, bìa hồ sơ, tủ lưu trữ." },
];

const tieuDeNhuCau = "Mua theo nhu cầu của từng bộ phận";
const gioiThieuNhuCau = "Tham khảo cách lập danh sách khi trang bị công trường, bổ sung cho nhà xưởng hoặc mua định kỳ cho văn phòng.";

export default function GioiThieuDanKhue() {
  return <>
    <section className="home-section" id="nhu-cau" aria-labelledby="dk-needs-title">
      <div className="dk-container">
        <ChuyenDongKhiCuon className="home-section-heading home-desktop-content">
          <h2 id="dk-needs-title">{tieuDeNhuCau}</h2>
          <p>{gioiThieuNhuCau}</p>
        </ChuyenDongKhiCuon>
        <ThuGonTrangChu tieuDe={tieuDeNhuCau}>
          <p>{gioiThieuNhuCau}</p>
          <ul className="dk-needs-list" role="list">
            {nhuCau.map((muc) => (
              <li key={muc.boPhan}>
                <h3>{muc.boPhan}</h3>
                <dl>
                  <dt>Nhu cầu</dt>
                  <dd>{muc.mucDich}</dd>
                  <dt>Danh sách minh họa</dt>
                  <dd>{muc.danhSach}</dd>
                </dl>
              </li>
            ))}
          </ul>
        </ThuGonTrangChu>
        <ChuyenDongKhiCuon className="dk-needs-table-wrap">
          <table className="dk-needs-table">
            <thead><tr><th scope="col">Bộ phận</th><th scope="col">Nhu cầu</th><th scope="col">Danh sách minh họa</th></tr></thead>
            <tbody>{nhuCau.map((muc) => <tr key={muc.boPhan}><th scope="row">{muc.boPhan}</th><td>{muc.mucDich}</td><td>{muc.danhSach}</td></tr>)}</tbody>
          </table>
        </ChuyenDongKhiCuon>
      </div>
    </section>
    <section className="home-section" id="ve-dan-khue" aria-labelledby="dk-visit-title">
      <ChuyenDongKhiCuon className="dk-container dk-visit-grid">
        <figure className="dk-visit-photo">
          <Image src="/cua-hang-dan-khue.jpg" alt="Mặt tiền cửa hàng Đan Khuê tại Đà Nẵng" width={900} height={730} sizes="(max-width: 767px) calc(100vw - 36px), 47vw" />
          <figcaption>Cửa hàng Đan Khuê tại 69 Trần Thủ Độ, Đà Nẵng</figcaption>
        </figure>
        <div className="dk-visit-content">
          <h2 id="dk-visit-title">Xem hàng và trao đổi tại Đan Khuê</h2>
          <p className="dk-visit-company">Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê</p>
          <dl className="dk-visit-details">
            <div><dt>Địa chỉ</dt><dd>69 Trần Thủ Độ, Phường Điện Bàn Đông, TP. Đà Nẵng</dd></div>
            <div><dt>Điện thoại / Zalo</dt><dd><a href="tel:0989062212">0989 062 212</a><span aria-hidden="true"> · </span><a href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Mở Zalo</a></dd></div>
            <div><dt>Mã số thuế</dt><dd>4001342275</dd></div>
          </dl>
          <a className="home-action home-action-outline dk-visit-profile" href="/ho-so-dan-khue.pdf" target="_blank" rel="noreferrer">
            Xem hồ sơ năng lực (PDF) <BieuTuong name="arrow" />
          </a>
          <figure className="dk-visit-workshop">
            <Image src="/xuong-dong-phuc.png" alt="Xưởng may và máy thêu đồng phục Đan Khuê" width={150} height={105} sizes="150px" />
            <figcaption><strong>May và in thêu đồng phục</strong><span>Trao đổi mẫu áo, số lượng và vị trí in hoặc thêu logo.</span></figcaption>
          </figure>
        </div>
      </ChuyenDongKhiCuon>
    </section>
  </>;
}
