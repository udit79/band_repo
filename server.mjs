import shows from './api/shows.js'
import {galleryCards} from './src/sheet-gallery.js'
import {events,notifyQuote,refreshReels} from './services.mjs'
import {createServer} from 'node:http'
import {stat, mkdir, writeFile} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {quote} from './quote.mjs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./dist/',import.meta.url))
const inbox=process.env.QUOTE_DIR||fileURLToPath(new URL('./inbox/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.txt':'text/plain','.xml':'application/xml; charset=utf-8'}
async function deliver(values,id){
  await mkdir(inbox,{recursive:true,mode:0o700})
  await writeFile(path.join(inbox,id+'.json'),JSON.stringify({...values,id,received:new Date()},null,2),{flag:'wx',mode:0o600})
  void notifyQuote(values).catch(()=>console.warn('Discord delivery failed. Saved quote',id))
}
createServer(async(req,res)=>{
 try{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','same-origin')
  res.setHeader('X-Frame-Options','DENY')
  const url=new URL(req.url,'http://localhost')
  if(url.pathname==='/shows')return await shows(req,res)
  const redirect={'/booking.html':'/booking','/index.html':'/','/events.html':'/events','/events/':'/events'}[url.pathname]
  if(redirect){res.writeHead(301,{Location:redirect+url.search});return res.end()}
  if(url.pathname.startsWith('/api/')||url.pathname==='/manage.html'||url.searchParams.get('demo')==='1')res.setHeader('X-Robots-Tag','noindex')
  if(url.pathname==='/api/quotes'&&req.method==='POST')return await quote(req,res,{deliver,ip:req.socket.remoteAddress})
  if(url.pathname==='/api/events')return await events(req,res)
  if(url.pathname==='/api/gallery'&&req.method==='GET'){
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','application/json')
    try{return res.end(JSON.stringify(await galleryCards()))}
    catch{res.statusCode=503;return res.end(JSON.stringify({error:'Gallery unavailable'}))}
  }
  if(url.pathname==='/api/reels'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
    return res.end(JSON.stringify(await refreshReels()))
  }
  const name=url.pathname==='/booking'?'booking.html':url.pathname==='/'?'index.html':url.pathname==='/events'||url.pathname==='/events/'?'events.html':url.pathname.slice(1),type=types[path.extname(name)]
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
