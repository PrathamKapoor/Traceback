import test from 'node:test'
import assert from 'node:assert/strict'
import {solve,startGraph as g,labGraph} from '../src/graph.mjs'
import {observe,planProbe,assess,prior,channel,gain,rules} from '../src/agent.mjs'
const answer=(g,r)=>{const {path,cost}=solve(g,r);return {path,cost}}
const a=answer(g,'early'), p=planProbe(g,a), b=answer(p.g,'early')
test('posterior stays normalised and initially preserves ambiguity',()=>{
  for(const row of channel(g).matrix) assert.ok(Math.abs(row.reduce((a,b)=>a+b,0)-1)<1e-8)
  const posterior=observe(g,prior,a)
  assert.equal(posterior[0],posterior[1])
  assert.deepEqual(observe(g,prior,{...a,guess:true}),prior)
  assert.ok(gain(p.g,posterior)>gain(g,posterior))
})
test('generate a distinguishing edit with an invariant optimum or abstain',()=>{
  assert.deepEqual([p.checked,p.id,p.w],[77,'BC',3])
  assert.equal(planProbe(labGraph,a),null)
  assert.equal(solve(p.g).cost,solve(g).cost)
})
for(const r of rules.slice(0,3)) test('recognise a supported '+r+' account',()=>{
  const x=answer(g,r), probe=planProbe(g,x)
  assert.equal(assess(g,x,probe,answer(probe.g,r),r).rule,r)
})
test('abstain on guessing, contradictory accounts, arithmetic slips and unexplained routes',()=>{
  for(const [first,second,reason] of [
    [{...a,guess:true},b,'early'],[a,b,'hops'],[a,b,'other'],[a,{...b,cost:9},'early'],
    [a,answer(p.g,'optimal'),'optimal'],[a,{...b,guess:true},'early']
  ]) assert.equal(assess(g,first,planProbe(g,first),second,reason).rule,'other')
})
