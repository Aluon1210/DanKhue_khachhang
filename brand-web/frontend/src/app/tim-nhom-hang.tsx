"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { linhVuc } from "./du-lieu-danh-muc";
import { useCart } from "./gio-hang";

// Bỏ dấu để khách có thể tìm tên và mô tả nhóm hàng bằng tiếng Việt có dấu hoặc không dấu.
function chuanHoa(noiDung: string) {
  return noiDung.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
}

// Lọc các nhóm hàng đã đối chiếu hồ sơ và dẫn khách đến đúng nhóm trong danh mục.
export default function TimNhomHang() {
  const [tuKhoa, datTuKhoa] = useState("");
  const { items, add } = useCart();
  const [tuKhoaDaNhap, datTuKhoaDaNhap] = useState("");
  const [dangTim, datDangTim] = useState(false);
  useEffect(() => {
    datDangTim(true);
    const timer = window.setTimeout(() => { datTuKhoaDaNhap(tuKhoa); datDangTim(false); }, 180);
    return () => window.clearTimeout(timer);
  }, [tuKhoa]);
  const tuCanTim = chuanHoa(tuKhoaDaNhap).split(/\s+/).filter(Boolean);
  const ketQua = linhVuc.flatMap((linhVucHang) => linhVucHang.groups.map((nhom) => ({ ...nhom, linhVucHang })))
    .filter((nhom) => tuCanTim.every((tu) => chuanHoa(`${nhom.name} ${nhom.description} ${nhom.examples} ${nhom.linhVucHang.name}`).includes(tu)));
  return <section className="tim-hang" aria-labelledby="tieu-de-tim-hang">
    <h1 id="tieu-de-tim-hang">Tìm nhóm hàng</h1>
    <p>Tìm trong các nhóm hàng từ hồ sơ Đan Khuê. Nếu đã có mã hoặc thông số cụ thể, bạn có thể gửi để được đối chiếu.</p>
    <label htmlFor="tu-khoa-tim-hang">Tên nhóm hàng hoặc nhu cầu</label>
    <div className="tim-hang-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.4 15.4 4.2 4.2"/></svg><input id="tu-khoa-tim-hang" type="search" value={tuKhoa} onChange={(event) => datTuKhoa(event.target.value)} placeholder="Ví dụ: giày bảo hộ, giấy in…" maxLength={100} aria-describedby="tim-hang-goi-y" />{tuKhoa && <button type="button" className="tim-hang-xoa" onClick={() => datTuKhoa("")} aria-label="Xóa từ khóa tìm kiếm">×</button>}</div>
    <p id="tim-hang-goi-y" className="tim-hang-so-luong" role="status" aria-live="polite">{dangTim ? "Đang tìm…" : tuKhoa.trim() ? `Tìm thấy ${ketQua.length} nhóm hàng` : `Đang hiển thị ${ketQua.length} nhóm hàng`}</p>
    {ketQua.length ? <div className="dk-product-grid tim-hang-luoi">{ketQua.map((nhom) => <article key={`${nhom.linhVucHang.slug}/${nhom.id}`} className="tim-hang-muc">
      <Link href={`/danh-muc/${nhom.linhVucHang.slug}#${nhom.id}`} className="tim-hang-anh" tabIndex={-1} aria-hidden="true"><Image src={nhom.image} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 275px" /></Link>
      <div><p>{nhom.linhVucHang.name}</p><h2><Link href={`/danh-muc/${nhom.linhVucHang.slug}#${nhom.id}`}>{nhom.name}</Link></h2><p>{nhom.examples}</p><div className="tim-hang-actions"><Link href={`/danh-muc/${nhom.linhVucHang.slug}#${nhom.id}`} className="text-link">Xem nhóm hàng</Link><button type="button" className="tim-hang-them" onClick={() => add({id:`${nhom.linhVucHang.slug}/${nhom.id}`,name:nhom.name,href:`/danh-muc/${nhom.linhVucHang.slug}#${nhom.id}`,image:nhom.image})}>{items.some(item=>item.id===`${nhom.linhVucHang.slug}/${nhom.id}`)?"Đã thêm":"Thêm vào giỏ"}</button></div></div>
    </article>)}</div> : <div className="tim-hang-rong"><h2>Chưa tìm thấy nhóm phù hợp</h2><p>Thử từ ngắn hơn hoặc gửi mã, hình ảnh và mô tả để trao đổi.</p><button type="button" onClick={() => datTuKhoa("")}>Xem tất cả nhóm hàng</button> <Link className="text-link" href="/#bao-gia">Gửi nhu cầu báo giá</Link></div>}
  </section>;
}
