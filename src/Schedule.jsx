import gsap from 'gsap'
import './shows.css'
import SoundFlourish from './SoundFlourish'
import MusicButton from './MusicButton'
import {useSoundLight} from './useSoundLight'
import React,{useEffect,useRef,useState} from 'react'
import {useGSAP} from '@gsap/react'

import Gallery from './Gallery'
import Navigation from './Navigation'
const demo=new URLSearchParams(location.search).get('demo')==='1'
const examples=[
 ['Sufi under the stars','Lucknow','Rose Garden',7,'19:30'],
 ['An evening with Adiza','Delhi','The Courtyard',16,'20:00'],
 ['Campus music festival','Jaipur','University Amphitheatre',30,'18:00']
].map(([title,city,venue,days,time])=>({title,city,venue,time,date:new Date(Date.now()+days*86400000).toISOString().slice(0,10),demo:true}))
import {upcoming} from './dates'


function Performance({show}){
 const card=useRef()
 const date=new Date(show.date+'T12:00:00Z')
 const format=options=>date.toLocaleString('en-GB',{...options,timeZone:'UTC'})
 useGSAP(()=>{
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const el=card.current
   const find=gsap.utils.selector(el)
   gsap.timeline({
    scrollTrigger:{trigger:el,start:'clamp(top 98%)',toggleActions:'play none none reset'},
    defaults:{ease:'power3.out'}
   })
    .from(find('.admit'),{y:32,rotationX:-12,transformPerspective:800,opacity:0,duration:.72})
    .from(find('.stub strong, .show-info > *'),{y:12,opacity:0,stagger:.065,duration:.48},.12)
    .from(find('.rosette'),{rotation:-34,scale:.65,duration:1.35},0)
    .fromTo(find('.foil'),{xPercent:-100},{xPercent:100,duration:1.3,ease:'power2.inOut'},.1)
   const hover=gsap.timeline({paused:true,defaults:{duration:.5,ease:'power2.out'}})
    .to(el,{y:-4},0)
    .to(find('.rosette'),{opacity:.7},0)
   const enter=()=>hover.play()
   const leave=()=>hover.reverse()
   el.addEventListener('mouseenter',enter)
   el.addEventListener('mouseleave',leave)
   el.addEventListener('focusin',enter)
   el.addEventListener('focusout',leave)
   return ()=>{
    el.removeEventListener('mouseenter',enter)
    el.removeEventListener('mouseleave',leave)
    el.removeEventListener('focusin',enter)
    el.removeEventListener('focusout',leave)
   }
  })
  return ()=>media.revert()
 },{scope:card,dependencies:[show.url,show.status,show.details],revertOnUpdate:true})
 return <li ref={card}>
  <div className="admit">
   <time className="stub" dateTime={show.date}>
    <span>{format({weekday:'short'})}</span>
    <strong>{format({day:'2-digit'})}</strong>
    <span>{format({month:'short',year:'numeric'})}</span>
   </time>
   <svg className="rosette" aria-hidden="true" viewBox="-102 -102 204 204" fill="none" stroke="currentColor" strokeWidth=".55">
    {Array.from({length:24},(_,i)=><ellipse key={i} rx="27" ry="99" transform={'rotate('+i*7.5+')'}/>)}
    <circle r="92"/><circle r="86" strokeDasharray="1 3"/><circle r="58"/>
   </svg>
   <div className="show-info">
    <div className="show-meta">
     {show.status&&<span className="status">{show.status}</span>}
     {show.time&&<span>{show.time} local time</span>}
    </div>
    <h3>{show.title}</h3>
    <p className="venue"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>{show.venue}, {show.city}</p>
    {show.details&&<p className="details">{show.details}</p>}
    {show.url&&<a target="_blank" rel="noopener noreferrer" href={show.url}>Tickets ↗</a>}
   </div>
   <div className="foil" aria-hidden="true"/>
  </div>
 </li>
}

export default function Schedule(){
 const ref=useRef(),track=useRef(),audio=useRef()
 const [sound,setSound]=useState(false)
 const [reel,setReel]=useState(false)
 const [error,setError]=useState(false)
 const {activate,toggle}=useSoundLight(audio,sound&&!reel)
 useEffect(()=>{
   const player=audio.current
   if(reel||!sound){player.pause();return}
   player.volume=.38
   player.play().catch(e=>{
     if(e.name!=='AbortError'){setSound(false);setError(true)}
   })
 },[reel,sound])
 function changeMusic(){
   setError(false)
   if(!sound)activate()?.catch(()=>{setSound(false);setError(true)})
   setSound(!sound)
 }
 useEffect(()=>{if(location.hash==='#dates')document.getElementById('dates').scrollIntoView()},[])
 const [list,setList]=useState(demo?examples:[])
 const [status,setStatus]=useState(demo?"ready":"loading")
 useEffect(()=>{
   if(demo)return
   const ctrl=new AbortController()
   async function refresh(){
    try{
     const r=await fetch('/api/events',{signal:ctrl.signal})
     if(!r.ok)throw Error()
     setList(upcoming(await r.json()))
     setStatus('ready')
    }catch{if(!ctrl.signal.aborted)setStatus('error')}
   }
   refresh()
   const interval=setInterval(refresh,60000)
   return ()=>{ctrl.abort();clearInterval(interval)}
 },[])
 useGSAP(()=>{
   
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
   
   function paint(){
     const max=Math.max(0,document.documentElement.scrollHeight-innerHeight)

     if(track.current){
       const {height,top}=track.current.getBoundingClientRect()
       const fraction=reduced.matches||!max?1:Math.min(1,Math.max(.01,(innerHeight*.78-top)/Math.max(1,height)))
       track.current.style.strokeDashoffset=1-fraction
     }
   }
   const resize=new ResizeObserver(paint)
   resize.observe(ref.current)
   
   window.addEventListener('scroll',paint,{passive:true})
   paint()
   return ()=>{resize.disconnect();window.removeEventListener('scroll',paint)}
 },{scope:ref})
 useEffect(()=>{
   if(demo)return
   const controller=new AbortController()
   document.modelContext?.registerTool?.({
     name:'get_upcoming_shows',
     description:'Find public live shows for Adiza Band, with dates, venues and ticket links when available.',
     annotations:{readOnlyHint:true,untrustedContentHint:true},
     inputSchema:{type:'object',properties:{page:{type:'integer',minimum:1,description:'Page of upcoming shows, starting at 1.'}},additionalProperties:false},
     execute:async({page=1})=>({shows:list.slice((page-1)*3,page*3),more:page*3<list.length})
   },{signal:controller.signal})
   return ()=>controller.abort()
 },[list])
 return <main className="calendar" ref={ref}>
  <div className="texture"/>
  <audio ref={audio} src="/night-sky.mp3" loop preload="none"/>
  {error&&<div className="music-error" role="alert">Sound unavailable. Try again.</div>}
  <Navigation>
    <MusicButton sound={sound} toggle={toggle} onClick={changeMusic}/>
    <a className="gold" href="/#quote"><div><span className="quote-prefix">Request a </span>quote ↗</div></a>
  </Navigation>
  {sound&&!reel&&<SoundFlourish toggle={toggle} perimeter/>}
  <Gallery next={list[0]} onReelChange={setReel} demo={demo}/><article id="dates" tabIndex="-1">
   <div className="eyebrow">{demo?"Preview only · Sample dates":"Adiza live"}</div>
   <h2>{demo?"Sample dates":"Show dates"}</h2>{demo&&<small style={{display:"block",marginTop:14,color:"var(--gold)"}}>Preview only · These shows are fictional.</small>}
   {status==='error'&&<p role="alert">Couldn’t refresh dates. Please check back shortly.</p>}
   {status==='loading'?<p>Loading shows…</p>:list.length?<ol>
     <svg className="dates-track" aria-hidden="true" viewBox="0 0 2 100" preserveAspectRatio="none"><path ref={track} pathLength="1" strokeDasharray="1 1" d="M1 0V100" stroke="currentColor" vectorEffect="non-scaling-stroke"/></svg>
     {list.map((show,i)=><Performance key={show.date+show.title+i} show={show}/>)}
    </ol>:status==="ready"&&<p>No public shows are scheduled right now. You can still request a private performance for your event.</p>}
   <a className="gold" href="/#quote">Request a quote <span aria-hidden="true">↗</span></a>
   {!demo&&<div role="navigation" className="show-links" aria-label="More about Adiza"><a href="/shows">Text schedule</a><a href="/booking">Booking FAQ</a><a rel="me" href="https://www.instagram.com/adizaband/">@adizaband ↗</a></div>}
  </article>
 </main>
}
