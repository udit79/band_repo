import {permalink} from './media.js'

const source='https://docs.google.com/spreadsheets/d/1ajjiELfC959jEzHE9HkXYQiIHw68RK0-k6pKlH9FeUo/gviz/tq?tqx=out:json&headers=1'

function imageURL(value){
 const url=new URL(value)
 if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid cover')
 if(url.hostname==='drive.google.com'){
  const id=url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1]||url.searchParams.get('id')
  if(!id||!/^[-\w]+$/.test(id))throw Error('Invalid Drive file')
  return 'https://drive.google.com/thumbnail?id='+id+'&sz=w1600'
 }
 return url.href
}

export function parseGallery(body){
 const payload=body.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/)
 if(!payload)throw Error('Invalid gallery response')
 const {status,table}=JSON.parse(payload[1])
 if(status!=='ok'||!table)throw Error('Gallery unavailable')
 const columns=table.cols.map(c=>c.label.trim().toLowerCase())
 if(!['title','location','cover','instagram'].every(k=>columns.includes(k)))throw Error('Check gallery headers')
 const cards=[]
 for(const row of table.rows){
  const cell=k=>String(row.c[columns.indexOf(k)]?.v??'').trim()
  const title=cell('title'),location=cell('location'),cover=cell('cover'),instagram=cell('instagram')
  if(!title||(!cover&&!instagram))continue
  const item={title,location,cover:'ph'+(cards.length%4+1)}
  try{
   if(instagram)item.instagram=permalink(instagram)
   if(/^ph[1-4]$/i.test(cover))item.cover=cover.toLowerCase()
   else if(cover)item.thumbnail=imageURL(cover)
   cards.push(item)
  }catch{/* Skip malformed links without interrupting the rest of the gallery. */}
 }
 return cards
}

let cached,until=0,pending
async function refresh(){
 try{
  const response=await fetch(source,{signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('Gallery unavailable')
  const body=await response.text()
  if(body.length>1000000)throw Error('Gallery too large')
  cached=parseGallery(body)
  until=Date.now()+60000
 }catch(error){
  if(!cached)throw error
  until=Date.now()+15000
 }
 return cached
}
export async function galleryCards(){
 if(Date.now()<until)return cached
 if(!pending)pending=refresh().finally(()=>{pending=null})
 return pending
}
