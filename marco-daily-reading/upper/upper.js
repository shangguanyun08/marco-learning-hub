(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const workKey = 'marco-upper-reading-v1';
  const typeName = {vocabulary: 'Vocabulary in context', inference: 'Inference'};
  const letters = ['A', 'B', 'C', 'D'];
  const embedded = $('#upper-packet');
  let pack;
  let work = {};
  try {
    work = JSON.parse(localStorage.getItem(workKey) || '{}') || {};
  } catch {
    $('#save-status').textContent = 'Progress is saved only while this page stays open.';
  }

  function validate(data) {
    const isScan = scan => scan && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(scan.src)
      && Number.isInteger(scan.width) && scan.width > 0 && scan.width < 3000
      && Number.isInteger(scan.height) && scan.height > 0 && scan.height < 3000
      && typeof scan.text === 'string';
    const isLine = line => Array.isArray(line) && line.length === 5
      && line.slice(0,4).every(n => Number.isInteger(n) && n >= 0 && n <= 3000) && typeof line[4] === 'string';
    const valid = data?.schema === 1 && Array.isArray(data.tests) && data.tests.length === 9
      && data.tests.every((test,index) => test.number === index + 1 && test.passages && Array.isArray(test.questions)
        && test.questions.length > 0 && test.questions.length <= 36
        && test.questions.every(q => Number.isInteger(q.number) && q.number >= 1 && q.number <= 36
          && Object.hasOwn(typeName,q.skill) && letters.includes(q.answer) && isScan(q.scan)
          && Object.hasOwn(test.passages,q.passage))
        && Object.values(test.passages).every(p => Array.isArray(p.panels) && p.panels.length > 0
          && p.panels.every(panel => isScan(panel) && Array.isArray(panel.lines) && panel.lines.every(isLine))));
    if (!valid) throw new Error('This file does not contain the Upper Tests 1–9 practice set.');
    return data;
  }

  function save() {
    try {
      localStorage.setItem(workKey, JSON.stringify(work));
      $('#save-status').textContent = 'Progress saved in this browser';
    } catch {
      $('#save-status').textContent = 'Progress is saved only while this page stays open.';
    }
  }

  function packetStorage(mode, operation) {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open(workKey, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction('files',mode);
        const result = operation(transaction.objectStore('files'));
        transaction.oncomplete = () => { db.close(); resolve(result.result); };
        transaction.onabort = () => { db.close(); reject(transaction.error); };
        transaction.onerror = () => { db.close(); reject(transaction.error); };
      };
    });
  }

  function make(tag, text, attributes = {}) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    for (const [name,value] of Object.entries(attributes)) element.setAttribute(name,value);
    return element;
  }

  function scanImage(scan, alt) {
    return make('img', '', {class:'scan-image',src:scan.src,width:scan.width,height:scan.height,alt,loading:'lazy'});
  }

  function currentTest() {
    return pack.tests[Number($('#test').value) - 1];
  }

  function record(test, question) {
    const name = test.number + ':' + question.number;
    return work[name] ??= {};
  }

  function updateScore() {
    const test = currentTest();
    const marked = test.questions.map(q => [q, record(test,q)]).filter(([,r]) => r.checked);
    const right = marked.filter(([q,r]) => q.answer === r.choice).length;
    $('#score').textContent = marked.length + ' / ' + test.questions.length + ' answered · ' + right + ' correct';
  }

  function makeCard(test, q) {
    const attempt = record(test,q);
    const id = 'q' + q.number;
    const card = make('article','',{class:'question-card workspace',id,tabindex:'-1','aria-labelledby':id+'-title'});
    const left = make('section','',{class:'panel'});
    left.append(make('p','READ THE PASSAGE',{class:'eyebrow'}),make('h2','Passage ' + q.passage));
    const scans = make('div','',{class:'passage-scan'});
    left.append(scans);
    const allLines = [];
    const parts = test.passages[q.passage].panels;
    for (const part of parts) {
      const imagePanel = make('div','',{class:'scan-panel'});
      imagePanel.append(scanImage(part, part.lines.length ? 'Source passage scan' : part.text));
      for (const [x,y,w,h,words] of part.lines) {
        const lineIndex = allLines.length;
        const line = make('button','',{class:'scan-line',type:'button','aria-label':words,'aria-pressed':'false'});
        line.style.left = x / part.width * 100 + '%';
        line.style.top = y / part.height * 100 + '%';
        line.style.width = w / part.width * 100 + '%';
        line.style.height = h / part.height * 100 + '%';
        line.addEventListener('click', event => {
          const previous = attempt.highlight;
          if (event.shiftKey && previous?.length) {
            attempt.highlight = [Math.min(previous[0],lineIndex),Math.max(previous.at(-1),lineIndex)];
          } else if (previous?.[0] === lineIndex && previous.at(-1) === lineIndex) {
            delete attempt.highlight;
          } else {
            attempt.highlight = [lineIndex,lineIndex];
          }
          paint();
          save();
        });
        imagePanel.append(line);
        allLines.push(line);
      }
      scans.append(imagePanel);
    }
    const right = make('section','',{class:'panel'});
    right.append(make('p',typeName[q.skill].toUpperCase(),{class:'eyebrow'}),
      make('h2','Question ' + q.number,{id:id+'-title'}),
      scanImage(q.scan,q.scan.text));
    right.lastElementChild.classList.add('choice-scan');
    const options = make('fieldset');
    options.append(make('legend','Choose your answer'));
    const choices = make('div','',{class:'choices'});
    for (const letter of letters) {
      const label = make('label','',{class:'letter-choice'});
      const input = make('input','',{type:'radio',name:id+'-choice',value:letter});
      input.addEventListener('change',() => { attempt.choice = letter; paint(); save(); });
      label.append(input,document.createTextNode(letter));
      choices.append(label);
    }
    options.append(choices);
    const controls = make('div','',{class:'tools'});
    const check = make('button','Check answer',{type:'button',class:'primary'});
    const clear = make('button','Clear highlight',{type:'button'});
    const feedback = make('p','',{class:'feedback',role:'status'});
    controls.append(check,clear);
    check.addEventListener('click', () => {
      if (!attempt.choice || !attempt.highlight || attempt.checked) return;
      attempt.checked = true;
      paint();
      save();
      updateScore();
    });
    clear.addEventListener('click',() => { delete attempt.highlight; paint(); save(); });
    right.append(options,controls,feedback,make('p','Source PDF · page ' + q.page + (q.experimental?' · EXP':''),{class:'meta'}));
    card.append(left,right);

    function paint() {
      allLines.forEach((line,i) => {
        const selected = !!attempt.highlight && i >= attempt.highlight[0] && i <= attempt.highlight.at(-1);
        line.classList.toggle('selected',selected);
        line.setAttribute('aria-pressed',selected);
        line.disabled = !!attempt.checked;
      });
      for (const label of choices.children) {
        const input = label.firstElementChild;
        input.checked = input.value === attempt.choice;
        input.disabled = !!attempt.checked;
        label.classList.toggle('correct',!!attempt.checked && input.value === q.answer);
        label.classList.toggle('incorrect',!!attempt.checked && input.checked && input.value !== q.answer);
      }
      check.disabled = !!attempt.checked || !attempt.choice || !attempt.highlight;
      clear.disabled = !!attempt.checked || !attempt.highlight;
      controls.hidden = !!attempt.checked;
      feedback.hidden = !attempt.checked;
      if (attempt.checked) {
        const correct = attempt.choice === q.answer;
        feedback.classList.toggle('good',correct);
        feedback.textContent = correct ? 'Correct. Answer ' + q.answer + '.' : 'You chose ' + attempt.choice + '. Correct answer ' + q.answer + '.';
      }
    }
    paint();
    return card;
  }

  function render() {
    const test = currentTest();
    const skill = $('#skill').value;
    const shown = test.questions.filter(q => skill === 'all' || q.skill === skill);
    $('#question').replaceChildren(make('option','Choose a question',{value:''}), ...shown.map(q =>
      make('option','Question ' + q.number,{value:q.number})));
    $('#workspace').replaceChildren(...shown.map(q => makeCard(test,q)));
    updateScore();
  }

  function mount(data) {
    pack = validate(data);
    const questions = pack.tests.flatMap(test => test.questions);
    const vocab = questions.filter(q => q.skill === 'vocabulary').length;
    $('#counts').textContent = questions.length + ' questions · ' + vocab + ' vocabulary · ' + (questions.length-vocab) + ' inference';
    $('#open-pack').hidden = true;
    $('#practice').hidden = false;
    $('#test').replaceChildren(...pack.tests.map(test =>
      make('option','Test ' + test.number + ' · ' + test.questions.length + ' questions',{value:test.number})));
    render();
  }

  $('#test').addEventListener('change',render);
  $('#skill').addEventListener('change',render);
  $('#question').addEventListener('change',() => {
    const card = document.getElementById('q' + $('#question').value);
    card?.focus({preventScroll:true});
    card?.scrollIntoView({block:'start'});
  });
  $('#pack-file').addEventListener('change',async event => {
    const [file] = event.target.files;
    if (!file) return;
    try {
      const contents = await file.text();
      const match = contents.match(/<script type="application\/json" id="upper-packet">([^]*?)<\/script>/);
      const data = validate(JSON.parse(match ? match[1] : contents));
      mount(data);
      try {
        await packetStorage('readwrite', store => store.put(data,'upper'));
      } catch {
        $('#save-status').textContent = 'Keep your Upper file to open the questions again.';
      }
    } catch (error) {
      $('#pack-status').textContent = error.message;
    }
    event.target.value = '';
  });

  async function start() {
    if (embedded) {
      mount(JSON.parse(embedded.textContent));
      return;
    }
    try {
      const cached = await packetStorage('readonly', store => store.get('upper'));
      if (cached) mount(cached);
    } catch {}
    $('#pack-status').textContent = '';
  }
  void start();
})();
