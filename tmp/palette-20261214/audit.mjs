export async function audit(page){return page.evaluate(()=>{
 const colors={},invisible=[];
 for(const el of document.querySelectorAll('body *')){
  if(!el.checkVisibility({checkOpacity:true})||el.closest('nextjs-portal'))continue;
  const s=getComputedStyle(el);
  const props=['color','backgroundColor','boxShadow','backgroundImage'];
  if(s.borderTopStyle!=='none')props.push('borderTopColor');
  if(s.outlineStyle!=='none')props.push('outlineColor');
  if(el instanceof SVGElement&&el.tagName!=='svg')props.push('fill','stroke');
  for(const p of props)for(const m of s[p].matchAll(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g)){
   if(m[4]==='0')continue;
   if((m[1]==='3'&&m[2]==='3'&&m[3]==='130')||(m[1]==='255'&&m[2]==='255'&&m[3]==='255'))continue;
   const key=m[0];if((colors[key]??=[]).length<3)colors[key].push({cls:typeof el.className==='string'?el.className:el.tagName,property:p});
  }
  if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
  if(el.matches('.u039-tab[aria-selected="true"]'))continue;
  let bg=s.backgroundColor,parent=el,gradient=s.backgroundImage!=='none';
  while(bg==='rgba(0, 0, 0, 0)'&&(parent=parent.parentElement)){
   const ps=getComputedStyle(parent);bg=ps.backgroundColor;gradient ||= ps.backgroundImage!=='none';
  }
  if(!gradient&&bg===s.color)invisible.push({cls:el.className,text:el.textContent.trim().slice(0,65),color:s.color});
 }
 return {title:document.title,colors,invisible,overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('a[href]')].map(x=>x.getAttribute('href')).filter(x=>/^\/(bai-viet|san-pham|tu-van)\//.test(x)).slice(0,3)};
});}
