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
const server=createServer(async(req,res)=>{
  try {
    if(req.method==="POST"){
      const name=ids[req.headers["next-action"]]; console.log("Action",name);
      console.log("Fixture request",name??"unmapped");
      if(!name){res.writeHead(400);res.end();return}
      res.setHeader("Content-Type","text/x-component");
      res.end('0:{"a":"$@1","f":"","q":"","i":false}\n1:'+JSON.stringify(await result(name, req))+'\n');
    }else if(req.url.startsWith("/quan-tri")){
      res.setHeader("Content-Type","text/html; charset=utf-8");
      res.end(html.replace("<head>",'<head><script>sessionStorage.setItem("dan-khue-account-token","local-test-fixture")</script>'));
    }else if(req.url.startsWith("/_next/static/")||req.url.startsWith("/phong-chu/")){
      const upstream=await fetch(source+req.url);
      res.setHeader("Content-Type",upstream.headers.get("content-type")||"application/octet-stream");
      res.end(Buffer.from(await upstream.arrayBuffer()));
    }else {res.writeHead(404);res.end()}
  }catch(error){console.log("Proxy error",error.message);res.writeHead(500);res.end()}
});
server.listen(0,"127.0.0.1");await once(server,"listening");
const chrome=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless=new","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--user-data-dir="+await mkdtemp(join(tmpdir(),"dk-posts-")),"about:blank"],{windowsHide:true});
const port = await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Chrome did not open a debugging port")),8000);
  chrome.once("exit",code=>{clearTimeout(timer);reject(Error("Chrome exited with "+code));});
  chrome.stderr.on("data",data=>{
    const match=String(data).match(/DevTools listening on ws:\/\/127.0.0.1:(\d+)/);
    if(match){clearTimeout(timer);resolve(match[1]);}
  });
});
const endpoint=await (await fetch("http://127.0.0.1:"+port+"/json/version")).json();
const ws=new WebSocket(endpoint.webSocketDebuggerUrl);
await once(ws,"open");
let counter=0;
const pending=new Map();
ws.onmessage=event=>{
  const message=JSON.parse(event.data);
  if(message.method==="Runtime.exceptionThrown") console.log("Browser",message.params.exceptionDetails.exception?.description); pending.get(message.id)?.(message);
  pending.delete(message.id);
};
function cdp(method,params={},sessionId){return new Promise((resolve,reject)=>{const id=++counter;pending.set(id,r=>r.error?reject(Error(r.error.message)):resolve(r.result));ws.send(JSON.stringify({id,method,params,sessionId}))});}
const timeout=setTimeout(()=>{console.error("Browser check timed out");chrome.kill();process.exit(1)},45000);
try{
 const {targetId}=await cdp("Target.createTarget",{url:"about:blank"});
 const {sessionId}=await cdp("Target.attachToTarget",{targetId,flatten:true});
 const cmd=(method,params)=>cdp(method,params,sessionId);
 const evaluate=async expression=>{const result=await cmd("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description);return result.result.value};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const sizes=async(width,height)=>cmd("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
 await cmd("Runtime.enable"); await sizes(1440,900);
 await cmd("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/quan-tri?muc=bai-viet"});
 async function waitFor(expression) {
  for(let i=0;i<110;i++){if(await evaluate(expression))return;await pause(160)}
  throw Error(await evaluate("document.body.innerText.slice(0,900)"));
 }
 async function capture(name){const {data}=await cmd("Page.captureScreenshot",{format:"png"});await writeFile(new URL(name+".png",import.meta.url),Buffer.from(data,"base64"))}
 await waitFor('document.querySelectorAll(".post-title").length===4').catch(async error=>{console.log(await evaluate('JSON.stringify({scripts:[...document.scripts].filter(s=>s.src).length, boot:!!window.next, resources:performance.getEntriesByType("resource").filter(r=>r.responseStatus>=400).map(r=>[r.name,r.responseStatus]), session:!!sessionStorage.getItem("dan-khue-account-token")})'));await capture("diagnostic");throw error;});
 await evaluate("document.fonts.ready");
 await capture("desktop");
 await evaluate('document.querySelector(".u039-tab").focus()');
 await cmd("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 await waitFor('document.querySelectorAll(".post-title").length===1 && document.activeElement.textContent==="Đã xuất bản"');
 await evaluate('document.querySelector(".u039-tab").click()');
 await waitFor('document.querySelectorAll(".post-title").length===4').catch(async error=>{console.log(await evaluate('JSON.stringify({scripts:[...document.scripts].filter(s=>s.src).length, boot:!!window.next, resources:performance.getEntriesByType("resource").filter(r=>r.responseStatus>=400).map(r=>[r.name,r.responseStatus]), session:!!sessionStorage.getItem("dan-khue-account-token")})'));await capture("diagnostic");throw error;});
 await evaluate('document.querySelector("input[type=search]").focus()');
 await cmd("Input.insertText",{text:"nha-xuong"});
 await cmd("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
 await waitFor('document.querySelectorAll(".post-title").length===1 && document.querySelector(".post-title").textContent.includes("nhà xưởng")');
 await evaluate('document.querySelector(".post-title").click()');
 await waitFor('!!document.querySelector(".post-admin .tiptap")');
 await capture("editor");
 await evaluate('document.querySelector(".post-edit-actions button").click()');
 await waitFor('!!document.querySelector(".post-table")');
 await sizes(375,844);
 await cmd("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"},{name:"prefers-color-scheme",value:"dark"}]});
 await evaluate('document.querySelector(".catalog-search input").value === "" || document.querySelector(".catalog-actions button").blur()');
 await capture("mobile");
 console.log(await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth, font:getComputedStyle(document.querySelector(".admin-top h1")).fontFamily, pageScheme:getComputedStyle(document.querySelector(".desk-posts")).colorScheme, motion:getComputedStyle(document.querySelector(".u039-pill")).transitionDuration})'));
} finally {
 clearTimeout(timeout);
 await cdp("Browser.close").catch(()=>{});
 server.close();
}