import type { Attribute } from "./linh-vuc-bien-the";

export function readAttributes(raw:unknown):unknown {
  return typeof raw==="string"?JSON.parse(raw):raw??{};
}
function isRecord(value:unknown):value is Record<string,unknown> {
  return !!value && typeof value==="object" && !Array.isArray(value);
}
export function attributeJSON(form:FormData,defs:Attribute[],raw:unknown) {
  const original=readAttributes(raw);
  if(!isRecord(original))return String(form.get("legacy-attributes")??JSON.stringify(original));
  const next={...original};
  for(const def of defs){
    const key="attr-"+def.code;
    if(!form.has(key))continue;
    const value=String(form.get(key)??"").trim();
    if(value===String(original[def.code]??""))continue;
    if(!value){delete next[def.code];continue}
    next[def.code]=def.data_type==="boolean"?value==="true":def.data_type==="integer"||def.data_type==="decimal"?Number(value):value;
  }
  return JSON.stringify(next);
}
export function AttributeFields({defs,raw}:{defs:Attribute[];raw:unknown}){
  const original=readAttributes(raw);
  if(!isRecord(original))return <label>Thuộc tính cũ (JSON)<textarea name="legacy-attributes" defaultValue={JSON.stringify(original)}/></label>;
  return <fieldset className="variant-attributes"><legend>Thuộc tính biến thể</legend><div className="variant-fields">
    {defs.map(def=>{
      const value=String(original[def.code]??"");
      const props={name:"attr-"+def.code,required:!!def.is_required,defaultValue:value};
      const options=def.data_type==="boolean"?["true","false"]:def.allowed_values;
      return <label key={def.code}>{def.label}{def.unit&&" ("+def.unit+")"}
        {def.data_type==="option"||def.data_type==="boolean"?<select {...props}><option value="">Chọn giá trị</option>
          {value&&!options.includes(value)&&<option>{value}</option>}
          {options.map(v=><option key={v} value={v}>{def.data_type==="boolean"?(v==="true"?"Có":"Không"):v}</option>)}</select>
        :<input {...props} type={["decimal","integer"].includes(def.data_type)?"number":"text"} step={def.data_type==="decimal"?"any":undefined}/>}
      </label>;
    })}
  </div></fieldset>;
}
