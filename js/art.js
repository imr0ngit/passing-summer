/* ============================================================
   PASSING SUMMER — art.js
   All pixel art is drawn procedurally into offscreen canvases.
   ============================================================ */
(function () {
  const TS = 16;

  /* ---------- tiny helpers ---------- */
  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return { c, g };
  }
  function fill(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let R = (n >> 16) & 255, Gc = (n >> 8) & 255, B = n & 255;
    if (amt > 0) { R += (255 - R) * amt; Gc += (255 - Gc) * amt; B += (255 - B) * amt; }
    else { R *= 1 + amt; Gc *= 1 + amt; B *= 1 + amt; }
    const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + h(R) + h(Gc) + h(B);
  }
  function rng(tx, ty) {
    let s = (tx * 374761393 + ty * 668265263) ^ 0x5bf03635;
    return function () {
      s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0;
      return (s >>> 0) / 4294967296;
    };
  }
  function rrect(g, x, y, w, h, r, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.fill();
  }
  function circle(g, cx, cy, r, col) {
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }

  /* ============================================================
     TILES
     ============================================================ */
  const PAINT = {
    '.': (g, x, y, rd) => {           // summer grass
      fill(g, x, y, 16, 16, '#75a05e');
      for (let i = 0; i < 16; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .55 ? '#82ae69' : '#6a9453');
      if (rd() < .55) {
        const px = x + (rd() * 12 | 0) + 2, py = y + (rd() * 11 | 0) + 3;
        fill(g, px, py, 1, 2, '#5d8749'); fill(g, px + 1, py + 1, 1, 2, '#5d8749');
      }
      if (rd() < .07) {
        const px = x + (rd() * 11 | 0) + 2, py = y + (rd() * 11 | 0) + 2;
        fill(g, px, py, 2, 2, '#efe27a'); fill(g, px, py + 1, 1, 1, '#f7efae');
      }
    },
    ',': (g, x, y, rd) => {           // tall grass
      fill(g, x, y, 16, 16, '#5d8749');
      for (let i = 0; i < 10; i++) {
        const px = x + (rd() * 14 | 0) + 1, py = y + (rd() * 10 | 0) + 4;
        fill(g, px, py, 1, 3, rd() < .5 ? '#6d9a55' : '#4e7440');
        fill(g, px + 1, py + 1, 1, 2, '#4e7440');
      }
    },
    ':': (g, x, y, rd) => {           // gravel path
      fill(g, x, y, 16, 16, '#c2ad84');
      for (let i = 0; i < 22; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1 + (rd() < .2 ? 1 : 0), 1, rd() < .5 ? '#d3c19a' : '#a99168');
    },
    's': (g, x, y, rd, tx, ty) => {   // sidewalk
      fill(g, x, y, 16, 16, '#b9b9ad');
      for (let i = 0; i < 12; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .5 ? '#c6c6ba' : '#a9a99d');
      if (tx % 2 === 0) fill(g, x, y, 1, 16, '#a3a397');
      if (ty % 2 === 0) fill(g, x, y, 16, 1, '#a3a397');
      fill(g, x, y + 15, 16, 1, '#a9a99d');
    },
    '=': (g, x, y, rd, tx) => {       // road
      fill(g, x, y, 16, 16, '#5c5f66');
      for (let i = 0; i < 18; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .5 ? '#666a71' : '#53565c');
      if (tx % 4 < 2) fill(g, x, y + 7, 16, 2, '#c9c3a5');
    },
    '~': (g, x, y, rd) => {           // water
      fill(g, x, y, 16, 16, '#4d84a6');
      for (let i = 0; i < 6; i++) {
        const px = x + (rd() * 12 | 0) + 1, py = y + (rd() * 15 | 0) + 1;
        fill(g, px, py, 2 + (rd() * 3 | 0), 1, '#5f97b8');
        fill(g, px, py + 3, 3, 1, '#43779a');
      }
    },
    'n': (g, x, y, rd) => {           // sand / shore
      fill(g, x, y, 16, 16, '#d9c9a1');
      for (let i = 0; i < 20; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .5 ? '#e6d7b0' : '#c7b58d');
    },
    'd': (g, x, y, rd) => {           // dock planks
      fill(g, x, y, 16, 16, '#a67f55');
      for (let i = 0; i < 4; i++) {
        const py = y + i * 4;
        fill(g, x, py, 16, 1, '#8a6844');
        for (let k = 0; k < 3; k++) fill(g, x + (rd() * 15 | 0), py + 1 + (rd() * 2 | 0), 2, 1, '#b58c5f');
      }
      fill(g, x, y, 1, 16, '#755838');
      fill(g, x + 15, y, 1, 16, '#755838');
    },
    'W': (g, x, y, rd) => {           // interior wood floor
      fill(g, x, y, 16, 16, '#b98e60');
      for (let i = 0; i < 4; i++) {
        const py = y + i * 4;
        fill(g, x, py, 16, 1, '#a67c51');
        for (let k = 0; k < 2; k++) fill(g, x + (rd() * 13 | 0), py + 2, 3, 1, '#c69a6b');
      }
      if (rd() < .5) fill(g, x + (rd() * 14 | 0), y + 5, 1, 6, '#a67c51');
    },
    'c': (g, x, y, rd) => {           // bedroom carpet
      fill(g, x, y, 16, 16, '#93a2b2');
      for (let i = 0; i < 30; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .5 ? '#9dabb9' : '#8a99a9');
    },
    'u': (g, x, y, rd) => {           // rug
      fill(g, x, y, 16, 16, '#b0705f');
      for (let i = 0; i < 18; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .5 ? '#bd7d6a' : '#9d6253');
      fill(g, x, y, 16, 1, '#c98f77');
    },
    '#': (g, x, y, rd, tx) => {       // interior wall
      fill(g, x, y, 16, 16, '#cfc3ad');
      for (let i = 0; i < 7; i++) fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 2, '#d8ccb6');
      fill(g, x, y + 12, 16, 4, '#b7a98f');
      fill(g, x, y + 12, 16, 1, '#9e9077');
      fill(g, x, y, 1, 16, '#bcae96');
    },
    'X': (g, x, y, rd) => {           // soft bedroom wallpaper
      fill(g, x, y, 16, 16, '#c9c9bb');
      for (let i = 0; i < 6; i++) {
        const px = x + (rd() * 14 | 0) + 1, py = y + (rd() * 14 | 0) + 1;
        fill(g, px, py, 1, 1, '#d4d4c6'); fill(g, px + 2, py + 2, 1, 1, '#d4d4c6');
      }
      fill(g, x, y + 13, 16, 3, '#b3b3a4');
      fill(g, x, y + 13, 16, 1, '#9c9c8f');
    },
    'o': (g, x, y, rd) => {           // porch boards
      fill(g, x, y, 16, 16, '#a98459');
      for (let i = 0; i < 4; i++) {
        fill(g, x, y + i * 4, 16, 1, '#8f6d47');
        fill(g, x + (rd() * 12 | 0), y + i * 4 + 2, 3, 1, '#b99167');
      }
    },
    'T': (g, x, y, rd) => {           // tree
      fill(g, x, y, 16, 16, '#75a05e');
      fill(g, x, y, 16, 16, '#6f9c5b');
      circle(g, x + 8, y + 8, 8, '#3f6b3a');
      circle(g, x + 8, y + 7, 7, '#4d7d43');
      circle(g, x + 6, y + 5, 4, '#5e914d');
      for (let i = 0; i < 12; i++) {
        const px = x + 2 + (rd() * 12 | 0), py = y + 2 + (rd() * 12 | 0);
        fill(g, px, py, 1, 1, rd() < .5 ? '#6ea45a' : '#396030');
      }
      fill(g, x + 7, y + 13, 2, 3, '#4a382a');
    },
    'b': (g, x, y, rd) => {           // bush
      fill(g, x, y, 16, 16, '#75a05e');
      circle(g, x + 5, y + 9, 5, '#3f6b3a');
      circle(g, x + 11, y + 9, 5, '#3f6b3a');
      circle(g, x + 8, y + 7, 6, '#4f8045');
      circle(g, x + 6, y + 6, 3, '#5f9450');
      for (let i = 0; i < 6; i++) fill(g, x + 3 + (rd() * 10 | 0), y + 5 + (rd() * 8 | 0), 1, 1, '#6fa85c');
      if (rd() < .3) fill(g, x + 10, y + 7, 1, 1, '#d9584e');
    },
    'f': (g, x, y, rd) => {           // flowers
      PAINT['.'](g, x, y, rd);
      const cols = ['#e8d968', '#e88fa8', '#f2f0e4', '#c99be0'];
      for (let i = 0; i < 3; i++) {
        const px = x + 2 + (rd() * 11 | 0), py = y + 2 + (rd() * 11 | 0);
        fill(g, px, py, 2, 2, cols[(rd() * cols.length) | 0]);
        fill(g, px, py + 2, 1, 2, '#5d8749');
      }
    },
    'F': (g, x, y, rd) => {           // picket fence
      PAINT['.'](g, x, y, rd);
      fill(g, x, y + 5, 16, 2, '#ddd6c4');
      fill(g, x, y + 10, 16, 2, '#ddd6c4');
      for (let i = 0; i < 2; i++) {
        const px = x + 3 + i * 8;
        fill(g, px, y + 2, 3, 12, '#efe9da');
        fill(g, px, y + 2, 1, 12, '#cfc7b4');
      }
    },
    'h': (g, x, y, rd) => {           // hedge
      fill(g, x, y, 16, 16, '#3f6b3a');
      for (let i = 0; i < 14; i++)
        fill(g, x + (rd() * 14 | 0), y + (rd() * 12 | 0), 2, 2, rd() < .5 ? '#4b7a41' : '#335a30');
    },
    'A': (g, x, y, rd) => {           // court asphalt
      fill(g, x, y, 16, 16, '#5f7d78');
      for (let i = 0; i < 20; i++)
        fill(g, x + (rd() * 16 | 0), y + (rd() * 16 | 0), 1, 1, rd() < .5 ? '#698781' : '#55736e');
      if (rd() < .12) fill(g, x + (rd() * 10 | 0), y + (rd() * 10 | 0), 4, 1, '#4e6a66');
    },
    'S': (g, x, y, rd) => {           // stairs
      fill(g, x, y, 16, 16, '#a87f52');
      for (let i = 0; i < 4; i++) {
        fill(g, x, y + i * 4, 16, 3, i % 2 ? '#b98e60' : '#a87f52');
        fill(g, x, y + i * 4 + 3, 16, 1, '#7d5c39');
      }
    },
    'r': (g, x, y, rd) => {           // rock
      PAINT['.'](g, x, y, rd);
      circle(g, x + 8, y + 10, 6, '#8a8f93');
      circle(g, x + 7, y + 9, 4.5, '#9ba0a3');
      fill(g, x + 5, y + 7, 4, 2, '#b0b5b7');
    },
    'x': (g, x, y) => { fill(g, x, y, 16, 16, '#2c3a2c'); }
  };

  const SOLID = new Set(['#', 'X', 'T', 'b', 'F', 'h', 'S', 'r', 'x', '~']);

  /* ============================================================
     PROPS  (bottom-left anchored)
     ============================================================ */
  const PROPS = {
    bed: { w: 46, h: 40, solid: [0, 12, 46, 28], draw(g) {
      fill(g, 1, 12, 44, 27, '#8a6440');
      fill(g, 3, 14, 40, 24, '#a87c52');
      fill(g, 4, 2, 38, 22, '#e9e4d6');
      fill(g, 4, 16, 38, 9, '#7d94b5');
      fill(g, 4, 16, 38, 2, '#96adcb');
      fill(g, 4, 22, 38, 3, '#69809f');
      fill(g, 6, 5, 14, 9, '#fbf8ee');
      fill(g, 6, 12, 14, 2, '#ded8c6');
      fill(g, 34, 5, 6, 9, '#fbf8ee');
      fill(g, 1, 36, 4, 4, '#6d4d30'); fill(g, 41, 36, 4, 4, '#6d4d30');
      fill(g, 1, 12, 44, 2, '#6d4d30');
    }},
    desk: { w: 34, h: 24, solid: [0, 8, 34, 16], draw(g) {
      fill(g, 1, 8, 32, 6, '#b08256');
      fill(g, 1, 8, 32, 2, '#c99a68');
      fill(g, 2, 14, 4, 9, '#8a6240'); fill(g, 28, 14, 4, 9, '#8a6240');
      fill(g, 18, 14, 12, 7, '#9a6f47');
      fill(g, 20, 16, 4, 2, '#cfc3ad'); fill(g, 26, 16, 4, 2, '#cfc3ad');
      fill(g, 6, 3, 7, 5, '#3a4a55'); fill(g, 7, 4, 5, 4, '#f0d98b');
      fill(g, 8, 8, 3, 1, '#6d4d30');
    }},
    dresser: { w: 26, h: 24, solid: [0, 4, 26, 20], draw(g) {
      fill(g, 1, 4, 24, 19, '#a87c52');
      fill(g, 2, 5, 22, 17, '#b98e60');
      for (let i = 0; i < 3; i++) {
        fill(g, 4, 7 + i * 5, 18, 4, '#a87c52');
        fill(g, 11, 8 + i * 5, 4, 2, '#e2d3ae');
      }
      fill(g, 1, 4, 24, 1, '#c99a68');
    }},
    chair: { w: 16, h: 18, solid: [3, 6, 10, 10], draw(g) {
      fill(g, 4, 1, 8, 10, '#9a6f47');
      fill(g, 5, 2, 6, 8, '#b08256');
      fill(g, 2, 10, 12, 4, '#b98e60');
      fill(g, 3, 14, 2, 4, '#8a6240'); fill(g, 11, 14, 2, 4, '#8a6240');
    }},
    bookshelf: { w: 28, h: 38, solid: [0, 4, 28, 34], draw(g) {
      fill(g, 1, 1, 26, 37, '#8a6440');
      fill(g, 2, 2, 24, 34, '#a87c52');
      const cols = ['#c46b5e', '#5e86b0', '#d3b25e', '#6f9a72', '#9a6fb0', '#c98a54'];
      for (let r = 0; r < 3; r++) {
        fill(g, 3, 4 + r * 11, 22, 9, '#7d5c39');
        let px = 4;
        let i = r * 3;
        while (px < 24) {
          const w = 2 + ((i * 7) % 3);
          fill(g, px, 5 + r * 11, w, 8, cols[i % cols.length]);
          fill(g, px, 6 + r * 11, w, 1, '#f0e6d0');
          px += w + 1; i++;
        }
      }
    }},
    wallPhoto: { w: 28, h: 24, draw(g) {
      fill(g, 0, 0, 28, 24, '#6d4d30');
      fill(g, 2, 2, 24, 20, '#e8dfc9');
      fill(g, 4, 5, 20, 14, '#a9c6d6');
      fill(g, 4, 15, 20, 4, '#8fae7d');
      const ppl = [['#5d7f9c', '#3a2b28'], ['#d9773f', '#8a5a30'], ['#e0c05a', '#2c2320'], ['#5f8a5a', '#1f1c1a']];
      ppl.forEach((p, i) => {
        const px = 5 + i * 5;
        fill(g, px, 11, 3, 4, p[0]);
        fill(g, px, 8, 3, 3, '#e0aa83');
        fill(g, px, 7, 3, 2, p[1]);
      });
      fill(g, 2, 2, 24, 1, '#c9bfa8');
    }},
    calendar: { w: 22, h: 26, draw(g) {
      fill(g, 0, 0, 22, 26, '#e6dcc6');
      fill(g, 0, 0, 22, 6, '#c46b5e');
      fill(g, 6, 1, 2, 3, '#f4efe3'); fill(g, 14, 1, 2, 3, '#f4efe3');
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 5; c++)
          fill(g, 3 + c * 3.4, 8 + r * 4, 2, 2, '#a89e8a');
      fill(g, 3 + 3 * 3.4, 8 + 3 * 4, 2, 2, '#c0392b');
      fill(g, 3, 25, 16, 1, '#b6ab94');
    }},
    backpack: { w: 18, h: 20, solid: [2, 8, 14, 10], draw(g) {
      fill(g, 3, 5, 12, 14, '#4d6b8a');
      fill(g, 4, 6, 10, 12, '#5d7f9c');
      fill(g, 6, 11, 6, 5, '#42607d');
      fill(g, 7, 12, 4, 1, '#d3b25e');
      fill(g, 5, 3, 3, 4, '#42607d'); fill(g, 10, 3, 3, 4, '#42607d');
    }},
    basketball: { w: 14, h: 14, solid: [0, 6, 14, 8], draw(g) {
      circle(g, 7, 7, 6.5, '#c9682f');
      circle(g, 7, 7, 6, '#d97b3a');
      fill(g, 1, 6, 12, 1, '#8f4520');
      fill(g, 6, 1, 1, 12, '#8f4520');
      fill(g, 3, 3, 2, 1, '#efa066'); fill(g, 3, 4, 1, 2, '#efa066');
    }},
    windowIn: { w: 36, h: 32, draw(g) {
      fill(g, 0, 0, 36, 32, '#8a6440');
      fill(g, 2, 2, 32, 28, '#cfe4ef');
      fill(g, 2, 16, 32, 14, '#9fd0a8');
      fill(g, 4, 20, 8, 3, '#7fb98b'); fill(g, 22, 18, 10, 3, '#7fb98b');
      fill(g, 2, 2, 32, 6, '#e8f4fa');
      fill(g, 17, 2, 2, 28, '#8a6440');
      fill(g, 2, 15, 32, 2, '#8a6440');
      fill(g, 0, 0, 4, 32, '#c9d3d8'); fill(g, 32, 0, 4, 32, '#c9d3d8');
      fill(g, 0, 0, 36, 2, '#b2bcc2'); fill(g, 0, 30, 36, 2, '#b2bcc2');
    }},
    doorIn: { w: 20, h: 30, solid: [0, 0, 20, 30], draw(g) {
      fill(g, 0, 0, 20, 30, '#7d5c39');
      fill(g, 2, 2, 16, 28, '#a87c52');
      fill(g, 5, 5, 10, 10, '#966b45');
      fill(g, 5, 18, 10, 9, '#966b45');
      fill(g, 14, 16, 2, 2, '#e2d3ae');
    }},
    sofa: { w: 54, h: 26, solid: [0, 8, 54, 18], draw(g) {
      fill(g, 0, 6, 54, 20, '#5b6f85');
      fill(g, 2, 8, 50, 16, '#6d8298');
      fill(g, 4, 10, 20, 12, '#7b90a6'); fill(g, 26, 10, 20, 12, '#7b90a6');
      fill(g, 0, 4, 54, 7, '#4f6276');
      fill(g, 0, 20, 6, 6, '#4f6276'); fill(g, 48, 20, 6, 6, '#4f6276');
      fill(g, 4, 9, 18, 2, '#8ba0b4');
    }},
    tv: { w: 34, h: 26, solid: [0, 6, 34, 20], draw(g) {
      fill(g, 2, 2, 30, 18, '#2b3038');
      fill(g, 4, 4, 26, 14, '#4a6f7d');
      fill(g, 6, 6, 10, 3, '#7fa8b5');
      fill(g, 8, 20, 18, 3, '#20242b');
      fill(g, 4, 23, 26, 2, '#161a1f');
    }},
    table: { w: 46, h: 30, solid: [0, 4, 46, 22], draw(g) {
      fill(g, 1, 4, 44, 20, '#a87c52');
      fill(g, 2, 5, 42, 18, '#c99a68');
      fill(g, 4, 7, 38, 14, '#d9b184');
      fill(g, 8, 10, 7, 5, '#f2ecdd'); fill(g, 28, 12, 7, 5, '#f2ecdd');
      fill(g, 20, 9, 6, 4, '#e8dfc9');
      fill(g, 1, 24, 4, 5, '#8a6240'); fill(g, 41, 24, 4, 5, '#8a6240');
    }},
    plant: { w: 20, h: 28, solid: [3, 18, 14, 10], draw(g) {
      fill(g, 5, 17, 10, 10, '#a8705a');
      fill(g, 4, 16, 12, 3, '#c0856c');
      fill(g, 4, 13, 2, 4, '#4f8045');
      for (let i = 0; i < 5; i++) {
        const px = 3 + i * 3, py = 4 + (i % 3) * 3;
        fill(g, px, py, 3, 9, i % 2 ? '#5f9450' : '#4f8045');
        fill(g, px + 1, py - 2, 2, 3, '#6fa85c');
      }
    }},
    box: { w: 18, h: 16, solid: [1, 4, 16, 12], draw(g) {
      fill(g, 1, 4, 16, 12, '#b98b5a');
      fill(g, 2, 5, 14, 10, '#c99a68');
      fill(g, 8, 4, 2, 12, '#d9c9a1');
      fill(g, 1, 4, 16, 1, '#a87c52');
    }},
    boxTall: { w: 20, h: 24, solid: [1, 4, 18, 20], draw(g) {
      fill(g, 1, 4, 18, 20, '#b08256');
      fill(g, 2, 5, 16, 18, '#c99a68');
      fill(g, 2, 12, 16, 2, '#dcc8a4');
      fill(g, 9, 5, 3, 18, '#e0d0ad');
    }},
    bench: { w: 42, h: 22, solid: [0, 6, 42, 16], draw(g) {
      fill(g, 1, 6, 40, 3, '#a87c52');
      fill(g, 1, 11, 40, 3, '#a87c52');
      fill(g, 1, 4, 40, 2, '#b98e60');
      fill(g, 4, 14, 3, 7, '#5b5f66'); fill(g, 35, 14, 3, 7, '#5b5f66');
      fill(g, 1, 14, 40, 2, '#8a6240');
    }},
    picnic: { w: 48, h: 32, solid: [0, 6, 48, 24], draw(g) {
      fill(g, 2, 4, 44, 14, '#b98e60');
      fill(g, 3, 5, 42, 12, '#c99a68');
      for (let i = 0; i < 4; i++) fill(g, 3, 8 + i * 3, 42, 1, '#b98e60');
      fill(g, 0, 20, 14, 5, '#a87c52'); fill(g, 34, 20, 14, 5, '#a87c52');
      fill(g, 4, 18, 3, 13, '#8a6240'); fill(g, 41, 18, 3, 13, '#8a6240');
    }},
    hoop: { w: 40, h: 52, solid: [2, 40, 10, 12], draw(g) {
      fill(g, 4, 10, 5, 42, '#6d6f76');
      fill(g, 4, 10, 2, 42, '#8a8c93');
      fill(g, 9, 8, 30, 20, '#e6e2d6');
      fill(g, 11, 10, 26, 16, '#dcd7c8');
      fill(g, 15, 14, 18, 10, '#8a6a4a');
      fill(g, 22, 18, 4, 4, '#c0392b');
      fill(g, 9, 8, 30, 2, '#b6b2a6');
      fill(g, 13, 27, 22, 2, '#c9682f');
      fill(g, 13, 28, 22, 1, '#e8e2d0');
      fill(g, 2, 30, 8, 2, '#b6b2a6');
    }},
    swing: { w: 54, h: 48, solid: [0, 4, 54, 10], draw(g) {
      fill(g, 2, 2, 3, 46, '#8a8c93'); fill(g, 49, 2, 3, 46, '#8a8c93');
      fill(g, 1, 2, 52, 3, '#6d6f76');
      for (const cx of [16, 36]) {
        fill(g, cx, 5, 1, 20, '#b0b3b8'); fill(g, cx + 9, 5, 1, 20, '#b0b3b8');
        fill(g, cx - 1, 25, 12, 3, '#8a5a30');
        fill(g, cx - 1, 25, 12, 1, '#a87c52');
      }
      fill(g, 0, 44, 54, 4, '#c2b183');
    }},
    slide: { w: 40, h: 44, solid: [0, 34, 40, 10], draw(g) {
      fill(g, 4, 6, 8, 32, '#8a8c93');
      for (let i = 0; i < 5; i++) fill(g, 3, 10 + i * 6, 10, 2, '#6d6f76');
      fill(g, 12, 4, 16, 4, '#c46b5e');
      fill(g, 22, 10, 4, 22, '#d9a05e');
      fill(g, 26, 14, 10, 6, '#e8b878');
      fill(g, 30, 18, 8, 5, '#e8b878');
      fill(g, 24, 26, 14, 6, '#d9a05e');
      fill(g, 32, 32, 8, 10, '#c98a54');
      fill(g, 24, 30, 4, 12, '#8a8c93');
    }},
    kiosk: { w: 44, h: 38, solid: [0, 16, 44, 22], draw(g) {
      fill(g, 1, 12, 42, 25, '#8fae7d');
      fill(g, 2, 13, 40, 23, '#a3c08f');
      fill(g, 0, 8, 44, 6, '#d36b5e');
      for (let i = 0; i < 6; i++) fill(g, i * 7.4, 8, 4, 6, '#f0e3cd');
      fill(g, 6, 18, 32, 10, '#5c4a3a');
      fill(g, 8, 20, 28, 6, '#7d6a52');
      fill(g, 10, 21, 8, 4, '#e8d9a0'); fill(g, 22, 21, 10, 4, '#d9a0a8');
      fill(g, 4, 28, 36, 9, '#8a9a7a');
    }},
    store: { w: 116, h: 84, solid: [0, 34, 116, 50], draw(g) {
      fill(g, 4, 20, 108, 62, '#cfd6d2');
      fill(g, 6, 22, 104, 58, '#dde4df');
      fill(g, 0, 6, 116, 20, '#b05a4e');
      fill(g, 2, 4, 112, 6, '#c46b5e');
      fill(g, 4, 24, 108, 4, '#a8b3ae');
      fill(g, 10, 34, 34, 26, '#a9c6d6');
      fill(g, 12, 36, 30, 22, '#bcd8e4');
      fill(g, 20, 34, 3, 26, '#cfd6d2');
      fill(g, 12, 46, 30, 3, '#cfd6d2');
      fill(g, 56, 40, 30, 40, '#7d94a5');
      fill(g, 58, 42, 26, 36, '#9fb6c6');
      fill(g, 62, 46, 18, 18, '#bcd0dc');
      fill(g, 70, 40, 2, 40, '#c9d6de');
      fill(g, 94, 30, 14, 22, '#e6dcc6');
      fill(g, 96, 36, 10, 2, '#8a7f6c'); fill(g, 96, 41, 10, 2, '#8a7f6c');
      fill(g, 0, 80, 116, 4, '#9aa6a1');
      fill(g, 44, 6, 26, 10, '#f0e3cd');
      fill(g, 48, 9, 18, 2, '#8a6440'); fill(g, 48, 12, 12, 2, '#8a6440');
    }},
    house: { w: 116, h: 88, solid: [0, 40, 116, 48], draw(g) {
      fill(g, 6, 26, 104, 60, '#c9d3d8');
      fill(g, 8, 28, 100, 56, '#d6dfe3');
      for (let i = 0; i < 10; i++) fill(g, 8, 30 + i * 12, 100, 1, '#c2ccd1');
      fill(g, 0, 4, 116, 26, '#6b7c88');
      fill(g, 2, 2, 112, 8, '#7d8e9a');
      fill(g, 4, 26, 108, 3, '#5d6d78');
      fill(g, 10, 22, 20, 14, '#8a9aa4');
      fill(g, 14, 36, 26, 24, '#a9c6d6');
      fill(g, 16, 38, 22, 20, '#bcd8e4');
      fill(g, 26, 36, 2, 24, '#d6dfe3');
      fill(g, 14, 46, 26, 2, '#d6dfe3');
      fill(g, 76, 36, 26, 24, '#a9c6d6');
      fill(g, 78, 38, 22, 20, '#bcd8e4');
      fill(g, 88, 36, 2, 24, '#d6dfe3');
      fill(g, 78, 46, 22, 2, '#d6dfe3');
      fill(g, 50, 50, 22, 36, '#7d5c39');
      fill(g, 52, 52, 18, 32, '#a87c52');
      fill(g, 64, 66, 2, 2, '#e2d3ae');
      fill(g, 0, 82, 116, 6, '#8fae7d');
      fill(g, 46, 44, 30, 6, '#5d6d78');
      fill(g, 40, 6, 36, 3, '#9aa6ae');
    }},
    school: { w: 128, h: 88, solid: [0, 40, 128, 48], draw(g) {
      fill(g, 4, 24, 120, 60, '#b0705a');
      fill(g, 6, 26, 116, 56, '#bd7d66');
      for (let r = 0; r < 7; r++) fill(g, 6, 28 + r * 8, 116, 1, '#a96852');
      fill(g, 0, 6, 128, 22, '#8a8f93');
      fill(g, 2, 4, 124, 6, '#9ba0a3');
      fill(g, 4, 24, 120, 4, '#7d8286');
      for (let i = 0; i < 4; i++) {
        const x = 12 + i * 28;
        fill(g, x, 34, 20, 22, '#a9c6d6');
        fill(g, x + 1, 35, 18, 20, '#c3dde9');
        fill(g, x + 9, 34, 2, 22, '#bd7d66');
        fill(g, x + 1, 44, 18, 2, '#bd7d66');
      }
      fill(g, 54, 60, 22, 24, '#5c4a3a');
      fill(g, 56, 62, 18, 22, '#7d6a52');
      fill(g, 56, 66, 18, 2, '#a9c6d6');
      fill(g, 44, 28, 42, 8, '#e6dcc6');
      fill(g, 48, 31, 34, 2, '#8a7f6c');
      fill(g, 0, 82, 128, 6, '#8fae7d');
      fill(g, 62, 10, 4, 14, '#6d6f76');
      fill(g, 66, 10, 12, 6, '#c46b5e');
    }},
    treehouse: { w: 74, h: 66, solid: [0, 30, 74, 36], draw(g) {
      fill(g, 4, 30, 66, 8, '#8a6a44');
      fill(g, 6, 30, 62, 3, '#a8825a');
      fill(g, 8, 14, 58, 18, '#a87c52');
      fill(g, 10, 16, 54, 14, '#b98e60');
      fill(g, 0, 4, 74, 12, '#8a6440');
      fill(g, 2, 0, 70, 6, '#a87c52');
      fill(g, 4, 12, 66, 3, '#7d5c39');
      fill(g, 16, 18, 12, 8, '#5c4a3a');
      fill(g, 18, 20, 8, 3, '#d9c9a1');
      fill(g, 44, 19, 10, 7, '#5c4a3a');
      fill(g, 12, 38, 4, 26, '#8a6440'); fill(g, 58, 38, 4, 26, '#8a6440');
      for (let i = 0; i < 5; i++) fill(g, 6, 58 - i * 5, 14, 2, '#a87c52');
      fill(g, 6, 56, 2, 10, '#7d5c39'); fill(g, 18, 56, 2, 10, '#7d5c39');
      fill(g, 30, 34, 22, 4, '#8a6a44');
    }},
    car: { w: 68, h: 30, solid: [0, 10, 68, 20], draw(g) {
      fill(g, 2, 12, 64, 14, '#8b95a5');
      fill(g, 4, 10, 60, 6, '#9fa9b8');
      fill(g, 14, 4, 38, 9, '#7d8798');
      fill(g, 16, 5, 34, 7, '#a9c6d6');
      fill(g, 8, 20, 52, 4, '#717b8b');
      circle(g, 16, 26, 5, '#2b3038'); circle(g, 16, 26, 2, '#8a8f93');
      circle(g, 52, 26, 5, '#2b3038'); circle(g, 52, 26, 2, '#8a8f93');
      fill(g, 60, 15, 4, 3, '#f0e6c8');
      fill(g, 2, 15, 3, 3, '#c46b5e');
    }},
    lamp: { w: 16, h: 46, solid: [4, 34, 8, 12], draw(g) {
      fill(g, 6, 8, 3, 36, '#5d646c');
      fill(g, 6, 8, 1, 36, '#7d848c');
      fill(g, 2, 2, 11, 7, '#4a5058');
      fill(g, 3, 3, 9, 5, '#f0dfa8');
      fill(g, 4, 42, 7, 3, '#4a5058');
    }},
    mailbox: { w: 16, h: 24, solid: [3, 14, 10, 10], draw(g) {
      fill(g, 7, 10, 2, 14, '#8a8f93');
      fill(g, 2, 6, 12, 8, '#7d94a5');
      fill(g, 3, 7, 10, 6, '#9fb6c6');
      fill(g, 12, 3, 2, 8, '#c46b5e');
    }},
    sign: { w: 40, h: 26, solid: [4, 16, 6, 10], draw(g) {
      fill(g, 18, 12, 4, 14, '#8a6440');
      fill(g, 0, 0, 40, 16, '#d9c9a1');
      fill(g, 2, 2, 36, 12, '#c2ad84');
      fill(g, 6, 5, 28, 2, '#6d5a3a');
      fill(g, 6, 9, 20, 2, '#6d5a3a');
    }},
    reeds: { w: 22, h: 20, draw(g) {
      fill(g, 0, 16, 22, 4, '#c2b183');
      for (let i = 0; i < 5; i++) {
        const px = 2 + i * 4;
        fill(g, px, 2 + (i % 3) * 3, 2, 15, '#5d8749');
        fill(g, px, 1 + (i % 3) * 3, 2, 3, '#7d9a55');
      }
    }},
    fridge: { w: 24, h: 34, solid: [0, 6, 24, 28], draw(g) {
      fill(g, 1, 1, 22, 32, '#d6dde0');
      fill(g, 2, 2, 20, 30, '#eef3f4');
      fill(g, 2, 12, 20, 1, '#b9c2c6');
      fill(g, 18, 5, 2, 5, '#aab3b7'); fill(g, 18, 15, 2, 5, '#aab3b7');
      fill(g, 4, 5, 6, 4, '#c46b5e');
    }},
    counter: { w: 52, h: 22, solid: [0, 4, 52, 18], draw(g) {
      fill(g, 0, 2, 52, 6, '#e6dcc6');
      fill(g, 0, 8, 52, 12, '#b98e60');
      for (let i = 0; i < 4; i++) fill(g, 4 + i * 12, 11, 9, 6, '#a87c52');
      fill(g, 30, 0, 10, 4, '#a9c6d6');
      fill(g, 8, 0, 8, 3, '#c46b5e');
    }},
    stool: { w: 14, h: 18, solid: [2, 8, 10, 10], draw(g) {
      fill(g, 1, 4, 12, 4, '#b98e60');
      fill(g, 5, 8, 2, 10, '#8a6240'); fill(g, 9, 8, 2, 10, '#8a6240');
    }},
    chairsStack: { w: 26, h: 30, solid: [0, 8, 26, 20], draw(g) {
      for (let i = 0; i < 3; i++) {
        fill(g, 2, 6 + i * 8, 22, 3, '#b98e60');
        fill(g, 2, 2 + i * 8, 4, 5, '#a87c52'); fill(g, 20, 2 + i * 8, 4, 5, '#a87c52');
      }
      fill(g, 4, 24, 2, 6, '#8a6240'); fill(g, 20, 24, 2, 6, '#8a6240');
    }}
  };

  /* ============================================================
     CHARACTERS
     ============================================================ */
  const CHARS = {
    noah: { skin: '#e2ac84', skinD: '#c08a66', hair: '#3a2b28', shirt: '#5d7f9c', pants: '#3f4756', shoes: '#e8e4da', style: 'short' },
    ethan: { skin: '#e6b58f', skinD: '#c99672', hair: '#8a5a30', shirt: '#d9773f', pants: '#4a6a8a', shoes: '#f2eee2', style: 'spiky' },
    maya: { skin: '#c98a62', skinD: '#a86f4c', hair: '#2b2320', shirt: '#e0c05a', pants: '#5f6f8a', shoes: '#efe9dd', style: 'long' },
    liam: { skin: '#dcb28c', skinD: '#b8916c', hair: '#211d1b', shirt: '#5f8a5a', pants: '#565b62', shoes: '#e3dfd5', style: 'shaggy' },
    mom: { skin: '#e6b795', skinD: '#c49574', hair: '#8a4a3a', shirt: '#a98ac0', pants: '#5a5f70', shoes: '#e8e2d8', style: 'bun' },
    dad: { skin: '#d8a680', skinD: '#b4855f', hair: '#4a3a30', shirt: '#7d9bb5', pants: '#474c56', shoes: '#ded9cd', style: 'short' },
    kid: { skin: '#e0a87f', skinD: '#bd8760', hair: '#5a4030', shirt: '#c46b5e', pants: '#4a5a70', shoes: '#e8e4da', style: 'short' }
  };

  function drawPerson(g, p, dir, frame) {
    const flip = dir === 'left';
    if (flip) { g.save(); g.translate(16, 0); g.scale(-1, 1); }
    const view = (dir === 'up') ? 'up' : (dir === 'left' || dir === 'right') ? 'side' : 'down';

    const o = '#20222c';
    const skin = p.skin, skinD = p.skinD || shade(p.skin, -.18);
    const hair = p.hair, hairD = shade(p.hair, -.3);
    const shirt = p.shirt, shirtD = shade(p.shirt, -.26), shirtL = shade(p.shirt, .18);
    const pants = p.pants, pantsD = shade(p.pants, -.3);
    const shoes = p.shoes;

    const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    const bob = (frame === 1 || frame === 3) ? 0 : 1;

    /* shadow */
    g.globalAlpha = .22; circle(g, 8, 23, 5, '#000'); g.globalAlpha = 1;

    /* ---- legs ---- */
    const legY = 16 + (1 - bob) * 0;
    if (view === 'side') {
      fill(g, 6, 16, 3, 6, pants);
      fill(g, 9, 16, 3, 6, pantsD);
      fill(g, 6, 16 + step, 4, 2, pantsD);
      fill(g, 6, 22 + Math.max(0, step), 4, 2, shoes);
      fill(g, 9, 22 + Math.max(0, -step), 4, 2, shade(shoes, -.15));
    } else {
      fill(g, 5, 16, 3, 6, pants);
      fill(g, 9, 16, 3, 6, pantsD);
      fill(g, 4, 21, 4, 3, shoes);
      fill(g, 9, 21, 4, 3, shade(shoes, -.12));
      if (step > 0) { fill(g, 5, 16, 3, 5, pants); fill(g, 4, 20, 4, 3, shoes); }
      if (step < 0) { fill(g, 9, 16, 3, 5, pantsD); fill(g, 9, 20, 4, 3, shade(shoes, -.12)); }
    }

    /* ---- torso ---- */
    fill(g, 4, 9, 9, 8, shirt);
    fill(g, 4, 9, 9, 1, shirtL);
    fill(g, 4, 15, 9, 2, shirtD);
    if (view === 'down') {
      fill(g, 7, 9, 2, 5, shirtL);
      fill(g, 6, 9, 1, 1, shirtD); fill(g, 10, 9, 1, 1, shirtD);
    }
    if (view === 'side') {
      fill(g, 5, 9, 7, 8, shirt);
      fill(g, 5, 9, 7, 1, shirtL);
      fill(g, 5, 15, 7, 2, shirtD);
      fill(g, 11, 10, 2, 6, shade(shirt, -.1));
    }
    /* arms */
    const armSwing = view === 'side' ? step : 0;
    if (view === 'down' || view === 'up') {
      fill(g, 3, 10, 2, 5, shirt);
      fill(g, 12, 10, 2, 5, shirtD);
      fill(g, 3, 14, 2, 2, skin);
      fill(g, 12, 14, 2, 2, skinD);
    } else {
      fill(g, 9, 10 + armSwing, 3, 5, shade(shirt, -.08));
      fill(g, 9, 14 + armSwing, 3, 2, skin);
      fill(g, 4, 10 - armSwing, 2, 5, shirt);
      fill(g, 4, 14 - armSwing, 2, 2, skinD);
    }

    /* ---- head ---- */
    const hy = 1;
    fill(g, 4, hy + 2, 8, 8, skin);           // face block
    if (view === 'side') { fill(g, 5, hy + 2, 7, 8, skin); fill(g, 7, hy + 6, 4, 3, skin); }
    if (view === 'up') { fill(g, 4, hy + 2, 8, 8, hair); }

    /* hair */
    if (p.style === 'long') {
      fill(g, 3, hy, 10, 4, hair);
      fill(g, 3, hy + 3, 2, 9, hair);
      fill(g, 11, hy + 3, 2, 9, hair);
      fill(g, 4, hy + 3, 8, 1, hairD);
      if (view === 'up') { fill(g, 4, hy + 3, 8, 8, hair); fill(g, 5, hy + 10, 6, 3, hair); }
      if (view === 'side') { fill(g, 4, hy + 2, 4, 10, hairD); fill(g, 8, hy, 7, 4, hair); }
    } else if (p.style === 'spiky') {
      fill(g, 3, hy + 1, 10, 3, hair);
      fill(g, 3, hy, 2, 3, hair); fill(g, 6, hy - 1, 2, 3, hair);
      fill(g, 9, hy - 1, 2, 3, hair); fill(g, 12, hy, 2, 3, hair);
      fill(g, 4, hy + 3, 8, 1, hairD);
      if (view === 'up') { fill(g, 4, hy + 3, 8, 7, hair); }
      if (view === 'side') { fill(g, 4, hy + 2, 4, 7, hairD); fill(g, 8, hy, 7, 3, hair); }
    } else if (p.style === 'shaggy') {
      fill(g, 3, hy, 10, 5, hair);
      fill(g, 3, hy + 4, 2, 5, hair);
      fill(g, 11, hy + 4, 2, 5, hair);
      fill(g, 4, hy + 5, 3, 1, hair);
      fill(g, 9, hy + 5, 3, 1, hair);
      if (view === 'up') { fill(g, 4, hy + 3, 8, 8, hair); }
      if (view === 'side') { fill(g, 4, hy + 1, 5, 9, hairD); fill(g, 8, hy, 7, 4, hair); }
    } else if (p.style === 'bun') {
      fill(g, 4, hy, 8, 4, hair);
      fill(g, 3, hy + 3, 2, 5, hair);
      fill(g, 11, hy + 3, 2, 5, hair);
      circle(g, 8, hy - 1, 2.5, hair); circle(g, 8, hy - 1, 1.6, hairD);
      if (view === 'up') { fill(g, 4, hy + 3, 8, 6, hair); circle(g, 8, hy + 1, 3, hair); }
      if (view === 'side') { fill(g, 4, hy + 2, 4, 6, hairD); fill(g, 8, hy, 7, 3, hair); circle(g, 5, hy - 1, 2.2, hair); }
    } else { // short
      fill(g, 4, hy, 8, 4, hair);
      fill(g, 3, hy + 2, 2, 4, hair);
      fill(g, 11, hy + 2, 2, 4, hair);
      fill(g, 4, hy + 3, 8, 1, hairD);
      if (view === 'up') { fill(g, 4, hy + 3, 8, 7, hair); }
      if (view === 'side') { fill(g, 4, hy + 2, 4, 5, hairD); fill(g, 8, hy, 7, 3, hair); }
    }

    /* face details */
    if (view === 'down') {
      fill(g, 6, hy + 5, 1, 2, o); fill(g, 10, hy + 5, 1, 2, o);
      fill(g, 7, hy + 8, 3, 1, skinD);
    } else if (view === 'side') {
      fill(g, 9, hy + 5, 1, 2, o);
      fill(g, 10, hy + 8, 2, 1, skinD);
    }

    if (flip) g.restore();
  }

  const spriteCache = new Map();
  function charSprite(key, dir, frame) {
    const pal = CHARS[key] || CHARS.noah;
    const k = key + '|' + dir + '|' + frame;
    let c = spriteCache.get(k);
    if (!c) {
      const { c: cv, g } = mk(18, 26);
      g.save(); g.translate(1, 2);
      drawPerson(g, pal, dir, frame);
      g.restore();
      c = cv; spriteCache.set(k, c);
    }
    return c;
  }

  /* ============================================================
     MAP BAKING
     ============================================================ */
  const PAD = 14; // tiles of edge-extended scenery baked around each map
  function bakeMap(map) {
    const { c, g } = mk((map.w + PAD * 2) * TS, (map.h + PAD * 2) * TS);
    for (let ty = -PAD; ty < map.h + PAD; ty++) {
      for (let tx = -PAD; tx < map.w + PAD; tx++) {
        const sx = Math.max(0, Math.min(map.w - 1, tx));
        const sy = Math.max(0, Math.min(map.h - 1, ty));
        const ch = map.tiles[sy][sx] || '.';
        const rd = rng(sx * 3 + 1, sy * 5 + 2);
        (PAINT[ch] || PAINT['.'])(g, (tx + PAD) * TS, (ty + PAD) * TS, rd, tx, ty);
      }
    }
    if (map.overlay) { g.save(); g.translate(PAD * TS, PAD * TS); map.overlay(g, TS); g.restore(); }
    return c;
  }

  function makeProp(name, tx, ty, opt) {
    const def = PROPS[name];
    if (!def) return null;
    const { c, g } = mk(def.w, def.h);
    def.draw(g, def.w, def.h, opt || {});
    return {
      img: c,
      x: tx * TS,
      y: (ty + 1) * TS - def.h,
      sortY: (ty + 1) * TS,
      w: def.w, h: def.h,
      solid: def.solid ? { x: tx * TS + def.solid[0], y: (ty + 1) * TS - def.h + def.solid[1], w: def.solid[2], h: def.solid[3] } : null
    };
  }

  const TINTS = {
    day:      { sky: null, color: 'rgba(255,214,150,0.0)', top: 'rgba(255,236,200,0.10)' },
    morning:  { color: 'rgba(255,232,190,0.13)', top: 'rgba(255,246,220,0.20)' },
    golden:   { color: 'rgba(255,168,86,0.20)', top: 'rgba(255,196,120,0.22)' },
    dusk:     { color: 'rgba(126,96,158,0.26)', top: 'rgba(255,150,120,0.14)' },
    night:    { color: 'rgba(38,52,96,0.46)', top: 'rgba(24,34,70,0.30)' },
    rain:     { color: 'rgba(96,116,138,0.30)', top: 'rgba(150,170,190,0.16)' },
    morning2: { color: 'rgba(255,228,180,0.16)', top: 'rgba(255,240,210,0.22)' }
  };

  window.ART = {
    TS, PAD, PAINT, SOLID, PROPS, CHARS, PROPS_KEYS: Object.keys(PROPS),
    mk, fill, shade, circle, rrect, bakeMap, makeProp, charSprite, drawPerson, TINTS
  };
})();
