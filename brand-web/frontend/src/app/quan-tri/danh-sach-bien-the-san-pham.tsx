import { useId, useState } from "react";
import {
  giaTriDaChon, giaTriTheoKieu, doiTuong, nhanGiaTri, nhanThuocTinh,
  type CauHinhBienThe, type DongBienThe, type ThuocTinhSanPham,
} from "@/models/cau-hinh-bien-the";
import { doiViTri, LuuThayDoi, MoDong, NutSapXep } from "./cau-hinh-thuoc-tinh";
import { Icon } from "./bieu-tuong";
import ChonAnh, { duongDanAnhThuVien } from "./chon-anh";

function GiaTriBienThe({ axis, value, empty, label, change }: {
  axis: ThuocTinhSanPham; value: string; empty: string; label: string; change: (value: string) => void;
}) {
  return <select aria-label={label} value={value} onChange={event => change(event.target.value)}>
    <option value="">{empty}</option>
    {value && !axis.values.includes(value) && <option value={value}>{value} (giá trị cũ)</option>}
    {axis.values.map(option => <option key={option} value={option}>{nhanGiaTri(option, axis.type)}</option>)}
  </select>;
}

function AnhBienThe({ token, row, update }: { token: string; row: DongBienThe; update: (patch: Partial<DongBienThe>) => void }) {
  const [picking, setPicking] = useState(false);
  const images = row.image_ids ?? [];
  function move(index: number, offset: number) {
    const next = [...images];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ image_ids: next });
  }
  return <section className="vc-variant-gallery" aria-label={`Album ảnh ${row.name}`}>
    <div className="vc-gallery-heading"><strong>Ảnh biến thể</strong><span>{images.length} ảnh</span></div>
    <p>Ảnh đầu tiên là ảnh đại diện. Dùng các nút để sắp xếp album.</p>
    {images.length > 0 && <div className="vc-gallery-list">{images.map((image, index) => <div className="vc-gallery-image" key={image}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh lấy từ thư viện nội dung */}
      <img src={duongDanAnhThuVien(image)} alt={`${row.name}, ảnh ${index + 1}`}/>
      {index === 0 && <span className="vc-gallery-cover">Ảnh đại diện</span>}
      <div className="vc-gallery-actions">
        <button type="button" aria-label={`Đưa ảnh ${index + 1} lên trước`} disabled={index === 0} onClick={() => move(index, -1)}>←</button>
        <button type="button" aria-label={`Đưa ảnh ${index + 1} ra sau`} disabled={index === images.length - 1} onClick={() => move(index, 1)}>→</button>
        <button type="button" aria-label={`Xóa ảnh ${index + 1} khỏi biến thể`} onClick={() => update({ image_ids: images.filter(id => id !== image) })}>Xóa</button>
      </div>
    </div>)}</div>}
    <button type="button" onClick={() => setPicking(!picking)} aria-expanded={picking}>{picking ? "Đóng thư viện" : "Chọn hoặc tải thêm ảnh"}</button>
    {picking && <div className="vc-gallery-picker"><ChonAnh token={token} value="" onPick={src => {
      const match = /^\/api\/anh-mo-ta\/(\d+)$/.exec(src);
      if (match) {
        const id = Number(match[1]);
        if (!images.includes(id) && images.length < 50) update({ image_ids: [...images, id] });
      }
    }}/><small>Chọn từng ảnh trong thư viện để thêm vào album (tối đa 50 ảnh).</small></div>}
  </section>;
}

function ChiTietBienThe({ id, row, update, token }: { id: string; row: DongBienThe; update: (patch: Partial<DongBienThe>) => void; token: string }) {
  return <div className="vc-variant-fields" id={id}>
    <AnhBienThe token={token} row={row} update={update}/>
    <label>Tên biến thể<input value={row.name} maxLength={180} onChange={event => update({ name: event.target.value })}/></label>
    <label>SKU biến thể<input value={row.sku} maxLength={80} onChange={event => update({ sku: event.target.value })}/></label>
    <label>Đơn vị tính<input value={row.unit} maxLength={50} onChange={event => update({ unit: event.target.value })}/></label>
    <label>Hình thức giá<select value={row.pricing_mode} onChange={event => update({ pricing_mode: event.target.value })}>
      <option value="quote">Theo giá sản phẩm</option><option value="fixed">Giá riêng</option>
    </select></label>
    {row.pricing_mode === "fixed" &&
      <label>Giá cố định (₫)<input value={row.price_vnd} type="number" min="1" step="1" onChange={event => update({ price_vnd: event.target.value })}/></label>}
    <label>Tồn kho<select value={row.stock_status} onChange={event => update({ stock_status: event.target.value })}>
      <option value="on_request">Theo yêu cầu</option><option value="in_stock">Còn hàng</option><option value="out_of_stock">Hết hàng</option>
    </select></label>
    <label>Trạng thái<select value={row.status} onChange={event => update({ status: event.target.value })}>
      <option value="draft">Bản nháp</option><option value="published">Đã xuất bản</option><option value="archived">Lưu trữ</option>
    </select></label>
  </div>;
}

const trangThai: Record<string, string> = { draft: "Bản nháp", published: "Đã xuất bản", archived: "Lưu trữ" };
const formatGia = new Intl.NumberFormat("vi-VN");
const thieuGia = (row: DongBienThe) => !row.price_vnd || row.pricing_mode === "quote";

export default function DanhSachBienTheSanPham({ axes, rows, defaults, setDefaults, setRows, defaultName, add, generate,
  dirty, saving, save, reset, goToAttributes, token }: {
  token: string;
  axes: ThuocTinhSanPham[];
  rows: DongBienThe[];
  defaults: CauHinhBienThe["defaults"];
  setDefaults: (defaults: CauHinhBienThe["defaults"]) => void;
  setRows: (rows: DongBienThe[]) => void;
  defaultName: (attributes: unknown) => string;
  add: () => DongBienThe | undefined;
  generate: () => void;
  dirty: boolean;
  saving: boolean;
  save: () => void;
  reset: () => void;
  goToAttributes: () => void;
}) {
  const [open, setOpen] = useState<string[]>([]);
  const listId = useId();
  const [action, setAction] = useState("");
  const [price, setPrice] = useState("");
  const [bulkError, setBulkError] = useState("");
  const unpriced = rows.filter(thieuGia).length;
  const applyPrice = action === "price" || action === "unpriced";
  function apply() {
    if (applyPrice) {
      if (!Number.isSafeInteger(Number(price)) || Number(price) < 1) {
        setBulkError("Nhập số tiền nguyên dương hợp lệ.");
        return;
      }
      setRows(rows.map(row => action === "price" || thieuGia(row) ? { ...row, price_vnd: price, pricing_mode: "fixed" } : row));
    } else if (action === "delete") {
      setRows([]);
      setOpen([]);
    } else {
      setRows(rows.map(row => ({ ...row, status: action })));
    }
    setPrice("");
    setAction("");
    setBulkError("");
  }
  return <>
    {axes.length > 0 && <div className="vc-defaults">
      <strong>Giá trị mặc định</strong>
      {axes.map(axis => <label key={axis.key}>{nhanThuocTinh(axis)}
        <GiaTriBienThe axis={axis} value={defaults[axis.key] ?? ""} label={`Mặc định cho ${nhanThuocTinh(axis)}`}
          empty="Không mặc định" change={value => {
            const next = { ...defaults };
            if (value) next[axis.key] = value;
            else delete next[axis.key];
            setDefaults(next);
          }}/>
      </label>)}
    </div>}
    <div className="vc-toolbar">
      <div className="vc-row-actions">
        <button className="vc-command" type="button" disabled={!axes.length} onClick={generate}><Icon name="layers" size={16}/> Tạo các biến thể</button>
        <button type="button" disabled={!axes.length} onClick={() => { const row = add(); if (row) setOpen([...open, row.key]); }}><Icon name="plus" size={16}/> Thêm thủ công</button>
        <select aria-label="Thao tác hàng loạt" value={action} disabled={!rows.length} onChange={event => { setAction(event.target.value); setBulkError(""); }}>
          <option value="">Thao tác hàng loạt</option>
          {action === "unpriced" && <option value="unpriced">Đặt giá cho biến thể cần báo giá</option>}
          <option value="price">Đặt giá cố định cho tất cả</option>
          <option value="published">Xuất bản tất cả</option>
          <option value="draft">Chuyển tất cả về bản nháp</option>
          <option value="archived">Lưu trữ tất cả</option>
          <option value="delete">Xóa tất cả biến thể</option>
        </select>
      </div>
      <span className="vc-count" role="status">{rows.length} biến thể</span>
    </div>
    {action && rows.length > 0 && <div className="vc-bulk">
      <div className="vc-inline-fields">
        {applyPrice && <label>Giá cố định (₫)<input type="number" min="1" step="1" value={price} onChange={event => setPrice(event.target.value)}/></label>}
        {action === "delete" && <span>{rows.length} biến thể sẽ bị xóa khi bạn lưu thay đổi.</span>}
        <button type="button" onClick={apply}>Áp dụng</button>
        <button type="button" onClick={() => { setAction(""); setBulkError(""); }}>Hủy thao tác</button>
      </div>
      {bulkError && <p role="alert" className="admin-error">{bulkError}</p>}
    </div>}
    {unpriced > 0 && <div className="vc-notice">
      <span>{unpriced} biến thể đang để liên hệ báo giá hoặc chưa có giá cố định.</span>
      <button type="button" onClick={() => { setAction("unpriced"); setBulkError(""); }}>Thêm giá</button>
    </div>}
    {!axes.length && <p className="vc-empty">Chọn ít nhất một thuộc tính dùng cho biến thể. <button className="vc-link" type="button" onClick={goToAttributes}>Mở thuộc tính</button></p>}
    {axes.length > 0 && !rows.length && <p className="vc-empty">Chưa có biến thể. Bạn có thể tạo từ tất cả tổ hợp hoặc thêm từng biến thể.</p>}
    <MoDong all={rows.map(row => row.key)} open={open.filter(key => rows.some(row => row.key === key))} setOpen={setOpen}/>
    <div className="vc-list">
      {rows.map((row, index) => {
        const label = row.id ? `#${row.id}` : row.sku || "Biến thể mới";
        const expanded = open.includes(row.key);
        const detailsId = `${listId}-${row.key}`;
        const update = (patch: Partial<DongBienThe>) => setRows(rows.map(item => item.key === row.key ? { ...item, ...patch } : item));
        return <div className="vc-item" key={row.key}>
          <div className="vc-variant-head">
            <div className="vc-variant-id">
              <strong>{label}</strong>
              <small>{trangThai[row.status]}</small>
              {row.pricing_mode === "fixed" && row.price_vnd && <span>{formatGia.format(Number(row.price_vnd))} ₫</span>}
            </div>
            <div className="vc-axis-values">
              {axes.map(axis => <label key={axis.key}>{nhanThuocTinh(axis)}
                <GiaTriBienThe axis={axis} value={giaTriDaChon(row.attributes, axis.key)}
                  label={`${nhanThuocTinh(axis)} của ${label}`} empty="Chọn giá trị" change={value => {
                    const attrs = { ...(doiTuong(row.attributes) ? row.attributes : {}) };
                    if (value) attrs[axis.key] = giaTriTheoKieu(value, axis.type);
                    else delete attrs[axis.key];
                    update({ attributes: attrs, name: row.name === defaultName(row.attributes) ? defaultName(attrs) : row.name });
                  }}/>
              </label>)}
              {!axes.length && <span>{row.name}</span>}
            </div>
            <div className="vc-row-actions">
              <NutSapXep label={label} index={index} total={rows.length} move={offset => setRows(doiViTri(rows, index, offset))}/>
              <button className="vc-link vc-delete" type="button" aria-label={`Xóa biến thể ${label}`}
                onClick={() => { setRows(rows.filter(item => item.key !== row.key)); setOpen(open.filter(key => key !== row.key)); }}>Xóa</button>
              <button className="vc-link" type="button" aria-expanded={expanded} aria-controls={expanded ? detailsId : undefined} aria-label={`${expanded ? "Thu gọn" : "Chỉnh sửa"} biến thể ${label}`}
                onClick={() => setOpen(expanded ? open.filter(key => key !== row.key) : [...open, row.key])}>
                {expanded ? "Thu gọn" : "Chỉnh sửa"} <span className={expanded ? "vc-up" : undefined}><Icon name="chevron" size={14}/></span>
              </button>
            </div>
          </div>
          {expanded && <ChiTietBienThe id={detailsId} row={row} update={update} token={token}/>}
        </div>;
      })}
    </div>
    <LuuThayDoi label="Lưu thay đổi" dirty={dirty} saving={saving} save={save}
      reset={() => { reset(); setOpen([]); setAction(""); setBulkError(""); }}/>
  </>;
}
