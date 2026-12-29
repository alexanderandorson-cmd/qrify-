import React,{useEffect,useRef,useState} from 'react'
import QRCodeStyling from 'qr-code-styling'
import {Globe,Phone,Mail,MessageCircle,Wifi,Contact,MessageSquare,MapPin,Calendar,Share2,Upload,Trash2,Download,SlidersHorizontal,Check,Image as ImageIcon} from 'lucide-react'
import {types,buildPayload} from '../utils/payload'
import {useAccount} from './Account'
const icons=[Globe,Phone,Mail,MessageCircle,Wifi,Contact,MessageSquare,MapPin,Calendar,Share2]
const fields={
 url:[['url','Website URL','https://example.com']],
 phone:[['country','Country code','+1'],['phone','Phone number','555 123 4567']],
 email:[['email','Email address','hello@example.com'],['subject','Subject','Hello'],['message','Message','Your message','area']],
 whatsapp:[['country','Country code','+1'],['phone','Phone number','555 123 4567'],['message','Message (optional)','Hi there!','area']],
 wifi:[['ssid','Network name','My Wi-Fi'],['password','Password','Network password','password']],
 contact:[['name','Full name','Alex Morgan'],['organization','Organization','Company'],['phone','Phone','Phone number'],['email','Email','hello@example.com'],['website','Website','https://example.com'],['address','Address','Street address']],
 sms:[['country','Country code','+1'],['phone','Phone number','555 123 4567'],['message','Message','Your message','area']],
 location:[['lat','Latitude','24.8607'],['lng','Longitude','67.0011'],['name','Location name (optional)','Office']],
 event:[['title','Event title','Team meeting'],['description','Description','Event details','area'],['location','Location','Meeting room'],['start','Start','', 'datetime-local'],['end','End','', 'datetime-local']],
 social:[['url','Profile URL','https://instagram.com/yourprofile']]
}
const initial={dots:'square',eyes:'square',fg:'#14243b',bg:'#ffffff',size:1024,margin:80,level:'H',logoSize:0.22,logoBg:true,transparent:false}
function ColorField({label,value,onChange}){
 const [draft,setDraft]=useState(value)
 useEffect(()=>setDraft(value),[value])
 return <label>{label}<div className="color-input"><input aria-label={label+' picker'} type="color" value={value} onChange={e=>onChange(e.target.value)}/><input aria-label={label+' hex'} value={draft} maxLength={7} onChange={e=>{const v=e.target.value;setDraft(v);if(/^#[0-9a-f]{6}$/i.test(v))onChange(v)}} onBlur={()=>setDraft(value)}/></div></label>
}
export default function Generator(){
 const account=useAccount()
 const [type,setType]=useState('url'),[form,setForm]=useState({}),[style,setStyle]=useState(initial),[payload,setPayload]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[logo,setLogo]=useState(''),[format,setFormat]=useState('png')
 const mount=useRef(null),qr=useRef(null),file=useRef(null)
 useEffect(()=>{if(account.selected){const c=account.selected;setType(c.qr_type);setForm({});setPayload(c.content);setStyle({...initial,...c.customization});setLogo('');setError('');setNotice('Saved code opened.');account.clearSelected()}},[account.selected])
 const set=(k,v)=>setForm(p=>({...p,[k]:v})), change=(k,v)=>setStyle(p=>({...p,[k]:v}))
 useEffect(()=>{
  if(!payload||!mount.current)return
  const options={width:320,height:320,type:'svg',data:payload,margin:Math.round(style.margin*320/style.size),image:logo||undefined,qrOptions:{errorCorrectionLevel:logo?'H':style.level},dotsOptions:{color:style.fg,type:style.dots},cornersSquareOptions:{type:style.eyes==='rounded'?'extra-rounded':style.eyes,color:style.fg},cornersDotOptions:{type:style.eyes==='dot'?'dot':'square',color:style.fg},backgroundOptions:{color:style.transparent?'transparent':style.bg},imageOptions:{hideBackgroundDots:style.logoBg,imageSize:Number(style.logoSize),margin:4}}
  try {mount.current.replaceChildren();const instance=new QRCodeStyling(options);instance.append(mount.current);qr.current=instance} catch {setError('Unable to render this QR code.')}
 },[payload,style,logo])
 function generate(e){e.preventDefault();try{const p=buildPayload(type,form);setPayload(p);setError('');setNotice('QR code generated.')}catch(e){setError(e.message);setNotice('')}}
 function upload(e){const f=e.target.files?.[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>2*1024*1024){setError('Choose a PNG, JPEG or WebP image under 2 MB.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>{setLogo(String(reader.result));setError('')};reader.onerror=()=>setError('Could not read image.');reader.readAsDataURL(f)}
 async function download(){if(!payload)return;try{
  const opts={width:Number(style.size),height:Number(style.size),type:'svg',data:payload,margin:Number(style.margin),image:logo||undefined,qrOptions:{errorCorrectionLevel:logo?'H':style.level},dotsOptions:{color:style.fg,type:style.dots},cornersSquareOptions:{type:style.eyes==='rounded'?'extra-rounded':style.eyes,color:style.fg},cornersDotOptions:{type:style.eyes==='dot'?'dot':'square',color:style.fg},backgroundOptions:{color:style.transparent&&format!=='jpeg'? 'transparent':style.bg},imageOptions:{hideBackgroundDots:style.logoBg,imageSize:Number(style.logoSize),margin:4}}
  const blob=await new QRCodeStyling(opts).getRawData(format);if(!blob)throw Error();const href=URL.createObjectURL(blob);const a=document.createElement('a');a.href=href;a.download='qrify-'+type+'.'+(format==='jpeg'?'jpg':format);a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);setNotice('Download prepared.');setError('')
 }catch{setError('Download failed. Please try another format.')}}
 const fieldList=type==='url'&&form.mode==='text'?[['text','Your text','Enter any text','area']]:fields[type]
 return <section id="generator" className="workspace">
  <div className="section-heading"><div><span className="eyebrow">QR WORKSPACE</span><h2>Create your QR code</h2></div><span className="local-pill"><span/> Private by design</span></div>
  <div className="type-tabs" role="tablist">{types.map(([id,label],i)=>{const Icon=icons[i];return <button key={id} role="tab" aria-selected={type===id} className={type===id?'active':''} onClick={()=>{setType(id);setForm({});setPayload('');setError('');setNotice('')}}><Icon size={17}/>{label}</button>})}</div>
  <form className="card input-card" onSubmit={generate}>
   <div className="card-title"><span className="step">01</span><div><h3>Enter your content</h3><p>Choose a type and add the information to encode.</p></div></div>
   {type==='url'&&<div className="segmented">{[['url','Website URL'],['text','Plain text'],['appstore','App Store'],['googleplay','Google Play']].map(([m,label])=><button type="button" key={m} className={(form.mode||'url')===m?'selected':''} onClick={()=>set('mode',m)}>{label}</button>)}</div>}
   {type==='social'&&<label>Platform<select value={form.platform||'Instagram'} onChange={e=>set('platform',e.target.value)}>{['Instagram','Facebook','TikTok','YouTube','LinkedIn','X'].map(x=><option key={x}>{x}</option>)}</select></label>}
   <div className="fields">{fieldList.map(([key,label,placeholder,kind])=><label key={key}>{label}{kind==='area'?<textarea placeholder={placeholder} value={form[key]||''} onChange={e=>set(key,e.target.value)}/>:<input type={kind||'text'} placeholder={placeholder} value={form[key]??(key==='country'?'+1':'')} onChange={e=>set(key,e.target.value)}/>}</label>)}</div>
   {type==='wifi'&&<div className="fields"><label>Security<select value={form.security||'WPA'} onChange={e=>set('security',e.target.value)}><option value="WPA">WPA / WPA2</option><option value="WEP">WEP</option><option value="nopass">None</option></select></label><label className="check"><input type="checkbox" checked={!!form.hidden} onChange={e=>set('hidden',e.target.checked)}/> Hidden network</label></div>}
   <button className="primary" type="submit"><Share2 size={18}/> Generate QR Code</button>
  </form>
  <div className="editor-grid">
   <div className="card preview-card"><div className="card-title"><span className="step">02</span><div><h3>QR code preview</h3><p>Your design updates as you customize.</p></div></div>
    <div className="preview-area">{payload?<div ref={mount} className="qr-mount"/>:<div className="empty"><div className="empty-icon"><ImageIcon size={30}/></div><strong>Your QR preview</strong><span>Enter your content and generate a code to see it here.</span></div>}</div>
    <div className="export"><select aria-label="Download format" value={format} onChange={e=>setFormat(e.target.value)}>{['png','svg','jpeg','webp'].map(x=><option key={x} value={x}>{x.toUpperCase()}</option>)}</select><button className="primary" disabled={!payload} onClick={download}><Download size={18}/> Download</button></div>
    {payload&&type!=='wifi'&&<button className="text-btn" onClick={async()=>{if(!account.session){account.show();return}setNotice(await account.save({title:types.find(t=>t[0]===type)[1],qr_type:type,content:payload,customization:style}));setError('')}}>Save to account</button>}
   </div>
   <div className="card customize"><div className="card-title"><span className="step"><SlidersHorizontal size={18}/></span><div><h3>Customize design</h3><p>Make your code your own.</p></div></div>
    <div className="control"><h4>Center logo</h4><input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload}/><div className="logo-control">{logo&&<img src={logo} alt="Uploaded center logo"/>}<button className="secondary" onClick={()=>file.current?.click()}><Upload size={16}/> {logo?'Replace logo':'Upload logo'}</button>{logo&&<button className="icon-btn" aria-label="Remove logo" onClick={()=>{setLogo('');if(file.current)file.current.value=''}}><Trash2 size={16}/></button>}</div><small>PNG, JPEG or WebP · up to 2 MB</small></div>
    {[['dots','QR style',['square','dots','rounded','classy']],['eyes','Eye style',['square','dot','rounded']]].map(([key,label,values])=><div className="control" key={key}><h4>{label}</h4><div className="choices">{values.map(v=><button key={v} className={style[key]===v?'selected':''} onClick={()=>change(key,v)}><span className={'sample '+v}>▦</span>{v}</button>)}</div></div>)}
    <div className="control colors">{[['fg','Foreground'],['bg','Background']].map(([key,label])=><ColorField key={key} label={label} value={style[key]} onChange={v=>change(key,v)}/>)}</div>
    <details className="control"><summary>Advanced settings</summary><div className="advanced">
     <label>Export size (px)<select value={style.size} onChange={e=>change('size',+e.target.value)}>{[512,1024,2048,4096].map(n=><option key={n}>{n}</option>)}</select></label>
     <label>Error correction<select value={style.level} onChange={e=>change('level',e.target.value)}>{['L','M','Q','H'].map(n=><option key={n}>{n}</option>)}</select></label>
     <label>Margin ({style.margin}px)<input type="range" min="0" max="100" value={style.margin} onChange={e=>change('margin',+e.target.value)}/></label>
     <label>Logo size ({Math.round(style.logoSize*100)}%)<input type="range" min="0.1" max="0.3" step="0.01" value={style.logoSize} onChange={e=>change('logoSize',+e.target.value)}/></label>
     { [['logoBg','Clear dots behind logo'],['transparent','Transparent background']].map(([k,l])=><label className="check" key={k}><input type="checkbox" checked={style[k]} onChange={e=>change(k,e.target.checked)}/>{l}</label>)}
     <small>Logos use high error correction. Test your code after changing colors or margins.</small>
    </div></details>
    <button className="text-btn" onClick={()=>{setStyle(initial);setLogo('');if(file.current)file.current.value=''}}>Reset design</button>
   </div>
  </div>
  {error&&<p className="alert" role="alert">{error}</p>}{notice&&!error&&<p className="notice" role="status"><Check size={16}/>{notice}</p>}
 </section>
}
