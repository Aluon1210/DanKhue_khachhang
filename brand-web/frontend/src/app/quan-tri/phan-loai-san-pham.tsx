"use client";
import Link from "next/link";
import { useEffect,useState,type FormEvent } from "react";
import { addAttribute,addProductTerm,deleteAttribute,deleteProductTerm,productTerms,updateAttribute,updateProductTerm,variantDefinitions } from "./du-lieu-san-pham";
import { sectors,sectorIds,type Attribute,type Sector } from "./linh-vuc-bien-the";
import { sections } from "./dieu-huong";
import "./danh-muc-san-pham.css";

type Section = "thuong-hieu"|"the"|"thuoc-tinh";
const types={text:"Văn bản",option:"Danh sách lựa chọn",integer:"Số nguyên",decimal:"Số thập phân",boolean:"Có / Không"};

// Quản lý nhãn dùng trong biểu mẫu sản phẩm và thuộc tính dùng khi thêm biến thể.
export function ProductClassification({section,token}:{section:Section;token:string}) {
  const attributes=section==="thuoc-tinh",kind=section==="thuong-hieu"?"brand":"tag";
  const title=sections[section],label=title.toLocaleLowerCase("vi");
  const [terms,setTerms]=useState<{name:string;total:number}[]>([]);
  const [defs,setDefs]=useState<Attribute[]>([]);
  const [sector,setSector]=useState<Sector>(sectorIds[0]);
  const [type,setType]=useState("text");
  const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
  const [error,setError]=useState(""),[notice,setNotice]=useState("");
  const [editingTerm,setEditingTerm]=useState<string|null>(null);
  const [editingTermName,setEditingTermName]=useState("");
  const [editingAttribute,setEditingAttribute]=useState<Attribute|null>(null);
  useEffect(()=>{
    let active=true;
    const read=attributes?variantDefinitions(token).then(rows=>{if(active)setDefs(rows)}):productTerms(token).then(rows=>{if(active)setTerms(rows[kind])});
    read.catch(()=>{if(active)setError("Không tải được danh sách.")}).finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[attributes,kind,token]);
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element=event.currentTarget,form=new FormData(element);
    const name=String(form.get("label")??"").trim();
    setError("");setNotice("");setBusy(true);
    try {
      if(!attributes&&terms.some(t=>t.name===name)){setError("Tên này đã có trong danh sách.");return}
      const problem=attributes?await addAttribute(token,form):await addProductTerm(token,kind,name);
      if(problem){setError(problem);return}
      if(attributes)setDefs(await variantDefinitions(token));else setTerms((await productTerms(token))[kind]);
      element.reset();setType("text");setNotice("Đã thêm "+label+" “"+name+"”.");
    } catch {setError("Không thể lưu. Hãy kiểm tra kết nối và thử lại.")}
    finally {setBusy(false)}
  }

  async function editTerm(oldName:string) {
    if(!editingTermName.trim()) { setError("Tên nhãn không được để trống."); return; }
    setBusy(true);setError("");setNotice("");
    try {
      const problem=await updateProductTerm(token,kind,oldName,editingTermName);
      if(problem){setError(problem);return}
      setTerms((await productTerms(token))[kind]);
      setEditingTerm(null);setEditingTermName("");
      setNotice("Đã cập nhật "+label+".");
    } catch {setError("Không thể cập nhật. Hãy kiểm tra kết nối và thử lại.");}
    finally {setBusy(false)}
  }

  async function removeTerm(name:string) {
    if(!window.confirm(`Xóa ${label} “${name}”? ${kind==="brand"?"Sản phẩm đang dùng thương hiệu này sẽ bỏ thông tin thương hiệu.":"Thẻ này sẽ được gỡ khỏi tất cả sản phẩm."}`))return;
    setBusy(true);setError("");setNotice("");
    try {
      await deleteProductTerm(token,kind,name);
      setTerms((await productTerms(token))[kind]);
      setNotice("Đã xóa "+label+".");
    } catch {setError("Không thể xóa "+label+".");}
    finally {setBusy(false)}
  }

  async function editAttribute(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!editingAttribute)return;
    setBusy(true);setError("");setNotice("");
    try {
      const problem=await updateAttribute(token,editingAttribute.field_slug,editingAttribute.code,new FormData(event.currentTarget));
      if(problem){setError(problem);return}
      setDefs(await variantDefinitions(token));
      setEditingAttribute(null);
      setNotice("Đã cập nhật thuộc tính.");
    } catch {setError("Không thể cập nhật thuộc tính.");}
    finally {setBusy(false)}
  }

  async function removeAttribute(definition:Attribute) {
    if(!window.confirm(`Xóa thuộc tính “${definition.label}”? Thuộc tính sẽ ẩn khỏi biểu mẫu và danh sách biến thể.`))return;
    setBusy(true);setError("");setNotice("");
    try {
      const problem=await deleteAttribute(token,definition.field_slug,definition.code);
      if(problem){setError(problem);return}
      setDefs(await variantDefinitions(token));
      setNotice("Đã xóa thuộc tính.");
    } catch {setError("Không thể xóa thuộc tính.");}
    finally {setBusy(false)}
  }
  const fieldDefs=defs.filter(d=>d.field_slug===sector);
  return <section className="taxonomy"><h1>{title}</h1>{error&&<p className="admin-error" role="alert">{error}</p>}{notice&&<p className="admin-notice" role="status">{notice}</p>}
    <div className="taxonomy-layout"><form onSubmit={save} className="taxonomy-editor"><h2>Thêm {label}</h2><fieldset disabled={busy||loading}>
      {attributes&&<label>Lĩnh vực<select name="sector" value={sector} onChange={e=>setSector(e.target.value as Sector)}>{sectorIds.map(id=><option key={id} value={id}>{sectors[id]}</option>)}</select></label>}
      <label>Tên {label}<input name="label" required maxLength={160}/></label>
      {attributes&&<><label>Kiểu dữ liệu<select name="type" value={type} onChange={e=>setType(e.target.value)}>{Object.entries(types).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
      {type==="option"&&<label>Giá trị lựa chọn (mỗi dòng một giá trị)<textarea required name="options" rows={4} maxLength={32000}/></label>}</>}
      <div><button className="taxonomy-primary">Thêm {label}</button></div>
    </fieldset></form>
    <div className="taxonomy-list"><h2>{attributes?sectors[sector]:"Danh sách "+label}</h2>
      {loading?<p role="status">Đang tải…</p>:<div className="taxonomy-scroll"><table><thead><tr><th>Tên {label}</th><th>{attributes?"Kiểu dữ liệu":"Sản phẩm"}</th><th>Thao tác</th></tr></thead>
      <tbody>{attributes?fieldDefs.map(d=>editingAttribute?.code===d.code?<tr key={d.code}><td><form id={"edit-attribute-"+d.code} onSubmit={editAttribute}>
        <input name="label" required maxLength={160} defaultValue={editingAttribute.label}/>
        {editingAttribute.data_type==="option"&&<textarea name="options" required rows={3} maxLength={32000} defaultValue={editingAttribute.allowed_values.join("\n")} aria-label="Giá trị lựa chọn"/>}
        </form></td><td><select form={"edit-attribute-"+d.code} name="type" value={editingAttribute.data_type} onChange={e=>setEditingAttribute({...editingAttribute,data_type:e.target.value as Attribute["data_type"]})}>
          {Object.entries(types).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select></td><td><div className="taxonomy-row-actions"><button type="submit" form={"edit-attribute-"+d.code} disabled={busy}>Lưu</button><button type="button" disabled={busy} onClick={()=>setEditingAttribute(null)}>Hủy</button></div></td></tr>:<tr key={d.code}><td>{d.label}</td><td>{types[d.data_type]}</td><td><div className="taxonomy-row-actions"><button type="button" disabled={busy} onClick={()=>setEditingAttribute({...d})}>Sửa</button><button type="button" className="taxonomy-danger" disabled={busy} onClick={()=>void removeAttribute(d)}>Xóa</button></div></td></tr>):terms.map(t=>editingTerm===t.name?<tr key={t.name}><td><input aria-label={"Tên "+label+" mới"} required maxLength={160} value={editingTermName} onChange={e=>setEditingTermName(e.target.value)}/></td><td><Link aria-label={"Sản phẩm có "+label+" "+t.name} href={"/quan-tri?muc=san-pham&"+section+"="+encodeURIComponent(t.name)}>{t.total}</Link></td><td><div className="taxonomy-row-actions"><button type="button" disabled={busy} onClick={()=>void editTerm(t.name)}>Lưu</button><button type="button" disabled={busy} onClick={()=>{setEditingTerm(null);setEditingTermName("")}}>Hủy</button></div></td></tr>:<tr key={t.name}><td>{t.name}</td><td><Link aria-label={"Sản phẩm có "+label+" "+t.name} href={"/quan-tri?muc=san-pham&"+section+"="+encodeURIComponent(t.name)}>{t.total}</Link></td><td><div className="taxonomy-row-actions"><button type="button" disabled={busy} onClick={()=>{setEditingTerm(t.name);setEditingTermName(t.name)}}>Sửa</button><button type="button" className="taxonomy-danger" disabled={busy} onClick={()=>void removeTerm(t.name)}>Xóa</button></div></td></tr>)}</tbody></table>
      {!(attributes?fieldDefs:terms).length&&<p className="taxonomy-empty">Chưa có {label}.</p>}</div>}
    </div></div></section>;
}
