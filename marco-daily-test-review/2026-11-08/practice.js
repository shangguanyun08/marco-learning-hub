(function(){
 'use strict';
 const D=window.MarcoMA5Practice,GROUP=D.groupSize||7,E=window.MarcoQR4Engine,S=window.MarcoQR4Sync,V=window.MarcoMA5Visuals,A=window.MarcoMA5SkillAnalysis,$=s=>document.querySelector(s),params=new URLSearchParams(location.search),demo=params.has('demo'),local=demo||['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:',storageSuffix=demo?':demo':local?':preview':'',KEY=D.appId+storageSuffix;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const math=D.formatMath||esc;
 let state=E.empty(),sync=null,ready=local,storageOK=true,kind=local?'preview':'connecting',status=local?'Preview only · No live answers or scores will be changed.':'Connecting to live online sync…';
 const selected=new Map();
 let wrongOnly=params.get('wrong')==='1';
 const skillKeys = D.browseBySkill ? new Set(D.ids.map(id => D.questions[id].skill)) : new Set();
 let skillFilter = skillKeys.has(params.get('skill')) ? params.get('skill') : '';
 let bySkill = D.browseBySkill && params.get('order') !== 'hardest';
 try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (E.valid(saved)) state = E.merge(state, saved);
  if (D.previousCourse) {
   const previous = JSON.parse(localStorage.getItem(D.previousCourse.appId + storageSuffix) || 'null');
   const run = previous?.sessions?.[D.previousCourse.session]?.[0];
   if (run?.id === D.previousCourse.session) {
    const imported = {version:previous.version, sessions:{[D.session]:[{...run, id:D.session}]}};
    if (E.valid(imported) && E.stats(imported).answered) {
     state = E.merge(state, imported);
     localStorage.setItem(KEY, JSON.stringify(state));
    }
   }
  }
 } catch { storageOK = false; }
 function statusNote(){
  const n=$('#save-note');n.textContent=storageOK?status:'Device storage unavailable. Keep this page open and download your answers.';n.dataset.kind=storageOK?kind:'offline';
  window.MarcoNov21SessionCards?.paintActive($('#practice-tab'),E.stats(state),kind);
 }
 function save(upload=true){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageOK=false;}statusNote();if(upload)void sync?.push();}
 function table(t){return`<div class="table-wrap"><table class="result-table"><thead><tr>${t.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')}</tr></thead><tbody>${t.rows.map(row=>'<tr>'+row.map((v,i)=>i?'<td>'+esc(v)+'</td>':'<th scope="row">'+esc(v)+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`;}
 function solution(q){return`<div class="solution"><h4>Answer: ${'ABCD'[q.correct]} · ${math(q.choices[q.correct])}</h4><p class="trick"><strong>KEY TRICK</strong><br>${math(q.tip)}</p><p>${math(q.explanation)}</p></div>`;}
 function report(){return A.render(state);}
 function missedQuestionLinks(ids) {
  return ids.map(id => {
   const number = D.ids.indexOf(id) + 1;
   return `<a href="#q-${id}" class="incorrect" aria-label="Question ${number}">${number}</a>`;
  }).join('');
 }
 function wrongSkillSummary(skills) {
  return `<section class="wrong-skill-summary" aria-labelledby="wrong-skill-summary-heading">
   <h3 id="wrong-skill-summary-heading">First-try scores by skill</h3>
   <ul>${skills.map(({key, name, stats, ids}) => `<li data-skill-summary="${esc(key)}">
    <strong>${esc(name)}</strong>
    <p>${stats.first} correct · ${stats.wrong} wrong · ${stats.total} total${stats.complete ? '' : ` · ${stats.total - stats.answered} unanswered`}</p>
    ${ids.length ? `<div class="jump practice-jump" role="group" aria-label="Missed questions for ${esc(name)}">${missedQuestionLinks(ids)}</div>` : ''}
   </li>`).join('')}</ul>
  </section>`;
 }
 function question(id,i,extra=false){
  const q=D.questions[id],a=E.attempts(state,id),all=E.firstPass(state),retry=a.length===1&&!a[0].correct,reveal=E.reveal(state,id),locked=!ready||a.length>0&&!retry,choice=locked?a.at(-1)?.choice:selected.get(id)??a.at(-1)?.choice;
  const heading=extra?'Similar practice':`Question ${i+1} of ${D.ids.length}`;
  const firstCorrect=extra?'Correct first try.':'Correct first try · 1 point.';
  const secondCorrect=extra?'Corrected on second try.':'Corrected on second try · first-try points unchanged.';
  const feedback=!a.length?'No answer recorded yet.':a[0].correct?firstCorrect:retry?'Incorrect · Try once more. The answer and trick stay hidden until your second try.':a[1]?.correct?secondCorrect:'Incorrect on second try. The answer and trick are available below.';
  return`<article class="question" id="q-${id}" data-study-subject="math"><header><h3>${heading}</h3>${q.source?'<span class="source">'+esc(q.source)+'</span>':''}${all?'<span class="source">'+esc(D.skills[q.skill])+'</span>':''}</header><p class="prompt">${math(q.prompt)}</p>${D.questionVisual?.(q)||''}${q.table?table(q.table):''}${q.diagram?V.diagram(q.diagram):''}<form data-question="${id}"><fieldset class="choices${q.graphs?' graph-choices':''}"><legend>${a.length&&!retry?'Your recorded answer':'Choose one answer'}</legend>${q.choices.map((c,j)=>`<label class="choice${reveal&&j===q.correct?' correct':''}${a.some(t=>!t.correct&&t.choice===j)?' wrong':''}"><input type="radio" name="${id}" value="${j}" ${choice===j?'checked':''} ${locked||a.some(t=>t.choice===j)?'disabled':''}><span class="letter">${'ABCD'[j]}</span><span class="choice-content">${math(c)}${q.graphs?V.plot(q.graphs[j],id+'-'+j,c+', equal x and y unit scales'):''}</span></label>`).join('')}</fieldset>${!a.length||retry?'<button class="primary" type="submit" '+(!ready?'disabled':'')+'>'+(retry?'Check second try':'Check answer')+'</button>':''}<p class="feedback" role="status" data-result="${a.length?(a.at(-1).correct?'correct':'wrong'):'pending'}">${feedback}</p></form>${reveal?'<details class="answer-reveal"><summary>Show answer, trick & explanation</summary>'+solution(q)+'</details>':''}</article>`;
 }
 function reviewQuestion(id){
  const index=D.ids.indexOf(id),original=question(id,index),followUp=D.followUps?.[id];
  if(!followUp)return original;
  return `<div class="wrong-question-pair">${original}${question(followUp,index,true)}</div>`;
 }
 function skillControls(skills) {
  const options = skills.map(({key, name, stats}) =>
   `<option value="${esc(key)}"${skillFilter === key ? ' selected' : ''}>${esc(name)} (${stats.total})</option>`).join('');
  return `<div class="practice-skill-controls">
   <label for="practice-skill">Skill
    <select id="practice-skill"><option value="">All ${skills.length} skills</option>${options}</select>
   </label>
   <div class="practice-filters" role="group" aria-label="Question order">
    <button type="button" data-practice-order="skill" aria-pressed="${Boolean(bySkill)}">By skill · Easy to hard</button>
    <button type="button" data-practice-order="hardest" aria-pressed="${!bySkill}">Hardest first</button>
   </div>
  </div>`;
 }
 function skillQuestionGroups(skills) {
  return skills.map(group => {
   const ids = wrongOnly ? group.ids : group.questionIds;
   if (!ids.length) return '';
   const count = wrongOnly && D.masteryCheck ? `${ids.length}/${group.stats.total} wrong first try` :
    `${ids.length} ${ids.length === 1 ? 'question' : 'questions'}`;
   const cards = ids.map(id => wrongOnly ? reviewQuestion(id) : question(id, D.ids.indexOf(id))).join('');
   const sectionClass = wrongOnly ? 'wrong-skill-group' : 'practice-skill-group';
   const headingId = (wrongOnly ? 'wrong-skill-' : 'practice-skill-') + esc(group.key);
   return `<section class="${sectionClass}" aria-labelledby="${headingId}"><h3 id="${headingId}">${esc(group.name)} <span>· ${count}</span></h3>${cards}</section>`;
  }).join('');
 }
 function render(){
  const s=E.stats(state),all=E.firstPass(state),reportReady=A.ready(state),tab=$('#practice-tab');
  if(!window.MarcoNov21SessionCards){
   tab.classList.toggle('is-complete',reportReady);tab.classList.toggle('is-in-progress',s.answered>0&&!reportReady);
   tab.querySelector('.practice-status').textContent=s.complete?`✓ First pass finished · ${s.first}/${s.total} correct first try`:reportReady?`✓ Finished for now · ${s.first}/${s.answered} first try · ${s.total-s.answered} unanswered`:`${s.answered}/${s.total} first answers recorded${s.answered?' · '+s.first+'/'+s.answered+' correct first try':''}`;
  }
  const analysis=$('#live-skill-analysis');
  if(analysis) analysis.innerHTML=reportReady?A.render(state,'saved-skill-analysis'):'<p class="analysis-pending">The skill analysis will appear here when the practice is finished.</p>';
  const reportHTML=(!wrongOnly||D.masteryCheck)&&reportReady&&D.showSkillReport!==false?report():'';
  const scoreText=s.answered?`${s.first}/${s.answered} correct first try${all?' · First pass finished':''}`:'No answers checked yet';
  const groups=Array.from({length:Math.ceil(D.ids.length/GROUP)},(_,g)=>D.ids.slice(g*GROUP,g*GROUP+GROUP));
  const jump=groups.map((ids,g)=>`<span class="jump-group" role="group" aria-label="Questions ${g*GROUP+1} to ${Math.min(g*GROUP+GROUP,D.ids.length)}">${ids.map((id,j)=>{const a=E.attempts(state,id);return`<a href="#q-${id}" class="${a.length?a[0].correct?'first-correct':'incorrect':''}" aria-label="Question ${g*GROUP+j+1}${a.length?', '+(a[0].correct?'correct':'missed')+' first try':''}">${g*GROUP+j+1}</a>`;}).join('')}${g<groups.length-1?'<span class="jump-divider" aria-hidden="true"></span>':''}</span>`).join('');
  const missed=D.ids.filter(id=>{const a=E.attempts(state,id);return a.length&&!a[0].correct;});
  // IDs stay in their original difficulty order for numbering and saved progress.
  const skillOrder = bySkill ? [...D.ids].reverse() : D.ids;
  const skills=Object.entries(D.skills).map(([key,name])=>{
   const questionIds=skillOrder.filter(id=>D.questions[id].skill===key);
   return {key,name,stats:E.stats(state,key),questionIds,ids:questionIds.filter(id=>missed.includes(id))};
  }).filter(group=>group.stats.total);
  const visibleSkills=skillFilter?skills.filter(group=>group.key===skillFilter):skills;
  const missedSkills=visibleSkills.filter(group=>group.ids.length);
  const showWrongScores=wrongOnly&&D.masteryCheck;
  const missedCount=skillFilter?visibleSkills[0]?.ids.length||0:missed.length;
  const filters=`<div class="practice-filters" role="group" aria-label="Questions to show"><button type="button" data-practice-filter="all" aria-pressed="${!wrongOnly}">All questions</button><button type="button" data-practice-filter="wrong" aria-pressed="${wrongOnly}">Wrong only · ${missedCount}</button>${wrongOnly&&!showWrongScores?'<span>First-try misses · grouped by skill</span>':''}</div>`;
  const wrongJump=missedSkills.map(group=>`<span class="wrong-skill-jump"><strong>${esc(group.name)}</strong>${missedQuestionLinks(group.ids)}</span>`).join('');
  const grouped=bySkill||skillFilter||(wrongOnly&&!D.browseBySkill);
  const navigation=showWrongScores?wrongSkillSummary(visibleSkills):!wrongOnly&&grouped?'':`<nav class="jump practice-jump" aria-label="Jump to a practice question">${wrongOnly?wrongJump:jump}</nav>`;
  let questionsHTML;
  if (wrongOnly&&!missedCount) {
   questionsHTML=`<p class="no-wrong-questions">No first-try mistakes ${skillFilter?'in this skill.':'recorded yet.'}</p>`;
  } else if (grouped) {
   questionsHTML=skillQuestionGroups(visibleSkills);
  } else if (wrongOnly) {
   questionsHTML=missed.map(reviewQuestion).join('');
  } else {
   questionsHTML=D.ids.map((id,i)=>question(id,i)+(i<D.ids.length-1&&(i+1)%GROUP===0?`<hr class="question-group-divider" aria-label="End of questions ${i-GROUP+2} to ${i+1}">`:'')).join('');
  }
  $('#practice-content').innerHTML=`<div class="scorebar"><strong>${s.answered}/${s.total} first answers recorded</strong><span>${scoreText}</span></div>${filters}${D.browseBySkill?skillControls(skills):''}${navigation}${D.masteryCheck?'':reportHTML}${questionsHTML}${D.masteryCheck?reportHTML:''}`;
  statusNote();
 }
 function redraw(){
  const y=window.scrollY,hadReport=Boolean($('#skill-results'));
  render();
  const reportPanel=$('#skill-results');
  if(!wrongOnly&&!hadReport&&reportPanel&&!$('#practice').hidden) reportPanel.scrollIntoView({block:'start',behavior:'smooth'});
  else window.scrollTo(0,y);
 }
 function remote(s){state=E.merge(state,s);save(false);redraw();}
 function updateView(focus) {
  const url = new URL(location.href);
  if (wrongOnly) url.searchParams.set('wrong', '1');
  else url.searchParams.delete('wrong');
  if (D.browseBySkill) {
   if (skillFilter) url.searchParams.set('skill', skillFilter);
   else url.searchParams.delete('skill');
   if (bySkill) url.searchParams.delete('order');
   else url.searchParams.set('order', 'hardest');
   if (url.hash.startsWith('#q-')) url.hash = '';
  }
  history.replaceState(null, '', url);
  render();
  $(focus)?.focus();
 }
 document.addEventListener('change',e=>{
  if(e.target.matches('#practice input[type=radio]'))selected.set(e.target.name,Number(e.target.value));
  if(D.browseBySkill&&e.target.id==='practice-skill'){
   skillFilter=skillKeys.has(e.target.value)?e.target.value:'';
   updateView('#practice-skill');
  }
 });
 document.addEventListener('click',e=>{
  const filter=e.target.closest('[data-practice-filter]');
  if(filter){
   wrongOnly=filter.dataset.practiceFilter==='wrong';
   updateView(`[data-practice-filter="${wrongOnly?'wrong':'all'}"]`);
  }
  const order=e.target.closest('[data-practice-order]');
  if(D.browseBySkill&&order){
   bySkill=order.dataset.practiceOrder==='skill';
   updateView(`[data-practice-order="${bySkill?'skill':'hardest'}"]`);
  }
 });
 document.addEventListener('submit',e=>{const f=e.target;if(!f.matches('#practice form[data-question]'))return;e.preventDefault();const id=f.dataset.question,input=f.querySelector('input:checked:not(:disabled)');if(!input){f.querySelector('.feedback').textContent='Choose a new answer first. No attempt used.';return;}if(E.submit(state,id,Number(input.value))){selected.delete(id);save();redraw();}});
 window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue)try{const s=JSON.parse(e.newValue);if(E.valid(s)){remote(s);void sync?.push();}}catch{}});
 $('#download').onclick=()=>{const complete=A.ready(state),body={course:D.title,...state,firstTryReport:E.stats(state),skills:complete?Object.fromEntries(Object.entries(D.skills).map(([key,name])=>[key,{name,...E.stats(state,key)}])):{status:'Finish the practice to show per-skill scores'},questionMap:D.ids.map((id,i)=>({id,number:i+1,prompt:D.questions[id].prompt,...(complete?{skill:D.questions[id].skill,focus:D.questions[id].focus}:{})}))},u=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=D.downloadName||'marco-2026-11-08-ma5-qr5-practice.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 render();if(!local){sync=S.create({getState:()=>state,onRemote:remote,onStatus(k,t){kind=k;status=t;statusNote();}});Promise.resolve(sync.start()).finally(()=>{ready=true;redraw();});}
})();
