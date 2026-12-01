(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const workKey = 'marco-upper-reading-v1';
  const typeName = {vocabulary: 'Vocabulary in context', inference: 'Inference'};
  const letters = ['A', 'B', 'C', 'D'];
  const embedded = $('#upper-packet');
  const erbOfficial = window.erbOfficialPractice;
  const params = new URLSearchParams(location.search);
  const startOnErb = params.get('test') === 'erb';
  const archive = params.get('view') === 'all' || startOnErb;
  // Estimated difficulty, from hardest to easier within the selected half.
  const hardestQuestions = [
    '4:30', '3:31', '1:29', '3:10', '2:23', '5:20', '3:34', '9:12', '8:9', '1:11',
    '3:27', '6:13', '9:29', '2:14', '5:13', '8:18', '2:27', '1:10', '7:18', '4:32',
    '2:31', '6:24', '8:14', '8:33', '10:21', '3:22', '4:27', '5:33', '1:36', '10:30',
    '1:26', '3:9', '2:35', '5:17', '4:1', '5:34', '6:4', '7:6', '8:16', '6:28',
    '9:8', '6:35', '7:14', '8:8', '4:13', '9:22', '5:27', '10:11', '2:17', '2:22',
    '4:12', '5:36', '7:17', '9:2', '1:5', '2:21', '4:15', '5:2', '6:20', '7:4',
    '8:10', '10:8', '1:15', '1:27', '3:7', '3:23', '3:24', '4:3', '4:21', '5:7', '6:33', '9:20'
  ];
  let tests = [];
  let viewQuestions = [];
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
    if (!valid) throw new Error('Invalid Upper practice data');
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

  function make(tag, text, attributes = {}) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    for (const [name,value] of Object.entries(attributes)) element.setAttribute(name,value);
    return element;
  }

  function activeQuestions() {
    const value = $('#test').value;
    return value === 'all' ? viewQuestions : viewQuestions.filter(({test}) => test.number === Number(value));
  }

  function testName(test) {
    return test.label || 'Test ' + test.number;
  }

  function questionId(test, question) {
    return 'q' + test.number + '-' + question.number;
  }

  function questionKey(test, question) {
    return test.number + ':' + question.number;
  }

  function record(test, question) {
    return work[questionKey(test,question)] ??= {};
  }

  function updateScore() {
    const entries = activeQuestions().map(({test,q}) => [q,record(test,q)]);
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
    const category = typeName[q.skill] + (archive ? '' : ' · ' + testName(test));
    right.append(make('p',category.toUpperCase(),{class:'eyebrow'}),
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
      if (!archive) source.append('Paraphrased from ERB. ');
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
    const combined = $('#test').value === 'all';
    const skill = $('#skill').value;
    const questions = activeQuestions().filter(({q}) => skill === 'all' || q.skill === skill);
    const sections = archive
      ? tests.map(test => ({test, entries:questions.filter(entry => entry.test === test)}))
      : [{test:null, entries:questions}];
    const groups = [];
    const jumpOptions = [make('option','Choose a question',{value:''})];
    for (const {test,entries} of sections) {
      if (!entries.length) continue;
      const name = test ? testName(test) : 'Hardest questions';
      const group = make('section','',{class:'test-group','aria-label':name});
      if (archive && combined) group.append(make('h2',name,{class:'test-heading'}));
      if (test?.sourceUrl) {
        const source = make('p','',{class:'meta',id:'test-source'});
        source.append('The passages and questions are paraphrased. Question numbers and answer letters follow ',
          make('a','the ERB paper',{href:test.sourceUrl + '#page=89',target:'_blank',rel:'noopener noreferrer'}),'.');
        group.append(source);
      }
      const jumpGroup = archive && combined ? make('optgroup','',{label:name}) : null;
      for (const {test:sourceTest,q} of entries) {
        const label = (archive || !combined ? '' : testName(sourceTest) + ' · ') + 'Question ' + q.number;
        const jumpOption = make('option',label,{value:questionId(sourceTest,q)});
        if (jumpGroup) jumpGroup.append(jumpOption);
        else jumpOptions.push(jumpOption);
        group.append(makeCard(sourceTest,q));
      }
      if (jumpGroup) jumpOptions.push(jumpGroup);
      groups.push(group);
    }
    if (!groups.length) groups.push(make('p','No questions match these filters.'));
    $('#question').replaceChildren(...jumpOptions);
    $('#workspace').replaceChildren(...groups);
    updateScore();
  }

  function mount(data) {
    tests = [...validate(data).tests,erbOfficial];
    const questions = tests.flatMap(test => test.questions.map(q => ({test,q})));
    const byKey = new Map(questions.map(entry => [questionKey(entry.test,entry.q),entry]));
    const hardest = hardestQuestions.map(key => byKey.get(key));
    if (hardest.length !== Math.ceil(questions.length / 2) || new Set(hardest).size !== hardest.length
      || hardest.some(entry => !entry)) {
      throw new Error('Invalid Upper question ranking');
    }
    viewQuestions = archive ? questions : hardest;
    const vocab = viewQuestions.filter(({q}) => q.skill === 'vocabulary').length;
    $('#counts').textContent = viewQuestions.length + ' questions · ' + vocab + ' vocabulary · ' + (viewQuestions.length-vocab) + ' inference';
    $('#hard-view').textContent = 'Hardest questions (' + hardest.length + ')';
    $('#all-view').textContent = 'Total questions (' + questions.length + ')';
    $(archive ? '#all-view' : '#hard-view').setAttribute('aria-current','page');
    const options = [make('option','All sets · ' + viewQuestions.length + ' questions',{value:'all'})];
    for (const test of tests) {
      const count = viewQuestions.filter(entry => entry.test === test).length;
      if (count) options.push(make('option',testName(test) + ' · ' + count + ' questions',{value:test.number}));
    }
    $('#test').replaceChildren(...options);
    if (startOnErb) $('#test').value = String(erbOfficial.number);
    render();
    $('#practice').hidden = false;
  }

  $('#test').addEventListener('change',render);
  $('#skill').addEventListener('change',render);
  $('#question').addEventListener('change',() => {
    const card = document.getElementById($('#question').value);
    card?.focus({preventScroll:true});
    card?.scrollIntoView({block:'start'});
  });
  async function start() {
    const status = $('#load-status');
    const retry = $('#retry');
    status.textContent = 'Loading Upper practice…';
    retry.hidden = true;
    try {
      if (embedded) {
        mount(JSON.parse(embedded.textContent));
      } else {
        const response = await fetch('./tests-1-9.json?v=1');
        if (!response.ok) throw new Error('Upper practice data unavailable');
        mount(await response.json());
      }
      status.hidden = true;
    } catch {
      status.textContent = 'The questions couldn’t load.';
      retry.hidden = false;
    }
  }
  $('#retry').addEventListener('click',start);
  void start();
})();
