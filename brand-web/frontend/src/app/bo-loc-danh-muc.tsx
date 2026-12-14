"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { LinhVuc } from "./du-lieu-danh-muc";
import { chonNhom, useYeuCau } from "./kho-yeu-cau";
import TheSanPham, { LuoiSanPham } from "./the-san-pham";

function TieuDeBoLoc() {
  return <>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
      <circle cx="8.5" cy="7" r="2.5" />
      <circle cx="15.5" cy="17" r="2.5" />
    </svg>
    Nhóm hàng
  </>;
}

// Lọc theo nhóm, giữ lựa chọn báo giá độc lập với kết quả đang hiển thị.
export default function BoLocDanhMuc({ field }: { field: LinhVuc }) {
  const [filter, setFilter] = useState("Tất cả");
  const [expanded, setExpanded] = useState(false);
  const filterToggle = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState("");
  const { items, persistent } = useYeuCau();
  const filters = ["Tất cả", ...new Set(field.groups.map((group) => group.filter))];
  const groups = filter === "Tất cả" ? field.groups : field.groups.filter((group) => group.filter === filter);
  const chosen = new Set(items.map((item) => item.key));

  function closeFilter() {
    setExpanded(false);
    filterToggle.current?.focus({ preventScroll: true });
  }

  return <section className="catalog-section container" id="danh-sach" aria-labelledby="catalog-heading" onKeyDown={(event) => {
    if (expanded && event.key === "Escape") closeFilter();
  }}>
    <div className="catalog-section-heading">
      <div>
        <h2 id="catalog-heading">Chọn nhóm hàng cần tìm</h2>
        <p>Nhóm hàng từ hồ sơ Đan Khuê. Quy cách, đơn vị và tình trạng hàng sẽ được xác nhận khi báo giá.</p>
      </div>
      <span className="catalog-total">{field.groups.length} nhóm hàng</span>
      <button
        className="catalog-filter-toggle"
        type="button"
        ref={filterToggle}
        aria-label={`Lọc nhóm hàng, đang chọn ${filter}`}
        aria-expanded={expanded}
        aria-controls="catalog-filter-options"
        onClick={() => setExpanded((open) => !open)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>
    </div>
    <div className="catalog-workspace">
      <aside className="catalog-filter" aria-label="Lọc nhóm hàng" data-expanded={expanded}>
        <fieldset>
          <legend><TieuDeBoLoc /></legend>
          <div className="catalog-filter-options" id="catalog-filter-options">
            {filters.map((label) => {
              const count = label === "Tất cả" ? field.groups.length : field.groups.filter((group) => group.filter === label).length;
              return (
                <label key={label}>
                  <input
                    type="radio" name="nhom-hang" value={label} checked={filter === label}
                    onChange={() => setFilter(label)}
                    onClick={(event) => {
                      // Giữ danh sách mở khi dùng phím mũi tên để duyệt nhóm.
                      if (expanded && event.detail > 0) closeFilter();
                    }}
                  />
                  <span>{label}</span>
                  <span className="catalog-filter-count">{count}<span className="visually-hidden"> nhóm hàng</span></span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="catalog-help"><h3>Chưa rõ mã hàng?</h3><p>Gửi ảnh, nhãn hoặc mô tả để cùng đối chiếu.</p><a href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Trao đổi qua Zalo</a></div>
      </aside>
      <div className="catalog-result-line">
        <p role="status">Hiển thị {groups.length}/{field.groups.length} nhóm hàng</p>
        {filter !== "Tất cả" && <button type="button" onClick={() => setFilter("Tất cả")}>Xóa bộ lọc</button>}
      </div>
      <div className="catalog-results">
        <p className="catalog-announcement" role="status">{notice}</p>
        {!persistent && <p className="catalog-warning">Trình duyệt đang chặn lưu trữ. Danh sách chỉ được giữ trong phiên mở trang này; hãy sao chép nội dung trước khi đóng.</p>}
        {groups.length ? <LuoiSanPham>{groups.map((group) => {
          const key = `${field.slug}/${group.id}`;
          const selected = chosen.has(key);
          return (
            <TheSanPham
              key={group.id} id={group.id} name={group.name} image={group.image}
              description={group.examples} selected={selected}
              action={selected ? "Đã chọn · Bỏ chọn" : "Thêm vào yêu cầu"}
              onToggle={() => {
                chonNhom(key);
                setNotice(`${selected ? "Đã bỏ" : "Đã thêm"} ${group.name} ${selected ? "khỏi" : "vào"} yêu cầu báo giá.`);
              }}
            />
          );
        })}</LuoiSanPham> : <div className="catalog-empty"><h3>Chưa có nhóm hàng</h3><p>Nếu bạn đã có ảnh hay mã hàng, hãy gửi cho Đan Khuê để cùng đối chiếu.</p><a className="text-link" href="https://zalo.me/0989062212" target="_blank" rel="noreferrer">Gửi thông tin qua Zalo</a></div>}
      </div>
    </div>
    {items.length > 0 && <div className="catalog-selection-bar"><div><strong>{items.length} nhóm đã chọn</strong><span>Có thể thêm hàng từ các danh mục khác.</span></div><Link className="button button-orange" href="/yeu-cau-bao-gia">Xem yêu cầu báo giá</Link></div>}
  </section>;
}
