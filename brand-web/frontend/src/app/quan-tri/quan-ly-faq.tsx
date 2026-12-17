"use client";
import {useCallback,useEffect,useState} from "react";
import {deleteFAQ,listFAQs,saveFAQ,type FAQ} from "../faq-actions";

const MAX_IMAGE_SIZE=4*1024*1024;

async function optimizeFAQImage(file:File):Promise<File>{
 if(file.size<=MAX_IMAGE_SIZE)return file;
 if(file.size>25*1024*1024)throw new Error("Ảnh gốc vượt quá 25 MB. Vui lòng chọn ảnh nhỏ hơn.");
 let bitmap:ImageBitmap;
 try{bitmap=await createImageBitmap(file)}catch{throw new Error("Không đọc được ảnh này. Vui lòng chọn ảnh JPG, PNG hoặc WebP khác.")}
 const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement("canvas");
 canvas.width=Math.max(1,Math.round(bitmap.width*scale));
 canvas.height=Math.max(1,Math.round(bitmap.height*scale));
 const context=canvas.getContext("2d");
 if(!context){bitmap.close();throw new Error("Không thể tối ưu ảnh trong trình duyệt này.")}
 context.drawImage(bitmap,0,0,canvas.width,canvas.height);
 bitmap.close();
 for(const quality of [0.86,0.74,0.62,0.5]){
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));
  if(!blob||blob.type!=="image/webp")throw new Error("Trình duyệt không thể tối ưu ảnh. Vui lòng thử lại bằng Chrome hoặc Edge.");
  if(blob.size<=MAX_IMAGE_SIZE)return new File([blob],file.name.replace(/\.[^.]+$/,"")+".webp",{type:"image/webp",lastModified:Date.now()});
 }
 throw new Error("Ảnh vẫn còn quá lớn sau khi tối ưu. Vui lòng chọn ảnh khác.");
}

export default function QuanLyFAQ({token}:{token:string}){
 const [rows,setRows]=useState<FAQ[]>([]),[edit,setEdit]=useState<FAQ|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[busyLabel,setBusyLabel]=useState('Đang lưu…'),[uploadFeedback,setUploadFeedback]=useState('');
 const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{
  if(!token){setRows([]);return}
  try{setRows(await listFAQs(token));setError('')}catch(x){setError(x instanceof Error?x.message:'Không tải được FAQ.')}finally{setLoading(false)}
 },[token]);
 useEffect(()=>{let active=true;Promise.resolve().then(()=>{if(active)void load()});return ()=>{active=false}},[load]);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(!edit)return;
  setBusy(true);setBusyLabel('Đang lưu…');setError('');setUploadFeedback('');
  try{
   const form=new FormData(e.currentTarget);
   const selected=form.get('image_file');
   if(selected instanceof File&&selected.size){
    if(selected.size>MAX_IMAGE_SIZE){
     setBusyLabel('Đang tối ưu ảnh…');
     const optimized=await optimizeFAQImage(selected);
     form.set('image_file',optimized,optimized.name);
     setUploadFeedback(`Ảnh đã được tối ưu (${(selected.size/1024/1024).toFixed(1)} MB → ${(optimized.size/1024/1024).toFixed(1)} MB).`);
    }
   }
   setBusyLabel('Đang lưu…');
   await saveFAQ(token,form);
   setEdit(null);
   await load();
  }catch(x){setError(x instanceof Error?x.message:'Không thể lưu FAQ.')}
  finally{setBusy(false)}
 }
 async function removeFAQ(item:FAQ){
  if(!confirm(`Xóa câu hỏi “${item.question}” khỏi trang chủ?`))return;
  setBusy(true);setError('');
  try{await deleteFAQ(token,item.id);await load()}catch(x){setError(x instanceof Error?x.message:'Không thể xóa FAQ.')}
  finally{setBusy(false)}
 }
 return <section className="faq-admin">
  <header className="admin-top"><div><h1>Câu hỏi thường gặp</h1><p>Quản lý nội dung giải đáp hiển thị trên trang chủ.</p></div><button className="admin-primary" type="button" onClick={()=>setEdit({id:'faq-'+Date.now(),question:'',answer:'',image:''})}>+ Thêm câu hỏi</button></header>
  {error&&<p className="admin-error" role="alert">{error}</p>}
  {edit&&<section className="admin-editor faq-editor">
   <div className="faq-editor-heading"><div><h2>{rows.some(x=>x.id===edit.id)?'Chỉnh sửa câu hỏi':'Thêm câu hỏi thường gặp'}</h2><p>Viết ngắn gọn, rõ ràng để khách hàng dễ tìm thấy câu trả lời.</p></div><button className="admin-text-button" type="button" onClick={()=>setEdit(null)}>Đóng</button></div>
   <form onSubmit={submit} key={edit.id}>
    <input type="hidden" name="id" value={edit.id}/>
    <div className="faq-form-grid">
     <label>Câu hỏi<input name="question" required defaultValue={edit.question} placeholder="Ví dụ: Đan Khuê có cung cấp theo danh sách không?"/></label>
     <label className="faq-image-field">Ảnh minh họa <span>(JPG, PNG hoặc WebP · tự tối ưu ảnh lớn, tối đa 25 MB)</span><input type="hidden" name="image" value={edit.image}/><input name="image_file" type="file" accept="image/jpeg,image/png,image/webp"/><small>{edit.image?`Ảnh hiện tại: ${edit.image}`:'Chưa chọn ảnh'}</small>{uploadFeedback&&<small className="faq-upload-feedback" role="status">{uploadFeedback}</small>}</label>
     <label className="faq-answer-field">Câu trả lời<textarea name="answer" required rows={5} defaultValue={edit.answer} placeholder="Nhập câu trả lời cho khách hàng..."/></label>
    </div>
    <div className="admin-actions"><button className="admin-primary" disabled={busy}>{busy?busyLabel:'Lưu câu hỏi'}</button><button className="admin-secondary" type="button" onClick={()=>setEdit(null)}>Hủy</button></div>
   </form>
  </section>}
  <section className="admin-list faq-list">
   <div className="faq-list-heading"><div><h2>Danh sách câu hỏi</h2><p>Các câu hỏi đang được sử dụng trên website.</p></div><span>{rows.length} câu hỏi</span></div>
   <div className="admin-table-wrap"><table><thead><tr><th>Câu hỏi & câu trả lời</th><th>Ảnh minh họa</th><th>Thao tác</th></tr></thead><tbody>{rows.map(x=><tr key={x.id}><td><strong>{x.question}</strong><small>{x.answer}</small></td><td className="faq-image-path">{x.image||'Chưa có ảnh'}</td><td className="faq-actions"><button type="button" disabled={busy} onClick={()=>setEdit(x)}>Sửa</button><button type="button" className="danger" disabled={busy} onClick={()=>void removeFAQ(x)}>Xóa</button></td></tr>)}</tbody></table>{loading && <p className="desk-loading" role="status">Đang tải câu hỏi…</p>}{!loading&&!error&&!rows.length&&<div className="admin-empty"><strong>Chưa có câu hỏi nào</strong><span>Thêm câu hỏi đầu tiên để nội dung hiển thị trên trang chủ.</span></div>}</div>
  </section>
 </section>
}
