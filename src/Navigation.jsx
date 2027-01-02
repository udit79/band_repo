import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import './navigation.css'

const sections=['The band','Occasions','Destinations','Upcoming events','Request a quote']
const routes=['/','/#occasions','/#destinations','/events','/#quote']

export default function Navigation({current,go,children}){
 const events=!go
 const active=events?3:current===3?4:current
 const bar=useRef(null),menu=useRef(null)
 const [hover,setHover]=useState(null)
 const marker=hover??active
 useLayoutEffect(()=>{
  const nav=bar.current
  function position(){
   const link=nav.querySelectorAll('[data-link]')[marker]
   if(link)nav.style.setProperty('--star-x',link.offsetLeft+link.offsetWidth/2+'px')
  }
  position()
  const observer=new ResizeObserver(position)
  observer.observe(nav)
  nav.querySelectorAll('[data-link]').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 },[marker])
 useEffect(()=>{
  const wide=matchMedia('(min-width:640px)')
  const close=()=>{if(wide.matches)menu.current.close()}
  wide.addEventListener('change',close)
  return ()=>wide.removeEventListener('change',close)
 },[])
 function link(label,i,mobile){
  const local=!events&&i!==3
  const props={
   'data-link':i,'aria-current':i===active?(events?'page':'step'):undefined,
   onClick:e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    if(local||i===active)e.preventDefault()
    if(mobile)menu.current.close()
    setHover(null)
    if(local)go(i===4?3:i)
    else if(i===active)window.scrollTo(0,0)
   },
   onPointerEnter:mobile?undefined:e=>{if(e.pointerType==='mouse')setHover(i)},
   onFocus:mobile?undefined:()=>setHover(i)
  }
  const content=i===3&&!mobile ? <>
   <svg className="date-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h3m3 0h2"/>
   </svg>
   <span>Upcoming </span>Events
  </> : <>{mobile&&<span aria-hidden="true">0{i+1}</span>}{label}</>
  return <a key={i} href={routes[i]} {...props}>{content}</a>
 }
 const mark=<img className="band-mark" src="/adiza-logo.webp" alt="Adiza"/>
 return <header className="mast">
  {events?<a href="/" className="logo" aria-label="Adiza Band home">{mark}</a>:<button className="logo" aria-label="Adiza Band home" onClick={()=>go(0)}>{mark}</button>}
  <nav className="main-nav" ref={bar} aria-label="Main" onPointerLeave={()=>setHover(null)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHover(null)}}>

   {sections.slice(0,4).map((name,i)=>link(name,i,false))}
   <span aria-hidden="true" className="nav-star" hidden={marker>=3}>
    <svg viewBox="0 0 110 30" fill="none"><path d="M1 15Q44 15 55 22Q66 15 109 15" stroke="currentColor"/><path fill="currentColor" d="M55 5Q56 14 65 15Q56 16 55 25Q54 16 45 15Q54 14 55 5"/></svg>
   </span>
  </nav>
  <div className="mast-end">
   {children}
   <button className="open-index" aria-label="Open navigation" aria-haspopup="dialog" onClick={()=>menu.current.showModal()}>
    <svg width="32" height="28" viewBox="0 0 32 28" fill="none" aria-hidden="true"><path d="M2 10H21M12 18H30" stroke="currentColor" strokeWidth="1.5"/><path d="M25 4Q26 9 31 10Q26 11 25 16Q24 11 19 10Q24 9 25 4M7 13Q8 17 12 18Q8 19 7 23Q6 19 2 18Q6 17 7 13" fill="currentColor"/></svg>
   </button>
  </div>
  <dialog ref={menu} className="band-menu" aria-label="Adiza navigation" onClick={e=>{if(e.target===menu.current)menu.current.close()}}>
   <div className="menu-inside">
    <div className="menu-top">{mark}<button aria-label="Close navigation" onClick={()=>menu.current.close()}>×</button></div>
    <div className="menu-links">{sections.map((name,i)=>link(name,i,true))}</div>
   </div>
  </dialog>
 </header>
}
