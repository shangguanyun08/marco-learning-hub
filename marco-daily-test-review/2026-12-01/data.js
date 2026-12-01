(function (root) {
  'use strict';

  const base = root.MarcoMA5Practice;
  const erb = root.MarcoDec01Erb;
  const skills = {
    bounds: 'Compare signs, ranges, and powers',
    equations: 'Solve and compare algebraic expressions',
    sums: 'Compare sums of fractions and decimals',
    products: 'Compare products and quotients of fractions',
    area: 'Compare area and surface area',
    geometry: 'Compare perimeters, lengths, and angles',
    slope: 'Compare signed slopes',
    data: 'Compare rates and averages',
    ...erb.skills
  };
  const nextSteps = {
    bounds: 'Try more than one value that fits every condition. Test the endpoints only when the question allows them.',
    equations: 'Simplify each side before isolating the variable. Substitute your result back into the original equation.',
    sums: 'Use a common denominator to compare close fractions exactly. Keep the full decimal until you compare.',
    products: 'Convert each mixed number to an improper fraction. Use the reciprocal for division and cancel before multiplying.',
    area: 'Find the area of the whole shape, then add or subtract its pieces. Count only exposed faces for surface area.',
    geometry: 'Mark each known length or angle and identify which values must be calculated or could vary.',
    slope: 'Use rise divided by run in the same point order. Compare the signed numbers on a number line.',
    data: 'Check which total each rate uses and count how many values go into a mean.',
    ...erb.nextSteps
  };
  const choices = [
    'Column A is greater.',
    'Column B is greater.',
    'The two quantities are equal.',
    'The relationship cannot be determined from the information given.'
  ];
  // Original variants of 50 items from Zozeck 2026 Middle ISEE QR, Word Problems-08.
  // The source number identifies the model for each variant. Prioritize extra steps,
  // sign and range cases, close values, and problems that combine different rules.
  const examples = [
    [14, 'bounds', 'Distribute and test both signs', 'x is a real number.',
      '3(2x − 1)', '5x − 3', 'D', 'Column A minus Column B is x. Positive and negative x give different results.'],
    [207, 'equations', 'Clear two different denominators', 'm ÷ 4 = 1 − (m − 2) ÷ 6.',
      'm', '3.25', 'B', 'Multiply by 12 to get 3m = 12 − 2(m − 2). This gives 5m = 16, so m = 3.2.'],
    [83, 'sums', 'Compare two fraction sums exactly', 'Compare the quantities.',
      '5/12 + 2/9 + 1/6', '1/3 + 5/18 + 7/36', 'C', 'In thirty-sixths the numerators are 15 + 8 + 6 and 12 + 10 + 7. Both sums are 29/36.'],
    [153, 'geometry', 'Find the perimeter of a growing staircase', 'A staircase of unit squares grows by one column each time. Figure 1 has one column of height 1, Figure 2 has adjacent columns of heights 1 and 2, and so on. The bottoms of all columns line up.',
      'Perimeter of Figure 5', '18 units', 'A', 'Figure 5 has five horizontal units along the bottom and five along the steps. The vertical edges total ten units. The perimeter is 20.'],
    [175, 'slope', 'Compare slope from points with slope from an equation', 'Compare the signed slopes.',
      'Slope through (−3, 7) and (3, −2)', 'Slope of 5x + 4y = 12', 'B', 'The first slope is −9/6 = −3/2. Solving the equation for y gives a slope of −5/4, which is greater.'],
    [53, 'bounds', 'Compare a positive value with its cube', 't > 0.',
      't', 't³', 'D', 'When t = 1/2, its cube is smaller. When t = 2, its cube is greater.'],
    [185, 'products', 'Divide two mixed numbers by fractions', 'Compare the quantities.',
      '4 4/9 ÷ 10/9', '5 1/3 ÷ 4/3', 'C', 'Column A is 40/9 × 9/10 = 4. Column B is 16/3 × 3/4 = 4.'],
    [156, 'geometry', 'Price shared fencing without double-counting', 'Two rectangular gardens, 16 m by 23 m and 16 m by 31 m, share an entire 16 m side. Fence the outer boundary and the shared side. Fencing costs $12.50 per metre.',
      'Total fencing cost', '$1,950', 'C', 'The combined rectangle has an outer perimeter of 2(16 + 54) = 140 m. Add the 16 m divider once. Then 156 × $12.50 = $1,950.'],
    [24, 'equations', 'Distribute with the variable on both sides', '5(e + 2) = 19 − 2e.',
      'e', '9/7', 'C', 'Distribute to get 5e + 10 = 19 − 2e. Add 2e and subtract 10 to get 7e = 9.'],
    [190, 'geometry', 'Determine whether area fixes perimeter', 'A square has area 144 cm². A rectangle has area 84 cm².',
      'Perimeter of the square', 'Perimeter of the rectangle', 'D', 'The square has perimeter 48 cm. A 7 cm by 12 cm rectangle has perimeter 38 cm, while a 1 cm by 84 cm rectangle has perimeter 170 cm.'],
    [90, 'sums', 'Compare a fraction with a sum near it', 'Compare the quantities.',
      '7/10', '1/3 + 2/7 + 1/10', 'B', 'Use denominator 210. Column A is 147/210, while Column B is (70 + 60 + 21)/210 = 151/210.'],
    [158, 'geometry', 'Convert arc length into a new radius', 'A 150° arc is cut from a circular wire with radius 84 cm. The arc is bent into a complete circle.',
      'Radius of the new circle', '36 cm', 'B', 'The new circumference is 150/360 = 5/12 of the old one, so the new radius is also 5/12 of 84 cm, or 35 cm.'],
    [70, 'bounds', 'Compare a value with a benchmark inside its range', '2/5 < k < 5/6.',
      'k', '3/4', 'D', 'Both 1/2 and 4/5 satisfy the range. The first is below 3/4 and the second is above it.'],
    [54, 'equations', 'Combine like terms and compare with a fraction', '7x − 5 − 4x = 2.5.',
      'x', '12/5', 'A', 'Combine like terms, then add 5 to get 3x = 7.5. So x = 2.5, above 12/5 = 2.4.'],
    [160, 'area', 'Subtract four quarter-circles from a rectangle', 'A 27 cm by 21 cm rectangle has a quarter-circle of radius 7 cm cut out of each corner. Use π = 22/7.',
      'Area that remains', '420 cm²', 'B', 'The four quarter-circles make one full circle of area (22/7) × 49 = 154 cm². The remaining area is 567 − 154 = 413 cm².'],
    [127, 'products', 'Cancel across three fractions', 'Compare the quantities.',
      '7/18 × 6/7 × 9/8', '3/8', 'C', 'The first two factors reduce to 1/3. Then 1/3 × 9/8 = 3/8.'],
    [180, 'data', 'Compare expected successes and misses', 'A player makes about 7 out of every 10 free throws. Use that rate to find the expected counts.',
      'Made in 40 throws', 'Missed in 100 throws', 'B', 'The expected number made is 7/10 × 40 = 28. The expected number missed is 3/10 × 100 = 30.'],
    [121, 'bounds', 'Prove the comparison on either side of 1', 'r > 0.',
      'r', 'r² + 1', 'B', 'If r ≤ 1, then r² + 1 > 1 ≥ r. If r > 1, then r² > r, so r² + 1 is also greater.'],
    [159, 'area', 'Compare exposed faces of two cube arrangements', 'Six unit cubes are joined without gaps to make each rectangular solid.',
      'Surface area of a 1 × 2 × 3 solid', 'Surface area of a 1 × 1 × 6 solid', 'B', 'The first surface area is 2(2 + 3 + 6) = 22. The second is 2(1 + 6 + 6) = 26.'],
    [111, 'equations', 'Solve with a signed variable term in parentheses', '9 + b = 24 − b(5 − 2).',
      'b', '3 3/4', 'C', 'The right side is 24 − 3b. Add 3b and subtract 9 to get 4b = 15, so b = 15/4.'],
    [84, 'sums', 'Use a large common denominator for close sums', 'Compare the quantities.',
      '7/12 + 5/18 + 1/8', '1/3 + 5/12 + 5/24', 'A', 'In seventy-seconds the sums are (42 + 20 + 9)/72 = 71/72 and (24 + 30 + 15)/72 = 69/72.'],
    [155, 'area', 'Find the area of an L-shaped figure', 'An L-shaped sign is formed by cutting a 6 cm by 7 cm rectangle off one corner of a 17 cm by 13 cm rectangle.',
      'Area of the sign', '180 cm²', 'B', 'The large rectangle has area 221 cm². Subtract the 42 cm² cutout to get 179 cm².'],
    [186, 'products', 'Compare two quotients near one another', 'Compare the quantities.',
      '2 1/12 ÷ 5/18', '3 5/8 ÷ 1/2', 'A', 'Column A is 25/12 × 18/5 = 15/2. Column B is 29/8 × 2 = 29/4. Compare 30/4 with 29/4.'],
    [133, 'bounds', 'Test products under a fixed sum', 'x and y are positive integers and x + y = 10.',
      'xy', '20', 'D', 'The pair 1 and 9 has product 9. The pair 5 and 5 has product 25. Both pairs have sum 10.'],
    [201, 'area', 'Use a diagonal to find a triangle’s height', 'Rectangle PQRS has its vertices in order. Diagonal PR is 25 cm and side PQ is 20 cm. Point T is on PQ, 8 cm from Q.',
      'Area of triangle PRT', '88 cm²', 'A', 'The rectangle’s height is 15 cm because 25² − 20² = 225. The base PT is 12 cm, so the triangle’s area is 12 × 15 ÷ 2 = 90 cm².'],
    [170, 'equations', 'Apply a custom operation in both orders', 'For positive a and b, define a ★ b = (√a + √b) ÷ a.',
      '16 ★ 9', '9 ★ 16', 'B', 'Both numerators are 4 + 3 = 7. The second fraction has denominator 9 instead of 16, so it is greater.'],
    [91, 'sums', 'Compare a repeating decimal with a close decimal sum', 'Compare the quantities.',
      '5/6', '0.269 + 0.348 + 0.216', 'A', 'The decimal sum is exactly 0.833. The fraction 5/6 is 0.8333… and is greater.'],
    [181, 'area', 'Compare a midpoint square with its surroundings', 'Join the midpoints of the four sides of a square of side 14 cm to form a smaller square.',
      'Area inside the smaller square', 'Area inside the larger square and outside the smaller one', 'C', 'Each of the four outside corner triangles has area 7 × 7 ÷ 2. Together they take up 98 of the larger square’s 196 cm². The inside also has area 98 cm².'],
    [179, 'bounds', 'Compare prices with two unknown discounts', 'Two jackets each cost $80 before discounts. The first is x% off and the second is y% off, where x and y are positive and x + y = 30.',
      'Sale price of the first jacket', 'Sale price of the second jacket', 'D', 'A larger discount gives a smaller price. Both x = 10, y = 20 and x = 20, y = 10 fit, and they reverse the comparison.'],
    [234, 'data', 'Check the mean against a close benchmark', 'Use the ten quiz scores in the table.',
      'Mean score', '33.7', 'A', 'The scores total 338. Dividing by ten gives a mean of 33.8.'],
    [19, 'equations', 'Keep both negative signs when solving', '−5 − q = 3(−5 + 1).',
      'q', '8', 'B', 'The right side is −12. Adding 5 gives −q = −7, so q = 7.'],
    [187, 'products', 'Multiply mixed numbers using cancellation', 'Compare the quantities.',
      '6 3/8 × 8/17', '4 2/3 × 9/14', 'C', 'Column A is 51/8 × 8/17 = 3. Column B is 14/3 × 9/14 = 3.'],
    [157, 'area', 'Use overlapping quarter-circles', 'In a 10 cm square, draw two quarter-disks of radius 10 cm, centred at opposite vertices, both inside the square. Use π = 3.14.',
      'Area common to both quarter-disks', '60 cm²', 'B', 'Together the two quarter-disks cover the square, with the common part counted twice. The overlap is 2 × (3.14 × 100 ÷ 4) − 100 = 57 cm².'],
    [192, 'bounds', 'Include zero when testing an absolute value', 'n ≤ 0.',
      '|n|', 'n', 'D', 'For n = 0, the values are equal. For n = −2, Column A is greater.'],
    [126, 'sums', 'Compare a fraction sum just above a whole number', 'Compare the quantities.',
      '5/8 + 7/9 + 3/5', '2', 'A', 'Using denominator 360, the numerator is 225 + 280 + 216 = 721. Exactly 2 would be 720/360.'],
    [176, 'slope', 'Compare a negative fraction with a slope from standard form', 'Compare the signed slopes.',
      '−7/4', 'Slope of 8x + 5y = 15', 'B', 'Rewrite the line as y = 3 − (8/5)x. Its slope is −1.6, which is greater than −1.75.'],
    [154, 'area', 'Find a square’s side from another figure’s area', 'A square and an 18 cm by 32 cm rectangle have the same area.',
      'Side length of the square', '25 cm', 'B', 'The area is 18 × 32 = 576 cm². Its positive square root is 24 cm.'],
    [56, 'equations', 'Distribute and combine terms before comparing', '7(z − 2) − 3z = 18.',
      'z', '7.75', 'A', 'After distributing and combining, 4z − 14 = 18. Then 4z = 32, so z = 8.'],
    [188, 'products', 'Compare division and multiplication by fractions', 'Compare the quantities.',
      '4 1/2 ÷ 3/10', '6 2/5 × 5/2', 'B', 'Column A is 9/2 × 10/3 = 15. Column B is 32/5 × 5/2 = 16.'],
    [165, 'area', 'Compare shaded and unshaded parts with two cutouts', 'A 20 cm by 14 cm rectangle is shaded except for two separate regions. One is a semicircle of radius 7 cm and the other is a circle of radius 3 cm. Use π = 3.',
      'Shaded area', 'Total unshaded area', 'A', 'The unshaded area is (3 × 49 ÷ 2) + (3 × 9) = 100.5 cm². The shaded area is 280 − 100.5 = 179.5 cm².'],
    [214, 'bounds', 'Distinguish nonzero from positive', 'n ≠ 0.',
      '3 − 4n', '3 − 7n', 'D', 'Subtracting Column B from Column A gives 3n. It can be positive or negative even though n cannot be zero.'],
    [237, 'products', 'Cancel a product and compare with another fraction', 'Compare the quantities.',
      '15/22 × 33/35 × 14/27', '4/11', 'B', 'Cancel common factors to get 1/3 for Column A. Compare 11/33 with 12/33.'],
    [228, 'geometry', 'Use angle reflection and supplementary angles', 'Rays EC and ED point in opposite directions. Folding along ray EA reflects ED onto ED′. Ray EA bisects the smaller angle DED′, and angle CED′ is 46°.',
      'Measure of angle CED′', 'Measure of angle AED', 'B', 'Angle DED′ is 180° − 46° = 134°. Its bisector makes angle AED 67°.'],
    [171, 'equations', 'Compare a custom operation with its inputs swapped', 'For positive a and b, define a ◆ b = (a² + b²) ÷ a.',
      '5 ◆ 8', '8 ◆ 5', 'A', 'Both numerators are 25 + 64 = 89. The fraction with denominator 5 is greater.'],
    [198, 'area', 'Locate triangle vertices using fractional side lengths', 'Two squares each have side length 20 cm. Each triangle has one vertex at a corner of its square and one vertex on each side meeting that corner. The distances are measured along those sides from the corner.',
      'Area if the vertices are 1/2 and 1/4 of the way along the sides', 'Area if the vertices are 2/5 and 1/3 of the way along the sides', 'B', 'For A the perpendicular legs are 10 and 5, giving area 25. For B they are 8 and 20/3, giving area 80/3, which is greater than 25.'],
    [292, 'sums', 'Compare sums that differ by one common part', 'Compare the quantities.',
      '7/15 + 2/9 + 1/6', '5/18 + 1/4 + 13/40', 'A', 'With denominator 360, the first sum is (168 + 80 + 60)/360 = 308/360. The second is (100 + 90 + 117)/360 = 307/360.'],
    [290, 'bounds', 'Compare a shifted value with its square', 'z is a real number.',
      'z − 1', '(z − 1)²', 'D', 'At z = 1.5 the quantities are 0.5 and 0.25. At z = 3 they are 2 and 4. The comparison changes.'],
    [219, 'geometry', 'Find a missing side before comparing perimeters', 'A square has side length 9 cm. A right triangle has legs of lengths 9 cm and 12 cm.',
      'Perimeter of the square', 'Perimeter of the triangle', 'C', 'The square’s perimeter is 36 cm. The triangle’s hypotenuse is 15 cm because 9² + 12² = 225. Its perimeter is also 36 cm.'],
    [241, 'equations', 'Compare expressions after solving a system', 'x + y = 7 and 3x + y = 15.',
      'x + 1', '2y − 1', 'C', 'Subtract the first equation from the second to get 2x = 8. Then x = 4 and y = 3. Both quantities are 5.'],
    [166, 'area', 'Compare a shaded-to-unshaded area ratio', 'A 16 m by 12 m rectangle is shaded except for a 4 m by 12 m strip and a separate triangle with base 8 m and height 6 m.',
      'Shaded area divided by unshaded area', '7/4', 'B', 'The unshaded area is 48 + 24 = 72 m². The shaded area is 192 − 72 = 120 m². Their ratio is 5/3, which is below 7/4.']
  ];
  const zozeckQuestions = Object.fromEntries(examples.map(([number, skill, focus, prompt, a, b, correct, explanation]) => [
    'qc-' + number, { skill, focus, prompt, comparison: [a, b], choices, correct: 'ABCD'.indexOf(correct), tip: nextSteps[skill], explanation }
  ]));
  const questions = { ...zozeckQuestions, ...erb.questions };
  for (const [id, visual] of Object.entries(root.MarcoDec01Figures)) questions[id] = { ...questions[id], visual };
  // Order by reasoning steps and how easily a shortcut or an edge case can be missed.
  // Keep the original IDs so saved answers and links follow the question after reordering.
  const hardestFirst = [
    157, 228, 201, 'erb-q34', 198, 292, 166, 121, 'erb-q36', 190,
    165, 153, 207, 159, 126, 241, 158, 'erb-q29', 70, 84,
    175, 160, 186,
    133, 290, 237, 176, 181, 91, 90, 188, 214, 156,
    179, 111, 170, 171, 180, 192, 53, 83, 234, 219,
    185, 24, 14, 127, 187, 56, 155, 54, 19, 154
  ];
  root.MarcoMA5Practice = {
    ...base.practiceSet('12/01', questions, skills),
    appId: 'marco-math-dec01-zozeck-qr-v1',
    session: 'dec01-zozeck-qr-v1',
    title: '12/01 · Quantitative Comparisons',
    questionVisual(question) {
      return (question.visual || '') + base.questionVisual(question);
    },
    ids: hardestFirst.map(id => typeof id === 'number' ? 'qc-' + id : id),
    previousCourse: { appId: erb.appId, session: erb.session },
    browseBySkill: true,
    groupSize: 10,
    nextSteps,
    downloadName: 'marco-2026-12-01-quantitative-comparisons.json'
  };
  root.MarcoQR4Data = root.MarcoMA5Practice;
})(window);
