/* ============================================================
   PASSING SUMMER — maps.js
   Maps are composed with a tiny grid DSL so coverage is exact.
   ============================================================ */
(function () {
  const TS = 16;
  const MAPS = {};

  function grid(w, h, fill) {
    return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
  }
  function rect(g, x, y, w, h, ch) {
    for (let ty = y; ty < y + h; ty++)
      for (let tx = x; tx < x + w; tx++)
        if (g[ty] && g[ty][tx] !== undefined) g[ty][tx] = ch;
  }
  function set(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function dots(g, list) { list.forEach(([x, y]) => set(g, x, y, 'T')); }

  function build(id, w, h, fill, paint, extra) {
    const g = grid(w, h, fill);
    paint(g);
    MAPS[id] = Object.assign({
      id, w, h,
      tiles: g.map(r => r.join('')),
      decor: [],
      tint: 'day'
    }, extra || {});
    return MAPS[id];
  }

  /* ==================== BEDROOM ==================== */
  build('bedroom', 24, 14, '.', g => {
    rect(g, 0, 0, 24, 2, '#');
    rect(g, 0, 12, 24, 2, '#');
    rect(g, 0, 0, 1, 14, '#');
    rect(g, 23, 0, 1, 14, '#');
    rect(g, 1, 2, 22, 10, 'c');
  }, {
    tint: 'morning',
    decor: [
      ['windowIn', 6, 1], ['wallPhoto', 2, 1], ['calendar', 12, 1],
      ['bed', 1, 4], ['dresser', 1, 8], ['desk', 15, 4], ['chair', 16, 5],
      ['bookshelf', 18, 3], ['basketball', 6, 6], ['backpack', 10, 5],
      ['plant', 17, 10], ['plant', 21, 9], ['doorIn', 9, 12], ['box', 21, 5]
    ]
  });

  /* ==================== HOUSE (living / dining / kitchen) ==================== */
  const housePaint = g => {
    rect(g, 0, 0, 24, 16, '#');
    rect(g, 1, 1, 22, 14, 'W');
    rect(g, 1, 1, 4, 3, 'S');
  };
  const houseDecor = [
    ['counter', 15, 1], ['fridge', 21, 1],
    ['table', 9, 5], ['stool', 8, 6], ['stool', 13, 6],
    ['sofa', 4, 11], ['tv', 3, 9], ['plant', 1, 13], ['plant', 22, 13],
    ['doorIn', 11, 14]
  ];
  build('house', 24, 16, '.', housePaint, { tint: 'day', decor: houseDecor });

  /* ==================== YARD ==================== */
  build('yard', 26, 14, '.', g => {
    rect(g, 0, 10, 26, 2, 's');
    rect(g, 0, 12, 26, 2, '=');
    rect(g, 8, 6, 3, 4, ':');
    rect(g, 6, 9, 7, 1, ':');
    dots(g, [[0, 2], [0, 7], [24, 2], [25, 6], [1, 9], [24, 9], [0, 4], [25, 4]]);
    rect(g, 20, 4, 3, 1, 'f');
  }, {
    tint: 'day',
    decor: [
      ['house', 5, 5], ['mailbox', 2, 7], ['lamp', 2, 9],
      ['car', 16, 12], ['bushBox', 0, 0]
    ].filter(d => d[0] !== 'bushBox')
  });

  /* ==================== STREET ==================== */
  build('street', 46, 16, '.', g => {
    rect(g, 0, 7, 46, 2, 's');
    rect(g, 0, 9, 46, 3, '=');
    rect(g, 0, 12, 46, 2, 's');
    rect(g, 26, 0, 2, 7, ':');
    dots(g, [
      [8, 1], [8, 2], [16, 2], [23, 1], [24, 1], [25, 3], [38, 1], [39, 2],
      [4, 14], [5, 15], [14, 14], [22, 15], [23, 14], [33, 15], [42, 14], [43, 15]
    ]);
    rect(g, 12, 14, 4, 1, 'f');
    rect(g, 35, 14, 3, 1, 'f');
    rect(g, 7, 14, 2, 2, ':');
    rect(g, 0, 0, 46, 1, '.');
  }, {
    tint: 'day',
    decor: [
      ['house', 1, 5], ['store', 9, 5], ['house', 17, 5], ['school', 28, 5], ['house', 37, 5],
      ['lamp', 5, 7], ['lamp', 20, 7], ['lamp', 33, 7], ['lamp', 44, 7],
      ['sign', 25, 7], ['mailbox', 14, 7], ['bench', 40, 7]
    ]
  });

  /* ==================== PARK ==================== */
  build('park', 40, 24, '.', g => {
    rect(g, 0, 0, 40, 1, 'T');
    rect(g, 0, 23, 40, 1, 'T');
    rect(g, 0, 0, 1, 24, 'T');
    rect(g, 39, 0, 1, 24, 'T');
    rect(g, 1, 11, 38, 2, ':');
    rect(g, 19, 1, 2, 22, ':');
    rect(g, 27, 3, 11, 7, 'A');
    dots(g, [
      [3, 2], [4, 2], [10, 2], [14, 3], [23, 3], [31, 1], [31, 2], [36, 12],
      [30, 18], [33, 19], [8, 16], [9, 16], [12, 20], [26, 15], [34, 21],
      [5, 9], [2, 14], [2, 15], [21, 17], [24, 21], [37, 16], [10, 6]
    ]);
    rect(g, 3, 9, 6, 1, 'f');
    rect(g, 6, 20, 7, 1, 'f');
    rect(g, 27, 15, 4, 1, 'f');
    rect(g, 35, 6, 3, 1, 'b');
    rect(g, 2, 6, 1, 2, 'b');
    rect(g, 37, 18, 1, 2, 'b');
  }, {
    tint: 'day',
    decor: [
      ['swing', 4, 4], ['slide', 8, 4],
      ['picnic', 13, 7], ['picnic', 23, 7],
      ['bench', 15, 14], ['bench', 31, 12],
      ['hoop', 34, 4],
      ['kiosk', 8, 13],
      ['sign', 20, 9],
      ['lamp', 17, 11], ['lamp', 26, 11]
    ]
  });

  /* ==================== BASKETBALL COURT ==================== */
  build('court', 26, 18, '.', g => {
    rect(g, 1, 2, 24, 1, 'F');
    rect(g, 1, 15, 24, 1, 'F');
    rect(g, 1, 2, 1, 14, 'F');
    rect(g, 24, 2, 1, 14, 'F');
    rect(g, 2, 3, 22, 12, 'A');
    set(g, 12, 15, '.'); set(g, 13, 15, '.'); set(g, 12, 16, ':'); set(g, 13, 16, ':');
    rect(g, 2, 17, 22, 1, '.');
    dots(g, [[0, 1], [25, 1], [0, 17], [25, 17], [3, 1], [22, 1], [1, 17], [24, 17]]);
  }, {
    tint: 'day',
    decor: [
      ['hoop', 21, 5], ['bench', 3, 4], ['bench', 3, 12], ['lamp', 1, 14]
    ],
    overlay: (g) => {
      const L = 'rgba(240,236,222,0.72)';
      g.fillStyle = L;
      // outer boundary
      g.fillRect(2 * TS + 8, 3 * TS + 8, 22 * TS - 16, 2);
      g.fillRect(2 * TS + 8, 14 * TS + 6, 22 * TS - 16, 2);
      g.fillRect(2 * TS + 6, 3 * TS + 8, 2, 11 * TS - 2);
      g.fillRect(23 * TS + 8, 3 * TS + 8, 2, 11 * TS - 2);
      // half court line
      g.fillRect(13 * TS, 3 * TS + 8, 2, 11 * TS - 2);
      g.beginPath();
      g.strokeStyle = L; g.lineWidth = 2;
      g.arc(13 * TS + 1, 8.5 * TS, 26, 0, Math.PI * 2); g.stroke();
      // three point arc
      g.beginPath();
      g.arc(17 * TS + 8, 8.5 * TS, 9 * TS, Math.PI * 0.62, Math.PI * 1.38);
      g.stroke();
      // key
      g.fillRect(17 * TS, 6 * TS + 4, 5 * TS, 2);
      g.fillRect(17 * TS, 11 * TS - 2, 5 * TS, 2);
      g.fillRect(17 * TS, 6 * TS + 4, 2, 5 * TS - 18);
    }
  });

  /* ==================== LAKE ==================== */
  build('lake', 34, 20, '.', g => {
    rect(g, 1, 9, 32, 11, '~');
    rect(g, 1, 8, 32, 1, 'n');
    rect(g, 0, 9, 1, 11, 'n');
    rect(g, 33, 9, 1, 11, 'n');
    rect(g, 15, 8, 4, 6, 'd');
    rect(g, 1, 7, 32, 1, ':');
    dots(g, [[1, 1], [2, 1], [1, 2], [5, 2], [9, 1], [20, 1], [24, 2], [31, 1], [32, 2],
      [3, 6], [8, 3], [26, 5], [30, 6], [12, 1], [17, 2]]);
    rect(g, 21, 5, 5, 1, 'f');
    rect(g, 4, 5, 4, 1, 'f');
  }, {
    tint: 'day',
    decor: [
      ['reeds', 11, 8], ['reeds', 21, 8], ['reeds', 27, 8],
      ['bench', 9, 6], ['lamp', 13, 7], ['dockPost', 15, 8], ['dockPost', 18, 8],
      ['sign', 29, 7]
    ].filter(d => d[0] !== 'dockPost'),
    overlay: (g) => {
      g.fillStyle = 'rgba(226,240,244,0.35)';
      g.fillRect(1 * TS, 8 * TS + 12, 32 * TS, 2);
      g.fillStyle = 'rgba(255,255,255,0.16)';
      for (let i = 0; i < 40; i++) {
        const x = 2 * TS + ((i * 97) % (30 * TS));
        const y = 10 * TS + ((i * 53) % (9 * TS));
        g.fillRect(x, y, 6, 1);
      }
    }
  });

  /* ==================== WOODS ==================== */
  build('woods', 30, 20, '.', g => {
    rect(g, 0, 0, 30, 2, 'T');
    rect(g, 0, 18, 30, 2, 'T');
    rect(g, 0, 0, 2, 20, 'T');
    rect(g, 28, 0, 2, 20, 'T');
    rect(g, 14, 5, 2, 13, ':');
    rect(g, 11, 4, 8, 6, '.');
    dots(g, [
      [4, 3], [6, 4], [3, 6], [5, 8], [7, 7], [3, 11], [6, 12], [4, 15], [8, 16],
      [24, 3], [25, 5], [22, 6], [26, 8], [23, 10], [25, 12], [22, 14], [26, 15],
      [10, 11], [12, 12], [17, 10], [19, 12], [9, 13], [20, 15], [11, 17], [17, 16]
    ]);
    rect(g, 11, 3, 3, 1, 'f');
    rect(g, 17, 4, 2, 1, 'f');
  }, {
    tint: 'day',
    decor: [
      ['treehouse', 12, 4], ['reeds', 9, 15], ['sign', 13, 16]
    ]
  });

  window.MAPS = MAPS;
})();
