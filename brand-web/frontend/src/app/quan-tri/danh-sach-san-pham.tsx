"use client";
import Link from "next/link";
import {useSearchParams,useRouter} from "next/navigation";
import {categoryTree} from "@/models/cay-danh-muc";
import {useCallback,useEffect,useState} from "react";
import {catalogue,feature,type Product,type Category} from "./du-lieu-san-pham";
import {ProductEditor,stocks,states} from "./bien-tap-san-pham";
import {ProductRow} from "./dong-san-pham";
import {Icon} from "./bieu-tuong";
import {VariantPanel} from "./quan-ly-bien-the";
import {deleteAdminContent} from "../actions";
import "./san-pham.css";

const grades=["Chưa có","Cần bổ sung","Đủ"];
function score(a:unknown,b:unknown){return Number(!!a)+Number(!!b)}
function readability(p:Product){
  const content=(p.short_description??"").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ");
  const words=content.trim().split(/\s+/).filter(Boolean);
  if(!words.length)return 0;
  const sentences=content.split(/[.!?\n]+/).filter(s=>s.trim());
  return words.length/Math.max(1,sentences.length)<=25?2:1;
}
function categoriesOf(p:Product){return [...new Set([p.category_id,...(p.category_ids??"").split(",").map(Number)].filter(Boolean))]}
export default function Products({token,access,loading,variants=false,create=false}:{token:string;access:boolean;loading:boolean;variants?:boolean;create?:boolean}){
  const router=useRouter();
  const [items,setItems]=useState<Product[]>([]),[categories,setCats]=useState<Category[]>([]),[editing,edit]=useState<Product|null|undefined>(create?null:undefined),[error,setError]=useState(""),[notice,setNotice]=useState(""),[pending,setPending]=useState(true);
  const params=useSearchParams();
  const initialCategory=params.get("danh-muc")||"";
  const [syncError,setSyncError]=useState(""),[filters,filter]=useState<Record<string,string>>({category:initialCategory,brand:params.get("thuong-hieu")||"",tag:params.get("the")||""}),[page,setPage]=useState(1),[sort,order]=useState(""),[selected,select]=useState<number[]>([]);
  const load=useCallback(async()=>{const result=await catalogue(token);setItems(result.items);setCats(result.categories);return result.items},[token]);
  const [showFilters,setShowFilters]=useState(!!(initialCategory||filters.brand||filters.tag));
  useEffect(()=>{
    if(!access)return;
    let active=true;
    catalogue(token).then(({items,categories})=>{
      if(active){setItems(items);setCats(categories)}
    }).catch(()=>{
      if(active)setError("Không tải được danh sách sản phẩm.");
    }).finally(()=>{
      if(active)setPending(false);
    });
    return()=>{active=false};
  },[access,token]);
  useEffect(()=>{
    if(!access||pending||editing!==undefined||variants)return;
    let active=true,fetching=false;
    const refresh=async()=>{
      if(!active||fetching||document.visibilityState!=="visible")return;
      fetching=true;
      try{
        const result=await catalogue(token);
        if(active){setItems(result.items);setCats(result.categories);setSyncError("")}
      }catch{
        if(active)setSyncError("Không thể đồng bộ danh sách sản phẩm. Kiểm tra kết nối mạng.");
      }finally{fetching=false}
    };
    const timer=window.setInterval(()=>void refresh(),5000);
    document.addEventListener("visibilitychange",refresh);
    return()=>{active=false;window.clearInterval(timer);document.removeEventListener("visibilitychange",refresh)};
  },[access,editing,pending,token,variants]);
  async function action(fn:()=>Promise<unknown>,msg:string){setError("");try{await fn();await load();select([]);setNotice(msg)}catch(e){setError(e instanceof Error?e.message:"Không thể cập nhật sản phẩm.")}}
  function change(k:string,v:string){filter({...filters,[k]:v});setPage(1);select([])}
  function dropdown(k:string,label:string,opts:[string,string][]){return <label>{label}<select className="form-select" value={filters[k]??""} onChange={e=>change(k,e.target.value)}><option value="">Tất cả</option>{opts.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>}
  function clear(){filter({});setPage(1);select([])}
  if(loading)return <p>Đang kiểm tra tài khoản…</p>;
  if(!access)return <><header className="admin-top"><h1>{variants?"Biến thể sản phẩm":"Sản phẩm"}</h1></header><div className="admin-message"><h2>Cần quyền quản trị sản phẩm</h2><Link href="/tai-khoan">Đăng nhập bằng tài khoản nhân viên</Link></div></>;
  const tree=categoryTree(categories);
  const rootOf=new Map(tree.map(c=>[c.id,String(c.ancestors[0]??c.id)]));
  const filtered=items.filter(p=>{
    const assigned=categoriesOf(p);
    const fields={group:assigned.map(id=>id&&rootOf.get(id)),category:assigned.map(String),kind:[p.kind],stock:[p.stock_status],brand:[p.brand_name],tag:(p.tag_names??"").split(",").map(t=>t.trim()),status:[p.status],seo:[grades[score(p.seo_title,p.meta_description)]],read:[grades[readability(p)]]};
    return Object.entries(fields).every(([k,values])=>!filters[k]||values.includes(filters[k]))&&[p.name,p.sku,p.tag_names].join(" ").toLocaleLowerCase().includes((filters.search??"").toLocaleLowerCase());
  });
  if(sort)filtered.sort((a,b)=>(sort.startsWith("name")?a.name.localeCompare(b.name,"vi"):(a.sale_price_vnd??a.price_vnd??0)-(b.sale_price_vnd??b.price_vnd??0))*(sort.endsWith("-")?-1:1));
  const pages=Math.max(1,Math.ceil(filtered.length/20)),current=Math.min(page,pages),rows=filtered.slice((current-1)*20,current*20);
  const gradeOptions=grades.map(g=>[g,g] as [string,string]);
  return <div className="sp-admin">{notice&&<p className="admin-notice" role="status">{notice}</p>}{error&&<p className="admin-error" role="alert">{error}</p>}{syncError&&<p className="admin-error" role="alert">{syncError}</p>}
    {variants?<><header className="admin-top"><div><h1>Quản lý biến thể</h1><p>Chọn lĩnh vực để quản lý SKU và thuộc tính của từng sản phẩm.</p></div></header><VariantPanel token={token} products={items} reloadProducts={load}/></>:editing!==undefined && pending?<p role="status">Đang tải biểu mẫu sản phẩm…</p>:editing!==undefined?<ProductEditor key={editing?.id??0} item={editing} token={token} categories={categories} products={items} close={()=>{if(create)router.push("/quan-tri?muc=san-pham");else edit(undefined);setNotice("")}} saved={async id=>{const updated=await load();edit(updated.find(p=>p.id===id));setNotice("Đã lưu sản phẩm.")}}/>:
    <><header className="admin-top">
      <h1>Sản phẩm</h1>
      <Link className="btn admin-primary" href="/quan-tri?muc=them-san-pham"><Icon name="plus"/> Thêm sản phẩm mới</Link>
    </header>
    <section className="admin-list catalog-list" aria-label="Danh sách sản phẩm">
      <div className="catalog-toolbar">
        <div className="catalog-tabs" role="group" aria-label="Lọc theo trạng thái">
          {[["","Tất cả"],...Object.entries(states)].map(([value,label])=><button key={value} type="button" aria-pressed={(filters.status||"")===value} onClick={()=>change("status",value)}>{label}<span>{pending?"…":value?items.filter(p=>p.status===value).length:items.length}</span></button>)}
        </div>
        <div className="catalog-actions">
          <label className="catalog-search"><Icon name="search"/><input className="form-control" aria-label="Tìm sản phẩm" type="search" value={filters.search??""} placeholder="Tìm theo tên, SKU hoặc thẻ" onChange={e=>change("search",e.target.value)}/></label>
          <button className="btn catalog-filter-toggle" aria-expanded={showFilters} aria-controls="catalog-filter-fields" onClick={()=>setShowFilters(!showFilters)}><Icon name="filter"/> Bộ lọc {Object.entries(filters).filter(([k,v])=>k!=="status"&&k!=="search"&&k!=="group"&&v).length || ""}</button>
        </div>
      </div>
      <div className="catalog-tools">
        <div className="catalog-group-tabs" role="group" aria-label="Lọc theo danh mục gốc">{tree.filter(c=>!c.ancestors.length).map(c=><button key={c.id} type="button" aria-pressed={filters.group===String(c.id)} onClick={()=>change("group",filters.group===String(c.id)?"":String(c.id))}>{c.name}</button>)}</div>
        {Object.values(filters).some(Boolean)&&<button className="btn catalog-reset" onClick={clear}>Xóa bộ lọc</button>}
      </div>
      <div className={"collapse"+(showFilters?" show":"")} id="catalog-filter-fields"><div className="catalog-fields">{dropdown("status","Trạng thái",Object.entries(states))}
        {dropdown("tag","Thẻ",[...new Set(items.flatMap(p=>(p.tag_names??"").split(",").map(t=>t.trim()).filter(Boolean)))].map(t=>[t,t]))}
        {dropdown("category","Danh mục",tree.map(c=>[String(c.id),"— ".repeat(c.ancestors.length)+c.name]))}{dropdown("kind","Loại sản phẩm",[["simple","Đơn giản"],["variable","Có biến thể"]])}{dropdown("stock","Tồn kho",Object.entries(stocks))}{dropdown("brand","Thương hiệu",[...new Set(items.map(p=>p.brand_name).filter((b):b is string=>!!b))].map(b=>[b,b]))}{dropdown("seo","SEO",gradeOptions)}{dropdown("read","Độ dễ đọc",gradeOptions)}
      </div></div>
      {selected.length>0&&<div className="sp-bulk">Đã chọn {selected.length}<button onClick={()=>void action(()=>Promise.all(selected.map(id=>feature(token,id,true))),"Đã đánh dấu nổi bật.")}>Đánh dấu nổi bật</button></div>}
      <div className="admin-table-wrap table-responsive"><table className="table align-middle catalog-table">
        <thead><tr><th><input type="checkbox" aria-label="Chọn cả trang" checked={rows.length>0&&rows.every(p=>selected.includes(p.id))} onChange={e=>select(e.target.checked?rows.map(p=>p.id):[])}/></th>
        <th aria-sort={sort==="name"?"ascending":sort==="name-"?"descending":"none"}><button onClick={()=>order(sort==="name"?"name-":"name")}>Sản phẩm <Icon name="sort" size={14}/></button></th><th>Tồn kho</th>
        <th aria-sort={sort==="price"?"ascending":sort==="price-"?"descending":"none"}><button onClick={()=>order(sort==="price"?"price-":"price")}>Giá bán <Icon name="sort" size={14}/></button></th>
        <th className="catalog-taxonomy" scope="col">Danh mục</th><th className="catalog-taxonomy" scope="col">Thẻ</th>
        <th scope="col">Trạng thái</th><th scope="col">Nổi bật</th><th scope="col"><span className="visually-hidden">Chi tiết</span></th></tr></thead>
        <tbody>{rows.map(p=><ProductRow key={p.id} item={p} token={token} selected={selected.includes(p.id)} categories={categories.filter(c=>categoriesOf(p).includes(c.id)).map(c=>c.name)} seo={grades[score(p.seo_title,p.meta_description)]} read={grades[readability(p)]}
          toggle={()=>select(selected.includes(p.id)?selected.filter(id=>id!==p.id):[...selected,p.id])}
          edit={()=>{edit(p);setNotice("")}} feature={()=>void action(()=>feature(token,p.id,!p.is_featured),"Đã cập nhật trạng thái nổi bật.")}
          remove={()=>{if(confirm("Xóa vĩnh viễn sản phẩm "+p.name+" cùng ảnh và biến thể?"))void action(()=>deleteAdminContent(token,"products",p.id),"Đã xóa sản phẩm.")}}/>)}</tbody>
      </table></div>
      {!error&&!rows.length&&<div className="admin-empty" role="status">{pending?"Đang tải sản phẩm…":Object.values(filters).some(Boolean)?<>Không tìm thấy sản phẩm. <button onClick={clear}>Xóa bộ lọc</button></>:"Chưa có sản phẩm trong danh mục."}</div>}
      <footer className="admin-pagination"><span>{filtered.length ? ((current-1)*20+1)+"–"+Math.min(current*20,filtered.length)+" trên " : ""}{filtered.length} sản phẩm</span><div><button disabled={current===1} onClick={()=>{setPage(current-1);select([])}}>Trước</button><strong>{current} / {pages}</strong><button disabled={current===pages} onClick={()=>{setPage(current+1);select([])}}>Sau</button></div></footer>
    </section></>}</div>
}
