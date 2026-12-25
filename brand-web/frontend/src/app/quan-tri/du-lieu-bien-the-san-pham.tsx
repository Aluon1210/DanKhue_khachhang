import { useCallback, useEffect, useState } from "react";
import {
  cacTruc, giaTriDaChon, nhanGiaTri, tachGiaTri, taoToHop, MAX_BIEN_THE_MOI,
  type CauHinhBienThe, type DongBienThe, type DuLieuBienThe, type GiaTriBienThe,
} from "@/models/cau-hinh-bien-the";
import CauHinhThuocTinh, { maNhapMoi, type ThuocTinhNhap } from "./cau-hinh-thuoc-tinh";
import DanhSachBienTheSanPham from "./danh-sach-bien-the-san-pham";
import { taiCauHinhBienThe, luuCauHinhBienThe, themGiaTriDungChung } from "./thao-tac-bien-the";
import type { Attribute } from "./linh-vuc-bien-the";
import type { Product } from "./du-lieu-san-pham";

export default function DuLieuBienTheSanPham({ item, token, tab, setTab, onDirty, disabled }: {
  item: Product | null;
  token: string;
  tab: string;
  setTab: (tab: string) => void;
  onDirty: (dirty: boolean) => void;
  disabled: boolean;
}) {
  const productId = item?.kind === "variable" ? item.id : null;
  const field = item?.variant_field_slug;
  const [saved, setSaved] = useState<DuLieuBienThe | null>(null);
  const [attributes, setAttributes] = useState<ThuocTinhNhap[]>([]);
  const [rows, setRows] = useState<DongBienThe[]>([]);
  const [defaults, setDefaults] = useState<CauHinhBienThe["defaults"]>({});
  const [loading, setLoading] = useState(Boolean(productId));
  const [busy, setBusy] = useState<"save" | "term" | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const attrDirty = saved !== null && JSON.stringify(attributes) !== JSON.stringify(saved.config.attributes);
  const rowsDirty = saved !== null && (JSON.stringify(rows) !== JSON.stringify(saved.rows) ||
    JSON.stringify(defaults) !== JSON.stringify(saved.config.defaults));

  const sync = useCallback((data: DuLieuBienThe) => {
    setSaved(data);
    setAttributes(data.config.attributes);
    setRows(data.rows);
    setDefaults(data.config.defaults);
  }, []);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    taiCauHinhBienThe(token, productId).then(result => {
      if (!active) return;
      if ("error" in result) setError(result.error ?? "");
      else sync(result.data);
    }).catch(() => {
      if (active) setError("Không tải được dữ liệu biến thể. Vui lòng thử lại.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, productId, field, version, sync]);

  useEffect(() => {
    onDirty(attrDirty || rowsDirty || busy !== null);
    return () => onDirty(false);
  }, [attrDirty, rowsDirty, busy, onDirty]);

  if (!productId || !item) return <p className="vc-empty">Lưu sản phẩm với loại “Sản phẩm có biến thể” để thiết lập thuộc tính và biến thể.</p>;
  const editingAttributes = tab === "Thuộc tính";
  const axes = cacTruc(saved?.config.attributes ?? []);
  const name = item.name;
  const sku = item.sku;

  function defaultName(raw: unknown) {
    const options = axes.flatMap(axis => {
      const value = giaTriDaChon(raw, axis.key);
      return value ? [nhanGiaTri(value, axis.type)] : [];
    }).join(" · ");
    if (!options) return name.slice(0, 180);
    const suffix = options.slice(0, 140);
    return `${name.slice(0, 177 - suffix.length)} · ${suffix}`;
  }

  function newRow(config: Record<string, GiaTriBienThe>): DongBienThe {
    const key = maNhapMoi();
    return {
      id: null, key, name: defaultName(config), sku: `${sku.slice(0, 67)}-${key.slice(0, 12).toUpperCase()}`,
      attributes: config, unit: "", pricing_mode: "quote", price_vnd: "", status: "draft",
      stock_status: "on_request", is_default: false, sort_order: 0, image_ids: [],
    };
  }

  function stage(combinations: Record<string, GiaTriBienThe>[]) {
    if (rows.filter(row => row.id === null).length + combinations.length > MAX_BIEN_THE_MOI) {
      setError("Chỉ có thể thêm tối đa 200 biến thể mỗi lần lưu.");
      return [];
    }
    const fresh = combinations.map(newRow);
    setRows([...rows, ...fresh]);
    setError("");
    return fresh;
  }

  function generate() {
    try {
      const combinations = taoToHop(axes, rows);
      if (!combinations.length) setNotice("Mọi tổ hợp đã có trong danh sách.");
      else if (stage(combinations).length) setNotice(`Đã thêm ${combinations.length} tổ hợp vào danh sách. Lưu thay đổi để giữ các biến thể mới.`);
    } catch (error) {
      setNotice("");
      setError((error as Error).message);
    }
  }

  async function save() {
    if (!saved || !productId) return;
    setBusy("save");
    setNotice("");
    setError("");
    try {
      const result = await luuCauHinhBienThe(token, productId, saved.revision, editingAttributes
        ? { kind: "attributes", attributes: attributes.map(({ text, ...attr }) => ({ ...attr, values: text === undefined ? attr.values : tachGiaTri(text) })) }
        : { kind: "variations", defaults, rows });
      if ("error" in result) setError(result.error ?? "");
      else {
        sync(result.data);
        setNotice(editingAttributes ? "Đã lưu thuộc tính." : "Đã lưu biến thể.");
      }
    } catch {
      setError("Không xác nhận được kết quả lưu. Tải lại dữ liệu biến thể để kiểm tra.");
    } finally { setBusy(null); }
  }

  async function createTerm(def: Attribute, value: string) {
    if (!saved) return false;
    setBusy("term");
    setError("");
    setNotice("");
    try {
      const result = await themGiaTriDungChung(token, def.field_slug, def.code, value);
      if ("error" in result) {
        setError(result.error ?? "");
        return false;
      }
      setSaved({ ...saved, definitions: saved.definitions.map(item => item.code === def.code ? result.data : item) });
      setAttributes(current => current.map(attr => attr.key === def.code ? { ...attr, values: [...new Set([...attr.values, value.trim()])] } : attr));
      setNotice("Đã thêm giá trị vào bộ thuộc tính dùng chung.");
      return true;
    } catch {
      setError("Không thể tạo giá trị dùng chung. Vui lòng thử lại.");
      return false;
    } finally { setBusy(null); }
  }

  function reload() {
    if ((attrDirty || rowsDirty) && !confirm("Bỏ các thay đổi chưa lưu và tải lại dữ liệu biến thể?")) return;
    setLoading(true);
    setError("");
    setNotice("");
    setVersion(current => current + 1);
  }

  return <div className="vc-panel" onKeyDown={event => {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement && event.target.type !== "checkbox") event.preventDefault();
  }}>
    {notice && <p className="vc-feedback" role="status">{notice}</p>}
    {error && <div className="vc-feedback vc-feedback-error" role="alert">{error} <button type="button" className="vc-link" onClick={reload}>Tải lại dữ liệu</button></div>}
    {loading ? <p className="vc-empty" role="status">Đang tải thuộc tính và biến thể…</p> : saved &&
      <fieldset className="vc-editor-fields" disabled={busy !== null || disabled} aria-busy={busy !== null}>
        <legend className="visually-hidden">{editingAttributes ? "Thuộc tính sản phẩm" : "Các biến thể sản phẩm"}</legend>
        {editingAttributes ? rowsDirty
          ? <p className="vc-empty">Bạn có biến thể chưa lưu. <button type="button" className="vc-link" onClick={() => setTab("Các biến thể")}>Quay lại các biến thể</button></p>
          : <CauHinhThuocTinh attributes={attributes} definitions={saved.definitions} change={setAttributes} createTerm={createTerm}
            dirty={attrDirty} saving={busy === "save"} save={() => void save()} reset={() => { setAttributes(saved.config.attributes); setError(""); setNotice(""); }}/>
          : attrDirty
            ? <p className="vc-empty">Lưu thuộc tính trước khi tạo hoặc chỉnh sửa biến thể. <button type="button" className="vc-link" onClick={() => setTab("Thuộc tính")}>Quay lại thuộc tính</button></p>
            : <DanhSachBienTheSanPham token={token} axes={axes} rows={rows} defaults={defaults} setRows={setRows} setDefaults={setDefaults}
              add={() => { setNotice(""); return stage([{}])[0]; }} generate={generate} defaultName={defaultName}
              dirty={rowsDirty} saving={busy === "save"} save={() => void save()} reset={() => { setRows(saved.rows); setDefaults(saved.config.defaults); setError(""); setNotice(""); }}
              goToAttributes={() => setTab("Thuộc tính")}/>}
      </fieldset>}
  </div>;
}
