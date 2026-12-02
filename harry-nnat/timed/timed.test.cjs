const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const load = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const startTime = Date.parse('2026-12-02T02:00:00Z');
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXdcAAAAASUVORK5CYII=';
const makeForm = answer => Array.from({ length: 48 }, (_, index) => ({
  number: index + 1, diagram: png, choices: Array(5).fill(png), answer,
}));
const file = { version: 1, forms: { '04': makeForm('B'), '05': makeForm('D') } };

async function open(t, initial = [], now = startTime, imported = file) {
  const { window } = new JSDOM(load('index.html'), {
    url: 'https://practice.example/harry-nnat/timed/',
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
  const dialog = get('confirm');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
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
