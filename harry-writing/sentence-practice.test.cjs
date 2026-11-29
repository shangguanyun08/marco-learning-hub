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
const reply = 'Score: 4.7/8\nLanguage use:\n- “tom saw a dog it hid” — put a period after “dog”.\n- Try “invented phrase” instead.\n- A third suggestion that should not show.\n6/8 example:\n' + example + '\n8/8 example:\nA separate model that should not show.';
const legacy = { id: 'legacy', question: '[Sentence Practice v1 clues-0 score]\nDraft:\nOlder scored writing.', reply: 'Score: 5.5/8', created_at: '2026-11-28T19:00:00Z' };
const older = { ...legacy, id: 'older', question: '[Sentence Practice v1 0 score]\nDraft:\nOlder prompt writing.' };
const typed = 'My real working copy, not the graded draft.';
const session = 'harry-meaning-ai:connection-v1';
const freshDraft = 'harry-sentence-practice-v2:draft:0';
const priorDraft = 'sentence-draft-clues-0';
const settle = async () => { for (let i = 0; i < 8; i++) await new Promise(resolve => setImmediate(resolve)); };
const response = (data, status = 200) => ({ ok: status === 200, status, json: async () => data });
function boot({ query = '', storage = {}, work, respond } = {}) {
  const dom = new JSDOM(html, { url: 'https://example.test/harry-writing/sentences/' + query, runScripts: 'outside-only' });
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

test('one grading request shows a decimal score, grounded highlights and only four 6/8 model sentences', async () => {
  const t = boot();
  try {
    await settle();
    t.byId('score').click();
    assert.equal(t.calls.length, 0);
    t.edit(text);
    t.byId('score').click();
    await settle();
    assert.equal(t.calls.length, 1);
    assert.match(t.calls[0].question, /language use only/);
    assert.match(t.calls[0].question, /6\/8 example:/);
    assert.ok(t.calls[0].question.length < 1000);
    assert.equal(t.byId('score-value').textContent, '4.7/8');
    assert.equal(t.byId('language-list').children.length, 2);
    assert.deepEqual(Array.from(t.byId('feedback').querySelectorAll('mark'), item => item.textContent), ['“tom saw a dog it hid”', '“dog”']);
    assert.equal(t.byId('example-text').textContent, example);
    assert.doesNotMatch(t.byId('feedback').textContent, /8\/8 example|separate model|third suggestion/);
    assert.equal(t.byId('draft').value, text);
    assert.equal(t.w.localStorage.getItem(freshDraft), text);
    t.byId('score').click();
    await settle();
    assert.equal(t.calls.length, 1);
    t.edit(typed);
    assert.equal(t.byId('feedback').hidden, true);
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
  const online = { ...legacy, id: 'new', question: '[Sentence Practice v2 0 grade]\nDraft:\nOlder online text.', reply };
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
