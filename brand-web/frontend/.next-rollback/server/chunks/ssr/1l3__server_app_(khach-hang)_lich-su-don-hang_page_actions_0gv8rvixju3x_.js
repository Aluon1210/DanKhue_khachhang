module.exports=[18159,a=>{"use strict";var b=a.i(32062),c=a.i(39883),d=a.i(28072),e=a.i(69419),f=a.i(70832),g=a.i(46925);async function h(a,b){let c=a.filter(a=>"order"===a.kind).flatMap(a=>a.items),d=a.filter(a=>"request"===a.kind).flatMap(a=>a.items),f=[...new Set(c.flatMap(a=>b.get(a)??[]))],g=[...new Set(d.map(a=>a.sku).filter(Boolean))];if(!f.length&&!g.length)return;let h=f.map(()=>"?").join(",")||"NULL",i=g.map(()=>"?").join(",")||"NULL",[j]=await e.f.execute(`SELECT p.id,p.sku,v.sku AS variant_sku,
            COALESCE(c.name,(
              SELECT linked.name FROM product_category_links l
              JOIN product_categories linked ON linked.id=l.category_id
              WHERE l.product_id=p.id ORDER BY linked.parent_id IS NULL,linked.id LIMIT 1
            )) AS category,
            (SELECT i.id FROM product_image_albums a JOIN product_images i ON i.album_id=a.id
             WHERE a.product_id=p.id AND i.image_blob IS NOT NULL
             ORDER BY i.is_cover DESC,i.sort_order,i.id LIMIT 1) AS image_id
     FROM products p
     LEFT JOIN product_categories c ON c.id=p.category_id
     LEFT JOIN product_variants v ON v.product_id=p.id AND v.sku IN (${i})
     WHERE p.status='published' AND (p.id IN (${h}) OR p.sku IN (${i}) OR v.id IS NOT NULL)`,[...g,...f,...g]),k=new Map(j.map(a=>[a.id,a])),l=new Map(j.map(a=>[a.sku.toLowerCase(),a])),m=new Map(j.flatMap(a=>a.variant_sku?[[a.variant_sku.toLowerCase(),a]]:[]));for(let a of[...c,...d]){let c=b.get(a),d=a.sku.toLowerCase(),e=void 0===c?m.get(d)??l.get(d):null===c?void 0:k.get(c);e&&(a.category||=e.category??"",a.imageId=e.image_id)}}let i=new Intl.NumberFormat("vi-VN");async function j(a,c="all",d="",g=1){let k="string"==typeof a&&a.length<=128?await (0,b.l)(a):null;if(!k)return null;if(!Number.isSafeInteger(g)||g<1||g>1e6||"string"!=typeof d||d.length>32||!["all","order","request"].includes(c))throw Error("Bộ lọc lịch sử không hợp lệ.");let[l]=await e.f.execute(`SELECT h.*, i.product_id, i.name_snapshot, i.sku_snapshot, i.unit_snapshot, i.quantity, i.unit_price_vnd, i.line_total_vnd
     FROM (
       SELECT id, 'order' AS kind, order_code AS code, status, created_at, total_vnd, NULL AS message
       FROM orders WHERE user_id=? AND ? <> 'request' AND (?='' OR status=?)
       UNION ALL
       SELECT id, 'request', CONCAT('TV',id), status, created_at, NULL, message
       FROM consultation_requests WHERE user_id=? AND ? <> 'order' AND (?='' OR status=?)
       ORDER BY created_at DESC, id DESC, kind
       LIMIT ? OFFSET ?
     ) h
     LEFT JOIN order_items i ON h.kind='order' AND i.order_id=h.id
     ORDER BY h.created_at DESC, h.id DESC, h.kind, i.id`,[k.id,c,d,d,k.id,c,d,d,11,(g-1)*10]),m=new Map,n=new Map;for(let a of l){let b=a.kind+a.code,c=m.get(b);if(c||(c={kind:a.kind,code:a.code,status:a.status,createdAt:a.created_at?.toISOString()??null,totalVnd:a.total_vnd,message:a.message,quantityTotal:0,items:[]},m.set(b,c)),a.name_snapshot){let b=Number(a.quantity),d={name:a.name_snapshot,sku:a.sku_snapshot,category:"",specification:"",imageId:null,quantity:[i.format(b),a.unit_snapshot].filter(Boolean).join(" "),price:a.unit_price_vnd,total:a.line_total_vnd};c.quantityTotal+=b,c.items.push(d),n.set(d,a.product_id)}}let o=[...m.values()].slice(0,10);for(let a of o){if("request"!==a.kind||!a.message)continue;let b=(0,f.f)(a.message);b&&(a.quoteDetails={description:b.description,note:b.note},a.items=b.items.map(a=>({...a,price:null,total:null,imageId:null})),a.message=null)}return await h(o,n),{orders:o,hasNext:m.size>10}}(0,g.ensureServerEntryExports)([j]),(0,d.registerServerReference)(j,"78234eb13ddc2d216e823cbc69da5199ec0b915ccf",null),a.s(["40035c3f2782f338b4155b36947d10c776b87abd65",()=>b.l,"405ce37e68f59232b68a9b8bfe3d8beba64e930b56",()=>b.p,"40a59223990c6d2bb2257dc117613b3d672cf01ee8",()=>c.e,"60627124749efeb278302c34c7f343ee71d29e8e8b",()=>b.$,"78234eb13ddc2d216e823cbc69da5199ec0b915ccf",0,j],18159)}];

//# sourceMappingURL=1l3__server_app_%28khach-hang%29_lich-su-don-hang_page_actions_0gv8rvixju3x_.js.map