import React,{createContext,useContext,useEffect,useState} from 'react'
import {createClient} from '@supabase/supabase-js'
const Context=createContext(null)
export const useAccount=()=>useContext(Context)
function ProfileEditor({api}){
 const [name,setName]=useState(''),[status,setStatus]=useState('')
 useEffect(()=>{api('/profile').then(p=>setName(p.full_name||'')).catch(e=>setStatus(e.message))},[])
 async function submit(e){e.preventDefault();try{await api('/profile',{method:'PUT',body:JSON.stringify({full_name:name})});setStatus('Profile saved.')}catch(e){setStatus(e.message)}}
 return <form onSubmit={submit}><label>Full name<input maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label><button className="secondary">Save profile</button>{status&&<p role="status">{status}</p>}</form>
}
export function AccountProvider({children}){
 const [client,setClient]=useState(null),[session,setSession]=useState(null),[ready,setReady]=useState(false),[open,setOpen]=useState(false),[mode,setMode]=useState('login'),[message,setMessage]=useState(''),[codes,setCodes]=useState([]),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[selected,setSelected]=useState(null)
 useEffect(()=>{let subscription,alive=true
 fetch('/api/config').then(r=>r.json()).then(c=>{if(!alive)return;if(c.supabaseUrl&&c.supabaseAnonKey){const db=createClient(c.supabaseUrl,c.supabaseAnonKey);setClient(db);db.auth.getSession().then(({data})=>setSession(data.session));subscription=db.auth.onAuthStateChange((_e,s)=>setSession(s)).data.subscription}}).catch(()=>{}).finally(()=>{if(alive)setReady(true)})
 return ()=>{alive=false;subscription?.unsubscribe()}},[])
 async function api(path,options={}){if(!session)throw Error('Sign in first.');const r=await fetch('/api'+path,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token}});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed.');return d}
 async function load(){try{setCodes(await api('/codes'))}catch(e){setMessage(e.message)}}
 useEffect(()=>{if(open&&session)load()},[open,session])
 async function auth(e){e.preventDefault();setMessage('');try{const {error}=mode==='login'?await client.auth.signInWithPassword({email,password}):await client.auth.signUp({email,password});if(error)throw error;if(mode==='signup')setMessage('Check your email to confirm your account.');else setOpen(false)}catch(e){setMessage(e.message)}}
 async function save(data){try{await api('/codes',{method:'POST',body:JSON.stringify(data)});return 'Code saved to your account.'}catch(e){return e.message}}
 async function remove(id){try{await api('/codes/'+id,{method:'DELETE'});await load()}catch(e){setMessage(e.message)}}
 return <Context.Provider value={{session,ready,selected,clearSelected:()=>setSelected(null),show:()=>{setMessage('');setOpen(true)},save}}>{children}
 {open&&<div className="modal-back" onClick={()=>setOpen(false)}><section className="modal card" role="dialog" aria-modal="true" aria-label="Account" onClick={e=>e.stopPropagation()}><button className="close" aria-label="Close account" onClick={()=>setOpen(false)}>×</button><h2>Your account</h2>
 {!ready?<p>Loading account settings…</p>:!client?<p>Accounts are unavailable until Supabase is configured. You can still generate and download QR codes.</p>:session?<><p>{session.user.email}</p><h3>Saved codes</h3>{codes.length?codes.map(c=><div className="saved-row" key={c.id}><span>{c.title} · {c.qr_type}</span><button onClick={()=>remove(c.id)}>Delete</button></div>):<p>No saved codes yet.</p>}<button className="secondary" onClick={()=>client.auth.signOut().then(()=>{setCodes([]);setMessage('')})}>Sign out</button></>:<form onSubmit={auth}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" minLength={6} required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary">{mode==='login'?'Sign in':'Sign up'}</button><button type="button" className="text-btn" onClick={()=>setMode(mode==='login'?'signup':'login')}>{mode==='login'?'Create an account':'Already have an account?'}</button></form>}
 {session&&<ProfileEditor api={api}/>}
 {session&&codes.length>0&&<div className="saved-actions">{codes.map(c=><button className="secondary" key={c.id} onClick={()=>{setSelected(c);setOpen(false);location.hash='generator'}}><span>Open {c.title}</span></button>)}</div>}
 {message&&<p role="status">{message}</p>}</section></div>}</Context.Provider>
}
