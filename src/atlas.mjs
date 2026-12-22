import {routeComparison} from './terrain.mjs'
import {instrument} from './instrument.mjs'
// Project the terrain and its two illustrative paths into the same coordinate
// system. This example is separate from the scored networks.
const svgIcon = {
  pause:'M8 5v14M16 5v14',
  play:'M6 4v16l13-8z',
  minus:'M5 12h14',
  plus:'M5 12h14M12 5v14',
  graph:'M2 18 10 6l5 7 7-9M2 21h20',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon:'M20.8 14.6A9.2 9.2 0 0 1 9.4 3.2 9.2 9.2 0 1 0 20.8 14.6Z',
  settings:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  collapse:'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5',
  back:'M4 10h10a6 6 0 0 1 0 12H9M9 5l-5 5 5 5',
  check:'m5 12 5 5 9-10',
  saved:'M20 8v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l5 5ZM8 3v6h7V3m-7 18v-7h8v7',
  book:'M12 6C10 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-8-1-10 1v14',
  replay:'M3 4v6h6M3.5 10a9 9 0 1 1 1 7',
  close:'M5 5l14 14M5 19 19 5'
}
export function icon(name,size=19){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${svgIcon[name]}"/></svg>`
}
function routeSwitch(id,label) {
  return `<button class="trail-select" data-trail="${id}" aria-pressed="${id===0}" aria-label="Route ${label}">
    <svg width="52" height="18" viewBox="0 0 52 18" fill="none" aria-hidden="true"><path d="M3 9h46"/><circle cx="3" cy="9" r="2.5"/><circle cx="26" cy="9" r="3.5"/><circle cx="49" cy="9" r="2.5"/></svg>
    <span>Route ${label}</span>
    <span class="equation">${id?'3 + 2 + 3':'2 + <em data-operand>3</em> + 2'} = <strong ${id?'':'data-total'}>${id?8:7}</strong></span>
  </button>`
}
function illustration(art) {
  if(art==='instrument')return `<figure class="model device">
      <div class="blueprint">${instrument()}</div>
      <figcaption><span>Route tracer</span><button class="replay" data-replay>${icon('replay',15)} Replay</button></figcaption>
    </figure>`
  return `<figure class="model relief" data-path="0">
    <canvas width="780" height="520" class="terrain" role="img" aria-label="Two routes cross moving hills from S to T. The solid line shows the route you selected."></canvas>
    <button data-motion type="button" aria-label="Pause terrain animation">${icon('pause',17)}${icon('play',17)}</button>
  </figure>`
}
function comparison(){
  return `<section class="comparison" aria-label="Try changing a route cost">
    <div class="adjust">
      <div><label for="middle-cost">Middle cost on A</label>
        <p aria-live="polite" id="verdict">${routeComparison(3).verdict}</p></div>
      <div class="counter">
        <button data-adjust="-1" aria-label="Decrease middle cost">${icon('minus',17)}</button>
        <output id="middle-cost">3</output>
        <button data-adjust="1" aria-label="Increase middle cost">${icon('plus',17)}</button>
      </div>
    </div>
    <div class="routes" role="group" aria-label="Trace a route">${routeSwitch(0,'A')}${routeSwitch(1,'B')}</div>
  </section>`
}

export function welcome(resume,ready,art='atlas'){
  return `<section class="cover">
    <div class="intro">
      <div class="subject">${icon('graph',19)} Shortest paths</div>
      <h1>How did you<br>get there<span>?</span></h1>
      <p>Pick a path from S to T. When one edge changes, will your rule still find the cheapest route?</p>
      <div class="launch"><button class="primary" data-view="practice">${ready?'Open review':resume?'Resume session':'Start practice'}${icon('arrow',20)}</button>
      <button class="demo-link" data-guide>How it works</button></div>
    </div>
    ${illustration(art)}
  </section>
  ${art==='atlas'?comparison():''}`
}
