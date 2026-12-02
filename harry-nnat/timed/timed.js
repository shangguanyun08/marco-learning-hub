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
  const fileInput = byId('pack');
  const questionTitle = byId('question-title');
  const packStatus = byId('pack-status');
  let storageAvailable = true;
  let database;
  let pack;
  let mode = 'setup';
  let formId;
  let run;
  let position = 0;
  let numberButtons = [];
  let choiceButtons = [];
  let eliminateButtons = [];
  let pendingReset;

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

  function openDatabase() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open('harry-nnat-timed-packs', 1);
      request.addEventListener('upgradeneeded', () => request.result.createObjectStore('packs'));
      request.addEventListener('success', () => resolve(request.result));
      request.addEventListener('error', () => reject(request.error));
    });
    return database;
  }

  async function accessPack(next) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('packs', next ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('packs');
      const request = next ? store.put(next, 'zozeck-04-05-v1') : store.get('zozeck-04-05-v1');
      transaction.addEventListener('complete', () => resolve(request.result));
      transaction.addEventListener('abort', () => reject(transaction.error));
      transaction.addEventListener('error', () => reject(transaction.error));
    });
  }

  function read(id) {
    if (storageAvailable) {
      try {
        const text = localStorage.getItem(savePrefix + id);
        if (text) {
          const record = JSON.parse(text);
          if (record && Array.isArray(record.history)) {
            memory.set(id, record);
            return record;
          }
        }
      } catch {
        storageAvailable = false;
      }
    }
    return memory.get(id) || { active: null, history: [] };
  }

  function write(id, record) {
    memory.set(id, record);
    if (!storageAvailable) return;
    try {
      localStorage.setItem(savePrefix + id, JSON.stringify(record));
    } catch {
      storageAvailable = false;
      byId('announcement').textContent = 'Keep this tab open to continue your test.';
    }
  }

  function finishRun(id, record, now) {
    const active = record.active;
    const endedAt = Math.min(now, active.deadline);
    const finished = { ...active, endedAt, timedOut: now >= active.deadline };
    const updated = { active: null, history: [...record.history, finished] };
    write(id, updated);
    return updated;
  }

  function currentRecord(id, now = Date.now()) {
    const record = read(id);
    return record.active && now >= record.active.deadline ? finishRun(id, record, now) : record;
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
    const cards = formIds.map(id => {
      const { active, history } = currentRecord(id);
      const completed = history.at(-1);
      const card = element('article', '', 'form-card');
      const summary = element('div');
      summary.append(element('h2', `ZOZECK TEST-${id}`), element('p', '48 questions · 30 minutes'));
      if (pack && completed) {
        summary.append(element('p', `Last score ${score(id, completed).correct}/48 · ${formatDate.format(completed.endedAt)}`));
      }
      const actions = element('div', '', 'result-actions');
      const begin = button(active ? 'Resume test' : completed ? 'Retake test' : 'Start test', 'button primary', () => start(id));
      begin.id = `begin-test-${id}`;
      begin.disabled = !pack;
      actions.append(begin);
      if (pack && completed) actions.append(button('View last score', 'button secondary', () => results(id, completed)));
      if (pack && active) resets.push(button(`Reset TEST-${id}`, 'button secondary', () => requestReset(id, active.id)));
      card.append(summary, actions);
      return card;
    });
    byId('forms').replaceChildren(...cards);
    byId('reset-actions').replaceChildren(...resets);
    byId('reset-actions').hidden = resets.length === 0;
    byId('setup-note').hidden = Boolean(pack);
    byId('pack-picker').hidden = Boolean(pack);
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
      write(id, { ...record, active: null });
      byId('announcement').textContent = `TEST-${id} was reset. You can start again.`;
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
      action(run);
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
    byId('results-title').textContent = `TEST-${id} score`;
    byId('results-note').textContent = completed.timedOut ? 'Time’s up. Your answers were submitted.' : 'Your answers were submitted.';
    byId('score-right').textContent = `${correct}/48`;
    byId('score-wrong').textContent = wrong;
    byId('score-blank').textContent = unanswered;
    byId('result-timestamp').textContent = `Finished ${formatDate.format(completed.endedAt)}`;
    byId('results-title').focus();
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
  byId('keep-attempt').addEventListener('click', () => resetDialog.close());
  byId('reset-attempt').addEventListener('click', resetAttempt);
  resetDialog.addEventListener('close', () => { pendingReset = undefined; });
  addEventListener('storage', event => {
    if (!event.key?.startsWith(savePrefix)) return;
    if (mode === 'setup') home();
    if (mode === 'test' && event.key === savePrefix + formId && updateTest()) renderIndicators();
  });
  document.addEventListener('visibilitychange', tick);
  setInterval(tick, 250);

  async function installPack(value) {
    pack = validatePack(value);
    let saved = false;
    try {
      await accessPack(value);
      saved = true;
    } catch {
      // The test still works in this tab if browser storage is unavailable.
    }
    packStatus.textContent = saved ? 'Both tests are ready in this browser.' : 'Both tests are ready for this visit.';
    home();
    return saved;
  }

  async function openPrivatePack(secret) {
    fileInput.disabled = true;
    packStatus.textContent = 'Loading both tests…';
    try {
      const bytes = Uint8Array.from(atob(secret.replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0));
      const [response, key] = await Promise.all([
        fetch('zozeck-04-05.pack'),
        crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']),
      ]);
      if (!response.ok) throw Error('Question pack unavailable');
      const encrypted = new Uint8Array(await response.arrayBuffer());
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: encrypted.subarray(0, 12) }, key, encrypted.subarray(12));
      const saved = await installPack(JSON.parse(new TextDecoder().decode(plain)));
      if (saved) history.replaceState(null, '', location.pathname + location.search);
    } catch {
      packStatus.textContent = 'This browser could not load the tests from the link. You can reopen the private link or choose the question pack file.';
      packStatus.classList.add('error');
    } finally {
      fileInput.disabled = false;
    }
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    fileInput.disabled = true;
    packStatus.classList.remove('error');
    try {
      if (file.size > 24 * 1024 * 1024) throw Error('File too large');
      await installPack(JSON.parse(await file.text()));
    } catch {
      packStatus.textContent = 'Choose the ZOZECK Tests 04 and 05 question pack in JSON format.';
      packStatus.classList.add('error');
    } finally {
      fileInput.value = '';
      fileInput.disabled = false;
    }
  });

  home();
  const secret = /^#pack=([A-Za-z0-9_-]{43})$/.exec(location.hash)?.[1];
  accessPack().then(saved => {
    if (!saved || pack) return;
    pack = validatePack(saved);
    home();
    if (secret) history.replaceState(null, '', location.pathname + location.search);
  }).catch(() => {}).then(() => {
    if (!pack && secret) return openPrivatePack(secret);
  });
})();
