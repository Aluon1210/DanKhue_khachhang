import { useState } from "react";
import type { Product } from "./du-lieu-san-pham";
import { ProductPhoto, states, stocks } from "./bien-tap-san-pham";
import { Icon } from "./bieu-tuong";

type RowProps = {
  item: Product; token: string; selected: boolean; categories: string[]; seo: string; read: string;
  toggle: () => void; edit: () => void; feature: () => void; remove: () => void;
};

export function ProductRow({item:p,token,selected,categories,seo,read,toggle,edit,feature,remove}:RowProps) {
  const [expanded,setExpanded]=useState(false);
  const detailId="product-details-"+p.id;
  return <>
    <tr className={selected?"is-selected":undefined}>
      <td><input type="checkbox" aria-label={"Chọn "+p.name} checked={selected} onChange={toggle}/></td>
      <td><div className="catalog-identity"><span className="catalog-photo">{p.cover?<ProductPhoto url={p.cover} token={token}/>:<Icon name="box" size={24}/>}</span>
        <div><button className="catalog-name" onClick={edit}>{p.name}</button><small>{p.sku || "Chưa có SKU"}</small></div></div></td>
      <td><span className={"catalog-stock "+p.stock_status}>{stocks[p.stock_status]}</span>{p.stock_quantity!=null&&<small>{p.stock_quantity} trong kho</small>}</td>
      <td className="catalog-price">{p.pricing_mode==="quote"?"Liên hệ":<>{p.sale_price_vnd!=null&&<del>{Number(p.price_vnd).toLocaleString("vi-VN")} ₫</del>}{Number(p.sale_price_vnd??p.price_vnd).toLocaleString("vi-VN")} ₫</>}</td>
      <td className="catalog-taxonomy">{categories.join(", ") || "—"}</td>
      <td className="catalog-taxonomy">{p.tag_names?.trim() || "—"}</td>
      <td className="catalog-publication"><span className={"badge catalog-status "+p.status}>{states[p.status]}</span></td>
      <td className="catalog-feature"><button className="catalog-icon catalog-star" title={p.is_featured ? "Bỏ đánh dấu nổi bật" : "Đánh dấu nổi bật"} aria-label={"Nổi bật: "+p.name} aria-pressed={!!p.is_featured} onClick={feature}><Icon name="star"/></button></td>
      <td className="catalog-disclosure"><button className="catalog-icon catalog-expand" title={expanded ? "Thu gọn chi tiết" : "Mở chi tiết"} aria-label={"Chi tiết "+p.name} aria-expanded={expanded} aria-controls={detailId} onClick={()=>setExpanded(!expanded)}><Icon name="chevron"/></button></td>
    </tr>
    <tr id={detailId} hidden={!expanded}><td colSpan={9}><div className="catalog-details">
      <dl>{[["Danh mục",categories.join(", ")],["Thương hiệu",p.brand_name],["Thẻ",p.tag_names],["Tiêu đề SEO",p.seo_title],["SEO",seo],["Độ dễ đọc",read]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||"—"}</dd></div>)}</dl>
      <small>Mức “Đủ” của độ dễ đọc tương ứng trung bình tối đa 25 từ mỗi câu trong mô tả ngắn.</small>
      <div className="catalog-row-actions"><button onClick={edit}>Chỉnh sửa</button><button className="catalog-danger" onClick={remove}>Xóa sản phẩm</button></div>
    </div></td></tr>
  </>;
}
