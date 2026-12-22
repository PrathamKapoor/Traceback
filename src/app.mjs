import {animateRelief,routeComparison} from './terrain.mjs'
import {appearanceFor,paletteMenu} from './appearance.mjs'
import {welcome,icon} from './atlas.mjs'
import {explore} from './explore.mjs'
import {solve,enumerate,edit,labGraph,startGraph,routing} from './graph.mjs'
import {rules,labels,assess,planProbe} from './agent.mjs'
import {formats,counts,allocate,finalise,DAY} from './policy.mjs'
import {arrowPath,scene,options} from './scene.mjs'

const $=s=>document.querySelector(s)
let simEdge='BC', simWeight=7, after=false
let draft=null
let reliefControl=null, routeWeight=3, chosenTrail='0'
const key='traceback.study.v1'
const fresh=()=>({version:1,pilot:false,rounds:[{step:'start',lab:[],started:Date.now()}]})
let db=fresh(), stored=true, view='home', selected='', weight=3, frame=0, confirmReset=false
try{
  const raw=localStorage.getItem(key)
  if(raw && JSON.parse(raw)?.version===1) db=JSON.parse(raw)
}catch{stored=false}
if (db.rounds.at(-1).first) view='practice'
let preferences=appearanceFor()
try{
  preferences=appearanceFor(localStorage.getItem('traceback.theme'),localStorage.getItem('traceback.art'))
}catch{}
let {art,finish}=preferences
const palette=$('#palette')
function theme(mode){
  finish=mode
  document.documentElement.dataset.theme=mode
  palette.innerHTML=paletteMenu(mode,art)
  palette.querySelector('.eyebrow:nth-child(3)').hidden=view!=='home'
  palette.querySelector('.picks:last-child').hidden=view!=='home'
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()
}
theme(finish)
$('#profile').innerHTML=icon('settings')
$('[data-close]').innerHTML=icon('close')
function showPalette(show){
  palette.hidden=!show
  $('#theme').setAttribute('aria-expanded',String(show))
}
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.appearance'))showPalette(false)
})
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.appearance'))showPalette(false)
})
const row=()=>db.rounds.at(-1)
const index=()=>db.rounds.length-1
const due=()=>row().due && Date.now()>=row().due
const graphFor=()=>['transfer','review'].includes(row().step)?routing(row().step==='transfer'?0:1,index()):row().probe?.g??startGraph
const stamp=time=>new Date(time).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
const action=(id,text,kind='primary')=>`<button type="button" class="${kind}" data-act="${id}">${text}${kind==='primary'?icon('arrow',19):''}</button>`
const title=(over,head,sub)=>`<div class="title"><div class="eyebrow">${over}</div><h1>${head}</h1><p>${sub}</p></div>`
const keyline=(name,value)=>`<div class="keyline"><span>${name}</span><strong>${value}</strong></div>`
const tag=text=>`<span class="tag">${text}</span>`
const panel=(over,head,body)=>`<section class="panel">${over?`<div class="eyebrow">${over}</div>`:''}<h2>${head}</h2>${body}</section>`
const pair=(left,right)=>`<div class="pair">${left}${right}</div>`
const number=(name,text)=>`<label class="field">${text}<input type="number" name="${name}" min="0" max="999" required step="1" inputmode="numeric" placeholder="–" autocomplete="off"></label>`
const submit=text=>`<button class="primary" type="submit">${text}${icon('arrow',19)}</button>`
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
    <div class="boardtop"><span>${name}</span>${tag(g.nodes.length+' nodes · '+g.edges.length+' edges')}<button class="enlarge" data-enlarge title="Expand graph" aria-label="Expand graph" aria-pressed="false">${icon('expand',17)}</button></div>
    <div id="drawing">${scene(g,path,change,interactive)}</div>
    <div class="boardfoot" ><span id="boardfoot" aria-live="polite">${foot || 'Follow the arrows. Each number is an edge cost.'}</span>${interactive?`<button class="undo" data-undo disabled>${icon('back',15)} Undo</button>`:''}</div>
  </section>`
}
const steps=[['start'],['probe','reason','finding'],['lesson'],['lab'],['transfer'],['result','review','done']]
function progress() {
  const i=steps.findIndex(group=>group.includes(row().step))
  return `<ol class="track" aria-label="Session progress">${['Route','Reasoning','Lesson','Teach','Transfer','Review'].map((label,j)=>`<li ${j===i?'aria-current="step"':''} class="${j<i?'past':j===i?'current':''}"><span>${j<i?icon('check',14):'0'+(j+1)}</span>${label}</li>`).join('')}</ol>`
}
function question(){
  const r=row(), g=graphFor(), changed=r.step==='probe', transfer=r.step==='transfer', review=r.step==='review'
  const route=transfer||review
  const header=route?title(review?'Next-day review':'Independent check','Route a packet',`Which path from ${g.source} to ${g.target} has the lowest total link cost? You have one unaided attempt.`):
    changed?title('Second route','One cost changed',`The cost from B to C fell from ${r.probe.old} to ${r.probe.w}. Which route would you take now?`):
    title('Shortest paths','Find the cheapest route','Get from S to T for as little as possible. Add up the numbers on the arrows.')
  const caption=changed?'B → C changed &nbsp; <s>7</s> &nbsp; <strong>3</strong>':route?'Link costs are additive. Follow the arrows.':'Tap the nodes in order or select a route.'
  selected=g.source
  return header+pair(board(g,route?'Link-state network':changed?'Modified graph':'Directed graph',selected,changed?'BC':'',true,caption),
    panel('','Your route',`<form id="attempt">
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
      panel('Your method',labels[d.rule],
        keyline('First route',arrowPath(r.first.path)+' · '+r.first.cost)+keyline('After the edit',arrowPath(r.second.path)+' · '+r.second.cost)+
        `<p>${reasons[r.reason]??"Interpretation withdrawn."}</p>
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
  $('.undo').disabled=path.length<2
  $('#error').textContent=''
  $('#boardfoot').textContent=path===g.source?'Tap a connected node to continue.':arrowPath(path)+(path.endsWith(g.target)?'  ·  Selected':'  ·  Continue to '+g.target)
}
function lesson(){
  const r=row(), g=r.probe.g, kind=r.finding.rule
  const hops=kind==='hops', explain=r.assignment.shown==='explain'
  const over=formats[r.assignment.shown]+'  /  '+(hops?'Path cost':'Dijkstra')
  if(explain && !r.explanation) {
    return title(over,'Explain the next step',hops?'Which fact lets you compare these two routes?':'The first route to T costs 10. What should the search do next?')+
     pair(board(g,'Compare the costs',r.second.path,'BC'),panel('Your reasoning','Choose a rule',
       action('explain-a',hops?'Count the arrows on each path.':'Stop as soon as T has a cost.','choice')+
       action('explain-b',hops?'Sum the weights along each path.':'Keep going until T has the smallest unsettled cost and is removed.','choice')+
       action('explain-c','I’d like to see how it works.','choice')))
  }
  const updates=solve(g).trace.filter(e=>e.node==='T' && e.kind==='relax')
  const moves=hops?[solve(g,'hops'),solve(g)]:updates
  const note=hops?['Two edges give the smallest hop count. They cost 6 + 3.','The extra edge pays off. The cost falls from 9 to 8.']:
    ['C offers the first route to T. A and D still have lower tentative costs than T.','A improves the cost of T. D is still waiting with a cost of 7.','D improves T again. T now has the smallest unsettled cost. Remove it to settle the distance.']
  const m=moves[frame]
  const prompt=hops?'Count the cost of every edge. A route with more edges can be cheaper.':'With positive weights, Dijkstra can finish when it removes T as the minimum unsettled node.'
  const msg=r.explanation?message(r.explanation==='b'?'That rule works here. Test it in the replay.':'Watch how the candidate routes change.'):'' 
  return title(over,hops?'Fewer edges can cost more':'When is the cost final?',prompt)+
    pair(board(g,'Route replay',m.path,'',false,summary(g,m)),panel('Step '+(frame+1)+' of '+moves.length,hops?'Compare both paths':'Best offer to T',
      `<div class="frames">${moves.map((a,i)=>`<button class="${frame===i?'active':''}" data-frame="${i}">${a.cost}</button>`).join(icon('arrow',19))}</div>${msg}<p>${note[frame]}</p>`+
      (frame===moves.length-1?action('lab','Teach the pupil'):action('next','Next route'))))
}

function lab(){
  const r=row(), rule=r.finding.rule==='early'?'early':'hops'
  const g=edit(labGraph,'ST',weight), current=r.lab.findLast(a=>a.w===weight)
  const prompt=rule==='early'?'The pupil stops when it first reaches T.':'The pupil always takes the fewest edges.'
  const example=r.lab.some(m=>m.success) && current?.success
  const feedback=!current?'':message(`Pupil ${current.model} · Minimum ${current.best}. ${current.model===current.best?'They agree here. Try a different cost.':example?'Your predictions match. The two-edge route wins at 2 + 2.':'The routes diverge. Try another cost and predict both totals.'}`,example?'':'warn')
  return title('Teach the pupil','Can you break the rule?',prompt+' Change S → T so the pupil loses. Predict both costs before checking.')+
  pair(board(g,'Your experiment',example?'SAT':'','ST',false,'Only the direct edge can change. All costs are positive.'),
    panel('Practice','Change the direct cost',
      `<div class="weights">${[1,2,3,4,5,6,7].map(w=>`<button data-w="${w}" aria-pressed="${weight===w}">${w}</button>`).join('')}</div>`+
      (example?feedback+action('transfer','Try a new network'):
      `<form id="predict">${number('pupil','Pupil’s answer')}${number('best','Actual minimum')}${feedback}${submit('Test my predictions')}</form>`+
      (r.lab.some(m=>m.success)?action('transfer','Continue to new network','plain'):r.lab.length>=2?action('pass','Move on without solving','plain'):''))))
}
function predict(form){
  const r=row(), values=new FormData(form), g=edit(labGraph,'ST',weight)
  const pupil=Number(values.get('pupil')), truth=Number(values.get('best'))
  const model=solve(g,r.finding.rule==='early'?'early':'hops').cost, best=solve(g).cost
  const success=model!==best && pupil===model && truth===best && !r.lab.some(m=>m.w===weight)
  r.lab.push({at:Date.now(),w:weight,pupil,truth,model,best,success})
  refresh()
}
function result(){
  const r=row(), finished=r.step==='done', skipped=r.review?.status==='skipped'
  const delayed=finished && !skipped
  const g=routing(delayed?1:0,index()), a=delayed?r.review:r.transfer, best=solve(g)
  const comment=skipped?'The delayed check was skipped. No lesson credit changed.':a.correct?'Your route and total both match the minimum.':
   a.path===best.path?'You picked the best route. Check the addition below.':'Compare your path with the highlighted route.'
  const shown=r.assignment.shown
  return title(delayed?'Next-day result':'Independent result',skipped?'Review skipped':a.correct?'You found the minimum':'Trace the lower cost',comment)+
    pair(board(g,'Minimum route',best.path,'',false,summary(g,best)),
      panel('First attempt',a.correct?'Correct':'Needs review',
       keyline('You chose',arrowPath(a.path)+' · '+a.cost)+keyline('Minimum',best.cost)+
       (finished?message(skipped?'Your immediate result stays on record.':formats[shown]+' received one '+(a.correct?'success':'miss')+'. See the update in Evidence.')+action('new','Practise again'):
       message('Your next network unlocks 24 hours after this attempt. Return on '+stamp(r.due)+' using the same browser.')+
       (due()?action('review','Start delayed check'):action('map','See skill map')))+action('journal','View evidence','plain')))
}

function withdraw(r){
  r.finding={rule:'other',why:'You challenged the interpretation. We’ll use a general walkthrough.',withdrawn:true}
  delete r.reason
}
function dispatch(id) {
  const r=row()
  if(id.startsWith('reason-')){
    r.reason=id.slice(7)
    r.finding=assess(startGraph,r.first,r.probe,r.second,r.reason)
    r.step='finding'
  }else if(id.startsWith('explain-')) r.explanation=id.slice(8)
  else switch(id){
    case 'explore': view='explore';after=false;break
    case 'toggle': after=!after;refresh(false);return
    case 'teach': r.assignment=allocate(db.rounds,db.pilot);r.step='lesson';frame=0;break
    case 'withdraw': withdraw(r);frame=0;break
    case 'next': frame++;break
    case 'lab': r.step='lab';weight=3;break
    case 'pass': r.passed=true;r.step='transfer';break
    case 'transfer': r.step='transfer';break
    case 'review': if(due()&&!r.review) r.step='review';break
    case 'skip': if(finalise(r,null,Date.now())) r.step='done';break
    case 'new': db.rounds.push(fresh().rounds[0]);break
    case 'pilot': db.pilot=!db.pilot;break
    case 'reset': confirmReset=!confirmReset;break
    case 'erase': if(confirmReset){db=fresh();confirmReset=false;view='practice'}break
    case 'download': download();return
    case 'journal': case 'map': case 'practice': view=id;break
  }
  refresh()
}

function mapView(){
  const r=row()
  const skills=[
    ['Sum edge weights',r.first && r.second?[[startGraph,r.first],[r.probe.g,r.second]].every(([g,a])=>enumerate(g).find(x=>x.path===a.path).cost===a.cost)?'Both sums match':'Review addition':'Awaiting two routes','Each edge contributes its own cost.'],
    ['Compare routes',r.finding?labels[r.finding.rule]:'Awaiting reasoning','Identify the rule behind a route choice.'],
    ['Challenge a rule',r.lab.some(l=>l.success)?'Counterexample found':r.lab.length?'Needs another example':'Untried','Predict when the pupil and solver disagree.'],
    ['Route independently',r.transfer?r.transfer.correct?'Correct first try':'Revisit paths':'Untried','Apply the same idea to a new link-state network.'],
    ['Recall after a day',r.review?r.review.status==='skipped'?'Skipped':r.review.correct?'Correct first try':'Revisit paths':r.due?due()?'Ready':stamp(r.due):'Unscheduled','Check again without hints after 24 hours.']
  ]
  const focus=!r.first?'Begin with the cost of a route.':r.step==='done'?'Use the evidence to pick a skill to revisit.':r.due?due()?'The delayed network is ready.':'Come back on '+stamp(r.due)+' for an independent check.':skills[0][1]==='Review addition'?'Check each weight before comparing routes.':'Continue the open exercise to gather more evidence.'
  return title('Skill map  /  Round '+(index()+1),'How the skills connect',focus)+
  `<div class="skillgrid">${skills.map(([name,status,desc],i)=>`<button data-skill="${i}"><span class="index">0${i+1}</span><div><h3>${name}</h3><span>${desc}</span></div>${tag(status)}</button>`).join('')}</div>`+
    `<div class="actions">${action('practice','Return to practice')}</div>`
}
const fieldNames=['Initial routes','Reasoning','Teaching lab','Independent attempt','Delayed check']
function evidence(r,i){
  const entry=a=>a?arrowPath(a.path)+' · '+a.cost+(a.guess?' (guess)':'')+' · '+stamp(a.at):'No answer yet'
  const f=r.finding, a=r.assignment
  const attempt=a=>entry(a)+(a?(a.correct?' · Correct':' · Miss'):'')
  const fields=[
    keyline('Original',entry(r.first))+keyline('Edited',entry(r.second))+(r.probe?keyline('Candidate edits',r.probe.checked+' checked · '+r.probe.eligible+' eligible'):''),
    f?keyline('Interpretation',labels[f.rule])+`<p>${f.why}</p>`+(f.belief?
      `<details><summary>Inspect model weights</summary><p>These weights use assumed noise rates. They are not measured probabilities of a misconception.</p>${rules.map((k,j)=>keyline(labels[k],(f.belief[j]*100).toFixed(1)+'%')).join('')}</details>`:'')+
       (i===index()&&f.rule!=='other'&&['lesson','finding'].includes(r.step)?action('withdraw','Withdraw interpretation','plain'):''):'Waiting for your reasoning.',
    (a?keyline('Suggested',formats[a.suggestion])+keyline('Shown',formats[a.shown]+(a.pilot?' · Randomised':'')):'')+
    (r.lab.length?r.lab.map(m=>keyline('Direct cost '+m.w,'Predicted '+m.pupil+' / '+m.truth+' · '+(m.success?'Valid':'Try again'))).join(''):'No experiments yet.'),
    attempt(r.transfer),
    r.review?.status==='skipped'?'Skipped · No update':r.review?attempt(r.review):r.due?'Due '+stamp(r.due):'Waiting for independent attempt.'
  ]
  return `<article class="panel snapshot"><h2>Round ${i+1}</h2>${fields.map((s,j)=>`<section id="field${i}-${j}"><h3>${fieldNames[j]}</h3>${s}</section>`).join('')}</article>`
}
function journal(){
  const arms=counts(db.rounds)
  return title('Your record','Evidence','See your routes, the tutor’s interpretation and the lesson you tried.')+
    `<div class="journal"><div>${db.rounds.map(evidence).reverse().join('')}</div>${panel('Feedback loop','Lesson policy',
     `<p>Only an answered next-day check counts. Each format starts with a Beta(1, 1) prior.</p>`+
     Object.entries(arms).map(([name,[a,b]])=>keyline(formats[name],`Beta(${a}, ${b})`)).join('')+
     `<p>Thompson sampling draws once per format and suggests the higher draw. In pilot mode, a separate coin flip assigns the lesson.</p>`+
     keyline('Answered',db.rounds.filter(x=>x.review?.status==='answered').length)+keyline('Skipped',db.rounds.filter(x=>x.review?.status==='skipped').length)+keyline('Pending',db.rounds.filter(x=>x.due&&!x.review).length)+(row().finding?action('explore','Test the agent','choice'):'')+action('download','Export JSON')+action('practice','Return to practice','plain'))}</div>`
}
function settings(){
  return title('This browser','Study settings','Your answers and lesson history stay on this device.')+
    `<div class="journal">${panel('Local data','Your study record',
    `<p>Return in this browser for tomorrow’s review. Clearing site data erases your progress. Exports include your answers and timestamps.</p>`+action('download','Export local record')+
     action('reset',confirmReset?'Cancel':'Reset progress','plain')+(confirmReset?message('This deletes all rounds, policy updates and pending reviews.','warn')+action('erase','Delete all data','choice'):'') )}
     ${panel('Lesson assignment',db.pilot?'Randomised pilot':'Adaptive practice',
      `<p>${db.pilot?'A coin flip chooses the lesson. The recommendation is still logged.':'The agent samples both formats using your previous delayed outcomes.'} Changes apply to the next unassigned lesson. Nothing is sent to researchers.</p>`+
       action('pilot',db.pilot?'Use adaptive practice':'Enable randomised pilot','choice')+action('practice','Return to practice'))}</div>`
}
function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({...db,policy:counts(db.rounds)},null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='traceback-local-record.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function updateComparison(){
  const state=routeComparison(routeWeight)
  $('#middle-cost').textContent=routeWeight
  $('#verdict').textContent=state.verdict
  $('[data-operand]').textContent=routeWeight
  $('[data-total]').textContent=state.a
  $('[data-adjust="-1"]').disabled=routeWeight===1
  $('[data-adjust="1"]').disabled=routeWeight===9
  $('.model').dataset.path=chosenTrail
  document.querySelectorAll('[data-trail]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.trail===chosenTrail)))
}

function refresh(resetScroll=true){
  reliefControl?.destroy()
  reliefControl=null
  save()
  const r=row()
  const pages={start:question,probe:question,reason:rationale,finding,lesson,lab,transfer:question,result,review:question,done:result}
  const views={home:()=>welcome(!!r.first,due()&&!r.review,art),explore:()=>explore(simEdge,simWeight,after),practice:()=>progress()+pages[r.step](),journal,map:mapView,settings}
  document.body.dataset.view=view
  document.body.classList.remove('wide')
  // Preserve a draft across in-page detours. A submission, reset or new
  // round invalidates it, and it never enters the saved evidence.
  const form=$('#attempt')
  if(form)draft={round:form.round,step:form.stepId,path:selected,cost:form.elements.cost.value,guess:form.elements.guess.checked}
  if(draft && (draft.round!==r || draft.step!==r.step))draft=null
  $('#main').innerHTML=views[view]()
  const next=$('#attempt')
  if(next){
    next.round=r
    next.stepId=r.step
    if(draft){
      if(draft.path!==graphFor().source)choose(draft.path)
      next.elements.cost.value=draft.cost
      next.elements.guess.checked=draft.guess
    }
  }
  if($('.relief')){
    updateComparison()
    reliefControl=animateRelief($('.relief'))
  }
  $('#palette .eyebrow:nth-child(3)').hidden=view!=='home'
  $('#palette .picks:last-child').hidden=view!=='home'
  document.querySelectorAll('header [data-view]').forEach(btn=>btn.setAttribute('aria-current',btn.dataset.view===(view==='explore'?'journal':view)?'page':'false'))
  $('#save').innerHTML=stored?icon('saved',14)+' Saved on this device':'Storage unavailable · This session only'
  if(resetScroll){$('#main').focus({preventScroll:true});window.scrollTo(0,0)}
}
document.addEventListener('submit',e=>{
  e.preventDefault()
  if(e.target.id==='attempt') acceptAttempt(e.target)
  if(e.target.id==='predict') predict(e.target)
})
document.addEventListener('change',e=>{
  if(view==='explore' && ['edge','weight'].includes(e.target.id)){
    simEdge=$('#edge').value
    simWeight=Number($('#weight').value)
    after=false
    refresh(false)
    $('#'+e.target.id).focus({preventScroll:true})
  }
})
document.addEventListener('click',e=>{
  const button=e.target.closest('button,[data-v],.brand')
  if(!button || button.getAttribute("type")==="submit") return
  e.preventDefault()
  const d=button.dataset
  if(d.replay!==undefined){
    const model=$('.device')
    model.classList.add('rewind')
    void model.offsetWidth
    model.classList.remove('rewind')
    model.classList.add('replaying')
  }else if(d.enlarge!==undefined){
    const wide=document.body.classList.toggle('wide')
    button.innerHTML=icon(wide?'collapse':'expand',17)
    button.setAttribute('aria-pressed',String(wide))
    button.title=wide?'Restore graph':'Expand graph'
    button.setAttribute('aria-label',button.title)
    if(wide) $('.board').scrollIntoView({block:'nearest'})
  }else if(button.id==='theme'){
    showPalette(palette.hidden)
  }else if(d.finish){
    theme(d.finish)
    try{localStorage.setItem('traceback.theme',finish)}catch{}
    palette.querySelector('[data-finish='+finish+']').focus({preventScroll:true})
  }else if(d.art){
    if(art===d.art)return
    art=d.art
    if(view==='home')refresh(false)
    theme(finish)
    try{localStorage.setItem('traceback.art',art)}catch{}
    palette.querySelector('[data-art='+art+']').focus({preventScroll:true})
  }else if(d.trail!==undefined){
    chosenTrail=d.trail
    updateComparison()
    reliefControl.trace()
  }else if(d.adjust!==undefined){
    routeWeight=Math.max(1,Math.min(9,routeWeight+Number(d.adjust)))
    chosenTrail='0'
    updateComparison()
    reliefControl.trace()
  }else if(d.guide!==undefined) $('#guide').showModal()
  else if(d.close!==undefined) $('#guide').close()
  else if(d.act) dispatch(d.act)
  else if(d.view||button.classList.contains('brand')){
    if($('#guide').open)$('#guide').close()
    view=d.view||'home'
    if(view==='practice' && button.closest('.launch') && due() && row().step==='result') row().step='review'
    confirmReset=false
    refresh()
  }else if(d.skill){
    view='journal'
    refresh()
    const el=$('#field'+index()+'-'+d.skill)
    el.classList.add('focus')
    el.scrollIntoView({block:'center'})
  }else if(d.undo!==undefined) choose(selected.slice(0,-1))
  else if(d.route) choose(d.route)
  else if(d.v && $('#attempt')){
    const g=graphFor()
    if(d.v===g.source) choose(g.source)
    else if(g.edges.some(([u,v])=>u===selected.at(-1)&&v===d.v)) choose(selected+d.v)
    else $('#boardfoot').textContent='Follow a directed edge or tap '+g.source+' to restart.'
  }else if(d.frame!==undefined){frame=Number(d.frame);refresh(false)}
  else if(d.w){weight=Number(d.w);refresh(false)}
})
function preview(button,show){
  if(!button || !$('#attempt'))return
  const path=show?button.dataset.route:selected
  $('#drawing').innerHTML=scene(graphFor(),path,row().step==='probe'?'BC':'',true)
}
for(const evt of ['pointerover','pointerout','focusin','focusout']){
  document.addEventListener(evt,e=>{
    if(e.pointerType==='touch')return
    const b=e.target.closest('[data-route]')
    if(b&&!b.contains(e.relatedTarget))preview(b,evt==='pointerover'||evt==='focusin')
  })
}
document.addEventListener('keydown',e=>{
  if(!palette.hidden){
    if(e.key==='Escape'){showPalette(false);$('#theme').focus()}
    return
  }
  if(e.key==='Escape'&&document.body.classList.contains('wide'))$('.enlarge')?.click()
  if(e.ctrlKey||e.altKey||e.metaKey||!$('#attempt')||e.target.matches('input,select'))return
  if(/^[1-5]$/.test(e.key)){
    const b=document.querySelectorAll('[data-route]')[Number(e.key)-1]
    if(b){b.focus();choose(b.dataset.route)}
  }
})
window.addEventListener('storage',event=>{
  if(event.key===key && event.newValue!==JSON.stringify(db)) location.reload()
})
setInterval(()=>{
  if(view==='practice' && row().step==='result' && due() && !$('[data-act="review"]')) refresh(false)
  if(view==='home' && due() && row().step==='result'){
    const label=$('.launch .primary').firstChild
    if(label.nodeValue!=='Open review')label.nodeValue='Open review'
  }
},15000)
refresh()
