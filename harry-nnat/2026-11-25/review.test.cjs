const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { JSDOM } = require('jsdom');

const read = name => readFileSync(join(__dirname, name), 'utf8');
const originalReviewKey = 'harry-nnat-zozeck-review-2026-11-25';
const originalBucket = 'zozeck-mock-2026-11-25';
const reviewKey = `${originalReviewKey}:round-3`;
const bucket = `${originalBucket}-round-3`;
const answerKey = id => `${reviewKey}:question:${id}`;

function open(t, saved = [], selectedTest = 1, fetcher) {
  const dom = new JSDOM(read('index.html'), {
    url: `https://${fetcher ? 'shangguanyun08.github.io' : 'learning.test'}/harry-nnat/2026-11-25/?test=${selectedTest}`,
    runScripts: 'outside-only',
  });
  t.after(() => dom.window.close());
  const { document, localStorage } = dom.window;
  for (const [key, value] of saved) localStorage.setItem(key, value);
  if (fetcher) {
    dom.window.fetch = fetcher;
    dom.window.AbortSignal = AbortSignal;
  }
  for (const script of ['questions.js', 'test-04.js', '../sync.js', 'online.js', 'explanations.js', 'visuals.js', 'review.js']) dom.window.eval(read(script));
  return {
    window: dom.window,
    saved: () => Object.entries(localStorage),
    text: id => document.getElementById(id).textContent,
    card: id => document.getElementById(id),
    click: selector => document.querySelector(selector).click(),
  };
}

function sharedProgress(articles = {}) {
  let record = { version: 1, state: { version: 1, articles } };
  let available = true;
  return {
    state: () => record.state,
    available: value => { available = value; },
    fetch: async (_url, options) => {
      if (!available) throw new Error('Offline');
      let accepted = false;
      if (options.method === 'POST') {
        const body = JSON.parse(options.body);
        assert.equal(body.appId, 'harry-nnat-2026-11-07-v1');
        if (body.baseVersion === record.version) {
          record = { version: record.version + 1, state: body.state };
          accepted = true;
        }
      }
      return { ok: true, json: async () => structuredClone({ accepted, progress: record }) };
    },
  };
}

async function until(assertion) {
  for (let index = 0; index < 15; index++) {
    if (assertion()) return;
    await delay(40);
  }
  assert.ok(assertion());
}

test('draft, first miss and correct retry all return after reopening', t => {
  const first = open(t);
  const id = 'test-01-q3';
  first.click(`#${id} input[value="A"]`);
  let reopened = open(t, first.saved());
  assert.equal(reopened.card(id).querySelector('input:checked').value, 'A');
  assert.equal(reopened.text('mock-save-status'), 'Progress saved in this browser');

  reopened.click(`#${id} .mock-check`);
  reopened = open(t, reopened.saved());
  assert.equal(reopened.card(id).querySelector('.mock-feedback').textContent, 'Try once more.');
  assert.equal(reopened.card(id).querySelector('input[value="A"]').disabled, true);
  reopened.click(`#${id} input[value="C"]`);
  reopened.click(`#${id} .mock-check`);
  reopened = open(t, reopened.saved());
  assert.equal(reopened.card(id).querySelector('.mock-feedback').textContent, 'Correct!');
  assert.equal(reopened.card(id).querySelector('input[type="checkbox"]').checked, true);
  assert.equal(reopened.text('mock-progress'), '1 of 12 checked · 1 reviewed');
  assert.deepEqual(JSON.parse(reopened.window.localStorage.getItem(answerKey(id))).attempts, ['A', 'C']);
});

test('both missed tries are saved independently of review flags and other tests', t => {
  const original = open(t, [[reviewKey, '["test-01-q10"]']], 2);
  const id = 'test-02-q2';
  for (const choice of ['A', 'B']) {
    original.click(`#${id} input[value="${choice}"]`);
    original.click(`#${id} .mock-check`);
  }
  const reopened = open(t, original.saved(), 2);
  assert.equal(reopened.text('mock-progress'), '1 of 18 checked · 0 reviewed');
  assert.match(reopened.card(id).querySelector('.mock-feedback').textContent, /correct answer/);
  assert.equal(reopened.card(id).querySelector('.mock-check').disabled, true);
  reopened.click('[data-session="1"]');
  assert.equal(reopened.text('mock-progress'), '0 of 12 checked · 1 reviewed');
  assert.equal(reopened.card('test-01-q10').querySelector('input[type="checkbox"]').checked, true);
  reopened.click('#test-01-q10 input[type="checkbox"]');
  assert.equal(open(t, reopened.saved()).text('mock-progress'), '0 of 12 checked · 0 reviewed');
});

test('another tab updates the matching card without replacing its neighbors', t => {
  const page = open(t);
  const { window } = page;
  const id = 'test-01-q3';
  const neighbor = page.card('test-01-q10');
  const key = answerKey(id);
  const newValue = JSON.stringify({ selected: 'C', attempts: ['C'], reviewed: true });
  window.localStorage.setItem(key, newValue);
  window.dispatchEvent(new window.StorageEvent('storage', { key, newValue }));
  assert.equal(page.card(id).querySelector('.mock-feedback').textContent, 'Correct!');
  assert.equal(page.card('test-01-q10'), neighbor);
  assert.equal(page.text('mock-progress'), '1 of 12 checked · 1 reviewed');
});

test('a failed write leaves the answer on screen and reports that it is unsaved', t => {
  const page = open(t);
  const id = 'test-01-q3';
  page.window.Storage.prototype.setItem = () => { throw new Error('Storage unavailable'); };
  page.click(`#${id} input[value="C"]`);
  page.click(`#${id} .mock-check`);
  assert.match(page.text('mock-save-status'), /could not be saved/);
  assert.equal(page.card(id).querySelector('.mock-feedback').textContent, 'Correct!');
  page.click('[data-session="2"]');
  page.click('[data-session="1"]');
  assert.equal(page.card(id).querySelector('.mock-feedback').textContent, 'Correct!');
});

test('the dashboard distinguishes correct answers, retryable misses, and two misses', t => {
  const page = open(t);
  const { document } = page.window;
  const number = id => document.querySelector(`[data-question="${id}"]`);
  const attempt = (id, choice) => {
    page.click(`#${id} input[value="${choice}"]`);
    page.click(`#${id} .mock-check`);
  };
  attempt('test-01-q3', 'C');
  attempt('test-01-q10', 'A');
  attempt('test-01-q17', 'A');
  attempt('test-01-q17', 'B');
  attempt('test-01-q18', 'A');
  attempt('test-01-q18', 'C');

  assert.equal(number('test-01-q3').dataset.result, 'correct');
  assert.equal(number('test-01-q10').dataset.result, 'first-wrong');
  assert.match(number('test-01-q10').getAttribute('aria-label'), /one try left/);
  assert.equal(number('test-01-q17').dataset.result, 'wrong-twice');
  assert.equal(number('test-01-q18').dataset.result, 'corrected');
  assert.equal(number('test-01-q19').dataset.result, 'unchecked');
  assert.equal(document.querySelector('[data-filter="first-wrong"] span').textContent, '3');
  assert.equal(document.querySelector('[data-filter="wrong-twice"] span').textContent, '1');

  const shown = () => [...document.querySelectorAll('.mock-question:not([hidden])')].map(card => card.id);
  page.click('[data-filter="first-wrong"]');
  assert.deepEqual(shown(), ['test-01-q10', 'test-01-q17', 'test-01-q18']);
  attempt('test-01-q10', 'E');
  assert.equal(number('test-01-q10').dataset.result, 'corrected');
  assert.deepEqual(shown(), ['test-01-q10', 'test-01-q17', 'test-01-q18']);
  page.click('[data-filter="wrong-twice"]');
  assert.deepEqual(shown(), ['test-01-q17']);
  assert.equal(number('test-01-q3').hidden, true);
  assert.equal(number('test-01-q17').hidden, false);
  assert.equal(page.card('test-01-q17').querySelector('.mock-check').disabled, true);
  page.click('[data-filter="all"]');
  assert.equal(shown().length, 12);

  const reopened = open(t, page.saved());
  assert.equal(reopened.window.document.querySelector('[data-question="test-01-q17"]').dataset.result, 'wrong-twice');
  reopened.click('[data-session="2"]');
  reopened.click('[data-filter="wrong-twice"]');
  assert.equal(reopened.text('mock-empty'), 'No questions missed twice in this test.');
  assert.equal(reopened.window.document.querySelectorAll('.mock-question:not([hidden])').length, 0);
});

test('online sync uploads existing local work and restores the retry on another device', async t => {
  const old = { id: 'an-existing-drill', answers: {}, drafts: {}, position: 0, completedAt: null, startedAt: null };
  const service = sharedProgress({ pattern: [old] });
  const first = open(t, [
    [answerKey('test-01-q3'), JSON.stringify({ selected: 'A', attempts: ['A'], reviewed: false })],
    [reviewKey, '["test-01-q10"]'],
  ], 1, service.fetch);
  await until(() => first.text('mock-save-status') === 'Synced online');
  assert.deepEqual(service.state().articles.pattern, [old]);

  const ipad = open(t, [], 1, service.fetch);
  await until(() => ipad.text('mock-save-status') === 'Synced online');
  assert.match(ipad.window.document.querySelector('[data-session="1"]').textContent, /0 right · 1 wrong/);
  assert.equal(ipad.card('test-01-q3').querySelector('.mock-feedback').textContent, 'Try once more.');
  assert.equal(ipad.card('test-01-q10').querySelector('input[type=checkbox]').checked, true);
  ipad.click('#test-01-q3 input[value=C]');
  ipad.click('#test-01-q3 .mock-check');
  await until(() => ipad.text('mock-save-status') === 'Synced online');
  first.window.dispatchEvent(new first.window.Event('focus'));
  await until(() => first.card('test-01-q3').querySelector('.mock-feedback').textContent === 'Correct!');
  const restored = JSON.parse(first.window.localStorage.getItem(answerKey('test-01-q3')));
  const synced = service.state().articles[bucket].find(run => run.id === 'test-01-q3');
  assert.deepEqual(restored.attempts, ['A', 'C']);
  assert.ok(restored.finishedAt);
  assert.equal(restored.finishedAt, synced.completedAt);
  assert.deepEqual(service.state().articles.pattern, [old]);
});

test('sync retries after reconnecting and preserves conflicting local checks as separate histories', async t => {
  const service = sharedProgress();
  const key = answerKey('test-01-q3');
  const otherKey = answerKey('test-01-q10');
  const snapshot = (choice, attempts = [choice]) => JSON.stringify({ selected: choice, attempts, reviewed: false });
  service.available(false);
  const first = open(t, [[key, snapshot('A')]], 1, service.fetch);
  const second = open(t, [[key, snapshot('B')], [otherKey, snapshot('D', [])]], 1, service.fetch);
  await until(() => /Not synced/.test(first.text('mock-save-status')));
  assert.equal(first.card('test-01-q3').querySelector('.mock-feedback').textContent, 'Try once more.');
  assert.equal(second.card('test-01-q10').querySelector('input[value=D]').checked, true);

  service.available(true);
  first.window.dispatchEvent(new first.window.Event('online'));
  second.window.dispatchEvent(new second.window.Event('online'));
  await until(() => [first, second].every(page => page.text('mock-save-status') === 'Synced online'));
  const runs = service.state().articles[bucket];
  const checks = runs.filter(run => (run.syncRoot || run.id) === 'test-01-q3');
  assert.deepEqual(checks.map(run => run.answers['test-01-q3'].map(answer => answer.choice)), [[0], [1]]);
  first.window.dispatchEvent(new first.window.Event('focus'));
  await until(() => first.card('test-01-q10').querySelector('input[value=D]').checked);
});

test('the restart begins blank and keeps earlier local and online attempts', async t => {
  const id = 'test-01-q3';
  const originalKey = `${originalReviewKey}:question:${id}`;
  const previousKey = `${originalReviewKey}:round-2:question:${id}`;
  const previousBucket = `${originalBucket}-round-2`;
  const originalAnswer = JSON.stringify({ selected: 'C', attempts: ['C'], reviewed: true });
  const previousAnswer = JSON.stringify({ selected: 'B', attempts: ['B'], reviewed: false });
  const originalRun = { id, answers: { [id]: [{ choice: 2 }] }, drafts: {} };
  const previousRun = { id, answers: { [id]: [{ choice: 1 }] }, drafts: {} };
  const service = sharedProgress({ [originalBucket]: [originalRun], [previousBucket]: [previousRun] });
  const page = open(t, [[originalKey, originalAnswer], [previousKey, previousAnswer]], 1, service.fetch);
  await until(() => page.text('mock-save-status') === 'Synced online');
  assert.equal(page.text('mock-progress'), '0 of 12 checked · 0 reviewed');
  assert.equal(page.card(id).querySelector('input:checked'), null);
  assert.equal(service.state().articles[bucket], undefined);
  page.click(`#${id} input[value="A"]`);
  page.click(`#${id} .mock-check`);
  await until(() => page.text('mock-save-status') === 'Synced online');
  assert.equal(page.window.localStorage.getItem(originalKey), originalAnswer);
  assert.equal(page.window.localStorage.getItem(previousKey), previousAnswer);
  assert.deepEqual(service.state().articles[originalBucket][0].answers[id], [{ choice: 2 }]);
  assert.deepEqual(service.state().articles[previousBucket][0].answers[id], [{ choice: 1 }]);
  assert.deepEqual(service.state().articles[bucket][0].answers[id], [{ choice: 0 }]);
});

test('the last retry stamps the green test card without changing the first-try score', t => {
  const initial = open(t);
  const questions = initial.window.ZOZECK_MOCK_REVIEW;
  const records = Object.entries(questions).filter(([id]) => id.startsWith('test-01-')).map(([id, { answer }]) => {
    let attempts = [answer];
    if (id === 'test-01-q3') attempts = ['A'];
    if (id === 'test-01-q10') attempts = ['A', answer];
    return [answerKey(id), JSON.stringify({ selected: attempts.at(-1), attempts, selectedAt: '2026-11-27T16:01:00.000Z' })];
  });
  const page = open(t, records);
  const card = page.window.document.querySelector('[data-session="1"]');
  const time = card.querySelector('time');
  const otherCard = page.window.document.querySelector('[data-session="2"]');
  assert.match(card.textContent, /First try · 10 right · 2 wrong/);
  assert.equal(card.classList.contains('is-complete'), false);
  assert.equal(time.hidden, true);
  assert.match(otherCard.textContent, /First try · 0 right · 0 wrong/);

  const finalCheck = '2026-11-28T02:14:00.000Z';
  let currentTime = finalCheck;
  page.window.Date = class extends page.window.Date {
    constructor(...args) { super(...(args.length ? args : [currentTime])); }
  };
  page.click('#test-01-q3 input[value=B]');
  page.click('#test-01-q3 .mock-check');
  assert.equal(card.classList.contains('is-complete'), true);
  assert.match(card.textContent, /Finished/);
  assert.match(card.textContent, /First try · 10 right · 2 wrong/);
  assert.equal(otherCard.classList.contains('is-complete'), false);
  assert.equal(time.hidden, false);
  assert.equal(time.dateTime, finalCheck);
  assert.equal(time.textContent, 'Nov 27, 2026, 6:14 PM PST');
  currentTime = '2026-11-28T04:00:00.000Z';
  page.click('#test-01-q3 input[type=checkbox]');
  assert.equal(time.dateTime, finalCheck);

  const reopened = open(t, page.saved(), 2);
  const reopenedCard = reopened.window.document.querySelector('[data-session="1"]');
  assert.equal(reopenedCard.classList.contains('is-complete'), true);
  assert.equal(reopenedCard.querySelector('time').dateTime, finalCheck);
});

test('explanations are available for every question and appear only after a first miss', t => {
  const page = open(t);
  const { document, ZOZECK_MOCK_REVIEW: questions, ZOZECK_MOCK_EXPLANATIONS: explanations } = page.window;
  assert.deepEqual(Object.keys(explanations).sort(), Object.keys(questions).sort());
  for (const steps of Object.values(explanations)) {
    assert.ok(steps.length >= 2 && steps.every(step => typeof step === 'string' && step.trim()));
  }
  const details = id => page.card(id).querySelector('.mock-explanation');
  const attempt = (id, choice) => {
    page.click(`#${id} input[value="${choice}"]`);
    page.click(`#${id} .mock-check`);
  };
  const first = 'test-01-q3';
  const second = 'test-01-q10';
  assert.equal(details(first).hidden, true);
  attempt(first, 'A');
  assert.equal(details(first).hidden, false);
  assert.equal(details(first).open, false);
  assert.match(details(first).querySelector('summary').textContent, /reveals answer/);
  assert.equal(details(first).querySelector('.mock-explanation-answer').textContent, 'Answer C');
  assert.match(details(first).querySelector('ol').textContent, /fold line/);
  attempt(first, 'C');
  attempt(second, 'A');
  attempt(second, 'B');
  assert.equal(details(first).hidden, false);
  assert.equal(details(second).hidden, false);
  assert.equal(details(first).querySelector('summary').textContent, 'Show explanation');
  attempt('test-01-q17', 'D');
  assert.equal(details('test-01-q17').hidden, true);
  page.click('[data-filter="wrong-twice"]');
  assert.equal(page.card(first).hidden, true);
  assert.equal(page.card(second).hidden, false);
  const reopened = open(t, page.saved());
  assert.equal(reopened.card(first).querySelector('.mock-explanation').hidden, false);
  assert.equal(document.querySelectorAll('.mock-explanation:not([hidden])').length, 2);
});

test('opening a picture lesson shows every clue and the answer at once', async t => {
  const id = 'test-01-q19';
  const saved = [[answerKey(id), JSON.stringify({ selected: 'D', attempts: ['C', 'D'], reviewed: false })]];
  const page = open(t, saved);
  const details = page.card(id).querySelector('.mock-explanation');
  assert.equal(details.hidden, false);
  assert.equal(details.open, false);
  assert.equal(details.querySelector('.mock-visual-lesson'), null);
  const expanded = new Promise(resolve => details.addEventListener('toggle', resolve, { once: true }));
  details.open = true;
  await expanded;
  const question = page.window.ZOZECK_MOCK_REVIEW[id];
  const comparison = details.querySelector('.mock-visual-tries');
  assert.deepEqual(
    [...details.querySelectorAll('.mock-visual-title')].map(heading => heading.textContent),
    ['1. Match blue with blue and purple with purple.', '2. Copy this eye and its three red dots.', '3. Answer E matches all three red dots.'],
  );
  assert.ok(details.querySelectorAll('.mock-visual-mark').length >= 5);
  assert.equal(details.querySelector('.mock-visual-slot img').src, question.choices[4].src);
  assert.equal(details.querySelector('.mock-visual-lesson button'), null);
  assert.equal(details.querySelector('.mock-visual-lesson p'), null);
  assert.equal(comparison.open, false);
  assert.deepEqual(
    [...details.querySelectorAll('.mock-visual-comparison strong')].map(label => label.textContent),
    ['First try · C', 'Second try · D', 'Correct choice · E'],
  );
  assert.deepEqual(page.saved(), saved);
});

test('a corrected retry stays in the illustrated review without repeating the answer image', async t => {
  const id = 'test-02-q26';
  const saved = [[answerKey(id), JSON.stringify({ selected: 'E', attempts: ['A', 'E'], reviewed: true })]];
  const page = open(t, saved, 2);
  page.click('[data-filter="first-wrong"]');
  const details = page.card(id).querySelector('.mock-explanation');
  const expanded = new Promise(resolve => details.addEventListener('toggle', resolve, { once: true }));
  details.open = true;
  await expanded;
  const steps = [...details.querySelectorAll('.mock-visual-step')];
  assert.deepEqual(steps.map(step => step.querySelector('h3').textContent), [
    '1. Orange stays at the top left.',
    '2. Blue moves from the bottom to the right.',
    '3. Purple moves up and lands on orange.',
    '4. Answer E has two dark petals.',
  ]);
  assert.equal(steps[1].querySelectorAll('.mock-flower-petal[data-color="teal"]').length, 3);
  assert.equal(steps[2].querySelectorAll('.mock-flower-petal[data-color="overlap"]').length, 1);
  assert.ok(steps[3].querySelector('.mock-visual-slot'));
  assert.deepEqual(
    [...details.querySelectorAll('.mock-visual-comparison strong')].map(label => label.textContent),
    ['First try · A', 'Correct choice · E'],
  );
});

test('every picture lesson has a readable page and a full answer placement for its diagram', t => {
  const page = open(t);
  const { ZOZECK_MOCK_REVIEW, NNATMockTest04, NNATVisualExplanations: visuals } = page.window;
  const questions = { ...ZOZECK_MOCK_REVIEW, ...NNATMockTest04.questions };
  const entries = Object.entries(questions).filter(([id]) => visuals.has(id));
  assert.equal(entries.length, 28);
  for (const [id, question] of entries) {
    const [lesson] = visuals.build(id, question, ['ABCDE'.replace(question.answer, '')[0]]);
    const steps = [...lesson.querySelectorAll('.mock-visual-step')];
    assert.ok(steps.length >= 3, id);
    for (const [index, step] of steps.entries()) {
      assert.ok(step.querySelector('.mock-visual-title').textContent.startsWith(`${index + 1}. `), id);
      assert.ok(step.querySelector('.mock-visual-picture').firstElementChild, id);
    }
    const slot = steps.at(-1).querySelector('.mock-visual-slot');
    assert.ok(slot, id);
    assert.equal(slot.querySelector('img').getAttribute('src'), question.choices['ABCDE'.indexOf(question.answer)].src, id);
    const pct = property => parseFloat(slot.style[property]);
    assert.ok(pct('top') >= 0 && pct('top') + pct('height') <= 100.01, id);
    assert.ok(pct('left') >= 0 && pct('left') + pct('width') <= 100.01, id);
  }
});

test('TEST-04 has ten illustrated puzzles with independent scores, retries, and online progress', async t => {
  const service = sharedProgress();
  const previous = { selected: 'C', attempts: ['C'], reviewed: false };
  const page = open(t, [[answerKey('test-01-q3'), JSON.stringify(previous)]], 4, service.fetch);
  const { document, NNATMockTest04 } = page.window;
  const session = document.querySelector('[data-session="4"]');
  const questionButtons = [...document.querySelectorAll('[data-test="4"] [data-question]')];
  const expected = Array.from({ length: 10 }, (_, index) => `test-04-q${index + 1}`);
  assert.deepEqual(questionButtons.map(button => button.dataset.question), expected);
  assert.deepEqual(Object.keys(NNATMockTest04.questions), expected);
  assert.deepEqual([...document.querySelectorAll('.mock-question')].map(card => card.id), expected);
  assert.equal(session.getAttribute('aria-current'), 'page');
  assert.equal(page.text('mock-progress'), '0 of 10 checked · 0 reviewed');
  assert.match(document.querySelector('[data-session="1"]').textContent, /1 right · 0 wrong/);

  const attempt = (id, choice) => {
    page.click(`#${id} input[value="${choice}"]`);
    page.click(`#${id} .mock-check`);
  };
  const retry = expected[0];
  const missedBoth = expected[3];
  attempt(retry, 'A');
  assert.equal(questionButtons[0].dataset.result, 'first-wrong');
  assert.match(page.card(retry).querySelector('summary').textContent, /reveals answer/);
  attempt(retry, 'C');
  assert.equal(questionButtons[0].dataset.result, 'corrected');
  attempt(missedBoth, 'A');
  attempt(missedBoth, 'B');
  page.click('[data-filter="wrong-twice"]');
  assert.deepEqual([...document.querySelectorAll('.mock-question:not([hidden])')].map(card => card.id), [missedBoth]);
  page.click('[data-filter="all"]');
  for (const id of expected.filter(id => id !== retry && id !== missedBoth)) {
    attempt(id, NNATMockTest04.questions[id].answer);
  }
  assert.equal(session.classList.contains('is-complete'), true);
  assert.match(session.textContent, /8 right · 2 wrong/);
  assert.equal(session.querySelector('time').hidden, false);
  await until(() => service.state().articles[bucket]?.length === 11);

  const anotherDevice = open(t, [], 4, service.fetch);
  await until(() => anotherDevice.text('mock-save-status') === 'Synced online');
  assert.equal(anotherDevice.text('mock-progress'), '10 of 10 checked · 9 reviewed');
  assert.match(anotherDevice.window.document.querySelector('[data-session="1"]').textContent, /1 right · 0 wrong/);
});
