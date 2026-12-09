import type {RowDataPacket} from "mysql2";
import {db} from "@/lib/co-so-du-lieu";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const id=Number((await params).id);
  if(!Number.isSafeInteger(id)||id<1)return new Response(null,{status:404});
  const [rows]=await db.execute<RowDataPacket[]>("SELECT image_data,mime_type FROM product_description_media WHERE id=?",[id]);
  if(!rows.length)return new Response(null,{status:404});
  return new Response(new Uint8Array(rows[0].image_data),{headers:{"Content-Type":rows[0].mime_type,"X-Content-Type-Options":"nosniff","Cache-Control":"public, max-age=86400"}});
}
