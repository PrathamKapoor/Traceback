export const finishes=[
  ['night','Jet black','Black and Swiggy orange','#ff5200','#000000'],
  ['clay','Vermilion','Ivory and brick','#ba3c17','#fff8eb'],
  ['pine','Evergreen','Pine and sage','#006356','#eff6ed'],
  ['paper','Blueprint','Cobalt and chalk','#2646ee','#fbfbfa'],
  ['dark','Iris','Midnight and lilac','#a8a6ff','#12131d'],
  ['ink','Carbon','Black and citron','#1f2126','#ecff4e']
]
export function appearanceFor(colour,model){
  const finish=finishes.some(([id])=>id===colour)?colour:'night'
  const art=model==='instrument'?'instrument':'atlas'
  return {finish,art}
}

export function paletteMenu(theme,art){
  return `<div class="eyebrow">Colour</div>
    <div class="picks">${finishes.map(([key,label,tip,a,b])=>`<button title="${tip}" data-finish="${key}" aria-pressed="${theme===key}"><i style="--a:${a};--b:${b}"></i>${label}</button>`).join('')}</div>
    <div class="eyebrow">Illustration</div>
    <div class="picks"><button data-art="instrument" aria-pressed="${art==='instrument'}">Route tracer</button><button data-art="atlas" aria-pressed="${art==='atlas'}">Terrain</button></div>`
}
