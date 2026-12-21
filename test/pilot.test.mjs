import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarise} from '../scripts/pilot.mjs'
import {DAY} from '../src/policy.mjs'
function fixture(i,review){
  return {version:1,rounds:[{started:i,assignment:{shown:'explain',suggestion:'worked',pilot:true},
    finding:{rule:'other'},lab:[{success:true}],transfer:{at:200,path:'PQMZ',cost:12,correct:true},
    due:200+DAY,review},{started:i+1000}]}
}
test('pilot report uses first exposure, separates nonrandomised lessons and preserves missingness',()=>{
  const a=fixture(1,{at:300+DAY,status:'answered',path:'KLNVX',cost:7,correct:true})
  const b=fixture(2,{at:300+DAY,status:'skipped'}), c=fixture(3), d=fixture(4)
  d.rounds[0].assignment.pilot=false
  const s=summarise([a,b,c,a,d],DAY*2)
  assert.deepEqual([s.duplicates,s.nonRandomised,s.abstained,s.worked.assigned],[1,1,3,0])
  assert.deepEqual(s.explain,{assigned:3,validCounterexamples:3,transferAnswered:3,transferCorrect:3,
    delayedAnswered:1,delayedCorrect:1,guessedDelayed:0,pending:0,overdue:1,skipped:1})
  assert.equal(summarise([c],1000).explain.pending,1)
})
test('reject early or inconsistent first-exposure scores',()=>{
  assert.throws(()=>summarise([fixture(5,{at:100,status:'skipped'})]))
  assert.throws(()=>summarise([fixture(6,{at:300+DAY,status:'answered',path:'KLX',cost:7,correct:true})]))
})
