(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const workKey = 'marco-upper-reading-v1';
  const typeName = {vocabulary: 'Vocabulary in context', inference: 'Inference'};
  const letters = ['A', 'B', 'C', 'D'];
  const embedded = $('#upper-packet');
  const erbOfficial = window.erbOfficialPractice;
  const startOnErb = new URLSearchParams(location.search).get('test') === 'erb';
  let tests = [];
  let work = {};
  try {
    work = JSON.parse(localStorage.getItem(workKey) || '{}') || {};
  } catch {
    $('#save-status').textContent = 'Progress is saved only while this page stays open.';
  }

  function validate(data) {
    const isText = text => typeof text === 'string' && !!text.trim();
    const isLine = line => line && isText(line.text) &&
      (line.number === null || (Number.isInteger(line.number) && line.number > 0));
    const valid = data?.schema === 2 && Array.isArray(data.tests) && data.tests.length === 9
      && data.tests.every((test,index) => test.number === index + 1 && test.passages && Array.isArray(test.questions)
        && test.questions.length > 0 && test.questions.length <= 36
        && test.questions.every(q => Number.isInteger(q.number) && q.number >= 1 && q.number <= 36
          && Object.hasOwn(typeName,q.skill) && letters.includes(q.answer) && isText(q.prompt)
          && Array.isArray(q.choices) && q.choices.length === 4 && q.choices.every(isText)
          && Object.hasOwn(test.passages,q.passage))
        && Object.values(test.passages).every(p => Array.isArray(p.lines) && p.lines.length > 0
          && p.lines.every(isLine) && Array.isArray(p.previousLines)
          && p.previousLines.every(i => Number.isInteger(i) && i >= 0 && i < p.lines.length)));
    if (!valid) throw new Error('Select the text edition of Upper.html for Tests 1–9.');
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

  function activeTests() {
    const value = $('#test').value;
    return value === 'all' ? tests : tests.filter(test => test.number === Number(value));
  }

  function testName(test) {
    return test.label || 'Test ' + test.number;
  }

  function questionId(test, question) {
    return 'q' + test.number + '-' + question.number;
  }

  function record(test, question) {
    const name = test.number + ':' + question.number;
    return work[name] ??= {};
  }

  function updateScore() {
    const entries = activeTests().flatMap(test => test.questions.map(q => [q,record(test,q)]));
    const marked = entries.filter(([,r]) => r.checked);
    const right = marked.filter(([q,r]) => q.answer === r.choice).length;
    $('#score').textContent = marked.length + ' / ' + entries.length + ' answered · ' + right + ' correct';
  }

  function makeCard(test, q) {
    const attempt = record(test,q);
    const passage = test.passages[q.passage];
    if (attempt.highlight && attempt.highlightEdition !== 2) {
      const mapped = attempt.highlight.map(i => passage.previousLines[i]);
      if (mapped.every(Number.isInteger)) attempt.highlight = mapped;
      else delete attempt.highlight;
      attempt.highlightEdition = 2;
    }
    const id = questionId(test,q);
    const card = make('article','',{class:'question-card workspace',id,tabindex:'-1','aria-labelledby':id+'-title'});
    const left = make('section','',{class:'panel'});
    left.append(make('p','READ THE PASSAGE',{class:'eyebrow'}),make('h2',passage.title || 'Passage ' + q.passage));
    const textPanel = make('div','',{class:'passage-text'});
    left.append(textPanel);
    const lineClass = passage.title ? 'passage-line sentence' : 'passage-line';
    const allLines = passage.lines.map((entry,lineIndex) => {
      const line = make('button','',{class:lineClass,type:'button','aria-pressed':'false',
        'aria-label':entry.number === null ? entry.text : 'Line ' + entry.number + '. ' + entry.text});
      if (entry.breakBefore) line.classList.add('paragraph-start');
      if (!passage.title) line.append(make('span',entry.number ?? '',{class:'line-number'}));
      line.append(make('span',entry.text,{class:'line-text'}));
      line.addEventListener('click', event => {
        if (window.getSelection()?.toString().trim()) return;
        const previous = attempt.highlight;
        if (event.shiftKey && previous?.length) {
          attempt.highlight = [Math.min(previous[0],lineIndex),Math.max(previous.at(-1),lineIndex)];
        } else if (previous?.[0] === lineIndex && previous.at(-1) === lineIndex) {
          delete attempt.highlight;
        } else {
          attempt.highlight = [lineIndex,lineIndex];
        }
        attempt.highlightEdition = 2;
        paint();
        save();
      });
      textPanel.append(line);
      return line;
    });
    const right = make('section','',{class:'panel'});
    right.append(make('p',typeName[q.skill].toUpperCase(),{class:'eyebrow'}),
      make('h2','Question ' + q.number,{id:id+'-title'}),
      make('p',q.prompt,{class:'question-prompt'}));
    if (q.sourceNote) right.append(make('p',q.sourceNote,{class:'meta'}));
    const options = make('fieldset');
    options.append(make('legend','Choose your answer'));
    const choices = make('div','',{class:'choices'});
    for (const [index,letter] of letters.entries()) {
      const label = make('label','',{class:'letter-choice'});
      const input = make('input','',{type:'radio',name:id+'-choice',value:letter});
      input.addEventListener('change',() => { attempt.choice = letter; paint(); save(); });
      label.append(input,make('strong',letter + '.'),make('span',q.choices[index]));
      choices.append(label);
    }
    options.append(choices);
    const controls = make('div','',{class:'tools'});
    const check = make('button','Check answer',{type:'button',class:'primary'});
    const clear = make('button','Clear highlight',{type:'button'});
    const feedback = make('p','',{class:'feedback',role:'status'});
    const clue = make('details','',{class:'evidence-clue',hidden:''});
    if (q.clue) {
      const evidence = passage.lines.slice(q.clue[0],q.clue[1]+1).map(line => line.text).join(' ');
      clue.append(make('summary','Show supporting evidence'),make('p',evidence),make('p',q.explanation));
      clue.addEventListener('toggle',paint);
    }
    controls.append(check,clear);
    check.addEventListener('click', () => {
      if (!attempt.choice || !attempt.highlight || attempt.checked) return;
      attempt.checked = true;
      paint();
      save();
      updateScore();
    });
    clear.addEventListener('click',() => { delete attempt.highlight; paint(); save(); });
    const source = make('p','',{class:'meta'});
    if (test.sourceUrl) {
      source.append(make('a','Original question on page ' + q.page,{
        href:test.sourceUrl + '#page=' + q.page,target:'_blank',rel:'noopener noreferrer'
      }));
    } else {
      source.textContent = 'Source PDF · page ' + q.page + (q.experimental?' · EXP':'');
    }
    right.append(options,controls,feedback,clue,source);
    card.append(left,right);

    function paint() {
      allLines.forEach((line,i) => {
        const selected = !!attempt.highlight && i >= attempt.highlight[0] && i <= attempt.highlight.at(-1);
        const evidence = !!q.clue && !!attempt.checked && clue.open && i >= q.clue[0] && i <= q.clue[1];
        line.classList.toggle('selected',selected);
        line.classList.toggle('supporting-evidence',evidence);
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
      clue.hidden = !q.clue || !attempt.checked;
      if (attempt.checked) {
        const correct = attempt.choice === q.answer;
        feedback.classList.toggle('good',correct);
        const answer = q.answer + '. ' + q.choices[letters.indexOf(q.answer)];
        feedback.textContent = correct ? 'Correct. ' + answer : 'You chose ' + attempt.choice + '. Correct answer ' + answer;
      }
    }
    paint();
    return card;
  }

  function render() {
    const selectedTests = activeTests();
    const combined = selectedTests.length > 1;
    const skill = $('#skill').value;
    const groups = [];
    const jumpOptions = [make('option','Choose a question',{value:''})];
    for (const test of selectedTests) {
      const questions = test.questions.filter(q => skill === 'all' || q.skill === skill);
      if (!questions.length) continue;
      const group = make('section','',{class:'test-group','aria-label':testName(test)});
      if (combined) group.append(make('h2',testName(test),{class:'test-heading'}));
      if (test.sourceUrl) {
        const source = make('p','',{class:'meta',id:'test-source'});
        source.append('The passages and questions are paraphrased. Question numbers and answer letters follow ',
          make('a','the ERB paper',{href:test.sourceUrl + '#page=89',target:'_blank',rel:'noopener noreferrer'}),'.');
        group.append(source);
      }
      const jumpGroup = combined ? make('optgroup','',{label:testName(test)}) : null;
      for (const q of questions) {
        const jumpOption = make('option','Question ' + q.number,{value:questionId(test,q)});
        if (jumpGroup) jumpGroup.append(jumpOption);
        else jumpOptions.push(jumpOption);
        group.append(makeCard(test,q));
      }
      if (jumpGroup) jumpOptions.push(jumpGroup);
      groups.push(group);
    }
    $('#question').replaceChildren(...jumpOptions);
    $('#workspace').replaceChildren(...groups);
    updateScore();
  }

  function mount(data) {
    tests = [...(data ? validate(data).tests : []),erbOfficial];
    const questions = tests.flatMap(test => test.questions);
    const vocab = questions.filter(q => q.skill === 'vocabulary').length;
    $('#counts').textContent = questions.length + ' questions · ' + vocab + ' vocabulary · ' + (questions.length-vocab) + ' inference';
    $('#open-pack').hidden = !!data;
    $('#practice').hidden = false;
    const options = tests.map(test =>
      make('option',testName(test) + ' · ' + test.questions.length + ' questions',{value:test.number}));
    if (tests.length > 1) options.unshift(make('option','All sets · ' + questions.length + ' questions',{value:'all'}));
    $('#test').replaceChildren(...options);
    if (startOnErb) $('#test').value = String(erbOfficial.number);
    render();
  }

  $('#test').addEventListener('change',render);
  $('#skill').addEventListener('change',render);
  $('#question').addEventListener('change',() => {
    const card = document.getElementById($('#question').value);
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
      if (cached?.schema === 2) {
        mount(cached);
        return;
      }
      if (cached?.schema === 1) {
        $('#pack-status').textContent = 'Select the updated Upper.html to switch to text. Your answers carry over.';
        mount();
        return;
      }
    } catch {}
    mount();
    $('#pack-status').textContent = '';
  }
  void start();
})();
