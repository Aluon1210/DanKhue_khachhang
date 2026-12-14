const fs=require('node:fs');
const path=require('node:path');
const postcss=require('../../brand-web/frontend/node_modules/postcss');
const root=path.resolve('brand-web/frontend/src/app');
const blue='var(--brand-primary)',white='var(--brand-white)';
function update(file,fn){const p=path.join(root,file);const css=postcss.parse(fs.readFileSync(p,'utf8'));fn(css);fs.writeFileSync(p,css.toString());}
function walk(dir){for(const i of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,i.name);if(i.isDirectory())walk(p);else if(p.endsWith('.css')&&!p.endsWith('bang-mau.css'))update(path.relative(root,p),css=>{
  css.walkRules(r=>{
    const bg=r.nodes?.find(n=>n.type==='decl'&&/^(background|background-color)$/.test(n.prop));
    const fg=r.nodes?.find(n=>n.type==='decl'&&n.prop==='color');
    if(bg&&/var\(--(?:dk-orange(?:-hover)?|dk-dong(?:-hover)?|dong|orange|accent(?:-hover)?|blob)\)/.test(bg.value)&&fg)fg.value=white;
    if(r.selector?.includes('::selection')) {if(bg)bg.value=blue;if(fg)fg.value=white;}
    if(r.selector?.includes('focus-visible'))r.walkDecls(/^outline/,d=>{d.value=d.value.replaceAll('var(--brand-border)',blue)});
  });
});}}
walk(root);
update('(khach-hang)/khung-khach-hang.css',css=>{
 css.walkRules(r=>{
   if(!/dk-header|dk-footer|dk-brand|dk-account-link|dk-account-trigger|dk-cart-link|dk-copyright|dk-mobile-menu/.test(r.selector))return;
   const solidAction=/dk-button|dk-search-button|dk-cart-count/.test(r.selector);
   r.walkDecls(d=>{
     if(solidAction)return;
     if(d.prop==='color'&&d.value===white)d.value=blue;
     if(/^background/.test(d.prop)&&/var\(--(?:dk-site-navy|dk-site-blue|brand-primary)\)/.test(d.value))d.value=white;
     if(/^border/.test(d.prop)&&d.value.includes('--brand-white'))d.value=d.value.replace(/rgb\(var\(--brand-white-rgb\) \/ [\d.]+\)|var\(--brand-white\)/g,'var(--brand-border)');
   });
 });
});
update('menu-danh-muc.css',css=>css.walkDecls(d=>{
 if(d.prop==='background'&&d.value===blue)d.value=white;
 if(d.prop==='color'&&d.value===white)d.value=blue;
 if(d.value.includes('--brand-white-rgb'))d.value=d.value.replace('--brand-white-rgb','--brand-primary-rgb');
}));
update('trang-chu-cung-ung.css',css=>css.walkRules(r=>{
 if(!/home-hero|home-partner-photo|home-partner-copy/.test(r.selector))return;
 r.walkDecls(d=>{
   if(d.prop==='color')d.value=blue;
   if(d.prop==='background'){
     if(d.value.includes('gradient'))d.value=d.value.replaceAll('--brand-primary','--brand-white');
     else if(d.value==='var(--home-navy)')d.value=white;
   }
 });
}));
update('quan-tri/ban-lam-viec.css',css=>css.walkDecls(d=>{
 if(d.prop==='--rail')d.value=white;
 if(d.prop==='--rail-hover')d.value='rgb(var(--brand-primary-rgb) / .08)';
}));
update('quan-tri/lucian-tokens.css',css=>{
 css.walkAtRules('media',r=>{if(r.params.includes('prefers-color-scheme:dark'))r.remove()});
 css.walkRules(r=>{if(r.selector.includes('[data-theme="dark"]'))r.remove()});
});
update('nut-lucian.css',css=>css.walkRules(r=>{
 if(r.selector.includes('.u002-orb')||r.selector.includes('.u002-btn:hover .u002-txt'))r.walkDecls('color',d=>d.value=white);
}));
