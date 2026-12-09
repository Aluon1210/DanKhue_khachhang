"use client";
import {useEffect,useId,useRef,useState} from "react";
import Description from "./soan-mo-ta";
import {photos,productTerms,storeProduct,type Photo,type Product,type Category} from "./du-lieu-san-pham";
import {categoryTree} from "@/models/cay-danh-muc";
import {saveCategory} from "./thao-tac-danh-muc";
import type { KieuGiam } from "@/models/bao-gia";
import DuLieuBienTheSanPham from "./du-lieu-bien-the-san-pham";
import { Icon } from "./bieu-tuong";
import "./cau-hinh-bien-the.css";
import {sectors,sectorIds} from "./linh-vuc-bien-the";
type HangBacGia = {quantity_from:string;quantity_to:string;discount_type:KieuGiam;discount_value:string};
const bacGiaTrong:HangBacGia = {quantity_from:"",quantity_to:"",discount_type:"percent",discount_value:""};
export const stocks:Record<string,string>={on_request:"Theo yêu cầu",in_stock:"Còn hàng",out_of_stock:"Hết hàng"};
export const states:Record<string,string>={draft:"Bản nháp",published:"Đã xuất bản",archived:"Lưu trữ"};
export function ProductPhoto({url,token}:{url:string;token:string}){
  const [src,setSrc]=useState("");
  const internal=/^\/api\/anh-san-pham\/\d+$/.test(url);
  useEffect(()=>{if(!internal)return;let active=true,objectUrl="";fetch(url,{headers:{Authorization:"Bearer "+token}}).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{if(active){objectUrl=URL.createObjectURL(b);setSrc(objectUrl)}}).catch(()=>{});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}},[url,internal,token]);
  const shown=internal?src:url;
  return shown?<img src={shown} alt="" loading="lazy"/>:<span aria-label="Chưa có ảnh">—</span>;
}
export function ProductEditor({item,token,categories,products,close,saved}:{item:Product|null;token:string;categories:Category[];products:Product[];close:()=>void;saved:(id:number)=>Promise<void>}){
  const data=(item??{}) as Record<string,unknown>;
  const str=(key:string)=>String(data[key]??"");
  const [tab,setTab]=useState("Kiểm kê kho hàng"),[mode,setMode]=useState(item?.pricing_mode??"quote"),[kind,setKind]=useState(item?.kind??"simple"),[tracked,track]=useState(item?.stock_quantity!=null);
  const [quoteTiers,setQuoteTiers]=useState<HangBacGia[]>([...(item?.quote_tiers??[]).map(tier=>({quantity_from:String(tier.quantity_from),quantity_to:String(tier.quantity_to),discount_type:tier.discount_type,discount_value:String(tier.discount_value)})),{...bacGiaTrong}]);
  const [quoteBase,setQuoteBase]=useState(String(item?.quote_base_price_vnd??""));
  const [gallery,setGallery]=useState<Photo[]>([]),[cats,setCats]=useState(categories),[categoryName,setCategoryName]=useState(""),[parent,setParent]=useState(""),[checked,check]=useState(new Set([...(item?.category_ids??"").split(","),String(item?.category_id??"")].filter(Boolean)));
  const [error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [variantDirty, setVariantDirty] = useState(false);
  const [saveError,setSaveError]=useState<{message:string; pricing?:boolean}|null>(null);
  const saveErrorDialog=useRef<HTMLDialogElement>(null);
  const priceTab=useRef<HTMLButtonElement>(null);
  const dialogId=useId();
  useEffect(()=>{
    const dialog=saveErrorDialog.current;
    if(saveError && dialog && !dialog.open) dialog.showModal();
  },[saveError]);
  const [adding,setAdding]=useState(false);
  const [terms,setTerms]=useState<Awaited<ReturnType<typeof productTerms>>>({brand:[],tag:[]});
  const [tags,setTags]=useState(item?.tag_names??"");
  useEffect(()=>{productTerms(token).then(setTerms).catch(()=>setError("Không tải được gợi ý thương hiệu và thẻ."))},[token]);
  const tree=categoryTree(cats);
  async function addCategory() {
    const form=new FormData();
    form.set("name",categoryName);
    form.set("parent_id",parent);
    setAdding(true);
    setError("");
    try {
      const result=await saveCategory(token,null,form);
      if(!result.category){setError(result.error);return}
      const c=result.category;
      setCats(current=>[...current,c]);
      check(current=>new Set([...current,String(c.id)]));
      setCategoryName("");
    } catch {setError("Không thể thêm danh mục. Vui lòng thử lại.")}
    finally {setAdding(false)}
  }
  useEffect(()=>{if(item)photos(token,item.id).then(setGallery).catch(()=>setError("Không tải được album ảnh."))},[item,token]);
  const tabs=["Giá","Kiểm kê kho hàng","Vận chuyển","SEO","Sản phẩm liên kết","Thuộc tính", ...(kind==="variable" ? ["Các biến thể"] : [])];
  function changeKind(next: string) {
    if (variantDirty) {
      setSaveError({ message: "Lưu hoặc hủy thay đổi ở mục Thuộc tính hoặc Các biến thể trước khi đổi loại sản phẩm." });
      return;
    }
    setKind(next);
    if (next === "simple" && tab === "Các biến thể") setTab("Thuộc tính");
  }
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if (variantDirty) {
      setSaveError({ message: "Lưu hoặc hủy thay đổi ở mục Thuộc tính hoặc Các biến thể trước khi lưu sản phẩm." });
      return;
    }
    const element=e.currentTarget;const form=new FormData(element);
    if(!String(form.get("slug")).trim())form.set("slug",String(form.get("name")).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/đ/g,"d").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""));
    if(mode==="quote"){form.set("price_vnd","");form.set("sale_price_vnd","");form.set("quote_base_price_vnd",quoteBase)}else{form.set("quote_base_price_vnd","");}
    form.set("quote_tiers",JSON.stringify(mode==="quote"?quoteTiers.filter(tier=>tier.quantity_from||tier.quantity_to||tier.discount_value):[]));
    setBusy(true);
    setError("");
    try {
      const result = await storeProduct(token,item?.id??null,form);
      if ("error" in result) {
        if (result.pricing) setTab(tabs[0]);
        setSaveError({message:result.error, pricing:result.pricing});
        return;
      }
      await saved(result.id);
      for (const input of element.querySelectorAll<HTMLInputElement>("input[type=file]")) input.value="";
    } catch {
      setSaveError({message:"Không thể xác nhận kết quả lưu. Vui lòng kiểm tra lại danh sách sản phẩm trước khi lưu lần nữa."});
    } finally {
      setBusy(false);
    }
  }
  function field(label:string,key:string,max:number,type="text"){return <label>{label}<input name={key} type={type} maxLength={max} defaultValue={str(key)}/></label>}
  function updateQuoteTier(index:number,patch:Partial<HangBacGia>){
    setQuoteTiers(current=>{
      const next=current.map((tier,row)=>row===index?{...tier,...patch}:tier);
      const last=next[next.length-1];
      if(last.quantity_from&&last.quantity_to&&last.discount_value)next.push({...bacGiaTrong});
      return next;
    });
  }
  function removeQuoteTier(index:number){
    setQuoteTiers(current=>{
      const next=current.filter((_,row)=>row!==index);
      if(!next.length||next[next.length-1].quantity_from||next[next.length-1].quantity_to||next[next.length-1].discount_value)next.push({...bacGiaTrong});
      return next;
    });
  }
  return <><header className="admin-top"><h1>{item?"Chỉnh sửa sản phẩm":"Thêm sản phẩm mới"}</h1><button onClick={() => { if (!variantDirty || confirm("Rời trang và bỏ thay đổi biến thể chưa lưu?")) close(); }}>Danh sách sản phẩm</button></header>
    <dialog
      ref={saveErrorDialog}
      className="sp-save-dialog"
      role="alertdialog"
      aria-labelledby={dialogId+"-title"}
      aria-describedby={dialogId+"-message"}
      onClose={()=>{
        if(saveError?.pricing) priceTab.current?.focus();
        setSaveError(null);
      }}
    >
      <h2 id={dialogId+"-title"}>Không lưu được sản phẩm</h2>
      <p id={dialogId+"-message"}>{saveError?.message}</p>
      <form method="dialog">
        <button className="admin-primary" type="submit">{saveError?.pricing?"Sửa giá":"Đóng"}</button>
      </form>
    </dialog>
    {error&&<p className="admin-error" role="alert">{error}</p>}<form className="sp-layout" onSubmit={submit}>
    <div className="sp-stack"><section className="sp-box">
      <label>Tên sản phẩm<input className="sp-title" required name="name" maxLength={220} defaultValue={item?.name}/></label>
      <label>Đường dẫn sau /san-pham/<input name="slug" placeholder="Tạo từ tên khi lưu" maxLength={240} defaultValue={item?.slug}/></label>
      {item?.status==="published" && item.slug && (
        <a className="sp-product-link" href={`/san-pham/${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener">
          Xem trang sản phẩm
        </a>
      )}
    </section>
    <Description token={token} name="description" value={str("description")} label="Mô tả sản phẩm"/>
    <section className="sp-box sp-product-data" aria-labelledby={`${dialogId}-product-data`}>
    <div className="sp-data-heading">
      <h2 id={`${dialogId}-product-data`}><Icon name="layers" size={22}/> Dữ liệu sản phẩm</h2>
      <label>Loại sản phẩm
        <select name="product_type" value={kind} onChange={e=>changeKind(e.target.value)}>
          <option value="simple">Sản phẩm đơn giản</option>
          <option value="variable">Sản phẩm có biến thể</option>
        </select>
      </label>
    </div>
    <div className="sp-data"><nav aria-label="Mục dữ liệu sản phẩm">{tabs.map(t=><button ref={t===tabs[0]?priceTab:null} type="button" aria-pressed={t===tab} key={t} onClick={()=>setTab(t)}>{t}</button>)}</nav><div className="sp-data-content">
    <div hidden={tab!==tabs[0]}><label>Hình thức giá<select name="pricing_mode" value={mode} onChange={e=>setMode(e.target.value)}><option value="quote">Liên hệ báo giá</option><option value="fixed">Giá niêm yết</option></select></label>{mode==="fixed"?<>{field("Giá niêm yết (₫)","price_vnd",16,"number")}{field("Giá khuyến mãi (₫)","sale_price_vnd",16,"number")}</>:<section className="sp-quote-pricing"><label>Giá làm căn cứ báo giá (₫)<input name="quote_base_price_vnd" type="number" min="1" step="1" value={quoteBase} onChange={e=>setQuoteBase(e.target.value)}/></label><p>Giá nền được dùng để tính đơn giá theo số lượng; sản phẩm chỉ xuất hiện trong bảng báo giá tự tính sau khi được xuất bản và có giá nền.</p><div className="sp-quote-tiers"><table><thead><tr><th scope="col">Khoảng số lượng</th><th scope="col">Mức giảm</th><th scope="col">Cách giảm</th></tr></thead><tbody>{quoteTiers.map((tier,index)=><tr key={index}><td><div className="sp-tier-range"><label><span className="visually-hidden">Từ số lượng, bậc {index+1}</span><input aria-label={`Từ số lượng, bậc ${index+1}`} type="number" min="1" max="999999" step="1" placeholder="Từ" value={tier.quantity_from} onChange={e=>updateQuoteTier(index,{quantity_from:e.target.value})}/><span>đến</span><input aria-label={`Đến số lượng, bậc ${index+1}`} type="number" min="1" max="999999" step="1" placeholder="Đến" value={tier.quantity_to} onChange={e=>updateQuoteTier(index,{quantity_to:e.target.value})}/></label></div></td><td><label><span className="visually-hidden">Mức giảm, bậc {index+1}</span><input aria-label={`Mức giảm, bậc ${index+1}`} type="number" min={tier.discount_type==="amount"?"1":"0.01"} step={tier.discount_type==="amount"?"1":"0.01"} placeholder="Nhập mức giảm" value={tier.discount_value} onChange={e=>updateQuoteTier(index,{discount_value:e.target.value})}/></label></td><td><div className="sp-tier-discount"><label><span className="visually-hidden">Kiểu giảm, bậc {index+1}</span><select aria-label={`Kiểu giảm, bậc ${index+1}`} value={tier.discount_type} onChange={e=>updateQuoteTier(index,{discount_type:e.target.value==="amount"?"amount":"percent"})}><option value="percent">Phần trăm (%)</option><option value="amount">Số tiền (₫)</option></select></label><button type="button" disabled={index===quoteTiers.length-1&&!tier.quantity_from&&!tier.quantity_to&&!tier.discount_value} aria-label={`Xóa bậc ${index+1}`} onClick={()=>removeQuoteTier(index)}>Xóa</button></div></td></tr>)}</tbody></table></div><p>Mức giảm tiền tính trên mỗi sản phẩm. Bậc số lượng không chồng lấn; số lượng ngoài các bậc dùng giá nền, không giảm.</p></section>}</div>
    <div hidden={tab!==tabs[1]}><label>Mã SKU<input name="sku" maxLength={80} defaultValue={str("sku")} onInvalid={()=>setTab(tabs[1])} required/></label>{field("GTIN, UPC, EAN hoặc ISBN","gtin",32)}{field("Đơn vị tính","unit",50)}
    <label>Tình trạng hàng<select name="stock_status" defaultValue={item?.stock_status}>{Object.entries(stocks).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
    <label><input type="checkbox" checked={tracked} onChange={e=>track(e.target.checked)}/> Theo dõi số lượng tồn</label>{tracked&&field("Số lượng tồn","stock_quantity",10,"number")}<label><input type="checkbox" name="sold_individually" defaultChecked={!!data.sold_individually}/> Bán riêng lẻ</label></div>
    <div hidden={tab!==tabs[2]}>{field("Quy cách vận chuyển","shipping_note",500)}</div><div hidden={tab!==tabs[3]}>{field("Tiêu đề SEO","seo_title",70)}{field("Mô tả tìm kiếm","meta_description",160)}</div>
    {kind === "simple" && <div className="sp-attribute-panel" hidden={tab!=="Thuộc tính"}><label>Thuộc tính và giá trị<textarea rows={5} name="catalog_attributes" placeholder="Kích cỡ: S, M, L" defaultValue={str("catalog_attributes")}/></label><p>Mỗi dòng nhập một thuộc tính theo dạng tên thuộc tính: giá trị.</p></div>}
    {kind === "variable" && <div hidden={tab!=="Thuộc tính" && tab!=="Các biến thể"}>
      <DuLieuBienTheSanPham item={item} token={token} tab={tab} setTab={setTab} onDirty={setVariantDirty} disabled={busy}/>
    </div>}
    <div hidden={tab!=="Sản phẩm liên kết"}><label>Sản phẩm liên kết<select multiple name="related_ids" defaultValue={str("related_ids").split(",")}>{products.filter(p=>p.id!==item?.id).map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label></div></div></div></section>
    <Description token={token} name="short_description" label="Mô tả ngắn của sản phẩm" value={str("short_description")}/></div>
    <aside className="sp-stack"><section className="sp-box"><h2>Xuất bản</h2><label>Trạng thái<select name="status" defaultValue={item?.status}>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label><input type="checkbox" name="is_featured" defaultChecked={!!item?.is_featured}/> Sản phẩm nổi bật</label><button className="admin-primary" disabled={busy}>{busy?"Đang lưu…":"Lưu sản phẩm"}</button></section>
    <section className="sp-box"><h2>Danh mục sản phẩm</h2>
      <input type="hidden" name="primary_category" value={item?.category_id??""}/>
      {tree.map(c=><label key={c.id}><input type="checkbox" name="categories" value={c.id} checked={checked.has(String(c.id))} onChange={e=>{const next=new Set(checked);if(e.target.checked)next.add(String(c.id));else next.delete(String(c.id));check(next)}}/> {"— ".repeat(c.ancestors.length)}{c.name}</label>)}
      <details><summary>Thêm danh mục mới</summary>
        <label>Tên danh mục<input maxLength={160} value={categoryName} onChange={e=>setCategoryName(e.target.value)}/></label>
        <label>Danh mục cha<select value={parent} onChange={e=>setParent(e.target.value)}><option value="">Không có</option>{tree.map(c=><option key={c.id} value={c.id}>{"— ".repeat(c.ancestors.length)}{c.name}</option>)}</select></label>
        <button type="button" disabled={adding||!categoryName.trim()} onClick={addCategory}>{adding?"Đang thêm…":"Thêm danh mục"}</button>
      </details></section>
    <section className="sp-box"><h2>Phân loại</h2><label>Lĩnh vực chủ lực<select name="variant_field_slug" defaultValue={item?.variant_field_slug??""}><option value="">Theo danh mục đã chọn</option>{sectorIds.map(id=><option key={id} value={id}>{sectors[id]}</option>)}</select></label>
      {!item&&<p>Nếu chỉ chọn lĩnh vực, sản phẩm mới sẽ được gán vào danh mục của lĩnh vực đó.</p>}
      <label>Thương hiệu<input name="brand_name" maxLength={160} list="thuong-hieu-da-co" defaultValue={str("brand_name")}/></label>
      <datalist id="thuong-hieu-da-co">{terms.brand.map(t=><option key={t.name} value={t.name}/>)}</datalist>
      <label>Thẻ (phân cách bằng dấu phẩy)<input name="tag_names" maxLength={500} value={tags} onChange={e=>setTags(e.target.value)}/></label>
      {!!terms.tag.length&&<label>Thêm thẻ có sẵn<select value="" onChange={e=>setTags([...new Set([...tags.split(",").map(s=>s.trim()).filter(Boolean),e.target.value])].join(", "))}><option value="">Chọn thẻ</option>{terms.tag.map(t=><option key={t.name}>{t.name}</option>)}</select></label>}
    </section>
    {[true,false].map(cover=><section className="sp-box sp-media" key={String(cover)}><h2>{cover?"Ảnh sản phẩm":"Album hình ảnh sản phẩm"}</h2>{gallery.filter(p=>!!p.is_cover===cover).map(p=><label key={p.id}><ProductPhoto url={p.image_url} token={token}/><input name="remove_photo" type="checkbox" value={p.id}/> Xóa khi lưu</label>)}<label>{cover?"Chọn ảnh đại diện":"Thêm ảnh thư viện"}<input type="file" accept="image/jpeg,image/png,image/webp" name={cover?"cover":"gallery"} multiple={!cover}/></label><small>Tổng ảnh mới tối đa 4 MB mỗi lần lưu.</small></section>)}</aside></form></>;
}
