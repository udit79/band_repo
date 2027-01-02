import React,{useRef,useState} from 'react'
import defaults from '../gallery.json'
import {permalink} from './media'
import Orbit from './Orbit'
import './gallery.css'

function Icon({name}){
 const paths={play:'M7 4L20 12L7 20Z',zoom:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',close:'M5 5L19 19M19 5L5 19',prev:'M20 12H4M11 5L4 12L11 19',next:'M4 12H20M13 5L20 12L13 19'}
 return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill={name==='play'?'currentColor':'none'} stroke="currentColor" strokeWidth="1.6"><path d={paths[name]}/></svg>
}
const photo=item=>item.portrait?'/'+item.portrait+'.webp':'/gallery-'+item.cover+'.webp'

function GalleryImage({item,...props}){
 const source=item.thumbnail||photo(item)
 return <img {...props} key={source} src={source} referrerPolicy="no-referrer"
  onError={e=>{if(e.currentTarget.getAttribute('src')!==photo(item))e.currentTarget.src=photo(item)}}/>
}

function Poster({item}){
 const palettes={coral:['#af2a39','#ffbd83'],indigo:['#272461','#cdbbff'],jade:['#06443d','#9deccf'],amber:['#a34715','#ffe098']}
 const [ink,gold]=palettes[item.poster]||palettes.amber
 return <svg className="poster" viewBox="0 0 320 400" aria-hidden="true">
  <rect width="320" height="400" fill={ink}/>
  <g stroke={gold} fill="none" opacity=".48">
   {Array.from({length:22},(_,i)=><ellipse key={i} cx="160" cy="240" rx={68+i*6} ry="172" transform={'rotate('+i*8+' 160 240)'}/>)}
  </g>
  <circle cx="160" cy="233" r="124" fill={gold}/>
  <text x="160" y="64" textAnchor="middle" fill={gold} fontFamily="Cormorant Garamond" fontSize="70">ADIZA</text>
  <image href={photo(item)} x="0" y="90" width="320" height="260" preserveAspectRatio="xMidYMax meet"/>
  <rect y="350" width="320" height="50" fill={ink}/>
  <text x="160" y="382" fill={gold} textAnchor="middle" fontSize="17" letterSpacing="4">{item.title.toUpperCase()}</text>
  <rect x="9" y="9" width="302" height="382" stroke={gold} fill="none"/>
 </svg>
}

export default function Gallery({next,demo,onReelChange}){
 const [sheet,setSheet]=useState([])
 const [feed,setFeed]=useState([])
 const [snapshot,setSnapshot]=useState(null)
 React.useEffect(()=>{
  const ctrl=new AbortController()
  async function update(url,save){
   try{
    const r=await fetch(url,{signal:ctrl.signal})
    if(!r.ok)return
    const rows=await r.json()
    if(Array.isArray(rows))save(rows)
   }catch{/* Keep the editable gallery offline. */}
  }
  const reels=()=>update('/api/reels',setFeed)
  const gallery=()=>update('/api/gallery',setSheet)
  reels();gallery()
  const timer=setInterval(reels,900000)
  const poll=setInterval(gallery,60000)
  return ()=>{clearInterval(timer);clearInterval(poll);ctrl.abort()}
 },[])
 const linked=new Set(feed.map(row=>row.instagram))
 const base=[...feed.map((row,i)=>({...row,cover:'ph'+(1+i%4)})),...defaults.filter(row=>!linked.has(row.instagram))]
 const pinned=new Set(sheet.map(row=>row.instagram).filter(Boolean))
 const items=snapshot||[...sheet,...base.slice(sheet.length).filter(row=>!pinned.has(row.instagram))].slice(0,Math.max(defaults.length,sheet.length))
 const count=items.length
 const dialog=useRef()
 const [index,setIndex]=useState(null)
 const item=items[index]
 const link=item?.instagram && permalink(item.instagram)
 React.useEffect(()=>onReelChange(Boolean(link)),[link,onReelChange])
 const strip=useRef()
 React.useLayoutEffect(()=>{
   const row=strip.current
   if(!row||index===null)return
   const selected=row.children[index]
   row.scrollLeft=selected.offsetLeft-(row.clientWidth-selected.offsetWidth)/2
 },[index])
 const step=delta=>setIndex(i=>(i+delta+count)%count)
 function open(i){
   setSnapshot(items)
   setIndex(i)
   dialog.current.showModal()
 }
 return <>
   <Orbit next={next} demo={demo}>
     {items.map((entry,i)=><button key={i} className="print" data-poster={entry.portrait} aria-haspopup="dialog"
        aria-label={(entry.instagram?'Watch Reel · ':entry.poster?'View poster · ':'View photo · ')+entry.title} onClick={()=>open(i)}>
       <div className="sleeve">{entry.poster?<Poster item={entry}/>:<GalleryImage item={entry} draggable="false" alt=""/>}
       <span><Icon name={entry.instagram?'play':'zoom'}/>{entry.instagram&&'Reel'}</span></div>
     </button>)}
   </Orbit>
   <dialog ref={dialog} className="viewer" aria-labelledby="media-title" onClose={()=>{setSnapshot(null);setIndex(null)}}
     onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
     onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
     <div className="spread">
      <div className="caption">
       <div className="viewer-top">
        <img src="/adiza-logo.webp" alt="Adiza"/>
        <button autoFocus aria-label="Close gallery" onClick={()=>dialog.current.close()}><Icon name="close"/></button>
       </div>
       {item&&<div className="story" aria-live="polite" key={index}>
         <small>{link?'Instagram Reel':item.poster?'Band poster':'Band photo'}</small>
         <h2 id="media-title">{item.title}</h2>
         {item.location&&<div className="place"><svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>{item.location}</div>}
         {link&&<a href={link} target="_blank" rel="noopener noreferrer">
          <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="5"/><circle cx="18" cy="6" r=".7"/></svg>
          Open on Instagram <span aria-hidden="true">↗</span></a>}
       </div>}
       {item&&count>1&&<div className="browse">
        <div className="filmstrip" ref={strip}>
         {items.map((entry,i)=><button key={i} aria-current={index===i?'true':undefined} aria-label={'Show '+entry.title} onClick={()=>setIndex(i)}>
          {entry.poster?<Poster item={entry}/>:<GalleryImage item={entry} alt=""/>}
          {entry.instagram&&<Icon name="play"/>}
         </button>)}
        </div>
        <div className="paging">
         <button aria-label="Previous item" onClick={()=>step(-1)}><Icon name="prev"/></button>
         <span><b>{String(index+1).padStart(2,'0')}</b> / {String(count).padStart(2,'0')}</span>
         <button aria-label="Next item" onClick={()=>step(1)}><Icon name="next"/></button>
        </div>
       </div>}
      </div>
      {item&&<div className="screen" key={index}>
       <svg className="aureole" viewBox="-160 -160 320 320" fill="none" stroke="currentColor" strokeWidth=".24" aria-hidden="true">
        {Array.from({length:48},(_,i)=><ellipse key={i} rx="92" ry="150" transform={'rotate('+3.75*i+')'}/>)}
        <circle r="153"/><circle r="156" strokeDasharray=".6 2"/>
        {Array.from({length:24},(_,i)=><path key={i} d="M0 145 Q1 153 6 153 Q1 153 0 161 Q-1 153 -6 153 Q-1 153 0 145" transform={'rotate('+15*i+')'} fill="#ffda89"/>)}
       </svg>
       {link?<iframe title={item.title+' on Instagram'} src={link+'embed/'} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>:
         item.poster?<Poster item={item}/>:<GalleryImage className="still" item={item} alt={'Adiza Band · '+item.title}/>}
      </div>}
     </div>
   </dialog>
 </>
}
