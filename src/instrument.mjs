// Orthographic projection of a cut-corner instrument, built entirely from
// SVG primitives. Coordinates inside a plane are PCB-local millimetres.
const repeatShape=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const surface=(z,art)=>`<g transform="matrix(.92 .49 -.92 .49 370 ${z})">${art}</g>`
const platePath='M-100-113H100L113-100V-47L108-42V-28L113-23V100L100 113H48L44 109H24L20 113H-100L-113 100V-100Z'
const points=[[-95,-95],[-95,95],[95,95],[95,-95]]
const rings=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="7"/><circle r="4" class="shade"/><path d="M-3 1l6-2"/></g>`
const reg=points.map(([x,y])=>rings(x,y)).join('')
function housing(z,thickness){
  return surface(z+thickness,`<path d="${platePath}" class="solid"/>`)+
    surface(z+thickness-3,`<path d="${platePath}" class="shade"/>`)+
    repeatShape(thickness-4,i=>surface(z+i+1,`<path d="${platePath}" class="paper" stroke-width=".6"/>`))+
    surface(z,`<path d="${platePath}" class="paper"/><path transform="scale(.97)" d="${platePath}" fill="none"/>${reg}`)
}
function basePlate(){
  const traces=repeatShape(4,i=>`<g transform="rotate(${i*90})">
    ${repeatShape(9,n=>`<path d="M${(n-4)*6} -31v-${12+Math.abs(4-n)*5}l${(n-4)*13} -15V-${n%2?92:82}"/>
      <circle r="2.3" cx="${(n-4)*19}" cy="-${n%2?92:82}"/>`)}
    <path d="M-77-81v-7h46l5-5h24M56-60h18v7l8 8v15" />
    ${repeatShape(16,n=>`<rect x="${-40+n*5}" y="-104" width="2" height="7" class="solid"/>`)}
    <rect x="58" y="-78" width="17" height="11" rx="2" class="shade"/>
    <path d="M60-78v-4m4 4v-4m4 4v-4m4 4v-4M60-67v4m4-4v4m4-4v4m4-4v4"/>
    </g>`)
  return housing(400,17)+surface(400,`<g fill="none" stroke-width="1">${traces}</g>
      <rect x="-39" y="-39" width="78" height="78" rx="6" class="shade"/>
      <rect x="-32" y="-32" width="64" height="64" rx="4" class="solid"/>
      <text class="inverse" x="0" y="6">TB–01</text>`)+
    repeatShape(4,i=>`<path fill="none" d="M${217+i*13} ${434+i*6.93}v4l8 4v-4Z"/>`)+
    repeatShape(15,i=>`<path stroke-width="2.2" d="M${454+i*5} ${471-i*2.66}v6"/>`)
}
const graphNodes=[[-66,62],[0,58],[-48,-4],[-6,-50],[41,4],[68,-62]]
const topPlate=()=>housing(127,10)+surface(127,`<rect x="-82" y="-82" width="164" height="164" rx="8" fill="url(#print-grid)"/>
  <rect x="-85" y="-85" width="170" height="170" rx="10" fill="none"/>
  <path fill="none" stroke-width="2" d="M-66 62-48-4-6-50 68-62M-48-4 41 4M0 58-48-4M-6-50 41 4"/>
  <path d="M-66 62 0 58 41 4 68-62" fill="none" stroke="var(--signal)" stroke-width="5" stroke-linecap="round" pathLength="1" class="lit-trace"/>
  ${graphNodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===0||i===5?11:7}" stroke-width="2" class="${i===0||i===5?'solid':'paper'}"/>`).join('')}
  <text x="-66" y="67" class="inverse">S</text><text x="68" y="-57" class="inverse">T</text>
  <text x="-40" y="100" class="imprint">TRACEBACK</text>
  ${repeatShape(20,i=>`<path d="M${-55+5*i}-103v${i%5?5:9}"/>`)}
  ${repeatShape(22,i=>`<path stroke-width="${i%3?1:2.4}" d="M97 ${-7+i*3}h9"/>`)}
  <path d="M-101-58v116" stroke-dasharray="1 3" stroke-width="5"/>`)
function dial(){
  const radial=repeatShape(104,i=>`<path transform="rotate(${i*360/104})" d="M0-99v${i%13===0?14:i%2?5:8}" stroke-width="${i%13===0?2:1}"/>`)
  return surface(274,`<circle r="103" class="solid"/>`)+surface(269,`<circle r="103" class="paper"/><circle r="101" class="shade"/>${radial}
    <circle r="81" class="paper"/><circle r="75" fill="url(#dial-waves)"/><circle r="46" class="solid"/>
    <circle r="23" class="paper"/><circle r="12" class="shade"/>
    <path class="needle" d="M-5-79 0-99 5-79Z" fill="var(--signal)"/>
    ${repeatShape(4,i=>`<g transform="rotate(${i*90})"><path d="M0-47V-71"/><circle r="4" cy="-62" class="paper"/></g>`)}
  `)
}
function layers(){
  const rails=points.slice(1).map(([x,y])=>{
    const left=370+(x-y)*.92,top=133+(x+y)*.49
    return `<path d="M${left} ${top}v260" stroke-dasharray="5 5" stroke-width="1" stroke-opacity=".7"/>`
  }).join('')
  const tag=(x,y,text,dir,len)=>`<g transform="translate(${x} ${y})"><path d="M${dir*12} 0H${dir*len}" stroke-width="1"/>
    <path d="M${dir*len} 0l${-dir*5} -2v4Z" fill="currentColor"/>
    <text x="0" y="4" text-anchor="${dir===1?'end':'start'}">${text}</text></g>`
  return `<g class="under">${basePlate()}</g>
    <g class="guides" fill="none">${rails}</g>
    <g class="shim">${surface(334,`<path d="M-65-65H65V65H-65Z" class="paper"/><path d="M-61-61H61V61H-61Z" fill="url(#print-grid)"/>
    <path d="M-45 45 40-40M-44-44 44 44" stroke-dasharray="2 4"/><circle r="32" class="paper"/><circle r="27" class="shade"/><circle r="18" class="paper"/>`)}</g>
    <g class="disk">${dial()}</g>
    <g class="coupler"><g transform="translate(114 -29)">${surface(229,`<path d="M-28-25h56v50h-56Z" class="solid"/>`)+surface(223,`<rect x="-28" y="-25" width="56" height="50" rx="2" class="paper"/><path d="M-20 0h40" stroke-width="3" stroke="var(--signal)"/><circle r="5" cx="-18" class="solid"/><circle r="5" cx="18" class="solid"/>`)}</g></g>
    <g class="lid"><g transform="translate(0 -12)">${topPlate()}</g></g>
    <g class="captions">${tag(133,114,'YOUR ROUTE',1,83)}${tag(600,196,'EDGE COST',-1,64)}
    ${tag(148,276,'SOLVER',1,82)}${tag(609,402,'EVIDENCE',-1,74)}
    ${tag(170,463,'REVIEW',1,95)}</g>`
}

export function instrument(){
  return `<svg class="instrument" viewBox="0 0 740 550" role="img" aria-label="Exploded view of a route tracer. A route plate lifts to reveal a replaceable edge, a solver dial and an evidence board.">
    <defs><pattern id="print-grid" width="9" height="9" patternUnits="userSpaceOnUse">
      <rect width="9" height="9" fill="var(--map)"/><path d="M0 9V0H9" fill="none" stroke="currentColor" stroke-opacity=".32" stroke-width=".8"/></pattern>
    <pattern id="dial-waves" width="5" height="5" patternUnits="userSpaceOnUse">
      <rect width="5" height="5" fill="var(--map)"/><path d="M0 0v5" stroke="currentColor" stroke-width="3"/></pattern></defs>
    <g stroke="currentColor" stroke-linejoin="round" stroke-width="1.25" fill="none">${layers()}</g>
  </svg>`
}
