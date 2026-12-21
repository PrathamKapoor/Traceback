import {edit,solve,enumerate} from './graph.mjs'

export const rules=['hops','early','optimal','other']
export const labels={hops:'Fewest edges',early:'First discovery',optimal:'Lowest total cost',other:'Open question'}
export const prior=[.25,.25,.25,.25]
const normalise=values=>values.map(x=>x/values.reduce((a,b)=>a+b,0))
const entropy=p=>-p.reduce((s,x)=>s+(x?x*Math.log2(x):0),0)

// A categorical noise channel over every feasible path plus one off-model bucket.
// This is an explicit working assumption, not a fit to learner data.
export function channel(g) {
  const outcomes=enumerate(g).map(r=>r.path).concat('?')
  const matrix=rules.map(rule=>{
    if(rule==='other') return outcomes.map(()=>1/outcomes.length)
    const expected=solve(g,rule).path
    return outcomes.map(p=>p===expected?.88:.12/(outcomes.length-1))
  })
  return {outcomes,matrix}
}
export function observe(g,belief,answer){
  if(answer.guess) return [...belief]
  const {outcomes,matrix}=channel(g)
  const route=enumerate(g).find(e=>e.path===answer.path && e.cost===answer.cost)
  const j=outcomes.indexOf(route?.path??'?')
  return normalise(belief.map((p,i)=>p*matrix[i][j]))
}
export function gain(g,belief) {
  const {outcomes,matrix}=channel(g)
  return entropy(belief)-outcomes.reduce((sum,path,j)=>{
    const joint=belief.map((p,i)=>p*matrix[i][j])
    return sum+joint.reduce((a,b)=>a+b,0)*entropy(normalise(joint))
  },0)
}
export function planProbe(original,answer){
  const belief=observe(original,prior,answer)
  const baseline=solve(original)
  let best=null, checked=0, eligible=0
  for(const [u,v,old] of original.edges) for(let w=1;w<=12;w++){
    if(w===old) continue
    checked++
    const g=edit(original,u+v,w), paths=enumerate(g)
    if(paths.length<2 || paths[1].cost===paths[0].cost ||
        paths[0].cost!==baseline.cost || paths[0].path!==baseline.path) continue
    const moves=solve(g).trace.filter(m=>m.kind==='settle')
    if(new Set(moves.map(m=>m.cost)).size!==moves.length) continue
    const choices=rules.slice(0,3).map(r=>solve(g,r))
    if(new Set(choices.map(c=>c.cost)).size!==3) continue
    eligible++
    const score=gain(g,belief)
    if(!best || score>best.score+1e-9 ||
       (Math.abs(score-best.score)<=1e-9 && Math.abs(w-old)<best.delta))
      best={g,id:u+v,old,w,score,delta:Math.abs(w-old),belief}
  }
  return best?{...best,checked,eligible}:null
}

export function assess(original,first,probe,second,reason) {
  const belief=observe(probe.g,probe.belief,second)
  const open=why=>({rule:'other',why,belief})
  if(first.guess || second.guess || reason==='other') return open('You flagged uncertainty. There is no need to guess which method you used.')
  const matches=rules.slice(0,3).filter(r=>[[original,first],[probe.g,second]].every(([g,a])=>{
    const model=solve(g,r)
    return model.path===a.path && model.cost===a.cost
  }))
  if(matches.length!==1 || matches[0]!==reason || belief[rules.indexOf(reason)]<.75)
    return open('Your two routes, totals and explanation do not single out one method. Check the sums and compare the routes.')
  const why={
    early:'Your first route reached T through A. After the edit you reached it through C. Both were the first offers to T.',
    hops:'Both times you took the two-edge route through A. It uses fewer edges, but a longer route can cost less.',
    optimal:'Both times you chose the least expensive route and explained how to compare total cost.'
  }[reason]
  return {rule:reason,why,belief}
}
