import React,{useRef,useState} from 'react'
import defaults from '../gallery.json'
import {permalink} from './media'
import Orbit from './Orbit'
import './gallery.css'

function Icon({name}){
 const paths={play:'M7 4L20 12L7 20Z',zoom:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',close:'M5 5L19 19M19 5L5 19',prev:'M20 12H4M11 5L4 12L11 19',next:'M4 12H20M13 5L20 12L13 19'}
 return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill={name==='play'?'currentColor':'none'} stroke="currentColor" strokeWidth="1.6"><path d={paths[name]}/></svg>
}
const photo=item=>item.portrait?'/'+item.portrait+'.png':'/gallery-'+item.cover+'.png'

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
 const [feed,setFeed]=useState([])
 const [snapshot,setSnapshot]=useState(null)
 React.useEffect(()=>{
  const ctrl=new AbortController()
  async function update(){
   try{
    const r=await fetch('/api/reels',{signal:ctrl.signal})
    if(!r.ok)return
    const rows=await r.json()
    if(Array.isArray(rows))setFeed(rows)
   }catch{/* Keep the editable gallery offline. */}
  }
  update()
  const timer=setInterval(update,900000)
  return ()=>{clearInterval(timer);ctrl.abort()}
 },[])
 const linked=new Set(feed.map(row=>row.instagram))
 const items=snapshot||[...feed.map((row,i)=>({...row,cover:'ph'+(1+i%4)})),...defaults.filter(row=>!linked.has(row.instagram))].slice(0,Math.max(defaults.length,6))
 const count=items.length
 const dialog=useRef()
 const [index,setIndex]=useState(null)
 const item=items[index]
 const link=item?.instagram && permalink(item.instagram)
 React.useEffect(()=>onReelChange(Boolean(link)),[link,onReelChange])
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
       <div className="sleeve">{entry.poster?<Poster item={entry}/>:<img key={entry.thumbnail} src={entry.thumbnail||photo(entry)} onError={e=>{if(entry.thumbnail&&!e.currentTarget.src.endsWith(photo(entry)))e.currentTarget.src=photo(entry)}} draggable="false" alt=""/>}
       <span><Icon name={entry.instagram?'play':'zoom'}/>{entry.instagram&&'Reel'}</span></div>
     </button>)}
   </Orbit>
   <dialog ref={dialog} className="viewer" aria-labelledby="media-title" onClose={()=>{setSnapshot(null);setIndex(null)}}
     onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
     onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
     <div className="spread">
      <div className="caption">
       <button autoFocus aria-label="Close gallery" onClick={()=>dialog.current.close()}><Icon name="close"/></button>
       {item&&<div aria-live="polite">
         <small>{link?'Instagram Reel':item.poster?'Band poster':'Band photo'} &nbsp; / &nbsp; {String(index+1).padStart(2,'0')} of {String(count).padStart(2,'0')}</small>
         <h2 id="media-title">{item.title}</h2>
         {item.location&&<div>{item.location}</div>}
         {link&&<a href={link} target="_blank" rel="noopener noreferrer">Open on Instagram ↗</a>}
       </div>}
       {count>1&&<div className="paging">
        <button aria-label="Previous item" onClick={()=>step(-1)}><Icon name="prev"/></button>
        <button aria-label="Next item" onClick={()=>step(1)}><Icon name="next"/></button>
       </div>}
      </div>
      {item&&<div className="screen" key={index}>
       <img className="wash" src={photo(item)} alt=""/>
       {link?<iframe title={item.title+' on Instagram'} src={link+'embed/'} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>:
         item.poster?<Poster item={item}/>:<img className="still" src={photo(item)} alt={'Adiza Band · '+item.title}/>}
      </div>}
     </div>
   </dialog>
 </>
}
