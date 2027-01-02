import {revealPage} from './reveal'
import Celebration from './Celebration'
import MusicButton from './MusicButton'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useGSAP} from '@gsap/react'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-700.css'
import './style.css'
import './buttons.css'
import './sound.css'
import SoundFlourish from './SoundFlourish'
import {useSoundLight} from './useSoundLight'
import {makeStage} from './art'
import Schedule from './Schedule'
import Navigation from './Navigation'
gsap.registerPlugin(ScrollTrigger,useGSAP)

const names=['The band','Occasions','Destinations','Request a quote']
const events=['Wedding','Private celebration','Corporate event','Festival or concert','Other']
const stops=[0,.284,.707,1]
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
const indexAt=v=>stops.reduce((best,x,i)=>Math.abs(x-v)<Math.abs(stops[best]-v)?i:best,0)
function Icon({type='right',size=21}){
 const paths={rise:'M12 21V3 M5 10l7-7 7 7',right:'M4 12H20 M13 5l7 7-7 7',left:'M20 12H4 M11 5l-7 7 7 7',down:'M12 3V21 M5 14l7 7 7-7',up:'M5 19L19 5 M6 5h13v13',check:'M3 12l6 6L21 6'}
 return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={paths[type]}/></svg>
}
function OccasionIcon({name}){
 const icons={
  Wedding:<><circle cx="9" cy="15" r="6"/><circle cx="17" cy="15" r="6"/><path d="M6 5l1.5-2h3L12 5 9 9zM6 5h6"/></>,
  'Private celebration':<path d="M3 22l4-14 10 10zM6 13l6 6M5 17l3 3M12 9q4-3 2-6M16 13q3-4 7-2M18 7l3-3M20 16l2 1M8 3v1"/>,
  'Corporate event':<path d="M2 22h22M5 22V5l10-2v19M15 10h6v12M8.5 8h3M8.5 12h3M8.5 16h3M18 14h.3M18 18h.3"/>,
  'Festival or concert':<><rect x="9" y="2" width="8" height="14" rx="4"/><path d="M5.5 11a7.5 7.5 0 0 0 15 0M13 19v4M9 23h8M9 7h3m-3 3h3"/></>
 }
 return <svg className="occasion-icon" width="24" height="24" viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}
function Quote({occasion,setOccasion}){
 const [status,setStatus]=useState(''),[error,setError]=useState('')
 const [receipt,setReceipt]=useState(null)
 const today=new Date(),min=new Date(+today-today.getTimezoneOffset()*60000).toISOString().slice(0,10)
 async function submit(e){
  e.preventDefault()
  if(status==='saving')return
  setStatus('saving');setError('')
  const details=Object.fromEntries(new FormData(e.currentTarget))
  try{
   const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(details)})
   const body=await r.json()
   if(!r.ok||!body.id)throw Error(body.error||'Please try again.')
   setReceipt({name:details.name.trim().split(/\s+/)[0],city:details.city.trim(),occasion:details.occasion,date:details.date,id:body.id})
   setStatus('saved')
  }catch(err){setStatus('');setError(err.message.includes('details')||err.message.startsWith('Please')?err.message:'We couldn’t save your request. Your details are still here. Please try again.')}
 }
 if(status==='saved')return <Celebration receipt={receipt}/>
 return <form onSubmit={submit}>
 <label>Your name<input name="name" required maxLength="100" autoComplete="name" placeholder="Full name" pattern=".*\S.*"/></label>
 <label>Email <small>(optional)</small><input name="email" type="email" maxLength="150" placeholder="you@example.com" autoComplete="email" pattern=".+@.+\..+"/></label>
 <label>Occasion<select name="occasion" required value={occasion} onChange={e=>setOccasion(e.target.value)}><option value="">Choose event</option>{events.map(e=><option key={e}>{e}</option>)}</select></label>
 <label>City or venue<input name="city" placeholder="City or venue" required maxLength="140" autoComplete="address-level2" pattern=".*\S.*"/></label>
 <label>Event date <small>(optional)</small><input name="date" type="date" min={min}/></label>
 <label>Phone number<input required name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" maxLength="30" pattern="\+?(?:[ \(\).\x2d]*[0-9]){7,15}[ \(\).\x2d]*" title="Enter 7 to 15 digits, including the country code if needed."/></label>
 <button className="gold" aria-busy={status==='saving'} disabled={status==='saving'}>{status==='saving'?'Sending your request…':'Request a quote'} <Icon type="up" size={18}/></button>
 {error&&<div role="alert">{error}</div>}
 </form>
}
function App(){
 const root=useRef(),canvas=useRef(),navigate=useRef(),active=useRef(0),audio=useRef(),threads=useRef()
 const [current,setCurrent]=useState(0),[occasion,setOccasion]=useState(''),[sound,setSound]=useState(false),[notice,setNotice]=useState('')
 const go=i=>navigate.current?.(clamp(i,0,3))
 useGSAP(()=>{
  const requested=['#band','#occasions','#destinations','#quote'].indexOf(location.hash)
  const first=Math.max(0,requested)
  const stage=makeStage(canvas.current,false,root.current.querySelector('.festival-sky'),first)
  const panels=gsap.utils.toArray('.stop'),model={p:0}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let alive=true,tween,settle,target=null,settled=0,pointer=false
  const max=()=>document.documentElement.scrollHeight-innerHeight
  const progress=()=>clamp(scrollY/max(),0,1)
  const animation=gsap.timeline({paused:true,onUpdate:render})
  stops.slice(1).forEach((s,i)=>animation.to(model,{p:i+1,duration:s-stops[i],ease:'sine.inOut'}))
  function render(){
    let p=reduce.matches?Math.round(model.p):model.p
    let idx=Math.round(p)
    if(active.current!==idx){active.current=idx;setCurrent(idx)}
    threads.current=stage.draw(p)
    panels.forEach((el,i)=>{
     const offset=i-p,alpha=clamp(1-(Math.abs(offset)-.10)*2.7,0,1)
     el.style.transform='translate3d(0,'+offset*62+'px,0) scale('+(1-.046*Math.abs(offset))+')'
     el.style.opacity=alpha
     el.style.visibility=alpha?'visible':'hidden'
     el.inert=idx!==i||alpha<.8
    })
  }
  function cancel(){tween?.kill();target=null;clearTimeout(settle)}
  function move(i,manual=false){
   cancel()
   target=i
   const goal=max()*stops[i],v={y:scrollY}
   const finish=()=>{clearTimeout(settle);scrollTo(0,goal);settled=i;animation.progress(stops[i]);target=null}
   if(reduce.matches||Math.abs(goal-scrollY)<2){finish();return}
   tween=gsap.to(v,{y:goal,duration:manual?.83+.29*Math.abs(active.current-i):.74,ease:'power2.inOut',onUpdate:()=>scrollTo(0,v.y),onComplete:finish})
  }
  function settleNow(){
   if(target!==null||pointer)return
   const p=progress()
   let i=indexAt(p)
   for(let k=0;k<3;k++)if(Math.abs(p-(stops[k]+stops[k+1])/2)<.001)i=settled<=k?k+1:k
   if(Math.abs(p-stops[settled])>.012&&i===settled)i+=Math.sign(p-stops[settled])
   if(Math.abs(p-stops[i])>.00015)move(clamp(i,0,3))
   else {settled=i;animation.progress(stops[i])}
  }
  function schedule(){clearTimeout(settle);if(target===null&&!pointer)settle=setTimeout(settleNow,175)}
  function interrupt(e){
    if(e.target.closest('dialog'))return
    if(e.target.closest('.stop:last-of-type')&&e.target.closest('.stop').scrollHeight>e.target.closest('.stop').clientHeight)return
    if(e.type==='pointerdown')pointer=true
    if(target!==null&&e.type==='wheel'&&Math.sign(e.deltaY)===Math.sign(stops[target]-progress())){e.preventDefault();return}
    cancel()
  }
  function release(){if(pointer){pointer=false;schedule()}}
  function key(e){
   if(e.target.closest('dialog')||e.target.matches('input,textarea,select,button')||e.ctrlKey||e.altKey||e.metaKey)return
   const to={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,Home:-4,End:4,' ':e.shiftKey?-1:1}[e.key]
   if(to){e.preventDefault();go(active.current+to)}
  }
  const st=ScrollTrigger.create({trigger:root.current,start:0,end:()=>max(),invalidateOnRefresh:true,
    onUpdate(self){animation.progress(self.progress);schedule()}})
  const resize=new ResizeObserver(()=>{if(!alive)return;st.refresh();render();if(!document.activeElement.matches('input,select'))move(target??active.current)})
  resize.observe(canvas.current)
  reduce.addEventListener("change",render)
  navigate.current=i=>move(i,true)
  const listeners={pointerdown:interrupt,pointerup:release,pointercancel:release,wheel:interrupt,keydown:key}
  Object.entries(listeners).forEach(([k,f])=>window.addEventListener(k,f,{passive:k!=='keydown'&&k!=='wheel'}))
  stage.loaded.forEach(ready=>ready?.then(()=>{if(alive)render()}))
  revealPage(stage.loaded[first])
  if(requested>=0){
    scrollTo(0,max()*stops[requested])
    settled=requested
    history.replaceState(history.state,'',location.pathname+location.search)
  }
  animation.progress(progress());render()
  return ()=>{alive=false;stage.dispose();reduce.removeEventListener("change",render);cancel();resize.disconnect();st.kill();Object.entries(listeners).forEach(([k,f])=>window.removeEventListener(k,f))}
 },{scope:root})
 useEffect(()=>{
  const ctx=document.modelContext
  if(!ctx?.registerTool)return
  const controller=new AbortController()
  const register=tool=>ctx.registerTool(tool,{signal:controller.signal})
  register({name:'get_adiza_event_info',description:'Check where Adiza Band performs, supported occasions and what is needed to request a live music quote.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:async()=>({music:'Live Sufi',instagram:'https://www.instagram.com/adizaband/',bookingGuide:'https://band-repo.vercel.app/booking',occasions:events,travel:'India and international events',required:['name','occasion','city or venue','phone number'],optional:['email','event date'],currentSection:names[active.current]})})
  register({name:'initiate_adiza_quote',description:'Open the live music quote form for the visitor to complete. Preserves existing entries and never sends a request.',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:async()=>{
   go(3)
   for(let n=0;n<140;n++){
    await new Promise(resolve=>setTimeout(resolve,50))
    const el=root.current.querySelector('.quote')
    if(!el.inert&&Number(getComputedStyle(el).opacity)>.99&&Math.abs(scrollY+innerHeight-document.documentElement.scrollHeight)<2)return {section:'Request a quote',submitted:false,formAvailable:!!el.querySelector('form')}
   }
   return {error:'Scroll interrupted. Open the quote form again.',code:'interrupted',retryable:true}
  }})
  return ()=>controller.abort()
 },[])
 const {toggle,activate,choices}=useSoundLight(audio,sound)
 async function playSound(){
  audio.current.volume=.38
  try{await Promise.all([activate(),audio.current.play()]);setNotice('')}catch{audio.current.pause();setNotice('Sound unavailable. Try again.')}
 }
 return <main ref={root}>
 <div className="frame">
 <canvas ref={canvas} aria-hidden="true"/>
 <canvas className="festival-sky" aria-hidden="true"/>
 <div className="texture"/>
 <Navigation current={current} go={go}>
 <MusicButton sound={sound} toggle={toggle} onClick={()=>sound?audio.current.pause():playSound()}/>

 </Navigation>{sound&&<SoundFlourish toggle={toggle} threads={threads}/>}
 <section className="stop intro">
 <div className="eyebrow">Adiza Band</div>
 <h1>Live Sufi <br/><em>by Adiza</em></h1>
 <p>Live Sufi music for weddings, private celebrations and corporate events across India and abroad.</p>
 <div className="actions"><button className="gold" onClick={()=>go(3)}>Request a quote <Icon type="up" size={19}/></button>
</div>
 </section>
 <section className="stop occasions">
 <div className="eyebrow">Occasions</div>
 <h2>What’s the<br/><em>occasion?</em></h2>
 <p>From a private Sufi night to a festival stage, Adiza performs live. Choose your event to start a quote.</p>
 <div className="options" ref={choices}>{events.slice(0,4).map(name=><button key={name} onClick={()=>{setOccasion(name);go(3)}}><OccasionIcon name={name}/><span>{name}</span><Icon type="up" size={16}/></button>)}</div>
 </section>
 <section className="stop destinations">
 <div className="eyebrow">Destinations</div><h2>Across India<br/><em>and beyond</em></h2>
 <p>Adiza plays events across India and takes international bookings. Share your city or venue, even if the date is still open.</p>
 </section>
 <section className="stop quote">
 <div className="invitation"><div className="eyebrow">Adiza Band</div>
 <h2>Request<br/><em>a quote</em></h2><p>Share your city and contact details. The date can wait. <a className="guide-link" href="/booking">Booking FAQ &amp; privacy</a></p></div>
 <Quote occasion={occasion} setOccasion={setOccasion}/>
 </section>
 <footer>
  <button className="chapter-next" onClick={()=>go(current===3?0:current+1)}>
   {['Scroll to explore','Destinations','Request a quote','Return to start'][current]}
   <Icon type={current===3?'rise':'down'} size={16}/>
  </button>
 </footer>
 <audio ref={audio} src="/courtyard.mp3" loop preload="none" onPlaying={()=>setSound(true)} onPause={()=>setSound(false)}/>
 {notice&&<output>{notice}</output>}
 </div>
 </main>
}
createRoot(document.getElementById('root')).render(location.pathname.startsWith('/events')?<Schedule/>:<App/>)
