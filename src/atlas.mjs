import {instrument} from './instrument.mjs'
// Project the terrain and its two illustrative paths into the same coordinate
// system. This example is separate from the scored networks.
const svgIcon = {
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon:'M20.8 14.6A9.2 9.2 0 0 1 9.4 3.2 9.2 9.2 0 1 0 20.8 14.6Z',
  settings:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  collapse:'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5',
  back:'M4 10h10a6 6 0 0 1 0 12H9M9 5l-5 5 5 5',
  check:'m5 12 5 5 9-10',
  saved:'M20 8v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l5 5ZM8 3v6h7V3m-7 18v-7h8v7',
  book:'M12 6C10 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-8-1-10 1v14',
  replay:'M3 4v6h6M3.5 10a9 9 0 1 1 1 7',
  close:'M5 5l14 14M5 19 19 5'
}
export function icon(name,size=19){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${svgIcon[name]}"/></svg>`
}
let relief=''
function terrain(){
  if(relief)return relief
  const height=(u,v)=>{
    const bump=(a,b,w,d)=>Math.exp(-(((u-a)/w)**2+((v-b)/d)**2))
    const fade=Math.min(1,Math.max(0,(Math.min(v,40-v)-Math.abs(u))/4))
    return fade*(129*bump(-3.2,11.5,5.2,5.1)+73*bump(-9,15,4.3,4.1)+
      88*bump(7.8,15,4.1,5.1)+47*bump(1,19.8,4,5)+47*bump(-5.3,27,4,4.7)+
      68*bump(4.2,28,4.1,5.2)+3*Math.sin(u*.9+v*.32)*Math.sin(v*.9)+4)
  }
  const dot=(u,v,offset=0)=>[+(355+15.6*u).toFixed(1),+(77+8.3*v-height(u,v)+offset).toFixed(1)]
  const grid=(i,j)=>dot((i-j)/3,(i+j)/3)
  let mesh=''
  // Each strip occludes the previous one on the far side of a hill.
  for(let i=0;i<60;i++){
    const top=[],bottom=[],lines=[]
    for(let j=0;j<=60;j++){
      top.push(grid(i,j));bottom.push(grid(i+1,j))
      lines.push('M'+top[j]+'L'+bottom[j])
    }
    mesh+=`<path fill="var(--map)" stroke="none" d="M${top.join('L')}L${bottom.reverse().join('L')}Z"/>
    <path class="mesh" style="--strip:${i}" d="M${top.join('L')}${lines.join('')}"/>`
  }
  const paths=[
    [[-15,20],[-9,18],[-3,20],[4,17],[9,20],[15,20]],
    [[-15,20],[-10,24],[-3,23],[1,27],[8,25],[15,20]]
  ]
  const line=points=>{
    const sample=[]
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i]
      for(let n=0;n<20;n++) sample.push(dot(a+(c-a)*n/20,b+(d-b)*n/20,-7))
    }
    return 'M'+sample.join('L')+'L'+dot(...points.at(-1),-7)
  }
  const trail=(points,i)=>{
    const d=line(points)
    return `<g class="trail t${i}"><path d="${d}" class="halo-line"/><path class="route-line" pathLength="1" d="${d}"/>${points.slice(1,-1).map(([u,v])=>{
      const [x,y]=dot(u,v,-7)
      return `<circle cx="${x}" cy="${y}" r="6.5"/>`
    }).join('')}</g>`
  }
  const marker=(u,name)=>{
    const [x,y]=dot(u,20,-7)
    return `<g transform="translate(${x} ${y})" class="marker">
    <ellipse cy="5" rx="19" ry="10" fill="var(--map)" stroke="currentColor"/>
    <ellipse cy="4" rx="12" ry="6" fill="currentColor"/>
    <path d="M0 3V-42" stroke="currentColor" stroke-width="2"/>
    <circle cy="-51" r="18" fill="currentColor"/><text text-anchor="middle" y="-44">${name}</text></g>`
  }
  relief=`<svg class="terrain" viewBox="0 0 710 476" role="img" aria-label="Two paths between S and T on a wireframe mountain. Use the switches below to trace either path.">
  <defs>
    <pattern id="hatch" patternUnits="userSpaceOnUse" width="4" height="4"><path d="M0 0v4" stroke="currentColor" stroke-width="1.3"/></pattern>
    <pattern id="dots" patternUnits="userSpaceOnUse" width="16" height="8"><path d="M0 0h1M8 4h1" stroke="currentColor" stroke-width="1.4"/></pattern>
  </defs>
  <g class="survey"><path d="M16 243h678M355 14v439M27 234 355 60 683 234M27 289l328 174 328-174" stroke-dasharray="4 5"/>
  <path d="M39 188h8m-4-4v8m620-4h8m-4-4v8M351 458h8m-4-4v8M351 41h8m-4-4v8"/></g>
  <g stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
    <path fill="var(--map)" d="M43 243 355 77 667 243v29L355 438 43 272Z"/>
    <path fill="url(#hatch)" d="M43 243 355 409v29L43 272Z"/>
    <path fill="url(#dots)" d="M355 409 667 243v29L355 438Z"/>
    <path stroke-width="5" fill="none" d="M43 267 355 433 667 267"/>
  </g>
  <g fill="none" stroke="currentColor" stroke-width=".85" stroke-linejoin="round">${mesh}
    <path d="M43 243 355 409 667 243" stroke-width="1.6"/>
  </g>
  ${paths.map(trail).join('')}${marker(-15,'S')}${marker(15,'T')}
  </svg>`
  return relief
}

const sketches=[
  '<path d="m6 38 22-28 30 15-20 24L6 38M6 38l52-13" stroke-dasharray="3 3"/><path d="m6 38 22-28 30 15"/><circle cx="6" cy="38" r="4"/><circle cx="28" cy="10" r="4"/><circle cx="58" cy="25" r="4"/><circle cx="38" cy="49" r="4"/>',
  '<path d="m5 36 28 14 27-14M5 29l28 14 27-14M5 22l28 14 27-14L32 8Z"/><path d="M13 21h38M32 13v17" stroke-dasharray="3 3"/><circle cx="32" cy="21" r="4"/>',
  '<path d="M10 30a21 21 0 1 0 4-13m-1-9 1 10 10-1"/><path d="M31 16v13l10 6"/><circle cx="31" cy="29" r="2.5"/><path d="M4 23h10M1 29h7M6 35h7"/>'
]
export function welcome(resume,ready,art='atlas'){
  const info=[
    ['Trace a route','Choose a path, total its costs and explain your decision.'],
    ['Test your rule','Change one edge to make a virtual pupil’s shortcut fail.'],
    ['Check tomorrow','Try a fresh network after 24 hours, without hints.']
  ]
  return `<section class="cover">
    <div class="intro">
      <div class="eyebrow"><span class="chip">01</span> Algorithms <i>/</i> Shortest paths</div>
      <h1>How did you<br>get there<span>?</span></h1>
      <p>Two students can reach the same wrong answer for different reasons. Traceback changes one edge to find out where their thinking diverged.</p>
      <div class="launch"><button class="primary" data-view="practice">${ready?'Open review':resume?'Resume session':'Start practice'}${icon('arrow',21)}</button>
      <button class="demo-link" data-guide>${icon('book',18)} How it works</button></div>
    </div>
    ${art==='instrument'?`<figure class="model device">
      <div class="blueprint">${instrument()}</div>
      <figcaption><span>Fig. 01 &nbsp; / &nbsp; Route tracer</span>
      <button class="replay" data-replay>${icon('replay',15)} Replay</button></figcaption>
    </figure>`:`<figure class="model" data-path="0">${terrain()}
      <figcaption><span>Fig. 01 &nbsp; / &nbsp; Two routes</span><div class="path-toggle" role="group" aria-label="Illustration route"><button data-trail="0" aria-pressed="true">Route A</button><button data-trail="1" aria-pressed="false">Route B</button></div></figcaption>
    </figure>`}
  </section>
  <div class="overview">${info.map(([h,p],i)=>`<section><svg viewBox="0 0 64 58" aria-hidden="true">${sketches[i]}</svg><div><h3>${h}</h3><p>${p}</p></div></section>`).join('')}</div>`
}
