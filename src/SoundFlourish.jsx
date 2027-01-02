import React,{useEffect,useRef} from 'react'

const {sin,cos,PI}=Math
const clamp=n=>Math.max(0,Math.min(1,n))
const colors=['#ffc251','#fff5ce','#ff9783','#ffde93','#ffa9d4']
const arrival=2.1,descent=2.65,landing=4.15,finish=6.5

function star(g,x,y,size,angle,color){
 g.save()
 g.translate(x,y);g.rotate(angle)
 g.fillStyle=color;g.shadowBlur=12;g.shadowColor='#ffad43'
 g.beginPath();g.moveTo(0,-size)
 for(let i=0;i<4;i++){g.quadraticCurveTo(0,0,size,0);g.rotate(PI/2)}
 g.fill();g.restore()
}

function note(g,x,y,s,angle,color){
 g.save();g.translate(x,y);g.scale(s,s);g.rotate(angle)
 g.fillStyle=color;g.shadowBlur=7;g.shadowColor='#ff9156'
 g.beginPath();g.ellipse(0,0,5,3.5,-.35,0,2*PI);g.fill()
 g.fillRect(3,-18,1.8,18)
 g.beginPath();g.moveTo(3,-18);g.quadraticCurveTo(16,-13,10,-6)
 g.quadraticCurveTo(12,-12,3,-13);g.fill();g.restore()
}

export default function SoundFlourish({toggle,threads,perimeter=false}){
 const ref=useRef()
 useEffect(()=>{
  const canvas=ref.current,g=canvas.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const logo=canvas.parentElement.querySelector('.logo')
  const buttons=canvas.parentElement.querySelectorAll('.intro .gold,.chapter-next')
  const dust=Array.from({length:220},()=>[Math.random()*finish,Math.random()-.5,Math.random()])
  let frame,glow,rim,w,h,sx,sy,lx,ly,lift,begin,last=0
  function resize(){
   const start=toggle.current.getBoundingClientRect(),end=logo.getBoundingClientRect()
   sx=start.left+start.width*.75;sy=start.top+start.height/2
   lx=end.left+end.width*.56;ly=end.top+end.height/2
   w=innerWidth;h=innerHeight;lift=Math.min(h*.14,w*.2,120)
   rim=perimeter?makeRim(w,h,sx,sy):null
   const ratio=Math.min(1.5,devicePixelRatio,2400/w)
   canvas.width=w*ratio;canvas.height=h*ratio
   g.setTransform(ratio,0,0,ratio,0,0)
  }
  function paint(now){
   frame=requestAnimationFrame(paint)
   const t=(now-begin)/1000
   if(now-last<(t>3?30:15))return
   last=now
   const level=name=>Number(toggle.current.style.getPropertyValue('--'+name))
   const kick=level('kick'),high=level('high'),bass=level('bass')
   g.clearRect(0,0,w,h)
   rim?.(g,t,bass,level('mid'),high,kick)
   if(!threads?.current)return
   const {thread,fade}=threads.current
   const size=w<600?.74:1
   // Parameterize the three legs in seconds so each strand has a continuous tail.
   function point(time,lane=0){
    if(time<arrival){
     const p=time/arrival
     return [sx+(lx-sx)*p,sy+(ly-sy)*p+sin(PI*p)*(lift*(.84+.24*sin(PI*3*p-t*2))+lane*(4+3*cos(PI*4*p-t*3)))]
    }
    if(time<descent)return [lx,ly]
    if(time<landing){
     const p=(time-descent)/(landing-descent),edge=w*.033
     const x=edge+(lx-edge)*(1-p)**4+sin(p*PI)*(lane*4+edge*.52*sin(3*PI*p))
     return [x,ly+(thread(.033,.5)-ly)*p]
    }
    const p=.033+.967*clamp((time-landing)/(finish-landing))
    return [p*w,thread(p,.5+lane*.22*clamp((time-landing)*4))]
   }
   const lights=[]
   if(t<finish+1.3){
    const head=Math.min(t,finish),tail=Math.max(0,t-1.28)
    g.globalAlpha=.8*clamp(finish+1.28-t)
    for(let j=-2;j<=2;j++){
     g.beginPath()
     for(let i=0;i<=96;i++)g.lineTo(...point(tail+(head-tail)*i/96,j))
     g.strokeStyle=colors[j+2];g.lineWidth=j===0?1.7:.8;g.stroke()
    }
    for(const [p,d,r] of dust){
     const age=t-p
     if(age<0||age>.95)continue
     const [x,y]=point(p)
     g.globalAlpha=clamp(1-age/.95)
     g.fillStyle=colors[Math.floor(r*5)]
     g.beginPath();g.arc(x+age*d*68,y+d*(18+age*90),.5+r*1.5,0,2*PI);g.fill()
    }
    g.globalAlpha=1
    const count=Math.max(4,Math.round(w/132))
    for(let i=0;i<count*2;i++){
     const p=((i%count)+.5)/count
     const time=i<count?p*arrival:landing+p*(finish-landing)
     const age=t-time
     if(age<0||age>1.1)continue
     const [x,y]=point(time,i%3-1)
     note(g,x+age*(i<count?-18:18),y-age*28,size*sin(PI*age/1.1)*(1+.24*kick),.3*sin(i+age*5),colors[i%5])
    }
    const bloom=(t-arrival+.05)/1.12
    if(bloom>0&&bloom<1){
     if(!glow)glow=logo.animate([{filter:'none'},{filter:'drop-shadow(0 0 13px #ffb842)'},{filter:'none'}],1150)
     const radius=size*(28+55*(1-(1-bloom)**3))
     for(let i=0;i<16;i++){
      const a=i*PI/8+bloom*.5
      star(g,lx+radius*cos(a),ly+.6*radius*sin(a),sin(PI*bloom)*(i%2?3:7),a,colors[i%5])
     }
    }
    if(t>=landing&&t<finish){
     const [x,y]=point(head)
     lights.push({x,y,color:colors[0],power:1})
    }
    star(g,...point(head),size*(10+6*kick)*clamp((finish+.35-t)*3),t*3,'#fff7cc')
   }
   // Leave a low, audio-driven shimmer on the actual illustration curves.
   if(t<landing)return
   for(let j=0;j<3;j++){
    const p=((t-landing)*(.085+j*.018)+j*.34)%1
    const lane=.18+j*.31
    const intensity=[bass,kick,high][j]
    const alpha=fade*clamp((t-landing)*.5)*(.24+intensity*.68)
    g.globalAlpha=alpha
    const gradient=g.createLinearGradient((p-.18)*w,0,(p+.18)*w,0)
    gradient.addColorStop(0,'#ffce7100');gradient.addColorStop(.5,colors[j]);gradient.addColorStop(1,'#ffce7100')
    g.strokeStyle=gradient;g.lineWidth=1+1.6*intensity;g.beginPath()
    for(let i=-36;i<=36;i++){
     const u=p+i*.005
     g.lineTo(u*w,thread(u,lane))
    }
    g.stroke()
    lights.push({x:p*w,y:thread(p,lane),color:colors[j],power:Math.sqrt(alpha)})
    star(g,p*w,thread(p,lane),size*(3+8*intensity),t+j,colors[j])
    for(let k=1;k<=6;k++){
     const u=p-.013*k
     g.globalAlpha=alpha*(1-k/7)
     g.fillStyle=colors[j];g.beginPath()
     g.arc(u*w,thread(u,lane)-k*(2+high)*sin(k+t),1+kick,0,PI*2);g.fill()
    }
   }
   g.globalAlpha=1
   reflectStars(g,buttons,lights,w,h,t)
  }
  function stop(){
   cancelAnimationFrame(frame);glow?.cancel();glow=null
   window.removeEventListener('resize',resize)
   canvas.width=1;canvas.height=1
  }
  function start(){
   stop()
   if(reduced.matches)return
   resize();window.addEventListener('resize',resize)
   begin=performance.now();frame=requestAnimationFrame(paint)
  }
  start();reduced.addEventListener('change',start)
  return ()=>{stop();reduced.removeEventListener('change',start)}
 },[toggle,threads,perimeter])
 return <canvas className="sound-flight" ref={ref} aria-hidden="true"/>
}

// Project each travelling light onto the rounded rim facing the ribbon.
function reflectStars(g,buttons,lights,w,h,t){
 const reach=Math.min(230,Math.max(110,w*.16))
 for(const button of buttons){
  if(button.closest('[inert]')||button.disabled||!button.isConnected)continue
  const box=button.getBoundingClientRect()
  if(!box.width||box.bottom<0||box.top>h)continue
  const r=box.height/2,cy=box.top+r
  const left=box.left+r,right=box.right-r
  for(const {x,y,color,power} of lights){
   const dx=x-Math.max(left,Math.min(right,x))
   const dy=y-cy
   // On phones the illustration sits above the copy, farther from the buttons.
   const vertical=w/h<=1.05?h*.73:h*.36
   const proximity=clamp(1-Math.hypot(dx/reach,dy/vertical))
   const strength=power*proximity*proximity*(3-2*proximity)
   if(strength<.025)continue
   const side=dy<0?-1:1
   const angle=Math.atan2(dx,Math.max(24,Math.abs(dy)*.45))
   const px=x-dx+sin(angle)*r,py=cy+side*cos(angle)*r
   g.save()
   g.beginPath()
   g.roundRect(box.left,box.top,box.width,box.height,r)
   const glow=g.createRadialGradient(px,py,0,px,py,r*2.45)
   glow.addColorStop(0,'#fffbe4')
   glow.addColorStop(.26,color)
   glow.addColorStop(1,color+'00')
   g.strokeStyle=glow
   g.shadowColor=color
   g.shadowBlur=12
   g.globalAlpha=strength
   g.lineWidth=2.4
   g.stroke()
   g.clip()
   g.shadowBlur=0
   g.translate(px,py)
   g.rotate(-side*angle)
   g.scale(1,.32)
   const pool=g.createRadialGradient(0,0,0,0,0,r*2.5)
   pool.addColorStop(0,color)
   pool.addColorStop(1,color+'00')
   g.globalAlpha=strength*.62
   g.fillStyle=pool
   g.fillRect(-r*3,-r*3,r*6,r*6)
   g.restore()
   g.save()
   g.globalAlpha=clamp(strength*1.6)
   star(g,px,py,Math.min(11,r*.4)*Math.sqrt(strength),t*.9,'#fff7cb')
   g.restore()
  }
 }
}


// Cache positions and inward normals once per viewport. Both fronts leave
// the speaker together and meet on the opposite edge of the screen.
function makeRim(w,h,sx,sy){
 const scale=Math.min(1,Math.min(w,h)/600)
 const r=60*scale
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',`M${r} 0 H${w-r} q${r} 0 ${r} ${r} V${h-r} q0 ${r} ${-r} ${r} H${r} q${-r} 0 ${-r} ${-r} V${r} Q0 0 ${r} 0 Z`)
 const length=path.getTotalLength(),n=2*Math.ceil(length/10)
 const start=Math.max(0,Math.min(w-2*r,sx-r))
 const samples=Array.from({length:n},(_,i)=>{
  const d=(start+length*i/n)%length
  const {x,y}=path.getPointAtLength(d)
  const next=path.getPointAtLength((d+1)%length)
  const angle=Math.atan2(next.y-y,next.x-x)
  return {x,y,nx:-sin(angle),ny:cos(angle),a:i*2*PI/n}
 })
 const waves=Math.round(length/330)
 return (g,t,bass,mid,high,kick)=>{
  const reach=clamp(t/1.85),head=Math.floor(n/2*reach)
  const energy=.5*bass+.3*mid+.2*high
  const amp=scale*(8+8*energy+6*kick)
  const inset=scale*(14+7*energy)
  function at(i,lane){
   const {x,y,nx,ny,a}=samples[(i+n)%n]
   const beat=sin(waves*a-t*2.8+lane*.55)
   const ripple=sin((waves+4)*a+t*2.1-lane*.3)
   const clearance=y<r?.36:y>h-r?.52:1
   const edge=1-(1-clearance)*ny*ny
   const offset=edge*(inset+amp*(beat*.69+ripple*.31)+lane*scale*1.45)
   const launch=clamp(1-t/.38)**2
   return [x+offset*nx+(sx-x)*launch,y+offset*ny+(sy-y)*launch]
  }
  g.save()
  g.globalCompositeOperation='source-over'
  g.lineJoin='round'
  for(let j=-3;j<=3;j++){
   g.beginPath()
   for(let i=-head;i<=head;i++)g.lineTo(...at(i,j))
   g.strokeStyle=j<0?'#ff668f':j===0?'#ffeab0':'#ffae42'
   g.lineWidth=j===0?1.5:.85
   g.globalAlpha=(j===0?.69:.21)+energy*.15
   g.stroke()
   if(!j){
    g.globalAlpha=.08+kick*.09
    g.lineWidth=10*scale
    g.stroke()
   }
  }
  for(const dir of [-1,1]){
   const [x,y]=at(dir*head,0)
   if(reach<1){
    g.globalAlpha=clamp((1-reach)*6)
    star(g,x,y,14*scale,t*4,'#fff0c2')
   }
  }
  const count=Math.round(length/145)
  for(let j=0;j<count;j++){
   const i=Math.round(((j/count+t*.032)%1-.5)*n)
   if(Math.abs(i)>head)continue
   const [x,y]=at(i,j%3-1)
   const pulse=.5+.5*sin(t*3+j*7)
   g.globalAlpha=.45+.4*pulse
   if(j%4===0)note(g,x,y,scale*(.6+.35*mid),sin(j+t)*.3,colors[j%5])
   else star(g,x,y,scale*(2+4*pulse+5*high+4*kick),t+j,colors[j%5])
  }
  g.restore()
 }
}
