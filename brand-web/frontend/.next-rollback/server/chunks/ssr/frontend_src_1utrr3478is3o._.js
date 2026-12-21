module.exports=[15459,a=>{"use strict";var b=a.i(18332),c=a.i(55788);function d({duLieu:a}){return(0,b.jsx)("script",{type:"application/ld+json",dangerouslySetInnerHTML:{__html:JSON.stringify(a).replace(/</g,"\\u003c")}})}async function e({muc:a}){let f=await (0,c.f)();return(0,b.jsx)(d,{duLieu:{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[["Trang chủ","/"],...a].map(([a,b],c)=>({"@type":"ListItem",position:c+1,name:a,item:f+b}))}})}a.s(["e",0,e,"U",0,d])},55788,a=>{"use strict";var b=a.i(67663);async function c(){let a=URL.parse(process.env.SITE_URL??"");if(a)return a.origin;let c=await (0,b.headers)(),d="https"===c.get("x-forwarded-proto")?"https":"http";return`${d}://${c.get("host")??"localhost:3000"}`}a.s(["f",0,c])},79531,a=>{"use strict";var b=a.i(55788);let c={url:"/anh-bia-chia-se-dan-khue.png",width:1200,height:630,type:"image/png",alt:"Logo Đan Khuê trên nền trắng"};async function d({title:a,description:e,duongDan:f,anh:g,robots:h}){let i=[g??c];return{metadataBase:new URL(await (0,b.f)()),title:a,description:e,alternates:{canonical:f},robots:h,openGraph:{type:"website",locale:"vi_VN",siteName:"Đan Khuê",title:a,description:e,url:f,images:i},twitter:{card:"summary_large_image",title:a,description:e,images:i}}}a.s(["f",0,d])},95009,a=>{"use strict";var b=a.i(69419);async function c(a){let c=new Map;if(!a.length)return c;let[d]=await b.f.query("SELECT product_id,quantity_from,quantity_to,discount_type,discount_value FROM product_quote_tiers WHERE product_id IN (?) ORDER BY product_id,quantity_from",[a]);for(let a of d){let b=Number(a.product_id);c.set(b,[...c.get(b)??[],{quantity_from:Number(a.quantity_from),quantity_to:Number(a.quantity_to),discount_type:a.discount_type,discount_value:Number(a.discount_value)}])}return c}async function d(a,c){let[d]=await b.f.query(`
    SELECT p.slug,(
      SELECT c.name FROM product_categories c
      WHERE c.id IN (?) AND c.id<>? AND (c.id=p.category_id OR EXISTS (
        SELECT 1 FROM product_category_links l WHERE l.product_id=p.id AND l.category_id=c.id
      ))
      ORDER BY c.id=p.category_id DESC,c.sort_order,c.id LIMIT 1
    ) nhom_con
    FROM products p
    WHERE p.status='published' AND (p.category_id IN (?) OR EXISTS (
      SELECT 1 FROM product_category_links l WHERE l.product_id=p.id AND l.category_id IN (?)
    ))
    ORDER BY COALESCE(p.published_at,p.created_at) DESC,p.id DESC
  `,[c,a,c,c]);return d.map(({slug:a,nhom_con:b})=>({slug:a,nhomCon:b}))}async function e(a){if(0===a.length)return[];let[d]=await b.f.query(`
    SELECT p.id,p.name,p.slug,p.sku,p.short_description,p.pricing_mode,p.unit,
      CAST(CASE WHEN p.pricing_mode='fixed' THEN p.price_vnd ELSE NULL END AS CHAR) list_price_vnd,
      CAST(CASE WHEN p.pricing_mode='fixed' THEN p.sale_price_vnd ELSE NULL END AS CHAR) sale_price_vnd,
      CAST(CASE WHEN p.pricing_mode='fixed'
        THEN COALESCE(p.sale_price_vnd,p.price_vnd) ELSE NULL END AS CHAR) price_vnd,
      i.id image_id
    FROM products p
    LEFT JOIN product_image_albums a ON a.product_id=p.id
    LEFT JOIN product_images i ON i.id=(
      SELECT cover.id
      FROM product_images cover
      WHERE cover.album_id=a.id
      ORDER BY cover.is_cover DESC,cover.sort_order,cover.id
      LIMIT 1
    )
    WHERE p.status='published' AND (p.category_id IN (?) OR EXISTS (
      SELECT 1 FROM product_category_links l
      WHERE l.product_id=p.id AND l.category_id IN (?)
    ))
    ORDER BY COALESCE(p.published_at,p.created_at) DESC,p.id DESC
    LIMIT 12
  `,[a,a]),e=await c(d.map(a=>Number(a.id)));return d.map(a=>{let b=null===a.price_vnd?null:Number(a.price_vnd),c=null===a.list_price_vnd?null:Number(a.list_price_vnd),d=null===a.sale_price_vnd?null:Number(a.sale_price_vnd);if([b,c,d].some(a=>null!==a&&(!Number.isSafeInteger(a)||a<=0)))throw Error(`Gi\xe1 của sản phẩm ${a.sku} vượt giới hạn t\xednh to\xe1n.`);return{id:Number(a.id),name:a.name,slug:a.slug,sku:a.sku,short_description:a.short_description,pricing_mode:a.pricing_mode,price_vnd:b,list_price_vnd:c,sale_price_vnd:d,quote_tiers:e.get(Number(a.id))??[],unit:a.unit,image_id:null===a.image_id?null:Number(a.image_id)}})}a.s(["k",0,d,"Y",0,e],95009)}];

//# sourceMappingURL=frontend_src_1utrr3478is3o._.js.map