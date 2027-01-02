import {readFile,writeFile,rename} from 'node:fs/promises'
import {timingSafeEqual,createHash} from 'node:crypto'
import {validate} from './src/dates.js'
import {permalink} from './src/media.js'
import {sheetEvents} from './src/sheet-events.js'

const digest=s=>createHash('sha256').update(s).digest()
let saving=false
export async function events(req,res){
const file=process.env.EVENTS_FILE||new URL('./events.json',import.meta.url)
const sheetURL=process.env.EVENTS_FILE ? '' : (process.env.EVENTS_SHEET_URL || 'https://docs.google.com/spreadsheets/d/1MsrOw1g3MO7t_UXSmWWqwnGzVX0Qft-bx5WYdo2LZ2w/gviz/tq?tqx=out:json&gid=0')
 const reply=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
 if(sheetURL){ if(req.method!=='GET') return reply(405,{error:'Edit events in the Google Sheet'}); try {return reply(200,await sheetEvents(sheetURL))} catch {return reply(503,{error:'Events sheet unavailable'})} }
 const current=async()=>JSON.parse(await readFile(file,'utf8'))
 if(req.method==='GET')return reply(200,await current())
 if(req.method!=='PUT')return reply(405,{})
 const token=process.env.EVENTS_ADMIN_KEY
 const local=process.env.LOCAL_EDITOR==='1'&&['127.0.0.1','::1'].includes(req.socket.remoteAddress)&&
   req.headers.host==='127.0.0.1:'+req.socket.localPort&&req.headers.origin==='http://'+req.headers.host&&!req.headers['x-forwarded-for']
 const authorized=token?timingSafeEqual(digest(req.headers.authorization||''),digest('Bearer '+token)):local
 if(!authorized||req.headers['sec-fetch-site']==='cross-site')return reply(403,{error:'Check the editor key or enable local editing.'})
 if(req.headers['content-type']!=='application/json')return reply(415,{error:'JSON required.'})
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>200000)return reply(413,{error:'Too many dates.'})}
 let rows,previous
 try{
   const data=JSON.parse(body)
   previous=data.previous
   rows=data.rows.map(row=>{
    const clean={}
    for(const k of ['title','venue','city','date','time','timeZone','url']){
     const v=row[k]??''
     if(typeof v!=='string'||v.length>(k==='url'?1000:120))throw Error('Check field lengths.')
     if(v.trim())clean[k]=v.trim()
    }
    return validate(clean)
   })
 }catch(e){return reply(400,{error:e.message})}
 if(saving)return reply(409,{error:'Try again shortly.'})
 saving=true
 try{
  if(JSON.stringify(previous)!==JSON.stringify(await current()))return reply(409,{error:'Dates changed elsewhere. Reload before editing.'})
  const tmp=file instanceof URL?new URL('events.editor.tmp',file):file+'.tmp'
  await writeFile(tmp,JSON.stringify(rows,null,2)+'\n')
  await rename(tmp,file)
  return reply(200,rows)
 }finally{saving=false}
}

export async function notifyQuote(values,hook=process.env.DISCORD_WEBHOOK_URL,send=fetch){
 if(!hook)return
 const url=new URL(hook)
 if(url.origin!=='https://discord.com'||!/^\/api\/webhooks\/\d+\/[\w.-]+$/.test(url.pathname))throw Error('Invalid webhook')
 url.searchParams.set('wait','true')
 const fields=Object.entries(values).filter(([,v])=>v).map(([key,v])=>({
  name:key[0].toUpperCase()+key.slice(1),value:v.replace(/([*_~\x60\\|<>[\]])/g,'\\$1')
    .replace(/https?:\/\//gi,'').slice(0,1024)
 }))
 const response=await send(url,{method:'POST',signal:AbortSignal.timeout(8000),redirect:'error',
  headers:{'Content-Type':'application/json'},body:JSON.stringify({allowed_mentions:{parse:[]},embeds:[{title:'Adiza Band · New quote request',color:15975544,fields}]})})
 if(!response.ok)throw Error('Delivery failed')
}

let reels=[],next=0,pending
export async function refreshReels(token=process.env.INSTAGRAM_ACCESS_TOKEN,request=fetch){
 if(!token)return []
 if(pending)return pending
 if(Date.now()<next)return reels
 pending=(async()=>{
  try{
   const url=new URL('https://graph.instagram.com/me/media')
   url.searchParams.set('fields','media_product_type,permalink,thumbnail_url,caption,timestamp')
   url.searchParams.set('limit','50')
   const response=await request(url,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(7000),redirect:'error'})
   if(!response.ok)throw Error()
   const {data}=await response.json()
   reels=data.filter(r=>r.media_product_type==='REELS'&&r.permalink)
    .sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp)).slice(0,6)
    .map(r=>({instagram:permalink(r.permalink),title:r.caption?.split('\n')[0].slice(0,54)||'Adiza live',
     thumbnail:/^https:\/\/[\w.-]+\.(cdninstagram\.com|fbcdn\.net)\//i.test(r.thumbnail_url)?r.thumbnail_url:''}))
   next=Date.now()+900000
  }catch{console.warn('Instagram unavailable. Check the account token.');next=Date.now()+60000}
  finally{pending=null}
  return reels
 })()
 return pending
}
