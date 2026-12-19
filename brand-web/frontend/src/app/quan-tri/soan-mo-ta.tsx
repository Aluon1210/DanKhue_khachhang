"use client";

import {useEffect,useRef,useState} from "react";
import {Editor} from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import {TableKit} from "@tiptap/extension-table";
import ChonAnh,{duongDanAnhThuVien,taiAnhLen} from "./chon-anh";
import {AnhChuThich,VideoYouTube,coAnh,maYouTube} from "./khoi-bai-viet";
import {NutKyTu,NutMauVaCo,dinhDangChu,lamSachKhiDan} from "./dinh-dang-chu";
import TimThayThe,{TimTrongBai} from "./tim-thay-the";
import "./soan-mo-ta.css";

type Props={name:string;value:string;label:string;token:string;onChange?:(value:string)=>void;article?:boolean};
type Panel="link"|"media"|"video"|"find";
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

export default function Description({name,value,label,token,onChange,article=false}:Props){
  const mount=useRef<HTMLDivElement>(null), editorRef=useRef<Editor|null>(null), initial=useRef(value);
  const [html,setHtml]=useState(value),[source,setSource]=useState(false),[,render]=useState(0);
  const [panel,setPanel]=useState<Panel|null>(null),[url,setUrl]=useState(""),[alt,setAlt]=useState(""),[newTab,setNewTab]=useState(false);
  const [uploading,setUploading]=useState(false),[error,setError]=useState("");
  const [expanded,setExpanded]=useState(false);
  useEffect(()=>{
    if(!mount.current)return;
    // Ảnh dán hoặc kéo thả vào bài được đưa thẳng lên thư viện.
    async function addFiles(files:File[],position:number){
      setUploading(true);setError("");
      try{
        for(const file of files){
          const image=await taiAnhLen(token,file);
          if(editorRef.current!==editor)return;
          editor.chain().insertContentAt(Math.min(position,editor.state.doc.content.size),{type:"figure",attrs:{src:duongDanAnhThuVien(image.id),alt:image.title}}).run();
        }
      }catch(cause){setError(cause instanceof Error?cause.message:"Không tải lên được ảnh.")}finally{setUploading(false)}
    }
    const imageFiles=(data:DataTransfer|null)=>[...(data?.files??[])].filter(file=>file.type.startsWith("image/"));
    const editor:Editor=new Editor({
      element:mount.current,
      extensions:[StarterKit.configure({link:{openOnClick:false,autolink:true,HTMLAttributes:{target:null,rel:null}}}),Image,...(article?[AnhChuThich,VideoYouTube,TimTrongBai,...dinhDangChu]:[]),TextAlign.configure({types:["heading","paragraph"]}),TableKit],
      content:visualContent(initial.current),
      editorProps:{attributes:{role:"textbox","aria-label":label,"aria-multiline":"true",lang:"vi"},...(article?{
        // Chừa chỗ cho thanh công cụ dính ở đầu màn hình khi cuộn tới con trỏ.
        scrollThreshold:{top:260,right:0,bottom:20,left:0},scrollMargin:{top:280,right:5,bottom:40,left:5},
        transformPastedHTML:lamSachKhiDan,
        handlePaste:(view,event)=>{const files=imageFiles(event.clipboardData);if(!files.length||event.clipboardData?.getData("text/html"))return false;void addFiles(files,view.state.selection.to);return true},
        handleDrop:(view,event,_slice,moved)=>{const files=moved?[]:imageFiles(event.dataTransfer);if(!files.length)return false;event.preventDefault();void addFiles(files,view.posAtCoords({left:event.clientX,top:event.clientY})?.pos??view.state.selection.to);return true},
        handleClickOn:(_view,_pos,node,nodePos,event)=>node.type.name==="figure"&&event.target instanceof HTMLImageElement&&editor.commands.setNodeSelection(nodePos)
      }:{})},
      onUpdate:({editor:e})=>{const next=serialized(e);setHtml(next);onChange?.(next)},
      onTransaction:()=>render(v=>v+1)
    });
    editorRef.current=editor;
    render(v=>v+1);
    return ()=>{editorRef.current=null;editor.destroy()};
  },[label,token,article,onChange]);
  const editor=editorRef.current;
  function changeMode(next:boolean){
    if(source===next||!editor)return;
    if(next)setHtml(serialized(editor));
    else {editor.commands.setContent(visualContent(html));setHtml(serialized(editor))}
    setPanel(null);setError("");setSource(next);
  }
  function openPanel(type:Panel){
    setPanel(type);setError("");setAlt("");setNewTab(type==="link"&&editor?.getAttributes("link").target==="_blank");setUrl(type==="link"?editor?.getAttributes("link").href??"":"");
  }
  function insert(){
    if(!editor||!panel||panel==="find")return;
    const src=url.trim();
    if(panel==="video"){
      const id=maYouTube(src);
      if(!id){setError("Dán liên kết video YouTube hợp lệ.");return}
      editor.chain().focus().insertContent({type:"video",attrs:{src:"https://www.youtube-nocookie.com/embed/"+id}}).run();
      setPanel(null);setError("");return;
    }
    if(!validUrl(src,panel==="media")){setError("Nhập đường dẫn hợp lệ.");return}
    const chain=editor.chain().focus(), href={href:src,target:newTab?"_blank":null};
    if(panel==="media"&&article){if(!alt.trim()){setError("Nhập văn bản thay thế mô tả ảnh.");return}chain.insertContent({type:"figure",attrs:{src,alt:alt.trim()}}).run()}
    else if(panel==="media")chain.setImage({src,alt}).run();
    else if(editor.state.selection.empty&&!editor.isActive("link"))chain.insertContent({type:"text",text:src,marks:[{type:"link",attrs:href}]}).run();
    else chain.extendMarkRange("link").setLink(href).run();
    setPanel(null);setError("");
  }
  function button(title:string,caption:React.ReactNode,run:()=>unknown,active?:boolean,disabled=false){
    return <button type="button" title={title} aria-label={title} aria-pressed={active} disabled={disabled} onMouseDown={e=>e.preventDefault()} onClick={run}>{caption}</button>
  }
  return <section className={"sp-box wp-compose"+(expanded?" wp-expanded":"")} onKeyDown={e=>{if(e.key==="Escape"){setPanel(null);setExpanded(false)}}}>
    <div className="wp-heading"><h2>{label}</h2>{button(expanded?"Thu nhỏ":"Mở rộng",expanded?"Thu nhỏ":"Mở rộng",()=>setExpanded(!expanded))}</div>
    <div className="wp-modes">{button("Thêm ảnh từ thư viện","Thêm ảnh",()=>openPanel("media"),undefined,source||!editor)}<div>{button("Chế độ trực quan","Trực quan",()=>changeMode(false),!source)}{button("Chỉnh sửa HTML","HTML",()=>changeMode(true),source)}</div></div>
    <div className="wp-bar">
    {!source&&editor&&<div role="group" aria-label={"Công cụ "+label} className="wp-tools">
      <select aria-label="Định dạng đoạn văn" value={editor.isActive("heading")?editor.getAttributes("heading").level:"p"} onChange={e=>{const chain=editor.chain().focus();if(e.target.value==="p")chain.setParagraph().run();else chain.setHeading({level:Number(e.target.value) as 1|2|3|4|5|6}).run()}}>
      <option value="p">Đoạn văn</option>{(article?[2,3,4]:[1,2,3,4,5,6]).map(n=><option key={n} value={n}>Tiêu đề {n}</option>)}{article&&[1,5,6].includes(editor.getAttributes("heading").level)&&<option value={editor.getAttributes("heading").level}>Tiêu đề {editor.getAttributes("heading").level}</option>}</select>
      {button("Đậm (Ctrl+B)",<b>B</b>,()=>editor.chain().focus().toggleBold().run(),editor.isActive("bold"))}
      {button("Nghiêng (Ctrl+I)",<i>I</i>,()=>editor.chain().focus().toggleItalic().run(),editor.isActive("italic"))}
      {button("Gạch chân (Ctrl+U)",<u>U</u>,()=>editor.chain().focus().toggleUnderline().run(),editor.isActive("underline"))}
      {button("Gạch ngang",<s>S</s>,()=>editor.chain().focus().toggleStrike().run(),editor.isActive("strike"))}
      {article&&<>
        <NutMauVaCo editor={editor}/>
        {button("Chỉ số trên",<>x<sup>2</sup></>,()=>editor.chain().focus().unsetSubscript().toggleSuperscript().run(),editor.isActive("superscript"))}
        {button("Chỉ số dưới",<>x<sub>2</sub></>,()=>editor.chain().focus().unsetSuperscript().toggleSubscript().run(),editor.isActive("subscript"))}
      </>}
      {button("Danh sách dấu đầu dòng","• Danh sách",()=>editor.chain().focus().toggleBulletList().run(),editor.isActive("bulletList"))}
      {button("Danh sách đánh số","1. Danh sách",()=>editor.chain().focus().toggleOrderedList().run(),editor.isActive("orderedList"))}
      {article&&editor.isActive("listItem")&&<>
        {button("Thụt mục vào trong (Tab)","Thụt vào",()=>editor.chain().focus().sinkListItem("listItem").run(),undefined,!editor.can().sinkListItem("listItem"))}
        {button("Đưa mục ra ngoài (Shift+Tab)","Lùi ra",()=>editor.chain().focus().liftListItem("listItem").run())}
      </>}
      {button("Trích dẫn","Trích dẫn",()=>editor.chain().focus().toggleBlockquote().run(),editor.isActive("blockquote"))}
      <select aria-label="Căn lề" value={editor.getAttributes("heading").textAlign||editor.getAttributes("paragraph").textAlign||"left"} onChange={e=>editor.chain().focus().setTextAlign(e.target.value).run()}>{Object.entries({left:"Căn trái",center:"Căn giữa",right:"Căn phải",justify:"Căn đều"}).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
      {article&&button("Chèn ảnh từ thư viện hoặc tải lên","Chèn ảnh",()=>openPanel("media"))}
      {button("Chèn hoặc sửa liên kết","Liên kết",()=>openPanel("link"),editor.isActive("link"))}
      {button("Gỡ liên kết","Gỡ liên kết",()=>editor.chain().focus().extendMarkRange("link").unsetLink().run(),undefined,!editor.isActive("link"))}
      {button("Chèn đường kẻ ngang","Đường kẻ",()=>editor.chain().focus().setHorizontalRule().run())}
      {article&&button("Chèn video YouTube","Video",()=>openPanel("video"))}
      {button("Chèn bảng 3 hàng 3 cột","Chèn bảng",()=>editor.chain().focus().insertTable({rows:3,cols:3,withHeaderRow:true}).run())}
      {editor.isActive("table")&&<>{button("Thêm hàng bên dưới","+ Hàng",()=>editor.chain().focus().addRowAfter().run())}{button("Thêm cột bên phải","+ Cột",()=>editor.chain().focus().addColumnAfter().run())}{button("Xóa hàng","Xóa hàng",()=>editor.chain().focus().deleteRow().run())}{button("Xóa cột","Xóa cột",()=>editor.chain().focus().deleteColumn().run())}{article&&<>{button("Gộp các ô đang bôi đen, hoặc tách ô đã gộp","Gộp/tách ô",()=>editor.chain().focus().mergeOrSplit().run(),undefined,!editor.can().mergeOrSplit())}{button("Bật hoặc tắt hàng tiêu đề","Hàng tiêu đề",()=>editor.chain().focus().toggleHeaderRow().run())}</>}{button("Xóa bảng","Xóa bảng",()=>editor.chain().focus().deleteTable().run())}</>}
      {article&&<>
        {button("Đoạn mã trong dòng","Mã",()=>editor.chain().focus().toggleCode().run(),editor.isActive("code"))}
        {button("Khối mã nhiều dòng","Khối mã",()=>editor.chain().focus().toggleCodeBlock().run(),editor.isActive("codeBlock"))}
        <NutKyTu editor={editor}/>
        {button("Tìm và thay thế trong bài","Tìm, thay thế",()=>panel==="find"?setPanel(null):openPanel("find"),panel==="find")}
      </>}
      {button("Xóa định dạng","Xóa định dạng",()=>editor.chain().focus().unsetAllMarks().clearNodes().run())}
      {button("Hoàn tác (Ctrl+Z)","Hoàn tác",()=>editor.chain().focus().undo().run(),undefined,!editor.can().undo())}
      {button("Làm lại","Làm lại",()=>editor.chain().focus().redo().run(),undefined,!editor.can().redo())}
    </div>}
    {!source&&editor?.isActive("figure")&&<div role="group" aria-label="Tùy chọn ảnh" className="wp-insert wp-figure">
      <label>Văn bản thay thế<input value={editor.getAttributes("figure").alt} onChange={e=>editor.commands.updateAttributes("figure",{alt:e.target.value})}/></label>
      <label>Cỡ và vị trí<select value={editor.getAttributes("figure").class??""} onChange={e=>editor.chain().focus().updateAttributes("figure",{class:e.target.value||null}).run()}>{Object.entries(coAnh).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      {button("Xóa ảnh","Xóa ảnh",()=>editor.chain().focus().deleteNode("figure").run())}
    </div>}
    {uploading&&<p role="status">Đang tải ảnh lên…</p>}
    {!panel&&error&&<p role="alert">{error}</p>}
    {panel==="find"&&!source&&editor&&<TimThayThe editor={editor} onClose={()=>setPanel(null)}/>}
    {panel&&panel!=="find"&&<div className="wp-insert" onKeyDown={e=>{if(e.key==="Enter"&&e.target instanceof HTMLInputElement&&e.target.type!=="file"){e.preventDefault();insert()}}}>
      <strong>{panel==="link"?"Chèn liên kết":panel==="video"?"Chèn video YouTube":"Thư viện ảnh"}</strong>
      {panel==="media"&&<ChonAnh token={token} value={url} onPick={(src,title)=>{setUrl(src);setAlt(title)}}/>}
      <label>{panel==="link"?"Đường dẫn liên kết":panel==="video"?"Liên kết video":"Đường dẫn ảnh"}<input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…"/></label>
      {panel==="media"&&<label>Văn bản thay thế<input value={alt} onChange={e=>setAlt(e.target.value)}/></label>}
      {panel==="link"&&<label><input type="checkbox" checked={newTab} onChange={e=>setNewTab(e.target.checked)}/> Mở trong tab mới</label>}
      {error&&<p role="alert">{error}</p>}{button("Chèn","Chèn",insert,undefined,!url.trim())}{button("Đóng","Đóng",()=>setPanel(null))}
    </div>}
    </div>
    <div hidden={source} className="wp-surface" ref={mount}/>
    {source&&<textarea className="wp-source" aria-label={label+" (HTML)"} value={html} onChange={e=>{setHtml(e.target.value);onChange?.(e.target.value)}} rows={9} spellCheck={false}/>}
    <input type="hidden" name={name} value={html}/>
  </section>
}
