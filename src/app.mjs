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
      `<div class="frames">${moves.map((a,i)=>`<button class="${frame===i?'active':''}" data-frame="${i}">${a.cost}</button>`).join('<span>→</span>')}</div>${msg}<p>${note[frame]}</p>`+
      (frame===moves.length-1?action('lab','Teach the pupil'):action('next','Next route'))))
}

function lab(){
  const r=row(), rule=r.finding.rule==='early'?'early':'hops'
  const g=edit(labGraph,'ST',weight), last=r.lab.at(-1), current=last?.w===weight?last:null
  const prompt=rule==='early'?'The pupil stops when it first reaches T.':'The pupil always takes the fewest edges.'
  const example=current?.success
  const feedback=!current?'':message(`Pupil ${current.model} · Minimum ${current.best}. ${current.model===current.best?'They agree here. Try a different cost.':example?'Your predictions match. The two-edge route wins at 2 + 2.':'The routes diverge. Try another cost and predict both totals.'}`,example?'':'warn')
  return title('Teach the pupil','Can you break the rule?',prompt+' Change S → T so the pupil loses. Predict both costs before checking.')+
  pair(board(g,'Your experiment',example?'SAT':'','ST',false,'Only the direct edge can change. All costs are positive.'),
    panel('Counterexample lab','Change the direct cost',
      `<div class="weights">${[1,2,3,4,5,6,7].map(w=>`<button data-w="${w}" aria-pressed="${weight===w}">${w}</button>`).join('')}</div>`+
      (example?feedback+action('transfer','Try a new network'):
      `<form id="predict">${number('pupil','Pupil’s answer')}${number('best','Actual minimum')}${feedback}${submit('Test my predictions')}</form>`+
      (r.lab.length>=2?action('pass','Move on without solving','plain'):''))))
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
    case 'teach': r.assignment=allocate(db.rounds,db.pilot);r.step='lesson';frame=0;break
    case 'withdraw': withdraw(r);break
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
