export const types = [['url','URL / Text'],['phone','Phone'],['email','Email'],['whatsapp','WhatsApp'],['wifi','Wi-Fi'],['contact','Contact'],['sms','SMS'],['location','Location'],['event','Event'],['social','Social Media']]
const escapeWifi = s => String(s ?? '').replace(/[\\;,:"]/g, '\\$&')
const escapeCard = s => String(s ?? '').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&')
export function buildPayload(type, f) {
 const required = (key,label) => { if (!String(f[key] ?? '').trim()) throw Error(label+' is required.'); return String(f[key]).trim() }
 const url = value => { let u; try {u=new URL(value)} catch {throw Error('Enter a valid URL including https://.')} if(!['http:','https:'].includes(u.protocol)) throw Error('Use an HTTP or HTTPS URL.'); return u.href }
 const email = () => {const e=required('email','Email'); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw Error('Enter a valid email address.'); return e}
 const phone = () => {const p=required('phone','Phone number').replace(/[\s().-]/g,''); const c=String(f.country||'+1').replace(/\s/g,''); if(!/^\+\d{1,4}$/.test(c)||!/^\d{4,14}$/.test(p)|| (c+p).length>16) throw Error('Enter a valid country code and phone number.'); return c+p}
 switch(type) {
 case 'url': {
  if(f.mode==='text')return required('text','Text')
  const link=url(required('url','Website URL')),host=new URL(link).hostname
  if(f.mode==='appstore' && host!=='apps.apple.com')throw Error('Enter an apps.apple.com link.')
  if(f.mode==='googleplay' && host!=='play.google.com')throw Error('Enter a play.google.com link.')
  return link
 }
 case 'phone': return 'tel:'+phone()
 case 'sms': return 'SMSTO:'+phone()+':'+(f.message||'')
 case 'whatsapp': return 'https://wa.me/'+phone().slice(1)+(f.message?'?text='+encodeURIComponent(f.message):'')
 case 'email': return 'mailto:'+email()+'?subject='+encodeURIComponent(f.subject||'')+'&body='+encodeURIComponent(f.message||'')
 case 'wifi': {const ssid=required('ssid','Network name'); const security=f.security||'WPA'; if(security!=='nopass') required('password','Password'); return 'WIFI:T:'+security+';S:'+escapeWifi(ssid)+';P:'+escapeWifi(security==='nopass'?'':f.password)+';H:'+Boolean(f.hidden)+';;'}
 case 'contact': {const name=required('name','Full name'); return ['BEGIN:VCARD','VERSION:3.0','FN:'+escapeCard(name),'N:'+escapeCard(name)+';;;;',...['organization','phone','email','website','address'].filter(k=>f[k]).map(k=>({organization:'ORG:',phone:'TEL:',email:'EMAIL:',website:'URL:',address:'ADR:;;'}[k])+escapeCard(f[k])),'END:VCARD'].join('\r\n')}
 case 'location': {const a=required('lat','Latitude'),b=required('lng','Longitude'); if(!Number.isFinite(+a)||!Number.isFinite(+b)||Math.abs(+a)>90||Math.abs(+b)>180) throw Error('Enter valid coordinates.'); return 'geo:'+a+','+b+(f.name?'?q='+encodeURIComponent(a+','+b+'('+f.name+')'):'')}
 case 'event': {const title=required('title','Event title'),start=required('start','Start time'),end=required('end','End time'); if(!Number.isFinite(+new Date(start))||!Number.isFinite(+new Date(end))||+new Date(end)<=+new Date(start)) throw Error('End time must follow start time.'); const date=s=>new Date(s).toISOString().replace(/[-:]|\.\d{3}/g,''); return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//QRify//EN','BEGIN:VEVENT','UID:'+date(start)+'-'+encodeURIComponent(title)+'@qrify','DTSTAMP:'+date(new Date()),'DTSTART:'+date(start),'DTEND:'+date(end),'SUMMARY:'+escapeCard(title),'DESCRIPTION:'+escapeCard(f.description),'LOCATION:'+escapeCard(f.location),'END:VEVENT','END:VCALENDAR'].join('\r\n')}
 case 'social': return url(required('url','Profile URL'))
 default: throw Error('Unknown QR type.')
 }
}
