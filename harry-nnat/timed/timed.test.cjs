const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCipheriv, randomBytes, webcrypto } = require('node:crypto');
const { JSDOM } = require('jsdom');

const load = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const startTime = Date.parse('2026-12-02T02:00:00Z');
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXdcAAAAASUVORK5CYII=';
const makeForm = answer => Array.from({ length: 48 }, (_, index) => ({
  number: index + 1, diagram: png, choices: Array(5).fill(png), answer,
}));
const file = { version: 1, forms: { '04': makeForm('B'), '05': makeForm('D') } };

async function open(t, initial = [], now = startTime, imported = file, privateLink) {
  const { window } = new JSDOM(load('index.html'), {
    url: 'https://practice.example/harry-nnat/timed/' + (privateLink?.hash || ''),
    runScripts: 'outside-only',
  });
  t.after(() => window.close());
  const document = window.document;
  const get = id => document.getElementById(id);
  const query = selector => document.querySelector(selector);
  let currentTime = now;
  window.Date.now = () => currentTime;
  window.crypto.randomUUID = () => `attempt-at-${currentTime}`;
  window.HTMLElement.prototype.scrollIntoView = () => {};
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event('close')); };
  }
  if (privateLink) {
    window.TextDecoder = TextDecoder;
    Object.defineProperty(window.crypto, 'subtle', { value: webcrypto.subtle });
    window.fetch = async url => {
      assert.equal(url, 'zozeck-04-05.pack');
      return new Response(privateLink.payload);
    };
  }
  for (const [key, value] of initial) window.localStorage.setItem(key, value);
  window.eval(load('timed.js'));
  if (imported) {
    Object.defineProperty(get('pack'), 'files', {
      value: [{ size: 1, text: async () => JSON.stringify(imported) }],
    });
    get('pack').dispatchEvent(new window.Event('change'));
    await new Promise(resolve => setImmediate(resolve));
  }
  return {
    document, get, query,
    text: id => get(id).textContent,
    saved: () => Object.entries(window.localStorage),
    click: selector => query(selector).click(),
    setTime(value) {
      currentTime = value;
      document.dispatchEvent(new window.Event('visibilitychange'));
    },
  };
}

test('requires two complete verified image forms before enabling the timer', async t => {
  const missing = await open(t, [], startTime, { version: 1, forms: { '04': makeForm('B') } });
  assert.equal(missing.query('.form-card button').disabled, true);
  assert.match(missing.text('pack-status'), /Choose the ZOZECK/);
  assert.equal(missing.get('clock-panel').hidden, true);
});

test('reload resumes at the same question and deadline, then the timer scores the saved answers', async t => {
  const page = await open(t);
  page.click('.form-card .primary');
  assert.equal(page.text('test-clock'), '30:00');
  assert.equal(page.document.querySelectorAll('#number-grid button').length, 48);
  page.click('#choices .choice-row:nth-child(2) .choice');
  page.click('#choices .choice-row:nth-child(3) .eliminate');
  page.click('#flag');
  page.click('#next');
  page.click('#choices .choice-row:nth-child(3) .choice');
  assert.equal(page.text('test-progress'), '2 of 48 answered');
  assert.equal(page.get('feedback').hidden, true);

  const restored = await open(t, page.saved(), startTime + 12 * 60 * 1000);
  assert.match(restored.query('.form-card .primary').textContent, /Resume/);
  restored.click('.form-card .primary');
  assert.equal(restored.text('test-clock'), '18:00');
  assert.equal(restored.text('question-title'), 'Question 2 of 48');
  assert.equal(restored.query('#number-grid button').getAttribute('aria-label'), 'Question 1 · Answered · Flagged');
  restored.click('#previous');
  const crossedOut = restored.query('#choices .choice-row:nth-child(3) .eliminate');
  assert.equal(crossedOut.getAttribute('aria-pressed'), 'true');
  crossedOut.click();
  assert.equal(crossedOut.getAttribute('aria-pressed'), 'false');
  assert.equal(restored.query('#choices .choice-row:nth-child(2) .choice').getAttribute('aria-pressed'), 'true');
  restored.setTime(startTime + 30 * 60 * 1000);
  assert.equal(restored.text('score-right'), '1/48');
  assert.equal(restored.text('score-wrong'), '1');
  assert.equal(restored.text('score-blank'), '46');
  assert.match(restored.text('results-note'), /Time’s up/);
  assert.equal(restored.get('clock-panel').hidden, true);
  restored.click('#review');
  assert.match(restored.text('feedback'), /Your answer B · Correct answer B/);
  assert.equal(restored.query('#choices .choice-row:nth-child(2) .choice').disabled, true);
});

test('early submission prompts about blanks and leaves the other test fresh', async t => {
  const page = await open(t);
  page.click('.form-card:nth-child(2) .primary');
  page.click('#choices .choice-row:nth-child(4) .choice');
  page.click('#finish');
  assert.equal(page.get('confirm').open, true);
  assert.match(page.text('confirm-note'), /47 unanswered/);
  page.click('#continue');
  assert.equal(page.get('confirm').open, false);
  page.click('#finish');
  page.click('#submit');
  assert.equal(page.text('results-title'), 'TEST-05 score');
  assert.equal(page.text('score-right'), '1/48');
  page.click('#other-test');
  assert.equal(page.query('.form-card .primary').textContent, 'Start test');
  assert.equal(page.query('.form-card:nth-child(2) .primary').textContent, 'Retake test');
});

test('reset asks first, clears only the selected active attempt, and keeps earlier scores', async t => {
  const prefix = 'harry-nnat-timed:zozeck-v1:';
  const endedAt = startTime - 30 * 60 * 1000;
  const olderScore = { id: 'older', endedAt, answers: { 0: 'B' } };
  const active = { id: 'current', startedAt: startTime, deadline: startTime + 30 * 60 * 1000, position: 2, answers: { 0: 'A' }, flags: { 2: true } };
  const first = JSON.stringify({ active, history: [olderScore] });
  const other = JSON.stringify({ active: { ...active, id: 'other' }, history: [] });
  const page = await open(t, [[prefix + '04', first], [prefix + '05', other]]);
  assert.ok(page.get('forms').nextElementSibling === page.get('reset-actions'));
  assert.equal(page.get('reset-actions').children.length, 2);
  page.click('#reset-actions button:first-child');
  assert.equal(page.get('reset-dialog').open, true);
  assert.equal(page.text('reset-title'), 'Reset TEST-04?');
  page.click('#keep-attempt');
  assert.equal(new Map(page.saved()).get(prefix + '04'), first);
  page.click('#reset-actions button:first-child');
  page.click('#reset-attempt');
  const saved = new Map(page.saved());
  assert.deepEqual(JSON.parse(saved.get(prefix + '04')), { active: null, history: [olderScore] });
  assert.equal(saved.get(prefix + '05'), other);
  assert.equal(page.text('begin-test-04'), 'Retake test');
  assert.equal(page.text('begin-test-05'), 'Resume test');
  assert.equal(page.get('reset-actions').children.length, 1);
  page.click('#begin-test-04');
  assert.equal(page.text('test-clock'), '30:00');
  assert.equal(page.text('question-title'), 'Question 1 of 48');
  assert.equal(page.text('test-progress'), '0 of 48 answered');
});

test('the private link unlocks both tests without selecting a file or starting a timer', async t => {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([iv, cipher.update(JSON.stringify(file)), cipher.final(), cipher.getAuthTag()]);
  const page = await open(t, [], startTime, null, { payload: encrypted, hash: '#pack=' + key.toString('base64url') });
  for (let count = 0; count < 30 && page.get('begin-test-04').disabled; count++) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.equal(page.get('begin-test-04').disabled, false);
  assert.equal(page.get('begin-test-05').disabled, false);
  assert.equal(page.get('clock-panel').hidden, true);
  assert.equal(page.get('pack-picker').hidden, true);
  assert.deepEqual(page.saved(), []);
});
