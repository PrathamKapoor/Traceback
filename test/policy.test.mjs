import {test} from 'node:test'
import assert from 'node:assert/strict'
import {allocate,counts,finalise,DAY} from '../src/policy.mjs'
import {routing,enumerate} from '../src/graph.mjs'
test('pilot coin flip is separate from the recommendation',()=>{
  const random=[.8,.2,.7]
  const allocation=allocate([],true,()=>random.shift())
  assert.equal(allocation.suggestion,'worked')
  assert.equal(allocation.shown,'explain')
})
test('only one delayed attempt counts, credited to the delivered format',()=>{
  const row={assignment:{shown:'worked',suggestion:'explain'},due:DAY}
  assert.equal(finalise(row,{correct:true},DAY-1),false)
  assert.deepEqual(counts([row]),counts([]))
  assert.ok(finalise(row,{correct:false},DAY))
  assert.equal(finalise(row,{correct:true},DAY+80),false)
  assert.deepEqual(counts([row]),{worked:[1,2],explain:[1,1]})
  assert.equal(allocate([row],false,()=>.4).shown,'worked')
})
test('returns, skips and pending outcomes stay distinct',()=>{
  const rows=[1,2,3].map(()=>({assignment:{shown:'explain'},due:DAY}))
  finalise(rows[0],null,DAY+9)
  finalise(rows[1],{correct:true},DAY+1)
  assert.deepEqual(counts(rows),{worked:[1,1],explain:[2,1]})
  assert.equal(finalise(rows[0],{correct:false},DAY+12),false)
})
test('repeat practice has one unambiguous optimum',()=>{
  for(let i=0;i<50;i++) for(const index of [0,1]){
    const path=enumerate(routing(index,i))
    assert.ok(path[0].cost<path[1].cost)
  }
})
