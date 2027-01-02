import {createHash} from 'node:crypto'
import {upcoming} from '../src/dates.js'
import {sheetEvents,defaultSheet} from '../src/sheet-events.js'

const base='https://band-repo.vercel.app'
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key=row=>createHash('sha256').update(JSON.stringify([row.date,row.title,row.city,row.venue,row.time])).digest('hex').slice(0,16)
const path=row=>'/shows?show='+key(row)
const band={'@type':'MusicGroup','@id':base+'/#adiza',name:'Adiza Band',url:base+'/',sameAs:['https://www.instagram.com/adizaband/']}

function card(row,detail){
 const date=new Date(row.date).toLocaleDateString('en-IN',{dateStyle:'long',timeZone:'UTC'})
 return `<section>
 <time datetime="${row.date}">${date}</time>${row.time?' · '+row.time+' local time':''}
 ${detail?'':'<h2><a href="'+path(row)+'">'+escape(row.title)+'</a></h2>'}
 <p>${escape(row.venue)}, ${escape(row.city)}</p>
 ${row.status?'<small>'+escape(row.status)+'</small>':''}
 ${row.details?'<p>'+escape(row.details)+'</p>':''}
 ${row.url?'<a rel="noreferrer" href="'+escape(row.url)+'">Tickets ↗</a>':''}
 </section>`
}

export function renderShows(rows,id){
 const shows=upcoming(rows)
 const show=id&&shows.find(row=>key(row)===id)
 if(id&&!show)return null
 const url=base+(show?path(show):'/shows')
 const title=show?show.title+' · '+show.city:'Upcoming shows'
 const data=show?{
  '@type':'MusicEvent',name:show.title,url,performer:band,
  startDate:show.date+(show.time?'T'+show.time:''),
  location:{'@type':'Place',name:show.venue,address:{'@type':'PostalAddress',addressLocality:show.city}},
  description:show.details||undefined,image:base+'/gallery-ph2.webp'
 }:{'@type':'CollectionPage',name:title,url,about:band}
 const json=JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c')
 return `<!doctype html><html lang="en"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${escape(title)} | Adiza Band</title>
 <link rel="canonical" href="${url}"><link rel="icon" href="/adiza-logo.webp">
 <link rel="stylesheet" href="/guide.css">
 <script type="application/ld+json">${json}</script></head><body><main>
 <nav><a href="/"><img src="/adiza-logo.webp" alt="Adiza Band home"></a><a href="${show?'/shows':'/events'}">${show?'All shows':'Performance gallery'}</a></nav>
 <small>Adiza Band · Live Sufi music</small><h1>${escape(title)}</h1>
 ${show?card(show,true):shows.map(row=>card(row,false)).join('')||'<p>No public dates are listed right now. Follow Adiza on Instagram for new shows.</p>'}
 <a class="cta" href="/#quote">Request a quote ↗</a>
 <footer><a href="/booking">Booking FAQ &amp; privacy</a><a rel="me" href="https://www.instagram.com/adizaband/">@adizaband</a></footer>
 </main></body></html>`
}

export default async function shows(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 try{
  const id=new URL(req.url,base).searchParams.get('show')
  const html=renderShows(await sheetEvents(process.env.EVENTS_SHEET_URL||defaultSheet),id)
  res.writeHead(html?200:404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':html?'public, max-age=0, s-maxage=60':'no-store'})
  res.end(html||'<p>This show is no longer listed. <a href="/shows">See current shows</a></p>')
 }catch{
  res.writeHead(503,{'Content-Type':'text/html; charset=utf-8','Retry-After':'60','Cache-Control':'no-store'})
  res.end('<p>Dates are temporarily unavailable. <a href="/events">Visit the gallery</a> or <a href="/shows">try again</a>.</p>')
 }
}
