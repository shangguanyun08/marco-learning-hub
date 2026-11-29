(() => {
  // Crops, outlines, and arrow endpoints use pixels in the original diagram.
  const guides = {
    ...window.NNATMockTest04.guides,
    'test-01-q10': {
      steps: [
        { title: 'Put both pictures in one box.',
          crop: [0, 0, 209, 67], marks: [[4, 4, 60, 59, 'amber'], [76, 4, 59, 59, 'teal'], [146, 4, 60, 59, 'green']] },
        { title: 'Lay the yellow bar across the blue bar.',
          crop: [0, 77, 209, 66], marks: [[23, 95, 19, 31, 'amber'], [90, 100, 30, 20, 'teal'], [146, 80, 59, 60, 'green']] },
      ],
      result: { title: 'keeps both bars and the corner shapes.', crop: [0, 77, 209, 66], place: [146, 80, 58, 58] },
    },
    'test-01-q19': {
      steps: [
        { title: 'Match blue with blue and purple with purple.',
          crop: [37, 44, 138, 138], marks: [[41, 46, 42, 41, 'amber'], [87, 46, 41, 41, 'teal'], [132, 46, 41, 41, 'violet'], [41, 140, 42, 40, 'teal'], [87, 140, 41, 40, 'violet'], [132, 140, 41, 40, 'green']] },
        { title: 'Copy this eye and its three red dots.',
          crop: [41, 45, 44, 43], marks: [[61, 59, 10, 11, 'teal'], [42, 63, 9, 10, 'amber'], [60, 78, 11, 8, 'amber']] },
      ],
      result: { title: 'matches all three red dots.', crop: [37, 135, 138, 46], place: [132, 138, 40, 41] },
    },
    'test-01-q22': {
      steps: [
        { title: 'The red flower is missing.',
          crop: [39, 34, 133, 139], marks: [[42, 85, 43, 41, 'green'], [43, 132, 43, 39, 'amber'], [91, 132, 44, 39, 'amber']] },
        { title: 'The blue ring is missing.',
          crop: [39, 83, 133, 90], marks: [[85, 83, 46, 46, 'teal'], [43, 132, 43, 39, 'amber'], [91, 132, 44, 39, 'violet']], arrows: [[131, 114, 147, 136, 'teal']] },
      ],
      result: { title: 'puts the red flower inside the blue ring.', crop: [39, 130, 134, 43], place: [132, 132, 41, 40] },
    },
    'test-01-q24': {
      steps: [
        { title: 'The last circle needs to be filled.',
          crop: [34, 37, 143, 143], marks: [[34, 38, 46, 44, 'teal'], [83, 88, 47, 46, 'teal'], [35, 136, 46, 44, 'amber'], [85, 136, 44, 44, 'violet'], [132, 136, 45, 44, 'green']] },
        { title: 'Copy the red dot at the bottom right.',
          crop: [34, 88, 142, 92], marks: [[65, 115, 12, 12, 'teal'], [36, 137, 12, 12, 'amber'], [113, 137, 12, 12, 'amber']] },
      ],
      result: { title: 'has a filled circle and a dot at the bottom right.', crop: [34, 134, 144, 47], place: [130, 135, 46, 45] },
    },
    'test-01-q30': {
      steps: [
        { title: 'The last box shows only the part that was added.',
          crop: [24, 25, 169, 51], marks: [[25, 37, 31, 29, 'amber'], [69, 26, 59, 50, 'teal'], [134, 26, 58, 50, 'green']] },
        { title: 'Trace the two new lines in the blue box.',
          crop: [14, 134, 179, 52], marks: [[16, 135, 47, 50, 'amber'], [75, 135, 48, 50, 'amber'], [86, 146, 29, 28, 'teal']] },
      ],
      result: { title: 'shows the two new lines as an X.', crop: [14, 134, 179, 52], place: [134, 136, 56, 48] },
    },
    'test-01-q32': {
      steps: [
        { title: 'Slide the two circles apart.',
          crop: [13, 24, 185, 40], marks: [[16, 27, 37, 37, 'amber'], [66, 27, 47, 37, 'teal'], [126, 27, 68, 37, 'green']] },
        { title: 'Slide the two stacks apart.',
          crop: [13, 124, 185, 65], marks: [[16, 124, 37, 64, 'amber'], [66, 124, 47, 64, 'teal'], [126, 124, 68, 64, 'green']] },
      ],
      result: { title: 'has two circles on top and two below.', crop: [13, 123, 185, 67], place: [124, 124, 69, 65] },
    },
    'test-01-q43': {
      steps: [
        { title: 'Copy the two tiles along the blue arrow.',
          crop: [3, 2, 151, 131], marks: [[36, 30, 29, 51, 'green'], [96, 30, 29, 51, 'teal']], arrows: [[95, 55, 67, 55, 'teal']] },
        { title: 'Purple switches sides in each tile.',
          crop: [57, 0, 52, 111], marks: [[67, 4, 27, 24, 'amber'], [67, 30, 27, 24, 'green'], [67, 56, 27, 24, 'green'], [67, 81, 27, 26, 'teal']] },
      ],
      result: { title: 'has purple on the right, then the left.', crop: [3, 2, 151, 131], place: [35, 29, 61, 52], fitTile: true },
    },
    'test-02-q3': {
      steps: [
        { title: 'Fold the yellow flaps over the edge.',
          crop: [46, 1, 161, 71], marks: [[49, 4, 51, 18, 'amber'], [154, 17, 51, 24, 'teal']], arrows: [[103, 27, 150, 27, 'teal']] },
        { title: 'Fold the top flap down.',
          crop: [22, 74, 96, 70], marks: [[49, 75, 27, 21, 'amber']], arrows: [[64, 84, 64, 108, 'amber']] },
        { title: 'Fold the left flap right.',
          crop: [22, 74, 96, 70], marks: [[25, 122, 28, 19, 'teal']], arrows: [[35, 131, 67, 131, 'teal']] },
        { title: 'Fold the right flap left.',
          crop: [22, 74, 96, 70], marks: [[96, 111, 20, 15, 'violet']], arrows: [[110, 117, 86, 117, 'violet']] },
      ],
      result: { title: 'has all three flaps inside.', crop: [23, 74, 183, 70], place: [155, 95, 48, 48] },
    },
    'test-02-q15': {
      steps: [
        { title: 'Find the bar with arrows at both ends.',
          crop: [3, 1, 205, 67], marks: [[5, 4, 67, 17, 'amber'], [77, 4, 57, 17, 'violet'], [143, 4, 63, 17, 'teal']] },
        { title: 'The last person needs plain feet.',
          crop: [3, 138, 205, 64], marks: [[21, 192, 40, 9, 'amber'], [85, 190, 46, 11, 'violet'], [147, 139, 58, 62, 'green']] },
      ],
      result: { title: 'has arrows, a round head, and plain feet.', crop: [3, 137, 205, 66], place: [146, 141, 59, 60], trim: [3, 21, 48, 50] },
    },
    'test-02-q18': {
      steps: [
        { title: 'The missing skirt is a triangle.',
          crop: [8, 129, 171, 71], marks: [[11, 159, 43, 24, 'amber'], [77, 158, 44, 23, 'teal'], [142, 151, 34, 42, 'green']] },
        { title: 'Copy the arms pointing down and the round feet.',
          crop: [8, 2, 173, 128], marks: [[10, 12, 44, 22, 'amber'], [144, 109, 23, 16, 'teal']] },
      ],
      result: { title: 'matches the skirt, arms, and feet.', crop: [7, 131, 176, 70], place: [132, 133, 51, 65], trim: [5, 13, 39, 52] },
    },
    'test-02-q19': {
      steps: [
        { title: 'The last owl needs to be pink.',
          crop: [5, 136, 207, 58], marks: [[7, 137, 58, 54, 'teal'], [79, 137, 58, 54, 'amber'], [157, 137, 53, 54, 'green']] },
        { title: 'Copy the wings across the belly.',
          crop: [0, 3, 215, 125], marks: [[79, 4, 58, 60, 'teal'], [79, 70, 58, 57, 'teal']] },
      ],
      result: { title: 'has the pink owl with wings across its belly.', crop: [5, 136, 208, 58], place: [154, 136, 57, 57], background: '#8f4ca8' },
    },
    'test-02-q20': {
      steps: [
        { title: 'Find a circle body and a triangle head.',
          crop: [3, 126, 173, 64], marks: [[6, 129, 16, 18, 'teal'], [70, 126, 17, 17, 'teal'], [20, 146, 39, 31, 'amber'], [90, 147, 38, 30, 'amber'], [141, 143, 34, 42, 'green']] },
        { title: 'Spotted bodies have straight tails.',
          crop: [7, 15, 118, 111], marks: [[77, 24, 43, 37, 'teal'], [28, 88, 44, 29, 'teal']], arrows: [[95, 22, 119, 22, 'teal'], [49, 114, 77, 114, 'teal']] },
      ],
      result: { title: 'has a spotted circle and a straight tail.', crop: [3, 126, 185, 67], place: [138, 132, 48, 59], background: '#8f4ca8' },
    },
    'test-02-q22': {
      steps: [
        { title: 'The last train needs 3 wheels.',
          crop: [5, 127, 187, 60], marks: [[10, 170, 58, 15, 'teal'], [73, 170, 55, 15, 'amber'], [149, 136, 43, 49, 'green']] },
        { title: 'Copy the striped chimney and use 1 window.',
          crop: [4, 2, 191, 183], marks: [[105, 7, 18, 18, 'violet'], [167, 70, 19, 18, 'violet'], [39, 133, 20, 19, 'violet'], [72, 5, 16, 45, 'teal']] },
      ],
      result: { title: 'has 3 wheels and 1 window.', crop: [4, 128, 191, 60], place: [135, 131, 60, 55], background: '#8f4ca8' },
    },
    'test-02-q24': {
      steps: [
        { title: 'Copy the three curls in the blue box.',
          crop: [3, 0, 164, 179], marks: [[72, 3, 25, 12, 'teal'], [19, 125, 22, 12, 'amber'], [78, 125, 18, 12, 'violet']] },
        { title: 'Copy the yellow ears and empty feet.',
          crop: [2, 0, 164, 177], marks: [[3, 5, 52, 50, 'teal'], [7, 130, 49, 43, 'amber'], [66, 130, 46, 43, 'violet']] },
      ],
      result: { title: 'has three curls, yellow ears, and empty feet.', crop: [2, 124, 168, 55], place: [116, 125, 54, 50], background: '#8f4ca8' },
    },
    'test-02-q26': {
      steps: [
        { title: 'Orange stays at the top left.',
          flower: 'amber' },
        { title: 'Blue moves from the bottom to the right.',
          flower: 'teal' },
        { title: 'Purple moves up and lands on orange.',
          flower: 'violet' },
      ],
      result: { title: 'has two dark petals.', crop: [7, 105, 151, 46], place: [128, 110, 29, 34] },
    },
    'test-03-q2': {
      steps: [
        { title: 'Turn the bar from top to right.',
          crop: [130, 15, 173, 69], marks: [[137, 20, 56, 21, 'amber'], [278, 20, 22, 57, 'teal']], arrows: [[201, 32, 274, 32, 'teal']] },
        { title: 'Give the diamond the same turn.',
          crop: [130, 106, 173, 70], marks: [[156, 123, 17, 37, 'amber'], [241, 111, 60, 56, 'green']], arrows: [[189, 140, 236, 140, 'teal']] },
      ],
      result: { title: 'shows the diamond lying on its side.', crop: [130, 106, 173, 70], place: [242, 112, 57, 57] },
    },
    'test-03-q13': {
      steps: [
        { title: 'Put the blue and red blocks in one box.',
          crop: [2, 61, 195, 59], marks: [[6, 83, 29, 17, 'teal'], [97, 83, 30, 17, 'amber'], [144, 83, 51, 17, 'green']] },
        { title: 'Put all four pairs together. Keep their spots.',
          crop: [2, 122, 195, 62], marks: [[23, 133, 29, 17, 'teal'], [11, 155, 29, 18, 'teal'], [81, 133, 17, 29, 'amber'], [103, 144, 17, 30, 'amber']] },
      ],
      result: { title: 'leaves an empty square in the middle.', crop: [2, 122, 195, 62], place: [141, 127, 55, 55] },
    },
    'test-03-q18': {
      steps: [
        { title: 'Stack the ring and square like clear sheets.',
          crop: [2, 0, 199, 61], marks: [[17, 17, 29, 31, 'amber'], [81, 7, 44, 47, 'teal'], [141, 1, 57, 59, 'green']] },
        { title: 'Lay the three triangles over the lines.',
          crop: [2, 124, 199, 61], marks: [[5, 129, 53, 44, 'amber'], [91, 132, 20, 21, 'teal'], [72, 156, 23, 23, 'teal'], [103, 156, 23, 23, 'teal']] },
      ],
      result: { title: 'keeps all three triangles pointing down.', crop: [2, 124, 199, 61], place: [141, 128, 55, 55] },
    },
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function frame(asset, step, answer) {
    const [left, top, width, height] = step.crop;
    const percent = (value, dimension) => `${100 * value / dimension}%`;
    const box = element('div', 'mock-visual-frame');
    box.style.aspectRatio = `${width} / ${height}`;
    box.style.maxWidth = `${Math.min(600, 310 * width / height)}px`;
    box.setAttribute('aria-hidden', 'true');
    const image = element('img');
    image.alt = '';
    image.src = asset.src;
    image.style.width = percent(asset.width, width);
    image.style.left = percent(-left, width);
    image.style.top = percent(-top, height);
    box.append(image);

    if (answer) {
      const [x, y, w, h] = step.place;
      const slot = element('span', 'mock-visual-slot');
      slot.style.left = percent(x - left, width);
      slot.style.top = percent(y - top, height);
      slot.style.width = percent(w, width);
      slot.style.height = percent(h, height);
      if (step.background) slot.style.backgroundColor = step.background;
      if (step.fitTile) slot.classList.add('is-tile');
      if (step.trim) {
        slot.append(frame(answer, { crop: step.trim }));
      } else {
        const piece = element('img');
        piece.alt = '';
        piece.src = answer.src;
        slot.append(piece);
      }
      box.append(slot);
    }
    for (const [x, y, w, h, color] of step.marks || []) {
      const mark = element('span', 'mock-visual-mark');
      mark.dataset.color = color;
      mark.style.left = percent(x - left, width);
      mark.style.top = percent(y - top, height);
      mark.style.width = percent(w, width);
      mark.style.height = percent(h, height);
      box.append(mark);
    }
    for (const [x1, y1, x2, y2, color] of step.arrows || []) {
      const arrow = element('span', 'mock-visual-arrow');
      arrow.dataset.color = color;
      arrow.style.left = percent(x1 - left, width);
      arrow.style.top = percent(y1 - top, height);
      arrow.style.width = percent(Math.hypot(x2 - x1, y2 - y1), width);
      arrow.style.transform = `rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)`;
      box.append(arrow);
    }
    return box;
  }

  function pictureStrip(pictures, signs) {
    const strip = element('div', 'mock-diagram-strip');
    pictures.forEach(([picture, label], index) => {
      if (index) {
        const sign = element('span', 'mock-diagram-sign', signs[index - 1]);
        sign.setAttribute('aria-hidden', 'true');
        strip.append(sign);
      }
      const cell = element('div', 'mock-diagram-cell');
      cell.append(picture, element('span', 'mock-diagram-label', label));
      strip.append(cell);
    });
    return strip;
  }

  const petalPaths = {
    amber: [7, 7, 7],
    teal: [4, 3, 2],
    violet: [5, 6, 7],
  };
  const petalLabels = {
    amber: ['Top left', 'Top left', 'Still top left'],
    teal: ['Bottom', 'Bottom right', 'Right'],
    violet: ['Bottom left', 'Left', 'Meets orange'],
  };

  function flowers(active) {
    const flowersByPosition = petalPaths[active].map((_, column) => {
      const flower = element('div', 'mock-flower');
      flower.setAttribute('aria-hidden', 'true');
      const still = petalPaths.amber[column];
      for (let position = 0; position < 8; position++) {
        const angle = position * Math.PI / 4;
        const petal = element('span', 'mock-flower-petal');
        petal.style.left = `${50 + 30 * Math.sin(angle)}%`;
        petal.style.top = `${50 - 30 * Math.cos(angle)}%`;
        petal.style.rotate = `${position * 45}deg`;
        if (position === still) petal.dataset.color = 'amber';
        if (active === 'violet' && position === petalPaths.teal[column]) petal.dataset.color = 'teal';
        if (position === petalPaths[active][column]) {
          petal.dataset.color = active === 'violet' && position === still ? 'overlap' : active;
        }
        flower.append(petal);
      }
      flower.append(element('span', 'mock-flower-center'));
      return [flower, petalLabels[active][column]];
    });
    return pictureStrip(flowersByPosition, active === 'amber' ? ['=', '='] : ['→', '→']);
  }

  function circleStacks() {
    const columns = [
      [['teal', 50]],
      [['teal', 41], ['violet', 59]],
      [['teal', 27], ['violet', 73]],
    ];
    const pictures = columns.map((stacks, index) => {
      const picture = element('div', 'mock-circle-stacks');
      picture.setAttribute('aria-hidden', 'true');
      stacks.forEach(([color, x]) => {
        const stack = element('span', 'mock-circle-stack');
        stack.dataset.color = color;
        stack.style.left = `${x}%`;
        stack.append(element('span'), element('span'));
        picture.append(stack);
      });
      return [picture, ['One stack', 'Two stacks touch', 'Slide them apart'][index]];
    });
    return pictureStrip(pictures, ['→', '→']);
  }

  // Each pair of source crops has matching dimensions and the same local coordinates.
  const clearSheets = {
    'test-03-q13': { crops: [[6, 128, 51, 51], [75, 128, 51, 51]], labels: ['Blue pairs', 'Red pairs', 'Same spots together'] },
    'test-03-q18': { crops: [[6, 130, 51, 51], [75, 130, 51, 51]], labels: ['Green lines', 'Three triangles', 'Same spots together'] },
  };

  function stackSheets(diagram, { crops, labels }) {
    const [first, second] = crops.map(crop => frame(diagram, { crop }));
    const combined = element('div', 'mock-diagram-layers');
    combined.append(frame(diagram, { crop: crops[0] }), frame(diagram, { crop: crops[1] }));
    return pictureStrip([[first, labels[0]], [second, labels[1]], [combined, labels[2]]], ['+', '=']);
  }

  function trainWheels(diagram) {
    const row = [
      { crop: [6, 130, 54, 54], marks: [[10, 172, 13, 12, 'teal'], [43, 172, 13, 12, 'teal']] },
      { crop: [72, 130, 56, 54], marks: [75, 88, 101, 113].map(x => [x, 172, 12, 12, 'teal']) },
      { crop: [140, 130, 54, 54] },
    ];
    return pictureStrip(row.map((item, index) => [frame(diagram, item), ['2 wheels', '4 wheels', 'Needs 3 wheels'][index]]), ['·', '→']);
  }

  function stepPicture(id, question, step, index) {
    if (step.flower) return flowers(step.flower);
    if (index === 1 && id === 'test-01-q32') return circleStacks();
    if (index === 1 && clearSheets[id]) return stackSheets(question.diagram, clearSheets[id]);
    if (index === 0 && id === 'test-02-q22') return trainWheels(question.diagram);
    return frame(question.diagram, step);
  }

  function option(question, letter, label, correct) {
    const card = element('div', `mock-visual-option ${correct ? 'is-answer' : 'is-miss'}`);
    const image = element('img');
    image.alt = `Choice ${letter} from the diagram`;
    image.src = question.choices['ABCDE'.indexOf(letter)].src;
    card.append(element('strong', '', `${label} · ${letter}`), image);
    return card;
  }

  function build(id, question, attempts) {
    const guide = guides[id];
    const answer = question.choices['ABCDE'.indexOf(question.answer)];
    const lesson = element('div', 'mock-visual-lesson');
    const steps = element('div', 'mock-visual-steps');
    steps.dataset.stepCount = guide.steps.length + 1;
    [...guide.steps, guide.result].forEach((step, index) => {
      const isResult = index === guide.steps.length;
      const card = element('div', isResult ? 'mock-visual-step is-result' : 'mock-visual-step');
      const caption = isResult ? `Answer ${question.answer} ${step.title}` : step.title;
      const heading = element('h3', 'mock-visual-title', `${index + 1}. ${caption}`);
      const picture = element('div', 'mock-visual-picture');
      picture.append(isResult ? frame(question.diagram, step, answer) : stepPicture(id, question, step, index));
      card.append(heading, picture);
      steps.append(card);
    });
    const comparison = element('details', 'mock-visual-tries');
    comparison.append(element('summary', '', 'Compare with your tries'));
    const options = element('div', 'mock-visual-comparison');
    attempts.forEach((letter, index) => {
      if (letter !== question.answer) options.append(option(question, letter, index === 0 ? 'First try' : 'Second try', false));
    });
    options.append(option(question, question.answer, 'Correct choice', true));
    comparison.append(options);
    lesson.append(steps, comparison);
    return [lesson];
  }

  window.NNATVisualExplanations = { has: id => Object.hasOwn(guides, id), build };
})();
