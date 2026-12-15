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
      const name=ids[req.headers["next-action"]];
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
  }catch{res.writeHead(500);res.end()}
});
server.listen(3137,"127.0.0.1");await once(server,"listening");
console.log("Fixture ready");