const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const base = path.join(__dirname, 'sentences');
const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(base, 'practice.js'), 'utf8');
const text = 'tom saw a dog it hid under a tree. He called it. The dog followed him home.';
const example = 'Tom saw a dog under a tree.\nThe dog looked cold.\nTom called to it gently.\nThe dog followed him home.';
const reply = 'Score: 4.2 / 5\nLanguage use:\n- “tom saw a dog it hid” — put a period after “dog”.\n“He called it.” — name who he called. Try “Tom called to the dog”.\n- A third suggestion that should not show.\n5/5 example:\n' + example + '\n6/8 example:\nA separate model that should not show.';
const legacy = { id: 'legacy', question: '[Sentence Practice v1 clues-0 score]\nDraft:\nOlder scored writing.', reply: 'Score: 5.5/8', created_at: '2026-11-28T19:00:00Z' };
const older = { ...legacy, id: 'older', question: '[Sentence Practice v1 0 score]\nDraft:\nOlder prompt writing.' };
const typed = 'My real working copy, not the graded draft.';
const session = 'harry-meaning-ai:connection-v1';
const freshDraft = 'harry-sentence-practice-v2:draft:0';
const priorDraft = 'sentence-draft-clues-0';
const settle = async () => { for (let i = 0; i < 8; i++) await new Promise(resolve => setImmediate(resolve)); };
const response = (data, status = 200) => ({ ok: status === 200, status, json: async () => data });
function boot({ query = '', storage = {}, work, respond, moments = false } = {}) {
  const page = moments ? 'better-sentences' : 'sentences';
  const markup = moments ? fs.readFileSync(path.join(__dirname, page, 'index.html'), 'utf8') : html;
  const dom = new JSDOM(markup, { url: 'https://example.test/harry-writing/' + page + '/' + query, runScripts: 'outside-only' });
  const w = dom.window, d = w.document, byId = id => d.getElementById(id), calls = [];
  w.AbortSignal = AbortSignal;
  w.localStorage.setItem(session, 'fixture-token');
  for (const [key, value] of Object.entries(storage)) w.localStorage.setItem(key, value);
  w.fetch = async (url, options = {}) => {
    const action = new URL(url).searchParams.get('action'), body = options.body ? JSON.parse(options.body) : null;
    if (action === 'work') return work ? work() : response({ chats: [legacy, older] });
    calls.push(body);
    if (respond) return respond(body, calls.length);
    return response({ turn: { id: body.requestId, question: body.question, reply, created_at: '2026-11-29T19:00:00Z' } });
  };
  w.eval(script);
  const edit = value => { byId('draft').value = value; byId('draft').dispatchEvent(new w.Event('input')); };
  return { w, byId, calls, edit, close: () => w.close() };
}

test('fresh round starts blank and keeps both old prompt sets and the local draft accessible', async () => {
  const oldStorage = { [priorDraft]: 'Earlier unsubmitted writing.' };
  const t = boot({ storage: oldStorage });
  try {
    await settle();
    assert.equal(t.byId('draft').value, '');
    assert.equal(t.byId('history').hidden, true);
    assert.equal(t.byId('feedback').hidden, true);
    assert.equal(t.w.localStorage.getItem(priorDraft), oldStorage[priorDraft]);
    assert.equal(t.byId('archive-link').getAttribute('href'), '?set=archive');
  } finally { t.close(); }
  const archive = boot({ query: '?set=archive', storage: oldStorage });
  try {
    await settle();
    assert.equal(archive.byId('draft').value, oldStorage[priorDraft]);
    assert.equal(archive.byId('draft').readOnly, true);
    assert.equal(archive.byId('score').hidden, true);
    assert.match(archive.byId('history-list').textContent, /Older scored writing/);
    assert.equal(archive.byId('older-link').getAttribute('href'), '?set=previous');
  } finally { archive.close(); }
  const previous = boot({ query: '?set=previous' });
  try {
    await settle();
    assert.equal(previous.byId('draft').value, 'Older prompt writing.');
    assert.equal(previous.byId('score').hidden, true);
  } finally { previous.close(); }
});

test('one grading request shows a decimal score out of five and one highlighted language-use result with a 5/5 example', async () => {
  const t = boot();
  try {
    await settle();
    t.byId('score').click();
    assert.equal(t.calls.length, 0);
    t.edit(text);
    t.byId('score').click();
    await settle();
    assert.equal(t.calls.length, 1);
    assert.match(t.calls[0].question, /Grade only Grade 3 language use/);
    assert.match(t.calls[0].question, /Give grammar and spelling little weight\. Ignore minor slips\. Flag only obvious, easy fixes\./);
    assert.match(t.calls[0].question, /Deduct for grammar or spelling only when meaning is harder to follow/);
    assert.match(t.calls[0].question, /Score: X\.X\/5/);
    assert.match(t.calls[0].question, /5\/5 example:/);
    assert.equal(t.byId('score').textContent, 'AI grading & 5/5 example');
    assert.ok(t.calls[0].question.length - text.length + t.byId('draft').maxLength <= 2000);
    assert.equal(t.byId('score-value').textContent, '4.2/5');
    assert.equal(t.byId('language-list').children.length, 2);
    const highlights = ['“tom saw a dog it hid”', '“dog”', '“He called it.”'];
    assert.deepEqual(Array.from(t.byId('feedback').querySelectorAll('mark'), item => item.textContent), highlights);
    assert.equal(t.byId('example-text').textContent, example);
    assert.doesNotMatch(t.byId('feedback').textContent, /\d\/8 example|separate model|third suggestion/);
    assert.equal(t.byId('draft').value, text);
    assert.equal(t.w.localStorage.getItem(freshDraft), text);
    t.byId('score').click();
    await settle();
    assert.equal(t.calls.length, 1);
    t.edit(typed);
    assert.equal(t.byId('feedback').hidden, true);
    assert.deepEqual(Array.from(t.byId('history-list').querySelectorAll('mark'), item => item.textContent), highlights);
    assert.equal(t.w.localStorage.getItem(priorDraft), null);
    const selector = t.byId('topic');
    selector.value = '1'; selector.dispatchEvent(new t.w.Event('change'));
    assert.equal(t.byId('draft').value, '');
    selector.value = '0'; selector.dispatchEvent(new t.w.Event('change'));
    assert.equal(t.byId('draft').value, typed);
  } finally { t.close(); }
});

test('late online scores never replace a current draft typed during loading', async () => {
  let finish;
  const work = new Promise(resolve => { finish = resolve; });
  const online = { ...legacy, id: 'new', question: '[Sentence Practice v3 0 grade]\nDraft:\nOlder online text.', reply };
  const t = boot({ work: () => work });
  try {
    t.edit(typed);
    finish(response({ chats: [online] }));
    await settle();
    assert.equal(t.byId('draft').value, typed);
    assert.equal(t.w.localStorage.getItem(freshDraft), typed);
    assert.equal(t.byId('feedback').hidden, true);
    assert.match(t.byId('history-list').textContent, /Older online text/);
  } finally { t.close(); }
});

test('earlier attempts keep their scores and drafts while the same draft can be scored with the updated rubric', async () => {
  const eightPoint = {
    ...legacy,
    id: 'eight-point',
    question: '[Sentence Practice v2 0 grade]\nDraft:\n' + text,
    reply: 'Score: 6.1/8\nLanguage use:\n- “dog” — add a period.\n6/8 example:\n' + example,
  };
  const previousFivePoint = {
    ...legacy,
    id: 'five-point',
    question: '[Sentence Practice v3 0 grade]\nGrade only Grade 3 language use: sentence boundaries, punctuation, capitalization, clear wording and repetition.\nDraft:\n' + text,
    reply,
  };
  const perfectReply = 'Score: 5/5\nLanguage use:\n- The sentences are clear.\nDevelopment:\n- Add an adventure.\n5/5 example:\n' + example;
  const t = boot({
    storage: { 'harry-sentence-practice-v2:five-point-history': JSON.stringify([eightPoint, previousFivePoint]) },
    respond: body => response({ turn: { id: body.requestId, question: body.question, reply: perfectReply, created_at: '2026-11-29T19:00:00Z' } }),
  });
  try {
    await settle();
    assert.equal(t.byId('draft').value, text);
    assert.equal(t.byId('feedback').hidden, true);
    assert.match(t.byId('history-list').textContent, /6\.1\/8/);
    t.byId('score').click();
    await settle();
    assert.equal(t.calls.length, 1);
    assert.equal(t.byId('score-value').textContent, '5.0/5');
    assert.equal(t.byId('example-text').textContent, example);
    assert.equal(t.byId('language-list').textContent, 'The sentences are clear.');
    assert.match(t.byId('history-list').textContent, /6\.1\/8/);
    assert.match(t.byId('history-list').textContent, /4\.2\/5/);
  } finally { t.close(); }
});

test('network retries reuse the request ID and preserve the draft', async () => {
  const t = boot({ respond: (body, count) => count === 1 ? response({ error: 'Try again.' }, 503) :
    response({ turn: { id: body.requestId, question: body.question, reply, created_at: '2026-11-29T19:00:00Z' } }) });
  try {
    await settle();
    t.edit(text);
    t.byId('score').click();
    await settle();
    assert.equal(t.byId('status').textContent, 'Try again.');
    t.byId('score').click();
    await settle();
    assert.equal(t.calls[0].requestId, t.calls[1].requestId);
    assert.equal(t.byId('draft').value, text);
    assert.equal(t.byId('example-text').textContent, example);
  } finally { t.close(); }
});

test('one-moment practice highlights all three feedback categories and keeps its first score across a rewrite', async () => {
  const paragraph = 'The park fell quiet the swing moved. Milo jumped back. Milo stared at the chain. As the chain creaked his friend grabbed his hand. They stayed still.';
  const model = [
    'The park fell quiet.',
    'When the swing creaked, Milo jumped back.',
    'The chain scraped against the metal bar.',
    'Milo stared at the empty seat.',
    'His friend squeezed his hand.',
    'Neither of them moved.',
  ];
  const scoredTurns = [];
  const t = boot({
    moments: true,
    storage: { [freshDraft]: 'The four-sentence session has its own draft.' },
    respond: (body, count) => {
      const turn = {
        id: body.requestId,
        question: body.question,
        reply: [
          count === 1 ? 'Score: 3.6/5' : 'Score: 4.4/5',
          'Detail: “the swing moved” — What sound did you hear as it moved?',
          'Sentence variety:',
          '- “Milo stared” — Try starting sentence 4 with When.',
          'Language use:',
          '- “quiet the swing” — Put a period after “quiet”.',
          '- “As the chain creaked” — Add a comma after this opening.',
          '- An extra suggestion that should stay hidden.',
          '5/5 example:',
          ...model,
        ].join('\n'),
        created_at: new Date(Date.UTC(2026, 11, 3, 20, count)).toISOString(),
      };
      scoredTurns.push(turn);
      return response({ turn });
    },
  });
  try {
    await settle();
    const selector = t.byId('topic');
    assert.equal(selector.options.length, 10);
    assert.match(t.byId('moment-cue').textContent, /empty swing/);
    assert.equal(t.byId('moment-illustration').getAttribute('src'), 'illustrations/empty-swing.jpg');
    assert.match(t.byId('moment-illustration').alt, /empty swing/);
    assert.equal(t.byId('draft').value, '');
    t.edit(paragraph);
    t.byId('score').click();
    await settle();
    const gradeRequest = t.calls[0].question;
    assert.match(gradeRequest, /up to 2 points for concrete detail in one moment, 2 for natural sentence variety, and 1 for clear, complete sentences/);
    assert.match(gradeRequest, /Check periods, commas, run-ons/);
    assert.match(gradeRequest, /Score: X\.X\/5/);
    assert.ok(gradeRequest.length - paragraph.length + t.byId('draft').maxLength <= 2000);
    assert.equal(t.byId('first-try').textContent, 'First try · 3.6/5');
    assert.equal(t.byId('score-value').textContent, '3.6/5');
    assert.deepEqual(Array.from(t.byId('language-list').querySelectorAll('h3'), heading => heading.textContent),
      ['Detail', 'Sentence variety', 'Language use']);
    const highlights = ['“the swing moved”', '“Milo stared”', '“quiet the swing”', '“quiet”', '“As the chain creaked”'];
    assert.deepEqual(Array.from(t.byId('language-list').querySelectorAll('mark'), mark => mark.textContent), highlights);
    assert.doesNotMatch(t.byId('language-list').textContent, /extra suggestion/);
    assert.equal(t.byId('example').hidden, false);
    assert.equal(t.byId('example').open, false);
    assert.equal(t.byId('example-text').textContent, model.join(' '));

    t.edit(paragraph.replace('jumped back.', 'jumped back when the chain creaked.'));
    t.byId('score').click();
    await settle();
    assert.equal(t.byId('first-try').textContent, 'First try · 3.6/5');
    assert.equal(t.byId('score-value').textContent, '4.4/5');
    assert.equal(t.w.localStorage.getItem(freshDraft), 'The four-sentence session has its own draft.');
    selector.value = '4';
    selector.dispatchEvent(new t.w.Event('change'));
    assert.match(t.byId('moment-cue').textContent, /lunchbox/);
    assert.equal(t.byId('moment-illustration').getAttribute('src'), 'illustrations/squeaky-lunchbox.jpg');
    assert.match(t.byId('moment-illustration').alt, /lunchbox/);
    assert.equal(t.byId('first-try').hidden, true);
    assert.equal(t.byId('draft').value, '');
    selector.value = '9';
    selector.dispatchEvent(new t.w.Event('change'));
    assert.match(t.byId('moment-cue').textContent, /Snow slips from a low branch/);
    assert.equal(t.byId('moment-illustration').getAttribute('src'), 'illustrations/snow-branch.jpg');
    assert.equal(t.byId('first-try').hidden, true);
    assert.equal(t.byId('draft').value, '');
  } finally { t.close(); }

  const reloaded = boot({ moments: true, work: () => response({ chats: [legacy, ...scoredTurns] }) });
  try {
    await settle();
    assert.equal(reloaded.byId('first-try').textContent, 'First try · 3.6/5');
    assert.equal(reloaded.byId('score-value').textContent, '4.4/5');
    assert.equal(reloaded.byId('history-title').textContent, 'Saved attempts (2)');
    assert.match(reloaded.byId('history-list').textContent, /Language use/);
  } finally { reloaded.close(); }
});
