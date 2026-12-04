(() => {
  const forms = { '04': 'TEST-04', '04-retake': 'TEST-04 Retake', '05': 'TEST-05' };
  const formIds = Object.keys(forms);
  const questionCount = 48;
  const savePrefix = 'harry-nnat-timed:zozeck-v1:';
  const letters = 'ABCDE';
  const byId = id => document.getElementById(id);
  const formatDate = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
  const memory = new Map();
  const confirm = byId('confirm');
  const resetDialog = byId('reset-dialog');
  const questionTitle = byId('question-title');
  const packStatus = byId('pack-status');
  const retryPack = byId('retry-pack');
  let storageAvailable = true;
  let pack;
  let mode = 'setup';
  let formId;
  let run;
  let position = 0;
  let questions = [];
  let numberButtons = [];
  let choiceButtons = [];
  let eliminateButtons = [];
  let pendingReset;
  const online = window.NNATTimedOnline;
  let sync;
  let syncCode;
  let migrationCode;
  let accountConnected = false;
  let backup;
  let confirmed = new Map();
  const backedUp = new Map();
  const deviceSaves = new Map();
  let awaitingProgress = false;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, className, action) {
    const node = element('button', text, className);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function validatePack(value) {
    if (value?.version !== 1) throw Error('Unexpected question pack version');
    const isImage = value => typeof value === 'string' && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z\d+/]+=*$/.test(value);
    const tests = Object.fromEntries(['04', '05'].map(id => {
      const rows = value.forms?.[id];
      if (!Array.isArray(rows) || rows.length !== questionCount) throw Error('Missing form');
      const questions = rows.map(({ number, diagram, choices, answer }, index) => {
        if (number !== index + 1 || !isImage(diagram) || !Array.isArray(choices) ||
            choices.length !== 5 || !choices.every(isImage) || !/^[A-E]$/.test(answer)) {
          throw Error('Invalid question');
        }
        return { index, diagram, choices, answer };
      });
      return [id, questions];
    }));
    return { ...tests, '04-retake': tests['04'] };
  }

  function read(id) {
    if (storageAvailable) {
      try {
        const text = localStorage.getItem(savePrefix + id);
        if (text) {
          const record = JSON.parse(text);
          if (record && Array.isArray(record.history)) {
            memory.set(id, record);
            deviceSaves.set(id, record);
            return record;
          }
        }
      } catch {
        storageAvailable = false;
      }
    }
    return memory.get(id) || { active: null, history: [] };
  }

  function write(id, record, publish = true) {
    memory.set(id, record);
    if (storageAvailable) {
      try {
        const value = JSON.stringify(record);
        if (localStorage.getItem(savePrefix + id) !== value) localStorage.setItem(savePrefix + id, value);
        deviceSaves.set(id, record);
      } catch {
        storageAvailable = false;
        byId('announcement').textContent = 'Keep this tab open to continue your test.';
      }
    }
    backup?.write(id, record).then(saved => {
      if (saved) backedUp.set(id, record);
      updateSaveReceipt();
    });
    if (publish && sync) sync.sync();
  }

  function finishRun(id, record, now) {
    const active = record.active;
    const finished = { ...active, endedAt: now };
    const [next = null, ...pending] = record.pending || [];
    const updated = { ...record, active: next, pending, history: [...record.history, finished] };
    write(id, updated);
    return updated;
  }

  function checksFor(attempt, index) {
    if (attempt.practice) return attempt.checks?.[index] || [];
    const choice = attempt.answers[index];
    return choice ? [{ choice }] : [];
  }

  function questionsFor(id, attempt) {
    return attempt?.questionIndices ? attempt.questionIndices.map(index => pack[id][index]) : pack[id];
  }

  function missedQuestions() {
    const source = read('04').history.findLast(attempt =>
      !attempt.reset && pack['04'].some(({ index }) => checksFor(attempt, index).length));
    if (!source) return null;
    return pack['04'].filter(({ index, answer }) => {
      const [first] = checksFor(source, index);
      return first && first.choice !== answer;
    }).map(question => question.index);
  }

  function score(id, completed) {
    let correct = 0;
    let wrong = 0;
    let corrected = 0;
    let retriesLeft = 0;
    const set = questionsFor(id, completed);
    set.forEach(question => {
      const index = question.index;
      const [first, second] = checksFor(completed, index);
      if (!first) return;
      if (first.choice === question.answer) correct++;
      else {
        wrong++;
        if (second?.choice === question.answer) corrected++;
        if (completed.practice && !second) retriesLeft++;
      }
    });
    return { correct, wrong, corrected, retriesLeft, total: set.length, unanswered: set.length - correct - wrong };
  }

  function activateMode(next) {
    mode = next;
    byId('setup').hidden = next !== 'setup';
    byId('test').hidden = next !== 'test' && next !== 'review';
    byId('results').hidden = next !== 'results';
  }

  function home() {
    activateMode('setup');
    const resets = [];
    const openHistory = new Set(Array.from(byId('forms').querySelectorAll('details[open]'), item => item.dataset.form));
    const cards = formIds.map(id => {
      const { active, history } = read(id);
      const completed = history.findLast(attempt => !attempt.reset);
      const retake = id === '04-retake';
      const pool = retake && pack ? active?.questionIndices ?? missedQuestions() : null;
      const card = element('article', '', 'form-card');
      const summary = element('div');
      summary.append(element('h2', `ZOZECK ${forms[id]}`));
      const retakeNote = pool === null ? 'Finish TEST-04 to unlock this retake.' :
        pool.length ? `${pool.length} ${pool.length === 1 ? 'first-try miss' : 'first-try misses'} · Untimed` : 'No first-try misses to redo.';
      summary.append(element('p', retake ? retakeNote : `${questionCount} questions · Untimed`));
      if (pack && (active || completed)) {
        const displayed = active ? { ...active, practice: true } : completed;
        if (active && pool) displayed.questionIndices = pool;
        const stats = score(id, displayed);
        summary.append(element('p', `First try ${stats.correct}/${stats.total} · ${stats.total - stats.unanswered} checked`, 'card-score'));
        if (!active) summary.append(element('p', `Finished ${formatDate.format(completed.endedAt)}`));
      }
      const actions = element('div', '', 'result-actions');
      const startLabel = retake ? 'Start retake' : 'Start test';
      const begin = button(active ? 'Resume test' : completed ? 'Retake test' : startLabel, 'button primary', () => start(id));
      begin.id = `begin-test-${id}`;
      begin.disabled = !pack || awaitingProgress || (retake && !pool?.length);
      actions.append(begin);
      if (pack && completed) actions.append(button('View last score', 'button secondary', () => results(id, completed)));
      if (pack && active) resets.push(button(`Reset ${forms[id]}`, 'button secondary', () => requestReset(id, active.id)));
      card.append(summary, actions);
      if (pack && history.length) card.append(attemptHistory(id, history, openHistory.has(id)));
      return card;
    });
    byId('forms').replaceChildren(...cards);
    byId('reset-actions').replaceChildren(...resets);
    byId('reset-actions').hidden = resets.length === 0;
  }

  function attemptHistory(id, history, open) {
    const details = element('details', '', 'attempt-history');
    details.dataset.form = id;
    details.open = open;
    const list = element('ul');
    for (const attempt of history.slice().reverse()) {
      const date = formatDate.format(attempt.endedAt);
      const { correct, total, unanswered } = score(id, attempt);
      const outcome = attempt.reset ? `Reset · ${total - unanswered} answered` :
        `${attempt.timedOut ? 'Time ran out' : 'Finished'} · First try ${correct}/${total}`;
      const entry = element('li');
      const view = button(outcome, 'history-attempt', () => results(id, attempt));
      view.append(element('span', date, 'history-date'));
      entry.append(view);
      list.append(entry);
    }
    details.append(element('summary', `Attempt history (${history.length})`), list);
    return details;
  }

  function requestReset(id, attemptId) {
    pendingReset = { id, attemptId };
    byId('reset-title').textContent = `Reset ${forms[id]}?`;
    resetDialog.showModal();
  }

  function resetAttempt() {
    if (!pendingReset) return;
    const { id, attemptId } = pendingReset;
    const record = read(id);
    if (record.active?.id === attemptId) {
      const [next = null, ...pending] = record.pending || [];
      const endedAt = Date.now();
      const history = [...record.history, { ...record.active, endedAt, reset: true }];
      write(id, { ...record, active: next, pending, history, resets: { ...record.resets, [attemptId]: endedAt } });
      byId('announcement').textContent = `${forms[id]} was reset and saved in Attempt history.`;
    }
    resetDialog.close();
    home();
    byId(`begin-test-${id}`).focus();
  }

  function start(id) {
    if (!pack) return;
    const now = Date.now();
    const record = read(id);
    const pool = id === '04-retake' ? record.active?.questionIndices ?? missedQuestions() : null;
    if (id === '04-retake' && !pool?.length) return;
    if (!record.active) {
      record.active = { id: crypto.randomUUID(), startedAt: now, practice: true, position: 0, answers: {}, flags: {}, checks: {} };
      if (pool) record.active.questionIndices = pool;
      write(id, record);
    } else if (!record.active.practice) {
      record.active = { ...record.active, practice: true, checks: {} };
      write(id, record);
    }
    if (pool && !record.active.questionIndices) {
      const active = record.active;
      active.questionIndices = pool;
      active.position = Math.max(0, pool.findIndex(index => index >= active.position));
      active.edits = { ...active.edits, position: now, questionIndices: now };
      write(id, record);
    }
    exam(id, record.active, false);
  }

  function exam(id, attempt, reviewing) {
    formId = id;
    run = attempt;
    questions = questionsFor(id, attempt);
    position = reviewing ? 0 : Math.min(attempt.position, questions.length - 1);
    activateMode(reviewing ? 'review' : 'test');
    byId('test-title').textContent = reviewing ? `Review ${forms[id]}` : `ZOZECK ${forms[id]}`;
    byId('flag').hidden = reviewing;
    byId('finish').textContent = reviewing ? 'Back to score' : 'Finish & score';
    byId('number-legend').textContent = 'Green = correct. Red = missed. Blue = selected. Gold corner = flagged.';
    numberButtons = questions.map((question, index) => button(String(question.index + 1), '', () => move(index)));
    byId('number-grid').replaceChildren(...numberButtons);
    renderQuestion(false);
    byId('test').scrollIntoView({ block: 'start' });
    questionTitle.focus({ preventScroll: true });
  }

  function updateTest(action) {
    const now = Date.now();
    const record = read(formId);
    if (record.active?.id !== run.id) {
      const completed = record.history.find(item => item.id === run.id);
      if (completed) results(formId, completed);
      else home();
      return false;
    }
    if (JSON.stringify(record.active.questionIndices) !== JSON.stringify(run.questionIndices)) {
      exam(formId, record.active, false);
      return false;
    }
    run = record.active;
    if (action) {
      if (online) online.track(run, action, now);
      else action(run);
      write(formId, record);
    }
    return true;
  }

  function questionStatus({ index, answer }) {
    const [first, second] = checksFor(run, index);
    if (!first) return mode === 'test' && run.answers[index] ? ['Selected', 'answered'] : ['Unchecked', ''];
    if (first.choice === answer) return ['Correct on first try', 'correct'];
    if (second?.choice === answer) return ['Correct on second try', 'correct'];
    if (second) return ['Missed both tries', 'wrong'];
    return [mode === 'test' ? 'Second try available' : 'Missed first try', 'wrong'];
  }

  function renderIndicators() {
    const stats = score(formId, run);
    byId('test-progress').textContent = `First try ${stats.correct}/${stats.total} · ${stats.total - stats.unanswered} checked`;
    numberButtons.forEach((node, slot) => {
      const item = questions[slot];
      const [state, color] = questionStatus(item);
      node.className = color;
      node.classList.toggle('flagged', Boolean(run.flags[item.index]) && mode === 'test');
      node.setAttribute('aria-current', String(slot === position));
      node.setAttribute('aria-label', `Question ${item.index + 1} · ${state}${node.classList.contains('flagged') ? ' · Flagged' : ''}`);
    });
    const { index: questionIndex, answer } = questions[position];
    const flag = byId('flag');
    flag.setAttribute('aria-pressed', String(Boolean(run.flags[questionIndex])));
    flag.textContent = run.flags[questionIndex] ? 'Flagged · Remove' : 'Flag for later';
    const reviewing = mode === 'review';
    const [first, second] = checksFor(run, questionIndex);
    const locked = first?.choice === answer || Boolean(second);
    const showAnswer = reviewing || locked;
    const selected = reviewing || locked ? (second || first)?.choice : run.answers[questionIndex];
    choiceButtons.forEach((node, index) => {
      const eliminate = eliminateButtons[index];
      const letter = letters[index];
      const missed = letter !== answer && (first?.choice === letter || second?.choice === letter);
      const crossedOut = !showAnswer && !missed && Boolean((run.eliminated?.[questionIndex] || 0) & (1 << index));
      node.disabled = showAnswer || missed;
      eliminate.hidden = showAnswer || missed;
      node.setAttribute('aria-pressed', String(selected === letter));
      node.classList.toggle('crossed-out', crossedOut);
      node.classList.toggle('correct', showAnswer && answer === letter);
      node.classList.toggle('wrong', missed);
      eliminate.setAttribute('aria-pressed', String(crossedOut));
      eliminate.setAttribute('aria-label', `Cross out choice ${letter}`);
      eliminate.title = crossedOut ? `Restore choice ${letter}` : `Cross out choice ${letter}`;
    });
    const check = byId('check-answer');
    check.hidden = showAnswer;
    check.disabled = !selected || selected === first?.choice;
    check.textContent = first ? 'Check second try' : 'Check answer';
    const feedback = byId('feedback');
    feedback.hidden = !(first || reviewing);
    if (reviewing && !run.practice) {
      feedback.textContent = `Your answer ${first?.choice || '—'} · Correct answer ${answer}`;
    } else if (reviewing) {
      const retries = second ? ` · Second try ${second.choice}` : '';
      feedback.textContent = `First try ${first?.choice || '—'}${retries} · Correct answer ${answer}`;
    } else if (second) {
      feedback.textContent = second.choice === answer ? 'Correct on your second try.' : `The correct answer is ${answer}.`;
    } else {
      feedback.textContent = first?.choice === answer ? 'Correct on your first try.' : 'Try once more. Pick a different picture.';
    }
  }

  function markChoice(active, index, selected) {
    const { index: questionIndex, answer } = questions[position];
    active.eliminated ??= {};
    const mask = active.eliminated[questionIndex] || 0;
    const choice = letters[index];
    const [first, second] = checksFor(active, questionIndex);
    if (second || first?.choice === answer || first?.choice === choice) return;
    const bit = 1 << index;
    if (selected) {
      active.answers[questionIndex] = choice;
      active.eliminated[questionIndex] = mask & ~bit;
    } else {
      if (active.answers[questionIndex] === choice) delete active.answers[questionIndex];
      active.eliminated[questionIndex] = mask ^ bit;
    }
  }

  function renderQuestion(focus) {
    const item = questions[position];
    const reviewing = mode === 'review';
    questionTitle.textContent = `Question ${position + 1} of ${questions.length}`;
    const origin = byId('original-question');
    origin.hidden = !run.questionIndices;
    origin.textContent = `Original TEST-04 question ${item.index + 1}`;
    const diagram = byId('diagram');
    diagram.src = item.diagram;
    diagram.alt = `Diagram for question ${item.index + 1}`;
    choiceButtons = [];
    eliminateButtons = [];
    const rows = item.choices.map((src, index) => {
      const letter = letters[index];
      const row = element('div', '', 'choice-row');
      const choose = button('', 'choice', () => {
        if (updateTest(active => markChoice(active, index, true))) renderIndicators();
      });
      const eliminate = button('×', 'eliminate', () => {
        if (updateTest(active => markChoice(active, index, false))) renderIndicators();
      });
      const image = element('img');
      image.src = src;
      image.alt = '';
      choose.append(element('span', letter, 'choice-letter'), image);
      row.append(choose, eliminate);
      choiceButtons.push(choose);
      eliminateButtons.push(eliminate);
      return row;
    });
    byId('choices').replaceChildren(...rows);
    byId('previous').disabled = position === 0;
    const next = byId('next');
    next.textContent = position < questions.length - 1 ? 'Next →' : reviewing ? 'Back to score' : 'Finish & score';
    renderIndicators();
    if (focus) questionTitle.focus();
  }

  function move(next) {
    if (next < 0 || next >= questions.length) return;
    if (mode === 'test' && !updateTest(active => { active.position = next; })) return;
    position = next;
    renderQuestion(true);
  }

  function finish() {
    if (mode === 'review') {
      results(formId, run);
    } else if (mode === 'test' && updateTest()) {
      const { unanswered, retriesLeft } = score(formId, run);
      const unchecked = unanswered ? `${unanswered} unchecked ${unanswered === 1 ? 'question' : 'questions'}` : '';
      const retries = retriesLeft ? `${retriesLeft} second ${retriesLeft === 1 ? 'try' : 'tries'} left` : '';
      byId('confirm-note').textContent = [unchecked, retries].filter(Boolean).join(' · ') || 'You’ve used all your tries.';
      confirm.showModal();
    }
  }

  function results(id, completed, focus = true) {
    if (confirm.open) confirm.close();
    formId = id;
    run = completed;
    activateMode('results');
    const { correct, wrong, corrected, total, unanswered } = score(id, completed);
    byId('results-title').textContent = `${forms[id]} ${completed.reset ? 'reset attempt' : 'score'}`;
    byId('results-note').textContent = completed.reset ? 'These answers were saved when the attempt was reset.' :
      completed.timedOut ? 'Time’s up. Your answers were submitted.' : 'Your answers were submitted.';
    byId('score-right').textContent = `${correct}/${total}`;
    byId('score-wrong').textContent = wrong;
    byId('score-retry').textContent = corrected;
    byId('retry-score-cell').hidden = !completed.practice;
    byId('score-blank').textContent = unanswered;
    byId('result-timestamp').textContent = `${completed.reset ? 'Reset' : 'Finished'} ${formatDate.format(completed.endedAt)}`;
    updateSaveReceipt();
    if (focus) byId('results-title').focus();
  }

  function containsResult(records) {
    const match = records.get(formId)?.history.find(attempt => attempt.id === run.id);
    return match?.endedAt === run.endedAt && Boolean(match.reset) === Boolean(run.reset) &&
      JSON.stringify(match.questionIndices) === JSON.stringify(run.questionIndices) &&
      Object.keys(run.answers).every(index => match.answers[index] === run.answers[index]) &&
      Object.entries(run.checks || {}).every(([index, tries]) => tries.every(({ choice, at }, i) => {
        const checked = match.checks?.[index]?.[i];
        return checked?.choice === choice && checked.at === at;
      }));
  }

  function updateSaveReceipt() {
    if (mode !== 'results') return;
    const savedOnline = containsResult(confirmed);
    const savedHere = containsResult(deviceSaves) || containsResult(backedUp);
    const syncing = byId('sync-status').textContent === 'Syncing…';
    const receipt = byId('result-save-status');
    if (savedOnline) receipt.textContent = accountConnected ? 'This attempt is saved online.' :
      'This attempt is saved. Sign in to see it on another device.';
    else if (syncCode && syncing) receipt.textContent = 'Saving this attempt online…';
    else if (savedHere) receipt.textContent = syncCode ?
      'This attempt is saved on this browser. It will sync when the connection returns.' :
      'This attempt is saved on this browser. Sign in to see it on another device.';
    else receipt.textContent = 'This attempt is only open in this tab. Keep it open while it saves.';
    byId('retry-sync').hidden = !syncCode || savedOnline || syncing;
  }

  byId('check-answer').addEventListener('click', () => {
    if (mode !== 'test') return;
    const at = Date.now();
    if (updateTest(active => {
      const { index: questionIndex, answer } = questions[position];
      const selected = active.answers[questionIndex];
      const tries = checksFor(active, questionIndex);
      const [first, second] = tries;
      if (!selected || second || first?.choice === answer || first?.choice === selected) return;
      active.checks ??= {};
      active.checks[questionIndex] = [...tries, { choice: selected, at }];
    })) renderIndicators();
  });
  byId('flag').addEventListener('click', () => {
    if (mode !== 'test') return;
    const { index } = questions[position];
    if (updateTest(active => { active.flags[index] = !active.flags[index]; })) renderIndicators();
  });
  byId('previous').addEventListener('click', () => move(position - 1));
  byId('next').addEventListener('click', () => position === questions.length - 1 ? finish() : move(position + 1));
  byId('finish').addEventListener('click', finish);
  byId('continue').addEventListener('click', () => confirm.close());
  byId('submit').addEventListener('click', () => {
    if (mode !== 'test' || !updateTest()) return;
    const record = read(formId);
    if (record.active?.id !== run.id) return;
    results(formId, finishRun(formId, record, Date.now()).history.at(-1));
  });
  byId('review').addEventListener('click', () => exam(formId, run, true));
  byId('other-test').addEventListener('click', () => { home(); byId('page-title').scrollIntoView(); });
  byId('retry-sync').addEventListener('click', () => {
    if (sync) sync.sync();
    else if (syncCode) connectProgress(syncCode, migrationCode);
  });
  byId('keep-attempt').addEventListener('click', () => resetDialog.close());
  byId('reset-attempt').addEventListener('click', resetAttempt);
  resetDialog.addEventListener('close', () => { pendingReset = undefined; });
  addEventListener('storage', event => {
    if (!formIds.some(id => event.key === savePrefix + id)) return;
    if (mode === 'setup') home();
    if (mode === 'test' && event.key === savePrefix + formId && updateTest()) renderIndicators();
  });

  function restoreProgress(records) {
    let changed = false;
    for (const [id, record] of records) {
      if (window.NNATSync.stable(read(id)) === window.NNATSync.stable(record)) continue;
      write(id, record, false);
      changed = true;
    }
    if (!changed) return false;
    if (mode === 'setup') home();
    if (mode === 'test' && updateTest()) renderIndicators();
    if (mode === 'results') {
      const completed = read(formId).history.find(attempt => attempt.id === run.id);
      if (completed) results(formId, completed, false);
    }
    return true;
  }

  function status(message) {
    byId('sync-status').textContent = !accountConnected && message === 'Synced online' ? 'Sign in to sync across devices' : message;
    updateSaveReceipt();
    if (awaitingProgress && message !== 'Syncing…') {
      awaitingProgress = false;
      if (mode === 'setup') home();
    }
  }

  async function connectProgress(code, legacyCode) {
    syncCode = code;
    migrationCode = legacyCode;
    awaitingProgress = true;
    status('Syncing…');
    if (mode === 'setup') home();
    try {
      sync = await online.connect({
        code,
        legacyCode,
        records: () => formIds.map(id => [id, read(id)]),
        restore: restoreProgress,
        onStatus: status,
        onConfirmed(records) {
          confirmed = new Map(records);
          updateSaveReceipt();
        },
      });
      sync.sync();
    } catch {
      status('Not synced · kept on this device');
    }
  }

  function setupProgress(backupCode, backupLegacy) {
    if (!online || location.hostname !== 'shangguanyun08.github.io') return;
    const control = byId('sign-in-sync');
    const account = online.getAccount(backupCode);
    const legacy = online.legacyCode(backupLegacy);
    if (account.code) {
      accountConnected = true;
      online.saveAccount(account.code);
      backup?.write('account-code', account.code);
      connectProgress(account.code, legacy);
    } else {
      control.hidden = false;
      const signIn = () => {
        if (!online.openAccount()) status('Use a regular browser tab to sign in for sync.');
      };
      control.addEventListener('click', signIn);
      if (legacy) connectProgress(legacy);
      else status('Saved on this device');
      if (!account.returned && online.canReuseFamilySignIn() && navigator.onLine !== false) online.openAccount(true);
    }
    for (const event of ['focus', 'online', 'pageshow', 'pagehide']) addEventListener(event, () => sync?.sync());
    document.addEventListener('visibilitychange', () => sync?.sync());
    setInterval(() => {
      if (!document.hidden) sync?.sync();
    }, 15000);
  }

  async function loadQuestions() {
    retryPack.hidden = true;
    packStatus.classList.remove('error');
    packStatus.textContent = 'Loading both tests…';
    try {
      const response = await fetch('zozeck-04-05.json');
      if (!response.ok) throw Error('Question pack unavailable');
      pack = validatePack(await response.json());
      packStatus.textContent = '';
      home();
    } catch {
      packStatus.textContent = 'The questions could not load. Try again.';
      packStatus.classList.add('error');
      retryPack.hidden = false;
    }
  }

  retryPack.addEventListener('click', loadQuestions);
  if (/^#pack=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  async function initialize() {
    backup = await online?.openBackup();
    let savedCode, savedLegacy;
    if (backup) {
      const [code, legacy, ...snapshots] = await Promise.all(['account-code', 'sync-code', ...formIds].map(key => backup.read(key)));
      savedCode = code;
      savedLegacy = legacy;
      formIds.forEach((id, index) => {
        const snapshot = snapshots[index];
        const current = read(id);
        if (snapshot) {
          backedUp.set(id, snapshot);
          write(id, online.mergeForm([current, snapshot]), false);
        } else if (current.active || current.history.length) {
          write(id, current, false);
        }
      });
    }
    setupProgress(savedCode, savedLegacy);
    home();
    loadQuestions();
  }
  initialize();
})();
