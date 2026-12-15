import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=path.resolve('tmp/gio-hang-moi');
fs.mkdirSync(dir,{recursive:true});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-extensions','--disable-background-networking','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir+'/profile-'+Date.now(),'about:blank'],{windowsHide:true});
const port=await new Promise(resolve=>proc.stderr.on('data',b=>{const m=String(b).match(/DevTools listening on ws:\/\/127.0.0.1:(\d+)/);if(m)resolve(m[1])}));
const tab=(await (await fetch('http://127.0.0.1:'+port+'/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0;const pending=new Map();
ws.onmessage=e=>{const v=JSON.parse(e.data); if(v.id){pending.get(v.id)?.(v);pending.delete(v.id)}else if(v.method==='Runtime.exceptionThrown')console.log(v.params.exceptionDetails.exception.description)};
async function send(method,params={}){const v=await new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});if(v.error)throw Error(v.error.message);return v.result}
async function js(expression){const v=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception.description);return v.result.value}
async function size(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await wait(170)}
async function shot(name,extra={}){const v=await send('Page.captureScreenshot',{...extra});fs.writeFileSync(dir+'/'+name+'.png',Buffer.from(v.data,'base64'))}
async function click(selector){await js('document.querySelector('+JSON.stringify(selector)+').click()');await wait(30)}
async function key(key,code=key){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:({Space:32,ArrowRight:39,Tab:9,Enter:13})[code]})}
const items=[{name:'Găng tay bảo hộ',variantName:'Găng tay chịu nhiệt',sku:'DK-BH-GANG-TAY-BT01',image:'/nhom-gang-tay.png',quantity:6},{name:'Dây đai an toàn toàn thân',variantName:'Trang bị an toàn trên cao',sku:'DK-BH-TREN-CAO-BT01',image:'/nhom-day-an-toan.png',quantity:5}].map((v,i)=>({...v,id:String(i),href:'/tim-kiem'}));
async function seed(list){await js("localStorage.setItem('dan-khue-cart',"+JSON.stringify(JSON.stringify(list))+");window.dispatchEvent(new Event('dan-khue-cart-change'))");await wait(450)}
try{
await send('Page.enable');await send('Runtime.enable');await size(1440,1000);
await send('Page.navigate',{url:process.env.CART_URL||'http://127.0.0.1:3014/gio-hang'});
for(let i=0;i<90;i++){if(await js("!!document.querySelector('.cart-empty')"))break;await wait(250)}
await wait(800);await js("document.fonts.ready.then(()=>true)");await seed(items);await wait(450);
await shot(process.argv[2]||'desktop');
console.log(await js("document.body.innerText.slice(0,430)"));
if(process.argv[2]!=='before')await eval('(async()=>{'+fs.readFileSync('tmp/kich-ban-gio-hang.txt','utf8')+'})()');
}finally{await send('Browser.close');ws.close();proc.kill()}
