(() => {
  const letters = 'ABCDE';
  const guides = { '04': window.NNATTest04Guides, '05': window.NNATTest05Guides };
  const holes = {
    '04': [[94,72,57,42], [104,79,53,38], [95,74,59,42], [105,79,53,39],
      [95,73,59,43], [103,78,54,39], [94,72,58,42], [103,79,54,39]],
    '05': [[93,71,58,41], [106,82,55,39], [94,73,60,42], [106,81,55,39],
      [93,72,58,40], [106,83,55,38], [95,73,60,42], [105,81,54,39]],
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function dimensions(url) {
    const header = Uint8Array.from(atob(url.split(',')[1].slice(0, 32)), char => char.charCodeAt(0));
    const view = new DataView(header.buffer);
    return [view.getUint32(16), view.getUint32(20)];
  }

  function layout(form, number) {
    if (form === '04') {
      if (number < 12) return [2, number === 5 ? 3 : 2];
      if (number <= 32) return [3, 3];
      if (number === 33) return [3, 2];
      return [2, number <= 37 ? 3 : 2];
    }
    if (number <= 8) return [2, number <= 3 ? 3 : 2];
    if (number <= 30) return [3, 3];
    if (number <= 32) return [3, 2];
    return [2, number <= 37 ? 3 : 2];
  }

  function patchWindow(ref, shape, imageWidth, imageHeight) {
    const [x, y, w, h] = shape;
    const pad = 15;
    const zones = {
      above: [x - pad, y - h - pad, w + 2 * pad, h + pad + 5],
      below: [x - pad, y + h - 5, w + 2 * pad, h + pad + 5],
      left: [x - w - pad, y - pad, w + pad + 5, h + 2 * pad],
      right: [x + w - 5, y - pad, w + pad + 5, h + 2 * pad],
      gap: [x - pad, y - pad, w + 2 * pad, h + 2 * pad],
    };
    const zone = zones[ref] || [0, 0, imageWidth, imageHeight];
    const left = Math.max(0, zone[0]);
    const top = Math.max(0, zone[1]);
    return [left, top, Math.min(imageWidth, zone[0] + zone[2]) - left,
      Math.min(imageHeight, zone[1] + zone[3]) - top];
  }

  function frame(src, size, crop, hint, filled) {
    const [imageWidth, imageHeight] = size;
    const [x, y, width, height] = crop;
    const wrap = element('div', 'lesson-frame');
    wrap.style.aspectRatio = `${width}/${height}`;
    const img = element('img', 'lesson-original');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    img.style.width = `${imageWidth / width * 100}%`;
    img.style.height = `${imageHeight / height * 100}%`;
    img.style.left = `${-x / width * 100}%`;
    img.style.top = `${-y / height * 100}%`;
    wrap.append(img);
    if (hint) {
      const box = element('span', filled ? 'lesson-mark lesson-mark-filled' : 'lesson-mark');
      const [left, top, w, h] = hint;
      box.style.left = `${(left - x) / width * 100}%`;
      box.style.top = `${(top - y) / height * 100}%`;
      box.style.width = `${w / width * 100}%`;
      box.style.height = `${h / height * 100}%`;
      if (filled) {
        const piece = element('img', 'lesson-piece');
        piece.src = filled;
        piece.alt = 'The correct piece placed in the gap';
        piece.loading = 'lazy';
        box.append(piece);
      }
      wrap.append(box);
    }
    return wrap;
  }

  function panel(form, item, size, ref) {
    const [width, height] = size;
    const number = item.index + 1;
    const patch = holes[form][number - 41];
    if (patch) {
      const labels = { whole: 'Find the gap', above: 'Above the gap', below: 'Below the gap',
        left: 'Left edge', right: 'Right edge', gap: 'Match these edges', fit: 'The piece in place' };
      const choice = ref === 'fit' ? item.choices[letters.indexOf(item.answer)] : '';
      return [frame(item.diagram, size, patchWindow(ref, patch, width, height), patch, choice), labels[ref]];
    }
    const [rows, columns] = layout(form, number);
    const row = Number(ref[0]);
    const column = Number(ref[1]);
    const x = (column - 1) * width / columns;
    const y = (row - 1) * height / rows;
    const rowName = ['Top', rows === 2 ? 'Bottom' : 'Middle', 'Bottom'][row - 1];
    const columnName = ['left', columns === 2 ? 'right' : 'middle', 'right'][column - 1];
    if (row === rows && column === columns) {
      const solution = item.choices[letters.indexOf(item.answer)];
      const answerSize = dimensions(solution);
      return [frame(solution, answerSize, [0, 0, ...answerSize]), 'What fits here'];
    }
    if (form === '04' && number === 4 && row === 1) {
      const crop = [x, 0, width / columns, 72];
      return [frame(item.diagram, size, crop), `${rowName} ${columnName}`];
    }
    const smallPad = 0.015;
    const left = Math.max(0, x - width * smallPad);
    const top = Math.max(0, y - height * smallPad);
    const crop = [left, top, Math.min(width, x + width / columns + width * smallPad) - left,
      Math.min(height, y + height / rows + height * smallPad) - top];
    return [frame(item.diagram, size, crop), `${rowName} ${columnName}`];
  }

  function stepPictures(form, item, size, refs) {
    const strip = element('div', 'lesson-strip');
    for (const part of refs.split(/([+>])/)) {
      if (part === '+' || part === '>') {
        const sign = element('span', 'lesson-sign', part === '+' ? '+' : '→');
        sign.setAttribute('aria-hidden', 'true');
        strip.append(sign);
        continue;
      }
      const [picture, label] = panel(form, item, size, part);
      const figure = element('figure', 'lesson-figure');
      figure.append(picture, element('figcaption', '', label));
      strip.append(figure);
    }
    return strip;
  }

  function answerPanel(item, letter, heading, right) {
    const card = element('figure', right ? 'lesson-choice lesson-choice-right' : 'lesson-choice');
    const caption = element('figcaption');
    const mark = element('span', 'lesson-choice-mark', right ? '✓' : '×');
    mark.setAttribute('aria-hidden', 'true');
    caption.append(mark, element('span', '', `${heading} · ${letter}`));
    const img = element('img');
    img.src = item.choices[letters.indexOf(letter)];
    img.alt = '';
    img.loading = 'lazy';
    card.append(caption, img);
    return card;
  }

  function compare(item, attempts) {
    const comparison = element('div', 'lesson-comparison');
    comparison.append(answerPanel(item, item.answer, 'Correct answer', true));
    const misses = element('div', 'lesson-missed-choices');
    attempts.forEach(({ choice }, index) => {
      if (choice !== item.answer) misses.append(answerPanel(item, choice, index === 0 ? 'First try' : 'Second try', false));
    });
    if (misses.childElementCount) {
      const picks = element('div', 'lesson-missed');
      picks.append(element('p', 'lesson-missed-label', 'Harry’s wrong picks'), misses);
      comparison.append(picks);
    }
    return comparison;
  }

  function build(form, item, attempts) {
    const [title, steps, why] = guides[form][item.index + 1];
    const size = dimensions(item.diagram);
    const guide = element('section', 'lesson-guide');
    const stepHeading = attempts ? 'h4' : 'h5';
    guide.append(element(attempts ? 'h3' : 'h4', 'lesson-title', title));
    const list = element('ol', 'lesson-steps');
    steps.forEach(([refs, text], index) => {
      const step = element('li');
      step.append(element(stepHeading, '', `${index + 1}. ${text}`), stepPictures(form, item, size, refs));
      list.append(step);
    });
    const final = element('div', 'lesson-final');
    final.append(element(stepHeading, '', `Why ${item.answer} fits`), element('p', '', why));
    if (attempts) final.append(compare(item, attempts));
    guide.append(list, final);
    return guide;
  }

  window.NNATPictureLessons = { has: (form, number) => Boolean(guides[form]?.[number]), build, compare };
})();
