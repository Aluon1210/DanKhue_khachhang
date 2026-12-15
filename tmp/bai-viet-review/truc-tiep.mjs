import {createServer} from "node:http";
import {spawn} from "node:child_process";
import {mkdtemp,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {once} from "node:events";
const source="http://127.0.0.1:3017";
const html=await(await fetch(source+"/quan-tri?muc=bai-viet")).text();
const ids={};
for(const [,url] of html.matchAll(/<script src="([^"]+)/g)){
  const code=await(await fetch(source+url)).text();
  for(const m of code.matchAll(/"([a-f0-9]{40,})"[^;]{0,180}?"(getAccount|listAdminContent|listAdminBanners|getAdminContent)"/g))ids[m[1]]=m[2];
}
console.log("Fixture actions",Object.values(ids));
if(!Object.values(ids).includes("listAdminContent"))throw Error("Missing fixture action mapping");

const rows = [
  ["Cách chọn găng tay bảo hộ theo công việc", "cach-chon-gang-tay-bao-ho", "Nhận biết chất liệu và tiêu chuẩn phù hợp với môi trường làm việc.", "published"],
  ["Danh sách vật tư cần chuẩn bị cho nhà xưởng", "danh-sach-vat-tu-nha-xuong", "Tổng hợp thiết bị và vật tư theo từng khu vực vận hành.", "draft"],
  ["Hướng dẫn kiểm tra mũ bảo hộ trước khi sử dụng", "kiem-tra-mu-bao-ho", "Các bước kiểm tra nhanh trước ca làm việc.", "in_review"],
  ["Chọn giấy in cho văn phòng", "chon-giay-in-van-phong", "", "archived"]
].map(([title,slug,excerpt,status],i)=>({id:i+1,title,slug,excerpt,status,updated_at:"2026-12-15T02:00:00Z", content:"<p>Nội dung bài viết kiểm thử.</p>",category_id:1}));
const categories = [{id:1,name:"Hướng dẫn"}];
async function result(name,req) {
  const parts = [];
  for await (const part of req) parts.push(part);
  const args = name==="listAdminContent" || name==="getAdminContent" ? JSON.parse(Buffer.concat(parts)) : [];
  if(name==="getAccount") return {id:1,role:"admin",name:"Tài khoản kiểm thử"};
  if(name==="getAdminContent") return rows.find(row=>row.id===args[2]);
  if(name==="listAdminContent") {
    const [, ,query,status,page] = args;
    const items=rows.filter(row=>(!status||row.status===status)&&(!query||row.title.includes(query)||row.slug.includes(query)));
    return {data:{items,total:items.length,page,perPage:10},categories};
  }
  return [];
}
const chrome=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless=new","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-pipe","--user-data-dir="+await mkdtemp(join(tmpdir(),"dk-catalog-")),"about:blank"],{stdio:["ignore","ignore","ignore","pipe","pipe"],windowsHide:true});
let counter=0,buffer=Buffer.alloc(0);const pending=new Map();
chrome.stdio[4].on("data",chunk=>{
  buffer=Buffer.concat([buffer,chunk]);
  for(let n;(n=buffer.indexOf(0))!==-1;){const msg=JSON.parse(buffer.subarray(0,n));buffer=buffer.subarray(n+1);pending.get(msg.id)?.(msg);pending.delete(msg.id)}
});
function cdp(method,params={},sessionId){return new Promise((resolve,reject)=>{const id=++counter;pending.set(id,r=>r.error?reject(Error(r.error.message)):resolve(r.result));chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+"\0")})}
const timeout=setTimeout(()=>{console.error("Browser check timed out");chrome.kill();process.exit(1)},45000);
try{
 const {targetId}=await cdp("Target.createTarget",{url:"about:blank"});
 const {sessionId}=await cdp("Target.attachToTarget",{targetId,flatten:true});
 const cmd=(method,params)=>cdp(method,params,sessionId);
 const evaluate=async expression=>{const result=await cmd("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description);return result.result.value};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const sizes=async(width,height)=>cmd("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
 await cmd("Page.enable"); await cmd("Runtime.enable"); await sizes(1440,900);
 await cmd("Page.addScriptToEvaluateOnNewDocument",{source:`
   (() => { const fixtureRows = ${JSON.stringify(rows)};
   const fixtureCategories = ${JSON.stringify(categories)};
   const actionNames = ${JSON.stringify(ids)};
   sessionStorage.setItem("dan-khue-account-token","local-test-fixture");
   const appFetch = window.fetch;
   window.fetch = async (url, init) => {
     const name = actionNames[new Headers(init?.headers).get("next-action")];
     if (!name || init?.method !== "POST") return appFetch(url,init);
     const args = typeof init.body === "string" ? JSON.parse(init.body) : [];
     let result = [];
     if(name==="getAccount") result={id:1,role:"admin",name:"Tài khoản kiểm thử"};
     if(name==="getAdminContent") result=fixtureRows.find(row=>row.id===args[2]);
     if(name==="listAdminContent"){
       const [,,,status,page]=args;
       const query=args[2];
       const items=fixtureRows.filter(row=>(!status||row.status===status)&&(!query||row.title.includes(query)||row.slug.includes(query)));
       result={data:{items,total:items.length,page:page||1,perPage:10},categories:fixtureCategories};
     }
     return new Response('0:{"a":"$@1","f":"","q":"","i":false}\\n1:'+JSON.stringify(result)+'\\n',{headers:{"Content-Type":"text/x-component"}});
   }; })();
 `});
 await cmd("Page.navigate",{url:source+"/quan-tri?muc=bai-viet"});
 async function waitFor(expression) {
  for(let i=0;i<110;i++){if(await evaluate(expression))return;await pause(160)}
  throw Error(await evaluate("document.body.innerText.slice(0,900)"));
 }
 async function capture(name){const {data}=await cmd("Page.captureScreenshot",{format:"png"});await writeFile(new URL(name+".png",import.meta.url),Buffer.from(data,"base64"))}
 await waitFor('document.querySelectorAll(".post-title").length===4').catch(async error=>{console.log(await evaluate('JSON.stringify({scripts:[...document.scripts].filter(s=>s.src).length, boot:!!window.next, resources:performance.getEntriesByType("resource").filter(r=>r.responseStatus>=400).map(r=>[r.name,r.responseStatus]), session:!!sessionStorage.getItem("dan-khue-account-token")})'));await capture("diagnostic");throw error;});
 await evaluate("document.fonts.ready");
 await capture("desktop");
 await sizes(375,844);
 await cmd("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"},{name:"prefers-color-scheme",value:"dark"}]});
 await pause(180);
 const mobile = await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth, font:getComputedStyle(document.querySelector(".admin-top h1")).fontFamily, pageScheme:getComputedStyle(document.querySelector(".desk-posts")).colorScheme, motion:getComputedStyle(document.querySelector(".u039-pill")).transitionDuration})');
 if(mobile.width!==375 || mobile.scrollWidth>375) throw Error(JSON.stringify(mobile));
 console.log(mobile);
 await capture("mobile");
 await sizes(1440,900);
 await cmd("Emulation.setEmulatedMedia",{features:[]});
 await evaluate('document.querySelector(".u039-tab").focus()');
 await cmd("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 await cmd("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 await waitFor('document.querySelectorAll(".post-title").length===1 && document.activeElement.getAttribute("aria-pressed")==="true"');
 console.log("Keyboard filter passed");
 await evaluate('document.querySelector(".post-title").click()');
 await waitFor('!!document.querySelector(".post-admin .tiptap")');
 await capture("editor");
 await evaluate('document.querySelector(".post-edit-actions button").click()');
 await waitFor('!!document.querySelector(".post-table")');
 await evaluate('document.querySelector(".u039-tab").click()');
 await waitFor('document.querySelectorAll(".post-title").length===4');
 await evaluate('document.querySelector("input[type=search]").focus()');
 await cmd("Input.insertText",{text:"nha-xuong"});
 await evaluate('document.querySelector(".catalog-actions").requestSubmit()');
 await waitFor('document.querySelectorAll(".post-title").length===1 && document.querySelector(".post-title-cell small").textContent.includes("nha-xuong")');
 console.log("Search and edit passed");
} finally {
 clearTimeout(timeout);
 chrome.kill();

}