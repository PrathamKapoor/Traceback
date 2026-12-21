import {solve,startGraph,edit} from './graph.mjs'
import {rules,labels,planProbe} from './agent.mjs'
import {arrowPath,scene} from './scene.mjs'

export function experiment(edge,weight){
  const g=edit(startGraph,edge,weight)
  const probe=planProbe(g,solve(g,'hops'))
  const rows=rules.slice(0,3).map(rule=>({
    name:labels[rule],before:solve(g,rule),after:probe?solve(probe.g,rule):null
  }))
  return {g,rows,probe}
}
export function explore(edge,weight,after) {
  const {g,rows,probe}=experiment(edge,weight)
  const modified=probe && after
  const heading=probe?'Change '+arrowPath(probe.id)+' from '+probe.old+' to '+probe.w:'No qualifying edit'
  const note=probe?`${probe.eligible} of ${probe.checked} edits keep the unique best route and cost, avoid ties in settled distances and give three different answers.`:
    'No one-edge edit passes all the checks. The agent should ask for a different example.'
  const offer=a=>a?arrowPath(a.path)+' · '+a.cost:'—'
  return `<div class="title"><div class="eyebrow">Simulation / Unscored</div><h1>Test the agent</h1>
  <p>Set a starting cost. The agent searches for one more change to separate three methods.</p></div>
  <div class="journal"><section class="board">
    <div class="boardtop"><span><i></i> ${modified?'Agent’s edit':'Your graph'}</span>
      <span class="tag">${modified?arrowPath(probe.id):arrowPath(edge)}</span></div>
    <div id="drawing">${scene(modified?probe.g:g,'',modified?probe.id:edge)}</div>
    <div class="boardfoot controls"><label>Edge <select id="edge">${g.edges.map(([u,v])=>`<option value="${u+v}" ${u+v===edge?'selected':''}>${arrowPath(u+v)}</option>`).join('')}</select></label>
    <label>Cost <select id="weight">${Array.from({length:12},(_,i)=>`<option ${weight===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label></div></section>
    <section class="panel"><div class="eyebrow">Search result</div><h2>${heading}</h2><p>${note}</p>
    ${rows.map(r=>`<div class="keyline"><span>${r.name}</span><strong>${offer(modified?r.after:r.before)}</strong></div>`).join('')}
    ${probe?`<button class="primary" data-act="toggle">${modified?'Show starting graph':'Apply suggested edit'}<span>→</span></button>`:''}
    <p>Each trial assumes a pupil who picked the fewest edges. These examples never affect your study record.</p>
    <button class="plain" data-act="journal">Back to evidence</button></section></div>`
}
