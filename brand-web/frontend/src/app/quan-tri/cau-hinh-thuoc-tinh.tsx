import { useId, useState } from "react";
import { MAX_THUOC_TINH, nhanGiaTri, nhanThuocTinh, tachGiaTri, type ThuocTinhSanPham } from "@/models/cau-hinh-bien-the";
import type { Attribute } from "./linh-vuc-bien-the";
import { Icon } from "./bieu-tuong";

export type ThuocTinhNhap = ThuocTinhSanPham & { text?: string };

export function maNhapMoi() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
}

export function doiViTri<T>(items: T[], index: number, offset: number) {
  const next = [...items];
  [next[index], next[index + offset]] = [next[index + offset], next[index]];
  return next;
}

export function NutSapXep({ label, index, total, move }: {
  label: string; index: number; total: number; move: (offset: number) => void;
}) {
  return <span className="vc-order">
    <button type="button" aria-label={`Đưa ${label} lên`} title="Đưa lên" disabled={index === 0} onClick={() => move(-1)}>
      <span className="vc-up"><Icon name="chevron" size={14}/></span>
    </button>
    <button type="button" aria-label={`Đưa ${label} xuống`} title="Đưa xuống" disabled={index === total - 1} onClick={() => move(1)}>
      <Icon name="chevron" size={14}/>
    </button>
  </span>;
}

export function MoDong({ all, open, setOpen }: {
  all: string[]; open: string[]; setOpen: (keys: string[]) => void;
}) {
  return all.length > 0 && <span className="vc-toggle-all">
    <button className="vc-link" type="button" disabled={all.every(key => open.includes(key))} onClick={() => setOpen(all)}>Mở tất cả</button>
    <button className="vc-link" type="button" disabled={!open.length} onClick={() => setOpen([])}>Thu gọn</button>
  </span>;
}

export function LuuThayDoi({ label, dirty, saving, save, reset }: {
  label: string; dirty: boolean; saving: boolean; save: () => void; reset: () => void;
}) {
  return <div className="vc-footer">
    {dirty && !saving && <span>Chưa lưu thay đổi</span>}
    <div className="vc-row-actions">
      <button className="vc-link" type="button" disabled={!dirty || saving} onClick={reset}>Hủy thay đổi</button>
      <button className="admin-primary" type="button" disabled={!dirty || saving} onClick={save}>
        {saving ? "Đang lưu…" : label}
      </button>
    </div>
  </div>;
}

function GiaTriDungChung({ attr, definition, update, createTerm }: {
  attr: ThuocTinhNhap; definition: Attribute | undefined; update: (patch: Partial<ThuocTinhNhap>) => void;
  createTerm: (def: Attribute, value: string) => Promise<boolean>;
}) {
  const [creating, setCreating] = useState(false);
  const [term, setTerm] = useState("");
  const options = [...new Set([...(attr.type === "boolean" ? ["true", "false"] : definition?.allowed_values ?? []), ...attr.values])];
  async function add() {
    if (definition && await createTerm(definition, term)) {
      setTerm("");
      setCreating(false);
    }
  }
  return <div className="vc-values">
    <fieldset className="vc-choices">
      <legend>Giá trị của {nhanThuocTinh(attr)}</legend>
      {options.length ? options.map(value => <label key={value} className="vc-choice">
        <input type="checkbox" checked={attr.values.includes(value)} onChange={event =>
          update({ values: event.target.checked ? [...attr.values, value] : attr.values.filter(item => item !== value) })}/>
        {nhanGiaTri(value, attr.type)}
      </label>) : <span>Chưa có giá trị dùng chung.</span>}
    </fieldset>
    <div className="vc-row-actions">
      <button type="button" disabled={!options.length || options.every(value => attr.values.includes(value))} onClick={() => update({ values: options })}>Chọn tất cả</button>
      <button type="button" disabled={!attr.values.length} onClick={() => update({ values: [] })}>Bỏ chọn</button>
      {definition && ["option", "text"].includes(definition.data_type) &&
        <button type="button" aria-expanded={creating} onClick={() => setCreating(!creating)}>Tạo giá trị dùng chung</button>}
    </div>
    {creating && <div className="vc-inline-fields">
      <label>Giá trị dùng chung mới<input maxLength={160} value={term} onChange={event => setTerm(event.target.value)}/></label>
      <button type="button" disabled={!term.trim()} onClick={() => void add()}>Thêm giá trị</button>
    </div>}
  </div>;
}

export default function CauHinhThuocTinh({ attributes, definitions, change, createTerm, dirty, saving, save, reset }: {
  attributes: ThuocTinhNhap[];
  definitions: Attribute[];
  change: (attributes: ThuocTinhNhap[]) => void;
  createTerm: (def: Attribute, value: string) => Promise<boolean>;
  dirty: boolean;
  saving: boolean;
  save: () => void;
  reset: () => void;
}) {
  const [open, setOpen] = useState<string[]>([]);
  const listId = useId();
  const choices = definitions.filter(definition => !attributes.some(attr => attr.key === definition.code));
  const canAdd = attributes.length < MAX_THUOC_TINH;
  function add(def?: Attribute) {
    const key = def?.code ?? `tuy_chinh_${maNhapMoi()}`;
    change([...attributes, {
      key, label: def?.label ?? "", global: def?.field_slug ?? null, type: def?.data_type ?? "text",
      values: [], unit: def?.unit ?? null, visible: true, variation: true,
    }]);
    setOpen([...open, key]);
  }
  return <>
    <div className="vc-toolbar">
      <div className="vc-row-actions">
        <button className="vc-command" type="button" disabled={!canAdd} onClick={() => add()}><Icon name="plus" size={16}/> Thêm thuộc tính</button>
        <select aria-label="Thêm thuộc tính dùng chung" value="" disabled={!canAdd || !choices.length}
          onChange={event => { const def = choices.find(item => item.code === event.target.value); if (def) add(def); }}>
          <option value="">Thêm thuộc tính dùng chung</option>
          {choices.map(def => <option key={def.code} value={def.code}>{nhanThuocTinh(def)}</option>)}
        </select>
      </div>
      <MoDong all={attributes.map(attr => attr.key)} open={open} setOpen={setOpen}/>
    </div>
    {!attributes.length && <p className="vc-empty">Thêm thuộc tính như kích cỡ, màu sắc hoặc chất liệu. Mỗi thuộc tính dùng cho biến thể cần ít nhất một giá trị.</p>}
    <div className="vc-list">
      {attributes.map((attr, index) => {
        const label = nhanThuocTinh(attr) || "Thuộc tính mới";
        const expanded = open.includes(attr.key);
        const detailsId = `${listId}-${attr.key}`;
        const values = attr.text === undefined ? attr.values : tachGiaTri(attr.text);
        const definition = definitions.find(def => def.code === attr.key && def.field_slug === attr.global);
        const update = (patch: Partial<ThuocTinhNhap>) => change(attributes.map(item => item.key === attr.key ? {...item, ...patch} : item));
        return <div className="vc-item" key={attr.key}>
          <div className="vc-item-head">
            <button className="vc-item-title" type="button" aria-expanded={expanded} aria-controls={expanded ? detailsId : undefined} onClick={() =>
              setOpen(expanded ? open.filter(key => key !== attr.key) : [...open, attr.key])}>
              <span className={expanded ? "vc-up" : undefined}><Icon name="chevron" size={16}/></span>
              <span className="vc-item-copy">
                <span><strong>{label}</strong>{attr.global && <small>Dùng chung</small>}</span>
                {!expanded && <span className="vc-item-preview">
                  {values.length ? `${values.length} giá trị` : "Chưa có giá trị"}{attr.variation && " · Dùng cho biến thể"}
                </span>}
              </span>
            </button>
            <NutSapXep label={label} index={index} total={attributes.length} move={offset => change(doiViTri(attributes, index, offset))}/>
            <button className="vc-link vc-delete" type="button" aria-label={`Xóa thuộc tính ${label}`}
              onClick={() => { change(attributes.filter(item => item.key !== attr.key)); setOpen(open.filter(key => key !== attr.key)); }}>Xóa</button>
          </div>
          {expanded && <div className="vc-attribute-fields" id={detailsId}>
            <div>
              {attr.global ? <p className="vc-global-name">Tên thuộc tính <strong>{label}</strong></p>
                : <label>Tên thuộc tính<input value={attr.label} maxLength={160} onChange={event => update({ label: event.target.value })}/></label>}
              <label className="vc-check"><input type="checkbox" checked={attr.visible} onChange={event => update({ visible: event.target.checked })}/> Hiển thị trên trang sản phẩm</label>
              <label className="vc-check"><input type="checkbox" checked={attr.variation} onChange={event => update({ variation: event.target.checked })}/> Dùng để tạo biến thể</label>
            </div>
            {attr.global && ["option", "text", "boolean"].includes(attr.type)
              ? <GiaTriDungChung attr={attr} definition={definition} update={update} createTerm={createTerm}/>
              : <label className="vc-values">Giá trị
                <textarea rows={3} value={attr.text ?? attr.values.join(" | ")} onChange={event => update({ text: event.target.value })}/>
                <small>Ngăn cách các giá trị bằng dấu | hoặc xuống dòng.</small>
              </label>}
          </div>}
        </div>;
      })}
    </div>
    <LuuThayDoi label="Lưu thuộc tính" dirty={dirty} saving={saving} save={save} reset={reset}/>
  </>;
}
