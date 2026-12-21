// One consented first-exposure export per participant. No network requests.
// Aggregates only, with denominators. No individual answer is printed.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {DAY} from '../src/policy.mjs'
import {solve,routing} from '../src/graph.mjs'

const blank=()=>({assigned:0,validCounterexamples:0,transferAnswered:0,transferCorrect:0,
  delayedAnswered:0,delayedCorrect:0,guessedDelayed:0,pending:0,overdue:0,skipped:0})
function verify(answer,index){
  const best=solve(routing(index))
  if(!Number.isFinite(answer.at) || answer.correct!==(answer.cost===best.cost && answer.path===best.path))
    throw new Error('Invalid score or timestamp')
}
export function summarise(records,now=Date.now()){
  const out={exports:records.length,unassigned:0,nonRandomised:0,duplicates:0,
    interpreted:0,abstained:0,withdrawn:0,worked:blank(),explain:blank()}
  const seen=new Set()
  for(const data of records){
    const r=data.rounds?.[0]
    if(data.version!==1 || !Number.isFinite(r?.started)) throw new Error('Invalid format')
    const signature=JSON.stringify([r.started,r.first?.at,r.second?.at])
    if(seen.has(signature)){out.duplicates++;continue}
    seen.add(signature)
    if(!r.assignment){out.unassigned++;continue}
    if(r.assignment.pilot!==true){out.nonRandomised++;continue}
    if(!['worked','explain'].includes(r.assignment.shown)) throw new Error('Unknown assignment')
    const group=out[r.assignment.shown]
    group.assigned++
    if(r.finding?.withdrawn)out.withdrawn++
    else if(!r.finding || r.finding.rule==='other')out.abstained++
    else out.interpreted++
    if(r.lab?.some(m=>m.success))group.validCounterexamples++
    if(!r.transfer) continue
    verify(r.transfer,0)
    if(r.due!==r.transfer.at+DAY)throw new Error('Unexpected review schedule')
    group.transferAnswered++
    if(r.transfer.correct)group.transferCorrect++
    if(!r.review){group[now<r.due?'pending':'overdue']++;continue}
    if(!Number.isFinite(r.review.at)||r.review.at<r.due)throw new Error('Review too early')
    if(r.review.status==='skipped'){group.skipped++;continue}
    if(r.review.status!=='answered')throw new Error('Unexpected status')
    verify(r.review,1)
    group.delayedAnswered++
    if(r.review.correct)group.delayedCorrect++
    if(r.review.guess)group.guessedDelayed++
  }
  return out
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2]) throw new Error('Pass paths of consented JSON exports')
  console.log(JSON.stringify(summarise(process.argv.slice(2).map(p=>JSON.parse(readFileSync(p,'utf8')))),null,2))
}
