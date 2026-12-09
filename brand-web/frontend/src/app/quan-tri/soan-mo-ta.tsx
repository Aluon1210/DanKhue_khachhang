"use client";

import {useEffect,useRef,useState} from "react";
import {Editor} from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import {TableKit} from "@tiptap/extension-table";
import {getMedia,uploadMedia} from "./thu-vien-mo-ta";
import "./soan-mo-ta.css";

type Props={name:string;value:string;label:string;token:string;onChange?:(value:string)=>void};
type Media={id:number;title:string};
function serialized(editor:Editor){
  const html=editor.getHTML();
  return html==="<p></p>"?"":html;
}
function visualContent(value:string) {
  if(/<\/?[a-z][\w:-]*(?:\s[^<>]*)?\s*\/?>/i.test(value))return value;
  return value.split(/\r?\n/).map(line=>"<p>"+line.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")+"</p>").join("");
}
function validUrl(value:string,image:boolean){
  if(/^\/(?![\/\\])/.test(value))return true;
  try{return (image?["http:","https:"]:["http:","https:","mailto:","tel:"]).includes(new URL(value).protocol)}catch{return false}
}

export default function Description({name,value,label,token,onChange}:Props){
  const mount=useRef<HTMLDivElement>(null), editorRef=useRef<Editor|null>(null), initial=useRef(value);
  const [html,setHtml]=useState(value),[source,setSource]=useState(false),[,render]=useState(0);
  const [panel,setPanel]=useState<"link"|"media"|null>(null),[url,setUrl]=useState(""),[alt,setAlt]=useState("");
  const [media,setMedia]=useState<Media[]>([]),[more,setMore]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [expanded,setExpanded]=useState(false);
  useEffect(()=>{
    if(!mount.current)return;
    const editor=new Editor({
      element:mount.current,
      extensions:[StarterKit.configure({link:{openOnClick:false,autolink:true}}),Image,TextAlign.configure({types:["heading","paragraph"]}),TableKit],
      content:visualContent(initial.current),
      editorProps:{attributes:{role:"textbox","aria-label":label,"aria-multiline":"true",lang:"vi"}},
      onUpdate:({editor:e})=>{const next=serialized(e);setHtml(next);onChange?.(next)},
      onTransaction:()=>render(v=>v+1)
    });
    editorRef.current=editor;
    render(v=>v+1);
    return ()=>{editorRef.current=null;editor.destroy()};
  },[label]);
  const editor=editorRef.current;
  function changeMode(next:boolean){
    if(source===next||!editor)return;
    if(next)setHtml(serialized(editor));
    else {editor.commands.setContent(visualContent(html));setHtml(serialized(editor))}
    setPanel(null);setError("");setSource(next);
  }
  async function listImages(offset:number){
    setBusy(true);setError("");
    try{const rows=await getMedia(token,offset);setMedia(previous=>offset?[...previous,...rows]:rows);setMore(rows.length===24)}
    catch{setError("Không tải được thư viện ảnh. Hãy thử lại.")}finally{setBusy(false)}
  }
  function openPanel(type:"link"|"media"){
    setPanel(type);setError("");setAlt("");setUrl(type==="link"?editor?.getAttributes("link").href??"":"");
    if(type==="media")void listImages(0);
  }
  function insert(){
    if(!editor||!panel)return;
    const src=url.trim();
    if(!validUrl(src,panel==="media")){setError("Nhập đường dẫn hợp lệ.");return}
    const chain=editor.chain().focus();
    if(panel==="media")chain.setImage({src,alt}).run();
    else if(editor.state.selection.empty&&!editor.isActive("link"))chain.insertContent({type:"text",text:src,marks:[{type:"link",attrs:{href:src}}]}).run();
    else chain.extendMarkRange("link").setLink({href:src}).run();
    setPanel(null);setError("");
  }
  function button(title:string,caption:React.ReactNode,run:()=>unknown,active?:boolean,disabled=false){
    return <button type="button" title={title} aria-label={title} aria-pressed={active} disabled={disabled} onMouseDown={e=>e.preventDefault()} onClick={run}>{caption}</button>
  }
  return <section className={"sp-box wp-compose"+(expanded?" wp-expanded":"")} onKeyDown={e=>{if(e.key==="Escape"){setPanel(null);setExpanded(false)}}}>
    <div className="wp-heading"><h2>{label}</h2>{button(expanded?"Thu nhỏ":"Mở rộng",expanded?"Thu nhỏ":"Mở rộng",()=>setExpanded(!expanded))}</div>
    <div className="wp-modes">{button("Thêm ảnh từ thư viện","Thêm tệp",()=>openPanel("media"),undefined,source||!editor)}<div>{button("Chế độ trực quan","Trực quan",()=>changeMode(false),!source)}{button("Chỉnh sửa HTML","HTML",()=>changeMode(true),source)}</div></div>
    {!source&&editor&&<div role="group" aria-label={"Công cụ "+label} className="wp-tools">
      <select aria-label="Định dạng đoạn văn" value={editor.isActive("heading")?editor.getAttributes("heading").level:"p"} onChange={e=>{const chain=editor.chain().focus();if(e.target.value==="p")chain.setParagraph().run();else chain.setHeading({level:Number(e.target.value) as 1|2|3|4|5|6}).run()}}>
      <option value="p">Đoạn văn</option>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>Tiêu đề {n}</option>)}</select>
      {button("Đậm (Ctrl+B)",<b>B</b>,()=>editor.chain().focus().toggleBold().run(),editor.isActive("bold"))}
      {button("Nghiêng (Ctrl+I)",<i>I</i>,()=>editor.chain().focus().toggleItalic().run(),editor.isActive("italic"))}
      {button("Gạch chân (Ctrl+U)",<u>U</u>,()=>editor.chain().focus().toggleUnderline().run(),editor.isActive("underline"))}
      {button("Gạch ngang",<s>S</s>,()=>editor.chain().focus().toggleStrike().run(),editor.isActive("strike"))}
      {button("Danh sách dấu đầu dòng","• Danh sách",()=>editor.chain().focus().toggleBulletList().run(),editor.isActive("bulletList"))}
      {button("Danh sách đánh số","1. Danh sách",()=>editor.chain().focus().toggleOrderedList().run(),editor.isActive("orderedList"))}
      {button("Trích dẫn","Trích dẫn",()=>editor.chain().focus().toggleBlockquote().run(),editor.isActive("blockquote"))}
      <select aria-label="Căn lề" value={editor.getAttributes("heading").textAlign||editor.getAttributes("paragraph").textAlign||"left"} onChange={e=>editor.chain().focus().setTextAlign(e.target.value).run()}>{Object.entries({left:"Căn trái",center:"Căn giữa",right:"Căn phải",justify:"Căn đều"}).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
      {button("Chèn hoặc sửa liên kết","Liên kết",()=>openPanel("link"),editor.isActive("link"))}
      {button("Gỡ liên kết","Gỡ liên kết",()=>editor.chain().focus().extendMarkRange("link").unsetLink().run(),undefined,!editor.isActive("link"))}
      {button("Chèn đường kẻ ngang","Đường kẻ",()=>editor.chain().focus().setHorizontalRule().run())}
      {button("Chèn bảng 3 hàng 3 cột","Chèn bảng",()=>editor.chain().focus().insertTable({rows:3,cols:3,withHeaderRow:true}).run())}
      {editor.isActive("table")&&<>{button("Thêm hàng bên dưới","+ Hàng",()=>editor.chain().focus().addRowAfter().run())}{button("Thêm cột bên phải","+ Cột",()=>editor.chain().focus().addColumnAfter().run())}{button("Xóa hàng","Xóa hàng",()=>editor.chain().focus().deleteRow().run())}{button("Xóa cột","Xóa cột",()=>editor.chain().focus().deleteColumn().run())}{button("Xóa bảng","Xóa bảng",()=>editor.chain().focus().deleteTable().run())}</>}
      {button("Xóa định dạng","Xóa định dạng",()=>editor.chain().focus().unsetAllMarks().clearNodes().run())}
      {button("Hoàn tác (Ctrl+Z)","Hoàn tác",()=>editor.chain().focus().undo().run(),undefined,!editor.can().undo())}
      {button("Làm lại","Làm lại",()=>editor.chain().focus().redo().run(),undefined,!editor.can().redo())}
    </div>}
    {panel&&<div className="wp-insert" onKeyDown={e=>{if(e.key==="Enter"&&e.target instanceof HTMLInputElement&&e.target.type!=="file"){e.preventDefault();insert()}}}>
      <strong>{panel==="link"?"Chèn liên kết":"Thư viện ảnh mô tả"}</strong>
      {panel==="media"&&<><label>Tải ảnh JPG, PNG hoặc WebP (tối đa 4 MB)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{
        const file=e.target.files?.[0];e.target.value="";if(!file)return;
        if(file.size>4*1024*1024){setError("Ảnh vượt quá 4 MB.");return}
        setBusy(true);setError("");
        try{const form=new FormData();form.set("file",file);const img=await uploadMedia(token,form);setUrl("/api/anh-mo-ta/"+img.id);setAlt(img.title);setMedia(items=>[img,...items])}catch{setError("Không tải lên được ảnh. Hãy kiểm tra định dạng và thử lại.")}finally{setBusy(false)}
      }}/></label><small>Ảnh thư viện có đường dẫn công khai ngay khi tải lên.</small><div className="wp-library">{media.map(img=><button key={img.id} type="button" aria-pressed={url==="/api/anh-mo-ta/"+img.id} onClick={()=>{setUrl("/api/anh-mo-ta/"+img.id);setAlt(img.title)}}><img src={"/api/anh-mo-ta/"+img.id} alt={img.title}/></button>)}</div>{more&&button("Xem thêm ảnh","Xem thêm ảnh",()=>listImages(media.length),undefined,busy)}</>}
      <label>{panel==="link"?"Đường dẫn liên kết":"Đường dẫn ảnh"}<input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…"/></label>
      {panel==="media"&&<label>Văn bản thay thế<input value={alt} onChange={e=>setAlt(e.target.value)}/></label>}
      {error&&<p role="alert">{error}</p>}{button("Chèn vào mô tả","Chèn vào mô tả",insert,undefined,busy||!url.trim())}{button("Đóng","Đóng",()=>setPanel(null))}
    </div>}
    <div hidden={source} className="wp-surface" ref={mount}/>
    {source&&<textarea className="wp-source" aria-label={label+" (HTML)"} value={html} onChange={e=>setHtml(e.target.value)} rows={9} spellCheck={false}/>}
    <input type="hidden" name={name} value={html}/>
  </section>
}
