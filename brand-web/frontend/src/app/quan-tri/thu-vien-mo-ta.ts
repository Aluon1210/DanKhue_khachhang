"use server";
import { getAccount } from "../actions";
import { db } from "@/lib/co-so-du-lieu";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

async function authorize(token:string) {
  const user=await getAccount(token);
  if(!user || !["admin","editor","author"].includes(user.role)) throw new Error("Bạn cần quyền biên tập nội dung.");
}
export async function getMedia(token:string,offset=0):Promise<{id:number;title:string}[]> {
  await authorize(token);
  if(!Number.isSafeInteger(offset)||offset<0) throw new Error("Trang không hợp lệ.");
  const [rows]=await db.query<RowDataPacket[]>("SELECT id,title FROM product_description_media ORDER BY id DESC LIMIT 24 OFFSET ?",[offset]);
  return rows.map(({id,title})=>({id,title}));
}
export async function uploadMedia(token:string,form:FormData){
  await authorize(token);
  const file=form.get("file");
  if(!(file instanceof File)||!file.size||file.size>4*1024*1024) throw new Error("Chọn một ảnh tối đa 4 MB.");
  const bytes=Buffer.from(await file.arrayBuffer());
  const mime=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?"image/png":
    bytes.subarray(0,3).equals(Buffer.from([255,216,255]))?"image/jpeg":
    bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP"?"image/webp":null;
  if(!mime) throw new Error("Ảnh cần có định dạng JPG, PNG hoặc WebP.");
  const title=file.name.replace(/\.[^.]+$/,"").slice(0,180)||"Ảnh sản phẩm";
  const [row]=await db.execute<ResultSetHeader>("INSERT INTO product_description_media(title,mime_type,image_data) VALUES (?,?,?)",[title,mime,bytes]);
  return {id:row.insertId,title};
}
