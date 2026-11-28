(() => {
  // Crops, outlines, and arrow endpoints use pixels in the original diagram.
  const guides = {
    'test-01-q10': {
      steps: [
        { title: 'Put two pictures together', note: 'In the top row, each shape stays in its own corner. The result keeps shapes from both boxes.',
          crop: [0, 0, 209, 67], marks: [[4, 4, 60, 59, 'amber'], [76, 4, 59, 59, 'teal'], [146, 4, 60, 59, 'green']] },
        { title: 'Keep both middle bars', note: 'The blue bar stands up. Put the yellow bar across it so the blue still shows at the top and bottom.',
          crop: [0, 77, 209, 66], marks: [[23, 95, 19, 31, 'amber'], [90, 100, 30, 20, 'teal'], [146, 80, 59, 60, 'green']] },
      ],
      clue: 'Find the two overlapping bars, the two blue top corners, and the yellow heart at the lower left.',
      ask: 'Which little blue pieces can you still see above and below the yellow bar?',
    },
    'test-01-q19': {
      steps: [
        { title: 'Match two eyes', note: 'The teal and purple boxes in the bottom row match the second and third pictures in the top row.',
          crop: [37, 44, 138, 138], marks: [[41, 46, 42, 41, 'amber'], [87, 46, 41, 41, 'teal'], [132, 46, 41, 41, 'violet'], [41, 140, 42, 40, 'teal'], [87, 140, 41, 40, 'violet'], [132, 140, 41, 40, 'green']] },
        { title: 'Bring the first eye around', note: 'The amber eye comes next. Match the pupil on the right as well as the two red dots outside the eye.',
          crop: [41, 45, 44, 43], marks: [[61, 59, 10, 11, 'teal'], [42, 63, 9, 10, 'amber'], [60, 78, 11, 8, 'amber']] },
      ],
      clue: 'The pupil is on the right. One outside dot is on the left and the other is at the lower right.',
      ask: 'Can you point to the pupil first, then point to the two outside dots?',
    },
    'test-01-q22': {
      steps: [
        { title: 'Track the red centers', note: 'Find a square, a curved cross, and a four-petal flower in each row. The green box points to the flower in the middle row.',
          crop: [39, 34, 133, 139], marks: [[42, 85, 43, 41, 'green'], [43, 132, 43, 39, 'amber'], [91, 132, 44, 39, 'amber']] },
        { title: 'Track the blue frames', note: 'The bottom row already has blue spokes and blue dots. The flower gets the third frame, a blue ring like the one above it.',
          crop: [39, 83, 133, 90], marks: [[85, 83, 46, 46, 'teal'], [43, 132, 43, 39, 'amber'], [91, 132, 44, 39, 'violet']], arrows: [[131, 114, 147, 136, 'teal']] },
      ],
      clue: 'The right picture combines the four-petal flower and the solid blue ring.',
      ask: 'Look only at the blue frames. Which one is missing?',
    },
    'test-01-q24': {
      steps: [
        { title: 'Choose the kind of circle', note: 'A filled circle, a thick ring, and a thin double ring appear in each row. The bottom row is missing the filled circle.',
          crop: [34, 37, 143, 143], marks: [[34, 38, 46, 44, 'teal'], [83, 88, 47, 46, 'teal'], [35, 136, 46, 44, 'amber'], [85, 136, 44, 44, 'violet'], [132, 136, 45, 44, 'green']] },
        { title: 'Place the solid red dot', note: 'The first red dot in the bottom row sits at the upper left. The next sits at the upper right. Use the lower-right position from the circle just above the first one.',
          crop: [34, 88, 142, 92], marks: [[65, 115, 12, 12, 'teal'], [36, 137, 12, 12, 'amber'], [113, 137, 12, 12, 'amber']] },
      ],
      clue: 'Look for a filled blue circle with its solid red dot at the lower right.',
      ask: 'Which two dot positions are already used in this row?',
    },
    'test-01-q30': {
      steps: [
        { title: 'Find what was added', note: 'The small triangle from the first box is inside the middle box. The last box shows the orange shape that was added around it.',
          crop: [24, 25, 169, 51], marks: [[25, 37, 31, 29, 'amber'], [69, 26, 59, 50, 'teal'], [134, 26, 58, 50, 'green']] },
        { title: 'Look inside the two circles', note: 'Both circles already have the same curved center and red dot. In the second circle, find the two new diagonal strokes.',
          crop: [14, 134, 179, 52], marks: [[16, 135, 47, 50, 'amber'], [75, 135, 48, 50, 'amber'], [86, 146, 29, 28, 'teal']] },
      ],
      clue: 'Keep just the two new diagonal strokes. Together they make an X.',
      ask: 'Can you point to something that is already in both circles and then point to a new line?',
    },
    'test-01-q32': {
      steps: [
        { title: 'Watch the circles move apart', note: 'Read the top row left to right. An extra circle appears. The two circles overlap in the middle and sit apart in the last box.',
          crop: [13, 24, 185, 40], marks: [[16, 27, 37, 37, 'amber'], [66, 27, 47, 37, 'teal'], [126, 27, 68, 37, 'green']] },
        { title: 'Move two stacks apart', note: 'In the bottom row, each copy is a stack of two circles. The space between the upper and lower circles is already there. Pull the stacks apart sideways.',
          crop: [13, 124, 185, 65], marks: [[16, 124, 37, 64, 'amber'], [66, 124, 47, 64, 'teal'], [126, 124, 68, 64, 'green']] },
      ],
      clue: 'Four separate circles form two rows and two columns.',
      ask: 'Which space do we need to add, up and down or side to side?',
    },
    'test-01-q43': {
      steps: [
        { title: 'Copy the matching column', note: 'The column just right of the hole repeats the first missing column. Follow the teal arrow and copy those two little squares into the green box.',
          crop: [3, 2, 151, 131], marks: [[36, 30, 29, 51, 'green'], [96, 30, 29, 51, 'teal']], arrows: [[95, 55, 67, 55, 'teal']] },
        { title: 'Check the middle column', note: 'The purple triangle switches sides each row. Use the lower example for the upper blank, and the top example for the lower blank.',
          crop: [57, 0, 52, 111], marks: [[67, 4, 27, 24, 'amber'], [67, 30, 27, 24, 'green'], [67, 56, 27, 24, 'green'], [67, 81, 27, 26, 'teal']] },
      ],
      clue: 'In the right half of the answer, purple belongs on the right in the upper square and on the left in the lower square.',
      ask: 'Can you find the little purple triangle that switches sides?',
    },
    'test-02-q3': {
      steps: [
        { title: 'Fold over the edge', note: 'The two yellow tabs start above the blue square. After folding, each sits directly below the edge it touches.',
          crop: [46, 1, 161, 71], marks: [[49, 4, 51, 18, 'amber'], [154, 17, 51, 24, 'teal']], arrows: [[103, 27, 150, 27, 'teal']] },
        { title: 'Fold each of the three tabs', note: 'The top tab folds down. The tab on the left folds right, and the tab on the right folds left. Start each fold at the edge it touches.',
          crop: [23, 74, 183, 70], marks: [[49, 75, 27, 21, 'amber'], [25, 122, 28, 19, 'teal'], [96, 111, 20, 15, 'violet']], arrows: [[67, 92, 67, 104, 'amber'], [45, 131, 68, 131, 'teal'], [109, 117, 88, 117, 'violet']] },
      ],
      clue: 'The yellow tab at the bottom left is short and wide. Its long edge points into the square.',
      ask: 'If this were paper, which edge would you fold the bottom-left tab over?',
    },
    'test-02-q15': {
      steps: [
        { title: 'Look at the bar ends', note: 'The first row has round ends, square ends, and arrowheads. Each row uses all three kinds.',
          crop: [3, 1, 205, 67], marks: [[5, 4, 67, 17, 'amber'], [77, 4, 57, 17, 'violet'], [143, 4, 63, 17, 'teal']] },
        { title: 'Check the feet too', note: 'The bottom row already has boots in amber and square pads in purple. Its last person needs arrows on the bar and plain foot ends.',
          crop: [3, 138, 205, 64], marks: [[21, 192, 40, 9, 'amber'], [85, 190, 46, 11, 'violet'], [147, 139, 58, 62, 'green']] },
      ],
      clue: 'Find arrowheads, a round head, and legs with plain ends.',
      ask: 'Two answers have arrowheads. What else can you check to choose between them?',
    },
    'test-02-q18': {
      steps: [
        { title: 'Fill in the missing skirt', note: 'Each row has a half circle, a triangle, and a rectangle. The bottom row has the rectangle and the half circle already.',
          crop: [8, 129, 171, 71], marks: [[11, 159, 43, 24, 'amber'], [77, 158, 44, 23, 'teal'], [142, 151, 34, 42, 'green']] },
        { title: 'Check the arms and feet', note: 'The arms in the bottom row already go up and straight out. The missing arms slope down, like the amber example. Use round feet like the teal example.',
          crop: [8, 2, 173, 128], marks: [[10, 12, 44, 22, 'amber'], [144, 109, 23, 16, 'teal']] },
      ],
      clue: 'The correct figure has a triangle skirt, arms sloping downward, and round feet.',
      ask: 'Can you check the skirt, arms, and feet one at a time?',
    },
    'test-02-q19': {
      steps: [
        { title: 'Pick the color', note: 'Each row has one green, one blue, and one pink owl. The bottom row is missing the pink owl.',
          crop: [5, 136, 207, 58], marks: [[7, 137, 58, 54, 'teal'], [79, 137, 58, 54, 'amber'], [157, 137, 53, 54, 'green']] },
        { title: 'Pick the pose separately', note: 'The bottom row already has the tall owl with open eyes and the tall owl with closed eyes. Find the short, wide pose shown in the teal boxes.',
          crop: [0, 3, 215, 125], marks: [[79, 4, 58, 60, 'teal'], [79, 70, 58, 57, 'teal']] },
      ],
      clue: 'The answer is the pink owl with open eyes and wings curved across its belly.',
      ask: 'Once you know it is pink, what tells you which pose to look for?',
    },
    'test-02-q20': {
      steps: [
        { title: 'Find the body and head', note: 'The bottom row needs a circle body after the square and triangle. Its little heads go square, circle, then triangle.',
          crop: [3, 126, 173, 64], marks: [[6, 129, 16, 18, 'teal'], [70, 126, 17, 17, 'teal'], [20, 146, 39, 31, 'amber'], [90, 147, 38, 30, 'amber'], [141, 143, 34, 42, 'green']] },
        { title: 'Pair the fill with the tail', note: 'The two patterned bodies you can see have straight tails. The missing patterned circle follows that rule too.',
          crop: [7, 15, 118, 111], marks: [[77, 24, 43, 37, 'teal'], [28, 88, 44, 29, 'teal']], arrows: [[95, 22, 119, 22, 'teal'], [49, 114, 77, 114, 'teal']] },
      ],
      clue: 'The patterned circle needs a little triangle head and a straight tail pointing right.',
      ask: 'What kind of tail do both patterned animals have?',
    },
    'test-02-q22': {
      steps: [
        { title: 'Count the wheels', note: 'Each row has a train with two wheels, one with three, and one with four. The two bottom trains show two and four, so the blank needs three.',
          crop: [5, 127, 187, 60], marks: [[10, 170, 58, 15, 'teal'], [73, 170, 55, 15, 'amber'], [149, 136, 43, 49, 'green']] },
        { title: 'Check the windows and front', note: 'The two-window train moves one box right each row and wraps back to the left. The last box needs one window. Its striped chimney and outline front match the top-middle train.',
          crop: [4, 2, 191, 183], marks: [[105, 7, 18, 18, 'violet'], [167, 70, 19, 18, 'violet'], [39, 133, 20, 19, 'violet'], [72, 5, 16, 45, 'teal']] },
      ],
      clue: 'Pick three wheels, an outline front, a striped chimney, and one window. The boiler has a single horizontal line.',
      ask: 'Can you count only the wheels first, and then compare the windows?',
    },
    'test-02-q24': {
      steps: [
        { title: 'Find the missing hair', note: 'The bottom row uses crossed hair and one short strand. The three curls in the teal box are the kind still missing.',
          crop: [3, 0, 164, 179], marks: [[72, 3, 25, 12, 'teal'], [19, 125, 22, 12, 'amber'], [78, 125, 18, 12, 'violet']] },
        { title: 'See what is shaded', note: 'One pig in the bottom row has filled feet, and one has no fill. The blank gets filled ears and outline feet, like the pig boxed in teal at the top.',
          crop: [2, 0, 164, 177], marks: [[3, 5, 52, 50, 'teal'], [7, 130, 49, 43, 'amber'], [66, 130, 46, 43, 'violet']] },
      ],
      clue: 'Find three curls and yellow inside the ears. The feet stay empty.',
      ask: 'Which part is filled in on the correct pig, its ears or its feet?',
    },
    'test-02-q26': {
      steps: [
        { title: 'Keep one petal in place', note: 'The amber top-left petal is dark in both flowers. Keep it dark for the third flower too.',
          crop: [7, 105, 149, 44], marks: [[11, 113, 12, 13, 'amber'], [75, 112, 12, 13, 'amber']] },
        { title: 'Move the other two one step', note: 'Teal moves from bottom to lower right, then right. Purple moves from lower left to left, then top left, where it lands on the amber petal.',
          crop: [7, 105, 149, 44], marks: [[19, 135, 12, 11, 'teal'], [91, 127, 12, 12, 'teal'], [10, 129, 10, 11, 'violet'], [71, 122, 10, 11, 'violet']], arrows: [[34, 138, 87, 133, 'teal'], [25, 131, 69, 126, 'violet']] },
      ],
      clue: 'Two paths meet on the top-left petal. Only that petal and the petal on the right end up dark.',
      ask: 'If two dark petals land in the same spot, how many dark spots do you see there?',
    },
    'test-03-q2': {
      steps: [
        { title: 'Watch the quarter-turn', note: 'Look at the last two squares in the top row. The orange bar at the top turns clockwise onto the right side.',
          crop: [130, 15, 173, 69], marks: [[137, 20, 56, 21, 'amber'], [278, 20, 22, 57, 'teal']], arrows: [[201, 32, 274, 32, 'teal']] },
        { title: 'Turn the center diamond', note: 'Apply that same turn to the bottom picture. The tall orange diamond will lie sideways. Keep the small tilt of the white square.',
          crop: [130, 106, 173, 70], marks: [[156, 123, 17, 37, 'amber'], [241, 111, 60, 56, 'green']], arrows: [[189, 140, 236, 140, 'teal']] },
      ],
      clue: 'Pick the wide orange diamond inside the gently tilted white square.',
      ask: 'What changes more clearly when you turn it, the square or the diamond in the middle?',
    },
    'test-03-q13': {
      steps: [
        { title: 'Slide the pictures together', note: 'In the middle row, the blue blocks stay on the left and the red blocks stay on the right. Putting the two pictures together makes a single line.',
          crop: [2, 61, 195, 59], marks: [[6, 83, 29, 17, 'teal'], [97, 83, 30, 17, 'amber'], [144, 83, 51, 17, 'green']] },
        { title: 'Keep every pair in its own spot', note: 'The blue pairs go across the top right and bottom left. The red pairs stand upright at the top left and bottom right.',
          crop: [2, 122, 195, 62], marks: [[23, 133, 29, 17, 'teal'], [11, 155, 29, 18, 'teal'], [81, 133, 17, 29, 'amber'], [103, 144, 17, 30, 'amber']] },
      ],
      clue: 'The four pairs make a square ring around an empty center.',
      ask: 'Can you trace around the white hole and call out each color you meet?',
    },
    'test-03-q18': {
      steps: [
        { title: 'Put one picture on top of the other', note: 'The square and ring in the top row keep the same size and position when they land in the green box together.',
          crop: [2, 0, 199, 61], marks: [[17, 17, 29, 31, 'amber'], [81, 7, 44, 47, 'teal'], [141, 1, 57, 59, 'green']] },
        { title: 'Keep the triangles pointing down', note: 'The bottom row combines the green lines with three downward triangles. Put each triangle in its old spot and leave it pointing down.',
          crop: [2, 124, 199, 61], marks: [[5, 129, 53, 44, 'amber'], [91, 132, 20, 21, 'teal'], [72, 156, 23, 23, 'teal'], [103, 156, 23, 23, 'teal']] },
      ],
      clue: 'In the answer, the three downward triangles sit among the six green rays.',
      ask: 'Which way does the top triangle point before we put the two pictures together?',
    },
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function frame(asset, step) {
    const [left, top, width, height] = step.crop;
    const percent = (value, dimension) => `${100 * value / dimension}%`;
    const box = element('div', 'mock-visual-frame');
    box.style.aspectRatio = `${width} / ${height}`;
    box.style.maxWidth = `${Math.min(360, 200 * width / height)}px`;
    box.setAttribute('aria-hidden', 'true');
    const image = element('img');
    image.alt = '';
    image.src = asset.src;
    image.style.width = percent(asset.width, width);
    image.style.left = percent(-left, width);
    image.style.top = percent(-top, height);
    box.append(image);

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
    const flow = element('div', 'mock-visual-flow');
    guide.steps.forEach(step => {
      const figure = element('figure', 'mock-visual-step');
      figure.append(element('strong', '', step.title), frame(question.diagram, step), element('figcaption', '', step.note));
      flow.append(figure);
    });
    const comparison = element('div', 'mock-visual-comparison');
    attempts.forEach((letter, index) => {
      if (letter !== question.answer) comparison.append(option(question, letter, index === 0 ? 'First try' : 'Second try', false));
    });
    comparison.append(option(question, question.answer, 'Correct choice', true));
    const ask = element('p', 'mock-visual-ask');
    ask.append(element('strong', '', 'Ask Harry'), element('span', '', guide.ask));
    return [
      flow,
      comparison,
      element('p', 'mock-visual-clue', guide.clue),
      ask,
    ];
  }

  window.NNATVisualExplanations = { has: id => Object.hasOwn(guides, id), build };
})();
