(function (root) {
  'use strict';

  function figure(label, height, shapes, caption = '') {
    return '<figure class="comparison-figure"><svg viewBox="0 0 420 ' + height +
      '" role="img" aria-label="' + label + '">' + shapes + '</svg>' +
      (caption ? '<figcaption>' + caption + '</figcaption>' : '') + '</figure>';
  }

  function staircase(steps, position) {
    let cells = '';
    const x = 55 + position * 115;
    for (let column = 0; column < steps; column++) {
      for (let row = 0; row <= column; row++) {
        cells += '<rect class="shade" x="' + (x + column * 22) +
          '" y="' + (83 - row * 22) + '" width="22" height="22"/>';
      }
    }
    return cells + '<text x="' + (x + steps * 11) + '" y="132">Figure ' + steps + '</text>';
  }

  // Project the visible faces of a rectangular solid and draw each unit square.
  function cubes(width, depth, x, y) {
    const point = ([a, b, c]) => (x + 21 * a - 14 * b) + ',' + (y + 8 * a + 9 * b - 24 * c);
    const tile = (face, corners) => '<polygon class="' + face + '" points="' + corners.map(point).join(' ') + '"/>';
    let solid = '';
    for (let i = 0; i < width; i++) {
      for (let j = 0; j < depth; j++) {
        solid += tile('shade', [[i, j, 1], [i + 1, j, 1], [i + 1, j + 1, 1], [i, j + 1, 1]]);
      }
      solid += tile('face', [[i, depth, 0], [i + 1, depth, 0], [i + 1, depth, 1], [i, depth, 1]]);
    }
    for (let j = 0; j < depth; j++) {
      solid += tile('side-face', [[width, j, 0], [width, j + 1, 0], [width, j + 1, 1], [width, j, 1]]);
    }
    return solid;
  }

  root.MarcoDec01Figures = {
    'qc-157': figure('Two quarter-disks centered at opposite corners of a 10 cm square. The lens where they overlap is shaded.', 246, `
      <rect class="outline" x="119" y="20" width="182" height="182"/>
      <path class="shade" d="M301 20 A182 182 0 0 1 119 202 A182 182 0 0 1 301 20Z"/>
      <circle class="dot" cx="119" cy="20" r="4"/><circle class="dot" cx="301" cy="202" r="4"/>
      <text x="210" y="230">10 cm</text>`),

    'qc-228': figure('A rectangle is folded along EA. ED is shown dashed and ED prime meets EC at an angle of 46 degrees.', 215, `
      <path class="outline" d="M163 41H317V178H105L163 41"/>
      <path class="guide" d="M105 178V41H163"/>
      <path class="shade" d="M105 178L163 41L203 83Z"/>
      <path class="accent" d="M202 41A39 39 0 0 1 190 69"/>
      <text x="105" y="30">D</text><text x="163" y="30">E</text><text x="317" y="30">C</text>
      <text x="104" y="201">A</text><text x="317" y="201">B</text>
      <text x="221" y="91">D′</text><text x="228" y="65">46°</text>`),

    'qc-201': figure('Rectangle PQRS with shaded triangle PRT. PR is 25 cm, PQ is 20 cm, and TQ is 8 cm.', 268, `
      <rect class="outline" x="85" y="24" width="240" height="180"/>
      <path class="shade" d="M85 204L325 24L229 204Z"/>
      <text x="72" y="20">S</text><text x="340" y="20">R</text>
      <text x="72" y="221">P</text><text x="340" y="221">Q</text><text x="229" y="225">T</text>
      <text x="179" y="106" transform="rotate(-37 179 106)">25 cm</text>
      <path class="dimension" d="M229 230v10m0-5h96m0-5v10M85 246v12m0-6h240m0-6v12"/>
      <text x="277" y="225">8 cm</text><text class="paper-label" x="205" y="257">20 cm</text>`),

    'erb-q34': figure('A square and a non-square rectangle are inscribed in equal circles. One side of the rectangle is marked.', 208, `
      <circle class="outline" cx="108" cy="89" r="64"/>
      <circle class="outline" cx="312" cy="89" r="64"/>
      <rect class="shade" x="63" y="44" width="90" height="90"/>
      <rect class="shade" x="256" y="58" width="112" height="62"/>
      <path class="guide" d="M44 89h128"/>
      <path class="accent heavy" d="M368 58v62"/>
      <text class="paper-label" x="108" y="94">20 cm</text>
      <text x="108" y="182">Square</text><text x="312" y="182">Rectangle</text>`, 'One possible sketch'),

    'qc-198': figure('Two 20 cm squares with shaded right triangles at their lower-left corners. The legs are marked as fractions of the adjacent sides.', 221, `
      <rect class="outline" x="56" y="40" width="128" height="128"/>
      <rect class="outline" x="267" y="40" width="128" height="128"/>
      <path class="shade" d="M56 168v-64l32 64ZM267 168v-51.2l42.67 51.2Z"/>
      <text x="120" y="28">20 cm</text><text x="331" y="28">20 cm</text>
      <text x="34" y="142">½</text><text x="72" y="191">¼</text>
      <text x="244" y="147">⅖</text><text x="289" y="191">⅓</text>
      <text x="120" y="215">Column A</text><text x="331" y="215">Column B</text>`),

    'qc-166': figure('A 16 m by 12 m shaded rectangle with a 4 m by 12 m unshaded strip and an unshaded triangle labeled base 8 m and height 6 m.', 266, `
      <rect class="shade" x="94" y="40" width="224" height="168"/>
      <rect class="outline" x="94" y="40" width="56" height="168"/>
      <path class="outline" d="M178 187H290L224 103Z"/>
      <path class="guide" d="M224 103v84"/>
      <path class="outline" d="M224 177h10v10"/>
      <text x="206" y="26">16 m</text><text x="65" y="128" transform="rotate(-90 65 128)">12 m</text>
      <text x="122" y="231">4 m</text><text x="235" y="231">8 m base</text>
      <text class="paper-label" x="250" y="164">6 m</text>
      <path class="dimension" d="M94 237v10m0-5h56m0-5v10M178 237v10m0-5h112m0-5v10"/>`),

    'qc-190': figure('A square labeled area 144 square centimeters and a rectangle labeled area 84 square centimeters.', 174, `
      <rect class="outline" x="48" y="25" width="112" height="112"/>
      <rect class="outline" x="223" y="43" width="152" height="78"/>
      <text x="104" y="88">144 cm²</text><text x="299" y="88">84 cm²</text>
      <text x="104" y="161">Square</text><text x="299" y="161">Rectangle</text>`, 'Sketches not to scale'),

    'qc-165': figure('A 20 cm by 14 cm shaded rectangle with two unshaded regions, a semicircle with radius 7 cm and a circle with radius 3 cm.', 265, `
      <rect class="shade" x="80" y="38" width="260" height="182"/>
      <path class="outline" d="M80 38A91 91 0 0 1 80 220Z"/>
      <circle class="outline" cx="267" cy="130" r="39"/>
      <path class="dimension" d="M80 129h91M267 130h39"/>
      <circle class="dot" cx="80" cy="129" r="3"/><circle class="dot" cx="267" cy="130" r="3"/>
      <text x="124" y="119">7 cm</text><text x="278" y="121">3 cm</text>
      <text x="210" y="24">20 cm</text><text x="57" y="129" transform="rotate(-90 57 129)">14 cm</text>`),

    'qc-153': figure('The first three staircases of unit squares. Figure 1 has one column, Figure 2 has two, and Figure 3 has three.', 146,
      [1, 2, 3].map(staircase).join('')),

    'qc-159': figure('Column A shows six unit cubes in a 1 by 2 by 3 block. Column B shows six cubes in a single row.', 164,
      cubes(3, 2, 66, 65) + cubes(6, 1, 238, 53) +
      '<text x="96" y="149">Column A</text><text x="301" y="149">Column B</text>'),

    'qc-158': figure('A circle of radius 84 cm with a 150-degree arc marked on it. The arc is used to make the smaller circle.', 235, `
      <circle class="outline" cx="119" cy="113" r="83"/>
      <path class="accent heavy" d="M177.7 54.3A83 83 0 0 0 38.8 134.5"/>
      <path class="dimension" d="M177.7 54.3L119 113L38.8 134.5M119 113h83"/>
      <circle class="dot" cx="119" cy="113" r="3"/>
      <text x="93" y="81">150°</text><text x="161" y="137">84 cm</text>
      <path class="accent" d="M224 112h42m-9-8l9 8-9 8"/>
      <circle class="outline" cx="332" cy="113" r="35"/>
      <path class="dimension" d="M332 113h35"/><text x="347" y="105">?</text>
      <text x="119" y="224">Original wire</text><text x="332" y="224">New circle</text>`),

    'erb-q29': figure('Triangle P has a base of 6 cm and a perpendicular height of 18 cm. Triangle Q has base 4 cm and height 8 cm.', 238, `
      <path class="shade" d="M89 189V27l54 162ZM277 189v-72l36 72Z"/>
      <path class="outline" d="M89 177h12v12m176-12h12v12"/>
      <text x="58" y="112" transform="rotate(-90 58 112)">18 cm</text>
      <text x="254" y="153" transform="rotate(-90 254 153)">8 cm</text>
      <text x="116" y="214">6 cm</text><text x="295" y="214">4 cm</text>
      <text x="130" y="80">P</text><text x="316" y="148">Q</text>`),

    'qc-160': figure('A shaded 27 cm by 21 cm rectangle with an unshaded quarter-circle cut from each corner. The radius is 7 cm.', 249, `
      <rect class="shade" x="86" y="37" width="243" height="189"/>
      <path class="outline" d="M86 37h63a63 63 0 0 1-63 63ZM329 37h-63a63 63 0 0 0 63 63ZM86 226h63a63 63 0 0 0-63-63ZM329 226h-63a63 63 0 0 1 63-63Z"/>
      <text x="207" y="25">27 cm</text><text x="58" y="132" transform="rotate(-90 58 132)">21 cm</text>
      <path class="accent" d="M86 37h63m0-4v8"/>
      <text x="115" y="61">7 cm</text>`),

    'qc-181': figure('A square with side 14 cm. The midpoints of its sides form a smaller shaded square inside it.', 241, `
      <rect class="outline" x="118" y="28" width="184" height="184"/>
      <path class="shade" d="M210 28l92 92-92 92-92-92Z"/>
      <circle class="dot" cx="210" cy="28" r="3"/><circle class="dot" cx="302" cy="120" r="3"/>
      <circle class="dot" cx="210" cy="212" r="3"/><circle class="dot" cx="118" cy="120" r="3"/>
      <text x="210" y="234">14 cm</text>`),

    'qc-156': figure('Two side-by-side rectangular gardens share a 16 m boundary. Their widths are 23 m and 31 m.', 144, `
      <rect class="shade" x="51" y="23" width="324" height="96"/>
      <path class="accent heavy" d="M189 23v96"/>
      <text x="120" y="138">23 m</text><text x="282" y="138">31 m</text>
      <text x="28" y="71" transform="rotate(-90 28 71)">16 m</text>`),

    'qc-234': '<div class="table-wrap comparison-figure"><table class="result-table">' +
      '<caption>Quiz scores</caption><tbody>' +
      [[28, 35, 32, 39, 31], [38, 29, 33, 37, 36]]
        .map(row => '<tr>' + row.map(score => '<td>' + score + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>',

    'qc-219': figure('A square has side 9 cm. A right triangle has a vertical leg of 9 cm and a horizontal leg of 12 cm.', 160, `
      <rect class="outline" x="51" y="25" width="99" height="99"/>
      <path class="outline" d="M218 124V25l132 99Z"/>
      <path class="outline" d="M218 111h13v13"/>
      <text x="101" y="149">9 cm</text><text x="194" y="75" transform="rotate(-90 194 75)">9 cm</text>
      <text x="284" y="149">12 cm</text>`),

    'qc-155': figure('An L-shape from a 17 cm by 13 cm rectangle with a 6 cm by 7 cm corner cutout. The removed corner is outlined with dashed lines.', 227, `
      <path class="shade" d="M97 26H251V124H335V208H97Z"/>
      <path class="guide" d="M251 26h84v98"/>
      <text x="293" y="19">6 cm</text><text x="363" y="76" transform="rotate(-90 363 76)">7 cm</text>
      <text x="73" y="117" transform="rotate(-90 73 117)">13 cm</text><text x="216" y="224">17 cm</text>`),

    'qc-154': figure('A square with unknown side length and an equal-area rectangle with sides 32 cm and 18 cm.', 164, `
      <rect class="shade" x="53" y="25" width="108" height="108"/>
      <rect class="shade" x="224" y="37" width="144" height="81"/>
      <text x="107" y="157">?</text><text x="296" y="145">32 cm</text>
      <text x="392" y="79" transform="rotate(-90 392 79)">18 cm</text>`)
  };
})(window);
