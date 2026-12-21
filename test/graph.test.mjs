import test from 'node:test'
import assert from 'node:assert/strict'
import {graph,solve,enumerate,edit,startGraph,networks} from '../src/graph.mjs'

test('two plausible procedures initially agree, only the full solver finds 8',()=>{
  for(const rule of ['early','hops']) assert.equal(solve(startGraph,rule).path,'SAT')
  assert.equal(solve(startGraph).cost,8)
  const g=edit(startGraph,'BC',3)
  assert.deepEqual(solve(g).trace.filter(e=>e.node==='T'&&e.kind==='relax').map(e=>e.cost),[10,9,8])
  assert.equal(solve(startGraph,'early').cost,9)
})
test('reject invalid graphs and edits',()=>{
  for(const w of [0,1.2,-1,Infinity,NaN]) assert.throws(()=>edit(startGraph,'BC',w))
  assert.throws(()=>edit(startGraph,'XY',2))
  assert.throws(()=>graph([['S','T',1],['S','T',2]]))
  assert.throws(()=>solve(startGraph,'other'))
})
test('routing forms have unique minima',()=>{
  assert.deepEqual(networks.map(g=>solve(g).cost),[12,7])
  for(const g of networks) assert.ok(enumerate(g)[0].cost<enumerate(g)[1].cost)
})
test('Dijkstra agrees with independent DFS on 500 seeded directed graphs including cycles and disconnections',()=>{
  let seed=44
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
  for(let i=0;i<500;i++) {
    const edges=[['T','S',1]]
    for(const u of 'SABCDT') for(const v of 'SABCDT')
      if(u!==v && u+v!=='TS' && rng()<0.34) edges.push([u,v,1+Math.floor(rng()*8)])
    const g=graph(edges)
    assert.equal(solve(g).cost,enumerate(g)[0]?.cost??Infinity)
  }
})
