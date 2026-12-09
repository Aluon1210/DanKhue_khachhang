import {createServer} from "node:http";
import {spawn} from "node:child_process";
import {mkdtemp,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {once} from "node:events";
const source="http://localhost:8082";
const html=await(await fetch(source+"/quan-tri?muc=san-pham")).text();
const ids={};
for(const [,url] of html.matchAll(/<script src="([^"]+)/g)){
  const code=await(await fetch(source+url)).text();
  for(const m of code.matchAll(/"([a-f0-9]{40,})"[^;]{0,180}?"(getAccount|catalogue|listAdminBanners|listAdminVariants|variantDefinitions|saveAdminVariant)"/g))ids[m[1]]=m[2];
}
console.log("Fixture actions",Object.values(ids));
if(!Object.values(ids).includes("catalogue"))throw Error("Missing fixture action mapping");
const item={id:1,name:"Giấy A4",sku:"DK-A4",status:"published",stock_status:"in_stock",stock_quantity:12,pricing_mode:"quote",category_ids:"1",kind:"simple",seo_title:"Giấy A4",short_description:"Giấy văn phòng.",is_featured:0};
item.variant_field_slug="van-phong-pham-tron-goi";
const defs=[["bao-ho-lao-dong","kich_co","Kích cỡ"],["thiet-bi-vat-tu","cau_hinh","Cấu hình"],["van-phong-pham-tron-goi","kho_giay","Khổ giấy"]].map(([field_slug,code,label])=>({field_slug,code,label,data_type:"text",allowed_values:[],is_required:0}));
const values={getAccount:{id:1,role:"admin",name:"Tài khoản kiểm thử"},catalogue:{categories:[{id:1,name:"Văn phòng phẩm"}],items:[item]},listAdminBanners:[],listAdminVariants:[],variantDefinitions:defs,saveAdminVariant:123};
const server=createServer(async(req,res)=>{
  try {
    if(req.method==="POST"){
      const name=ids[req.headers["next-action"]];
      console.log("Fixture request",name??"unmapped");
      if(!name){res.writeHead(400);res.end();return}
      res.setHeader("Content-Type","text/x-component");
      res.end('0:{"a":"$@1","f":"","q":"","i":false}\n1:'+JSON.stringify(values[name])+'\n');
    }else if(req.url.startsWith("/quan-tri")){
      res.setHeader("Content-Type","text/html; charset=utf-8");
      res.end(html.replace("<head>",'<head><script>sessionStorage.setItem("dan-khue-account-token","local-test-fixture")</script>'));
    }else if(req.url.startsWith("/_next/static/")||req.url.startsWith("/phong-chu/")){
      const upstream=await fetch(source+req.url);
      res.setHeader("Content-Type",upstream.headers.get("content-type")||"application/octet-stream");
      res.end(Buffer.from(await upstream.arrayBuffer()));
    }else {res.writeHead(404);res.end()}
  }catch{res.writeHead(500);res.end()}
});
server.listen(0,"127.0.0.1");await once(server,"listening");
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
 await sizes(1440,900);
 await cmd("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/quan-tri?muc=san-pham"});
 for(let i=0;i<60&&!await evaluate('!!document.querySelector(".catalog-name")');i++)await pause(150);
 if(!await evaluate('!!document.querySelector(".catalog-name")'))throw Error(await evaluate("document.body.innerText"));
 async function capture(name){const {data}=await cmd("Page.captureScreenshot",{format:"png"});await writeFile(new URL(name,import.meta.url),Buffer.from(data,"base64"))}
 await capture("quan-tri-desktop.png");
 await evaluate('document.querySelector(".catalog-filter-toggle").click()');await pause(100);
 if(!await evaluate('document.querySelector("#catalog-filter-fields").offsetHeight > 0'))throw Error("Filters did not open");
 await evaluate('document.querySelector(".catalog-tabs button:nth-child(2)").click()');await pause(100);
 if(!await evaluate('document.querySelector(".admin-empty").textContent.includes("Không tìm thấy")'))throw Error("Draft filter failed");
 await evaluate('document.querySelector(".catalog-reset").click()');await pause(100);
 await evaluate('document.querySelector(".catalog-filter-toggle").click();document.querySelector(".catalog-expand").click()');await pause(100);
 if(!await evaluate('document.querySelector(".catalog-details").offsetHeight > 0'))throw Error("Missing details");
 await evaluate('document.querySelector(".catalog-expand").click()');
 await evaluate('document.querySelector(".catalog-heading .admin-primary").click()');await pause(120);
 if(!await evaluate('!!document.querySelector(".sp-layout input[name=name]")'))throw Error("Missing editor");
 await evaluate('document.querySelector(".sp-admin .admin-top button").click()');await pause(100);
 await sizes(390,844);await pause(160);
 console.log("Mobile widths",await evaluate('({viewport:innerWidth,body:document.documentElement.scrollWidth,table:document.querySelector("table").offsetWidth})'));
 await capture("quan-tri-mobile.png");
 await evaluate('document.querySelector(".desk-menu").click()');await pause(100);
 if(!await evaluate('document.querySelector("#desk-nav").offsetHeight>0'))throw Error("Mobile navigation failed");
 console.log("PASS catalogue render, status filter, reset, expand, mobile menu");
 await sizes(1440,900);await cmd("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/quan-tri?muc=bien-the"});
 for(let i=0;i<60&&!await evaluate('!!document.querySelector(".variant-schema")');i++)await pause(150);
 const tabs='.variant-sectors button';
 if(!await evaluate('!!document.querySelector(".variant-schema")'))throw Error(await evaluate("document.body.innerText"));
 for(const [i,def] of defs.entries()){
   await evaluate('document.querySelectorAll("'+tabs+'")['+i+'].click()');await pause(75);
   const label=await evaluate('document.querySelector(".variant-schema ul").textContent');
   if(label!==def.label)throw Error("Unexpected schema "+label);
   const disabled=await evaluate('document.querySelector(".variant-heading button").disabled');
   if(disabled!==(i<2))throw Error("Product grouping failed");
 }
 await evaluate('document.querySelector(".variant-heading button").click()');await pause(100);
 if(!await evaluate('document.querySelector("[name=product_id]").options.length===1 && !!document.querySelector("[name=attr-kho_giay]") && !document.querySelector("[name=attr-kich_co]")'))throw Error("Variant editor field mismatch");
 console.log("PASS three sector tabs, scoped products, scoped editor attributes");
}finally{clearTimeout(timeout);await cdp("Browser.close").catch(()=>{});server.closeAllConnections();server.close()}
