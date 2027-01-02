import {revealPage} from './reveal'
import './theatre.css'
import gsap from 'gsap'
import React,{useRef} from 'react'
import {useGSAP} from '@gsap/react'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

function Filigree(){
 return <svg className="vault" aria-hidden="true" viewBox="0 0 1000 700" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth=".65">
  {Array.from({length:15},(_,i)=>{
   const x=500+(i-7)*71,d=(x-500)*.32
   return <path key={i} d={`M${x+d},0 Q${x},17 ${x},80 V620 Q${x},683 ${x+d},700`}/>
  })}
  {Array.from({length:9},(_,i)=>{
   const y=i*87.5
   return <path key={i} d={`M0,${y} Q500,${y+(350-y)*.41} 1000,${y}`}/>
  })}
 </svg>
}

function Threads({front}){
 return <svg className="wave" aria-hidden="true" style={{transform:front?'translateZ(1px)':'translateZ(-1px)'}}>
  <path/><path/><path/>
 </svg>
}

export default function Orbit({children,next,demo}){
 const rail=useRef()

 useGSAP(()=>{
  const container=rail.current
  const stage=container.querySelector('.orbit')
  const cards=Array.from(stage.querySelectorAll('.print'))

  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const band=stage.querySelector('.ensemble')
  const sun=container.querySelector('.sun')
  const playhead={position:0}
  const trails=Array.from(stage.querySelectorAll('.wave path'))
  const tau=2*Math.PI
  let w,h,portrait,eye,radius,turn=0,visible=true,hovered=false,holding=false
  let mouseX=0,mouseY=0,xTilt=0,yTilt=0,tween,idleUntil=0
  function measure(){
   w=stage.clientWidth;h=stage.clientHeight
   portrait=w/h<=1.05
   eye=Math.min(w*1.45,h*1.6)
   radius=Math.min(w*(portrait?.377:.39),h*.71)
   stage.style.perspective=eye+'px'
  }
  // Project both halves of the same rippling ring into the stage.
  // The path is periodic, so neither cards nor threads jump at the seam.
  function point(a,phase,strand=0){
   const side=Math.sin(a),near=Math.cos(a)
   const wave=Math.sin(3*a-phase+strand*.22)*(1-.48*side*side)
   const depth=.24*near
   const x=radius*side*(1+.028*wave)
   const y=h*((portrait?.016:.055)+(portrait?.238:.186)*near+.044*wave+.004*strand)
   return {x,y,depth,near,side,wave}
  }
  function draw(){
   const phase=tau*(turn+playhead.position)
   trails.forEach((path,i)=>{
    let d=''
    for(let j=0;j<=48;j++){
     const a=Math.PI*(j/48+(i<3?.5:-.5))
     const {x,y}=point(a,phase,i%3-1)
     d+=(j?'L':'M')+(w/2+x).toFixed(1)+' '+(h/2+y).toFixed(1)
    }
    path.setAttribute('d',d)
   })
   cards.forEach((el,i)=>{
    const a=.66+phase+tau*i/cards.length
    const {x,y,depth,near,side,wave}=point(a,phase)
    const yaw=side*(portrait?39:32)
    const pitch=near*9+wave*5
    const roll=side*8+wave*6
    const scale=(portrait?.75:.78)+.055*near
    el.style.transform=`translate(-50%,-50%) translate3d(${x*(1-depth)}px,${y*(1-depth)}px,${depth*eye}px) rotateY(${yaw}deg) rotateX(${pitch}deg) rotateZ(${roll}deg) scale(${scale})`
    el.style.setProperty('--light',.87+.13*near)
   })
  }
  function center(){
   hovered=false
   mouseX=mouseY=0
  }
  function move(e){
   if(e.pointerType==='touch'||reduced.matches)return
   const rect=stage.getBoundingClientRect()
   hovered=!!e.target.closest('.print')
   mouseX=gsap.utils.clamp(-1,1,2*(e.clientX-rect.left)/w-1)
   mouseY=gsap.utils.clamp(-1,1,2*(e.clientY-rect.top)/h-1)
  }
  function tilt(){
   const reach=Math.min(w*.027,h*.04)
   band.style.transform=`translate(-50%,-50%) translate3d(${xTilt*reach}px,${yTilt*reach*.58}px,0) rotateY(${xTilt*12}deg) rotateX(${-yTilt*8}deg)`
   sun.style.transform=`translate(${-xTilt*reach*.45}px,${-yTilt*reach*.32}px)`
  }
  function tick(_,ms){
   if(!visible||document.hidden||reduced.matches||container.parentElement.querySelector('dialog[open]'))return
   const dt=Math.min(ms,60)
   const ease=1-Math.exp(-dt/150)
   if(Math.abs(xTilt-mouseX)+Math.abs(yTilt-mouseY)>.0001){
    xTilt+=(mouseX-xTilt)*ease;yTilt+=(mouseY-yTilt)*ease
    tilt()
   }
   if(hovered||holding||performance.now()<idleUntil||stage.querySelector(':focus-visible'))return
   turn=(turn+dt/26000)%1
   draw()
  }
  function down(){holding=true}
  function release(){holding=false}
  function reset(){
   tween?.kill()
   turn=xTilt=yTilt=0
   center();tilt();measure()
   playhead.position=reduced.matches?0:trigger.progress
   draw()
  }
  const trigger=ScrollTrigger.create({trigger:container,start:'top top',end:'bottom bottom',
   onUpdate:t=>{
    if(reduced.matches)return
    idleUntil=performance.now()+900
    tween?.kill()
    tween=gsap.to(playhead,{position:t.progress,duration:.22,ease:'power2.out',onUpdate:draw})
   },
   onRefresh:t=>{measure();tween?.kill();playhead.position=reduced.matches?0:t.progress;draw()}
  })
  reset()
  revealPage(location.hash==='#dates'?null:band.decode())
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
  observer.observe(stage)
  stage.addEventListener('pointermove',move)
  stage.addEventListener('pointerleave',center)
  stage.addEventListener('pointerdown',down)
  window.addEventListener('pointerup',release)
  window.addEventListener('pointercancel',release)
  reduced.addEventListener('change',reset)
  gsap.ticker.add(tick)
  return ()=>{
   gsap.ticker.remove(tick)
   observer.disconnect();trigger.kill();tween?.kill()
   stage.removeEventListener('pointermove',move)
   stage.removeEventListener('pointerleave',center)
   stage.removeEventListener('pointerdown',down)
   window.removeEventListener('pointerup',release)
   window.removeEventListener('pointercancel',release)
   reduced.removeEventListener('change',reset)
  }
 },{scope:rail,dependencies:[React.Children.count(children)]})
 return <div ref={rail} className="rail">
  <section className="theatre" aria-label="Adiza gallery">
   <Filigree/>
   <div className="sun" aria-hidden="true"/>
   <h1>Upcoming <em>events</em></h1>
   <div className="orbit">
    <Threads/>
    <img src="/ph4.webp" className="ensemble" alt="Adiza Band in black and gold festival attire" draggable="false"/>
    <Threads front/>
    {children}
   </div>
   <div className="stage-controls">
    <a className="show-dates" href="#dates">
     <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h3m3 0h2"/>
     </svg>
     <span>{demo?'Sample dates':'Show dates'}
      {next&&<small>{new Date(next.date+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})} · {next.city}</small>}
     </span>
     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg>
    </a>
   </div>
  </section>
 </div>
}
