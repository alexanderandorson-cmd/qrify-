import express from 'express'
import {createClient} from '@supabase/supabase-js'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const app=express()
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_ANON_KEY
app.use(express.json({limit:'32kb'}))
app.get('/api/config',(_req,res)=>res.json({supabaseUrl:url||null,supabaseAnonKey:key||null}))
app.get('/api/health',(_req,res)=>res.json({status:'ok',accounts:!!(url&&key)}))
app.use('/api',async(req,res,next)=>{
 if(!url||!key)return res.status(503).json({error:'Accounts are not configured.'})
 const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
 if(!token)return res.status(401).json({error:'Sign in required.'})
 try {
  const db=createClient(url,key,{global:{headers:{Authorization:'Bearer '+token}},auth:{persistSession:false,autoRefreshToken:false}})
  const {data,error}=await db.auth.getUser(token)
  if(error||!data.user)return res.status(401).json({error:'Invalid session.'})
  req.db=db;req.user=data.user;next()
 } catch {res.status(503).json({error:'Authentication unavailable.'})}
})
app.get('/api/profile',async(req,res)=>{const {data,error}=await req.db.from('profiles').select('*').eq('id',req.user.id).maybeSingle();res.status(error?500:200).json(error?{error:'Unable to load profile.'}:data||{id:req.user.id,email:req.user.email})})
app.put('/api/profile',async(req,res)=>{const name=String(req.body.full_name||'').trim().slice(0,120);const {data,error}=await req.db.from('profiles').upsert({id:req.user.id,full_name:name,email:req.user.email}).select().single();res.status(error?500:200).json(error?{error:'Unable to save profile.'}:data)})
app.get('/api/codes',async(req,res)=>{const {data,error}=await req.db.from('qr_codes').select('*').eq('user_id',req.user.id).order('created_at',{ascending:false}).limit(100);res.status(error?500:200).json(error?{error:'Unable to load codes.'}:data)})
app.post('/api/codes',async(req,res)=>{
 const {title,qr_type,content,customization}=req.body
 if(typeof title!=='string'||!title.trim()||!['url','phone','email','whatsapp','wifi','contact','sms','location','event','social'].includes(qr_type)||qr_type==='wifi'||typeof content!=='string'||content.length>10000||!customization||typeof customization!=='object')return res.status(400).json({error:'Invalid code. Wi-Fi codes cannot be saved.'})
 const {data,error}=await req.db.from('qr_codes').insert({user_id:req.user.id,title:title.slice(0,120),qr_type,content,customization}).select().single()
 res.status(error?500:201).json(error?{error:'Unable to save code.'}:data)
})
app.delete('/api/codes/:id',async(req,res)=>{const {error}=await req.db.from('qr_codes').delete().eq('id',req.params.id).eq('user_id',req.user.id);res.status(error?500:200).json(error?{error:'Unable to delete code.'}:{ok:true})})
app.use(express.static(path.join(root,'dist')))
app.use((req,res)=>res.status(404).json({error:'Not found.'}))
export default app
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url) && !process.env.VERCEL)
 app.listen(process.env.PORT||3001,'0.0.0.0',()=>console.log('QRify API listening on '+(process.env.PORT||3001)))
