import {test} from 'node:test'
import assert from 'node:assert/strict'
import {routeComparison,projectAt} from '../src/terrain.mjs'

test('changing the middle cost crosses the tie without changing route B',()=>{
  for(let w=1;w<=9;w++){
    const {a,b,verdict}=routeComparison(w)
    assert.equal(a,w+4)
    assert.equal(b,8)
    assert.equal(verdict,w===4?'The routes tie.':`Route ${w<4?'A':'B'} costs ${Math.abs(w-4)} less.`)
  }
})

test('the crest moves in height and position after the first circuit',()=>{
  const points=Array.from({length:20},(_,i)=>projectAt(-.18,-.35,6+i*.5))
  const range=values=>Math.max(...values)-Math.min(...values)
  assert.ok(range(points.map(p=>p[0]))>32)
  assert.ok(range(points.map(p=>p[1]))>40)
})

test('all projected vertices stay inside the canvas, including space for the base',()=>{
  for(let s=0;s<22;s+=.5)for(let i=0;i<=54;i++)for(let j=0;j<=54;j++){
    const [x,y]=projectAt((i-j)/54,(i+j)/54-1,s)
    assert.ok(x>0 && x<780 && y>0 && y+22<520)
  }
})
