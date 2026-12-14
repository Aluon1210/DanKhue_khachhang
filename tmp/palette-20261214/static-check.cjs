const fs=require('node:fs'),path=require('node:path'),postcss=require('../../brand-web/frontend/node_modules/postcss');
const files=[],tokens={'--brand-primary':'blue','--brand-white':'white'};
function walk(dir){for(const i of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,i.name);if(i.isDirectory())walk(p);else if(p.endsWith('.css'))files.push([p,postcss.parse(fs.readFileSync(p,'utf8'))]);}}
walk('brand-web/frontend/src/app');
for(const [,css]of files)css.walkDecls(/^--/,d=>{if(d.value.startsWith('var('))tokens[d.prop]=d.value});
function resolve(v,seen=new Set()){const m=v?.match(/^var\((--[\w-]+)\)$/);if(!m)return v;if(seen.has(m[1]))return;seen.add(m[1]);return resolve(tokens[m[1]],seen);}
for(const [p,css]of files)css.walkRules(r=>{const bg=r.nodes?.find(n=>n.type==='decl'&&/^(background|background-color)$/.test(n.prop));const fg=r.nodes?.find(n=>n.type==='decl'&&n.prop==='color');if(bg&&fg){const a=resolve(bg.value),b=resolve(fg.value);if(a===b&&['blue','white'].includes(a))console.log(path.basename(p)+':'+r.source.start.line+' '+r.selector+' '+a);}});
