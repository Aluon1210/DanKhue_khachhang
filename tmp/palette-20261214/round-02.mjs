const task=await taskSpace(14),page=task.page('p1');
await page.reload();
await page.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--brand-primary').trim()==='#030382');
console.log(await page.evaluate(()=>{
 const colors={},invisible=[];
 const props=['color','backgroundColor','borderTopColor','outlineColor','boxShadow','backgroundImage','fill','stroke'];
 for(const el of document.querySelectorAll('body *')){
  if(!el.checkVisibility()||el.closest('nextjs-portal'))continue;
  const s=getComputedStyle(el);
  for(const p of props){const v=s[p];for(const m of v.matchAll(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g)){if(m[4]==='0')continue;if((m[1]==='3'&&m[2]==='3'&&m[3]==='130')||(m[1]==='255'&&m[2]==='255'&&m[3]==='255'))continue;const key=m[0];(colors[key]??=[]).length<5&&colors[key].push({tag:el.tagName,cls:el.className,property:p});}}
  if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
  let bg=s.backgroundColor,parent=el;
  while(bg==='rgba(0, 0, 0, 0)'&&(parent=parent.parentElement))bg=getComputedStyle(parent).backgroundColor;
  if(bg===s.color)invisible.push({tag:el.tagName,cls:el.className,text:el.textContent.trim().slice(0,65),color:s.color});
 }
 return {colors,invisible,overflow:document.documentElement.scrollWidth>innerWidth};
}));
console.log(await page.screenshot({path:'C:/xampp/htdocs/DanKhue_khachhang/tmp/palette-20261214/home-desktop.png',fullPage:true}));
