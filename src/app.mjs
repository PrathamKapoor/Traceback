import {solve,enumerate,edit,labGraph,startGraph,routing} from './graph.mjs'
import {rules,labels,assess,planProbe} from './agent.mjs'
import {formats,counts,allocate,finalise,DAY} from './policy.mjs'
import {arrowPath,scene,options} from './scene.mjs'

const $=s=>document.querySelector(s)
const key='traceback.study.v1'
const fresh=()=>({version:1,pilot:false,rounds:[{step:'start',lab:[],started:Date.now()}]})
let db=fresh(), stored=true, view='practice', selected='', weight=3, frame=0, confirmReset=false
try{
  const raw=localStorage.getItem(key)
  if(raw && JSON.parse(raw)?.version===1) db=JSON.parse(raw)
}catch{stored=false}
const row=()=>db.rounds.at(-1)
const index=()=>db.rounds.length-1
const due=()=>row().due && Date.now()>=row().due
const graphFor=()=>['transfer','review'].includes(row().step)?routing(row().step==='transfer'?0:1,index()):row().probe?.g??startGraph
const stamp=time=>new Date(time).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
const action=(id,text,kind='primary')=>`<button type="button" class="${kind}" data-act="${id}">${text}${kind==='primary'?'<span>→</span>':''}</button>`
const title=(over,head,sub)=>`<div class="title"><div class="eyebrow">${over}</div><h1>${head}</h1><p>${sub}</p></div>`
const keyline=(name,value)=>`<div class="keyline"><span>${name}</span><strong>${value}</strong></div>`
const tag=text=>`<span class="tag">${text}</span>`
const panel=(over,head,body)=>`<section class="panel"><div class="eyebrow">${over}</div><h2>${head}</h2>${body}</section>`
const pair=(left,right)=>`<div class="pair">${left}${right}</div>`
const number=(name,text)=>`<label class="field">${text}<input type="number" name="${name}" min="0" max="999" required step="1" inputmode="numeric" placeholder="–" autocomplete="off"></label>`
const submit=text=>`<button class="primary" type="submit">${text}<span>→</span></button>`
const message=(str,kind='')=>`<p class="message ${kind}">${str}</p>`
const explainSum=(g,path)=>[...path.slice(1)].map((v,i)=>g.edges.find(([a,b])=>a+b===path[i]+v)[2]).join(' + ')
const summary=(g,a)=>`<strong>${arrowPath(a.path)}</strong> &nbsp; · &nbsp; ${explainSum(g,a.path)} = ${enumerate(g).find(r=>r.path===a.path).cost}`
const reasons={
  hops:'I picked the route with the fewest edges.',
  early:'I stopped when Dijkstra first reached T.',
  optimal:'I compared the total costs or waited until T was final.',
  other:'I used another method or I’m unsure.'
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db))}catch{stored=false}
}
function board(g,name,path='',change='',interactive=false,foot=''){
  return `<section class="board">
    <div class="boardtop"><span><i></i> ${name}</span>${tag(g.nodes.length+' nodes · '+g.edges.length+' edges')}</div>
    <div id="drawing">${scene(g,path,change,interactive)}</div>
    <div class="boardfoot" id="boardfoot">${foot || 'Follow the arrows. Each number is an edge cost.'}</div>
  </section>`
}
const steps=[['start'],['probe','reason','finding'],['lesson'],['lab'],['transfer'],['result','review','done']]
function progress() {
  const i=steps.findIndex(group=>group.includes(row().step))
  return `<div class="track"><div class="steps">${steps.map((_,j)=>`<b class="${j<i?'past':j===i?'current':''}"></b>`).join('')}</div>${String(i+1).padStart(2,'0')} / 06</div>`
}
function question(){
  const r=row(), g=graphFor(), changed=r.step==='probe', transfer=r.step==='transfer', review=r.step==='review'
  const route=transfer||review
  const header=route?title(review?'Next-day review':'Independent check','Route a packet',`Which path from ${g.source} to ${g.target} has the lowest total link cost? You have one unaided attempt.`):
    changed?title('Adaptive probe','One cost changed',`The cost from B to C fell from ${r.probe.old} to ${r.probe.w}. Which route would you take now?`):
    title('Algorithms   /   Shortest paths','Find the cheapest route','Travel from S to T. Choose a path and add up its edge costs.')
  const caption=changed?'B → C changed &nbsp; <s>7</s> &nbsp; <strong>3</strong>':route?'Link costs are additive. Follow the arrows.':'Pick a route on the right or tap the nodes in order.'
  selected=g.source
  return header+pair(board(g,route?'Link-state network':changed?'Modified graph':'Directed graph',selected,changed?'BC':'',true,caption),
    panel(route?'No hints':'Your answer','Choose a path',`<form id="attempt">
    <div class="options">${options(g,'')}</div>${number('cost','Total cost')}
    <label class="check"><input type="checkbox" name="guess"> I’m guessing</label>
    <div id="error" role="alert"></div>
    ${submit(route?'Check my route':changed?'Explain my choice':'Lock in answer')}</form>
    ${review?action('skip','Skip this review','plain'):''}`))
}
function rationale(){
  const r=row()
  return title('Reasoning check','What decided your route?','Choose the closest description. You can challenge the interpretation afterwards.')+
   pair(board(r.probe.g,'Your second route',r.second.path,'BC',false,`You entered ${r.second.cost} for ${arrowPath(r.second.path)}`),
    panel('One more detail','I chose it because…',Object.entries(reasons).map(([k,t])=>action('reason-'+k,t,'choice')).join('')))
}
function finding(){
  const r=row(),d=r.finding
  return title('Evidence check',d.rule==='other'?'Let’s leave this open':d.rule==='optimal'?'You found both minimums':'Does this fit your method?',d.why)+
    pair(board(r.probe.g,'Second attempt',r.second.path,'BC',false,summary(r.probe.g,r.second)),
      panel('Agent assessment',labels[d.rule],
        keyline('First route',arrowPath(r.first.path)+' · '+r.first.cost)+keyline('After the edit',arrowPath(r.second.path)+' · '+r.second.cost)+
        `<p>${reasons[r.reason]}</p>
        <details><summary>Why did the agent change B → C?</summary><p>It tested ${r.probe.checked} edits. ${r.probe.eligible} preserved the unique optimum, avoided distance ties and separated all three predictions. Expected information gain was ${r.probe.score.toFixed(2)} bits under the assumed model.</p></details>
        ${action('teach','Start mini-lesson')}${d.rule!=='other'?action('withdraw','That wasn’t my reasoning','plain'):''}`))
}
function acceptAttempt(form){
  const r=row(), g=graphFor(), values=new FormData(form)
  if(!enumerate(g).some(a=>a.path===selected)){
    $('#error').textContent='Choose a complete route first.'
    return
  }
  const cost=Number(values.get('cost')), best=solve(g)
  const answer={path:selected,cost,at:Date.now(),guess:values.has('guess'),correct:cost===best.cost&&selected===best.path}
  if(r.step==='start'){
    r.first=answer
    r.probe=planProbe(startGraph,answer)
    r.step='probe'
  }else if(r.step==='probe'){
    r.second=answer
    r.step='reason'
  }else if(r.step==='transfer'){
    r.transfer=answer
    r.due=answer.at+DAY
    r.step='result'
  }else if(r.step==='review' && finalise(r,answer,answer.at)) r.step='done'
  refresh()
}
function choose(path){
  const g=graphFor()
  selected=path
  $('#drawing').innerHTML=scene(g,path,row().step==='probe'?'BC':'',true)
  document.querySelectorAll('[data-route]').forEach(btn=>{
    btn.classList.toggle('selected',btn.dataset.route===path)
    btn.setAttribute('aria-pressed',String(btn.dataset.route===path))
  })
  $('#error').textContent=''
  $('#boardfoot').textContent=path===g.source?'Tap a connected node to continue.':arrowPath(path)+(path.endsWith(g.target)?'  ·  Selected':'  ·  Continue to '+g.target)
}
