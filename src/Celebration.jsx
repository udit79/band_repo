import React,{useLayoutEffect,useRef} from 'react'
import './celebration.css'

function Encore(){
 return <div className="encore" aria-hidden="true">
  {Array.from({length:56},(_,i)=>{
   const angle=i*2.4, radius=32+(i*17)%33
   return <i key={i} style={{'--x':Math.cos(angle)*radius+'vw','--y':Math.sin(angle)*radius+'svh',
    '--delay':(i%8)*42+'ms','--spin':(i%2?1:-1)*(50+i*4)+'deg'}}>
    {['✦','♪','✧','✦','♫','◆'][i%6]}
   </i>
  })}
 </div>
}

export default function Celebration({receipt}){
 const card=useRef()
 const {name,occasion,city,date,id}=receipt
 useLayoutEffect(()=>{
  const panel=card.current.closest('.quote')
  panel.scrollTop=0
  card.current.focus({preventScroll:true})
 },[])
 return <>
  <article className="success" ref={card} tabIndex="-1" aria-labelledby="thanks" aria-describedby="received next-step">
   <div className="souvenir" aria-hidden="true">
    <div className="halo"/>
    <img src="/ph4.webp" alt=""/>
    <div className="signature">Adiza <em>Band</em></div>
   </div>
   <div className="confirmation">
    <div id="received" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M6 12l4 4 8-9" pathLength="1"/></svg>Quote request received</div>
    <h2 id="thanks">Thank you{name.length<=22&&<>, <em>{name}</em></>}!</h2>
    <div className="show-summary">{occasion} · {city}
     {date&&<time dateTime={date}>{new Date(date+'T12:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time>}
    </div>
    <p id="next-step">We’ll be in touch about availability and pricing. Your date isn’t reserved yet.</p>
    <div className="receipt-foot"><span>Ref · {id.slice(0,8)}</span></div>
   </div>
  </article>
  <Encore/>
 </>
}
