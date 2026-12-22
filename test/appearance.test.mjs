import {test} from 'node:test'
import assert from 'node:assert/strict'
import {appearanceFor, paletteMenu, finishes} from '../src/appearance.mjs'
import {welcome} from '../src/atlas.mjs'

test('first visits and unknown settings open jet black terrain',()=>{
  for(const input of [[],[null,null],['stale','unknown']]){
    const {finish,art}=appearanceFor(...input)
    assert.equal(finish,'night')
    assert.equal(art,'atlas')
    const html=welcome(false,false,art)
    assert.match(html,/<canvas [^>]+class="terrain"/)
    assert.match(html,/data-motion [^>]+aria-label="Pause terrain animation"/)
    assert.equal((html.match(/data-trail=/g)||[]).length,2)
    assert.doesNotMatch(html,/NaN|undefined/)
  }
})
test('all saved palette and drawing choices are respected',()=>{
  for(const [colour] of finishes)for(const model of ['instrument','atlas']){
    const {finish,art}=appearanceFor(colour,model)
    assert.deepEqual([finish,art],[colour,model])
    const menu=paletteMenu(finish,art)
    assert.equal((menu.match(/aria-pressed="true"/g)||[]).length,2)
    assert.ok(menu.includes('data-finish="'+colour+'" aria-pressed="true"'))
    assert.ok(menu.includes('data-art="'+model+'" aria-pressed="true"'))
    assert.match(welcome(true,false,model),/Resume session/)
    assert.match(welcome(true,true,model),/Open review/)
  }
})

test('the Jet black swatch uses the Campus Table orange',()=>{
  assert.deepEqual(finishes.find(([key])=>key==='night').slice(-2),['#ff5200','#000000'])
})
