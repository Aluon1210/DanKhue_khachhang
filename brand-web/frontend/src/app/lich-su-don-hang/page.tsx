import DieuHuongChung from "../dieu-huong-chung";
import LichSuDonHang from "./lich-su-don-hang";
import "./lich-su-don-hang.css";

export default function LichSuDonHangPage() {
  return (
    <div className="order-history-page">
      <DieuHuongChung />
      <LichSuDonHang />
    </div>
  );
}
