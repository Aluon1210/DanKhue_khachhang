"use server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/co-so-du-lieu";
import { getAccount } from "@/app/actions";
import { listCategories } from "@/models/danh-muc-san-pham";
import type { Category } from "@/models/cay-danh-muc";
import { categorySlug } from "@/models/cay-danh-muc";
import { LoiNoiDung, normalize } from "@/models/chuan-hoa-noi-dung";
import { chuanHoaBacBaoGia, LoiBacBaoGia, type BacBaoGia } from "@/models/bao-gia";
import { isSector, productSector, type Attribute, type Sector } from "./linh-vuc-bien-the";

class LoiLuuSanPham extends Error {}

async function editor(token: string) {
  const user = await getAccount(token);
  if (!user || !["editor","admin"].includes(user.role)) throw new LoiLuuSanPham("Cần đăng nhập bằng tài khoản quản trị hoặc biên tập viên.");
  return user.id;
}
export type { Category } from "@/models/cay-danh-muc";
export type Product = { variant_field_slug:Sector|null; id:number; name:string; sku:string; slug:string; status:string; stock_status:string; stock_quantity:number|null; pricing_mode:string; price_vnd:number|null; sale_price_vnd:number|null; quote_base_price_vnd:number|null; quote_tiers:BacBaoGia[]; brand_name:string|null; seo_title:string|null; meta_description:string|null; tag_names:string|null; is_featured:number; category_id:number|null; category_ids:string|null; cover:string|null; kind:string; short_description:string|null; description:string|null; revision:string };
export type Photo = {id:number; image_url:string; is_cover:number};
export async function catalogue(token:string) {
  await editor(token);
  const [items] = await db.query<RowDataPacket[]>(`SELECT p.*, DATE_FORMAT(p.updated_at,'%Y-%m-%d %H:%i:%s') revision,
    (SELECT GROUP_CONCAT(related_id ORDER BY related_id) FROM related_products r WHERE r.product_id=p.id) related_ids,
    COALESCE(product_type,IF(EXISTS(SELECT 1 FROM product_variants v WHERE v.product_id=p.id),'variable','simple')) kind,
    (SELECT GROUP_CONCAT(category_id ORDER BY category_id) FROM product_category_links c WHERE c.product_id=p.id) category_ids,
    (SELECT image_url FROM product_images i JOIN product_image_albums a ON a.id=i.album_id WHERE a.product_id=p.id AND is_cover=1 ORDER BY sort_order,i.id LIMIT 1) cover
    FROM products p ORDER BY updated_at DESC,p.id DESC`);
  const categories = await listCategories();
  const [tierRows] = await db.query<RowDataPacket[]>("SELECT product_id,quantity_from,quantity_to,discount_type,discount_value FROM product_quote_tiers ORDER BY product_id,quantity_from");
  const tiers = new Map<number, BacBaoGia[]>();
  for (const row of tierRows) {
    const productId = Number(row.product_id);
    tiers.set(productId, [...(tiers.get(productId) ?? []), {
      quantity_from: Number(row.quantity_from),
      quantity_to: Number(row.quantity_to),
      discount_type: row.discount_type,
      discount_value: Number(row.discount_value),
    }]);
  }
  const categoryMap = new Map(categories.map(c=>[c.id,{id:c.id,slug:c.sector_slug ?? c.slug,parent_id:c.parent_id}]));
  const result = items.map(row=>({...row,quote_tiers:tiers.get(Number(row.id))??[],variant_field_slug:productSector({variant_field_slug:row.variant_field_slug,category_id:row.category_id,category_ids:row.category_ids}, categoryMap)}));
  return JSON.parse(JSON.stringify({items:result,categories})) as {items:Product[];categories:Category[]};
}
export async function variantDefinitions(token:string):Promise<Attribute[]> {
  await editor(token);
  const [rows]=await db.query<RowDataPacket[]>("SELECT field_slug,code,label,unit,data_type,allowed_values,is_required FROM variant_attribute_definitions WHERE is_active=1 ORDER BY field_slug,sort_order,id");
  return rows.filter(row=>isSector(row.field_slug)).map(row=>({...row,allowed_values:typeof row.allowed_values==="string"?JSON.parse(row.allowed_values):row.allowed_values??[]})) as Attribute[];
}
// Đọc cả nhãn đã khai báo và nhãn từng nhập trực tiếp vào sản phẩm.
export async function productTerms(token:string) {
  await editor(token);
  const [terms]=await db.query<RowDataPacket[]>("SELECT kind,name FROM product_terms");
  const [products]=await db.query<RowDataPacket[]>("SELECT brand_name,tag_names FROM products");
  const counts={brand:new Map<string,number>(),tag:new Map<string,number>()};
  for(const row of terms) counts[row.kind as "brand"|"tag"].set(row.name,0);
  for(const p of products) {
    if(p.brand_name)counts.brand.set(p.brand_name,(counts.brand.get(p.brand_name)??0)+1);
    for(const tag of new Set<string>((p.tag_names??"").split(",").map((s:string)=>s.trim()).filter(Boolean))) {
      counts.tag.set(tag,(counts.tag.get(tag)??0)+1);
    }
  }
  const sorted=(values:Map<string,number>)=>Array.from(values,([name,total])=>({name,total})).sort((a,b)=>a.name.localeCompare(b.name,"vi"));
  return {brand:sorted(counts.brand),tag:sorted(counts.tag)};
}

export async function addProductTerm(token:string,kind:"brand"|"tag",raw:string) {
  await editor(token);
  const name=typeof raw==="string"?raw.trim():"";
  if(!["brand","tag"].includes(kind)||!name||name.length>160||(kind==="tag"&&name.includes(",")))return "Hãy nhập một tên hợp lệ.";
  const [result]=await db.execute<ResultSetHeader>("INSERT IGNORE INTO product_terms(kind,name) VALUES (?,?)",[kind,name]);
  return result.affectedRows ? "" : "Tên này đã có trong danh sách.";
}

export async function updateProductTerm(token:string,kind:"brand"|"tag",oldName:string,newName:string) {
  await editor(token);
  const name=typeof newName==="string"?newName.trim():"";
  if(!["brand","tag"].includes(kind)||!oldName||!name||name.length>160||(kind==="tag"&&name.includes(",")))return "Hãy nhập một tên hợp lệ.";
  if(oldName===name)return "";
  const conn=await db.getConnection();
  try {
    await conn.beginTransaction();
    const [result]=await conn.execute<ResultSetHeader>("UPDATE product_terms SET name=? WHERE kind=? AND name=?",[name,kind,oldName]);
    if(!result.affectedRows){await conn.rollback();return "Nhãn không còn tồn tại. Tải lại danh sách và thử lại.";}
    if(kind==="brand"){
      await conn.execute("UPDATE products SET brand_name=? WHERE brand_name=?",[name,oldName]);
    }else{
      const [rows]=await conn.query<RowDataPacket[]>("SELECT id,tag_names FROM products WHERE FIND_IN_SET(?,REPLACE(tag_names, ', ', ','))",[oldName]);
      for(const row of rows){
        const tags=String(row.tag_names??"").split(",").map(tag=>tag.trim()).filter(Boolean).map(tag=>tag===oldName?name:tag);
        await conn.execute("UPDATE products SET tag_names=? WHERE id=?",[tags.join(", "),row.id]);
      }
    }
    await conn.commit();
    return "";
  } catch(error) {
    await conn.rollback();
    if(typeof error==="object"&&error&&"code" in error&&error.code==="ER_DUP_ENTRY")return "Tên này đã có trong danh sách.";
    throw error;
  } finally {
    conn.release();
  }
}

export async function deleteProductTerm(token:string,kind:"brand"|"tag",name:string) {
  await editor(token);
  if(!["brand","tag"].includes(kind)||!name)return "Tên nhãn không hợp lệ.";
  const conn=await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute("DELETE FROM product_terms WHERE kind=? AND name=?",[kind,name]);
    if(kind==="brand"){
      await conn.execute("UPDATE products SET brand_name=NULL WHERE brand_name=?",[name]);
    }else{
      const [rows]=await conn.query<RowDataPacket[]>("SELECT id,tag_names FROM products WHERE FIND_IN_SET(?,REPLACE(tag_names, ', ', ','))",[name]);
      for(const row of rows){
        const tags=String(row.tag_names??"").split(",").map(tag=>tag.trim()).filter(tag=>tag&&tag!==name);
        await conn.execute("UPDATE products SET tag_names=? WHERE id=?",[tags.join(", "),row.id]);
      }
    }
    await conn.commit();
  } catch(error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function addAttribute(token:string,form:FormData) {
  await editor(token);
  const sector=String(form.get("sector")??""), label=String(form.get("label")??"").trim();
  const code=categorySlug(label).replaceAll("-","_");
  const type=String(form.get("type")??"");
  const options=[...new Set(String(form.get("options")??"").split("\n").map(s=>s.trim()).filter(Boolean))];
  if(!isSector(sector)||!label||label.length>160||!code||code.length>80||!["text","option","integer","decimal","boolean"].includes(type))return "Kiểm tra lĩnh vực, tên và kiểu dữ liệu.";
  if(type==="option"&&(!options.length||options.length>200||options.some(s=>s.length>160)))return "Nhập từ 1 đến 200 lựa chọn, mỗi dòng một giá trị, tối đa 160 ký tự.";
  const [result]=await db.execute<ResultSetHeader>("INSERT IGNORE INTO variant_attribute_definitions(field_slug,code,label,data_type,allowed_values,is_required) VALUES (?,?,?,?,?,0)",[sector,code,label,type,type==="option"?JSON.stringify(options):null]);
  return result.affectedRows ? "" : "Lĩnh vực này đã có thuộc tính trùng mã.";
}

export async function updateAttribute(token:string,sector:Sector,code:string,form:FormData) {
  await editor(token);
  if(!isSector(sector)||!code)return "Không tìm thấy thuộc tính.";
  const label=String(form.get("label")??"").trim();
  const type=String(form.get("type")??"");
  const options=[...new Set(String(form.get("options")??"").split("\n").map(s=>s.trim()).filter(Boolean))];
  if(!label||label.length>160||!["text","option","integer","decimal","boolean"].includes(type))return "Kiểm tra tên và kiểu dữ liệu.";
  if(type==="option"&&(!options.length||options.length>200||options.some(s=>s.length>160)))return "Nhập từ 1 đến 200 lựa chọn, mỗi dòng một giá trị, tối đa 160 ký tự.";
  const [result]=await db.execute<ResultSetHeader>("UPDATE variant_attribute_definitions SET label=?,data_type=?,allowed_values=?,updated_at=NOW() WHERE field_slug=? AND code=? AND is_active=1",[label,type,type==="option"?JSON.stringify(options):null,sector,code]);
  return result.affectedRows ? "" : "Thuộc tính không còn tồn tại hoặc không có thay đổi.";
}

export async function deleteAttribute(token:string,sector:Sector,code:string) {
  await editor(token);
  if(!isSector(sector)||!code)return "Không tìm thấy thuộc tính.";
  const [result]=await db.execute<ResultSetHeader>("UPDATE variant_attribute_definitions SET is_active=0,updated_at=NOW() WHERE field_slug=? AND code=? AND is_active=1",[sector,code]);
  return result.affectedRows ? "" : "Thuộc tính không còn tồn tại.";
}
export async function assignProductSector(token:string,id:number,sector:string) {
  await editor(token);
  if(!isSector(sector))throw new Error("Chọn lĩnh vực sản phẩm.");
  const [result]=await db.execute<ResultSetHeader>("UPDATE products SET variant_field_slug=? WHERE id=? AND variant_field_slug IS NULL",[sector,id]);
  if(!result.affectedRows)throw new Error("Sản phẩm đã thay đổi. Tải lại danh sách để kiểm tra.");
}
export async function photos(token:string,id:number):Promise<Photo[]> {
  await editor(token);
  const [rows]=await db.execute<RowDataPacket[]>("SELECT i.id,image_url,is_cover FROM product_images i JOIN product_image_albums a ON a.id=i.album_id WHERE a.product_id=? ORDER BY is_cover DESC,sort_order,i.id",[id]);
  return JSON.parse(JSON.stringify(rows));
}
export async function feature(token:string,id:number,value:boolean) {
  await editor(token); await db.execute("UPDATE products SET is_featured=? WHERE id=?",[Number(value),id]);
}
type StoreProductResult = { id: number } | { error: string; pricing?: boolean };

export async function storeProduct(token:string,id:number|null,form:FormData): Promise<StoreProductResult> {
  try {
    return {id: await persistProduct(token,id,form)};
  } catch (error) {
    if (error instanceof LoiBacBaoGia) return {error:error.message, pricing:true};
    if (error instanceof LoiLuuSanPham || error instanceof LoiNoiDung) return {error:error.message};
    throw error;
  }
}

async function persistProduct(token:string,id:number|null,form:FormData) {
  const user=await editor(token);
  const data=Object.fromEntries([...form.entries()].filter((pair):pair is [string,string]=>typeof pair[1]==="string"));
  const categoryIds=[...new Set(form.getAll("categories").map(Number))];
  if(categoryIds.some(value=>!Number.isSafeInteger(value)||value<1)) throw new LoiLuuSanPham("Danh mục sản phẩm không hợp lệ.");
  const primary=Number(data.primary_category);
  const base=normalize("products",{...data,category_id:String(categoryIds.includes(primary)?primary:categoryIds[0]??"")});
  function optional(key:string,max:number) {
    const value=data[key]?.trim()||null;
    if(value && value.length>max) throw new LoiLuuSanPham("Nội dung vượt giới hạn độ dài.");
    return value;
  }
  const quantity=data.stock_quantity?.trim() ? Number(data.stock_quantity) : null;
  const quoteBase=data.quote_base_price_vnd?.trim()?Number(data.quote_base_price_vnd):null;
  if(quoteBase!==null&&(!Number.isSafeInteger(quoteBase)||quoteBase<=0))throw new LoiBacBaoGia("Giá nền báo giá phải là số nguyên dương hợp lệ.");
  const quoteTiers=chuanHoaBacBaoGia(data.quote_tiers??"[]",data.pricing_mode==="quote"?quoteBase:null);
  if(data.variant_field_slug && !isSector(data.variant_field_slug))throw new LoiLuuSanPham("Lĩnh vực sản phẩm không hợp lệ.");
  if(quantity!==null && (!Number.isSafeInteger(quantity)||quantity<0||quantity>4294967295)) throw new LoiLuuSanPham("Số lượng tồn kho không hợp lệ.");
  if(!["variable","simple"].includes(data.product_type)) throw new LoiLuuSanPham("Loại sản phẩm không hợp lệ.");
  const catalogAttributes = form.has("catalog_attributes") ? { catalog_attributes: optional("catalog_attributes",10000) } : {};
  const values={...base,...catalogAttributes,quote_base_price_vnd:data.pricing_mode==="quote"?quoteBase:null,brand_name:optional("brand_name",160),tag_names:optional("tag_names",500),seo_title:optional("seo_title",70),meta_description:optional("meta_description",160),gtin:optional("gtin",32),shipping_note:optional("shipping_note",500), stock_quantity:quantity, sold_individually:Number(data.sold_individually==="on"),is_featured:Number(data.is_featured==="on"),product_type:data.product_type,updated_by:user};
  const uploads=form.getAll("gallery").filter((x):x is File=>typeof x!=="string" && x.size>0);
  const cover=form.get("cover");
  const files=typeof cover!=="string" && cover?.size ? [cover,...uploads]:uploads;
  if(files.reduce((n,f)=>n+f.size,0)>4*1024*1024) throw new LoiLuuSanPham("Tổng dung lượng ảnh mỗi lần lưu tối đa 4 MB.");
  const images=await Promise.all(files.map(async file=>{
    const bytes=Buffer.from(await file.arrayBuffer());
    const mime=bytes.subarray(0,3).equals(Buffer.from([255,216,255]))?"image/jpeg":bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?"image/png":bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP"?"image/webp":null;
    if(!mime) throw new LoiLuuSanPham("Chọn ảnh JPG, PNG hoặc WebP.");
    return {bytes,mime,cover:file===cover};
  }));
  const conn=await db.getConnection();
  try {
    await conn.beginTransaction();
    if(id===null){
      if (!categoryIds.length && isSector(data.variant_field_slug)) {
        const [roots]=await conn.execute<RowDataPacket[]>("SELECT id FROM product_categories WHERE sector_slug=?",[data.variant_field_slug]);
        if(roots.length)categoryIds.push(roots[0].id);
      }
      const [row]=await conn.query<ResultSetHeader>("INSERT INTO products SET ?,created_by=?,published_at=IF(?='published',NOW(),NULL)",[{...values,category_id:categoryIds[0]??null},user,base.status]);
      id=row.insertId;
    } else {
      const [found]=await conn.execute<RowDataPacket[]>("SELECT id FROM products WHERE id=? FOR UPDATE",[id]);
      if(!found.length) throw new LoiLuuSanPham("Không tìm thấy sản phẩm.");
      await conn.query("UPDATE products SET ?,published_at=IF(?='published',COALESCE(published_at,NOW()),NULL) WHERE id=?",[values,base.status,id]);
    }
    if(form.has("variant_field_slug"))await conn.execute("UPDATE products SET variant_field_slug=? WHERE id=?",[data.variant_field_slug||null,id]);
    await conn.execute("DELETE FROM product_quote_tiers WHERE product_id=?",[id]);
    for(const tier of quoteTiers) await conn.execute(
      "INSERT INTO product_quote_tiers (product_id,quantity_from,quantity_to,discount_type,discount_value) VALUES (?,?,?,?,?)",
      [id,tier.quantity_from,tier.quantity_to,tier.discount_type,tier.discount_value],
    );
    await conn.execute("DELETE FROM product_category_links WHERE product_id=?",[id]);
    for(const category of categoryIds) await conn.execute("INSERT INTO product_category_links VALUES (?,?)",[id,category]);
    await conn.execute("DELETE FROM related_products WHERE product_id=?",[id]);
    for(const linked of new Set(form.getAll("related_ids").map(Number))) {
      if(linked!==id) await conn.execute("INSERT INTO related_products VALUES (?,?)",[id,linked]);
    }
    for(const photo of form.getAll("remove_photo")) await conn.execute("DELETE i FROM product_images i JOIN product_image_albums a ON a.id=i.album_id WHERE a.product_id=? AND i.id=?",[id,Number(photo)]);
    if(images.length){
      await conn.execute("INSERT INTO product_image_albums(product_id) VALUES (?) ON DUPLICATE KEY UPDATE product_id=VALUES(product_id)",[id]);
      const [albums]=await conn.execute<RowDataPacket[]>("SELECT id FROM product_image_albums WHERE product_id=?",[id]);
      for(const image of images){
        if(image.cover) await conn.execute("UPDATE product_images SET is_cover=0 WHERE album_id=?",[albums[0].id]);
        const [photo]=await conn.execute<ResultSetHeader>("INSERT INTO product_images(album_id,image_url,alt_text,is_cover,image_blob,mime_type) VALUES (?,'',?,?,?,?)",[albums[0].id,base.name,Number(image.cover),image.bytes,image.mime]);
        await conn.execute("UPDATE product_images SET image_url=? WHERE id=?",["/api/anh-san-pham/"+photo.insertId,photo.insertId]);
      }
    }
    await conn.commit(); return id;
  } catch(e){await conn.rollback(); if((e as {code?:string}).code==="ER_DUP_ENTRY") throw new LoiLuuSanPham("SKU hoặc đường dẫn đã được sử dụng."); throw e;}
  finally {conn.release();}
}
