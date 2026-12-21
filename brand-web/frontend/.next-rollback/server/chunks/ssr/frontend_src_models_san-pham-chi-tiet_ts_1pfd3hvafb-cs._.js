module.exports=[81618,a=>{"use strict";var b=a.i(69419),c=a.i(29762),d=a.i(99154),e=a.i(29658),f=a.i(95009),g=a.i(43399);function h(a){if(null==a||""===a)return null;let b=Number(a);if(!Number.isSafeInteger(b)||b<=0)throw Error("Giá sản phẩm vượt giới hạn tính toán.");return b}async function i(a){let d=a.variant_field_slug;if(!(0,c.e)(d)){let[e]=await b.f.query("SELECT id,COALESCE(sector_slug,slug) slug,parent_id FROM product_categories"),[f]=await b.f.execute("SELECT category_id FROM product_category_links WHERE product_id=?",[a.id]);d=(0,c.k)({category_id:a.category_id,category_ids:f.map(a=>a.category_id).join(",")},new Map(e.map(a=>[a.id,{id:a.id,slug:a.slug,parent_id:a.parent_id}])))}if(!(0,c.e)(d))return new Map;let[e]=await b.f.execute("SELECT code,label,unit FROM variant_attribute_definitions WHERE field_slug=?",[d]);return new Map(e.map(a=>[a.code,a]))}async function j(a){let[c]=await b.f.execute("SELECT slug FROM products WHERE slug=? AND status='published' LIMIT 1",[a]);return c[0]?.slug??null}async function k(a){let[c]=await b.f.execute(`
    SELECT category_id FROM products WHERE id=? AND category_id IS NOT NULL
    UNION
    SELECT category_id FROM product_category_links WHERE product_id=?
  `,[a,a]);return(await (0,f.Y)(c.map(({category_id:a})=>Number(a)))).filter(({id:b})=>b!==a).slice(0,4)}async function l(a){let[c]=await b.f.execute(`
    SELECT p.*,CAST(p.price_vnd AS CHAR) public_price_vnd,CAST(p.sale_price_vnd AS CHAR) public_sale_price_vnd,
      CAST(p.quote_base_price_vnd AS CHAR) public_quote_base_price_vnd,c.name category_name
    FROM products p
    LEFT JOIN product_categories c ON c.id=p.category_id
    WHERE p.slug=? AND p.status='published'
    LIMIT 1
  `,[a]),f=c[0];if(!f)return null;let j=Number(f.id),[k]=await b.f.execute(`
    SELECT i.id,i.alt_text,i.caption
    FROM product_images i
    JOIN product_image_albums a ON a.id=i.album_id
    WHERE a.product_id=?
    ORDER BY i.is_cover DESC,i.sort_order,i.id
  `,[j]),[l]=await b.f.execute(`
    SELECT quantity_from,quantity_to,discount_type,discount_value
    FROM product_quote_tiers WHERE product_id=? ORDER BY quantity_from
  `,[j]),m=h(f.public_quote_base_price_vnd),n=(0,d.d)(JSON.stringify(l.map(a=>({quantity_from:Number(a.quantity_from),quantity_to:Number(a.quantity_to),discount_type:a.discount_type,discount_value:Number(a.discount_value)}))),"quote"===f.pricing_mode?m:h(f.public_sale_price_vnd??f.public_price_vnd)),[o]=await b.f.execute(`
    SELECT id,name,sku,unit,pricing_mode,CAST(price_vnd AS CHAR) price_vnd,stock_status,is_default,attributes,sort_order
    FROM product_variants
    WHERE product_id=? AND status='published'
    ORDER BY is_default DESC,sort_order,id
  `,[j]),p="simple"===f.product_type?null:(0,g.h)(f.variation_configuration),q=o.length&&!p?await i(f):new Map,r=Object.entries(p?.defaults??{}),s=r.length?[...o].sort((a,b)=>Number(a.sort_order)-Number(b.sort_order)||Number(a.id)-Number(b.id)).find(a=>{let b=(0,g.L)(a.attributes);return r.every(([a,c])=>(0,g.O)(b,a)===c)})?.id:void 0;return{id:j,name:f.name,slug:f.slug,sku:f.sku,short_description:f.short_description,description:"string"==typeof f.description?(0,e.S)(f.description).replace(/<(\/?)h1\b/g,"<$1h2"):null,brand_name:f.brand_name,catalog_attributes:p?(0,g.z)(p)||null:f.catalog_attributes,pricing_mode:f.pricing_mode,price_vnd:h(f.public_price_vnd),sale_price_vnd:h(f.public_sale_price_vnd),quote_base_price_vnd:m,quote_tiers:n,unit:f.unit,stock_status:f.stock_status,category_name:f.category_name,images:k.map(a=>({id:Number(a.id),alt_text:a.alt_text||f.name,caption:a.caption})),variants:o.map(a=>({id:Number(a.id),name:a.name,sku:a.sku,unit:a.unit,pricing_mode:a.pricing_mode,price_vnd:h(a.price_vnd),stock_status:a.stock_status,is_default:void 0!==s?a.id===s:!!a.is_default,attributes:function(a,b,c){let d=a;if("string"==typeof d&&d)try{d=JSON.parse(d)}catch{throw Error("Thuộc tính biến thể không đúng định dạng.")}if(!d||"object"!=typeof d||Array.isArray(d))return[];let e=[],f=d;for(let a of c?c.attributes.filter(a=>a.visible).map(a=>a.key):Object.keys(f)){if(!Object.hasOwn(f,a))continue;let d=f[a],h=c?.attributes.find(b=>b.key===a),i=h??b.get(a),j=h?(0,g.T)(h):i?.label??a.replaceAll("_"," ");"boolean"==typeof d&&e.push({label:j,value:d?"Có":"Không"}),"number"==typeof d&&Number.isFinite(d)&&e.push({label:j,value:[d.toLocaleString("vi-VN",{maximumFractionDigits:20}),h?null:i?.unit].filter(a=>null!=a).join(" ")}),"string"==typeof d&&d.trim()&&e.push({label:j,value:d.trim()})}return e}(a.attributes,q,p)}))}}a.s(["P",0,l,"c",0,k,"a",0,j])}];

//# sourceMappingURL=frontend_src_models_san-pham-chi-tiet_ts_1pfd3hvafb-cs._.js.map