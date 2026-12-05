const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webcrypto } = require('node:crypto');
const { JSDOM } = require('jsdom');

const load = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const startTime = Date.parse('2026-12-02T02:00:00Z');
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXdcAAAAASUVORK5CYII=';
const makeForm = answer => Array.from({ length: 48 }, (_, index) => ({
  number: index + 1, diagram: png, choices: Array(5).fill(png), answer,
}));
const file = { version: 1, forms: { '04': makeForm('B'), '05': makeForm('D') } };
const accountKey = 'harry-nnat-timed:zozeck-v1:account-code';
const legacyKey = 'harry-nnat-timed:zozeck-v1:sync-code';
const stateKey = 'harry-nnat-timed:zozeck-v1:account-state';

async function open(t, initial = [], now = startTime, fetchQuestions = () => file, cloud) {
  const { window } = new JSDOM(load('index.html'), {
    url: cloud ? 'https://shangguanyun08.github.io/marco-learning-hub/harry-nnat/timed/' + (cloud.hash || '') :
      'https://practice.example/harry-nnat/timed/',
    runScripts: 'outside-only',
  });
  t.after(() => window.close());
  const document = window.document;
  const get = id => document.getElementById(id);
  const query = selector => document.querySelector(selector);
  let currentTime = now;
  window.Date.now = () => currentTime;
  window.crypto.randomUUID = () => webcrypto.randomUUID();
  window.TextEncoder = TextEncoder;
  window.TextDecoder = TextDecoder;
  window.AbortSignal = AbortSignal;
  Object.defineProperty(window.crypto, 'subtle', { value: webcrypto.subtle });
  window.HTMLElement.prototype.scrollIntoView = () => {};
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event('close')); };
  }
  window.fetch = async (url, options) => {
    if (url.startsWith('https://')) return cloud.fetch(url, options);
    assert.equal(url, 'zozeck-04-05.json');
    return { ok: true, json: fetchQuestions };
  };
  for (const [key, value] of initial) window.localStorage.setItem(key, value);
  if (cloud?.code) window.localStorage.setItem(accountKey, cloud.code);
  if (cloud?.state) window.sessionStorage.setItem(stateKey, cloud.state);
  window.eval(load('../sync.js'));
  window.eval(load('timed-online.js'));
  for (const script of ['test04-lessons.js', 'test05-lessons.js', 'picture-lessons.js', 'similar-puzzles.js', 'mistake-review.js']) {
    window.eval(load(script));
  }
  window.eval(load('timed.js'));
  await new Promise(resolve => setImmediate(resolve));
  return {
    document, get, query,
    text: id => get(id).textContent,
    saved: () => Object.entries(window.localStorage),
    fragment: () => window.location.hash,
    click: selector => query(selector).click(),
    focus: () => window.dispatchEvent(new window.Event('focus')),
    online: () => window.dispatchEvent(new window.Event('online')),
    setTime(value) {
      currentTime = value;
      document.dispatchEvent(new window.Event('visibilitychange'));
    },
  };
}

test('requires both image forms before enabling the tests', async t => {
  const missing = await open(t, [], startTime, () => ({ version: 1, forms: { '04': makeForm('B') } }));
  assert.equal(missing.query('.form-card button').disabled, true);
  assert.match(missing.text('pack-status'), /questions could not load/);
  assert.equal(missing.get('retry-pack').hidden, false);
  assert.equal(missing.get('clock-panel'), null);
});

test('untimed practice resumes after a delay with selections, flags, and crossing out intact', async t => {
  const page = await open(t);
  page.click('.form-card .primary');
  assert.equal(page.get('test-clock'), null);
  assert.equal(page.document.querySelectorAll('#number-grid button').length, 48);
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#choices .choice-row:nth-child(3) .eliminate');
  page.click('#flag');
  page.click('#next');
  page.click('#choices .choice-row:nth-child(3) .choice');
  assert.equal(page.text('test-progress'), 'First try 0/48 · 0 checked');
  assert.equal(page.get('feedback').hidden, true);

  const restored = await open(t, page.saved(), startTime + 2 * 24 * 60 * 60 * 1000);
  assert.match(restored.query('.form-card .primary').textContent, /Resume/);
  restored.click('.form-card .primary');
  assert.equal(restored.text('question-title'), 'Question 2 of 48');
  assert.equal(restored.query('#number-grid button').getAttribute('aria-label'), 'Question 1 · Selected · Flagged');
  restored.click('#previous');
  const crossedOut = restored.query('#choices .choice-row:nth-child(3) .eliminate');
  assert.equal(crossedOut.getAttribute('aria-pressed'), 'true');
  crossedOut.click();
  assert.equal(crossedOut.getAttribute('aria-pressed'), 'false');
  assert.equal(restored.query('#choices .choice-row:nth-child(2) .choice').getAttribute('aria-pressed'), 'true');
  restored.click('#check-answer');
  restored.click('#next');
  restored.click('#check-answer');
  restored.click('#choices .choice-row:nth-child(2) .choice');
  restored.click('#check-answer');
  restored.click('#finish');
  restored.click('#submit');
  assert.equal(restored.text('score-right'), '1/48');
  assert.equal(restored.text('score-wrong'), '1');
  assert.equal(restored.text('score-retry'), '1');
  assert.equal(restored.text('score-blank'), '46');
  restored.click('#review');
  assert.match(restored.text('feedback'), /First try B · Correct answer B/);
  assert.equal(restored.query('#choices .choice-row:nth-child(2) .choice').disabled, true);
});

test('a first miss enables one second try and the dashboard keeps the first-try score', async t => {
  const page = await open(t);
  page.click('#begin-test-04');
  page.click('#choices .choice-row:nth-child(1) .choice');
  page.click('#check-answer');
  assert.equal(page.get('check-answer').disabled, true);
  assert.equal(page.query('.choice.correct'), null);
  assert.equal(page.query('#number-grid button').getAttribute('aria-label'), 'Question 1 · Second try available');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  assert.match(page.text('feedback'), /Correct on your second try/);
  assert.equal(page.get('check-answer').hidden, true);
  assert.equal(page.text('test-progress'), 'First try 0/48 · 1 checked');
  page.click('#next');
  page.click('#choices .choice-row:nth-child(1) .choice');
  page.click('#check-answer');
  page.click('#choices .choice-row:nth-child(3) .choice');
  page.click('#check-answer');
  assert.match(page.text('feedback'), /correct answer is B/);
  assert.equal(page.query('#number-grid button:nth-child(2)').getAttribute('aria-label'), 'Question 2 · Missed both tries');
  assert.equal(page.get('check-answer').hidden, true);
  page.click('#finish');
  page.click('#submit');
  page.click('#other-test');
  assert.match(page.query('.form-card .card-score').textContent, /First try 0\/48 · 2 checked/);
});

test('early submission prompts about blanks and leaves the other test fresh', async t => {
  const page = await open(t);
  page.click('#begin-test-05');
  page.click('#choices .choice-row:nth-child(4) .choice');
  page.click('#check-answer');
  page.click('#finish');
  assert.equal(page.get('confirm').open, true);
  assert.match(page.text('confirm-note'), /47 unchecked/);
  page.click('#continue');
  assert.equal(page.get('confirm').open, false);
  page.click('#finish');
  page.click('#submit');
  assert.equal(page.text('results-title'), 'TEST-05 score');
  assert.equal(page.text('score-right'), '1/48');
  assert.match(page.text('result-save-status'), /saved on this browser/);
  page.click('#other-test');
  assert.equal(page.query('.form-card .primary').textContent, 'Start test');
  assert.equal(page.text('begin-test-05'), 'Retake test');
});

test('reset asks first and archives the selected attempt alongside earlier scores', async t => {
  const prefix = 'harry-nnat-timed:zozeck-v1:';
  const endedAt = startTime - 30 * 60 * 1000;
  const olderScore = { id: 'older', endedAt, answers: { 0: 'B' } };
  const active = { id: 'current', startedAt: startTime, deadline: startTime + 30 * 60 * 1000, position: 2, answers: { 0: 'A' }, flags: { 2: true } };
  const first = JSON.stringify({ active, history: [olderScore] });
  const other = JSON.stringify({ active: { ...active, id: 'other' }, history: [] });
  const retake = JSON.stringify({ active: { ...active, id: 'retake', position: 0, questionIndices: [0, 2] }, history: [] });
  const page = await open(t, [[prefix + '04', first], [prefix + '04-retake', retake], [prefix + '05', other]]);
  assert.ok(page.get('forms').nextElementSibling === page.get('reset-actions'));
  assert.deepEqual([...page.get('reset-actions').children].map(node => node.textContent), ['Reset TEST-04', 'Reset TEST-05']);
  assert.equal(page.text('begin-test-04-retake'), 'Resume test');
  page.click('#reset-actions button:first-child');
  assert.equal(page.get('reset-dialog').open, true);
  assert.equal(page.text('reset-title'), 'Reset TEST-04?');
  page.click('#keep-attempt');
  assert.equal(new Map(page.saved()).get(prefix + '04'), first);
  page.click('#reset-actions button:first-child');
  page.click('#reset-attempt');
  const saved = new Map(page.saved());
  assert.deepEqual(JSON.parse(saved.get(prefix + '04')), {
    active: null, history: [olderScore, { ...active, endedAt: startTime, reset: true }], pending: [],
    resets: { current: startTime },
  });
  assert.equal(saved.get(prefix + '05'), other);
  assert.equal(saved.get(prefix + '04-retake'), retake);
  assert.equal(page.text('begin-test-04'), 'Retake test');
  assert.equal(page.text('begin-test-05'), 'Resume test');
  assert.equal(page.get('reset-actions').children.length, 1);
  page.click('.attempt-history summary');
  assert.match(page.query('.attempt-history summary').textContent, /Attempt history \(2\)/);
  assert.match(page.query('.attempt-history button').textContent, /Reset · 1 answered/);
  page.click('.attempt-history button');
  assert.equal(page.text('results-title'), 'TEST-04 reset attempt');
  assert.match(page.text('result-timestamp'), /Reset Dec 1, 2026/);
  page.click('#other-test');
  page.click('#begin-test-04');
  assert.equal(page.get('test-clock'), null);
  assert.equal(page.text('question-title'), 'Question 1 of 48');
  assert.equal(page.text('test-progress'), 'First try 0/48 · 0 checked');
});

test('the ordinary public URL loads both complete tests in a fresh browser', async t => {
  const data = JSON.parse(load('zozeck-04-05.json'));
  assert.equal(data.forms['04'].length, 48);
  assert.equal(data.forms['05'].length, 48);
  const page = await open(t, [], startTime, () => data);
  assert.equal(page.get('begin-test-04').disabled, false);
  assert.equal(page.get('begin-test-05').disabled, false);
  assert.equal(page.get('begin-test-04-retake').disabled, true);
  assert.deepEqual([...page.document.querySelectorAll('#forms .form-card h2')].map(node => node.textContent),
    ['ZOZECK TEST-04', 'ZOZECK TEST-04 Retake', 'ZOZECK TEST-05']);
  assert.equal(page.get('clock-panel'), null);
  assert.equal(page.query('input[type="file"]'), null);
  assert.deepEqual(page.saved(), []);
});

test('retry loads the public questions after a failed request', async t => {
  let fail = true;
  const page = await open(t, [], startTime, () => {
    if (fail) throw Error('Unavailable');
    return file;
  });
  assert.equal(page.get('begin-test-04').disabled, true);
  fail = false;
  page.click('#retry-pack');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(page.get('begin-test-04').disabled, false);
  assert.equal(page.get('retry-pack').hidden, true);
});

function progressServer() {
  let stored = null;
  let available = true;
  return {
    clone: () => structuredClone(stored),
    setAvailable: value => { available = value; },
    async fetch(url, options) {
      assert.match(url, /appId=harry-nnat-2026-11-07-v1$/);
      if (!available) throw Error('Offline');
      if (options?.method !== 'POST') return {ok: true, json: async () => ({progress: structuredClone(stored)})};
      const {baseVersion, state} = JSON.parse(options.body);
      const accepted = (stored?.version ?? null) === baseVersion;
      if (accepted) stored = { version: (stored?.version || 0) + 1, state };
      return {ok: true, json: async () => ({accepted, progress: structuredClone(stored)})};
    },
  };
}

async function until(check) {
  for (let count = 0; count < 100; count++) {
    if (check()) return;
    await new Promise(resolve => setTimeout(resolve, 15));
  }
  assert.ok(check(), 'Expected the online update to reach the page');
}

test('older browser-only attempts migrate to untimed practice on another device with their selections intact', async t => {
  const server = progressServer();
  const code = '0123456789abcdef'.repeat(4);
  const prefix = 'harry-nnat-timed:zozeck-v1:04';
  const active = { id: 'existing-attempt', startedAt: startTime, deadline: startTime + 1800000,
    position: 1, answers: { 0: 'B' }, flags: { 1: true } };
  const first = await open(t, [[prefix, JSON.stringify({ active, history: [] })]], startTime + 60000, () => file,
    {code, fetch: server.fetch});
  await until(() => first.text('sync-status') === 'Synced online');
  const data = JSON.stringify(server.clone());
  assert.match(data, /ciphertext/);
  assert.doesNotMatch(data, /existing-attempt|answers.*B/);

  const second = await open(t, [], startTime + 40 * 60000, () => file, {code, fetch: server.fetch});
  await until(() => second.text('sync-status') === 'Synced online');
  assert.equal(second.text('begin-test-04'), 'Resume test');
  second.click('#begin-test-04');
  assert.equal(second.text('question-title'), 'Question 2 of 48');
  assert.equal(second.get('test-clock'), null);
  assert.equal(second.text('test-progress'), 'First try 0/48 · 0 checked');
  assert.match(second.text('flag'), /Flagged/);
  second.click('#choices .choice-row:nth-child(2) .choice');
  second.click('#check-answer');
  second.click('#previous');
  second.click('#check-answer');
  await until(() => second.text('sync-status') === 'Synced online');
  first.focus();
  await until(() => JSON.parse(new Map(first.saved()).get(prefix)).active.answers['1'] === 'B');
  second.click('#finish');
  second.click('#submit');
  await until(() => second.text('sync-status') === 'Synced online');
  first.focus();
  await until(() => first.text('begin-test-04') === 'Retake test');
  assert.match(first.query('.form-card').textContent, /2\/48/);
  await until(() => first.text('sync-status') === 'Synced online');
});

test('a synced reset cannot resurrect an older copy of the attempt', async t => {
  const server = progressServer();
  const code = 'fedcba9876543210'.repeat(4);
  const prefix = 'harry-nnat-timed:zozeck-v1:04';
  const active = { id: 'to-reset', startedAt: startTime, deadline: startTime + 1800000, position: 0, answers: {0:'A'}, flags: {} };
  const snapshot = [[prefix, JSON.stringify({active, history: []})]];
  const first = await open(t, snapshot, startTime + 4000, () => file, {code, fetch: server.fetch});
  await until(() => first.text('sync-status') === 'Synced online');
  first.click('#reset-actions button');
  first.click('#reset-attempt');
  await until(() => first.text('sync-status') === 'Synced online');
  const stale = await open(t, snapshot, startTime + 8000, () => file, {code, fetch: server.fetch});
  await until(() => stale.text('sync-status') === 'Synced online');
  assert.equal(stale.text('begin-test-04'), 'Start test');
  assert.equal(stale.get('reset-actions').hidden, true);
  assert.match(stale.query('.attempt-history button').textContent, /Reset · 1 answered/);
});

test('offline retakes sync separately with first and second tries after reconnecting', async t => {
  const server = progressServer();
  const code = 'acf040d94dbbe270'.repeat(4);
  const cloud = { code, fetch: server.fetch };
  const page = await open(t, [], startTime, () => file, cloud);
  await until(() => page.text('sync-status') === 'Synced online');
  server.setAvailable(false);

  page.click('#begin-test-04');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  page.click('#next');
  page.click('#choices .choice-row:nth-child(1) .choice');
  page.click('#check-answer');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  page.click('#number-grid button:nth-child(4)');
  page.click('#choices .choice-row:nth-child(4) .choice');
  page.click('#check-answer');
  page.click('#finish');
  page.click('#submit');
  page.click('#other-test');
  page.setTime(startTime + 1000);
  assert.equal(page.text('begin-test-04-retake'), 'Start retake');
  page.click('#begin-test-04-retake');
  assert.equal(page.text('test-title'), 'ZOZECK TEST-04 Retake');
  assert.equal(page.text('test-progress'), 'First try 0/2 · 0 checked');
  assert.deepEqual([...page.document.querySelectorAll('#number-grid button')].map(node => node.textContent), ['2', '4']);
  assert.equal(page.text('original-question'), 'Original TEST-04 question 2');
  page.click('#choices .choice-row:nth-child(1) .choice');
  page.click('#check-answer');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  page.click('#next');
  assert.equal(page.text('original-question'), 'Original TEST-04 question 4');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  page.click('#finish');
  page.click('#submit');
  await until(() => page.text('sync-status').startsWith('Not synced'));
  assert.match(page.text('result-save-status'), /saved on this browser/);
  assert.equal(server.clone(), null);

  server.setAvailable(true);
  page.online();
  await until(() => page.text('sync-status') === 'Synced online');
  assert.equal(page.text('result-save-status'), 'This attempt is saved online.');
  const peer = await open(t, [], startTime + 31 * 60 * 1000, () => file, cloud);
  await until(() => peer.text('sync-status') === 'Synced online');
  const original = peer.query('.attempt-history[data-form="04"] button');
  const retake = peer.query('.attempt-history[data-form="04-retake"] button');
  assert.match(original.textContent, /Finished · First try 1\/48/);
  assert.match(retake.textContent, /Finished · First try 1\/2/);
  retake.click();
  assert.equal(peer.text('score-retry'), '1');
  peer.click('#review');
  assert.match(peer.text('feedback'), /First try A · Second try B · Correct answer B/);
});

test('a retake starts from the latest original score and keeps its saved question list', async t => {
  const prefix = 'harry-nnat-timed:zozeck-v1:';
  const completed = (id, endedAt, answers) => ({ id, startedAt: endedAt - 60000, endedAt, answers, flags: {} });
  const old = completed('old', startTime - 120000, { 0: 'A' });
  const latest = completed('latest', startTime - 60000, { 0: 'B', 3: 'A', 7: 'C' });
  const source = JSON.stringify({ active: null, history: [old, latest] });
  const page = await open(t, [[prefix + '04', source]]);
  page.click('#begin-test-04-retake');
  assert.deepEqual([...page.document.querySelectorAll('#number-grid button')].map(node => node.textContent), ['4', '8']);
  page.click('#next');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  const newSource = completed('newest', startTime + 1000, { 16: 'D' });
  const reopened = await open(t, [...page.saved(), [prefix + '04', JSON.stringify({ active: null, history: [old, latest, newSource] })]],
    startTime + 2000);
  reopened.click('#begin-test-04-retake');
  assert.equal(reopened.text('original-question'), 'Original TEST-04 question 8');
  assert.equal(reopened.text('test-progress'), 'First try 1/2 · 1 checked');
  assert.deepEqual([...reopened.document.querySelectorAll('#number-grid button')].map(node => node.textContent), ['4', '8']);
});

test('the result receipt depends on server confirmation for that attempt', async t => {
  const server = progressServer();
  const code = '939342a6d551e81d'.repeat(4);
  let accept = () => {};
  const canWrite = new Promise(resolve => { accept = resolve; });
  let pending = false;
  const cloud = {
    code,
    async fetch(url, options) {
      if (options?.method === 'POST') {
        assert.equal(options.keepalive, true);
        pending = true;
        await canWrite;
      }
      return server.fetch(url, options);
    },
  };
  const page = await open(t, [], startTime, () => file, cloud);
  await until(() => page.text('sync-status') === 'Synced online');
  page.click('#begin-test-04');
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#check-answer');
  await until(() => pending);
  page.click('#finish');
  page.click('#submit');
  assert.equal(page.text('result-save-status'), 'Saving this attempt online…');
  accept();
  await until(() => page.text('result-save-status') === 'This attempt is saved online.');
  assert.equal(page.get('sign-in-sync').hidden, true);
});

test('family sign-in automatically imports old remote attempts and syncs them to a fresh device', async t => {
  const server = progressServer();
  const code = '53b7160a775329d8'.repeat(4);
  const legacy = '1'.repeat(64);
  const source = await open(t, [[legacyKey, legacy]], startTime, () => file, { fetch: server.fetch });
  await until(() => source.text('sync-status') === 'Sign in to sync across devices');
  source.click('#begin-test-05');
  source.click('#choices .choice-row:nth-child(4) .choice');
  source.click('#check-answer');
  source.click('#finish');
  source.click('#submit');
  await until(() => source.text('sync-status') === 'Sign in to sync across devices');

  const state = 'b0736bfb-3474-4c82-821d-13e7f23093ef';
  const hash = '#nnat-sync=' + code + '&state=' + state;
  const peer = await open(t, [[legacyKey, legacy]], startTime, () => file, { state, hash, fetch: server.fetch });
  await until(() => peer.text('sync-status') === 'Synced online');
  assert.equal(new Map(peer.saved()).get(accountKey), code);
  assert.equal(peer.fragment(), '');
  assert.match(peer.query('.attempt-history button').textContent, /Finished · First try 1\/48/);

  const fresh = await open(t, [], startTime, () => file, { state, hash, fetch: server.fetch });
  await until(() => fresh.text('sync-status') === 'Synced online');
  assert.match(fresh.query('.attempt-history button').textContent, /Finished · First try 1\/48/);
  assert.equal(fresh.get('sign-in-sync').hidden, true);
});

test('a fabricated sign-in return cannot switch the browser to another history', async t => {
  const server = progressServer();
  const fake = '#nnat-sync=' + '1'.repeat(64) + '&state=wrong-state';
  const publicPage = await open(t, [], startTime, () => file, { hash: fake, fetch: server.fetch });
  assert.equal(publicPage.text('sync-status'), 'Saved on this device');
  assert.equal(publicPage.fragment(), '');
  assert.equal(new Map(publicPage.saved()).has(accountKey), false);
  assert.equal(publicPage.get('sign-in-sync').hidden, false);
  assert.equal(publicPage.get('begin-test-04').disabled, false);
});

test('the wrong-only button shows first-try misses, and pictures wait until the question is resolved', async t => {
  const page = await open(t);
  page.click('#begin-test-04');
  const pick = (letter) => page.click(`#choices .choice-row:nth-child(${'ABCDE'.indexOf(letter) + 1}) .choice`);
  pick('B');
  page.click('#check-answer');
  page.click('#next');
  pick('A');
  page.click('#check-answer');
  assert.equal(page.get('picture-lesson').hidden, true);
  pick('B');
  page.click('#check-answer');
  assert.equal(page.get('picture-lesson').hidden, false);
  page.get('picture-lesson').open = true;
  page.get('picture-lesson').dispatchEvent(new page.document.defaultView.Event('toggle'));
  assert.equal(page.document.querySelectorAll('#picture-lesson .lesson-steps li').length, 3);

  page.click('#next');
  pick('C');
  page.click('#check-answer');
  page.click('#wrong-only');
  assert.deepEqual([...page.document.querySelectorAll('#number-grid button:not([hidden])')].map(node => node.textContent), ['2', '3']);
  page.click('#previous');
  assert.equal(page.text('question-title'), 'Question 2 of 48');
  page.click('#wrong-only');
  assert.equal(page.document.querySelectorAll('#number-grid button:not([hidden])').length, 48);
});

test('one-page mistake review includes only double misses from both tests and saves follow-up checks', async t => {
  const prefix = 'harry-nnat-timed:zozeck-v1:';
  const run = (id, checks) => ({ id, startedAt: startTime - 3000, endedAt: startTime - 100,
    practice: true, answers: {}, flags: {}, position: 0, checks });
  const tries = (a, b) => [a, b].filter(Boolean).map((choice, index) => ({ choice, at: startTime - 1500 + index }));
  const snapshots = [
    ['04', run('04-first', { 3: tries('A', 'C'), 4: tries('A', 'B'), 8: tries('C') })],
    ['04-retake', { ...run('04-redo', { 3: tries('A', 'C') }), questionIndices: [3] }],
    ['05', run('05-first', { 12: tries('A', 'B'), 14: tries('D') })],
  ].map(([form, attempt]) => [prefix + form, JSON.stringify({ active: null, history: [attempt] })]);
  const server = progressServer();
  const cloud = { code: '36be295cc3743097'.repeat(4), fetch: server.fetch };
  const page = await open(t, snapshots, startTime, () => file, cloud);
  await until(() => page.text('sync-status') === 'Synced online');
  page.click('#open-mistake-review');
  assert.deepEqual([...page.document.querySelectorAll('.mistake-card h2')].map(node => node.textContent),
    ['TEST-04 · Question 4', 'TEST-05 · Question 13']);
  assert.equal(page.document.querySelectorAll('.lesson-steps li').length, 6);
  assert.equal(page.document.querySelectorAll('.similar-practice').length, 2);
  const first = '.mistake-card:first-child';
  assert.equal(page.query(`${first} .mistake-explanation h3`).textContent, 'Review the original question');
  assert.equal(page.query(`${first} .similar-practice h3`).textContent, 'Try a new similar question');
  assert.match(page.query(`${first} .lesson-comparison > .lesson-choice-right figcaption`).textContent, /Correct answer · B/);
  const wrongPicks = page.document.querySelectorAll(`${first} .lesson-missed figcaption`);
  assert.deepEqual([...wrongPicks].map(caption => caption.textContent), ['×First try · A', '×Second try · C']);
  assert.equal(page.query(`${first} .similar-option.correct`), null);
  const answer = page.document.defaultView.NNATSimilarPuzzles.puzzle('04', 4).answer;
  const wrongIndex = answer === 'A' ? 2 : 1;
  const wrongOption = `${first} .similar-option:nth-child(${wrongIndex})`;
  page.click(wrongOption);
  page.click('.mistake-card:first-child .similar-practice .primary');
  assert.equal(page.text('mistake-progress'), '1 of 2 similar questions checked');
  assert.equal(page.query(`${wrongOption} .similar-option-status`).textContent, '× Incorrect');
  assert.equal(page.query(`${first} .similar-option.correct`), null);
  await until(() => page.text('sync-status') === 'Synced online');
  const reopened = await open(t, [], startTime + 5000, () => file, cloud);
  await until(() => reopened.text('sync-status') === 'Synced online');
  reopened.click('#open-mistake-review');
  assert.equal(reopened.text('mistake-progress'), '1 of 2 similar questions checked');
  assert.equal(reopened.query(`${wrongOption} .similar-option-status`).textContent, '× Incorrect');
  const answerIndex = 'ABCDE'.indexOf(answer) + 1;
  reopened.click(`${first} .similar-option:nth-child(${answerIndex})`);
  reopened.click(`${first} .similar-practice .primary`);
  assert.equal(reopened.query(`${first} .similar-option.correct .similar-option-status`).textContent, '✓ Correct');
});

test('every original item has three illustrated steps and a five-choice follow-up', async t => {
  const page = await open(t);
  const { NNATPictureLessons, NNATSimilarPuzzles } = page.document.defaultView;
  const pack = JSON.parse(load('zozeck-04-05.json')).forms;
  for (const [form, items] of Object.entries(pack)) {
    for (const item of items) {
      const label = `TEST-${form} question ${item.number}`;
      const guide = NNATPictureLessons.build(form, { ...item, index: item.number - 1 }, []);
      assert.equal(guide.querySelectorAll('.lesson-steps li').length, 3, label);
      assert.ok([...guide.querySelectorAll('figcaption')].every(node => node.textContent), label);
      assert.ok([...guide.querySelectorAll('.lesson-frame')].every(node => !node.style.aspectRatio.includes('NaN')), label);
      const exercise = NNATSimilarPuzzles.puzzle(form, item.number);
      assert.equal(exercise.choices.length, 5, label);
      assert.equal(new Set(exercise.choices.map(choice => choice.marks)).size, 5, label);
    }
  }
});
