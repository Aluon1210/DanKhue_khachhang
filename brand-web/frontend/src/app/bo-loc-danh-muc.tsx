"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { LinhVuc } from "./du-lieu-danh-muc";
import { chonNhom, useYeuCau } from "./kho-yeu-cau";

// Chuẩn hóa dấu tiếng Việt để tìm nhóm hàng bằng từ có dấu hoặc không dấu.
function chuanHoa(value: string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim(); }

// Kết hợp bộ lọc và tìm kiếm, giữ lựa chọn báo giá độc lập với kết quả đang hiển thị.
export default function BoLocDanhMuc({ field }: { field: LinhVuc }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Tất cả");
  const [notice, setNotice] = useState("");
  const { items, persistent } = useYeuCau();
  const filters = ["Tất cả", ...new Set(field.groups.map((group) => group.filter))];
  const words = chuanHoa(query).split(/\s+/).filter(Boolean);
  const groups = field.groups.filter((group) => (filter === "Tất cả" || group.filter === filter) && words.every((word) => chuanHoa(`${group.name} ${group.description} ${group.examples}`).includes(word)));
  const chosen = new Set(items.map((item) => item.key));

  // Xóa điều kiện lọc để người dùng quay lại danh sách đầy đủ khi không tìm thấy nhóm.
  function reset() { setQuery(""); setFilter("Tất cả"); }

  return <section className="catalog-section container" id="danh-sach" aria-labelledby="catalog-heading">
    <div className="catalog-section-heading"><div><h2 id="catalog-heading">Chọn nhóm hàng cần tìm</h2><p>Nhóm hàng từ hồ sơ Đan Khuê. Quy cách, đơn vị và tình trạng hàng sẽ được xác nhận khi báo giá.</p></div><span className="catalog-total">{field.groups.length} nhóm hàng</span></div>
    <div className="catalog-workspace">
      <aside className="catalog-filter" aria-label="Lọc nhóm hàng"><h3>Nhóm hàng</h3><div className="catalog-filter-options">{filters.map((label) => <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}<span>{label === "Tất cả" ? field.groups.length : field.groups.filter((group) => group.filter === label).length}</span></button>)}</div><div className="catalog-help"><h3>Chưa rõ mã hàng?</h3><p>Gửi ảnh, nhãn hoặc mô tả để cùng đối chiếu.</p><a href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Trao đổi qua Zalo</a></div></aside>
      <div className="catalog-results">
        <div className="catalog-search"><label htmlFor="tim-nhom-hang">Tìm trong {field.shortName.toLowerCase()}</label><div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="tim-nhom-hang" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập tên nhóm hàng hoặc nhu cầu…" maxLength={100} autoComplete="off"/></div></div>
        <div className="catalog-result-line"><p role="status">Hiển thị {groups.length}/{field.groups.length} nhóm hàng</p>{(query || filter !== "Tất cả") && <button type="button" onClick={reset}>Xóa bộ lọc</button>}</div>
        <p className="catalog-announcement" role="status">{notice}</p>
        {!persistent && <p className="catalog-warning">Trình duyệt đang chặn lưu trữ. Danh sách chỉ được giữ trong phiên mở trang này; hãy sao chép nội dung trước khi đóng.</p>}
        {groups.length ? <div className="dk-product-grid catalog-grid">{groups.map((group) => {
          const key = `${field.slug}/${group.id}`;
          const selected = chosen.has(key);
          return <article key={group.id} className={`catalog-card${selected ? " is-selected" : ""}`} id={group.id}>
            <div className={`catalog-card-image${group.photo ? " is-photo" : ""}`}><Image src={group.image} alt={`${group.name} trong hồ sơ Đan Khuê`} fill sizes="(max-width: 600px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 275px"/></div>
            <div className="catalog-card-copy"><h3>{group.name}</h3><p className="catalog-examples"><span>Loại hàng:</span> {group.examples}</p><div className="catalog-card-action"><button type="button" aria-pressed={selected} aria-label={`${selected ? "Bỏ chọn" : "Thêm vào yêu cầu"}: ${group.name}`} onClick={() => { chonNhom(key); setNotice(`${selected ? "Đã bỏ" : "Đã thêm"} ${group.name} ${selected ? "khỏi" : "vào"} yêu cầu báo giá.`); }}>{selected ? "Đã chọn · Bỏ chọn" : "Thêm vào yêu cầu"}</button></div></div>
          </article>;
        })}</div> : <div className="catalog-empty"><h3>Chưa tìm thấy nhóm phù hợp</h3><p>Thử tên ngắn hơn hoặc bỏ bộ lọc. Nếu bạn đã có ảnh hay mã hàng, Đan Khuê có thể tiếp nhận thông tin để trao đổi.</p><button className="button button-orange" type="button" onClick={reset}>Xem tất cả nhóm hàng</button><a className="text-link" href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Gửi thông tin qua Zalo</a></div>}
      </div>
    </div>
    {items.length > 0 && <div className="catalog-selection-bar"><div><strong>{items.length} nhóm đã chọn</strong><span>Có thể thêm hàng từ các danh mục khác.</span></div><Link className="button button-orange" href="/yeu-cau-bao-gia">Xem yêu cầu báo giá</Link></div>}
  </section>;
}
