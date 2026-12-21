import {enumerate} from './graph.mjs'
const layouts={
  S:[[64,188],[320,54],[219,253],[414,168],[414,329],[584,188]],
  P:[[62,190],[246,79],[227,304],[440,88],[585,235]],
  K:[[59,182],[200,64],[240,308],[435,308],[584,155]]
}

export function arrowPath(path) {
  return [...path].join(' → ')
}
export function scene(g,selected='',changed='',interactive=false){
  const mini=g.nodes.length===3, order=mini?'SAT':{S:'SABCDT',P:'PRQMZ',K:'KLNVX'}[g.source]
  const coords=mini?[[91,270],[324,68],[557,270]]:layouts[g.source]
  const xy=Object.fromEntries([...order].map((u,i)=>[u,coords[i]]))
  const edges=g.edges.map(([u,v,w])=>{
    const [x,y]=xy[u],[a,b]=xy[v],len=Math.hypot(a-x,b-y)
    const dx=(a-x)/len,dy=(b-y)/len
    const tag=u+v===changed?'edit':selected.includes(u+v)?'hot':''
    const X=a-36*dx,Y=b-36*dy
    return `<g class="edge ${tag}">
      <path d="M${x+32*dx} ${y+32*dy} L${X} ${Y}" />
      <polygon points="${X+5*dx},${Y+5*dy} ${X-7*dx-5*dy},${Y-7*dy+5*dx} ${X-7*dx+5*dy},${Y-7*dy-5*dx}" />
      <g transform="translate(${(x+a)/2},${(y+b)/2})">
        <rect x="-20" y="-16" rx="8" width="40" height="32"/>
        <text y="7">${w}</text>
      </g></g>`
  }).join('')
  const nodes=g.nodes.map(u=>{
    const end=u===g.target||u===g.source
    const active=selected.includes(u)
    const valid=interactive && g.edges.some(([s,v])=>s===selected.at(-1)&&v===u)
    return `<g transform="translate(${xy[u]})" class="vertex ${active?'on':''} ${valid?'next':''}" data-v="${u}">
    ${end?'<circle r="32" class="halo"/>':''}<circle class="floor" cy="4" r="26"/><circle r="26"/>
    <text y="8">${u}</text>
    ${end?`<text y="57" class="endpoint">${u===g.source?'START':'FINISH'}</text>`:''}</g>`
  }).join('')
  const alt=g.edges.map(([u,v,w])=>u+' to '+v+' costs '+w).join('. ')
  return `<svg class="network" role="img" aria-label="Directed routes. ${alt}" viewBox="0 0 648 388">${edges}${nodes}</svg>`
}

export function options(g,picked){
  return enumerate(g).sort((a,b)=>a.path.localeCompare(b.path)).map(({path},i)=>
    `<button type="button" class="option ${picked===path?'selected':''}" aria-pressed="${picked===path}" data-route="${path}">
      <span class="index">${i+1}</span> ${arrowPath(path)} <span class="radio"></span></button>`).join('')
}
