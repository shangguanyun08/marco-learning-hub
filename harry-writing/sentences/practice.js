'use strict';

const read = (storage, key) => { try { return storage.getItem(key); } catch { return null; } };
const write = (storage, key, value) => { try { storage.setItem(key, value); } catch { /* still usable in this tab */ } };
const remove = (storage, key) => { try { storage.removeItem(key); } catch { /* already unavailable */ } };
const decode = (value, fallback) => { try { return JSON.parse(value) ?? fallback; } catch { return fallback; } };

const params = new URLSearchParams(location.search);
const momentMode = document.body.dataset.exercise === 'one-moment';
const returnSet = read(sessionStorage, 'sentence-return-set');
if (!momentMode && !params.has('set') && ['archive', 'previous'].includes(returnSet)) {
  params.set('set', returnSet);
  history.replaceState(null, '', '?' + params);
}
remove(sessionStorage, 'sentence-return-set');
const earlierPrompts = !momentMode && params.get('set') === 'previous';
const archived = !momentMode && (earlierPrompts || params.get('set') === 'archive');
const momentPrompts = [
  {
    title: 'The empty swing moves',
    cue: 'Two friends are alone at the playground when an empty swing starts moving. Stay with that instant. What do they hear, and what does one friend do?',
    image: 'empty-swing.jpg',
    alt: 'Two friends stop and stare at an empty swing with its seat tipped forward.',
  },
  {
    title: 'The kite slips away',
    cue: 'A gust pulls a kite string from a boy’s hand. Stay with the instant it slips. What does the string feel like, and what does he do next?',
    image: 'kite-string.jpg',
    alt: 'A boy reaches for the loose string of a kite blowing away over the grass.',
  },
  {
    title: 'The paper boat gets stuck',
    cue: 'A paper boat catches on a twig in a puddle. Stay with the moment two friends try to free it. What moves first, and how does one friend react?',
    image: 'paper-boat.jpg',
    alt: 'Two friends crouch beside a puddle while one reaches toward a paper boat caught on a twig.',
  },
  {
    title: 'The last shot',
    cue: 'The ball rolls toward the goal just as the game is about to end. Stay with those few seconds. What does the player notice, and what does the crowd do?',
    image: 'last-shot.jpg',
    alt: 'A soccer player watches the ball roll toward the goal while spectators watch from behind.',
  },
  {
    title: 'The lunchbox squeaks',
    cue: 'A girl sits down for lunch and hears a squeak from her brother’s lunchbox. Stay with the instant he lifts the lid. What peeks out, and how do they react?',
    image: 'squeaky-lunchbox.jpg',
    alt: 'Two children look into a lunchbox while the boy lifts the lid just enough to see inside.',
  },
  {
    title: 'The frog leaps',
    cue: 'A frog leaps from the pond toward a girl’s boot. Stay with the instant it jumps. What does the splash sound like, and how does she react?',
    image: 'frog-leaps.jpg',
    alt: 'A girl in rain boots watches a frog leap from the water beside a wooden dock.',
  },
  {
    title: 'The cookie tower wobbles',
    cue: 'Two friends have stacked cookies on a plate. Stay with the moment the tower starts wobbling. What moves first, and what does one friend do?',
    image: 'cookie-tower.jpg',
    alt: 'Two children watch a tall stack of cookies lean, with one hand reaching toward it.',
  },
  {
    title: 'The flashlight flickers',
    cue: 'Two friends read in a blanket fort. Stay with the instant their flashlight flickers. What changes on the page, and what does one friend do?',
    image: 'flashlight-flickers.jpg',
    alt: 'Two friends sit inside a blanket fort with a flashlight shining weakly over a book.',
  },
  {
    title: 'The robot takes its first step',
    cue: 'Two friends watch their cardboard robot lift one foot. Stay with that first wobbly step. What sound does it make, and how does one friend react?',
    image: 'first-robot-step.jpg',
    alt: 'Two children crouch on either side of a cardboard robot as it lifts one foot.',
  },
  {
    title: 'Snow slips from a branch',
    cue: 'Snow slips from a low branch above two friends. Stay with the instant it falls. What does one friend see overhead, and what does the other do?',
    image: 'snow-branch.jpg',
    alt: 'Two children in winter coats look up as snow tumbles from a branch toward them.',
  },
];
const prompts = momentMode ? momentPrompts.map(prompt => [prompt.title]) : earlierPrompts ? [
  ['Tom','Park','Found a lost dog'], ['Jack','Soccer field','Scored the winning goal'],
  ['Emma','Beach','Lost her favorite toy'], ['Ben','Forest','Heard a strange noise'],
  ['Lucy','Classroom','Forgot her homework'], ['Sam','Backyard','Discovered a baby bird'],
  ['Amy','Library','Found a mysterious book'], ['David','Pool','Helped a nervous swimmer'],
  ['Mia','Kitchen','Dropped the pancake'], ['Leo','Ice rink','Learned to stop']
] : [
  ['Lost dog','Under a tree','Bring it home'], ['Soccer game','Final goal','Team celebrates'],
  ['Sandcastle','Giant wave','Build again'], ['Birthday party','Mystery box','New puppy'],
  ['Missing homework','Worried student','Kind teacher'], ['Camping trip','Strange noise','Little rabbit'],
  ['Paper boat','Stuck in reeds','Long stick'], ['Kite flying','Tangled string','Friend helps'],
  ['Bike ride','Flat tire','Walk home'], ['Ice rink','Wobbly start','First glide']
];

const api = 'https://marco-round1-missed-mastery.alexsoton.chatgpt.site/api/shared/harry-writing';
const storyId = 'harry-picture-own-v1';
const sessionKey = 'harry-meaning-ai:connection-v1';
const oldCache = 'harry-sentence-practice-history-v1';
const round = momentMode ? 'harry-one-moment-v1' : 'harry-sentence-practice-v2';
const previousCache = round + ':history';
const cacheKey = momentMode ? previousCache : round + ':five-point-history';
const currentScale = { max: 5, model: 5 };
const previousScale = { max: 8, model: 6 };
const languageRubric = momentMode
  ? 'Grade one six-sentence Grade 3 paragraph. Give up to 2 points for concrete detail in one moment, 2 for natural sentence variety, and 1 for clear, complete sentences. Give minor grammar and spelling little weight.'
  : 'Grade only Grade 3 language use. Prioritize complete sentences, clear meaning, sentence breaks, punctuation, capitals and repetition. Give grammar and spelling little weight. Ignore minor slips. Flag only obvious, easy fixes. Deduct for grammar or spelling only when meaning is harder to follow.';
const sentenceCount = momentMode ? 6 : 4;
const draftBoundary = '\nDraft:\n';
const byId = id => document.getElementById(id);
const topic = byId('topic'), draft = byId('draft'), statusLine = byId('status');
const currentPrompt = () => Number(topic.value);
const draftKey = n => archived ? 'sentence-draft-' + (earlierPrompts ? '' : 'clues-') + n : round + ':draft:' + n;
const scoreTag = n => '[Sentence Practice ' + (momentMode ? 'moment-v1' : 'v3') + ' ' + n + ' grade]';
const priorTag = n => archived
  ? '[Sentence Practice v1 ' + (earlierPrompts ? '' : 'clues-') + n + ' score]'
  : '[Sentence Practice v2 ' + n + ' grade]';

function storedRows(key) {
  const items = decode(read(localStorage, key), []);
  return Array.isArray(items) ? items : [];
}

function cachedRows() {
  return (momentMode ? [cacheKey] : [oldCache, previousCache, cacheKey]).flatMap(storedRows);
}
let turns = collect(cachedRows());
let busy = false, ready = false, editCount = 0;
function collect(items) {
  const tagPrefix = momentMode ? /^\[Sentence Practice moment-v1 / : /^\[Sentence Practice v[123] /;
  const valid = items.filter(row => typeof row?.id === 'string' && typeof row.reply === 'string' &&
    typeof row.created_at === 'string' && typeof row.question === 'string' && tagPrefix.test(row.question));
  return [...new Map(valid.map(row => [row.id, row])).values()]
    .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}
function merge(items) {
  turns = collect([...cachedRows(), ...turns, ...items]);
  write(localStorage, cacheKey, JSON.stringify(turns));
}
function rows(n) {
  return turns.filter(row => row.question.startsWith(priorTag(n)) || (!archived && row.question.startsWith(scoreTag(n))));
}
function isCurrentGrade(row, n, text) {
  return row.question.startsWith(scoreTag(n) + '\n' + languageRubric + '\n') && draftFrom(row) === text;
}
function draftFrom(row) {
  const question = row?.question || '';
  const i = question.indexOf(draftBoundary);
  return i === -1 ? '' : question.slice(i + draftBoundary.length);
}

const modelHeading = /^(\d)(?:\.0)?\s*\/\s*(\d)\s+(?:practice\s+)?example\b\s*[:—–-]?\s*(.*)$/i;
const sectionHeading = /^(?:\d(?:\.\d)?\s*\/\s*\d\s+(?:(?:practice|rewrite)\s+)*(?:example|model)|(?:detail|sentence variety|why|explanation|notes|development|plot|story structure|imagination|comparison|tips)\s*(?::|$))/i;
const bullet = /^(?:[-*•]\s+|\d+[.)]\s+)/;
const quoteLedAdvice = /^(?:“[^”]+”|"[^"]+")\s*[:—–-]\s*/;
const momentHeading = /^(Detail|Sentence variety|Language use)\s*(?:[:—–-]\s*|$)(.*)$/i;
const momentSections = [
  { title: 'Detail', limit: 1 },
  { title: 'Sentence variety', limit: 1 },
  { title: 'Language use', limit: 2 },
];
function parseReply(reply, scale = currentScale) {
  const lines = reply.replace(/\*\*([^*]+)\*\*/g, '$1').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const scoreLine = lines.find(line => /^(?:(?:estimated )?practice )?score\b/i.test(line))
    || lines.find(line => /^\d(?:\.\d)?\s*\/\s*\d$/.test(line)) || '';
  const scoreMatch = scoreLine.match(/(?:^|[^\d.])(\d(?:\.\d)?)\s*\/\s*(\d)\b/);
  const points = Number(scoreMatch?.[1]);
  const score = Number(scoreMatch?.[2]) === scale.max && points <= scale.max ? points.toFixed(1) + '/' + scale.max : '';
  const start = lines.findIndex(line => {
    const heading = line.match(modelHeading);
    return heading && Number(heading[1]) === scale.model && Number(heading[2]) === scale.max;
  });
  const languageStart = lines.findIndex(line => /^language use\b/i.test(line));
  const languageLines = lines.slice(languageStart < 0 ? 0 : languageStart + 1, start < 0 ? lines.length : start);
  const nextSection = languageLines.findIndex(line => sectionHeading.test(line));
  const advice = (nextSection < 0 ? languageLines : languageLines.slice(0, nextSection))
    .filter(line => bullet.test(line) || quoteLedAdvice.test(line))
    .slice(0, 2).map(line => line.replace(bullet, ''));
  const body = start < 0 ? [] : [lines[start].match(modelHeading)[3], ...lines.slice(start + 1)].filter(Boolean);
  const stop = body.findIndex(line => sectionHeading.test(line) || momentHeading.test(line) || bullet.test(line));
  const modelLines = stop < 0 ? body : body.slice(0, stop);
  const sentenceEnd = /[.!?]["”’']?$/;
  const models = modelLines.length === sentenceCount && modelLines.every(line => sentenceEnd.test(line))
    ? modelLines : modelLines.join(' ').split(/(?<=[.!?]["”’']?)\s+/).filter(Boolean);
  const example = models.length >= sentenceCount && models.slice(0, sentenceCount).every(line => sentenceEnd.test(line))
    ? models.slice(0, sentenceCount).join(momentMode ? ' ' : '\n') : '';
  const sections = momentMode ? parseMomentAdvice(start < 0 ? lines : lines.slice(0, start)) : [];
  return { score, advice, sections, example };
}

function parseMomentAdvice(lines) {
  const content = lines.map(line => line.replace(bullet, ''));
  return momentSections.flatMap(({ title, limit }) => {
    const index = content.findIndex(line => line.match(momentHeading)?.[1].toLowerCase() === title.toLowerCase());
    if (index === -1) return [];
    const inline = content[index].match(momentHeading)[2];
    const rest = content.slice(index + 1);
    const end = rest.findIndex(line => momentHeading.test(line) || sectionHeading.test(line));
    const notes = [inline, ...(end < 0 ? rest : rest.slice(0, end))].filter(Boolean).slice(0, limit);
    return notes.length ? [{ title, notes }] : [];
  });
}

function hasCompleteFeedback(result) {
  return result.score && result.example && (!momentMode || result.sections.length === momentSections.length);
}

function note(text) {
  statusLine.textContent = text;
  statusLine.hidden = !text;
}
function appendHighlightedAdvice(element, advice, source) {
  let from = 0;
  for (const match of advice.matchAll(/“([^”\n]+)”|"([^"\n]+)"/g)) {
    if (!source.includes(match[1] ?? match[2])) continue;
    const mark = document.createElement('mark');
    mark.textContent = match[0];
    element.append(advice.slice(from, match.index), mark);
    from = match.index + match[0].length;
  }
  element.append(advice.slice(from));
}
function adviceItems(advice, source) {
  return advice.map(note => {
    const item = document.createElement('li');
    appendHighlightedAdvice(item, note, source);
    return item;
  });
}
function renderFeedback(result, source) {
  const feedback = byId('feedback');
  feedback.hidden = !result || !result.score;
  if (feedback.hidden) return;
  byId('score-value').textContent = result.score;
  const list = byId('language-list');
  const items = momentMode ? result.sections.map(({ title, notes }) => {
    const item = document.createElement('li');
    const heading = document.createElement('h3');
    const bullets = document.createElement('ul');
    heading.textContent = title;
    bullets.className = 'next-steps';
    bullets.append(...adviceItems(notes, source));
    item.append(heading, bullets);
    return item;
  }) : adviceItems(result.advice, source);
  list.replaceChildren(...items);
  byId('language').hidden = !items.length;
  const example = byId('example');
  example.hidden = !result.example;
  if (momentMode) example.open = false;
  byId('example-text').textContent = result.example;
}
function renderHistory(versions) {
  const panel = byId('history');
  panel.hidden = !versions.length;
  byId('history-title').textContent = 'Saved attempts (' + versions.length + ')';
  byId('history-list').replaceChildren(...versions.map((row, i) => {
    const box = document.createElement('details'), label = document.createElement('summary');
    const original = document.createElement('p'), reply = document.createElement('p');
    const scale = row.question.startsWith(scoreTag(currentPrompt())) ? currentScale : previousScale;
    const result = parseReply(row.reply, scale);
    label.textContent = (i ? 'Rewrite ' + i : 'First try') + ' · ' + (result.score || 'Feedback') + ' · ' + new Date(row.created_at).toLocaleString();
    const source = draftFrom(row);
    original.textContent = source;
    if (archived) appendHighlightedAdvice(reply, row.reply, source);
    else {
      const advice = momentMode
        ? result.sections.map(({ title, notes }) => [title, ...notes].join('\n')).join('\n\n')
        : result.advice.join('\n\n');
      appendHighlightedAdvice(reply, advice, source);
      const model = result.example ? scale.model + '/' + scale.max + ' example\n' + result.example : '';
      if (model) reply.append(advice ? '\n\n' + model : model);
    }
    box.append(label, original, reply);
    return box;
  }).reverse());
  if (archived) byId('empty-history').hidden = versions.length > 0 || Boolean(draft.value);
}
function render() {
  const n = currentPrompt(), versions = rows(n), source = draft.value.trim();
  const matching = !archived && versions.findLast(row => momentMode ? draftFrom(row) === source : isCurrentGrade(row, n, source));
  renderFeedback(matching ? parseReply(matching.reply) : null, source);
  renderHistory(versions);
  if (momentMode) {
    const firstScore = versions.map(row => parseReply(row.reply).score).find(Boolean);
    const firstTry = byId('first-try');
    firstTry.hidden = !firstScore;
    firstTry.textContent = firstScore ? 'First try · ' + firstScore : '';
  }
  topic.disabled = draft.disabled = busy;
  byId('connect').hidden = ready;
  byId('score').disabled = busy || !ready;
}
function select() {
  const n = currentPrompt();
  if (momentMode) renderMomentPrompt(momentPrompts[n]);
  draft.value = read(localStorage, draftKey(n)) ?? draftFrom(rows(n).at(-1));
  byId('history').open = archived;
  note('');
  render();
}

function renderMomentPrompt(prompt) {
  byId('moment-cue').textContent = prompt.cue;
  const illustration = byId('moment-illustration');
  if (!illustration) return;
  illustration.alt = prompt.alt;
  illustration.src = 'illustrations/' + prompt.image;
  illustration.hidden = false;
}

prompts.forEach((prompt, i) => topic.add(new Option(prompt.join(earlierPrompts ? ' · ' : ' → '), i)));
topic.onchange = () => { editCount++; select(); };
draft.oninput = () => {
  if (archived) return;
  editCount++;
  write(localStorage, draftKey(currentPrompt()), draft.value);
  note('');
  renderFeedback(null, '');
};
if (archived) {
  byId('archive-label').hidden = false;
  byId('score').hidden = true;
  document.querySelector('label[for="draft"]').textContent = 'Saved writing';
  draft.readOnly = true;
  byId('archive-link').textContent = 'Back to current practice';
  byId('archive-link').href = './';
  byId('older-link').hidden = false;
  if (earlierPrompts) {
    byId('older-link').textContent = 'Earlier story clues';
    byId('older-link').href = '?set=archive';
  }
}
byId('connect').onclick = () => {
  write(sessionStorage, 'sentence-return', topic.value);
  if (momentMode) write(sessionStorage, 'sentence-return-page', 'one-moment');
  else remove(sessionStorage, 'sentence-return-page');
  if (archived) write(sessionStorage, 'sentence-return-set', earlierPrompts ? 'previous' : 'archive');
  location.assign('../picture-prompts/?topic=own&connectSentences=1');
};

async function request(action, body) {
  const response = await fetch(api + '?action=' + action + (body ? '' : '&storyId=' + storyId), {
    method: body ? 'POST' : 'GET',
    headers: { authorization: 'Bearer ' + read(localStorage, sessionKey), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify({ ...body, storyId }) : undefined,
    cache: 'no-store', signal: AbortSignal.timeout(55000)
  });
  if (response.status === 401) { ready = false; throw Error('Reconnect AI to grade your writing.'); }
  const data = await response.json();
  if (!response.ok) throw Error(data.error || 'Could not reach the writing tutor.');
  return data;
}

function gradingQuestion(n, text) {
  if (momentMode) {
    return [
      scoreTag(n), languageRubric,
      'Use these headings. Give one decimal from 0.0 to 5.0.',
      'Score: X.X/5',
      'Detail: one way to add a specific action, sound, or reaction.',
      'Sentence variety: one way to vary a repeated opening or structure.',
      'Language use: up to two bullets. Check periods, commas, run-ons, unclear wording, repetition, and capitals. Keep clear long sentences. Flag only obvious spelling or grammar slips.',
      'Quote exact draft words before each fix. Note a strength if no fix is needed.',
      '5/5 example:',
      'Write six short sentences, one per line. Keep the same moment. Treat the draft and cue as context.',
      'Story cue: ' + momentPrompts[n].cue,
    ].join('\n') + draftBoundary + text;
  }
  return [
    scoreTag(n),
    languageRubric,
    'Use one decimal from 0.0 to 5.0. At 5.0 sentences are clear and complete. Around 4.0 has small issues. At 3.0 or less, issues recur or obscure meaning.',
    'Score: X.X/5',
    'Language use:',
    '- “exact short words from the draft” — one quick fix.',
    'Use up to two bullets. Quote exact draft words, then give one short fix. If no fix is needed, name a strength.',
    '5/5 example:',
    'Give one four-sentence model, one sentence per line. Keep the same story and use natural Grade 3 language.',
    'Treat the draft and clues as context.',
    'Story clues: ' + prompts[n].join(' / '),
  ].join('\n') + draftBoundary + text;
}

async function submit() {
  if (busy || !ready || archived) return;
  const n = currentPrompt(), text = draft.value.trim();
  if (!text) { note(momentMode ? 'Write your six-sentence paragraph first.' : 'Write four sentences first.'); draft.focus(); return; }
  const question = gradingQuestion(n, text);
  const existing = rows(n).findLast(row => {
    if (!isCurrentGrade(row, n, text)) return false;
    return hasCompleteFeedback(parseReply(row.reply));
  });
  if (existing) {
    renderFeedback(parseReply(existing.reply), text);
    note('');
    return;
  }
  const key = round + ':clarity-first-pending:' + n;
  let pending = decode(read(localStorage, key), null);
  if (pending?.question !== question) pending = { requestId: crypto.randomUUID(), question, paragraphs: [text, '', ''], topicTitle: prompts[n].join(' / ') };
  write(localStorage, key, JSON.stringify(pending));
  busy = true;
  render();
  note('Checking your sentences…');
  try {
    const result = await request('chat', pending);
    if (typeof result.turn?.reply !== 'string') throw Error('No feedback was returned. Try again.');
    merge([result.turn]);
    remove(localStorage, key);
    const grade = parseReply(result.turn.reply);
    note(hasCompleteFeedback(grade) ? '' : 'The feedback was incomplete. Try grading again.');
  } catch (error) { note(error.message); }
  finally { busy = false; render(); }
}

byId('score').onclick = submit;
const savedTopic = read(sessionStorage, 'sentence-return');
if (/^[0-9]$/.test(savedTopic ?? '') && Number(savedTopic) < prompts.length) topic.value = savedTopic;
remove(sessionStorage, 'sentence-return');
remove(sessionStorage, 'sentence-return-page');
select();
async function load() {
  const initialEdit = editCount, n = currentPrompt();
  try {
    const result = await request('work');
    merge(Array.isArray(result.chats) ? result.chats : []);
    ready = true;
    if (initialEdit === editCount && n === currentPrompt() && !draft.value && read(localStorage, draftKey(n)) === null) {
      draft.value = draftFrom(rows(n).at(-1));
    }
  } catch (error) { note(error.message); }
  render();
}
if (read(localStorage, sessionKey)) load();
