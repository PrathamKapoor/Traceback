// A graph has one-letter vertex ids and positive integer edge costs.
// Stable tie breaking makes simulated procedures reproducible.
export function graph(edges, source='S', target='T') {
  const nodes = [...new Set(edges.flatMap(([u,v])=>[u,v]))].sort()
  if (!nodes.includes(source) || !nodes.includes(target) || source===target ||
      nodes.some(v=>!/^[A-Z]$/.test(v)) ||
      edges.some(([u,v,w])=>u===v || !Number.isSafeInteger(w) || w<=0 || w>9999) ||
      new Set(edges.map(([u,v])=>u+v)).size!==edges.length)
    throw new Error('Expected distinct directed edges, positive costs and valid endpoints')
  return {edges,nodes,source,target}
}

export function solve(g, rule='optimal') {
  if (!['optimal','early','hops'].includes(rule)) throw new Error('Unknown procedure')
  const {source,target,edges}=g
  const queue=[{path:source,cost:0}]
  const score=route=>rule==='hops'?route.path.length-1:route.cost
  const best=new Map([[source,0]])
  const settled=new Set(), trace=[]
  while(queue.length) {
    queue.sort((a,b)=>score(a)-score(b) || a.path.localeCompare(b.path))
    const current=queue.shift(), u=current.path.at(-1)
    if(settled.has(u)) continue
    settled.add(u)
    trace.push({...current,kind:'settle',node:u})
    if(u===target) return {...current,trace}
    for(const [from,v,w] of edges) {
      if(from!==u || settled.has(v)) continue
      const next={cost:current.cost+w,path:current.path+v}
      if(score(next)>=(best.get(v)??Infinity)) continue
      best.set(v,score(next))
      queue.push(next)
      trace.push({...next,kind:'relax',node:v})
      if(v===target && rule==='early') return {...next,trace}
    }
  }
  return {path:'',cost:Infinity,trace}
}

// Independent simple-path oracle, suitable for these small teaching graphs.
export function enumerate(g,path=g.source,cost=0) {
  if(path.at(-1)===g.target) return [{path,cost}]
  return g.edges.flatMap(([u,v,w])=>u===path.at(-1) && !path.includes(v)
    ?enumerate(g,path+v,cost+w):[]).sort((a,b)=>a.cost-b.cost || a.path.localeCompare(b.path))
}

export function edit(g,id,weight) {
  if(!g.edges.some(([u,v])=>u+v===id)) throw new Error('Unknown edge')
  return graph(g.edges.map(([u,v,w])=>[u,v,u+v===id?weight:w]),g.source,g.target)
}

export const startGraph=graph([
  ['S','A',6],['A','T',3],['S','B',2],['B','C',7],['C','T',5],['B','D',5],['D','T',1]
])
export const labGraph=graph([['S','T',3],['S','A',2],['A','T',2]])
// Distinct routing problems. These paths and weights are authored for Traceback.
export const networks=[
  graph([['P','R',6],['R','Z',7],['P','Q',2],['Q','M',5],['M','Z',5],['Q','Z',14],['R','M',4]],'P','Z'),
  graph([['K','N',4],['N','X',6],['K','L',2],['L','X',11],['L','N',1],['N','V',2],['V','X',2]],'K','X')
]

export function routing(index,round=0) {
  const g=networks[index]
  if(!round) return g
  // Repeated practice uses new weights. Exclude it from any first-exposure pilot.
  for(let salt=1;salt<=30;salt++){
    const edges=g.edges.map(([u,v,w],i)=>[u,v,1+(w+round*(i+2)+salt*(i+1)**2)%12])
    const candidate=graph(edges,g.source,g.target), paths=enumerate(candidate)
    if(paths[0].cost<paths[1].cost && paths[0].path.length>=4) return candidate
  }
  return graph(g.edges.map(([u,v,w])=>[u,v,2*w]),g.source,g.target)
}
