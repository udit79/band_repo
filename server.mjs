import {events,notifyQuote,refreshReels} from './services.mjs'
import {createServer} from 'node:http'
import {stat, mkdir, writeFile} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {randomUUID} from 'node:crypto'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./dist/',import.meta.url))
const inbox=process.env.QUOTE_DIR||fileURLToPath(new URL('./inbox/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2','.txt':'text/plain'}
const attempts=new Map()
setInterval(()=>attempts.clear(),600000).unref()
async function quote(req,res){
  const reply=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
  if(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site')return reply(403,{error:'Invalid request'})
  let data=''
  req.setEncoding('utf8')
  for await(const chunk of req){data+=chunk;if(data.length>5000)return reply(413,{error:'Request too large'})}
  let body
  try{body=JSON.parse(data)}catch{return reply(400,{error:'Invalid request'})}
  const values={}
  for(const key of ['name','email','occasion','city','date','phone']) {
    const str=body?.[key]??''
    if(typeof str!=='string'||str.length>(key==='phone'?30:150))return reply(400,{error:'Check your event details.'})
    values[key]=str.trim()
  }
  const {name,email,occasion,city,date}=values
  if(!name||!city||(email&&!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))||!['Wedding','Private celebration','Corporate event','Festival or concert','Other'].includes(occasion))return reply(422,{error:'Check your contact details, occasion and city.'})
  if(date && (!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)<Date.now()-172800000))return reply(422,{error:'Check your event date.'})
  if(!/^\+?(?:[ ().-]*[0-9]){7,15}[ ().-]*$/.test(values.phone))return reply(422,{error:'Please enter a valid phone number.'})
  const ip=req.socket.remoteAddress
  if((attempts.get(ip)||0)>=12)return reply(429,{error:'Please wait a few minutes before trying again.'})
  attempts.set(ip,(attempts.get(ip)||0)+1)
  const id=randomUUID()
  await mkdir(inbox,{recursive:true,mode:0o700})
  await writeFile(path.join(inbox,id+'.json'),JSON.stringify({...values,id,received:new Date()},null,2),{flag:'wx',mode:0o600})
  void notifyQuote(values).catch(()=>console.warn('Discord delivery failed. Saved quote',id))
  reply(201,{id})
}
createServer(async(req,res)=>{
 try{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','same-origin')
  res.setHeader('X-Frame-Options','DENY')
  const url=new URL(req.url,'http://localhost')
  if(url.pathname==='/api/quotes'&&req.method==='POST')return await quote(req,res)
  if(url.pathname==='/api/events')return await events(req,res)
  if(url.pathname==='/api/reels'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
    return res.end(JSON.stringify(await refreshReels()))
  }
  const name=url.pathname==='/'?'index.html':url.pathname==='/events'||url.pathname==='/events/'?'events.html':url.pathname.slice(1),type=types[path.extname(name)]
  if(!['GET','HEAD'].includes(req.method)||!type||!/^([\w.-]+|assets\/[\w.-]+)$/.test(name)){res.writeHead(404);return res.end()}
  const file=path.join(root,name)
  const {size}=await stat(file)
  let start=0,end=size-1
  const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  if(range){start=Number(range[1]);if(range[2])end=Math.min(end,Number(range[2]))
    if(start>end){res.writeHead(416);return res.end()}
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
  res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1,'Accept-Ranges':'bytes'})
  if(req.method==='HEAD')return res.end()
  createReadStream(file,{start,end}).pipe(res)
 }catch(e){res.writeHead(e.code==='ENOENT'?404:500);res.end()}
}).listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1',()=>console.log('Adiza listening on port',process.env.PORT||4173))
