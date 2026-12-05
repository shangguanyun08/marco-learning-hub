(() => {
  const letters = 'ABCDE';
  const pictures = window.NNATPictureLessons;
  const similar = window.NNATSimilarPuzzles;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function create(entry, save) {
    const { form, question, tries } = entry;
    const number = question.index + 1;
    const exercise = similar.puzzle(form, number);
    const card = element('article', '', 'mistake-card');
    card.append(element('h2', `TEST-${form} · Question ${number}`));
    const explanation = element('section', '', 'mistake-explanation');
    const reviewTitle = element('h3', 'Review the original question', 'mistake-section-title');
    reviewTitle.id = `original-${form}-${number}`;
    explanation.setAttribute('aria-labelledby', reviewTitle.id);
    const source = element('div', '', 'mistake-source');
    const original = element('img', '', 'mistake-original');
    original.src = question.diagram;
    original.alt = `Original TEST-${form} question ${number}`;
    original.loading = 'lazy';
    source.append(original, pictures.compare(question, tries));
    explanation.append(reviewTitle, source, pictures.build(form, question));
    card.append(explanation);

    const practice = element('section', '', 'similar-practice');
    const practiceTitle = element('h3', 'Try a new similar question', 'mistake-section-title');
    practiceTitle.id = `similar-${form}-${number}`;
    practice.setAttribute('aria-labelledby', practiceTitle.id);
    practice.append(practiceTitle, element('p', exercise.prompt));
    if (exercise.scene) {
      const scene = element('div', '', 'similar-scene');
      scene.append(similar.svg(exercise.scene, 'New puzzle with a missing piece'));
      practice.append(scene);
    } else {
      const puzzle = element('div', '', 'similar-board');
      puzzle.style.gridTemplateColumns = `repeat(${exercise.rows[0].length}, minmax(0, 1fr))`;
      exercise.rows.forEach((row, rowIndex) => row.forEach((marks, column) => {
        const cell = element('div', '', 'similar-tile');
        const location = `Row ${rowIndex + 1}, box ${column + 1}`;
        cell.append(similar.svg(marks === null ? similar.blank : { marks, viewBox: '0 0 80 80' },
          marks === null ? `${location}, missing picture` : location));
        puzzle.append(cell);
      }));
      practice.append(puzzle);
    }

    const options = element('div', '', 'similar-options');
    const buttons = exercise.choices.map((picture, index) => {
      const letter = letters[index];
      const choice = element('button', '', 'similar-option');
      choice.type = 'button';
      choice.setAttribute('aria-pressed', 'false');
      const status = element('span', '', 'similar-option-status');
      status.setAttribute('aria-hidden', 'true');
      choice.append(element('span', letter), similar.svg(picture, `Choice ${letter} picture`), status);
      choice.addEventListener('click', () => save(letter, exercise.answer, false));
      options.append(choice);
      return { choice, status };
    });
    const check = element('button', 'Check answer', 'button primary');
    check.type = 'button';
    check.disabled = true;
    check.addEventListener('click', () => save(null, exercise.answer, true));
    const feedback = element('p', '', 'similar-feedback');
    feedback.setAttribute('role', 'status');
    const controls = element('div', '', 'similar-controls');
    controls.append(options, check, feedback);
    practice.append(controls);
    card.append(practice);

    function update(record) {
      const checked = record?.checks?.[entry.key] || [];
      const [first, second] = checked;
      const finished = first?.choice === exercise.answer || Boolean(second);
      const selected = finished ? (second || first)?.choice : record?.answers?.[entry.key];
      buttons.forEach(({ choice, status }, index) => {
        const letter = letters[index];
        const missed = letter !== exercise.answer && checked.some(check => check.choice === letter);
        const correct = finished && letter === exercise.answer;
        choice.setAttribute('aria-label', `Choice ${letter}${correct ? ', correct' : missed ? ', incorrect' : ''}`);
        choice.setAttribute('aria-pressed', String(selected === letter));
        choice.classList.toggle('correct', correct);
        choice.classList.toggle('wrong', missed);
        choice.disabled = finished || missed;
        status.textContent = correct ? '✓ Correct' : missed ? '× Incorrect' : '';
      });
      check.hidden = finished;
      check.disabled = !selected || selected === first?.choice;
      check.textContent = first ? 'Check second try' : 'Check answer';
      feedback.textContent = finished ?
        `${(second || first).choice === exercise.answer ? 'Correct!' : `The answer is ${exercise.answer}.`} ${exercise.reason}` :
        first ? 'Try once more. Pick a different picture.' : '';
    }
    return { card, update };
  }

  window.NNATMistakeReview = { create };
})();
