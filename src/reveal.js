// Start the exit after the first scene has painted. Never wait for APIs or audio.
export function revealPage(portrait){
 const curtain=document.getElementById('overture')
 if(!curtain||curtain.dataset.started)return
 curtain.dataset.started="true"
 document.getElementById('root').inert=true
 const ready=Promise.allSettled([portrait,document.fonts.ready])
 const reveal=()=>{
  if(!curtain.isConnected||curtain.classList.contains('done'))return
  clearTimeout(timer)
  document.getElementById('root').inert=false
  curtain.dispatchEvent(new Event('dismiss'))
  curtain.classList.add('done')
  setTimeout(()=>curtain.remove(),480)
 }
 const timer=setTimeout(reveal,5500)
 ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(reveal)))
}
