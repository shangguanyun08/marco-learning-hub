(() => {
  const formIds = ['04', '05'];
  const questionCount = 48;
  const duration = 30 * 60 * 1000;
  const savePrefix = 'harry-nnat-timed:zozeck-v1:';
  const letters = 'ABCDE';
  const byId = id => document.getElementById(id);
  const formatDate = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
  const memory = new Map();
  const clock = byId('test-clock');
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
  let numberButtons = [];
  let choiceButtons = [];
  let eliminateButtons = [];
  let pendingReset;
  const online = window.NNATTimedOnline;
  let sync;
  let syncCode;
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
    return Object.fromEntries(formIds.map(id => {
      const rows = value.forms?.[id];
      if (!Array.isArray(rows) || rows.length !== questionCount) throw Error('Missing form');
      const questions = rows.map(({ number, diagram, choices, answer }, index) => {
        if (number !== index + 1 || !isImage(diagram) || !Array.isArray(choices) ||
            choices.length !== 5 || !choices.every(isImage) || !/^[A-E]$/.test(answer)) {
          throw Error('Invalid question');
        }
        return { diagram, choices, answer };
      });
      return [id, questions];
    }));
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
    const endedAt = Math.min(now, active.deadline);
    const finished = { ...active, endedAt, timedOut: now >= active.deadline };
    const [next = null, ...pending] = record.pending || [];
    const updated = { ...record, active: next, pending, history: [...record.history, finished] };
    write(id, updated);
    return updated;
  }

  function currentRecord(id, now = Date.now()) {
    let record = read(id);
    while (record.active && now >= record.active.deadline) record = finishRun(id, record, now);
    const expired = record.pending?.filter(attempt => now >= attempt.deadline) || [];
    if (expired.length) {
      const history = [...record.history, ...expired.map(attempt => ({ ...attempt, endedAt: attempt.deadline, timedOut: true }))];
      record = {
        ...record,
        pending: record.pending.filter(attempt => now < attempt.deadline),
        history: history.sort((a, b) => a.endedAt - b.endedAt),
      };
      write(id, record);
    }
    return record;
  }

  function score(id, completed) {
    let correct = 0;
    let wrong = 0;
    pack[id].forEach((question, index) => {
      const choice = completed.answers[index];
      if (choice === question.answer) correct++;
      else if (choice) wrong++;
    });
    return { correct, wrong, unanswered: questionCount - correct - wrong };
  }

  function activateMode(next) {
    mode = next;
    byId('setup').hidden = next !== 'setup';
    byId('test').hidden = next !== 'test' && next !== 'review';
    byId('results').hidden = next !== 'results';
    byId('clock-panel').hidden = next !== 'test';
  }

  function home() {
    activateMode('setup');
    const resets = [];
    const openHistory = new Set(Array.from(byId('forms').querySelectorAll('details[open]'), item => item.dataset.form));
    const cards = formIds.map(id => {
      const { active, history } = currentRecord(id);
      const completed = history.findLast(attempt => !attempt.reset);
      const card = element('article', '', 'form-card');
      const summary = element('div');
      summary.append(element('h2', `ZOZECK TEST-${id}`), element('p', '48 questions · 30 minutes'));
      if (pack && completed) {
        summary.append(element('p', `Last score ${score(id, completed).correct}/48 · ${formatDate.format(completed.endedAt)}`));
      }
      const actions = element('div', '', 'result-actions');
      const begin = button(active ? 'Resume test' : completed ? 'Retake test' : 'Start test', 'button primary', () => start(id));
      begin.id = `begin-test-${id}`;
      begin.disabled = !pack || awaitingProgress;
      actions.append(begin);
      if (pack && completed) actions.append(button('View last score', 'button secondary', () => results(id, completed)));
      if (pack && active) resets.push(button(`Reset TEST-${id}`, 'button secondary', () => requestReset(id, active.id)));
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
      const { correct, unanswered } = score(id, attempt);
      const outcome = attempt.reset ? `Reset · ${questionCount - unanswered} answered` :
        `${attempt.timedOut ? 'Time ran out' : 'Finished'} · ${correct}/${questionCount}`;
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
    byId('reset-title').textContent = `Reset TEST-${id}?`;
    resetDialog.showModal();
  }

  function resetAttempt() {
    if (!pendingReset) return;
    const { id, attemptId } = pendingReset;
    const record = currentRecord(id);
    if (record.active?.id === attemptId) {
      const [next = null, ...pending] = record.pending || [];
      const endedAt = Date.now();
      const history = [...record.history, { ...record.active, endedAt, reset: true }];
      write(id, { ...record, active: next, pending, history, resets: { ...record.resets, [attemptId]: endedAt } });
      byId('announcement').textContent = `TEST-${id} was reset and saved in Attempt history.`;
    }
    resetDialog.close();
    home();
    byId(`begin-test-${id}`).focus();
  }

  function start(id) {
    if (!pack) return;
    const now = Date.now();
    const record = currentRecord(id, now);
    if (!record.active) {
      record.active = { id: crypto.randomUUID(), startedAt: now, deadline: now + duration, position: 0, answers: {}, flags: {} };
      write(id, record);
    }
    exam(id, record.active, false);
  }

  function exam(id, attempt, reviewing) {
    formId = id;
    run = attempt;
    position = reviewing ? 0 : attempt.position;
    activateMode(reviewing ? 'review' : 'test');
    byId('test-title').textContent = reviewing ? `Review TEST-${id}` : `ZOZECK TEST-${id}`;
    byId('flag').hidden = reviewing;
    byId('finish').textContent = reviewing ? 'Back to score' : 'Finish & score';
    byId('number-legend').textContent = reviewing ?
      'Green = correct. Red = wrong. White = unanswered.' : 'Blue = answered. Gold corner = flagged.';
    numberButtons = pack[id].map((_, index) => button(String(index + 1), '', () => move(index)));
    byId('number-grid').replaceChildren(...numberButtons);
    renderQuestion(false);
    byId('test').scrollIntoView({ block: 'start' });
    questionTitle.focus({ preventScroll: true });
    tick();
  }

  function updateTest(action) {
    const now = Date.now();
    const record = currentRecord(formId, now);
    if (record.active?.id !== run.id) {
      const completed = record.history.find(item => item.id === run.id);
      if (completed) results(formId, completed);
      else home();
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

  function statusText(index) {
    const choice = run.answers[index];
    if (!choice) return 'Unanswered';
    if (mode === 'test') return 'Answered';
    return choice === pack[formId][index].answer ? 'Correct' : 'Wrong';
  }

  function renderIndicators() {
    const answered = Object.keys(run.answers).length;
    byId('test-progress').textContent = `${answered} of ${questionCount} answered`;
    numberButtons.forEach((node, index) => {
      const state = statusText(index);
      node.className = state === 'Unanswered' ? '' : state.toLowerCase();
      node.classList.toggle('flagged', Boolean(run.flags[index]) && mode === 'test');
      node.setAttribute('aria-current', String(index === position));
      node.setAttribute('aria-label', `Question ${index + 1} · ${state}${node.classList.contains('flagged') ? ' · Flagged' : ''}`);
    });
    const flag = byId('flag');
    flag.setAttribute('aria-pressed', String(Boolean(run.flags[position])));
    flag.textContent = run.flags[position] ? 'Flagged · Remove' : 'Flag for later';
    choiceButtons.forEach((node, index) => {
      const eliminate = eliminateButtons[index];
      const crossedOut = mode === 'test' && Boolean((run.eliminated?.[position] || 0) & (1 << index));
      node.setAttribute('aria-pressed', String(run.answers[position] === letters[index]));
      node.classList.toggle('crossed-out', crossedOut);
      eliminate.setAttribute('aria-pressed', String(crossedOut));
      eliminate.setAttribute('aria-label', `Cross out choice ${letters[index]}`);
      eliminate.title = crossedOut ? `Restore choice ${letters[index]}` : `Cross out choice ${letters[index]}`;
    });
  }

  function markChoice(active, index, selected) {
    active.eliminated ??= {};
    const mask = active.eliminated[position] || 0;
    const choice = letters[index];
    const bit = 1 << index;
    if (selected) {
      active.answers[position] = choice;
      active.eliminated[position] = mask & ~bit;
    } else {
      if (active.answers[position] === choice) delete active.answers[position];
      active.eliminated[position] = mask ^ bit;
    }
  }

  function renderQuestion(focus) {
    const item = pack[formId][position];
    const reviewing = mode === 'review';
    questionTitle.textContent = `Question ${position + 1} of ${questionCount}`;
    const diagram = byId('diagram');
    diagram.src = item.diagram;
    diagram.alt = `Diagram for question ${position + 1}`;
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
      choose.disabled = reviewing;
      eliminate.hidden = reviewing;
      choose.classList.toggle('correct', reviewing && item.answer === letter);
      choose.classList.toggle('wrong', reviewing && run.answers[position] === letter && item.answer !== letter);
      choose.append(element('span', letter, 'choice-letter'), image);
      row.append(choose, eliminate);
      choiceButtons.push(choose);
      eliminateButtons.push(eliminate);
      return row;
    });
    byId('choices').replaceChildren(...rows);
    const feedback = byId('feedback');
    feedback.hidden = !reviewing;
    feedback.textContent = reviewing ?
      `Your answer ${run.answers[position] || '—'} · Correct answer ${item.answer}` : '';
    byId('previous').disabled = position === 0;
    const next = byId('next');
    next.textContent = position < questionCount - 1 ? 'Next →' : reviewing ? 'Back to score' : 'Finish & score';
    renderIndicators();
    if (focus) questionTitle.focus();
  }

  function move(next) {
    if (next < 0 || next >= questionCount) return;
    if (mode === 'test' && !updateTest(active => { active.position = next; })) return;
    position = next;
    renderQuestion(true);
  }

  function finish() {
    if (mode === 'review') {
      results(formId, run);
    } else if (mode === 'test' && updateTest()) {
      const blanks = questionCount - Object.keys(run.answers).length;
      byId('confirm-note').textContent = blanks ?
        `You have ${blanks} unanswered ${blanks === 1 ? 'question' : 'questions'}.` : 'All questions have an answer.';
      confirm.showModal();
    }
  }

  function results(id, completed) {
    if (confirm.open) confirm.close();
    formId = id;
    run = completed;
    activateMode('results');
    const { correct, wrong, unanswered } = score(id, completed);
    byId('results-title').textContent = `TEST-${id} ${completed.reset ? 'reset attempt' : 'score'}`;
    byId('results-note').textContent = completed.reset ? 'These answers were saved when the attempt was reset.' :
      completed.timedOut ? 'Time’s up. Your answers were submitted.' : 'Your answers were submitted.';
    byId('score-right').textContent = `${correct}/48`;
    byId('score-wrong').textContent = wrong;
    byId('score-blank').textContent = unanswered;
    byId('result-timestamp').textContent = `${completed.reset ? 'Reset' : 'Finished'} ${formatDate.format(completed.endedAt)}`;
    updateSaveReceipt();
    byId('results-title').focus();
  }

  function containsResult(records) {
    const match = records.get(formId)?.history.find(attempt => attempt.id === run.id);
    return match?.endedAt === run.endedAt && Boolean(match.reset) === Boolean(run.reset) &&
      Object.keys(run.answers).every(index => match.answers[index] === run.answers[index]);
  }

  function updateSaveReceipt() {
    if (mode !== 'results') return;
    const savedOnline = containsResult(confirmed);
    const savedHere = containsResult(deviceSaves) || containsResult(backedUp);
    const syncing = byId('sync-status').textContent === 'Syncing…';
    const receipt = byId('result-save-status');
    if (savedOnline) receipt.textContent = 'This attempt is saved online.';
    else if (syncCode && syncing) receipt.textContent = 'Saving this attempt online…';
    else if (savedHere) receipt.textContent = syncCode ?
      'This attempt is saved on this browser. It will sync when the connection returns.' :
      'This attempt is saved on this browser. Link it to see the history on another device.';
    else receipt.textContent = 'This attempt is only open in this tab. Keep it open while it saves.';
    byId('retry-sync').hidden = !syncCode || savedOnline || syncing;
  }

  function tick() {
    if (mode !== 'test') return;
    const remaining = Math.max(0, Math.ceil((run.deadline - Date.now()) / 1000));
    if (remaining === 0) {
      updateTest();
      return;
    }
    clock.classList.toggle('ending', remaining <= 60);
    clock.textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
  }

  byId('flag').addEventListener('click', () => {
    if (mode !== 'test') return;
    if (updateTest(active => { active.flags[position] = !active.flags[position]; })) renderIndicators();
  });
  byId('previous').addEventListener('click', () => move(position - 1));
  byId('next').addEventListener('click', () => position === questionCount - 1 ? finish() : move(position + 1));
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
    else if (syncCode) connectProgress(syncCode);
  });
  byId('keep-attempt').addEventListener('click', () => resetDialog.close());
  byId('reset-attempt').addEventListener('click', resetAttempt);
  resetDialog.addEventListener('close', () => { pendingReset = undefined; });
  addEventListener('storage', event => {
    if (!formIds.some(id => event.key === savePrefix + id)) return;
    if (mode === 'setup') home();
    if (mode === 'test' && event.key === savePrefix + formId && updateTest()) renderIndicators();
  });
  document.addEventListener('visibilitychange', tick);
  setInterval(tick, 250);

  function restoreProgress(records) {
    let changed = false;
    for (const [id, record] of records) {
      if (window.NNATSync.stable(read(id)) === window.NNATSync.stable(record)) continue;
      write(id, record, false);
      changed = true;
    }
    if (!changed) return;
    if (mode === 'setup') home();
    if (mode === 'test' && updateTest()) renderIndicators();
  }

  function status(message) {
    byId('sync-status').textContent = message;
    updateSaveReceipt();
    if (awaitingProgress && message !== 'Syncing…') {
      awaitingProgress = false;
      if (mode === 'setup') home();
    }
  }

  async function connectProgress(code) {
    syncCode = code;
    online.saveCode(code);
    backup?.write('sync-code', code);
    awaitingProgress = true;
    status('Syncing…');
    if (mode === 'setup') home();
    try {
      sync = await online.connect({
        code,
        records: () => formIds.map(id => [id, read(id)]),
        restore: restoreProgress,
        onStatus: status,
        onConfirmed(records, group) {
          confirmed = new Map(records);
          byId('history-id').textContent = `History ${group}`;
          updateSaveReceipt();
        },
      });
      sync.sync();
    } catch {
      status('Not synced · kept on this device');
    }
  }

  function setupProgressLink(backupCode) {
    if (!online || location.hostname !== 'shangguanyun08.github.io') return;
    const control = byId('progress-link-button');
    const panel = byId('progress-link-panel');
    const link = byId('progress-link');
    control.hidden = false;
    control.setAttribute('aria-expanded', 'false');
    const { incoming, saved } = online.getCodes(backupCode);
    if (incoming && saved && incoming !== saved) {
      const switchPanel = byId('switch-progress-panel');
      switchPanel.hidden = false;
      control.hidden = true;
      status('Choose a progress link');
      const selectLink = code => {
        switchPanel.hidden = true;
        control.hidden = false;
        connectProgress(code);
      };
      byId('keep-progress-link').addEventListener('click', () => {
        history.replaceState(null, '', location.pathname + location.search);
        selectLink(saved);
      });
      byId('use-progress-link').addEventListener('click', () => selectLink(incoming));
    } else if (incoming || saved) {
      connectProgress(incoming || saved);
    } else {
      status('Saved on this device');
    }
    control.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      control.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) {
        byId('share-progress-link').hidden = !syncCode;
        byId('create-progress-link').hidden = Boolean(syncCode);
        if (syncCode) link.value = online.progressLink(syncCode);
      }
    });
    byId('create-progress-link').addEventListener('click', () => {
      if (syncCode) return;
      connectProgress(online.createCode());
      byId('create-progress-link').hidden = true;
      byId('share-progress-link').hidden = false;
      link.value = online.progressLink(syncCode);
    });
    byId('open-progress-link').addEventListener('click', () => {
      const input = byId('existing-progress-link');
      const code = /#sync=([a-f\d]{64})$/i.exec(input.value.trim())?.[1]?.toLowerCase();
      if (code) {
        location.hash = 'sync=' + code;
        location.reload();
      } else {
        input.setCustomValidity('Paste the full progress link from the linked device.');
        input.reportValidity();
      }
    });
    byId('existing-progress-link').addEventListener('input', event => event.target.setCustomValidity(''));
    byId('copy-progress-link').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(link.value);
        byId('announcement').textContent = 'Progress link copied.';
      } catch {
        link.select();
      }
    });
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
    let savedCode;
    if (backup) {
      const [code, ...snapshots] = await Promise.all(['sync-code', ...formIds].map(key => backup.read(key)));
      savedCode = code;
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
    setupProgressLink(savedCode);
    home();
    loadQuestions();
  }
  initialize();
})();
