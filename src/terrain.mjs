// u and v are diagonals of the square patch. The camera and every route
// sample use the same height field, including while a crest is moving.
const reliefSize = 54
const landmarks = [
  [-.18,-.35,.25,.26,149], [.37,-.21,.23,.27,113],
  [-.48,-.14,.19,.23,70], [.02,.04,.20,.28,58],
  [-.25,.34,.23,.16,55], [.22,.39,.18,.22,79]
]
const trails = [
  [[-.77,0],[-.30,-.043],[.24,-.105],[.77,0]],
  [[-.77,0],[-.37,.235],[.12,.30],[.77,0]]
]

export function routeComparison(weight) {
  const a=2+weight+2, b=3+2+3
  return {a,b,verdict:a===b?'The routes tie.':`Route ${a<b?'A':'B'} costs ${Math.abs(a-b)} less.`}
}

function sampleRelief(u,v) {
  const fade=Math.min(1,Math.max(0,(1-Math.abs(u)-Math.abs(v))/.22))
  const hills=landmarks.map(([x,y,w,h,z])=>z*fade*Math.exp(-(((u-x)/w)**2+((v-y)/h)**2)))
  return {u,v,hills,fade,x:0,y:0}
}
function lens(seconds,dx=0,dy=0) {
  const turn=.175*Math.sin(seconds*.63)+dx*.115
  return {time:seconds,cos:Math.cos(turn),sin:Math.sin(turn),pitch:158+12*Math.sin(.93*seconds)+dy*19,
    lift:landmarks.map((_,i)=>1+.17*Math.sin(seconds*1.42+i*1.9))}
}
function project(point,camera) {
  const {u,v,hills,fade}=point,{time,cos,sin,pitch,lift}=camera
  const ripple=7*Math.sin(u*8+v*9-time*2)+4*Math.cos(u*13-v*7+time*1.52)
  let z=(14+ripple)*fade
  for(let k=0;k<hills.length;k++)z+=hills[k]*lift[k]
  point.x=390+351*(u*cos-v*sin)
  point.y=289+pitch*(v*cos+u*sin)-z
  return point
}
export function projectAt(u,v,seconds) {
  const {x,y}=project(sampleRelief(u,v),lens(seconds))
  return [x,y]
}
function sampleRoute(points) {
  const path=[]
  for(let i=0;i<3;i++){
    const [x,y]=points[i],[a,b]=points[i+1]
    for(let j=0;j<32;j++)path.push(sampleRelief(x+(a-x)*j/32,y+(b-y)*j/32))
  }
  path.push(sampleRelief(...points.at(-1)))
  return path
}
function reliefRenderer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false})
  const size=reliefSize
  const grid=Array.from({length:size+1},(_,i)=>Array.from({length:size+1},(_,j)=>
    sampleRelief((i-j)/size,(i+j)/size-1)))
  const routes=trails.map(sampleRoute)
  const stroke=(col,width=1,alpha=1)=>{
    ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.stroke();ctx.globalAlpha=1
  }
  const line=(points,col,width,alpha)=>{
    ctx.beginPath()
    for(const p of points)ctx.lineTo(p.x,p.y)
    stroke(col,width,alpha)
  }
  const circle=(p,r,fill,border,width=1)=>{
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(border)stroke(border,width)
  }
  const tween=(a,b,f)=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f})
  function elevation(a,b,col,paper,side) {
    const down=p=>({x:p.x,y:p.y+22})
    ctx.beginPath()
    for(const p of [a,b,down(b),down(a)])ctx.lineTo(p.x,p.y)
    ctx.closePath();ctx.fillStyle=paper;ctx.fill();stroke(col,1,.85)
    ctx.beginPath()
    for(let i=0;i<103;i++){
      const p=tween(a,b,i/103)
      ctx.moveTo(p.x,p.y+2);ctx.lineTo(p.x,p.y+(i%5===0?18:side?8:14))
    }
    stroke(col,.95,.65)
    line([down(a),down(b)],col,3)
  }
  function endpoint(p,letter,col,on,paper,scale) {
    const tag={x:p.x,y:p.y-55*scale}
    circle(p,10*scale,paper,col,2)
    circle(p,4*scale,col)
    line([p,tag],col,2)
    circle(tag,17*scale,col,paper,2)
    ctx.fillStyle=on;ctx.font=`650 ${18*scale}px Inter, sans-serif`
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(letter,tag.x,tag.y+.7)
  }
  return function paint(t,travel,chosen,pointer,colours) {
    const {paper,col,ink,on}=colours
    const camera=lens(t,pointer.x,pointer.y)
    const scale=canvas.clientWidth<490?1.32:1
    ctx.setTransform(canvas.width/780,0,0,canvas.height/520,0,0)
    ctx.fillStyle=paper;ctx.fillRect(0,0,780,520)
    ctx.lineJoin='round';ctx.lineCap='round'
    for(const row of grid) for(const p of row)project(p,camera)
    const left=grid[0][size], front=grid[size][size],right=grid[size][0]
    elevation(left,front,col,paper,false);elevation(front,right,col,paper,true)
    // A painter's pass in grid order conceals the back slopes as the camera turns.
    for(let i=0;i<size;i++){
      const a=grid[i],b=grid[i+1]
      ctx.beginPath()
      for(const p of a)ctx.lineTo(p.x,p.y)
      for(let j=size;j>=0;j--)ctx.lineTo(b[j].x,b[j].y)
      ctx.closePath();ctx.fillStyle=paper;ctx.fill()
      ctx.beginPath()
      for(const p of a)ctx.lineTo(p.x,p.y)
      for(let j=0;j<=size;j++){
        ctx.moveTo(a[j].x,a[j].y);ctx.lineTo(b[j].x,b[j].y)
      }
      stroke(col,scale*(i%6===0?1.15:.88),.85)
    }
    line([left,front,right],col,1.9)
    for(const k of [1-chosen,chosen]){
      const path=routes[k],active=k===chosen,color=active?col:ink
      for(const p of path){project(p,camera);p.y-=7}
      line(path,paper,active?14:10)
      if(!active)ctx.setLineDash([7,8])
      line(path,color,(active?5:2.4)*scale)
      ctx.setLineDash([])
      for(const i of [32,64])circle(path[i],(active?7:5)*scale,paper,color,active?3:2)
    }
    const path=routes[chosen],f=(travel%1)*(path.length-1),i=Math.floor(f)
    const dot=tween(path[i],path[i+1],f-i)
    const start=Math.max(0,i-13)
    for(let n=start;n<i;n++)line([path[n],path[n+1]],ink,3.5*scale,(n-start)/14)
    line([path[i],dot],ink,3.5*scale)
    circle(dot,10*scale,paper,col,2);circle(dot,6.5*scale,ink)
    endpoint(path[0],'S',col,on,paper,scale);endpoint(path.at(-1),'T',col,on,paper,scale)
  }
}

// The controller owns one frame callback. Views call destroy before replacing
// the canvas. Paused, hidden and offscreen models do not keep rendering.
export function animateRelief(model) {
  const canvas=model.querySelector('canvas'), toggle=model.querySelector('[data-motion]')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const paint=reliefRenderer(canvas)
  let paused=reduce.matches, visible=true, raf=0, last=null, seconds=0, travel=.08, colours
  let target={x:0,y:0}, pointer={x:0,y:0}
  const onScreen=()=>visible&&!document.hidden
  function draw() {paint(seconds,travel,Number(model.dataset.path),pointer,colours)}
  function resize(){
    const ratio=Math.min(devicePixelRatio||1,2)
    const w=Math.max(1,Math.round(canvas.getBoundingClientRect().width*ratio))
    if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*2/3)}
    const style=getComputedStyle(model),get=key=>style.getPropertyValue('--'+key).trim()
    colours={paper:get('paper'),col:get('route'),ink:get('ink'),on:get('on')}
    draw()
  }
  function frame(now) {
    if(last===null)last=now
    if(now-last>=1000/36){
      const dt=Math.min((now-last)/1000,.1)
      last=now;seconds+=dt;travel+=dt/4.2
      const ease=1-Math.exp(-6*dt)
      pointer.x+=ease*(target.x-pointer.x);pointer.y+=ease*(target.y-pointer.y)
      draw()
    }
    raf=requestAnimationFrame(frame)
  }
  function schedule(){
    cancelAnimationFrame(raf);last=null
    toggle.setAttribute('aria-label',paused?'Play terrain animation':'Pause terrain animation')
    toggle.title=toggle.getAttribute('aria-label')
    model.classList.toggle('still',paused)
    if(!paused&&onScreen())raf=requestAnimationFrame(frame)
  }
  const change=()=>{paused=reduce.matches;schedule()}
  const motion=()=>{paused=!paused;schedule()}
  const move=e=>{
    if(paused||e.pointerType==='touch')return
    const rect=canvas.getBoundingClientRect()
    target.x=2*(e.clientX-rect.left)/rect.width-1
    target.y=2*(e.clientY-rect.top)/rect.height-1
  }
  const leave=()=>{target.x=target.y=0}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()})
  const size=new ResizeObserver(resize)
  const paletteObserver=new MutationObserver(resize)
  observer.observe(canvas);size.observe(canvas)
  paletteObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  document.addEventListener('visibilitychange',schedule)
  reduce.addEventListener('change',change)
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerleave',leave)
  toggle.addEventListener('click',motion)
  resize();schedule()
  return {
    trace(){travel=.01;draw()},
    destroy(){
      cancelAnimationFrame(raf);observer.disconnect();size.disconnect();paletteObserver.disconnect()
      document.removeEventListener('visibilitychange',schedule);reduce.removeEventListener('change',change)
      canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',leave)
      toggle.removeEventListener('click',motion)
    }
  }
}
