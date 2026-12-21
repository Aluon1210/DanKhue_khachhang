module.exports=[37753,a=>{"use strict";a.i(45174);var b=a.i(48251),c=a.i(81618);async function d({params:a,searchParams:e}){let{slug:f}=await a;(f.length>240||!/^[\p{L}\p{N}_-]+$/u.test(f))&&(0,b.notFound)();let g=await (0,c.a)(f);g||(0,b.notFound)();let h=new URLSearchParams;for(let[a,b]of Object.entries(await e))for(let c of Array.isArray(b)?b:[b])void 0!==c&&h.append(a,c);(0,b.redirect)(`/san-pham/${encodeURIComponent(g)}${h.size?`?${h}`:""}`)}a.s(["default",0,d])},93983,function(a){a.n(a.i(37753))},95009,a=>{"use strict";var b=a.i(69419);async function c(a){let c=new Map;if(!a.length)return c;let[d]=await b.f.query("SELECT product_id,quantity_from,quantity_to,discount_type,discount_value FROM product_quote_tiers WHERE product_id IN (?) ORDER BY product_id,quantity_from",[a]);for(let a of d){let b=Number(a.product_id);c.set(b,[...c.get(b)??[],{quantity_from:Number(a.quantity_from),quantity_to:Number(a.quantity_to),discount_type:a.discount_type,discount_value:Number(a.discount_value)}])}return c}async function d(a,c){let[d]=await b.f.query(`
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

//# sourceMappingURL=frontend_src_1kugn5q2qntkk._.js.map