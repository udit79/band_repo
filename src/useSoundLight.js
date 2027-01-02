import {useEffect,useRef} from 'react'

// Keep one media source per audio element across pauses and loop boundaries.
export function useSoundLight(audio,playing){
 const toggle=useRef(null),choices=useRef(null)
 const graph=useRef(null)
 function activate(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  if(!graph.current){
   let context
   try{
    context=new Context()
    const analyser=context.createAnalyser()
    analyser.fftSize=2048
    analyser.smoothingTimeConstant=.56
    const source=context.createMediaElementSource(audio.current)
    source.connect(context.destination)
    source.connect(analyser)
    graph.current={context,analyser}
   }catch{
    context?.close()
    return
   }
  }
  return graph.current.context.resume()
 }
 useEffect(()=>()=>{graph.current?.context.close()},[])
 useEffect(()=>{
  if(!playing||!graph.current)return
  const {context,analyser}=graph.current
  const target=toggle.current,group=choices.current
  const marks=target.closest('.mast').querySelectorAll('.band-mark')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const bins=new Float32Array(analyser.frequencyBinCount)
  const bin=hz=>Math.round(hz*analyser.fftSize/context.sampleRate)
  const bands=[['bass',40,220],['mid',220,2200],['high',2200,10500]].map(([name,lo,hi])=>
   ({name:'--'+name,start:Math.max(1,bin(lo)),end:Math.min(bins.length,bin(hi)),peak:-80,value:0}))
  let frame,last=0,baseline=0,kick=0
  function paint(now){
   frame=requestAnimationFrame(paint)
   if(now-last<30)return
   last=now
   analyser.getFloatFrequencyData(bins)
   for(const band of bands){
    let level=-100
    for(let i=band.start;i<band.end;i++)level=Math.max(level,bins[i])
    // Follow the loudest note in each band, letting the reference decay slowly.
    band.peak=Math.max(level,band.peak-.12,-82)
    const energy=Math.max(0,1-(band.peak-level)/22)
    band.value+=(energy-band.value)*(energy>band.value?.52:.18)
    target.style.setProperty(band.name,band.value.toFixed(3))
    if(band.name==='--bass'){
     baseline+=(band.value-baseline)*.12
     kick=Math.max(kick*.78,Math.min(1,(band.value-baseline)*3.5))
     target.style.setProperty('--kick',kick.toFixed(3))
     const pulse=(.85*kick+.15*band.value).toFixed(3)
     for(const mark of marks)mark.style.setProperty('--beat',pulse)
    }
   }
   if(group && !group.closest('[inert]')){
    // Feed the four choices without a React render on each audio sample.
    for(const band of bands)group.style.setProperty(band.name,band.value.toFixed(3))
    group.style.setProperty('--kick',kick.toFixed(3))
   }
  }
  function reset(){
   for(const mark of marks)mark.style.removeProperty('--beat')
   group?.style.removeProperty('--kick')
   for(const band of bands)group?.style.removeProperty(band.name)
   cancelAnimationFrame(frame)
   target.style.removeProperty('--kick')
   for(const band of bands)target.style.removeProperty(band.name)
  }
  function start(){
   reset()
   if(!reduced.matches)frame=requestAnimationFrame(paint)
  }
  start()
  reduced.addEventListener('change',start)
  return ()=>{reset();reduced.removeEventListener('change',start)}
 },[playing])
 return {toggle,activate,choices}
}
