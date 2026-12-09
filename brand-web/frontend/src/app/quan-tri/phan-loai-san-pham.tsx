"use client";
import Link from "next/link";
import { useEffect,useState,type FormEvent } from "react";
import { addAttribute,addProductTerm,productTerms,variantDefinitions } from "./du-lieu-san-pham";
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
      {loading?<p role="status">Đang tải…</p>:<div className="taxonomy-scroll"><table><thead><tr><th>Tên {label}</th><th>{attributes?"Kiểu dữ liệu":"Sản phẩm"}</th></tr></thead>
      <tbody>{attributes?fieldDefs.map(d=><tr key={d.code}><td>{d.label}</td><td>{types[d.data_type]}</td></tr>):terms.map(t=><tr key={t.name}><td>{t.name}</td><td><Link aria-label={"Sản phẩm có "+label+" "+t.name} href={"/quan-tri?muc=san-pham&"+section+"="+encodeURIComponent(t.name)}>{t.total}</Link></td></tr>)}</tbody></table>
      {!(attributes?fieldDefs:terms).length&&<p className="taxonomy-empty">Chưa có {label}.</p>}</div>}
    </div></div></section>;
}
