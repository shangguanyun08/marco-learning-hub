(() => {
  const colors = ['#225d92', '#b63c78', '#14796d', '#d49021', '#704bb2'];
  const ns = 'http://www.w3.org/2000/svg';
  const line = (x1, y1, x2, y2, color) =>
    `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/>`;
  const circle = (x, y, radius, color) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`;
  const rect = (x, y, width, height, color) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`;
  const polygon = (points, color) => `<polygon points="${points}" fill="${color}"/>`;
  const outline = (path, color) => `<path d="${path}" fill="none" stroke="${color}" stroke-width="3.5"/>`;
  const transform = (marks, change) => `<g transform="${change}">${marks}</g>`;
  const drawing = (marks, viewBox = '0 0 80 80') => ({ marks, viewBox });

  const kinds = {
    '04': {
      4: 'opposite', 5: 'mirror', 9: 'mirror', 12: 'gridOverlay', 13: 'lines', 15: 'lines',
      16: 'gridOverlay', 19: 'rings', 22: 'dots', 23: 'dots', 24: 'crosses', 25: 'lines',
      26: 'barCounts', 27: 'lines', 28: 'shapeCycle', 29: 'gridOverlay', 30: 'rings',
      31: 'barCounts', 32: 'shapeCycle', 33: 'rotate', 34: 'mirror', 35: 'shapeCycle',
      36: 'frame', 37: 'rotate', 38: 'gridOverlay', 39: 'rotate', 40: 'frame',
      41: 'curvesPatch', 42: 'wavesPatch', 43: 'gridPatch', 44: 'curvesPatch', 45: 'gridPatch',
      46: 'curvesPatch', 47: 'dotsPatch', 48: 'fanPatch',
    },
    '05': {
      1: 'rotate', 2: 'rotate', 3: 'rotate', 4: 'inside', 5: 'inside', 6: 'inside', 7: 'inside',
      9: 'gridOverlay', 10: 'gridOverlay', 11: 'gridOverlay', 12: 'gridOverlay',
      13: 'links', 14: 'lines', 15: 'lines', 16: 'rings', 17: 'gridOverlay', 18: 'rings',
      21: 'stripes', 22: 'crosses', 23: 'shapeFill', 31: 'rotate', 32: 'frame', 33: 'frame',
      34: 'rings', 35: 'mirror', 36: 'curvesPatch', 37: 'shapeCycle', 38: 'frame', 39: 'gridOverlay',
      40: 'frame', 41: 'dotsPatch', 42: 'gridPatch', 43: 'curvesPatch', 44: 'gridPatch', 45: 'wavesPatch',
      46: 'curvesPatch', 47: 'fanPatch', 48: 'dotsPatch',
    },
  };

  function make(kind, seed, [ink, accent, extra]) {
    if (['gridPatch', 'curvesPatch', 'fanPatch', 'dotsPatch', 'wavesPatch'].includes(kind)) {
      const x = 69 + (seed % 3) * 4;
      const y = 49 + (seed % 4) * 3;
      const hole = [x, y, 43, 36];
      const paths = (shift, change) => {
        if (kind === 'gridPatch') {
          return [15, 47, 76, 83, 121].map((a, i) => line(a + shift, 7, a + shift, 109, i === 2 || i === 3 ? accent : ink)).join('') +
            [23, 40, 57, 64, 82, 103].map((a, i) => line(7, a - change, 141, a - change, i === 2 || i === 3 ? accent : ink)).join('');
        }
        if (kind === 'curvesPatch') {
          return [[48,54],[73,49],[88,41],[63,82]].map(([cx, cy]) =>
            `<circle cx="${cx + shift}" cy="${cy + change}" r="34" fill="none" stroke="${ink}" stroke-width="2.5"/>`).join('');
        }
        if (kind === 'fanPatch') {
          const mid = 73 + shift;
          return polygon(`${mid},60 134,22 118,${56 + change}`, ink) +
            polygon(`${mid},60 118,${56 + change} 128,103`, accent) +
            polygon(`${mid},60 128,103 70,109`, extra) +
            polygon(`${mid},60 63,108 13,81`, ink) +
            polygon(`${mid},60 13,81 18,27`, accent) +
            polygon(`${mid},60 18,27 65,8`, extra);
        }
        if (kind === 'dotsPatch') {
          return Array.from({ length: 18 }, (_, i) => {
            const left = 13 + i % 6 * 23;
            const top = 18 + Math.floor(i / 6) * 35;
            const spots = [[0,0],[8,0],[0,8],[8,8],[4,4]];
            const count = 3 + ((i + Math.round(shift / 6) + 3 + Math.floor(i / 6)) % 3);
            return spots.slice(0, count).map(([dx, dy]) => circle(left + dx, top + dy + change, 2.8, ink)).join('');
          }).join('');
        }
        return [16, 35, 54, 73, 92, 111, 130].map((a, i) => {
          const x = a + shift;
          return outline(`M${x} ${3 + change}q-15 12 0 24t0 24t0 24t0 24t0 24`, [ink, accent, extra][i % 3]);
        }).join('');
      };
      const options = [[0,0], [6,0], [-6,0], [0,8], [0,-8]].map(([shift, change]) =>
        drawing(paths(shift, change), hole.join(' ')));
      const blank = `<rect x="${x}" y="${y}" width="43" height="36" fill="white" stroke="#465d75" stroke-dasharray="4 3"/>`;
      return { scene: drawing(paths(0, 0) + blank, '0 0 146 116'), options,
        prompt: 'Which piece fits into the dotted box?',
        reason: 'Trace the pattern to each edge of the gap. The correct piece joins it in the same places.' };
    }

    if (['links', 'lines', 'rings', 'gridOverlay', 'stripes'].includes(kind)) {
      let first, second, third, fourth, distractors;
      const dot = (x, y) => circle(x, y, 3.2, ink);
      if (kind === 'links') {
        const link = (a, b, c, d) => line(a,b,c,d,ink) + dot(a,b) + dot(c,d);
        first = link(18,22,38,22); second = link(38,22,38,50);
        third = link(17,22,38,22) + link(37,52,62,52);
        fourth = link(17,22,17,52) + link(37,22,37,52) + link(62,22,62,52);
        distractors = [third, fourth, third + link(17,52,37,52) + fourth, third + transform(fourth, 'translate(6 0)')];
      } else if (kind === 'lines') {
        first = line(14,49,60,17,ink); second = line(14,28,64,28,accent);
        third = line(14,52,63,28,ink) + line(14,65,63,41,ink);
        fourth = line(13,23,66,23,accent) + line(13,45,66,45,accent);
        distractors = [third, fourth, transform(third,'translate(80 0) scale(-1 1)') + fourth, third + transform(fourth,'rotate(90 40 40)')];
      } else if (kind === 'rings' || kind === 'stripes') {
        const ring = (r, color) => `<circle cx="40" cy="40" r="${r}" fill="none" stroke="${color}" stroke-width="4.5"/>`;
        const diamond = color => outline('M40 10L70 40L40 70L10 40Z', color);
        first = ring(23, ink); second = circle(40,40,6,accent);
        if (kind === 'rings') {
          third = diamond(ink) + ring(12, ink);
          fourth = ring(27, accent) + circle(40,40,4,accent);
        } else {
          third = diamond(ink) + [11, 16, 21, 59, 64, 69].map(y => line(39 - (y < 40 ? y - 10 : 70 - y), y, 41 + (y < 40 ? y - 10 : 70 - y), y, ink)).join('');
          fourth = outline('M40 53L25 38Q18 23 30 24Q40 25 40 32Q45 21 56 25Q63 33 55 39Z',accent) +
            line(31,29,31,40,accent) + line(40,34,40,50,accent) + line(49,28,49,41,accent);
        }
        distractors = [third, fourth, third + transform(fourth,'translate(8 -4)'), transform(third,'rotate(35 40 40)') + fourth];
      } else {
        const blocks = (indices, color) => indices.map(i => rect(13+i%3*19, 13+Math.floor(i/3)*19, 13, 13, color)).join('');
        first = blocks([0, 3, 8], ink); second = blocks([1, 6], accent);
        third = blocks(seed % 2 ? [1, 3, 8] : [0, 5, 7], ink);
        fourth = blocks(seed % 2 ? [2, 4, 6] : [1, 3, 8], accent);
        distractors = [third, fourth, transform(third,'translate(80 0) scale(-1 1)') + fourth, third + transform(fourth,'rotate(90 40 40)')];
      }
      return { rows: [[first, second, first + second], [third, fourth, null]], options: [third + fourth, ...distractors].map(marks => drawing(marks)),
        prompt: 'Put the two bottom pictures together. What goes in the empty box?',
        reason: 'Keep every part from the two starting pictures. Each mark keeps its place and direction.' };
    }

    if (['dots', 'crosses', 'barCounts', 'shapeCycle', 'shapeFill'].includes(kind)) {
      const getDots = (count, colorCount) => Array.from({ length: count }, (_, i) =>
        circle(19 + i % 3 * 21, 19 + Math.floor(i / 3) * 20, 5.2, [ink, accent, extra][i % colorCount])).join('');
      const shape = (id, color, fill = 'none') => {
        if (id === 0) return `<rect x="15" y="15" width="50" height="50" rx="5" stroke="${color}" stroke-width="3" fill="${fill}"/>`;
        if (id === 1) return `<ellipse cx="40" cy="40" rx="25" ry="23" stroke="${color}" stroke-width="3" fill="${fill}"/>`;
        return `<path d="M40 13L66 32L56 64H24L14 32Z" stroke="${color}" stroke-width="3" fill="${fill}"/>`;
      };
      const bars = (count, frame) => {
        const marks = Array.from({ length: count }, (_, i) => 40 + (i - (count - 1) / 2) * 12)
          .map(n => line(n,18,n,62,ink) + line(18,n,62,n,ink)).join('');
        return marks + (frame < 0 ? '' : shape(frame, accent));
      };
      const fill = (type, band) => {
        const paths = type === 0 ? ['M15 40V20Q15 15 20 15H60Q65 15 65 20V40Z', 'M15 40H65V60Q65 65 60 65H20Q15 65 15 60Z'] :
          ['M15 40A25 23 0 0 1 65 40Z', 'M15 40A25 23 0 0 0 65 40Z'];
        const inner = `<path d="${paths[band === 0 ? 0 : 1]}" fill="${accent}"/>`;
        return inner + (band === 2 ? rect(type === 0 ? 15 : 17, 47, type === 0 ? 50 : 46, 4, 'white') : '') + shape(type,ink);
      };
      const cross = (shapeId, location) => shape(shapeId, ink) + line(25,40,55,40,accent) +
        line([26,40,54][location],25,[26,40,54][location],55,accent);
      if (kind === 'dots') {
        const rows = [[getDots(1,1),getDots(2,2),getDots(3,3)], [getDots(4,2),getDots(5,3),getDots(6,1)],
          [getDots(7,3),getDots(8,1),null]];
        return { rows, options: [getDots(9,2), getDots(9,1), getDots(9,3), getDots(8,2), getDots(7,2)].map(marks => drawing(marks)),
          prompt: 'How many dots and how many colors should go in the last box?',
          reason: 'There are nine dots. The color counts in the last row are three, one, then two.' };
      }
      if (kind === 'barCounts') return { rows: [[bars(1,-1), bars(1,1), bars(1,1)],
        [bars(2,0), bars(2,-1), bars(2,0)], [bars(3,2), bars(3,2), null]],
        options: [bars(3,-1),bars(2,-1),bars(3,2),bars(1,-1),bars(3,1)].map(marks=>drawing(marks)),
        prompt: 'Count lines and find where the outline disappears.',
        reason: 'The last row needs three lines each way. The outline-free picture shifts one place right in each row.' };
      if (kind === 'shapeFill') return { rows: [[fill(0,0),fill(1,1),fill(0,2)],
        [fill(1,1),fill(0,2),fill(1,0)], [fill(0,2),fill(1,0),null]],
        options: [fill(0,1),fill(1,1),fill(0,0),fill(0,2),fill(1,2)].map(marks=>drawing(marks)),
        prompt: 'Find the last outline and the kind of colored half it needs.',
        reason: 'The outside shape is a rounded square. In this row the plain colored bottom is the missing fill.' };
      const rows = [[cross(0,0),cross(1,1),cross(2,2)],[cross(2,1),cross(0,2),cross(1,0)],[cross(1,2),cross(2,0),null]];
      return { rows, options: [cross(0,1),cross(1,1),cross(0,2),cross(2,0),cross(0,0)].map(marks=>drawing(marks)),
        prompt: 'Look for the missing outline and where its upright line goes.',
        reason: 'The rounded square completes the shapes. Its upright line goes in the center to complete the positions.' };
    }

    if (kind === 'frame') {
      const fill = (color, corner) => rect(11,11,58,58,corner || color) +
        rect(18,18,44,44,color) + `<rect x="24" y="24" width="32" height="32" rx="9" fill="white"/>`;
      return { rows: [[fill(ink,extra), fill(ink)], [fill(accent,extra), null]],
        options: [fill(accent),fill(ink),fill(extra,accent),fill(accent,ink),fill(extra)].map(marks=>drawing(marks)),
        prompt: 'Use the same change on the colored frame in the bottom row.',
        reason: 'The frame keeps its color and its white window. Its outside corners change to match the frame.' };
    }

    if (kind === 'opposite' || kind === 'inside') {
      const goAcross = kind === 'opposite';
      const tabs = (right, top, bottom) => line(17,20,17,63,'#91a6b5') + line(17,20,63,20,'#91a6b5') +
        line(63,20,63,63,'#91a6b5') + line(17,63,63,63,'#91a6b5') + circle(right,top,4.5,accent) +
        (bottom ? rect(42,bottom,7,7,ink) : '');
      const inside = goAcross ? 56 : 24;
      const change = goAcross ? 27 : 54;
      return { rows: [[tabs(10,35), tabs(inside,35)], [tabs(10,48,69),null]],
        options: [tabs(inside,48,change),tabs(inside,35,change),tabs(inside,48,69),tabs(80-inside,48,change),tabs(inside,48,39)].map(marks=>drawing(marks)),
        prompt: 'Watch the dot in the example. Where will both pieces move in the second row?',
        reason: goAcross ? 'The dot goes to the opposite edge and keeps its height. The little square goes across to the top.' :
          'Each piece goes just inside its own edge, keeping the same height or sideways position.' };
    }

    const first = polygon('18,53 36,16 51,53', ink) + circle(57,28,5,accent);
    const second = polygon('17,51 30,22 54,51', accent) + rect(57,52,9,9,extra);
    const mirror = 'translate(80 0) scale(-1 1)';
    const rotate = 'rotate(90 40 40)';
    const change = kind === 'rotate' ? rotate : mirror;
    const alternatives = [transform(second,change), second, transform(second,'rotate(180 40 40)'), transform(second,mirror),
      transform(second,'translate(0 80) scale(1 -1)'), transform(second,'rotate(-90 40 40)')];
    return { rows: [[first,transform(first,change)],[second,null]], options: [...new Set(alternatives)].slice(0,5).map(marks=>drawing(marks)),
      prompt: 'Watch what happens in the top row. Do the same to the bottom picture.',
      reason: kind === 'rotate' ? 'Give the triangle and the small shape the same quarter turn to the right.' :
        'The mirror swaps left and right while it keeps each color and height the same.' };
  }

  function svg({ marks, viewBox }, label) {
    const node = document.createElementNS(ns, 'svg');
    node.setAttribute('viewBox', viewBox);
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', label);
    node.innerHTML = marks;
    return node;
  }

  function puzzle(form, number) {
    const seed = number + (form === '05' ? 53 : 0);
    const fallback = number <= 11 ? 'mirror' : number <= 18 ? 'lines' : number <= 30 ? 'shapeCycle' : 'rotate';
    const palette = [0, 1, 2].map(offset => colors[(seed + offset * 2) % colors.length]);
    const { scene, rows, options, prompt, reason } = make(kinds[form][number] || fallback, seed, palette);
    const answer = seed % options.length;
    const choices = options.slice();
    choices.splice(answer, 0, choices.shift());
    return { scene, rows, choices, answer: 'ABCDE'[answer], prompt, reason };
  }

  window.NNATSimilarPuzzles = { puzzle, svg, blank: drawing('<path d="M10 10H70V70H10Z" fill="none" stroke="#718398" stroke-width="2" stroke-dasharray="4 4"/>') };
})();
