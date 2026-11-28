'use strict';
const previousSet = new URLSearchParams(location.search).get('set') === 'previous';
const prompts = previousSet ? [
  ['Tom','Park','Found a lost dog'], ['Jack','Soccer field','Scored the winning goal'],
  ['Emma','Beach','Lost her favorite toy'], ['Ben','Forest','Heard a strange noise'],
  ['Lucy','Classroom','Forgot her homework'], ['Sam','Backyard','Discovered a baby bird'],
  ['Amy','Library','Found a mysterious book'], ['David','Pool','Helped a nervous swimmer'],
  ['Mia','Kitchen','Dropped the pancake'], ['Leo','Ice rink','Learned to stop']
] : [
  ["Lost dog","Under a tree","Bring it home"],
  ["Soccer game","Final goal","Team celebrates"],
  ["Sandcastle","Giant wave","Build again"],
  ["Birthday party","Mystery box","New puppy"],
  ["Missing homework","Worried student","Kind teacher"],
  ["Camping trip","Strange noise","Little rabbit"],
  ["Paper boat","Stuck in reeds","Long stick"],
  ["Kite flying","Tangled string","Friend helps"],
  ["Bike ride","Flat tire","Walk home"],
  ["Ice rink","Wobbly start","First glide"]
];
const separator = previousSet ? ' · ' : ' → ';
const setKey = previousSet ? '' : 'clues-';
const api = 'https://marco-round1-missed-mastery.alexsoton.chatgpt.site/api/shared/harry-writing';
const storyId = 'harry-picture-own-v1';
const sessionKey = 'harry-meaning-ai:connection-v1';
const prefix = '[Sentence Practice v1 ';
const byId = id => document.getElementById(id);
const topic = byId('topic'), draft = byId('draft'), statusLine = byId('status');
const cacheKey = 'harry-sentence-practice-history-v1';
let turns = JSON.parse(localStorage.getItem(cacheKey) || '[]');
let busy = false, ready = false;
const number = () => Number(topic.value);
const tag = (n, type) => prefix + setKey + n + ' ' + type + ']';
const rows = (n,type) => turns.filter(row => row.question.startsWith(tag(n,type)));
const scoreOf = row => {
  const match = row.reply.match(/(?:^|\n)[^\n\d]{0,24}([0-7](?:\.\d)?|8(?:\.0)?)\s*\/\s*8\b/i);
  return match ? Number(match[1]).toFixed(1) + '/8' : 'See feedback';
};
function merge(items) {
  const records = new Map(turns.map(row => [row.id,row]));
  for (const row of items) if (row.question.startsWith(prefix)) records.set(row.id,row);
  turns = [...records.values()].sort((a,b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  localStorage.setItem(cacheKey,JSON.stringify(turns));
}
function render() {
  const n = number(), versions = rows(n,'score'), first = versions[0];
  byId('clues').textContent = prompts[n].join(separator);
  byId('first').textContent = 'Independent first try · ' + (first ? scoreOf(first) : 'Awaiting score');
  const scores = prompts.map((_,i) => rows(i,'score')[0]).filter(Boolean).map(scoreOf).map(parseFloat).filter(Number.isFinite);
  byId('overall').textContent = scores.length ? 'First-try average · ' + (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) + '/8 across ' + scores.length + ' prompts' : '10 prompts available';
  topic.disabled = draft.disabled = busy;
  byId('connect').hidden = ready;
  byId('score').textContent = first ? 'Score my assisted rewrite' : 'Score my first try';
  byId('score').disabled = busy || !ready;
  byId('example').disabled = busy || !ready || !first;
  const history = byId('history'); history.replaceChildren();
  versions.forEach((row,i) => {
    const box = document.createElement('details'), label = document.createElement('summary'), body = document.createElement('p');
    label.textContent = (i ? 'Assisted rewrite ' + i : 'Independent first try') + ' · ' + scoreOf(row) + ' · ' + new Date(row.created_at).toLocaleDateString();
    body.textContent = row.question.split('\nDraft:\n').slice(1).join('\nDraft:\n') + '\n\n' + row.reply;
    box.open = i === versions.length-1; box.append(label,body); history.append(box);
  });
}
function select() {
  draft.value = localStorage.getItem('sentence-draft-'+setKey+number()) ?? rows(number(),'score').at(-1)?.question.split('\nDraft:\n').slice(1).join('\nDraft:\n') ?? '';
  byId('exampleText').textContent = ''; statusLine.textContent = ''; render();
}
prompts.forEach((p,i) => topic.add(new Option((i+1)+'. '+p.join(separator),i)));
topic.onchange = select;
draft.oninput = () => localStorage.setItem('sentence-draft-'+setKey+number(),draft.value);
byId('connect').onclick = () => {
  sessionStorage.setItem('sentence-return',topic.value);
  location.assign('../picture-prompts/?topic=own&connectSentences=1');
};
async function request(action,body) {
  const res = await fetch(api+'?action='+action+(body?'':'&storyId='+storyId),{
    method:body?'POST':'GET',headers:{authorization:'Bearer '+localStorage.getItem(sessionKey),...(body?{'content-type':'application/json'}:{})},
    body:body?JSON.stringify({...body,storyId}):undefined,cache:'no-store',signal:AbortSignal.timeout(55000)
  });
  if(res.status===401){ready=false;throw Error('Please reconnect AI to score your writing.');}
  const data=await res.json(); if(!res.ok)throw Error(data.error || 'Could not reach the writing tutor.');return data;
}
async function submit(type) {
  if(busy || !ready)return;
  const n=number(), text=draft.value.trim(), versions=rows(n,'score');
  if(!text){statusLine.textContent='Write four sentences first.';return;}
  if(type==='score' && versions.some(row=>row.question.endsWith('\nDraft:\n'+text))){statusLine.textContent='This version is already scored. Edit your sentences for another try.';return;}
  const rubric='Grade 3 language use only: punctuation, sentence boundaries and clarity, and varied sentence structures. Long clear sentences are fine. Use a decimal practice scale out of 8: around 3.5 for frequent errors, 5.5–6.0 for strong independent work, 8.0 for exemplary control. Do not score story development. ';
  const instruction=type==='score'?'Start with Score: X.X/8 on a separate line. Give brief evidence and one self-edit suggestion. Leave the rewriting to Harry.':'Give a four-sentence 8.0/8 model for this prompt and explain why. Illustrate how 3.5 and 6.0 differ with short rated examples.';
  const question=tag(n,type)+' '+rubric+instruction+' Prompt: '+prompts[n].join(' / ')+'\nDraft:\n'+text;
  const existing=rows(n,type).find(row=>row.question===question);
  if(existing){byId('exampleText').textContent=existing.reply;return;}
  const key='sentence-pending-'+setKey+n+'-'+type;
  let pending=JSON.parse(localStorage.getItem(key)||'null');
  if(pending?.question!==question)pending={requestId:crypto.randomUUID(),question,paragraphs:[text,'',''],topicTitle:prompts[n].join(' / ')};
  localStorage.setItem(key,JSON.stringify(pending));busy=true;render();statusLine.textContent='Reading your sentences…';
  try{const result=await request('chat',pending);merge([result.turn]);localStorage.removeItem(key);if(type==='example')byId('exampleText').textContent=result.turn.reply;statusLine.textContent='Saved.';}
  catch(e){statusLine.textContent=e.message;}finally{busy=false;render();}
}
byId('score').onclick=()=>submit('score'); byId('example').onclick=()=>submit('example');
const archive = byId('previous');
if (archive && previousSet) { archive.textContent = 'Open story clues'; archive.href = './'; }
const savedTopic=sessionStorage.getItem('sentence-return');
if(savedTopic!==null){topic.value=savedTopic;sessionStorage.removeItem('sentence-return');}
select();
async function load(){try{merge((await request('work')).chats||[]);ready=true;select();}catch(e){statusLine.textContent=e.message;}render();}
if(localStorage.getItem(sessionKey))load();
