"use server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getAccount } from "./actions";
import { revalidatePath } from "next/cache";
export type FAQ = { id:string; question:string; answer:string; image:string };
const file = path.join(process.cwd(), "src/data/faq.json");
async function auth(token:string){const a=await getAccount(token);if(!a||!['admin','editor'].includes(a.role))throw new Error('Bạn không có quyền quản lý FAQ.');}
async function read():Promise<FAQ[]>{return JSON.parse(await fs.readFile(file,'utf8')) as FAQ[]}
export async function listFAQs(token:string){await auth(token);return read()}
export async function saveFAQ(token:string, form:FormData){await auth(token);const id=String(form.get('id')||'').trim();const question=String(form.get('question')||'').trim();const answer=String(form.get('answer')||'').trim();if(!id||!question||!answer)throw new Error('Vui lòng nhập đầy đủ câu hỏi và câu trả lời.');let image=String(form.get('image')||'').trim();const upload=form.get('image_file');if(upload instanceof File&&upload.size){if(upload.size>4*1024*1024)throw new Error('Ảnh phải nhỏ hơn 4 MB.');const bytes=Buffer.from(await upload.arrayBuffer());const ext=upload.type==='image/png'?'png':upload.type==='image/webp'?'webp':upload.type==='image/jpeg'?'jpg':'';if(!ext)throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP.');await fs.mkdir(path.join(process.cwd(),'public/faq'),{recursive:true});await fs.writeFile(path.join(process.cwd(),'public/faq',id+'.'+ext),bytes);image='/faq/'+id+'.'+ext;}const rows=await read();const next=rows.some(x=>x.id===id)?rows.map(x=>x.id===id?{...x,question,answer,image:image||x.image}:x):[...rows,{id,question,answer,image}];await fs.writeFile(file,JSON.stringify(next,null,2)+'\n','utf8');revalidatePath('/');}
export async function deleteFAQ(token:string,id:string){await auth(token);const rows=await read();await fs.writeFile(file,JSON.stringify(rows.filter(x=>x.id!==id),null,2)+'\n','utf8');revalidatePath('/');}
