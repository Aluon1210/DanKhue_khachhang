const fs=require('node:fs'),path=require('node:path');
const root='brand-web/frontend/src/app';
function walk(dir){for(const i of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,i.name);if(i.isDirectory())walk(p);else if(p.endsWith('.css')){const a=fs.readFileSync(p,'utf8');const b=a.replaceAll('--product-var(--brand-white)','--product-white');if(a!==b)fs.writeFileSync(p,b);}}}
walk(root);
function edit(file,from,to){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');if(!s.includes(from))throw Error('Not found '+from);fs.writeFileSync(p,s.replace(from,to));}
edit('trang-chu-moi.css',"color: var(--brand-white);\n  background: linear-gradient(rgb(9 23 71 / 66%), rgb(9 23 71 / 77%)),","color: var(--brand-primary);\n  background: linear-gradient(rgb(var(--brand-white-rgb) / .94), rgb(var(--brand-white-rgb) / .94)),");
edit('trang-chu-moi.css','color:var(--dk-orange-hover);font-weight:700;pointer-events:auto','color:var(--brand-white);font-weight:700;pointer-events:auto');
edit('trang-chu-cung-ung.css','.home-action-inverse { border-color: var(--brand-border); background: rgb(var(--brand-primary-rgb) / 0.71); color: var(--brand-white); }','.home-action-inverse { border-color: var(--brand-primary); background: var(--brand-white); color: var(--brand-primary); }');
edit('trang-chu-cung-ung.css','.home-action-inverse:hover { background: var(--brand-white); color: var(--home-navy); }','.home-action-inverse:hover { background: var(--brand-primary); color: var(--brand-white); }');
