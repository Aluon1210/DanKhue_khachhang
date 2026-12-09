import sanitizeHtml from "sanitize-html";

// Giữ định dạng của trình soạn sản phẩm, lọc HTML trước khi ghi vào catalogue.
export function cleanDescription(value:string) {
  if(!/<[!/?a-z]/i.test(value)) return value;
  return sanitizeHtml(value,{
    allowedTags:["p","br","strong","b","em","i","u","s","del","strike","blockquote","h1","h2","h3","h4","h5","h6","ul","ol","li","a","img","hr","table","thead","tbody","tfoot","tr","th","td","pre","code"],
    allowedAttributes:{a:["href","title"],img:["src","alt","title"],ol:["start"],td:["colspan","rowspan"],th:["colspan","rowspan"],...Object.fromEntries(["p","h1","h2","h3","h4","h5","h6"].map(tag=>[tag,["style"]]))},
    allowedStyles:{"*":{"text-align":[/^(left|right|center|justify)$/]}},
    allowedSchemes:["https","http","mailto","tel"],
    allowedSchemesByTag:{img:["https","http"]},
    allowProtocolRelative:false
  });
}
