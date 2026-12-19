"use client";
import {useEffect,useState} from "react";
import {listAdminVariants,saveAdminVariant,deleteAdminVariant} from "../actions";
import {assignProductSector,variantDefinitions,type Product} from "./du-lieu-san-pham";
import {sectors,sectorIds,type Sector,type Attribute} from "./linh-vuc-bien-the";
import {AttributeFields,attributeJSON} from "./thuoc-tinh-bien-the";

type Row={id:number;product_id:number;product_name:string;name:string;sku:string;attributes:string|null;unit:string|null;status:string;pricing_mode:string;price_vnd:number|null;stock_status:string;sort_order:number;is_default:number};
type ParentProduct=Pick<Product,"id"|"name"|"variant_field_slug">;
export function VariantPanel({token,productId,products,reloadProducts}:{token:string;productId?:number;products:ParentProduct[];reloadProducts?:()=>Promise<unknown>}) {
  const [rows,setRows]=useState<Row[]>([]),[definitions,setDefinitions]=useState<Attribute[]>([]);
  const [edit,setEdit]=useState<Row|null|undefined>(),[error,setError]=useState(""),[busy,setBusy]=useState(false),[version,refresh]=useState(0);
  const [selected,setSelected]=useState<Sector>(sectorIds[0]),[loading,setLoading]=useState(true);
  const [assignment,setAssignment]=useState("");
  const field=productId?(products.find(p=>p.id===productId)?.variant_field_slug??null):selected;
  const defs=definitions.filter(d=>d.field_slug===field);
  const parents=products.filter(p=>productId?p.id===productId:p.variant_field_slug===field);
  const parentIds=new Set(parents.map(p=>p.id));
  const visibleRows=rows.filter(r=>parentIds.has(r.product_id));
  const unassigned=products.filter(p=>!p.variant_field_slug);
  useEffect(()=>{
    let active=true;
    Promise.all([listAdminVariants(token,""),variantDefinitions(token)]).then(([variants,attributes])=>{
      if(active){setRows(variants as Row[]);setDefinitions(attributes);setLoading(false)}
    }).catch(()=>{if(active){setError("Không tải được dữ liệu biến thể. Vui lòng thử lại.");setLoading(false)}});
    return()=>{active=false};
  },[token,version]);
  async function change(operation:()=>Promise<unknown>){
    setBusy(true);setError("");
    try{await operation();setEdit(undefined);refresh(v=>v+1)}
    catch(e){setError(e instanceof Error?e.message:"Không thể lưu thay đổi.")}
    finally{setBusy(false)}
  }
  return <section className="sp-box variant-workspace">
    {!productId&&<nav className="variant-sectors" aria-label="Lĩnh vực sản phẩm">{sectorIds.map(id=><button type="button" key={id} aria-pressed={field===id} disabled={busy||edit!==undefined} onClick={()=>{setSelected(id);setAssignment("");setError("")}}>{sectors[id]}</button>)}</nav>}
    <div className="variant-heading"><div><h2>{field?sectors[field]:"Biến thể sản phẩm"}</h2>{!loading&&<small>{parents.length} sản phẩm · {visibleRows.length} biến thể</small>}</div>
    {edit===undefined&&<button className="admin-primary" type="button" disabled={busy||loading||!field||!parents.length||!defs.length} onClick={()=>setEdit(null)}>Thêm biến thể</button>}</div>
    {error&&<p role="alert" className="admin-error">{error} <button type="button" onClick={()=>{setError("");refresh(v=>v+1)}}>Thử lại</button></p>}
    {loading?<p role="status">Đang tải biến thể…</p>:edit===undefined?<>
    {defs.length>0&&<details className="variant-schema"><summary>Bộ thuộc tính ({defs.length})</summary><ul>{defs.map(d=><li key={d.code}>{d.label}{d.unit&&" ("+d.unit+")"}</li>)}</ul></details>}
    {visibleRows.length===0?<p className="variant-empty">{parents.length?"Chưa có biến thể.":"Chưa có sản phẩm trong lĩnh vực này."}</p>:visibleRows.map(r=><div className="sp-variant" key={r.id}><span><strong>{r.sku}</strong> · {r.name}<small>{r.product_name}</small></span><button type="button" disabled={busy} onClick={()=>setEdit(r)}>Sửa</button><button type="button" disabled={busy} onClick={()=>{if(confirm("Xóa biến thể "+r.sku+"?"))void change(()=>deleteAdminVariant(token,r.id))}}>Xóa</button></div>)}
    {productId&&!field&&<p>Chọn lĩnh vực trong phần Phân loại và lưu sản phẩm để thêm biến thể.</p>}
    {!productId&&reloadProducts&&unassigned.length>0&&<form className="variant-assign" onSubmit={e=>{e.preventDefault();void change(async()=>{await assignProductSector(token,Number(assignment),selected);await reloadProducts();setAssignment("")})}}>
      <label>Sản phẩm chưa phân lĩnh vực<select required value={assignment} onChange={e=>setAssignment(e.target.value)}><option value="">Chọn sản phẩm</option>{unassigned.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <button type="submit" disabled={!assignment||busy}>Gán vào {sectors[selected]}</button>
    </form>}</>:
    <form key={edit?.id??0} onSubmit={e=>{
      e.preventDefault();const form=new FormData(e.currentTarget);const values=Object.fromEntries(form) as Record<string,string>;
      void change(()=>saveAdminVariant(token,edit?.id??null,{...values,variant_field_slug:field??"",attributes:attributeJSON(form,defs,edit?.attributes),sort_order:String(edit?.sort_order??0),is_default:String(edit?.is_default??0)}))
    }}>
    <label>Sản phẩm<select required name="product_id" defaultValue={edit?.product_id??productId??parents[0]?.id}>{parents.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Tên biến thể<input required name="name" maxLength={180} defaultValue={edit?.name}/></label><label>SKU biến thể<input name="sku" required maxLength={80} defaultValue={edit?.sku}/></label>
    <AttributeFields defs={defs} raw={edit?.attributes}/>
    <label>Đơn vị<input name="unit" maxLength={50} defaultValue={edit?.unit??""}/></label><label>Hình thức giá<select name="pricing_mode" defaultValue={edit?.pricing_mode}><option value="quote">Theo giá sản phẩm</option><option value="fixed">Giá riêng</option></select></label>
    <label>Giá riêng (₫)<input type="number" name="price_vnd" min="1" defaultValue={edit?.price_vnd??""}/></label><label>Tồn kho<select name="stock_status" defaultValue={edit?.stock_status}><option value="on_request">Theo yêu cầu</option><option value="in_stock">Còn hàng</option><option value="out_of_stock">Hết hàng</option></select></label>
    <label>Trạng thái<select name="status" defaultValue={edit?.status}><option value="draft">Bản nháp</option><option value="published">Đã xuất bản</option><option value="archived">Lưu trữ</option></select></label>
    <button disabled={busy}>Lưu biến thể</button> <button type="button" onClick={()=>setEdit(undefined)}>Hủy</button></form>}</section>
}
