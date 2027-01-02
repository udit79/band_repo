import React from 'react'

export default function MusicButton({sound,toggle,onClick}){
 return <button className="music" aria-pressed={sound} aria-label="Background music" onClick={onClick}><span ref={toggle} className="sound-toggle" aria-hidden="true">
  <span className="sound-glass"><span className="sound-light"/></span>
  <span className="sound-sparks"/><span className="sound-levels">{["high","mid","bass","mid","high"].map((band,i)=><i key={i} style={{"--level":"var(--"+band+",.5)"}}/>)}</span>
  <span className="sound-knob"><span className="vinyl"/>
   <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9h4l5-4v14l-5-4H3z"/>
    <path d={sound?'M15 9q3 3 0 6M18 6q6 6 0 12':'M16 10l5 5m0-5-5 5'}/>
   </svg>
  </span>
 </span></button>
}
