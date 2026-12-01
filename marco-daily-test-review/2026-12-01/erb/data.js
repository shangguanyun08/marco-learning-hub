(function (root) {
  'use strict';

  const skills = {
    inscribed: 'Compare sides of shapes inscribed in a circle',
    products: 'Compare possible products under integer constraints',
    scale: 'Compare areas after scaling side lengths'
  };
  const nextSteps = {
    inscribed: 'Look for the length fixed by the circle, then check whether it fixes the side being compared.',
    products: 'Keep one column fixed and test allowed values that make the other product small or large.',
    scale: 'Scale both base and height, or multiply the original area by the square of the scale factor.'
  };
  const choices = [
    'Column A is greater.',
    'Column B is greater.',
    'The two quantities are equal.',
    'The relationship cannot be determined from the information given.'
  ];
  const questions = {
    'erb-q34': {
      skill: 'inscribed', focus: 'Separate fixed diagonals from variable sides', source: 'Adapted from ERB QR Q34',
      prompt: 'A square and a non-square rectangle each have all four corners on a circle with diameter 20 cm. One side of the rectangle is marked.',
      comparison: ['Length of a side of the square', 'Length of the marked side of the rectangle'],
      choices, correct: 3, tip: nextSteps.inscribed,
      explanation: 'Each shape has a diagonal of 20 cm. The square has side length √200, about 14.14 cm. A 12 cm by 16 cm rectangle has diagonal 20 cm too. Its marked side could be 12 cm or 16 cm, giving different comparisons.'
    },
    'erb-q36': {
      skill: 'products', focus: 'Construct two valid triples that reverse the comparison', source: 'Adapted from ERB QR Q36',
      prompt: 'a, b, and c are distinct positive multiples of 3 below 15. p, q, and r are distinct positive odd integers below 12.',
      comparison: ['a × b × c', 'p × q × r'],
      choices, correct: 3, tip: nextSteps.products,
      explanation: 'Keep Column A at 3 × 6 × 9 = 162. Column B could be 1 × 3 × 5 = 15 or 7 × 9 × 11 = 693. The allowed choices give different comparisons.'
    },
    'erb-q29': {
      skill: 'scale', focus: 'Square each linear scale factor before comparing areas', source: 'Adapted from ERB QR Q29',
      prompt: 'Triangle P has base 6 cm and height 18 cm. Triangle Q has base 4 cm and height 8 cm. Each triangle is scaled to a similar triangle.',
      comparison: ['Area after scaling Triangle P by 2/3', 'Area after scaling Triangle Q by 5/4'],
      choices, correct: 1, tip: nextSteps.scale,
      explanation: 'Scaling P gives base 4 cm and height 12 cm, so the area is 24 cm². Scaling Q gives base 5 cm and height 10 cm, so the area is 25 cm².'
    }
  };
  root.MarcoMA5Practice = {
    ...root.MarcoMA5Practice.practiceSet('12/01 ERB', questions, skills),
    appId: 'marco-math-dec01-erb-qr-v1',
    session: 'dec01-erb-qr-v1',
    title: '12/01 · ERB Official Practice Paper',
    nextSteps,
    downloadName: 'marco-2026-12-01-erb-comparisons.json'
  };
  root.MarcoQR4Data = root.MarcoMA5Practice;
})(window);
