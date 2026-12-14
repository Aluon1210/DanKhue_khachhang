const fs = require('node:fs');
const path = require('node:path');
const postcss = require('../../brand-web/frontend/node_modules/postcss');
const root = path.resolve('brand-web/frontend/src/app');
const blue = 'var(--brand-primary)';
const white = 'var(--brand-white)';
const pattern = /#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{4}\b|#[\da-f]{3}\b|rgba?\([^)]*\)|\b(?:white|black)\b/gi;
const report = [];
function convert(value, prop) {
  return value.replace(pattern, color => {
    let rgb, alpha = 1;
    if (color === 'white') rgb = [255,255,255];
    else if (color === 'black') rgb = [0,0,0];
    else if (color.startsWith('#')) {
      let h = color.slice(1);
      if (h.length < 5) h = [...h].map(x=>x+x).join('');
      rgb = [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
      if (h.length === 8) alpha = +(parseInt(h.slice(6),16)/255).toFixed(3);
    } else {
      const parts = color.match(/[\d.]+%?/g);
      if (!parts || parts.length < 3) return color;
      rgb = parts.slice(0,3).map(Number);
      if(parts[3]) alpha = parts[3].endsWith('%') ? parseFloat(parts[3])/100 : Number(parts[3]);
    }
    const avg = rgb.reduce((a,b)=>a+b)/3;
    const pureWhite = rgb.every(x=>x===255);
    const custom = prop.startsWith('--');
    let isWhite = pureWhite || avg > 200;
    if (custom && /(?:ink|muted|chu-phu|text|accent|orange|dong|danger|warn|mint|success|navy|blue|xanh-chu|xanh-nhan|xanh-hai|xanh-sau|fg)/.test(prop) && !/(?:on-|tren-|accent-ink|soft)/.test(prop)) isWhite = pureWhite;
    if (custom && /(?:page|surface|card-bg|nen-nhat|pale|soft)/.test(prop)) isWhite = true;
    if (/shadow/.test(prop)) isWhite = pureWhite;
    if (/(?:border|line|vien)/.test(prop) && !pureWhite && alpha===1 && avg>125) return 'var(--brand-border)';
    if (alpha < 1) return `rgb(var(--brand-${isWhite ? 'white' : 'primary'}-rgb) / ${alpha})`;
    return isWhite ? white : blue;
  });
}
function walk(dir) {
  for (const item of fs.readdirSync(dir,{withFileTypes:true})) {
    const file = path.join(dir,item.name);
    if(item.isDirectory()) walk(file);
    else if(file.endsWith('.css')) {
      const original = fs.readFileSync(file,'utf8');
      const css = postcss.parse(original);
      let count=0;
      css.walkDecls(d=>{
        if(d.value.includes('url(')) return;
        const next=convert(d.value,d.prop);
        if(next!==d.value){d.value=next;count++;}
      });
      // Buttons formerly used dark text over orange; retain contrast over the new blue.
      css.walkRules(rule=>{
        const bg=rule.nodes?.find(n=>n.type==='decl' && /^(background|background-color)$/.test(n.prop));
        const fg=rule.nodes?.find(n=>n.type==='decl' && n.prop==='color');
        if(bg?.value===blue && fg?.value===blue) fg.value=white;
      });
      if(count){fs.writeFileSync(file,css.toString());report.push({file:path.relative(root,file),declarations:count});}
    }
  }
}
walk(root);
fs.writeFileSync('tmp/palette-20261214/source-report.json',JSON.stringify(report,null,2));
console.log({files:report.length,declarations:report.reduce((a,x)=>a+x.declarations,0)});
