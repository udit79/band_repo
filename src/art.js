const tau=2*Math.PI,{sin,cos,pow}=Math
const canvas=n=>Object.assign(document.createElement('canvas'),{width:n,height:n})
const grad=(x,stops)=>{stops.forEach((s,i)=>x.addColorStop(i/(stops.length-1),s));return x}
function line(g,path,color,width=1){g.lineWidth=width;g.strokeStyle=color;g.stroke(path)}
function disk(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
function ring(g,r,c,w=1){g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function place(g,x,y,s,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);fn();g.restore()}
const gold='#f7c46f'
function jewel(g,x,y,r){
 if(r<=0)return
 const glow=grad(g.createRadialGradient(x,y,0,x,y,r*2.8),['#fff9c7','#ffa63556','#ff761200'])
 disk(g,x,y,r*2.8,glow)
 place(g,x,y,r,0,()=>{
 g.beginPath()
 for(let i=0;i<4;i++){g.moveTo(0,-1.5);g.quadraticCurveTo(.04,-.05,.88,0);g.lineTo(0,0);g.lineTo(-.07,-.1);g.closePath();g.rotate(tau/4)}
 g.fillStyle='#fff3bc';g.fill()})
}
// Two cached, counter-rotating layers of zari ornament.
function stitch(outer){
 const c=canvas(1600),g=c.getContext('2d')
 g.translate(800,800)
 if(outer){
   for(const r of [610,618,650,671,679,702,737])ring(g,r,'#df9d515d',r===671?3:1.6)
   for(let k=0;k<180;k++){
     g.rotate(tau/180)
     disk(g,0,692,k%5?2:5,'#f1b766ba')
     if(k%5===0){
       const loop=new Path2D('M0 620 Q-62 669 0 734 Q62 669 0 620 M0 643 Q-24 668 0 709 Q24 668 0 643')
       line(g,loop,'#edb96e9f',2)
       line(g,new Path2D('M0 733L-8 744 0 770 8 744Z'),'#ffd079aa',1.7)
       if(k%15===0)jewel(g,0,738,13)
     }
   }
 }else{
  disk(g,0,620,grad(g.createRadialGradient(0,0,0,0,0,625),['#dd7237','#901636','#350619','#180611']))
  for(const [n,r,h,w,turn] of [[24,285,363,91,0],[24,198,358,82,.13],[18,108,348,84,0],[16,29,295,74,.19]]){
   g.rotate(turn)
   for(let j=0;j<n;j++){
    g.rotate(tau/n)
    place(g,0,r,1,0,()=>{
     for(let i=0;i<17;i++){
      const k=1-i*.048,H=h*k,W=w*k
      const p=new Path2D('M0 0 C'+[-W*.72,H*.25,-W*1.36,H*.62,0,H,W*1.36,H*.62,W*.72,H*.25,0,0].join(' '))
      if(!i){
       g.fillStyle=grad(g.createLinearGradient(-w,h*.45,w,h*.55),['#28071a','#89122f','#bb3342','#640e27','#270815'])
       g.fill(p)
      }
      line(g,p,i===0?'#ffd283':i===3?'#f0ae68a8':'#ffb06640',i===0?2.6:1.3)
     }
     for(let z=0;z<13;z++)disk(g,0,h*(.33+.046*z),2+2*sin(z*.28),'#ffc36ed0')
     line(g,new Path2D('M0 '+(h-8)+'l-8 -16 8 -15 8 15Z'),'#ffe3a4',1.6)
    })
   }
  }
 }
 return c
}
function skyline(){
 let c=canvas(1800),g=c.getContext('2d')
 g.translate(900,810)
 for(let layer=0;layer<2;layer++)for(let i=-8;i<=8;i++){
 let w=(layer?102:82)*(1+.37*cos(i*1.4)),y=(layer?80:0)+sin(i*4.91)*65
 place(g,i*125+layer*45,y,w,0,()=>{
 let cap=new Path2D('M-.51 0 C-.92 -.56 -.1 -.85 0 -1.23 C.1 -.85 .92 -.56 .51 0Z')
 g.fillStyle=layer?'#140d22':'#42152f';g.fillRect(-.5,0,1,6);g.fill(cap)
 line(g,cap,'#ff9865',.009)
 for(let k=-4;k<=4;k++){
 line(g,new Path2D('M'+k*.11+' 0 Q'+k*.16+' -.42 0 -1.23'),'#efa25d9c',.006)
 g.fillStyle='#ffd780';g.fillRect(.11*k-.024,.15,.048,.16)}
 g.fillRect(-.006,-1.45,.012,.31);disk(g,0,-1.35,.035,gold)
 for(let h=0;h<4;h++){g.fillStyle='#af653d';g.fillRect(-.54,h*.45,1.08,.013)}
 })}
 return c
}
function arch(g,x,y,w,opacity){
 if(opacity<=.001)return
 place(g,x,y,w,0,()=>{
 g.globalAlpha*=opacity
 const p=new Path2D('M-.5 .7V-.04 Q-.52 -.2 -.43 -.21 Q-.42 -.3 -.33 -.3 Q-.30 -.37 -.215 -.37 Q-.05 -.414 0 -.52 Q.05 -.414 .215 -.37 Q.30 -.37 .33 -.3 Q.42 -.3 .43 -.21 Q.52 -.2 .5 -.04 V.7')
 for(const [l,c] of [[.056,'#160817'],[.049,'#e4974f'],[.044,'#48152a'],[.03,'#ffc578'],[.025,'#1b091e'],[.009,'#ffc678'],[.004,'#fff0b2']])line(g,p,c,l)
 g.setLineDash([.0015,.008]);line(g,p,'#ffc66c99',.038);g.setLineDash([])
 for(let j of [-.5,.5]){
  g.fillStyle=grad(g.createLinearGradient(j-.039,0,j+.039,0),['#26091a','#c5813f','#ffe9ad','#9f5736','#21081a'])
  g.fillRect(j-.035,-.055,.07,.78);g.fillRect(j-.054,-.068,.108,.031)
  jewel(g,j,-.06,.028)}
 })
}
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v))
const mix=(a,b,u)=>a+(b-a)*u
export function makeStage(canvasEl,concert=false,skyCanvas,first=0){
 const sky=skyCanvas&&festivalSky(skyCanvas)
 const stage=canvasEl.getContext('2d',{alpha:false})
 const backdrop=canvas(1),foreground=canvas(1)
 let rotation=0
 const flower=stitch(false),halo=stitch(true),city=skyline()
 let seed=42
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const dust=Array.from({length:430},()=>[rand(),rand(),rand(),rand()])
 const portraits=(concert?[null,'ph4',null]:['ph2','ph4','ph1-Photoroom']).map((f,i)=>{if(!f)return null;let img=new Image();img.fetchPriority=i===first?'high':'low';img.src='/'+f+'.webp';return img})
 const loaded=portraits.map(img=>img?.decode().catch(()=>{}))
 function draw(p){
 let g=stage
 const W=canvasEl.clientWidth,H=canvasEl.clientHeight,mobile=W/H<=1.05||(W<=760&&H>600),dpr=Math.min(1.75,devicePixelRatio,2350/W)
 const cw=Math.round(W*dpr),ch=Math.round(H*dpr)
 if(canvasEl.width!==cw||canvasEl.height!==ch){canvasEl.width=cw;canvasEl.height=ch}
 g.setTransform(dpr,0,0,dpr,0,0)
 const a=smooth(p),b=smooth(p-1),d=smooth(p-2)
 const key=(i,j,k,l)=>i+(j-i)*a+(k-j)*b+(l-k)*d
 const x=W*(mobile?.5:concert?.735:key(.72,.274,.734,.728)),y=H*(mobile?key(.31,.30,.29,.48):key(.54,.531,.52,.54))
 const S=mobile?Math.min(W*1.03,H*.422):Math.min(.548*W,H*.86)
 const swell=sin(Math.PI*(p%1))**2
 const bg=grad(g.createRadialGradient(x,y,0,x,y,Math.max(W,H)*.81),['#a42735','#4c081d','#230612','#11060f','#0d060c'])
 g.fillStyle=bg;g.fillRect(0,0,W,H)
 if(a){g.globalAlpha=a;g.fillStyle=grad(g.createRadialGradient(x,y,0,x,y,Math.max(W,H)*.86),['#178782','#07333d','#061725','#090917']);g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(b){
 g.globalAlpha=b
 g.fillStyle=grad(g.createLinearGradient(0,0,0,H),['#080b29','#33134b','#b3394f','#f5a257','#241230','#08061a'])
 g.fillRect(0,0,W,H)
 const radius=S*(.195+.086*d),my=y-S*.165
 disk(g,x,my,radius*1.8,grad(g.createRadialGradient(x,my,0,x,my,radius*1.8),['#ffc565','#ffd18277','#ffbf4500']))
 disk(g,x,my,radius,grad(g.createLinearGradient(0,my-radius,0,my+radius),['#fff9dc','#ffb954']))
 const span=Math.max(1.32*W,H*1.53),floor=mobile?H*.52:H*.79
 g.drawImage(city,W*.5-span*.5-53*d,floor-span*.589,span,span)
 g.fillStyle='#190f28';g.fillRect(0,floor,W,H-floor)
 g.globalAlpha=b*.53
 for(let j=0;j<H-floor;j+=3)g.drawImage(city,0,1044-j*2400/span,1800,5,W*.5-span*.5-53*d+sin(j*.68+p*45)*j*.08,floor+j,span,3)
 g.globalAlpha=1
 }
 if(!sky||sky.reduced.matches)for(let [u,v,r,h] of dust){
 const X=((u+.08*p*r)%1)*W,Y=((v+2-.29*r*p)%1)*H
 disk(g,X,Y,.32+1.37*r,'rgba(255,200,115,'+(.19+.56*h)+')')
 if(h>.968)jewel(g,X,Y,1+r*3)
 }
 const size=S*(1+.75*swell)
 function spin(img,amount,angle,opacity){
  if(opacity<.001)return
  place(g,x,y,size*amount/1600,angle,()=>{g.globalAlpha=opacity;g.drawImage(img,-800,-800)})
 }
 // Only the opening scene spins at rest. Cache its scenery and portrait
 // separately so the ornament never rotates the band or the foreground.
 const resting=p===0&&sky&&!sky.reduced.matches
 const weight=1-smooth(p)
 if(sky?.reduced.matches)rotation=0
 function ornament(){
  spin(flower,1.04,p*.92+rotation*weight,key(.85,.13,0,.08))
  spin(halo,1.075,-p*.76-rotation*.65*weight,key(.96,.57,.38,.42))
 }
 function revolve(elapsed){
  rotation+=elapsed*tau/72
  stage.setTransform(1,0,0,1,0,0)
  stage.drawImage(backdrop,0,0)
  stage.setTransform(dpr,0,0,dpr,0,0)
  ornament()
  stage.drawImage(foreground,0,0,W,H)
  return rotation
 }
 if(resting){
  for(const layer of [backdrop,foreground]){
   if(layer.width!==cw||layer.height!==ch){layer.width=cw;layer.height=ch}
  }
  backdrop.getContext('2d').drawImage(canvasEl,0,0)
  g=foreground.getContext('2d')
  g.setTransform(dpr,0,0,dpr,0,0)
  g.clearRect(0,0,W,H)
 }else ornament()
 for(let i=0;i<4;i++){
  let depth=1+i*.108+1.26*swell
  arch(g,x,y+S*.042,S*depth*.91,concert?.85/(1+i*2):clamp(.87*a-.65*b+.4*d+swell*.47)*(.8-i*.15))
 }
 // The rosette opens into the crystal canopy during the longest flight.
 if(p>1 && p<2 && swell>.015){
  g.save();g.globalAlpha=swell*swell
  const tilt=1.7*(p-1.5), radius=S*(.26+.36*(p-1))
  for(let j=0;j<4;j++){
   let count=28+j*8, r=radius*(.54+.18*j)
   const point=(k,h)=>{
    const angle=k*tau/count+p*2+j*.062
    const z=r*sin(angle)*sin(tilt)+h*cos(tilt)
    const magnify=1/(1-z/(S*1.48))
    return [x+r*cos(angle)*magnify,y+(r*sin(angle)*cos(tilt)-h*sin(tilt))*magnify,magnify]
   }
   g.beginPath()
   for(let k=0;k<=count;k++)g.lineTo(...point(k,0).slice(0,2))
   g.strokeStyle='#ffcd77';g.lineWidth=1.5;g.stroke()
   for(let k=0;k<count;k++){
    const [x0,y0]=point(k,0),[X,Y,z]=point(k,S*(.084+.067*sin(8*k*tau/count+p*9)))
    g.beginPath();g.moveTo(x0,y0);g.lineTo(X,Y);g.strokeStyle='#ffd9798c';g.lineWidth=.9;g.stroke()
    disk(g,X,Y,2.5*z,'#ffde8e')
    if(k%4===0)jewel(g,X,Y,z*6)
   }
  }
  g.restore()
 }
 const lamps=[]
 // Suspended crystals travel at different depths relative to the arch.
 for(const [u,h,r] of [[.032,.27,6],[.055,.177,4],[.928,.196,5],[.965,.368,8],[.889,.128,3],[.985,.226,4]]){
 let X=u*W,Y=H*(h+.06*sin(4*p+u*6)),z=mobile?.7:1
 lamps.push([X,Y+13*z,r*z])
 g.fillStyle=grad(g.createLinearGradient(0,0,0,Y),['#96543722','#ebb367a0']);g.fillRect(X,0,.9,Y)
 for(let i=0;i<6;i++)disk(g,X,Y-i*12*z,i%3?1.4:2.5,'#fcd790bb')
 place(g,X,Y+10*z,r*z,0,()=>line(g,new Path2D('M0 -1 L.72 0 0 1.8 -.72 0Z'),gold,.16));jewel(g,X,Y+13*z,r*z)
 }
 // Cold sparks follow the moon above the palace roof.
 if((!sky||sky.reduced.matches)&&b>.05&&d<.96){
  g.save();g.globalAlpha=b*(1-d)*.87
  for(let sign of [-1,1]){
    let fx=x+sign*S*.32,fy=y-S*(sign>0?.33:.30)
    for(let i=0;i<74;i++){
     let t=i*2.4,r=S*(.043+.066*dust[i][1])*b
     let X=fx+r*cos(t),Y=fy+r*sin(t)+.07*r
     g.beginPath();g.moveTo(X,Y);g.lineTo(X-r*.14*cos(t),Y-r*.14*sin(t));g.strokeStyle='#ffd7a189';g.lineWidth=1.2;g.stroke()
     disk(g,X,Y,.45+dust[i][2]*.9,'#ffe9bb')
    }
  }
  g.restore()
 }
 // Crop transparent margins by source coordinates, preserving the photographs' aspect ratios.
 const boxes=[[138,465,920,1040],[0,10,1295,1200],[156,425,954,1100]]
 const weights=concert?[0,1,0]:[1-smooth((p-.19)/.38),smooth((p-.44)/.37)*(1-smooth((p-1.18)/.39)),smooth((p-1.50)/.33)*(1-smooth((p-2.12)/.56))]
 const masks=[]
 for(let i=0;i<3;i++){
 const img=portraits[i],opacity=weights[i]
 if(!img?.naturalWidth||!opacity)continue
 const [sx,sy,sw,sh]=boxes[i],w=S*[.91,.94,.87][i]*(1+.13*swell),top=y-S*[.313,.27,.29][i]+(1-opacity)*S*.14
 g.globalAlpha=opacity
 const layer=[img,sx,sy,sw,sh,x-w/2,top,w,w*sh/sw]
 masks.push({layer,opacity})
 g.drawImage(...layer);g.globalAlpha=1
 }

 const bottom=y+S*(mobile?.42:.401)
 g.fillStyle=grad(g.createLinearGradient(0,bottom-S*.305,0,bottom),['#11071300','#11071346','#110713ed','#110713'])
 g.fillRect(0,bottom-S*.305,W,H-bottom+S*.305)
 g.fillStyle=grad(g.createLinearGradient(0,0,0,H*.22),['#100611cc','#10061170','#10061100'])
 g.fillRect(0,0,W,H*.22)
 if(!mobile){
 const left=key(1,0,1,1)
 for(let side of [0,1]){
 g.globalAlpha=(side?1-left:left)*.98
 g.fillStyle=grad(g.createLinearGradient(side?W:0,0,side?W*.47:W*.565,0),['#100610','#190713ed','#1b071682','#18051400'])
 g.fillRect(0,0,W,H)}
 g.globalAlpha=1
 }
 if(d){g.fillStyle='rgba(18,5,17,'+d*.73+')';g.fillRect(0,0,W,H)}
 // Zari threads weave through the foreground and carry the eye between landings.
 const base=mobile?mix(bottom-S*.047,H*.91,d):H*.846
 const thread=(z,q)=>base+H*(mobile?.026:.045)*(sin(8*z+q*1.7+3.1*p)+.46*sin(z*14+q*1.8+p*4)+.48*q)
 g.globalAlpha=1-.69*d;for(let i=0;i<42;i++){
 let q=i/41;g.beginPath()
 for(let j=0;j<=180;j++){
 let z=j/180,Y=thread(z,q)
 g.lineTo(z*W,Y)}
 g.strokeStyle=i%10?'rgba(255,160,75,.19)':'rgba(255,222,149,.72)';g.lineWidth=i%10?.63:1.06;g.stroke()}g.globalAlpha=1
 if(resting){g=stage;revolve(0)}
 sky?.update({x,y,S,W,H,dpr,lamps,dust,p,masks,mobile,d,
  revolve:resting?revolve:null,rotation:rotation*weight,
  opacity:smooth(1-Math.abs(p-2)*3),haloAlpha:key(.96,.57,.38,.42),size})
 return {thread,fade:1-.9*d}
 }
 return {draw,loaded,dispose:()=>sky?.stop()}
}



// Animate only the sky, leaving the palace, textiles and band on the cached stage.
function festivalSky(canvasEl){
 const ctx=canvasEl.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let view,frame=0,start=0,last=0
 function stop(){
  cancelAnimationFrame(frame)
  frame=0
  ctx.clearRect(0,0,canvasEl.width,canvasEl.height)
 }
 function update(next){
  view=next
  if(reduced.matches){if(frame)stop();return}
  const ratio=Math.min(1.5,next.dpr)
  const w=Math.round(next.W*ratio),h=Math.round(next.H*ratio)
  if(canvasEl.width!==w||canvasEl.height!==h){canvasEl.width=w;canvasEl.height=h}
  ctx.setTransform(ratio,0,0,ratio,0,0)
  if(!frame){start=performance.now();frame=requestAnimationFrame(paint)}
 }
 function glow(x,y,r,color){
  const light=ctx.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color+'b0')
  light.addColorStop(.32,color+'46')
  light.addColorStop(1,color+'00')
  disk(ctx,x,y,r,light)
 }
 function paint(now){
  frame=requestAnimationFrame(paint)
  if(now-last<30)return
  const turn=view.revolve?view.revolve(Math.min(.08,(now-last)/1000)):view.rotation
  last=now
  const t=(now-start)/1000
  const {x,y,S,W,H,lamps,opacity,dust,p,masks,mobile,d,haloAlpha,size}=view
  ctx.clearRect(0,0,W,H)
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  // Keep particle phases continuous while the stage moves between chapters.
  const count=mobile?180:dust.length
  for(let i=0;i<count;i++){
   const [u,v,r,h]=dust[i]
   const px=((u+.08*p*r)%1)*W+sin(t*.55+v*34)*(.006*W+6*r)
   const py=((v-.29*r*p-t*(.009+.024*r))%1+1)%1*H
   const shimmer=.5+.5*sin(t*(1.2+1.6*r)+u*67)
   const clear=mobile?1-.7*smooth((py/H-.41)*7):.32+.68*smooth(1-Math.abs(px-x)/(.65*W))
   ctx.globalAlpha=clear*(1-.55*d)*(.22+.75*shimmer)*(.38+.62*h)
   disk(ctx,px,py,.55+1.45*r,'#ffc675')
   if(h>.91)glow(px,py,4+6*r,'#ffa84e')
   if(h>.967)jewel(ctx,px,py,1.3+3*shimmer)
  }
  // Follow the twelve jewels already drawn on the outer gold ring.
  for(let k=1;k<=12;k++){
   const angle=k*tau/12-p*.76-turn*.65, radius=size*1.075*738/1600
   const pulse=(.5+.5*cos(t*2.1-k*1.55))**3
   ctx.globalAlpha=haloAlpha*pulse*(1-d)
   glow(x-radius*sin(angle),y+radius*cos(angle),size*.043,'#ffb645')
  }
  lamps.forEach(([X,Y,r],i)=>{
   const pulse=.5+.32*sin(t*2.8+i*2)+.18*sin(t*5+i)
   ctx.globalAlpha=(1-.45*d)*(.3+.65*pulse)
   glow(X,Y,r*(5+3*pulse),'#ff991e')
   jewel(ctx,X,Y,r*(1+pulse*.65))
  })
  if(opacity>0)for(const [i,delay] of [0,1.47,2.76,4.55].entries()){
   const age=(t+.58-delay+6.4)%6.4
   if(age>2.65)continue
   const side=i%2?1:-1
   const X=x+side*S*(i<2?.32:.235)
   const Y=y-S*(i<2?.313:.377)
   const color=['#ffbf53','#ff8971','#ffd680','#ffb03f'][i]
   const size=S*(i<2?.154:.103)
   const flight=clamp(age/.46)
   if(age<.54){
    const rocketY=Y+S*.32*(1-flight)**1.6
    ctx.globalAlpha=opacity*(1-smooth((age-.44)/.1))
    ctx.fillStyle=grad(ctx.createLinearGradient(X,rocketY,X,rocketY+S*.12),['#fff8cf',color+'00'])
    ctx.fillRect(X-1,rocketY,2,S*.12)
    jewel(ctx,X,rocketY,4)
   }
   const a=age-.46
   if(a<=0)continue
   ctx.globalAlpha=opacity*(1-smooth(a/.82))
   glow(X,Y,size*.95,color)
   jewel(ctx,X,Y,12*(1-clamp(a/.46)))
   // Radial drag slows the sparks as gravity curls the trailing embers down.
   const radius=u=>size*(1-Math.exp(-3.1*u))
   const fall=u=>size*.29*u*u
   for(let k=0;k<84;k++){
    const angle=k*2.39996+i
    const speed=.45+.54*(.5+.5*sin(k*73.6))
    const life=1.1+.94*speed+.15*cos(k)
    if(a>=life)continue
    const dx=cos(angle)*speed,dy=sin(angle)*speed
    const px=X+dx*radius(a),py=Y+dy*radius(a)+fall(a)
    const tail=Math.max(0,a-.13)
    ctx.globalAlpha=opacity*(1-smooth((a-.44)/(life-.44)))*(.78+.22*sin(19*a+k))
    ctx.beginPath()
    ctx.moveTo(X+dx*radius(tail),Y+dy*radius(tail)+fall(tail))
    ctx.lineTo(px,py)
    ctx.lineWidth=k%3?1:1.6
    ctx.strokeStyle=color+'ab'
    ctx.stroke()
    disk(ctx,px,py,k%3?1:1.45,'#ffefbf')
    if(k%11===0)jewel(ctx,px,py,1.8+sin(a*14+k))
   }
  }
  ctx.restore()
  if(masks.length){
   ctx.save()
   ctx.globalCompositeOperation='destination-out'
   for(const mask of masks){ctx.globalAlpha=mask.opacity;ctx.drawImage(...mask.layer)}
   ctx.restore()
  }
 }
 return {update,stop,reduced}
}
