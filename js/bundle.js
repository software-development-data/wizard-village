(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // pixelfx/core/math.js
  var TAU = Math.PI * 2;
  var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  var lerp = (a, b, t) => a + (b - a) * t;
  var fract = (x) => x - Math.floor(x);
  var wrap = (x, m) => (x % m + m) % m;
  var seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
  var smooth = (e0, e1, x) => {
    const t = seg(x, e0, e1);
    return t * t * (3 - 2 * t);
  };
  var ease = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    inQuart: (t) => t * t * t * t,
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inExpo: (t) => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
    outExpo: (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inSine: (t) => 1 - Math.cos(t * Math.PI / 2),
    outSine: (t) => Math.sin(t * Math.PI / 2),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    inBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : (s + 1) * t * t * t - s * t * t,
    outBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    outElastic: (t) => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    outBounce: (t) => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    }
  };
  function hash(...ns) {
    let h = 2654435769;
    for (const n of ns) {
      h = Math.imul(h ^ (n | 0), 2246822507);
      h ^= h >>> 13;
      h = Math.imul(h, 3266489909);
      h ^= h >>> 16;
    }
    return h >>> 0;
  }
  var rand = (...ns) => hash(...ns) / 4294967296;
  var Rng = class {
    constructor(seed = 1) {
      this.s = seed >>> 0 || 1;
    }
    next() {
      let t = this.s = this.s + 1831565813 >>> 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    range(a, b) {
      return a + (b - a) * this.next();
    }
    int(a, b) {
      return Math.floor(this.range(a, b + 1));
    }
    chance(p2) {
      return this.next() < p2;
    }
    sign() {
      return this.next() < 0.5 ? -1 : 1;
    }
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    }
    /** Roughly normal, mean 0, sd 1. */
    gauss() {
      return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
    }
  };
  var rng = (...ns) => new Rng(hash(...ns));
  function noise(x, seed = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(rand(i, seed), rand(i + 1, seed), u) * 2 - 1;
  }
  function noise2(x, y, seed = 0) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = rand(ix, iy, seed), b = rand(ix + 1, iy, seed), c = rand(ix, iy + 1, seed), d = rand(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
  }
  function tileNoise(x, y, px = 0, py = 0, seed = 0) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const x0 = px ? wrap(ix, px) : ix, x1 = px ? wrap(ix + 1, px) : ix + 1;
    const y0 = py ? wrap(iy, py) : iy, y1 = py ? wrap(iy + 1, py) : iy + 1;
    const a = rand(x0, y0, seed), b = rand(x1, y0, seed), c = rand(x0, y1, seed), d = rand(x1, y1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
  }

  // pixelfx/core/color.js
  var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
  var red = (c) => c & 255;
  var green = (c) => c >>> 8 & 255;
  var blue = (c) => c >>> 16 & 255;
  function hex(h) {
    if (typeof h === "number") return h;
    let s = h.replace("#", "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const v = parseInt(s.slice(0, 6), 16);
    return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
  }
  var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
  function mix(a, b, t) {
    t = clamp(t);
    return rgb(red(a) + (red(b) - red(a)) * t, green(a) + (green(b) - green(a)) * t, blue(a) + (blue(b) - blue(a)) * t);
  }
  var scale = (c, k) => rgb(Math.min(255, red(c) * k), Math.min(255, green(c) * k), Math.min(255, blue(c) * k));
  var luma = (c) => (0.299 * red(c) + 0.587 * green(c) + 0.114 * blue(c)) / 255;
  var ramp = (list) => list.map(hex);
  function fit(r, n) {
    r = r.map(hex);
    if (r.length === n) return r;
    return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
  }
  var PAL = {
    fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
    ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
    lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
    smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
    dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
    ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
    water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
    electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
    volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
    poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
    holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
    heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
    arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
    shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
    blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
    earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
    stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
    gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
    leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
    wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
    metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
    bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
    neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
    cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
    matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
    candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
    night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
  };
  var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
  var WHITE = hex("#ffffff");
  var BLACK = hex("#000000");
  var INK = hex("#0b0a10");
  var PATCH = hex("#f53cd1");

  // pixelfx/core/font.js
  var MINI = {
    A: ".#.|#.#|###|#.#|#.#",
    B: "##.|#.#|##.|#.#|##.",
    C: ".##|#..|#..|#..|.##",
    D: "##.|#.#|#.#|#.#|##.",
    E: "###|#..|##.|#..|###",
    F: "###|#..|##.|#..|#..",
    G: ".##|#..|#.#|#.#|.##",
    H: "#.#|#.#|###|#.#|#.#",
    I: "###|.#.|.#.|.#.|###",
    J: "..#|..#|..#|#.#|.#.",
    K: "#.#|#.#|##.|#.#|#.#",
    L: "#..|#..|#..|#..|###",
    M: "#.#|###|###|#.#|#.#",
    N: "##.|#.#|#.#|#.#|#.#",
    O: ".#.|#.#|#.#|#.#|.#.",
    P: "##.|#.#|##.|#..|#..",
    Q: ".#.|#.#|#.#|##.|.##",
    R: "##.|#.#|##.|#.#|#.#",
    S: ".##|#..|.#.|..#|##.",
    T: "###|.#.|.#.|.#.|.#.",
    U: "#.#|#.#|#.#|#.#|###",
    V: "#.#|#.#|#.#|#.#|.#.",
    W: "#.#|#.#|###|###|#.#",
    X: "#.#|#.#|.#.|#.#|#.#",
    Y: "#.#|#.#|.#.|.#.|.#.",
    Z: "###|..#|.#.|#..|###",
    0: "###|#.#|#.#|#.#|###",
    1: ".#.|##.|.#.|.#.|###",
    2: "##.|..#|.#.|#..|###",
    3: "##.|..#|.#.|..#|##.",
    4: "#.#|#.#|###|..#|..#",
    5: "###|#..|##.|..#|##.",
    6: ".##|#..|###|#.#|###",
    7: "###|..#|.#.|.#.|.#.",
    8: "###|#.#|###|#.#|###",
    9: "###|#.#|###|..#|##.",
    "+": "...|.#.|###|.#.|...",
    "-": "...|...|###|...|...",
    "!": "#|#|#|.|#",
    "?": "##.|..#|.#.|...|.#.",
    ".": ".|.|.|.|#",
    ",": "..|..|..|.#|#.",
    ":": ".|#|.|#|.",
    "/": "..#|..#|.#.|#..|#..",
    "%": "#.#|..#|.#.|#..|#.#",
    x: "...|#.#|.#.|#.#|...",
    "*": "#.#|.#.|#.#|...|...",
    "'": "#|#|.|.|.",
    "(": ".#|#.|#.|#.|.#",
    ")": "#.|.#|.#|.#|#.",
    "<": "..#|.#.|#..|.#.|..#",
    ">": "#..|.#.|..#|.#.|#..",
    "=": "...|###|...|###|...",
    _: "...|...|...|...|###",
    "#": "#.#|###|#.#|###|#.#"
  };
  var BIG = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
    B: "####.|#...#|#...#|####.|#...#|#...#|####.",
    C: ".###.|#...#|#....|#....|#....|#...#|.###.",
    D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
    E: "#####|#....|#....|####.|#....|#....|#####",
    F: "#####|#....|#....|####.|#....|#....|#....",
    G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
    H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
    I: "###|.#.|.#.|.#.|.#.|.#.|###",
    J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
    K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
    L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
    N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
    O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
    P: "####.|#...#|#...#|####.|#....|#....|#....",
    Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
    R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
    S: ".####|#....|#....|.###.|....#|....#|####.",
    T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
    U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
    V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
    W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
    X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
    Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
    1: ".#.|##.|.#.|.#.|.#.|.#.|###",
    2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
    3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
    4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
    5: "#####|#....|####.|....#|....#|#...#|.###.",
    6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
    7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
    8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
    9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
    "!": "#|#|#|#|#|.|#",
    "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
    "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
    "-": "....|....|....|####|....|....|....",
    ".": ".|.|.|.|.|.|#",
    ",": "..|..|..|..|..|.#|#.",
    ":": ".|.|#|.|.|#|.",
    "/": "....#|....#|...#.|..#..|.#...|#....|#....",
    "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
    x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
    "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
    "'": "#|#|.|.|.|.|.",
    "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
    ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
    "=": "....|....|####|....|####|....|....",
    "(": "..#|.#.|#..|#..|#..|.#.|..#",
    ")": "#..|.#.|..#|..#|..#|.#.|#..",
    "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
  };
  function build(table, h) {
    const out = {};
    for (const [ch, src] of Object.entries(table)) {
      const rows = src.split("|");
      out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
      if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
    }
    return out;
  }
  var FONTS = {
    mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
    big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
  };
  function textWidth(str, font = "mini") {
    const F = FONTS[font];
    let w = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      w += (g ? g.w : F.space) + F.gap;
    }
    return Math.max(0, w - F.gap);
  }
  function rasterText(str, font, plot2) {
    const F = FONTS[font];
    let x = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      if (!g) {
        x += F.space + F.gap;
        continue;
      }
      for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
      x += g.w + F.gap;
    }
  }

  // pixelfx/core/painter.js
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var OUT = { c: 0, a: 1, l: 0, k: 0 };
  var sprites = /* @__PURE__ */ new WeakMap();
  var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
  var Painter = class {
    constructor(frame3) {
      this.frame = frame3;
      this.reset();
    }
    /** Re-read the frame and clear placement, fade and light strength. */
    reset() {
      const f = this.frame;
      this.w = f.w;
      this.h = f.h;
      this.ox = f.ox | 0;
      this.oy = f.oy | 0;
      this.C = f.color;
      this.L = f.light;
      this.tx = 0;
      this.ty = 0;
      this.fx = 1;
      this.cs = 1;
      this.sn = 0;
      this.fade = 1;
      this.lightK = 1;
      this.layer = "front";
      return this;
    }
    /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
    place(x, y, flip = false, angle = 0) {
      this.tx = x;
      this.ty = y;
      this.fx = flip ? -1 : 1;
      this.cs = Math.cos(angle);
      this.sn = Math.sin(angle);
      return this;
    }
    // ---- transforms: local (effect) space <-> screen (frame) space
    toX(x, y) {
      return this.tx + x * this.fx * this.cs - y * this.sn;
    }
    toY(x, y) {
      return this.ty + x * this.fx * this.sn + y * this.cs;
    }
    fromX(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return (dx * this.cs + dy * this.sn) * this.fx;
    }
    fromY(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return -dx * this.sn + dy * this.cs;
    }
    // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
    cellX(x, y) {
      return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    cellY(x, y) {
      return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
    put(sx, sy, c, a = 1) {
      if (!c) return;
      a *= this.fade;
      if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.C[y * this.w + x] = c;
    }
    add(sx, sy, c, k = 1) {
      k *= this.fade * this.lightK;
      if (k <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.L[i];
      const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
      const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
      const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
      this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
    }
    /**
     * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
     * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
     */
    blendPx(sx, sy, c, a) {
      a *= this.fade;
      if (!c || a <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
      const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
      this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
    }
    /** Translucent pixel at a local point. */
    blend(x, y, c, a) {
      this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
    disc(cx, cy, r, c, a) {
      if (r < 0.5) return this.blend(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.each(cx - r, cy - r, cx + r, cy + r, (x, y, sx, sy) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
      });
    }
    /** Read back the color under a local point (0 if empty). */
    get(x, y) {
      const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
      return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
    }
    // ---- pixels
    /** One opaque pixel. */
    px(x, y, c) {
      this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
    }
    /** One pixel at alpha a (0..1), faded by ordered dither. */
    dot(x, y, c, a = 1) {
      if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** Add light to one pixel. */
    light(x, y, c, k = 1) {
      this.add(this.cellX(x, y), this.cellY(x, y), c, k);
    }
    /**
     * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
     * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
     */
    each(x0, y0, x1, y1, fn) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let k = 0; k < 4; k++) {
        const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
        if (sx < ax) ax = sx;
        if (sx > bx) bx = sx;
        if (sy < ay) ay = sy;
        if (sy > by) by = sy;
      }
      const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
      const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
      for (let sy = sy0; sy <= sy1; sy++)
        for (let sx = sx0; sx <= sx1; sx++) {
          const cx = sx + 0.5, cy = sy + 0.5;
          fn(this.fromX(cx, cy), this.fromY(cx, cy), sx, sy);
        }
    }
    /**
     * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
     * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
     */
    shade(x0, y0, x1, y1, fn) {
      const o = OUT;
      this.each(x0, y0, x1, y1, (lx, ly, sx, sy) => {
        o.c = 0;
        o.a = 1;
        o.l = 0;
        o.k = 0;
        const c = fn(lx, ly, o) || o.c;
        if (c) this.put(sx, sy, c, o.a);
        if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
      });
    }
    // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
    /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
    line(x0, y0, x1, y1, c, a = 1) {
      let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
      const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
      const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
      const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
      let err = dx + dy, i = 0;
      for (; ; ) {
        const u = i++ / n;
        this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
        if (sx === ex && sy === ey) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          sx += stepx;
        }
        if (e2 <= dx) {
          err += dx;
          sy += stepy;
        }
      }
    }
    /** Lines through a list of points [[x, y], ...]. */
    polyline(pts, c, a = 1) {
      for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
    }
    /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
    beam(x0, y0, x1, y1, width, c, a = 1) {
      const r = width / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), px = x0 + dx * u - x, py = y0 + dy * u - y;
        const d2 = px * px + py * py;
        if (d2 > r * r) return;
        const v = Math.sqrt(d2) / r;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
    circle(cx, cy, r, c, a = 1) {
      if (r < 0.6) return this.dot(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
        if (d2 > 1) return;
        const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
    ring(cx, cy, r, w, c, a = 1) {
      const r0 = Math.max(0, r - w);
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r || d2 < r0 * r0) return;
        const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
        o.c = call(c, v, ang);
        o.a = call(a, v, ang);
      });
    }
    /**
     * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
     * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
     * for a crescent that tapers at both ends.
     */
    arc(cx, cy, r, w, a0, a1, c, a = 1) {
      const span = a1 - a0, wf = typeof w === "function";
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) return;
        let ang = Math.atan2(dy, dx) - a0;
        ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
        if (ang > span) return;
        const u = ang / span, ww = wf ? w(u) : w;
        if (ww <= 0 || d < r - ww) return;
        const v = (d - (r - ww)) / ww;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled rectangle. */
    rect(x, y, w, h, c, a = 1) {
      if (this.sn === 0) {
        const X02 = Math.round(x), Y02 = Math.round(y), X12 = Math.round(x + w), Y12 = Math.round(y + h);
        for (let yy = Y02; yy < Y12; yy++) for (let xx = X02; xx < X12; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
        return;
      }
      this.shade(x, y, x + w, y + h, (lx, ly, o) => {
        if (lx < x || ly < y || lx >= x + w || ly >= y + h) return;
        o.c = c;
        o.a = a;
      });
    }
    /** Filled polygon from points [[x, y], ...] (even-odd rule). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside2 = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
        }
        if (!inside2) return;
        o.c = call(c, x, y);
        o.a = call(a, x, y);
      });
    }
    tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
      this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
    }
    // ---- light
    /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
    glow(x, y, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y);
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      for (let sy = y0; sy <= y1; sy++) {
        const dy = (sy + 0.5 - cy) / r;
        for (let sx = x0; sx <= x1; sx++) {
          const dx = (sx + 0.5 - cx) / r, d = dx * dx + dy * dy;
          if (d >= 1) continue;
          const f = 1 - Math.sqrt(d);
          this.add(sx, sy, c, f * f * k);
        }
      }
    }
    /** Glow around a segment (a soft beam of light). */
    glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const X02 = Math.floor(Math.min(ax, bx) - r), X12 = Math.ceil(Math.max(ax, bx) + r);
      const Y02 = Math.floor(Math.min(ay, by) - r), Y12 = Math.ceil(Math.max(ay, by) + r);
      for (let sy = Y02; sy <= Y12; sy++)
        for (let sx = X02; sx <= X12; sx++) {
          const px = sx + 0.5, py = sy + 0.5, u = clamp(((px - ax) * dx + (py - ay) * dy) / L2);
          const ex = ax + dx * u - px, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
    glowRing(x, y, R5, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y), E2 = R5 + r;
      for (let sy = Math.floor(cy - E2); sy <= Math.ceil(cy + E2); sy++)
        for (let sx = Math.floor(cx - E2); sx <= Math.ceil(cx + E2); sx++) {
          const d = Math.abs(Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy) - R5) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    // ---- sprites, text, masks
    /**
     * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
     * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
     * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
     */
    sprite(rows, pal, x, y, opts = {}) {
      let s = sprites.get(rows);
      if (!s) sprites.set(rows, s = rows.map((r) => [...r]));
      const k = opts.scale ?? 1, a = opts.a ?? 1, W3 = s[0]?.length ?? 0, cache = {};
      for (let r = 0; r < s.length; r++)
        for (let q = 0; q < s[r].length; q++) {
          const ch = s[r][q];
          if (ch === "." || ch === " ") continue;
          let c = opts.tint;
          if (c === void 0) {
            c = cache[ch];
            if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
          }
          if (!c) continue;
          const col = opts.flip ? W3 - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
          if (k === 1) this.dot(x + col, y + row, c, a);
          else this.rect(x + col * k, y + row * k, k, k, c, a);
        }
    }
    /**
     * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
     * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
     */
    text(str, x, y, c, opts = {}) {
      const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
      const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
      const ol = opts.outline, sh = opts.shadow;
      if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
      if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
      rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
    }
    /** Size of text in pixels: [w, h]. */
    measure(str, opts = {}) {
      const k = opts.scale ?? 1;
      return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
    }
    /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
    mask(m, x, y, c, a = 1) {
      for (let my = 0; my < m.h; my++)
        for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
    /** The 1 px outline just outside a mask. */
    outline(m, x, y, c, a = 1) {
      const at7 = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
      for (let my = -1; my <= m.h; my++)
        for (let mx = -1; mx <= m.w; mx++)
          if (!at7(mx, my) && (at7(mx - 1, my) || at7(mx + 1, my) || at7(mx, my - 1) || at7(mx, my + 1)))
            this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
  };

  // pixelfx/core/actor.js
  var HERO = [
    "....kkkkk...",
    "..kkhhhhhk..",
    ".khhhhhhhhk.",
    ".khhhhhhhhhk",
    ".khhssssshhk",
    ".khsessesshk",
    ".khsessesshk",
    "..ksssssssk.",
    "...kkSSSkk..",
    "..kttttttk..",
    ".kttTttTttk.",
    ".ksttTTttsk.",
    ".kstttttttk.",
    "..kbbbbbbk..",
    "..kppkkppk..",
    "..kppk.kppk.",
    "..kppk.kppk.",
    "..koook.kook",
    "..kkkkk.kkkk"
  ];
  var HERO_PAL = {
    k: "#17121f",
    h: "#7a4128",
    s: "#f3c49d",
    S: "#c98b6c",
    e: "#17121f",
    t: "#5f6f94",
    T: "#46536f",
    b: "#8a5a32",
    p: "#38334a",
    o: "#6a4030",
    // the 2x character's extra detail
    H: "#a35d34",
    w: "#ffffff",
    m: "#a3564a",
    g: "#e8c060",
    L: "#7f90b6",
    O: "#8f5a3f",
    P: "#4b4560",
    // the scarf
    c: "#f53cd1",
    C: "#ff8fe6",
    D: "#a31f8a"
  };
  var DUMMY_PAL = {
    k: "#0e0c14",
    A: "#e4e6ec",
    B: "#b6b9c3",
    C: "#868995",
    D: "#5c5e6a",
    E: "#6e707c",
    F: "#4b4d58",
    G: "#34353f",
    J: "#2a2b33",
    m: "#f53cd1"
  };
  var HERO2 = [
    "...........kkk..........",
    "..........kAABk.........",
    ".........kAAABJk........",
    ".........kABBJJk........",
    ".........kBBBJCDk.......",
    ".........kBCJDDDk.......",
    ".........kkJJJDk........",
    ".......kkkkABBJCkk......",
    "......kAABCJBCCCkDk.....",
    "......kABBCJCCCmDkDk....",
    "......kBBCDDJCDDDkDk....",
    "......kABCDJDDDDDkk.....",
    ".....kAABDkDDDDJkk......",
    ".....kABCDkDDJJGkk......",
    ".....kABCkJJJGGGkk......",
    "....kJJCDkFFFGGGk.......",
    "....kAJJDkJJJGGGk.......",
    "....kJCJJkABBJGGk.......",
    ".....kJCCkBBCDJJJk......",
    ".....kCCCJBBCDJJDk......",
    ".....kCCCDJCCDkJDDk.....",
    "......kCDDJBCDkDDDk.....",
    ".......kDJJJCDkDDDkk....",
    ".......kJBCJCDkDDDkk....",
    ".......kBDJBCDkCDDkk....",
    "........kJJBCDkCDDk.....",
    "........kBBBCDkCCDDk....",
    "........kBBBCDkCCDDk....",
    ".........kBBCDkJDDDk....",
    "........kBJJJJkCJJJk....",
    "........kBBCCDkCCDDk....",
    "........kBBCDDkCDDk.....",
    "........kBBCDkCCDDk.....",
    "........kBCCDkCCDDk.....",
    "........kBCDDkCDDDk.....",
    ".......kJBCJkkkDJkkkk...",
    ".......kAJJAAAAkCCCCCk..",
    "........kkkkkkkkkkkkk..."
  ];
  function maskOf(rows, k = 1) {
    const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
    }));
    return { w, h, data };
  }
  var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
  function pixelsOf(rows, pal) {
    const w = rows[0].length, data = new Uint32Array(w * rows.length);
    rows.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
    return data;
  }
  var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
  function stockActor(k = 1) {
    k = k === 2 ? 2 : 1;
    const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
    return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
  }

  // pixelfx/core/fx.js
  function createFrame(w, h, ox = 0, oy = 0) {
    return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(f) {
    f.color.fill(0);
    f.light.fill(0);
    return f;
  }
  var painters = /* @__PURE__ */ new WeakMap();
  function painterFor(frame3) {
    let p2 = painters.get(frame3);
    if (!p2) painters.set(frame3, p2 = new Painter(frame3));
    return p2.reset();
  }
  var FADE = 0.3;
  var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
  function resolveOptions(meta30, o = {}) {
    const opts = { ...meta30.options ?? {}, ...o };
    for (const [k, def] of Object.entries(meta30.options ?? {}))
      if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
    if (meta30.actor && !opts.actor) opts.actor = stockActor(meta30.actor === 2 ? 2 : 1);
    return opts;
  }
  function createFx(mod, o = {}) {
    const meta30 = mod.meta ?? {};
    const opts = resolveOptions(meta30, o);
    const impl = mod.create ? mod.create(opts) : mod;
    const D15 = meta30.duration ?? 1;
    let t = 0, stopAt = Infinity;
    return {
      meta: meta30,
      options: opts,
      get t() {
        return t;
      },
      update(dt) {
        t += dt;
        if (!impl.update) return;
        const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
        for (let i = 0; i < n; i++) impl.update(dt / n, opts);
      },
      draw(frame3, layer) {
        const p2 = painterFor(frame3);
        p2.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
        p2.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
        p2.lightK = opts.light ?? 1;
        const tt = meta30.loop ? t % D15 : Math.min(t, D15);
        if (layer !== "front" && impl.drawBack) {
          p2.layer = "back";
          impl.drawBack(p2, tt, opts);
        }
        if (layer !== "back") {
          p2.layer = "front";
          impl.draw(p2, tt, opts);
        }
      },
      /** Let it end: loops fade out, one-shots cut short. */
      stop() {
        if (stopAt === Infinity) stopAt = t;
      },
      done() {
        return t - stopAt >= FADE || !meta30.loop && t >= D15;
      }
    };
  }
  function composite(f, out, bg = null, lightK = 1) {
    const n = f.w * f.h, C = f.color, L = f.light, flat = typeof bg === "number";
    for (let i = 0; i < n; i++) {
      const c = C[i], l = L[i] & 16777215;
      let r, g, b, a;
      const ca = c >>> 24;
      if (ca === 255) {
        r = c & 255;
        g = c >>> 8 & 255;
        b = c >>> 16 & 255;
        a = 255;
      } else if (bg === null) {
        r = c & 255;
        g = c >>> 8 & 255;
        b = c >>> 16 & 255;
        a = ca;
      } else {
        const k = flat ? bg : bg[i], f2 = ca / 255;
        r = (c & 255) * f2 + (k & 255) * (1 - f2);
        g = (c >>> 8 & 255) * f2 + (k >>> 8 & 255) * (1 - f2);
        b = (c >>> 16 & 255) * f2 + (k >>> 16 & 255) * (1 - f2);
        a = 255;
      }
      if (l) {
        const lr = (l & 255) * lightK, lg = (l >>> 8 & 255) * lightK, lb = (l >>> 16 & 255) * lightK;
        if (a < 255) {
          const pa = a / 255, pr = r * pa + lr, pg = g * pa + lg, pb = b * pa + lb;
          const na = Math.min(1, Math.max(pa, Math.max(lr, lg, lb) / 255));
          if (na > 0) {
            r = Math.min(255, pr / na);
            g = Math.min(255, pg / na);
            b = Math.min(255, pb / na);
            a = na * 255;
          }
        } else {
          r = Math.min(255, r + lr);
          g = Math.min(255, g + lg);
          b = Math.min(255, b + lb);
        }
      }
      const j = i * 4;
      out[j] = r;
      out[j + 1] = g;
      out[j + 2] = b;
      out[j + 3] = a;
    }
    return out;
  }

  // pixelfx/fx/fire/fireball.js
  var fireball_exports = {};
  __export(fireball_exports, {
    draw: () => draw,
    meta: () => meta
  });

  // pixelfx/core/particles.js
  function fly(x, y, vx, vy, t, g = 0, drag = 0) {
    if (drag <= 0) return [x + vx * t, y + vy * t + 0.5 * g * t * t];
    const f = (1 - Math.exp(-drag * t)) / drag, vt = g / drag;
    return [x + vx * f, y + vt * t + (vy - vt) * f];
  }
  function cycle(t, period, count, seed, life, fn) {
    for (let i = 0; i < count; i++) {
      const g = rng(seed, i, 911);
      const born = g.next() * period;
      const L = typeof life === "function" ? life(g) : life;
      let age = ((t - born) % period + period) % period;
      for (; age < L; age += period) fn(age, L, rng(seed, i), i);
    }
  }

  // pixelfx/core/sim.js
  var GRAVITY = 950;
  var CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
  var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
  var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
  var rampAt = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
  var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
  var PF = { SMOKES: 1, BIG: 2, BACK: 4 };
  var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);
  var Particles = class {
    constructor(opts = {}) {
      this.R = opts.rng ?? new Rng(opts.seed ?? 1);
      this.list = [];
      this.t = 0;
      this.ground = opts.ground ?? (() => Infinity);
      this.sparks = (opts.sparks ?? HOT).map(hex);
      this.haze = opts.haze === void 0 ? null : hex(opts.haze);
      this.onLand = opts.onLand ?? null;
    }
    /** delay: seconds before it appears; flag: PF bits. col 0 lets FIRE and SMOKE use their own ramps. */
    spawn(k, x, y, vx, vy, life, col = WHITE, size = 1, delay = 0, flag = 0) {
      this.list.push({ k, x, y, vx, vy, life, max: life, col: col ? hex(col) : 0, size, seed: this.R.next() * 100, delay, flag });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      this.t += dt;
      const R5 = this.R, t = this.t;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const p2 = this.list[i];
        if (p2.delay > 0) {
          p2.delay -= dt;
          continue;
        }
        if ((p2.life -= dt) <= 0) {
          if (p2.k === P.FIRE && p2.flag & PF.SMOKES) {
            const big = p2.flag & PF.BIG;
            this.spawn(P.SMOKE, p2.x, p2.y, p2.vx * 0.6, p2.vy * 0.6 - 6, big ? R5.range(1.3, 2.3) : R5.range(0.8, 1.4), 0, p2.size * (big ? 0.85 : 0.7), 0, big ? PF.BIG : 0);
          }
          this.list.splice(i, 1);
          continue;
        }
        switch (p2.k) {
          case P.FIRE:
            p2.vy -= 95 * dt;
            p2.vx += Math.sin(t * 17 + p2.seed) * 30 * dt;
            p2.vx -= p2.vx * 5 * dt;
            p2.vy -= p2.vy * 3.2 * dt;
            break;
          case P.GRIT: {
            p2.vy += GRAVITY * dt;
            p2.vx -= p2.vx * 0.8 * dt;
            const g = this.ground(p2.x), ny = p2.y + p2.vy * dt;
            p2.x += p2.vx * dt;
            if (p2.vy > 0 && p2.y <= g && ny >= g) {
              p2.y = g - 0.25;
              if (p2.vy > 130 && R5.chance(0.4)) p2.vy = -p2.vy * 0.25, p2.vx = p2.vx * 0.5 + R5.range(-10, 10);
              else p2.vx = p2.vy = 0, p2.life = Math.min(p2.life, 0.5);
            } else p2.y = ny;
            continue;
          }
          case P.BRAND: {
            p2.vy += GRAVITY * 0.8 * dt;
            p2.vx -= p2.vx * 0.9 * dt;
            if (R5.chance(0.9 * Math.min(1, dt * 60))) this.spawn(P.FIRE, p2.x, p2.y, p2.vx * 0.1 + R5.range(-7, 7), p2.vy * 0.1 - 10, R5.range(0.16, 0.32), 0, R5.range(0.9, 1.7) * (0.5 + p2.life / p2.max * 0.6), 0, R5.chance(0.4) ? PF.SMOKES : 0);
            const g = this.ground(p2.x), ny = p2.y + p2.vy * dt;
            p2.x += p2.vx * dt;
            if (p2.vy > 0 && p2.y <= g && ny >= g) {
              this.onLand?.(p2.x, g);
              this.list.splice(i, 1);
            } else p2.y = ny;
            continue;
          }
          case P.SPARK: {
            p2.vy += GRAVITY * 0.45 * dt;
            p2.vx -= p2.vx * 2.2 * dt;
            p2.vy -= p2.vy * 2.2 * dt;
            const g = this.ground(p2.x), ny = p2.y + p2.vy * dt;
            p2.x += p2.vx * dt;
            if (p2.vy > 0 && p2.y <= g && ny >= g) p2.vy = -p2.vy * 0.45, p2.vx *= 0.7, p2.y = g - 0.25;
            else p2.y = ny;
            continue;
          }
          case P.STREAK:
            p2.vx += p2.vx * 3 * dt, p2.vy += p2.vy * 3 * dt;
            break;
          case P.FLAKE:
            p2.vx -= p2.vx * 2.2 * dt;
            p2.vy -= p2.vy * 2.2 * dt - 35 * dt;
            p2.x += Math.sin(this.t * 2.5 + p2.seed) * 7 * dt;
            break;
          case P.EMBER:
            p2.vy += (-30 + Math.sin(t * 3 + p2.seed) * 20) * dt;
            p2.vx += Math.cos(t * 2.3 + p2.seed) * 45 * dt;
            p2.vx -= p2.vx * 1.6 * dt;
            p2.vy -= p2.vy * 1.6 * dt;
            break;
          case P.SMOKE: {
            const big = p2.flag & PF.BIG;
            p2.vy -= (big ? 23 : 16) * dt;
            p2.vx += Math.sin(t * 1.3 + p2.seed) * 8 * dt;
            p2.vx -= p2.vx * 1.6 * dt;
            p2.vy -= p2.vy * 1.2 * dt;
            break;
          }
          case P.MOTE:
            p2.vx -= p2.vx * 0.6 * dt;
            p2.vy -= p2.vy * 0.6 * dt;
            break;
          default: {
            const drag = SOFT.has(p2.k) ? 4 : 1.6;
            p2.vx -= p2.vx * drag * dt;
            p2.vy -= p2.vy * drag * dt + 5 * dt;
          }
        }
        p2.x += p2.vx * dt;
        p2.y += p2.vy * dt;
      }
    }
    draw(p2, layer) {
      for (const q of this.list) {
        if (q.delay > 0) continue;
        if (layer && (SOFT.has(q.k) || q.flag & PF.BACK ? "back" : "front") !== layer) continue;
        const k = q.life / q.max, x = q.x, y = q.y, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp;
        switch (q.k) {
          case P.SPARK: {
            const S = this.sparks, head2 = k > 0.6 ? S[0] : k > 0.3 ? S[1] : S[2], len2 = Math.min(9, 1 + sp * 0.022);
            p2.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head2 : S[S.length - 1]);
            p2.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head2);
            p2.glow(x, y, 3, head2, 0.45 * k);
            break;
          }
          case P.MOTE: {
            const len2 = Math.min(16, 0.5 + sp * 0.026) * q.size, a = k < 0.35 ? k / 0.35 : 1;
            p2.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(q.col, 0.55), a);
            p2.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, q.col, a);
            p2.glow(x, y, 2.5 + q.size, q.col, 0.4 * k);
            break;
          }
          case P.STREAK: {
            const L = clamp(sp / 30, 1, 7);
            for (let d = L; d >= 0; d -= 0.5) p2.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L * 0.5 ? q.col : scale(q.col, 0.6), d < L * 0.5 ? 1 : 1.2 - d / L);
            p2.glow(x, y, 4, q.col, 0.4);
            break;
          }
          case P.FLAKE: {
            const a = Math.min(1, k * 3);
            p2.dot(x, y, q.col, a);
            if (q.size > 1.3) for (const [dx, dy] of CROSS) p2.dot(x + dx, y + dy, scale(q.col, 0.8), a * 0.8);
            break;
          }
          case P.VAPOUR: {
            const r = q.size * (0.6 + (1 - k) * 0.9);
            p2.disc(x, y, r, q.col, Math.pow(k, 1.3) * 0.45);
            if (this.haze) p2.glow(x, y, r * 1.8, this.haze, 0.16 * k);
            break;
          }
          case P.DUST:
            p2.disc(x, y, q.size * (0.6 + (1 - k) * 0.9), q.col, Math.pow(k, 1.3) * 0.7);
            break;
          case P.SMOKE: {
            const age = 1 - k, big = q.flag & PF.BIG;
            const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
            const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58);
            const c = q.col ? mix(q.col, rampAt(SMOKE_RAMP, age), age) : rampAt(SMOKE_RAMP, age * 1.05);
            p2.disc(x, y, r, c, a * 0.45);
            p2.disc(x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
            if (age < 0.5) p2.disc(x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
            break;
          }
          case P.FIRE: {
            const age = 1 - k, heat = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), F = FIRE_RAMP, n = F.length;
            const idx = Math.min(n - 2, Math.floor(heat * (n - 1)));
            const r = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
            if (idx >= n - 2) p2.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
            else {
              p2.circle(x, y, r, F[Math.min(n - 1, idx + 2)]);
              p2.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
              if (r > 1.6) p2.circle(x, y - r * 0.9, r * 0.42, c);
              if (idx <= 3 && r > 1.8) p2.circle(x - r * 0.28, y - r * 0.34, r * 0.36, F[Math.max(0, idx - 1)]);
              if (idx < 6) p2.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
            }
            break;
          }
          case P.BRAND:
            p2.circle(x, y, 1.6, HOT[3]);
            p2.px(x, y, Math.sin(this.t * 40 + q.seed) > 0 ? HOT[0] : HOT[1]);
            p2.px(x + 1, y, HOT[1]);
            p2.glow(x, y, 7, HOT[2], 0.45);
            break;
          case P.GRIT:
            if (k > 0.25 || k * 4 > 0.5) {
              p2.px(x, y, q.col);
              if (q.size >= 2) p2.px(x + 1, y, q.col), p2.px(x, y + 1, scale(q.col, 0.8)), p2.px(x + 1, y + 1, scale(q.col, 0.7));
            }
            break;
          case P.EMBER: {
            const c = k > 0.6 ? this.sparks[0] : k > 0.3 ? this.sparks[1] : this.sparks[2];
            if (k < 0.25 && Math.sin(this.t * 40 + q.seed) < 0) break;
            p2.px(x, y, c);
            if (q.size > 1.5) p2.px(x, y + 1, this.sparks[this.sparks.length - 1]);
            p2.glow(x, y, 3 + q.size, c, 0.35 * k);
            break;
          }
          default: {
            const tw = 0.6 + 0.4 * Math.sin(this.t * (8 + q.seed % 5) + q.seed);
            if (q.size < 1) {
              if (tw * k > 0.25) p2.px(x, y, tw > 0.8 ? WHITE : q.col);
              p2.glow(x, y, 3, q.col, 0.4 * k * tw);
              break;
            }
            sparkle(p2, x, y, q.size * tw * Math.min(1, k * 3), q.col, scale(q.col, 0.75), 0.5 * k * tw);
          }
        }
      }
    }
  };
  var Blazes = class {
    constructor(ps) {
      this.ps = ps;
      this.list = [];
    }
    add(x, y, life, power) {
      this.list.push({ x, y, life, max: life, acc: this.ps.R.next(), power });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      const ps = this.ps, R5 = ps.R;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const b = this.list[i];
        if ((b.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        const k = b.life / b.max, intensity = b.power * (k > 0.7 ? 1 : 0.35 + k / 0.7 * 0.65);
        for (b.acc += dt * (6 + 16 * intensity); b.acc > 1; b.acc--) {
          const s = R5.range(1.2, 2.8) * intensity;
          ps.spawn(P.FIRE, b.x + R5.range(-1.5, 1.5), b.y - s * 0.6, R5.range(-6, 6), R5.range(-30, -12), R5.range(0.28, 0.6), 0, s, 0, PF.BACK | (R5.chance(0.3) ? PF.SMOKES : 0));
          if (R5.chance(0.06)) ps.spawn(P.EMBER, b.x, b.y - 1.5, R5.range(-15, 15), R5.range(-45, -15), R5.range(0.6, 1.4), HOT[2], 1, 0, PF.BACK);
        }
      }
    }
    drawBack(p2) {
      for (const b of this.list) {
        const k = b.life / b.max;
        p2.px(b.x, b.y, k > 0.4 ? Math.sin(b.life * 31 + b.x) > 0 ? HOT[1] : HOT[2] : HOT[3]);
        p2.glow(b.x, b.y, 6 + 5 * k * b.power, HOT[2], 0.3 * k * b.power);
      }
    }
  };
  var B = { SHARD: 0, CHUNK: 1, DRIP: 2 };
  var Bits = class {
    constructor(opts = {}) {
      this.list = [];
      this.ground = opts.ground ?? (() => Infinity);
    }
    add(b) {
      const life = b.life ?? 1;
      this.list.push({ kind: B.SHARD, vx: 0, vy: 0, a: 0, va: 0, s: 1, c: WHITE, g: 1, drag: 0, bounce: 0, rest: false, ...b, life, max: life });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const b = this.list[i];
        if ((b.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        if (b.rest) continue;
        b.vy += GRAVITY * b.g * dt;
        b.vx -= b.vx * b.drag * dt;
        b.vy -= b.vy * b.drag * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        const floor2 = this.ground(b.x), sp = b.vy;
        if (b.g <= 0 || b.y < floor2 || sp <= 0) continue;
        b.y = floor2 - 0.01;
        if (b.kind === B.DRIP) b.life = 0;
        else if (b.bounce > 0 && sp > 70) b.vy = -sp * b.bounce, b.vx *= 0.7, b.va *= 0.6;
        else b.rest = true, b.vx = b.vy = 0;
      }
    }
    draw(p2) {
      for (const b of this.list) {
        const a = Math.min(1, b.life / 0.4), ca = Math.cos(b.a), sa = Math.sin(b.a);
        if (b.kind === B.SHARD) {
          for (let d = -b.s / 2; d <= b.s / 2; d += 0.5) p2.dot(b.x + ca * d, b.y + sa * d, d > b.s / 2 - 0.6 ? WHITE : hex(b.c), a);
        } else if (b.kind === B.DRIP) {
          p2.dot(b.x, b.y, hex(b.c), a);
          p2.dot(b.x, b.y - 1, hex(b.c), a * 0.5);
        } else {
          const R5 = (b.ramp ?? ["#1c2030", "#3a4a66", "#6e86a8", "#a8c0dc", "#e8f2ff"]).map(hex), n = R5.length;
          const x = Math.round(b.x), y = Math.round(b.y), r = Math.ceil(b.s) + 1;
          for (let py = -r; py <= r; py++)
            for (let px = -r; px <= r; px++) {
              const u = (px + 0.5) * ca + (py + 0.5) * sa, v = -(px + 0.5) * sa + (py + 0.5) * ca;
              const d = Math.abs(u) / b.s + Math.abs(v) / (b.s * 0.62);
              if (d > 1.3) continue;
              p2.dot(x + px, y + py, d > 1 ? R5[0] : v < 0 ? u < 0 ? R5[n - 1] : R5[n - 2] : u < 0 ? R5[n - 3] : R5[Math.max(1, n - 4)], a);
            }
        }
      }
    }
  };
  var Lights = class {
    constructor() {
      this.list = [];
    }
    add(x, y, r, color, k, life) {
      this.list.push({ x, y, r, color: hex(color), k, life, max: life });
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].life -= dt) <= 0) this.list.splice(i, 1);
    }
    draw(p2) {
      for (const l of this.list) {
        const k = l.life / l.max;
        p2.glow(l.x, l.y, l.r * (0.55 + 0.45 * k), l.color, l.k * k * k);
      }
    }
  };
  function sparkle(p2, x, y, arm, c, tip = c, k = 0.6) {
    const n = Math.round(arm);
    if (n < 1) return;
    const X = Math.floor(x), Y2 = Math.floor(y);
    for (let d = 1; d <= n; d++) {
      const cc = d > n * 0.6 ? tip : c;
      for (const [dx, dy] of CROSS) p2.px(X + dx * d, Y2 + dy * d, cc);
    }
    if (n >= 3) for (const [dx, dy] of DIAG) p2.px(X + dx, Y2 + dy, c);
    if (n >= 6) for (const [dx, dy] of DIAG) p2.px(X + dx * 2, Y2 + dy * 2, tip);
    p2.px(X, Y2, WHITE);
    p2.glow(x, y, 4 + n * 2, c, k);
  }
  function flare(p2, x, y, L, k, ramp2) {
    if (L < 1) return;
    const R5 = ramp2.map(hex), n = R5.length;
    for (let i = 0; i < 8; i++) {
      const an = i * Math.PI / 4, len2 = i % 4 === 0 ? L : i % 2 === 0 ? L * 0.6 : L * 0.3, ca = Math.cos(an), sa = Math.sin(an);
      for (let d = 0; d <= len2; d += 0.5) {
        const u = d / len2;
        p2.dot(x + ca * d, y + sa * d, u < 0.35 ? WHITE : u < 0.7 ? R5[n - 2] : R5[n - 3], u < 0.6 ? 1 : k * 1.5 * (1 - u) + 0.2);
      }
    }
  }
  function band(p2, cx, cy, r, sy, th, k, ramp2, keep = () => true, hot = false) {
    if (r <= 0 || k <= 0) return;
    const R5 = ramp2.map(hex), n = R5.length;
    for (let j = 0, m = Math.ceil(r * TAU * 1.2); j < m; j++) {
      const ang = j / m * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
      if (!keep(ang)) continue;
      for (let o = th; o >= 0; o -= 0.5) {
        const u = o / th, c = u < 0.15 ? hot ? WHITE : R5[n - 1] : u < 0.4 ? R5[n - 2] : u < 0.7 ? R5[n - 3] : R5[n - 4];
        p2.dot(cx + ca * (r - o), cy + sa * (r - o) * sy, c, k * (u < 0.4 ? 1.2 : 1.15 - u));
      }
    }
  }

  // pixelfx/core/scene.js
  var SKY = hex("#15131d");
  var SKY_TOP = hex("#0d0b14");
  var SKY_LOW = hex("#221d33");
  var FLOOR_EDGE = hex("#4a4263");
  var FLOOR = hex("#2b2639");
  var FLOOR_DARK = hex("#211d2d");
  var MORTAR = hex("#1a1724");

  // pixelfx/core/rig.js
  var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
  var INK2 = PAL2.k;
  var SEAM = PAL2.J;
  var MARK = PAL2.m;
  var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
  var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
  var DEG = Math.PI / 180;
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len = (a) => Math.hypot(a[0], a[1], a[2]);
  var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
  var rotY = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  };
  var rotZ = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  };
  var mm = (A, B2) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B2[c] + A[r * 3 + 1] * B2[3 + c] + A[r * 3 + 2] * B2[6 + c];
    return o;
  };
  var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
  var clamp01 = (v) => Math.max(0, Math.min(1, v));
  var M = {
    pelvis: 19.7,
    spine1: 2.8,
    spine2: 4.6,
    shoulderUp: 2.5,
    shoulderOut: 5.9,
    neckUp: 4,
    headUp: 3.1,
    hipDown: 1.1,
    hipOut: 2.8,
    thigh: 8.6,
    shin: 8.3,
    upper: 7.6,
    fore: 7.4,
    turn: 36 * DEG
  };
  var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
  function ik(a, target, L1, L2, pole) {
    let to = sub(target, a), d = len(to);
    const reach = L1 + L2 - 0.02;
    if (d > reach) {
      to = mul(to, reach / d);
      d = reach;
    }
    const u = unit(to), along2 = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along2 * along2));
    let v = sub(pole, mul(u, dot(pole, u)));
    v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
    return { joint: add(a, add(mul(u, along2), mul(v, h))), end: add(a, to), u, v };
  }
  function frame(t, R5) {
    return { t, R: R5 };
  }
  function boneFrame(a, b, pole) {
    const x = unit(sub(b, a));
    let y = sub(pole, mul(x, dot(pole, x)));
    y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
    const z = cross(x, y);
    return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
  }
  var weaponOf = (name) => WEAPONS[name];
  function solve(pose3) {
    const q = { ...STAND, ...pose3 }, lean = q.lean, W3 = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
    const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
    const axis = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
    const two = !!(q.two && W3), nearZ = q.fz ?? (two ? 3 : 4.5);
    const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
    let turn = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
    turn += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
    if (q.turn !== void 0) turn = q.turn;
    const hipTurn = M.turn + (turn - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
    const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn));
    const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
    let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
    const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
    const maxLeg = (M.thigh + M.shin) * 0.995;
    for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
      const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
      if (flat < maxLeg * maxLeg) {
        const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
        if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
      }
    }
    const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
    const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
    const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
    const headTurn = M.turn * 0.9 + (turn - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
    const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
    const head2 = add(neck, mv(Rh, [0.15, M.headUp, 0]));
    const pick = (s, target) => {
      const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target, base), d = len(to);
      return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
    };
    const nearT = [q.fx, -q.fy, nearZ];
    const farT = two ? [q.fx + axis[0] * W3.two, -q.fy + axis[1] * W3.two, nearZ + axis[2] * W3.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
    const sN = pick(1, nearT), sF = pick(-1, farT);
    const pole = (s, T2, shoulder, hold) => {
      const up = clamp01((T2[1] - shoulder[1] + 2) / 10);
      const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
      if (!hold) return base;
      const u = unit(sub(T2, shoulder));
      let best = base, score = Infinity;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
        const A = ik(shoulder, T2, M.upper, M.fore, v), f = unit(sub(A.end, A.joint));
        const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
        if (cost < score) {
          score = cost;
          best = v;
        }
      }
      return best;
    };
    const holdN = W3 ? W3.across ? side : axis : null, holdF = two ? W3.across ? side : axis : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
    const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
    const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
    const hipN = hipAt(1), hipF = hipAt(-1);
    const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
    const footDir = (s) => {
      const t = hipTurn * 0.6 + s * 8 * DEG;
      return [Math.cos(t), 0, Math.sin(t)];
    };
    const B2 = {
      pelvis: frame(pelvis, Rp),
      waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn + hipTurn) / 2))),
      chest: frame(chest, Rc),
      head: frame(head2, Rh),
      neck: frame(neck, Rh),
      upperN: boneFrame(sN, armN.joint, armN.v),
      foreN: boneFrame(armN.joint, armN.end, armN.v),
      upperF: boneFrame(sF, armF.joint, armF.v),
      foreF: boneFrame(armF.joint, armF.end, armF.v),
      thighN: boneFrame(hipN, legN.joint, legN.v),
      shinN: boneFrame(legN.joint, legN.end, legN.v),
      thighF: boneFrame(hipF, legF.joint, legF.v),
      shinF: boneFrame(legF.joint, legF.end, legF.v)
    };
    B2.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
    B2.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
    return { B: B2, W: W3, OW, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn };
  }
  var BW = 300;
  var BH = 240;
  var OX = 150;
  var OY = 180;
  var Zb = new Float32Array(BW * BH);
  var Tone = new Float32Array(BW * BH);
  var Part = new Int8Array(BW * BH);
  var Mat = new Int8Array(BW * BH);
  var Fr = new Int8Array(BW * BH);
  var LX = new Float32Array(BW * BH);
  var LY = new Float32Array(BW * BH);
  var Col = new Uint32Array(BW * BH);
  var touched = [];
  var LIGHT = unit([-0.55, 0.72, 0.5]);
  var curFrameIndex = 0;
  var onlyPart = 0;
  function plot(i, z, tone2, part, mat, wx, wy, color) {
    if (onlyPart && part !== onlyPart) return;
    if (Part[i] === 0) touched.push(i);
    else if (z <= Zb[i]) return;
    Zb[i] = z;
    Tone[i] = tone2;
    Part[i] = part;
    Mat[i] = mat;
    Fr[i] = curFrameIndex;
    LX[i] = wx;
    LY[i] = wy;
    Col[i] = color;
  }
  var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
  var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
  function blade(T2, from, length, w) {
    for (let i = from; i <= from + length + 0.01; i += 0.4) {
      const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
      for (let k = -wd; k <= wd + 0.01; k += 0.4) T2(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
    }
  }
  var haft = (T2, from, to, a, d, r = 0.8) => {
    for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T2(i, k, k > 0.1 ? d : a);
  };
  var WEAPONS = {
    // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
    sword: { two: -4.4, draw(T2, q) {
      const end = q.two ? -6.5 : -2.6;
      haft(T2, end, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.4; k <= 1.4; k += 0.4) T2(end - 0.4, k, STEEL.gold);
      for (let k = -4.6; k <= 4.6; k += 0.4) T2(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T2(3, k, STEEL.goldD);
      blade(T2, 3.2, 25, 2.2);
    } },
    greatsword: { two: -4.8, draw(T2) {
      haft(T2, -7.2, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.8; k <= 1.8; k += 0.4) T2(-7.6, k, STEEL.gold);
      for (let k = -6.6; k <= 6.6; k += 0.4) T2(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T2(3, k, STEEL.goldD);
      blade(T2, 3.2, 31, 3);
      for (let i = 4; i <= 28; i += 0.4) T2(i, 0, STEEL.b);
    } },
    dagger: { draw(T2) {
      haft(T2, -2.4, 1.8, STEEL.grip, STEEL.gripD);
      for (let k = -2.6; k <= 2.6; k += 0.4) T2(2.2, k, STEEL.goldD);
      blade(T2, 2.6, 10, 1.3);
    } },
    spear: { two: -12, draw(T2) {
      haft(T2, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
      blade(T2, 36, 11, 2);
      for (let k = -2.4; k <= 2.4; k += 0.4) T2(36, k, STEEL.goldD);
    } },
    hammer: { two: -7, draw(T2) {
      for (const lift4 of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T2(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift4);
      for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
        const face2 = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
        T2(i, k, face2, 4.5);
        T2(i, k, face2, -4.5);
        if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T2(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
      }
    } },
    scythe: { two: -11, draw(T2) {
      haft(T2, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
      for (let j = 0; j <= 28; j += 0.4) {
        const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
        for (let k = -w; k <= w; k += 0.4) T2(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
      }
    } },
    claw: { draw(T2) {
      for (const q0 of [-2.4, 0, 2.4])
        for (let i = 2; i <= 9.5; i += 0.4) {
          const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
          T2(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
          if (u < 0.6) T2(i, k + 0.8, STEEL.d);
        }
    } },
    bow: { across: true, draw(T2, q, off2) {
      for (let u = -1; u <= 1.001; u += 0.025) {
        const k = u * 17, i = 6 * (1 - u * u) - 1;
        T2(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
        T2(i + 0.8, k, STEEL.woodD);
      }
      const tipA = T2.at(-1, -17), tipB = T2.at(-1, 17), mid = q.pull ? off2 : T2.at(-1, 0);
      const line = (A, B2, c) => {
        const n = Math.max(2, Math.ceil(len(sub(B2, A)) / 0.4)), Z = STEEL.a;
        for (let k = 0; k <= n; k++) {
          const P2 = add(A, mul(sub(B2, A), k / n)), wx = Math.round(P2[0]), wy = Math.round(P2[1]), idx = (OY - wy) * BW + (OX + wx);
          curFrameIndex = -1;
          plot(idx, P2[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
        }
      };
      line(tipA, mid);
      line(tipB, mid);
      if (q.nocked) {
        const nock = mid, tip = T2.at(13, 0);
        line(nock, tip, STEEL.wood);
        for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T2(i, k, STEEL.hi);
      }
    } },
    pistol: { across: true, draw(T2) {
      for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T2(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
      for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T2(i, k, STEEL.gripD);
      T2(9, -4.6, STEEL.hi);
    } },
    launcher: { two: -9, draw(T2) {
      for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T2(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
      for (let k = -6.8; k <= -0.2; k += 0.4) T2(22.4, k, STEEL.b), T2(-14.4, k, STEEL.d);
    } },
    handle: { draw(T2) {
      haft(T2, -2.6, 6, STEEL.grip, STEEL.gripD);
      for (let k = -1.6; k <= 1.6; k += 0.4) T2(-3, k, STEEL.gold), T2(6.4, k, STEEL.gold);
    } }
  };
  var REST_FRAMES = null;
  REST_FRAMES = solve({}).B;

  // pixelfx/core/act.js
  var TW = 38;
  var TH = 52;
  var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
  var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
  var DUMMY = new Uint32Array(TW * TH);
  (function buildDummy() {
    const px = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
    };
    const R5 = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    };
    R5(15, 38, 8, 14, TP.ink);
    R5(16, 34, 6, 18, TP.wood);
    R5(16, 34, 2, 18, TP.woodL);
    R5(20, 34, 2, 18, TP.woodD);
    R5(1, 18, 36, 1, TP.ink);
    R5(1, 23, 36, 1, TP.ink);
    R5(1, 19, 36, 4, TP.wood);
    R5(1, 19, 36, 1, TP.woodL);
    R5(1, 22, 36, 1, TP.woodD);
    for (const [bx, s] of [[0, -1], [33, 1]]) {
      R5(bx, 17, 5, 8, TP.straw);
      for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px(bx + dx, dy, c);
      px(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
      px(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
    }
    const sack = (x, y, w, h) => {
      R5(x + 1, y, w - 2, 1, TP.ink);
      R5(x + 1, y + h - 1, w - 2, 1, TP.ink);
      R5(x, y + 1, 1, h - 2, TP.ink);
      R5(x + w - 1, y + 1, 1, h - 2, TP.ink);
      R5(x + 1, y + 1, w - 2, h - 2, TP.burlap);
      R5(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
      R5(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
      R5(x + 1, y + 1, 1, h - 4, TP.burlapL);
      R5(x + 1, y + 1, w - 6, 1, TP.burlapL);
      for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px(i, j, TP.burlapD);
    };
    sack(9, 17, 20, 24);
    for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
      const d = Math.hypot(x - 18.5, y - 27);
      if (d > 4 && d < 5.4 || d < 1.9) px(x, y, x + y < 45 ? TP.redL : TP.red);
    }
    for (let x = 10; x < 28; x++) {
      px(x, 36, x & 1 ? TP.woodL : TP.straw);
      px(x, 37, x & 1 ? TP.woodD : TP.wood);
    }
    for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px(x, y, c);
    sack(10, 1, 18, 16);
    for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
      px(ex + d, 7 + d, TP.ink);
      px(ex - d, 7 + d, TP.ink);
    }
    for (let x = 14; x < 24; x++) px(x, 12, x & 1 ? TP.ink : TP.burlapD);
    for (const x of [15, 18, 21]) {
      px(x, 11, TP.ink);
      px(x, 13, TP.ink);
    }
    for (let x = 12; x < 26; x++) {
      px(x, 16, x & 1 ? TP.woodL : TP.straw);
      px(x, 17, x & 1 ? TP.wood : TP.woodD);
    }
    for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px(x, y, c);
  })();
  var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
  var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
  var REST_MASK = new Uint8Array(24 * 38);
  var REST_PX = new Uint32Array(24 * 38);
  HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== ".") {
      REST_MASK[r * 24 + c] = 1;
      REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
    }
  }));
  var NEAREST = new Int16Array(24 * 38).fill(-1);
  for (let r = 0; r < 38; r++)
    for (let c = 0; c < 24; c++) {
      let best = -1, bd = 1e9;
      for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
        for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
          const d = (x - c) * (x - c) + (y - r) * (y - r);
          if (REST_MASK[y * 24 + x] && d < bd) {
            bd = d;
            best = y * 24 + x;
          }
        }
      NEAREST[r * 24 + c] = best;
    }

  // pixelfx/core/poses.js
  var READY = { crouch: 3, fx: 11, fy: -21, bx: 9, by: -21, ffx: 7, fbx: -7 };

  // pixelfx/fx/fire/_lib.js
  function pnoise(x, period, seed = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const a = rand(wrap(i, period), seed), b = rand(wrap(i + 1, period), seed);
    return (a + (b - a) * u) * 2 - 1;
  }
  function noiseFor(D15) {
    if (!D15) return (tt, rate, seed = 0, off2 = 0) => noise(tt * rate + off2, seed);
    return (tt, rate, seed = 0, off2 = 0) => {
      const P2 = Math.max(1, Math.round(rate * D15));
      return pnoise(tt / D15 * P2 + off2, P2, seed);
    };
  }
  function looped(t, D15, count, seed, make, draw17) {
    for (let i = 0; i < count; i++) {
      const r = rng(seed, i), born = r.next() * D15, q = make(r, i);
      for (let age = wrap(t - born, D15); age < q.life; age += D15) draw17(q, age, i);
    }
  }
  var hotFirst = (F) => [...F].reverse();
  var LAYERS = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
  function flameBlade(p2, x, y, ux, uy, len2, w, bend, N2, n, H, layers = LAYERS, jit = 0.5, wob = 1.1) {
    if (len2 < 1) return;
    const nx = -uy, ny = ux;
    for (const [lw, lh, ri] of layers) {
      const L = len2 * lh, c = H[ri];
      for (let r = 0; r <= L; r += 0.5) {
        const u = r / Math.max(1, L);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N2(9, n, r * 0.45) * jit;
        if (half < 0.3) continue;
        const off2 = bend * u * u * lh + N2(4, n + 7, r * 0.2) * u * wob, cx = x + ux * r + nx * off2, cy = y + uy * r + ny * off2;
        for (let q = -half; q <= half; q += 0.5) p2.px(cx + nx * q, cy + ny * q, c);
      }
    }
  }
  function solid(p2, x, y, r, c) {
    if (r < 0.6) return p2.px(x, y, c);
    const cx = p2.toX(x, y), cy = p2.toY(x, y), r2 = r * r;
    for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
      const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
      if (s2 < 0) continue;
      const s = Math.sqrt(s2);
      for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p2.put(sx, sy, c, 1);
    }
  }
  function soft(p2, x, y, r, c, a) {
    if (a <= 4e-3) return;
    if (r < 0.5) return p2.blend(x, y, c, a);
    const cx = p2.toX(x, y), cy = p2.toY(x, y), r2 = r * r;
    for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
      const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
      if (s2 < 0) continue;
      const s = Math.sqrt(s2);
      for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p2.blendPx(sx, sy, c, a);
    }
  }
  function firePuff(p2, x, y, k, size, frac, H, glowK = 0.18, tx = 0, ty = -1) {
    const age = 1 - k, n = H.length, heat = Math.min(0.999, Math.pow(age, 0.62) + frac * 0.1);
    const idx = Math.min(n - 2, Math.floor(heat * (n - 1)));
    const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = H[idx];
    if (idx >= n - 2) return soft(p2, x, y, r, c, Math.min(1, k * 3) * 0.85);
    solid(p2, x, y, r, H[Math.min(n - 1, idx + 2)]);
    if (r > 1.6 && ty > -0.99) solid(p2, x + tx * r * 1.5, y + ty * r * 1.5, r * 0.3, H[Math.min(n - 1, idx + 1)]);
    solid(p2, x - r * 0.16, y - r * 0.22, r * 0.78, c);
    if (r > 1.6) solid(p2, x + tx * r * 0.9, y + ty * r * 0.9, r * 0.42, c);
    if (idx <= 3 && r > 1.8) solid(p2, x - r * 0.28, y - r * 0.34, r * 0.36, H[Math.max(0, idx - 1)]);
    if (idx < 6) p2.glow(x, y, r * 2.4 + 2, c, glowK * k);
  }
  var rampAt2 = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
  function smokePuff(p2, x, y, k, size, col = 0, big = false, aMul = 1) {
    const age = 1 - k;
    const r = size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
    const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58) * aMul;
    const c = col ? mix(col, rampAt2(SMOKE_RAMP, age), age) : rampAt2(SMOKE_RAMP, age * 1.05);
    soft(p2, x, y, r, c, a * 0.45);
    soft(p2, x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
    if (age < 0.5) soft(p2, x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
  }
  function ember(p2, x, y, k, size, cols, ph) {
    if (k < 0.25 && Math.sin(ph) < 0) return;
    const c = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
    if (size >= 2) {
      const rim = k > 0.45 ? cols[2] : cols[3];
      p2.px(x - 1, y, rim), p2.px(x + 1, y, rim), p2.px(x, y - 1, rim), p2.px(x, y + 1, rim);
      p2.px(x, y, c);
      p2.glow(x, y, 8, c, 0.4 * k);
      return;
    }
    p2.px(x, y, c);
    if (size > 1.4) p2.px(x, y + 1, cols[3]);
    p2.glow(x, y, 3 + size, c, 0.35 * k);
  }
  function spark(p2, x, y, vx, vy, k, cols) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(9, 1 + sp * 0.022);
    const head2 = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
    p2.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head2 : cols[cols.length - 1]);
    p2.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head2);
    p2.glow(x, y, 3, head2, 0.45 * k);
  }
  function along(x, v, a, k, t) {
    if (k <= 0) return [x + v * t + 0.5 * a * t * t, v + a * t];
    const e = Math.exp(-k * t), vt = a / k;
    return [x + vt * t + (v - vt) * (1 - e) / k, vt + (v - vt) * e];
  }
  function drift(x, y, vx, vy, t, ax, ay, kx, ky) {
    const X = along(x, vx, ax, kx, t), Y2 = along(y, vy, ay, ky, t);
    return [X[0], Y2[0], X[1], Y2[1]];
  }
  function floorLight(p2, x, y, rx, ry, c, k) {
    if (k <= 4e-3 || rx < 1 || ry < 0.5) return;
    p2.shade(x - rx, y - ry, x + rx, y + ry, (px, py, out) => {
      const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy;
      if (d >= 1) return;
      const f = 1 - Math.sqrt(d);
      out.l = c;
      out.k = f * f * k;
    });
  }
  function simDraw(p2, ps, H, layer) {
    const all = ps.list, rest2 = [], fire = [];
    for (const q of all) (q.k === P.FIRE ? fire : rest2).push(q);
    const puffs = (back) => {
      for (const q of fire) if (q.delay <= 0 && !!(q.flag & PF.BACK) === back) firePuff(p2, q.x, q.y, q.life / q.max, q.size, q.seed % 1, H);
    };
    ps.list = rest2;
    if (layer !== "front") ps.draw(p2, "back"), puffs(true);
    if (layer !== "back") puffs(false), ps.draw(p2, "front");
    ps.list = all;
  }
  var SMOKE1 = hex("#5b5566");

  // pixelfx/fx/fire/fireball.js
  var meta = {
    name: "Fireball",
    desc: "A fireball flying right: a churning white-hot head with a corona of flame, a long torn tail of flame puffs cooling into smoke, embers shed behind.",
    tags: ["fire", "fireball", "projectile", "magic", "directional", "loop"],
    size: [136, 56],
    origin: [112, 28],
    duration: 1.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      radius: 5,
      speed: 120,
      seed: 5
    }
  };
  var D = meta.duration;
  var NL = noiseFor(D);
  var SMOKE12 = hex("#5b5566");
  var BODY = [[30, 4.2, 0], [23, 4.4, -1.6], [22, 4.4, 1.6], [15, 4.6, 0]];
  var CORONA = [[-1.3, 6, 1.1], [-1.8, 8, 1.2], [-2.3, 7, 1.1], [1.3, 6, 1.1], [1.8, 8, 1.2], [2.3, 7, 1.1]];
  function head(p2, H, t, R0, S, hx, hy) {
    const ph = t / D;
    p2.shade(hx - R0 * 2.4, hy - R0 * 1.7, hx + R0 * 1.5, hy + R0 * 1.7, (x, y, out) => {
      x -= hx;
      y -= hy;
      const d = Math.hypot(x, y), th = Math.atan2(y, x), back = Math.max(0, -Math.cos(th)), a = th / TAU;
      const bump = 0.55 * pnoise(a * 9 + ph * 9, 9, S) + 0.35 * pnoise(a * 5 - ph * 10, 5, S + 1);
      const rim = R0 * (1 + 0.55 * back * back) + bump;
      if (d > rim) return;
      const swirl = pnoise(a * 5 - ph * 10 + d * 0.45, 5, S + 2);
      const h = 1 - d / rim + 0.26 * swirl + 0.1 * (1 - back);
      if (rim - d < 1 && back < 0.3) return h > 0.3 ? H[3] : H[5];
      return h > 0.74 ? H[0] : h > 0.58 ? H[1] : h > 0.42 ? H[2] : h > 0.27 ? H[4] : h > 0.13 ? H[5] : H[6];
    });
  }
  function draw(p2, t, o) {
    const F = fit(o.palette, 9), H = hotFirst(F), S = o.seed, R0 = o.radius, V2 = o.speed;
    const N2 = (rate, seed = 0, off2 = 0) => NL(t, rate, seed, off2);
    const GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25), SMOKE = mix(SMOKE12, H[6], 0.3), SPARKS = [H[1], H[2], H[4], H[5]], EMB = [H[1], H[2], H[4], H[6]];
    const hx = N2(3, S + 50) * 0.5, hy = N2(2.5, S + 51) * 0.7;
    const fire = [], smoke = [];
    looped(t, D, 130, S + 100, (r) => {
      const fl2 = r.range(0.22, 0.55), sm = r.chance(0.55), x = -r.range(2, 24);
      return { x, y: r.range(-1, 1) * (R0 - 0.1 * -x), v: V2 * r.range(0.3, 0.6), vy: r.range(-16, 16), fl: fl2, sm, sl: r.range(0.25, 0.45), s: r.range(1.3, 2.9), f: r.next() * 0.5 + 0.5 * (-x / 24), life: fl2 + (sm ? 0.45 : 0) };
    }, (q, age) => {
      const ta = Math.min(age, q.fl), [wx, y, wvx, vy] = drift(0, q.y, q.v, q.vy, ta, 0, -70, 4.5, 3);
      const x = q.x + wx - V2 * ta;
      if (age < q.fl) return fire.push([age, x, y, q]);
      if (!q.sm || age - q.fl > q.sl) return;
      const sa = age - q.fl, [sx, sy] = drift(x, y, wvx - V2, vy * 0.6 - 6, sa, V2 * 2, -30, 2, 1.2);
      smoke.push([sa, sx, sy, q]);
    });
    for (const [sa, x, y, q] of smoke) smokePuff(p2, x, y, 1 - sa / q.sl, q.s * 0.9, SMOKE);
    fire.sort((a, b) => b[0] - a[0]);
    for (const [age, x, y, q] of fire) {
      const u = age / q.fl;
      firePuff(p2, x, y, 1 - u, q.s * (1 + 1.3 * u), q.f, H, 0.07, -0.86, -0.5);
    }
    BODY.forEach(([len2, w, dy], i) => {
      const n = (S * 5 + i) * 17, L = len2 * (0.82 + 0.25 * N2(4, n)) * (1 + 0.3 * Math.max(0, N2(2.4, n + 3)));
      flameBlade(p2, hx + 1, hy + dy * 0.5, -1, dy * 0.02, L, w * R0 / 5, N2(3, n + 5) * 3 + dy, N2, n, H, LAYERS, 0.5, 1.1 + L * 0.05);
    });
    CORONA.forEach(([a, len2, w], i) => {
      const n = (S * 5 + i + 20) * 17, L = len2 * (0.7 + 0.4 * (0.5 + 0.5 * N2(6, n))), ox = Math.cos(a) * R0 * 0.85, oy = Math.sin(a) * R0 * 0.85;
      const dx = Math.cos(a) * 0.55 - 1, dy = Math.sin(a) * 0.55, l = Math.hypot(dx, dy);
      flameBlade(p2, hx + ox, hy + oy, dx / l, dy / l, L, w, -Math.sign(a) * 1.5, N2, n, H, LAYERS);
    });
    head(p2, H, t, R0, S, hx, hy);
    looped(t, D, 26, S + 200, (r) => ({ a: r.range(-2.4, 2.4), v: r.range(30, 70), life: r.range(0.08, 0.18) }), (q, age) => {
      const ca = Math.cos(q.a), sa = Math.sin(q.a), d = R0 * 0.9 + q.v * age, x = hx + ca * d - V2 * 0.4 * age, y = hy + sa * d;
      const k = 1 - age / q.life, L = 1 + 2 * k;
      p2.line(x - ca * L + V2 * 0.02, y - sa * L, x, y, k > 0.5 ? H[1] : H[3]);
      p2.glow(x, y, 3, H[2], 0.4 * k);
    });
    looped(t, D, 30, S + 300, (r) => ({ x: -r.range(2, 16), y: r.range(-3, 3), v: V2 * r.range(0.3, 0.8), vy: r.range(-20, 20), life: r.range(0.25, 0.55), big: r.chance(0.25), ph: r.range(0, 6.3) }), (q, age) => {
      const [wx, y, wvx, vy] = drift(0, q.y, q.v, q.vy, age, 0, 50, 3, 2);
      const x = q.x + wx - V2 * age, k = 1 - age / q.life;
      if (q.big) ember(p2, x, y, k, 2, EMB, age * 40 + q.ph);
      else spark(p2, x, y, wvx - V2, vy, k, SPARKS);
    });
    const fl = 0.85 + 0.15 * N2(9, S + 7);
    p2.glowLine(hx - 6, hy, -50, -2, 12, GLOW, 0.2 * fl);
    p2.glow(hx - 2, hy, 42, GLOW, 0.42 * fl);
    p2.glow(hx, hy, 13, H[1], 0.3 * fl);
  }

  // pixelfx/fx/ice/ice-lance.js
  var ice_lance_exports = {};
  __export(ice_lance_exports, {
    draw: () => draw2,
    meta: () => meta2
  });

  // pixelfx/fx/ice/_lib.js
  function inPoly(pts, x, y) {
    let inside2 = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
    }
    return inside2;
  }
  function centroid(pts) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [x0, y0] = pts[j], [x1, y1] = pts[i], k = x0 * y1 - x1 * y0;
      a += k;
      cx += (x0 + x1) * k;
      cy += (y0 + y1) * k;
    }
    if (Math.abs(a) < 1e-6) {
      const n = pts.length;
      return { x: pts.reduce((s, q) => s + q[0], 0) / n, y: pts.reduce((s, q) => s + q[1], 0) / n, area: 0 };
    }
    return { x: cx / (3 * a), y: cy / (3 * a), area: Math.abs(a) / 2 };
  }
  function splitPoly(pts, x, y, a) {
    const nx = -Math.sin(a), ny = Math.cos(a), side = (q) => (q[0] - x) * nx + (q[1] - y) * ny, L = [], Rt = [];
    for (let i = 0; i < pts.length; i++) {
      const p2 = pts[i], q = pts[(i + 1) % pts.length], sp = side(p2), sq = side(q);
      (sp >= 0 ? L : Rt).push(p2);
      if (sp >= 0 !== sq >= 0) {
        const u = sp / (sp - sq), m = [p2[0] + (q[0] - p2[0]) * u, p2[1] + (q[1] - p2[1]) * u];
        L.push(m);
        Rt.push(m);
      }
    }
    return [L, Rt].filter((s) => s.length >= 3);
  }
  function iceOf(c, C) {
    const n = C.length, l = luma(c);
    return C[clamp(Math.round((l < 0.12 ? 2 : 2 + l * 5.2) * (n - 1) / 7), 1, n - 1)];
  }
  function glassPoly(p2, pts, c, a) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inPoly(pts, x + 0.5, y + 0.5)) p2.blend(x, y, c, a);
  }
  var Panes = class {
    constructor(opts = {}) {
      this.list = [];
      this.ground = opts.ground ?? (() => Infinity);
      this.onLand = opts.onLand ?? null;
      this.onCrumble = opts.onCrumble ?? null;
      this.onSkid = opts.onSkid ?? null;
    }
    add(q) {
      const life = q.life ?? 1;
      this.list.push({ vx: 0, vy: 0, a: 0, va: 0, f: 0, vf: 0, lit: 0.6, g: 1, drag: 0.3, bounce: 0.35, rest: false, brittle: false, ...q, life, max: life });
    }
    get count() {
      return this.list.length;
    }
    /** The pane's corners as drawn: tumbled (squashed across its own width), turned and placed. */
    corners(q) {
      const ca = Math.cos(q.a), sa = Math.sin(q.a), k = Math.cos(q.f);
      return q.pts.map(([x, y]) => {
        const yy = y * k;
        return [q.x + x * ca - yy * sa, q.y + x * sa + yy * ca];
      });
    }
    seat(q) {
      let low = -Infinity;
      for (const c of this.corners(q)) low = Math.max(low, c[1]);
      return low;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const q = this.list[i];
        if ((q.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        const floor2 = this.ground(q.x) - 0.5;
        if (q.rest && q.crumble !== void 0 && (q.restT = (q.restT ?? 0) + dt) > q.crumble) {
          this.onCrumble?.(q);
          this.list.splice(i, 1);
          continue;
        }
        if (q.rest) {
          if (Math.abs(q.vx) > 8) this.onSkid?.(q, q.x, floor2 + 0.5);
          q.x += q.vx * dt;
          q.vx -= q.vx * 7 * dt;
          q.a += q.va * dt;
          q.va -= q.va * 9 * dt;
          q.vf -= q.vf * 9 * dt;
          q.f += q.vf * dt;
          q.y -= this.seat(q) - floor2;
          continue;
        }
        q.vy += GRAVITY * q.g * dt;
        q.vx -= q.vx * q.drag * dt;
        q.vy -= q.vy * q.drag * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.a += q.va * dt;
        q.f += q.vf * dt;
        const low = this.seat(q);
        if (q.g <= 0 || low < floor2 || q.vy <= 0) continue;
        q.y -= low - floor2;
        if (q.vy > 70) q.hits = (q.hits ?? 0) + 1, this.onLand?.(q, q.x, floor2 + 0.5, q.vy);
        if (q.brittle && q.vy > 70 && q.hits >= q.brittle) {
          this.list.splice(i, 1);
          continue;
        }
        if (q.vy > 70 && q.bounce > 0) {
          q.vy = -q.vy * q.bounce;
          q.vx *= 0.75;
          q.va *= 0.6;
          q.vf *= 0.5;
        } else {
          q.rest = true;
          q.vy = 0;
        }
      }
    }
    draw(p2, C) {
      const n = C.length;
      for (const q of this.list) {
        const a = Math.min(1, q.life / 0.35), pts = this.corners(q), k = Math.cos(q.f), face2 = Math.abs(k);
        const lv = q.lit * (0.35 + 0.65 * face2), flash = face2 > 0.97 && !q.rest;
        if (face2 > 0.25) {
          if (q.solid && q.tone !== void 0) {
            p2.poly(pts, flash ? C[n - 1] : C[clamp(Math.round(1 + q.tone * 5 * (0.6 + 0.4 * face2)), 1, n - 2)], a);
          } else if (q.solid) {
            const rr = q.ridge ?? -Math.PI / 2, cr = Math.cos(rr), sr = Math.sin(rr), ca = Math.cos(q.a), sa = Math.sin(q.a);
            const rx = cr * ca - sr * k * sa, ry = cr * sa + sr * k * ca;
            let nx = -ry, ny = rx;
            if (nx * -0.55 + ny * -0.84 < 0) nx = -nx, ny = -ny;
            const lit = flash ? C[n - 1] : C[clamp(Math.round(3 + lv * 3), 3, n - 2)], deep = C[clamp(Math.round(1 + lv * 2), 1, 3)];
            p2.poly(pts, (x, y) => {
              const d = (x - q.x) * nx + (y - q.y) * ny;
              return d > 0.6 ? lit : d > -0.6 ? C[n - 2] : deep;
            }, a);
          } else glassPoly(p2, pts, flash ? C[n - 1] : C[clamp(Math.round(3 + lv * 3), 3, n - 2)], (0.3 + 0.35 * lv + (flash ? 0.3 : 0)) * a);
        }
        let cx = 0, cy = 0, top = 0;
        for (const [x, y] of pts) cx += x, cy += y;
        cx /= pts.length;
        cy /= pts.length;
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
          let nx = y1 - y0, ny = x0 - x1;
          if (nx * ((x0 + x1) / 2 - cx) + ny * ((y0 + y1) / 2 - cy) < 0) nx = -nx, ny = -ny;
          const l = Math.hypot(nx, ny) || 1, lit = (-nx * 0.55 - ny * 0.84) / l;
          p2.line(x0, y0, x1, y1, face2 < 0.25 || lit > 0.35 ? C[n - 1] : lit > -0.25 ? C[n - 2] : q.solid ? C[1] : C[Math.max(2, n - 4)], a);
          if (pts[i][1] < pts[top][1]) top = i;
        }
        if (face2 > 0.7) p2.dot(pts[top][0], pts[top][1], WHITE, a);
        p2.glow(cx, cy, 5, C[n - 3], (flash ? 0.5 : 0.14) * a);
      }
    }
  };
  function blade2(p2, bx, by, tx, ty, w, C, opts = {}) {
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy);
    if (L < 1.5 || w < 0.5) return;
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, a = opts.a ?? 1, dim = opts.dim ?? 0, jag = opts.jag ?? -1, glint = opts.glint ?? -1;
    const K2 = (i) => C[clamp(i - dim, 0, C.length - 1)], hw = w / 2;
    const left = (u) => hw * (1 - u) + 0.35, right = (u) => hw * (1 - u) * (jag >= 0 && u > jag ? 0.55 : 1) + 0.35, ridge = (u) => -w * 0.12 * (1 - u);
    const pad = hw + 2;
    p2.shade(Math.min(bx, tx) - pad, Math.min(by, ty) - pad, Math.max(bx, tx) + pad, Math.max(by, ty), (x, y, o) => {
      const rx = x - bx, ry = y - by, u = (rx * ux + ry * uy) / L, s = rx * nx + ry * ny;
      if (u < 0) return;
      const l = left(Math.min(u, 1)), r = right(Math.min(u, 1));
      if (u > 1 || s < -l || s > r) {
        const over = u > 1 ? (u - 1) * L : 0, out = Math.max(over, s < -l ? -l - s : s - r);
        if (out < 1 && u < 1 + 1 / L) {
          o.c = K2(0);
          o.a = a;
        }
        return;
      }
      o.a = a;
      if (opts.white) return o.c = WHITE;
      const rd = ridge(u);
      let c;
      if (u > 0.88) c = WHITE;
      else if (Math.abs(s - rd) < 0.55) c = K2(6);
      else if (s < rd) c = s + l < 1 ? K2(6) : (s + l) / Math.max(1, rd + l) > 0.55 ? K2(5) : K2(4);
      else c = r - s < 1.1 ? K2(1) : (s - rd) / Math.max(1, r - rd) > 0.5 ? K2(2) : K2(3);
      if (jag >= 0 && Math.abs(u - jag) * L < 0.8 && s > rd) c = K2(6);
      else if (s < rd && c !== K2(6) && (Math.floor(x) * 73856093 ^ Math.floor(y) * 19349663) % 997 < 30) c = K2(7);
      if (glint >= 0 && s <= rd + 0.6) {
        const g = Math.abs(u - glint) * L;
        if (g < 0.8) c = WHITE;
        else if (g < 1.8) c = K2(6);
      }
      o.c = c;
    });
  }
  function endBy(t, D15, ...systems) {
    const left = Math.max(1e-3, D15 - 0.05 - t);
    for (const sys of systems) for (const q of sys.list) if (q.life > left) q.life = left;
  }
  function fractures(R5, inside2, x, y, n, opts = {}) {
    const out = [], step = opts.step ?? [1.6, 2.6], len2 = opts.len ?? 18, fork = opts.fork ?? 0.16, a0 = opts.a0 ?? R5.range(0, TAU), spread = opts.spread ?? TAU;
    const walk2 = (x2, y2, d, a, len3, depth) => {
      const pts = [[x2, y2, d]];
      for (let s = 0; s < len3; s++) {
        a += R5.range(-0.55, 0.55);
        const st = R5.range(step[0], step[1]), nx = x2 + Math.cos(a) * st, ny = y2 + Math.sin(a) * st;
        if (!inside2(nx, ny)) break;
        x2 = nx, y2 = ny, d += st;
        pts.push([x2, y2, d]);
        if (depth < 2 && pts.length > 2 && R5.chance(fork)) walk2(x2, y2, d, a + R5.sign() * R5.range(0.6, 1.2), Math.ceil(len3 * 0.5), depth + 1);
      }
      if (pts.length > 1) out.push(pts);
    };
    for (let i = 0; i < n; i++) walk2(x, y, 0, a0 + i / n * spread + R5.range(-0.3, 0.3) * Math.min(1, spread / TAU), len2, 0);
    return out;
  }
  function drawFractures(p2, cracks, reach, C, opts = {}) {
    const n = C.length, ox = opts.ox ?? 0, oy = opts.oy ?? 0, hot = opts.hot ?? true, a = opts.a ?? 1;
    const seg2 = (pts, i) => {
      const [x0, y0, d0] = pts[i - 1], [x1, y1, d1] = pts[i];
      if (d0 >= reach) return null;
      const u = Math.min(1, (reach - d0) / Math.max(0.01, d1 - d0));
      return [x0 + ox, y0 + oy, x0 + ox + (x1 - x0) * u, y0 + oy + (y1 - y0) * u, reach - d1 < 3];
    };
    for (const pts of cracks)
      for (let i = 1; i < pts.length; i++) {
        const s = seg2(pts, i);
        if (!s) break;
        p2.line(s[0], s[1] + 1, s[2], s[3] + 1, C[Math.min(2, n - 1)], a);
      }
    for (const pts of cracks)
      for (let i = 1; i < pts.length; i++) {
        const s = seg2(pts, i);
        if (!s) break;
        const tip = hot && s[4];
        p2.line(s[0], s[1], s[2], s[3], tip ? WHITE : C[n - 2], a);
        if (tip) p2.glow(s[2], s[3], 5, C[n - 3], 0.5 * a);
        else if (i % 2) p2.glow(s[2], s[3], 3, C[n - 3], 0.18 * a);
      }
  }

  // pixelfx/fx/ice/ice-lance.js
  var meta2 = {
    name: "Ice lance",
    desc: "A faceted ice spear flying right: a light pulse runs through its core, rings of cold air shear off the tip, frost peels off into a wake and crystals shed behind it.",
    tags: ["ice", "lance", "spear", "projectile", "directional", "magic", "loop"],
    size: [176, 64],
    origin: [146, 32],
    duration: 0.8,
    loop: true,
    fps: 30,
    bg: "dark",
    options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], length: 40, seed: 13 }
  };
  function spear(p2, C, L, pulse, glint) {
    const T2 = 16, H = 3.5;
    const half = (x) => x > -T2 ? H * (-x / T2) + 0.3 : x < -L + 3 ? H * (0.7 + 0.3 * ((x + L) / 3)) : H;
    p2.shade(-L - 1, -H - 2, 1, H + 2, (x, y, o) => {
      if (x > 0 || x < -L) return;
      const h = half(x);
      if (Math.abs(y) > h + 0.5) {
        if (Math.abs(y) < h + 1.5) o.c = C[1];
        return;
      }
      const v = y / Math.max(0.5, h);
      if (x > -1.5) return o.c = WHITE;
      if (v > -0.3 && v < 0.35 && Math.abs(x - pulse) < 2.5) return o.c = WHITE;
      if (v < -0.3 && Math.abs(x - glint) < 1) return o.c = WHITE;
      o.c = v < -0.72 ? WHITE : v < -0.36 ? C[6] : v < -0.18 ? C[7] : v < 0.38 ? C[4] : v < 0.78 ? C[2] : C[1];
    });
  }
  function draw2(p2, t, o) {
    const C = fit(o.palette, 8), D15 = meta2.duration, S = o.seed, L = o.length, ph = t / D15;
    p2.each(-L - 100, -12, -L + 4, 12, (x, y, sx, sy) => {
      const u = (-L + 4 - x) / 104, w = 4.5 * (1 - u) ** 0.7 + 0.5 + 1.5 * Math.sin(u * 9 - ph * TAU * 2) * u, v = Math.abs(y) / w;
      if (v >= 1) return;
      const a = (1 - v * v) * (1 - u) ** 1.4;
      if (a < 0.04) return;
      p2.blendPx(sx, sy, v < 0.25 && u < 0.4 ? C[6] : v < 0.6 ? C[5] : C[4], a * 0.7);
      if (a > 0.3) p2.add(sx, sy, C[5], 0.12 * a);
    });
    p2.glowLine(-L - 60, 0, 0, 0, 14, C[4], 0.22);
    cycle(t, D15, 14, S, (g) => g.range(0.35, 0.55), (age, life, r) => {
      const x0 = r.range(-L + 2, -8), [x, y] = fly(x0, r.range(-2.5, 2.5), -r.range(150, 230), r.sign() * r.range(8, 30), age, 0, 2.2);
      const k = age / life, rad2 = 1.2 + 5.5 * k, a = 0.5 * (1 - k) ** 1.3;
      p2.disc(x, y, rad2, k < 0.3 ? C[6] : C[5], (d) => a * (1 - d * d));
      p2.glow(x, y, rad2 * 1.6, C[4], 0.1 * (1 - k));
    });
    cycle(t, D15, 9, S + 1, (g) => g.range(0.4, 0.6), (age, life, r) => {
      const [x, y] = fly(r.range(-L, -6), r.range(-3, 3), -r.range(170, 260), r.range(-35, 35), age, 60, 1.2);
      const k = age / life, a = r.range(0, TAU) + age * r.range(10, 18) * r.sign(), l = r.range(1.2, 2.2), ca = Math.cos(a), sa = Math.sin(a);
      if (k > 0.85 && age * 30 % 2 < 1) return;
      p2.line(x - ca * l, y - sa * l, x + ca * l, y + sa * l, C[5]);
      p2.px(x + ca * l, y + sa * l, WHITE);
      if (Math.cos(a * 2) > 0.9) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p2.px(x + dx, y + dy, C[6]);
        p2.glow(x, y, 6, C[5], 0.45);
      }
    });
    cycle(t, D15, 12, S + 2, (g) => g.range(0.16, 0.26), (age, life, r) => {
      const y = r.sign() * r.range(4, 13), x = r.range(-20, 0) - age * r.range(280, 380), l = r.range(6, 16), k = age / life;
      p2.line(x, y, x + l, y, (u) => u > 0.7 ? C[6] : C[4], (u) => u * (1 - k) * 1.4);
    });
    for (let i = 0; i < 3; i++) {
      const q = (ph * 3 + i / 3) % 1, x = -4 - q * (L + 20), ry = 4.5 + q * 8, rx = 1.2 + q * 2.6;
      if (q > 0.8) continue;
      for (let k = 0; k < 40; k++) {
        const an = k / 40 * TAU, px = x + Math.cos(an) * rx, py = Math.sin(an) * ry;
        if (Math.abs(py) < 4.6 && px > -L - 2) continue;
        p2.px(px, py, Math.cos(an) > 0 ? q < 0.35 ? WHITE : C[6] : q < 0.4 ? C[5] : C[4]);
      }
      p2.glowRing(x, 0, ry * 0.75, 3, C[5], 0.14 * (1 - q));
    }
    for (const [dy, l, w] of [[-1, 10, 4], [1, 9, 4], [-0.2, 6, 3]]) blade2(p2, -L + 3, dy * 1.5, -L + 3 - l, dy * (2 + l * 0.5), w, C);
    const pulse = -L + ph * 2 % 1 * (L + 6), glint = -((ph * 2 + 0.5) % 1) * L * 1.2;
    spear(p2, C, L, pulse, glint);
    p2.glowLine(-L, 0, 0, 0, 10, C[4], 0.1);
    p2.glow(pulse, 0, 8, C[6], 0.3);
    p2.glow(0, 0, 8, WHITE, 0.4);
    p2.glow(-L * 0.4, 0, 30, C[3], 0.16);
  }

  // pixelfx/fx/lightning/chain-lightning.js
  var chain_lightning_exports = {};
  __export(chain_lightning_exports, {
    act: () => act,
    create: () => create,
    meta: () => meta3
  });

  // pixelfx/fx/lightning/_lib.js
  var VOLT = ["#120a33", "#2a1b78", "#4630c0", "#5a62f0", "#58a6ff", "#9ed8ff", "#e4f6ff", "#ffffff"];
  var PLASMA = ["#ffffff", "#c8f8ff", "#7ff3ff", "#1ab8e6"];
  var SOOT = hex("#110c16");
  var SOOT2 = hex("#1c1522");
  function zigzag(R5, x0, y0, x1, y1, jag = 0.32, forks = 0.35, w = 1, depth = 0) {
    const out = { paths: [] }, L = Math.hypot(x1 - x0, y1 - y0);
    let pts = [[x0, y0], [x1, y1]], off2 = L * jag;
    while (pts.length < 2 + L / 3) {
      const nxt = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, o = R5.range(-off2, off2);
        nxt.push([(ax + bx) / 2 + -(by - ay) / l * o, (ay + by) / 2 + (bx - ax) / l * o], [bx, by]);
      }
      pts = nxt;
      off2 *= 0.52;
    }
    out.paths.push({ pts, w });
    if (depth < 2) {
      for (let i = 2; i < pts.length - 3; i++)
        if (R5.chance(forks / (1 + depth) / Math.max(4, pts.length / 6))) {
          const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 3)];
          const a = Math.atan2(by - ay, bx - ax) + R5.sign() * R5.range(0.35, 0.9), l = (L - i / pts.length * L) * R5.range(0.25, 0.55);
          out.paths.push(...zigzag(R5, ax, ay, ax + Math.cos(a) * l, ay + Math.sin(a) * l, jag * 1.1, forks, w * 0.55, depth + 1).paths);
        }
    }
    return out;
  }
  function bowed(R5, x0, y0, x1, y1, bow, jag = 0.22, forks = 0.4) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    const mx = (x0 + x1) / 2 + nx * bow + R5.range(-2, 2), my = (y0 + y1) / 2 + ny * bow;
    const a = zigzag(R5, x0, y0, mx, my, jag, forks), b = zigzag(R5, mx, my, x1, y1, jag, forks);
    return { paths: [{ pts: [...a.paths[0].pts, ...b.paths[0].pts.slice(1)], w: 1 }, ...a.paths.slice(1), ...b.paths.slice(1)] };
  }
  var N = 1024;
  var HALF = 512;
  var GRID = new Uint8Array(N * N);
  var HIT = [];
  function mark(x, y, lvl) {
    const X = Math.floor(x) + HALF, Y2 = Math.floor(y) + HALF;
    if (X < 0 || Y2 < 0 || X >= N || Y2 >= N) return;
    const i = Y2 * N + X, v = GRID[i];
    if (!v) HIT.push(i);
    if (lvl > v) GRID[i] = lvl;
  }
  function stamp(x, y, r, lvl) {
    if (r <= 0.5) return mark(Math.round(x), Math.round(y), lvl);
    const r2 = r * r;
    for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
      const dy = py + 0.5 - y;
      for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
        const dx = px + 0.5 - x;
        if (dx * dx + dy * dy <= r2) mark(px, py, lvl);
      }
    }
  }
  function flush(p2, cols, alphas) {
    for (const i of HIT) {
      const v = GRID[i];
      GRID[i] = 0;
      const x = i % N - HALF, y = (i / N | 0) - HALF, a = alphas ? alphas[v - 1] : 1;
      if (a >= 1) p2.px(x, y, cols[v - 1]);
      else if (a > 0) p2.dot(x, y, cols[v - 1], a);
    }
    HIT.length = 0;
  }
  var walk = (pts, fn) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.max(1, Math.hypot(bx - ax, by - ay));
      for (let d = 0; d <= l; d += 0.5) fn(ax + (bx - ax) * d / l, ay + (by - ay) * d / l, i);
    }
  };
  function stroke(p2, b, k, C, s = 1, o = {}) {
    if (k <= 0.02) return;
    const lk = o.light ?? 0.5;
    for (const q of b.paths) {
      const trunk = q.w >= 1;
      if (!trunk && k < 0.5) continue;
      const rh = (trunk ? k > 0.6 ? 2.1 : 1.6 : 1.1) * s, rb = (trunk ? k > 0.6 ? 1.3 : 0.8 : 0.5) * s;
      const pts = o.upTo !== void 0 && trunk ? q.pts.slice(0, Math.max(2, Math.ceil(q.pts.length * o.upTo))) : q.pts;
      walk(pts, (x, y) => {
        stamp(x, y, rh, 1);
        stamp(x, y, rb, trunk ? 3 : 2);
        if (trunk && k > 0.3) o.core ? stamp(x, y, o.core, 4) : mark(x, y, 4);
      });
      for (let i = 0; i < pts.length - 1; i += 3) if (o.minY === void 0 || pts[i][1] > o.minY) p2.glow(pts[i][0], pts[i][1], (trunk ? 14 : 7) * s, C[4], lk * k * q.w);
    }
    const a = o.a ?? 1;
    flush(p2, o.hero ? [C[3], C[6], C[7], C[7]] : [C[2], C[4], C[5], C[7]], [a, a, a, a]);
  }
  function crackle(p2, b, k, C, glowK = 0.5, a = 1) {
    if (k <= 0.02) return;
    for (const q of b.paths) {
      const thick = q.w >= 1;
      walk(q.pts, (x, y) => {
        if (k > 0.45 && thick) for (const [dx, dy] of CROSS2) mark(x + dx * 1.5, y + dy * 1.5, 1);
        if (k > 0.25 && (thick || q.w > 0.4)) mark(x + 1, y, 2), mark(x, y + 1, 2);
        mark(x, y, thick && k > 0.3 ? 4 : 3);
      });
      for (let i = 0; i < q.pts.length - 1; i += 3) p2.glow(q.pts[i][0], q.pts[i][1], (thick ? 9 : 5) * (0.5 + k * 0.5), C[4], glowK * k * q.w);
    }
    flush(p2, [C[3], C[5], C[5], C[7]], [Math.min(1, (k - 0.45) * 1.6) * a, a, a, a]);
  }
  var CROSS2 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function trace(p2, pts, c, a = 1, from = 0, to = pts.length - 1) {
    for (let i = Math.max(0, from); i < Math.min(to, pts.length - 1); i++) p2.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, a);
  }
  function scorch(p2, cx, cy, rx, T0, fade = 1, ry = Math.max(2.5, rx * 0.12)) {
    if (fade <= 0) return;
    for (let y = Math.floor(cy); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const n = rand(x, y, 41), T2 = T0 * (1.25 - d) - n * 0.35;
        if (T2 > 0.06) {
          const c = FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T2)) * (FIRE_RAMP.length - 1)))];
          p2.dot(x, y, c, fade);
          if ((x & 3) === 0) p2.glow(x + 0.5, y, 6, c, 0.18 * T2 * fade);
        } else p2.dot(x, y, d < 0.5 ? SOOT : SOOT2, (d < 0.95 - n * 0.3 ? 1 : 1 - d) * fade);
      }
  }

  // pixelfx/fx/lightning/chain-lightning.js
  var meta3 = {
    name: "Chain lightning",
    desc: "A bolt leaps from the caster's hand through three targets in turn; each flashes, sparks and grounds itself to the floor while the arcs between them flicker, then the chain snaps.",
    tags: ["lightning", "electric", "chain", "spell", "combat", "directional", "one-shot"],
    size: [248, 104],
    origin: [40, 82],
    duration: 1.8,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: VOLT, sparks: PLASMA, seed: 3 }
  };
  var AIM = { ...READY, x: -6, crouch: 4, lean: 4, fx: 16, fy: -16, bx: -6, by: -23, ffx: 11, fbx: -9 };
  var BACK = { ...READY, x: -6, crouch: 4, lean: -3, fx: -5, fy: -32, bx: 8, by: -24, armsFront: true, ffx: 9, fbx: -7 };
  var zap = (at7, t, stop = 0.03) => ({ t, at: at7, stop, push: 1.2, straw: 6, skin: "shock", shiver: 0.7, y: -22 });
  var act = {
    targets: [{ x: 58 }, { x: 104 }, { x: 150 }],
    poses: [
      [-0.46, { ...READY, x: -6 }],
      [-0.22, BACK],
      [0, { ...BACK, crouch: 5 }],
      [0.04, AIM, "snap"],
      [0.7, { ...AIM, crouch: 3 }],
      [1.35, { ...AIM, crouch: 3, fy: -18 }],
      [1.8, { ...READY, x: -6 }]
    ],
    hits: [
      zap(0, 0.05),
      zap(1, 0.14),
      { ...zap(2, 0.23, 0.07), shake: 0.14, amp: 1 },
      { t: 1.35, push: 0, straw: 0, flash: 0, skin: null }
    ]
  };
  var HAND = [10, -16];
  var HOPS = [[58, -22], [104, -30], [150, -19]];
  var WIND = 0.12;
  var LEAP = 0.05;
  var GAP = 0.075;
  var HOLD = 0.78;
  var BREAK = 0.16;
  var ASH = hex("#5b5566");
  var on = (i) => WIND + i * GAP + LEAP;
  var off = (i) => HOLD + i * 0.05;
  function level(i, t) {
    const a = t - on(i);
    if (a < 0) return 0;
    const hum = a < 0.1 ? [1, 0.55, 1][Math.floor(a * 30)] ?? 1 : 0.78 + 0.22 * Math.sin(t * 61 + i) * Math.sin(t * 23 + i * 2);
    const b = t - off(i);
    return b < 0 ? hum : b < BREAK ? hum * (1 - b / BREAK) * (Math.floor(b * 60) % 3 === 1 ? 0.5 : 1) : 0;
  }
  function create(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: o.sparks }), hot = new Particles({ rng: R5, ground: floor2 }), lights = new Lights();
    const pts = [HAND, ...HOPS], hit = HOPS.map(() => false), popped = HOPS.map(() => false);
    const ground = HOPS.map(([x]) => x + R5.range(-5, 5));
    let t = 0;
    const shape4 = (i, f, salt = 0) => {
      const r = rng(o.seed, 31 + salt, i, f), [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0);
      return bowed(r, x0, y0, x1, y1, -L * r.range(0.05, 0.15), 0.2, 0.08);
    };
    return {
      update(dt) {
        t += dt;
        if (t < WIND && R5.chance(70 * dt)) {
          const a = R5.range(0, TAU), d = R5.range(10, 24), T2 = R5.range(0.06, 0.1), v = d * 3 / (Math.exp(3 * T2) - 1);
          ps.spawn(P.STREAK, HAND[0] + Math.cos(a) * d, HAND[1] + Math.sin(a) * d, -Math.cos(a) * v, -Math.sin(a) * v, T2, R5.chance(0.5) ? C[6] : C[5]);
        }
        for (const [i, [x, y]] of HOPS.entries()) {
          if (!hit[i] && t >= on(i)) {
            hit[i] = true;
            const [px, py] = pts[i], dir = Math.atan2(y - py, x - px);
            lights.add(x, y, 56, C[4], 0.85, 0.22);
            lights.add(x, y, 16, WHITE, 0.7, 0.08);
            if (i === 0) lights.add(HAND[0], HAND[1], 40, C[4], 0.6, 0.15);
            for (let j = 0; j < 18; j++) {
              const a = R5.chance(0.6) ? dir + R5.range(-1.1, 1.1) : R5.range(0, TAU), sp = R5.range(70, 230);
              ps.spawn(P.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, R5.range(0.15, 0.4));
            }
            for (let j = 0; j < 5; j++) hot.spawn(P.SPARK, x + R5.range(-2, 2), y + 2, R5.range(-50, 50), R5.range(-60, 20), R5.range(0.5, 0.9));
            ps.spawn(P.STAR, x + R5.range(-4, 4), y - R5.range(3, 7), 0, -6, R5.range(0.25, 0.4), C[6], R5.range(1.5, 2.5));
            for (let j = 0; j < 2; j++) ps.spawn(P.SMOKE, x + R5.range(-4, 4), y + R5.range(-2, 3), R5.range(-6, 6), -R5.range(8, 16), R5.range(0.7, 1), mix(ASH, C[2], 0.35), R5.range(2, 3.5), R5.range(0.1, 0.25));
          }
          if (hit[i] && t < off(i)) {
            if (R5.chance(9 * dt)) {
              const u = R5.next(), [x0, y0] = pts[i];
              ps.spawn(P.SPARK, lerp(x0, x, u), lerp(y0, y, u) - 2, R5.range(-60, 60), R5.range(-90, 20), R5.range(0.1, 0.25));
            }
            if (R5.chance(7 * dt)) ps.spawn(P.SPARK, ground[i], -1, R5.range(-70, 70), -R5.range(40, 140), R5.range(0.12, 0.3));
            if (R5.chance(2 * dt)) hot.spawn(P.SPARK, x + R5.range(-3, 3), y + 3, R5.range(-30, 30), R5.range(-30, 10), R5.range(0.5, 0.8));
          }
          if (!popped[i] && t >= off(i) + BREAK) {
            popped[i] = true;
            for (let j = 0; j < 7; j++) {
              const a = R5.range(0, TAU), sp = R5.range(40, 140);
              ps.spawn(P.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 30, R5.range(0.12, 0.3));
            }
            ps.spawn(P.SMOKE, x, y, R5.range(-4, 4), -R5.range(10, 16), R5.range(0.55, 0.7), mix(ASH, C[2], 0.35), R5.range(2.5, 3.5));
            lights.add(x, y, 30, C[4], 0.5, 0.12);
          }
        }
        ps.update(dt);
        hot.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        for (const [i] of HOPS.entries()) {
          const a = t - on(i);
          if (a < 0) continue;
          const T0 = Math.min(1, a / 0.2) * Math.pow(clamp(1 - (t - off(i)) / 0.7), 1.3) * 0.9;
          scorch(p2, ground[i], 0, 7, T0, 1 - smooth(1.35, 1.75, t));
        }
        ps.draw(p2, "back");
        hot.draw(p2, "back");
      },
      draw(p2) {
        const f = Math.floor(t * 30 + 1e-4), f2 = f >> 1;
        const kh = t < WIND ? t / WIND : level(0, t);
        if (kh > 0.02) {
          const r = (1.2 + 1.6 * kh + Math.sin(t * 53) * 0.4) * Math.min(1, kh * 1.5);
          p2.circle(HAND[0], HAND[1], r + 1.2, C[4]);
          p2.circle(HAND[0], HAND[1], r, C[6]);
          p2.circle(HAND[0], HAND[1], r * 0.5, WHITE);
          p2.glow(HAND[0], HAND[1], 18, C[4], 0.6 * kh);
          if (t > WIND * 0.5) {
            const r2 = rng(o.seed, 5, f), a = r2.range(0, TAU), d = r2.range(4, 8);
            crackle(p2, zigzag(r2, HAND[0], HAND[1], HAND[0] + Math.cos(a) * d, HAND[1] + Math.sin(a) * d, 0.4, 0.3), 0.6 * kh, C, 0.3);
          }
        }
        for (const [i, [x, y]] of HOPS.entries()) {
          const t0 = WIND + i * GAP, [x0, y0] = pts[i];
          if (t >= t0 && t < on(i)) {
            const u = ease.outQuad((t - t0) / LEAP), b = shape4(i, -1), trunk = { paths: [b.paths[0]] };
            stroke(p2, trunk, 1, C, 0.75, { upTo: u });
            const tp = b.paths[0].pts, [hx, hy] = tp[Math.min(tp.length - 1, Math.floor(u * (tp.length - 1)))];
            p2.circle(hx, hy, 2, WHITE);
            p2.glow(hx, hy, 16, C[5], 0.7);
          }
          const k = level(i, t);
          if (k > 0) {
            stroke(p2, shape4(i, f2), k, C, 0.75);
          } else if (t >= off(i) + BREAK && t < off(i) + BREAK + 0.35) {
            const g = 1 - (t - off(i) - BREAK) / 0.35, b = shape4(i, Math.floor((off(i) + BREAK) * 15));
            trace(p2, b.paths[0].pts, g > 0.5 ? C[4] : C[2], g * 0.9);
          }
          const a = t - on(i);
          if (a >= 0 && a < 0.09) {
            const q = a / 0.09;
            p2.circle(x, y, 6 * (1 - q) + 1.5, C[5]);
            p2.circle(x, y, 5 * (1 - q), WHITE);
            sparkle(p2, x, y, Math.round(10 * (1 - q)), C[6], C[4], 0.6);
          }
          if (k > 0.05) {
            const r = (2.6 + Math.sin(t * 47 + i) * 0.7) * k;
            p2.circle(x, y, r + 1.5, C[2]);
            p2.circle(x, y, r + 0.7, C[5]);
            p2.circle(x, y, r * 0.6, WHITE);
            p2.glow(x, y, 26, C[4], 0.6 * k);
            p2.glow(x, y, 8, C[6], 0.5 * k);
            const r2 = rng(o.seed, 11, i, f);
            for (let j = 0; j < (t - on(i) < 0.12 ? 2 : 1); j++) {
              const a0 = r2.range(0, TAU), a1 = a0 + r2.sign() * r2.range(0.5, 1), d0 = r2.range(4, 6), d1 = r2.range(5, 8);
              crackle(p2, zigzag(r2, x + Math.cos(a0) * d0, y + Math.sin(a0) * d0, x + Math.cos(a1) * d1, y + Math.sin(a1) * d1, 0.35, 0), r2.range(0.45, 0.7) * k, C, 0.25);
            }
            if (r2.next() < 0.3 * k) {
              const gx = ground[i] + r2.range(-3, 3);
              crackle(p2, zigzag(r2, x + r2.range(-2, 2), y + 3, gx, -0.5, 0.3, 0.35), 0.75 * k, C, 0.35);
              p2.glow(gx, -1, 12, C[5], 0.5 * k);
              p2.px(gx, -1, WHITE);
            }
          }
        }
        ps.draw(p2, "front");
        hot.draw(p2, "front");
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/shadow/black-hole.js
  var black_hole_exports = {};
  __export(black_hole_exports, {
    draw: () => draw3,
    drawBack: () => drawBack,
    meta: () => meta4
  });

  // pixelfx/fx/shadow/_lib.js
  var VOID = ["#06040b", "#150c26", "#2a1150", "#461a84", "#6f2cc0", "#9d5cec", "#cfa6ff", "#f6eaff"];
  function unlight(p2, x0, y0, x1, y1, dark, keep = 0) {
    const L = p2.L, w = p2.w, ox = p2.ox, oy = p2.oy;
    p2.each(x0, y0, x1, y1, (x, y, sx, sy) => {
      if (!dark(x, y)) return;
      const i = (sy - oy) * w + (sx - ox), d = L[i];
      if (!d) return;
      if (keep <= 0) L[i] = 0;
      else L[i] = 255 << 24 | (d >>> 16 & 255) * keep << 16 | (d >>> 8 & 255) * keep << 8 | (d & 255) * keep;
    });
  }
  function annulus(x, y, r0, r1, fn) {
    const r02 = r0 > 0 ? r0 * r0 : -1, r12 = r1 * r1;
    for (let py = Math.floor(y - r1); py <= Math.ceil(y + r1); py++) {
      const cy = py + 0.5, dy = cy - y, dy2 = dy * dy;
      if (dy2 >= r12) continue;
      const xo = Math.sqrt(r12 - dy2), xi = dy2 < r02 ? Math.sqrt(r02 - dy2) : 0;
      for (let px = Math.floor(x - xo), x1 = Math.ceil(x + xo); px <= x1; px++) {
        const cx = px + 0.5, dx = cx - x;
        if (xi > 0 && dx > -xi && dx < xi) {
          px = Math.max(px, Math.floor(x + xi) - 1);
          continue;
        }
        const d2 = dx * dx + dy2;
        if (d2 < r12 && d2 >= r02) fn(cx, cy, Math.sqrt(d2));
      }
    }
  }
  function halo(p2, x, y, r0, r1, c, k) {
    if (r1 <= r0 || k <= 4e-3) return;
    const col = hex(c), w = r1 - r0;
    annulus(x, y, Math.max(0, r0), r1, (cx, cy, d) => {
      const f = 1 - (d - r0) / w;
      p2.light(cx, cy, col, f * f * k);
    });
  }

  // pixelfx/fx/shadow/black-hole.js
  var meta4 = {
    name: "Black hole",
    desc: "A tilted disk of banded rings turns round a black hole, its far side bent up over the top and under the bottom; debris spirals in, stretches and is swallowed.",
    tags: ["shadow", "black-hole", "void", "space", "gravity", "dark", "magic", "loop"],
    size: [184, 132],
    origin: [92, 124],
    duration: 4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: VOID, rock: ["#120d1c", "#2e2440", "#544468", "#857399"], seed: 4 }
  };
  var Y = -70;
  var RS = 13.5;
  var E = 17.5;
  var SI = 0.25;
  var SI_ARCH = 0.46;
  var TILT = -0.14;
  var D2 = 4;
  var CT = Math.cos(TILT);
  var ST = Math.sin(TILT);
  var BANDS = [
    { r0: 18, r1: 24, n: 5, hot: 1.35, k: 0.3 },
    { r0: 26, r1: 34, n: 3, hot: 0.92, k: 1.9 },
    { r0: 35.5, r1: 46, n: 2, hot: 0.64, k: 3.7 },
    { r0: 47.5, r1: 60, n: 1, hot: 0.42, k: 5.2 }
  ];
  var ROUT = 60;
  var BAYER2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var ICE = hex("#e4f7ff");
  function disk(X, Z, t) {
    const rho = Math.sqrt(X * X + Z * Z);
    for (const b of BANDS) {
      if (rho < b.r0 || rho > b.r1) continue;
      const w = (rho - b.r0) / (b.r1 - b.r0), ph = Math.atan2(Z, X) - TAU * b.n * t / D2;
      const streak2 = 0.62 + 0.22 * Math.cos(7 * ph + rho * 0.8 + b.k) + 0.16 * Math.cos(13 * ph - rho * 1.6 + b.k * 2);
      const lane = 0.72 + 0.28 * Math.cos(rho * 2.3 + b.k);
      const edge = smooth(0, 0.18, w) * (1 - smooth(0.78, 1, w));
      return { I: b.hot * streak2 * lane * (0.35 + 0.65 * edge), dop: -X / rho };
    }
    return null;
  }
  function hole(p2, C, t, pulse) {
    const RAMP2 = [C[1], C[2], C[3], C[4], C[5], C[6], C[7], WHITE], n = RAMP2.length;
    const W3 = ROUT + 2, H = 42;
    p2.shade(-W3, Y - H, W3, Y + H, (x, y, out) => {
      const dx = x, dy = y - Y, u = dx * CT + dy * ST, v = -dx * ST + dy * CT, r = Math.sqrt(u * u + v * v);
      let s = null;
      if (v > 0) s = disk(u, -v / SI, t);
      if (!s && r > RS) {
        const k = 1 - E * E / (r * r), bu = u * k, bv = v * k, si = k > 0 ? SI_ARCH : SI;
        if (-bv / si > 0) s = disk(bu, -bv / si, t);
      }
      if (!s || s.I < 0.06) {
        if (r < RS - 0.4) return C[0];
        if (r < RS + 0.7) {
          const a = Math.atan2(v, u), f2 = 0.5 + 0.5 * Math.cos(3 * a + TAU * 2 * t / D2) + pulse * 0.4;
          out.k = 0.3;
          return f2 > 0.55 ? WHITE : C[7];
        }
        return;
      }
      const I = s.I * 1.3 * (1 + 0.55 * s.dop) * (1 + 0.25 * pulse), f = clamp(I) * (n - 1);
      let i = Math.floor(f);
      if (f - i > BAYER2[(Math.floor(y) & 3) << 2 | Math.floor(x) & 3]) i = Math.min(n - 1, i + 1);
      if (i === 0 && I < 0.12) return;
      let c = RAMP2[i];
      if (s.dop > 0.35 && i >= n - 3) c = mix(c, ICE, Math.min(1, (s.dop - 0.35) * 2));
      if (s.dop < -0.4 && i >= 2 && i < n - 2) c = mix(c, C[3], 0.35);
      if (i >= n - 4 && (Math.floor(x) + Math.floor(y) & 1) === 0) out.k = 0.3 * Math.min(1, I - 0.35);
      return c;
    });
  }
  function drawBack(p2, t, o) {
    const C = fit(o.palette, 8);
    p2.glow(0, -1, 44, C[4], 0.12);
    p2.glow(0, Y, 80, C[4], 0.32);
    p2.glow(0, Y, 46, mix(C[6], C[5], 0.5), 0.45);
  }
  function draw3(p2, t, o) {
    const C = fit(o.palette, 8), K2 = fit(o.rock, 4), S = o.seed;
    const pulse = Math.max(0, Math.cos(TAU * 2 * t / D2)) ** 12;
    cycle(t, D2, 10, S + 3, (r) => r.range(1.6, 2.6), (age, L, r) => {
      const x0 = r.range(-60, 60), u = Math.pow(age / L, 1.5), tx = Math.sign(x0 || 1) * r.range(40, 56), ty = Y + r.range(4, 9);
      const x = x0 + (tx - x0) * u, y = -1 + (ty + 1) * u - Math.sin(Math.PI * u) * 10;
      p2.px(x, y, u > 0.6 ? K2[3] : K2[2]);
      if (age < 0.25) p2.disc(x0, -1.5, 2 + age * 8, K2[2], 0.4 * (1 - age / 0.25));
    });
    hole(p2, C, t, pulse);
    cycle(t, D2, 40, S + 7, (r) => r.range(0.5, 0.9), (age, L, r) => {
      const a0 = r.range(0, TAU), d0 = r.range(48, 76), q = Math.pow(age / L, 1.6), d = RS + 2 + (d0 - RS - 2) * (1 - q), a = a0 + 0.9 * q;
      const x = Math.cos(a) * d * 1.15, y = Y + Math.sin(a) * d * 0.75, q2 = Math.pow(Math.max(0, age - 0.09) / L, 1.6), d2 = RS + 2 + (d0 - RS - 2) * (1 - q2), a2 = a0 + 0.9 * q2;
      if (d < RS + 3 || y > -3 || y < -120 || Y + Math.sin(a2) * d2 * 0.75 < -120 || Math.abs(x) > 90) return;
      const col = r.pick([WHITE, C[7], C[6], C[5]]);
      p2.line(Math.cos(a2) * d2 * 1.15, Y + Math.sin(a2) * d2 * 0.75, x, y, (u) => u > 0.6 ? col : C[4], Math.min(1, age * 6));
      p2.glow(x, y, 3, col, 0.3);
    });
    cycle(t, D2, 22, S, (r) => r.range(1.4, 2.4), (age, L, r) => {
      const ph0 = r.range(0, TAU), rho0 = r.range(58, 80), hgt = r.range(-8, 8), size = r.range(1.6, 2.8);
      const at7 = (aa) => {
        const q = clamp(aa / L), rho = RS + 1 + (rho0 - RS - 1) * (1 - Math.pow(q, 1.5)), ph = ph0 + 2.4 * Math.pow(q, 1.6) * (1 + 1.5 * q);
        const X = Math.cos(ph) * rho, Z = Math.sin(ph) * rho, sx = X, sy = -Z * SI + hgt * (1 - q);
        return { x: sx * CT - sy * ST, y: Y + sx * ST + sy * CT, Z, rho };
      };
      const a = at7(age), b = at7(age - 0.04), hidden = a.Z > 0 && Math.hypot(a.x, a.y - Y) < RS + 1;
      if (hidden) return;
      if (a.rho < RS + 3) {
        p2.px(a.x, a.y, WHITE);
        p2.glow(a.x, a.y, 6, C[6], 0.6);
        return;
      }
      const heat = 1 - smooth(16, 34, a.rho), len2 = 1 + heat * 7;
      if (heat > 0.05) {
        const dx = a.x - b.x, dy = a.y - b.y, l = Math.hypot(dx, dy) || 1;
        p2.line(a.x - dx / l * len2, a.y - dy / l * len2, a.x, a.y, (u) => u > 0.7 ? WHITE : u > 0.35 ? C[6] : C[4]);
        p2.glow(a.x, a.y, 4, C[6], 0.4 * heat);
      } else {
        const lx = -a.x / (Math.hypot(a.x, a.y - Y) || 1), ly = -(a.y - Y) / (Math.hypot(a.x, a.y - Y) || 1);
        const c = at7(age - 0.09), d = at7(age - 0.15);
        p2.px(b.x, b.y, C[3]);
        p2.dot(c.x, c.y, C[3], 0.7);
        p2.dot(d.x, d.y, C[2], 0.5);
        const s2 = size > 2.2;
        p2.px(a.x, a.y, K2[2]);
        p2.px(a.x + 1, a.y, K2[1]);
        p2.px(a.x, a.y + 1, K2[1]);
        if (s2) p2.px(a.x + 1, a.y + 1, K2[0]), p2.px(a.x - 1, a.y, K2[1]), p2.px(a.x, a.y - 1, K2[2]);
        p2.px(a.x + Math.round(lx * 1.4), a.y + Math.round(ly * 1.4), s2 ? C[6] : C[5]);
        p2.glow(a.x, a.y, 4, C[5], 0.15);
      }
    });
    halo(p2, 0, Y, RS - 0.4, RS + 4, C[6], 0.35 + 0.3 * pulse);
    unlight(p2, -RS, Y - RS, RS, Y + RS, (x, y) => {
      const dx = x, dy = y - Y, v = -dx * ST + dy * CT, u = dx * CT + dy * ST;
      return u * u + v * v < (RS - 0.6) ** 2 && !(v > 0 && disk(u, -v / SI, t));
    });
  }

  // pixelfx/fx/fire/meteor.js
  var meteor_exports = {};
  __export(meteor_exports, {
    create: () => create2,
    meta: () => meta5
  });
  var meta5 = {
    name: "Meteor",
    desc: "A burning rock streaks in from the upper left in a comet of fire and smashes into the floor: a white flash, a fireball, rocks and brands thrown, a glowing crater that cools.",
    tags: ["fire", "meteor", "impact", "explosion", "spell", "debris", "one-shot"],
    size: [272, 232],
    origin: [150, 208],
    duration: 5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      stone: "#4a3f69",
      rock: ["#120e16", "#2a2230", "#463a4a", "#6a5a66"],
      seed: 9
    }
  };
  var HIT2 = 0.62;
  var FROM = [-112, -142];
  var SOOT3 = hex("#0d0a12");
  var SOOT22 = hex("#17121d");
  var OUTLINE = hex("#1a1422");
  var WARM = rgb(255, 176, 96);
  function stone(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
  }
  function rock(p2, b, st) {
    const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
    p2.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
      if (d > r + 0.9) return;
      const lit = dx * lx + dy * ly;
      out.c = d > r ? OUTLINE : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
      out.a = fade;
    });
  }
  function create2(o) {
    const F = fit(o.palette, 9), H = hotFirst(F), RK = fit(o.rock, 4), st = stone(o.stone), R5 = new Rng(o.seed), floor2 = () => 0, S = o.seed * 11;
    let blazes;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [H[1], H[2], H[4], H[5]], onLand: (x, y) => blazes.add(x, y - 0.25, R5.range(0.9, 1.6), R5.range(0.5, 0.85)) });
    blazes = new Blazes(ps);
    const bits = new Bits({ ground: floor2 }), lights = new Lights(), GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25);
    const len2 = Math.hypot(FROM[0], FROM[1]), ux = -FROM[0] / len2, uy = -FROM[1] / len2;
    const pos = (tt) => {
      const k = ease.inQuad(clamp(tt / HIT2)) * 0.35 + clamp(tt / HIT2) * 0.65;
      return [FROM[0] * (1 - k), FROM[1] * (1 - k)];
    };
    let t = 0, hit = false, last = pos(0);
    const meteor = (p2, x, y, R0, cool, alpha = 1) => {
      p2.shade(x - R0 - 2, y - R0 - 2, x + R0 + 2, y + R0 + 2, (px, py, out) => {
        out.a = alpha;
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rr = R0 * (1 + 0.18 * noise(a * 2.2 + 3, S) + 0.1 * noise(a * 5, S + 1));
        if (d > rr + 1) return;
        if (d > rr) return OUTLINE;
        const face2 = (dx * ux + dy * uy) / Math.max(1, d), heat = (1 - cool) * (face2 * 0.6 + 0.5 - d / rr * 0.25);
        if (heat > 0.62) return heat > 0.85 ? H[0] : heat > 0.74 ? H[1] : H[2];
        if (heat > 0.42) return H[4];
        const h = rand(Math.floor(px - x), Math.floor(py - y), S + 3);
        if (h < 0.22 * (1 - cool * 0.7)) return 1 - cool > 0.5 ? H[4] : H[6];
        return dx * -0.6 + dy * -0.8 > 0 ? RK[2] : d / rr > 0.6 ? RK[0] : RK[1];
      });
    };
    const crater = (p2) => {
      if (t < HIT2) return;
      const a = t - HIT2, end = 1 - smooth(meta5.duration - 1, meta5.duration - 0.15, t), rx = 36 * Math.min(1, a / 0.08), ry = 6;
      for (let y = -1; y <= 3; y++)
        for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
          const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1) continue;
          const k = rand(x * 31 + y, S + 5), T2 = Math.pow(clamp(1 - a / 2.6), 1.3) * (1.25 - d) - k * 0.35;
          if (T2 > 0.06) {
            const ramp2 = [H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7], H[8]], c = ramp2[Math.min(8, Math.floor((1 - Math.min(1, T2)) * 8))];
            p2.dot(x, y, c, end);
            if ((x & 3) === 0) p2.glow(x + 0.5, y, 7, c, 0.2 * T2 * end);
          } else p2.dot(x, y, d < 0.55 ? SOOT3 : SOOT22, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * end);
        }
      for (let x = -40; x <= 40; x++) {
        const e = Math.abs(x) / 40, hh = e < 0.7 ? 0 : Math.round(2.4 * Math.sin((e - 0.7) / 0.3 * Math.PI) * (0.6 + 0.4 * rand(x, S + 7)));
        for (let j = 0; j < hh; j++) p2.dot(x, -1 - j, j === hh - 1 ? mix(st.light, H[4], 0.5 * clamp(1 - a / 2)) : st.shade, end);
        if (hh) p2.dot(x, 0, OUTLINE, end);
      }
    };
    return {
      update(dt) {
        t += dt;
        if (t < HIT2) {
          const [x, y] = pos(t), vx = (x - last[0]) / dt, vy = (y - last[1]) / dt;
          last = [x, y];
          for (let i = 0; i < 3; i++) {
            if (!R5.chance(0.8 * dt * 60)) continue;
            ps.spawn(P.FIRE, x - ux * R5.range(2, 8) + R5.range(-3, 3), y - uy * R5.range(2, 8) + R5.range(-3, 3), vx * 0.15 + R5.range(-20, 20), vy * 0.15 + R5.range(-30, 10), R5.range(0.3, 0.6), 0, R5.range(3, 6), 0, R5.chance(0.65) ? PF.SMOKES | PF.BIG : 0);
          }
          if (R5.chance(0.6 * dt * 60)) ps.spawn(P.SPARK, x, y, vx * 0.35 + R5.range(-80, 80), vy * 0.35 + R5.range(-80, 40), R5.range(0.2, 0.5));
          if (R5.chance(0.3 * dt * 60)) ps.spawn(P.EMBER, x, y, vx * 0.1 + R5.range(-30, 30), vy * 0.1 + R5.range(-40, 0), R5.range(0.8, 1.6), H[3], R5.chance(0.2) ? 2 : 1);
        } else if (!hit) {
          hit = true;
          lights.add(0, -40, 100, WARM, 0.95, 0.9);
          lights.add(0, -20, 46, WHITE, 0.9, 0.12);
          for (let i = 0; i < 34; i++) {
            const a = -Math.PI / 2 + R5.range(-1.3, 1.3) + 0.25, sp = R5.range(50, 210);
            ps.spawn(P.FIRE, R5.range(-6, 6), -R5.range(2, 10), Math.cos(a) * sp, Math.sin(a) * sp * 0.75 - 30, R5.range(0.5, 1.1), 0, R5.range(5, 9), 0, R5.chance(0.5) ? PF.SMOKES | PF.BIG : 0);
          }
          for (let i = 0; i < 9; i++) ps.spawn(P.FIRE, R5.range(-6, 6), -6, R5.range(-14, 14), -R5.range(130, 220), R5.range(0.8, 1.2), 0, R5.range(6, 8.5), R5.range(0, 0.12), PF.SMOKES | PF.BIG);
          for (let i = 0; i < 20; i++) {
            const a = R5.range(-Math.PI, 0), d = R5.range(4, 18);
            ps.spawn(P.SMOKE, Math.cos(a) * d, -R5.range(6, 24), Math.cos(a) * R5.range(10, 40), -R5.range(30, 110), R5.range(1.8, 2.8), 0, R5.range(8, 12), R5.range(0.15, 0.5), PF.BIG);
          }
          for (let i = 0; i < 16; i++) {
            const s = R5.sign();
            ps.spawn(P.SMOKE, s * R5.range(4, 18), -R5.range(1, 5), s * R5.range(60, 130) + 10, -R5.range(2, 12), R5.range(1.2, 2), st.dust, R5.range(5, 8), R5.range(0, 0.06), PF.BIG);
          }
          for (let i = 0; i < 90; i++) {
            const a = -Math.PI / 2 + R5.range(-1.3, 1.3) + 0.15, sp = R5.range(100, 300);
            ps.spawn(P.SPARK, 0, -4, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.2, 0.7));
          }
          for (let i = 0; i < 36; i++) {
            const a = R5.range(0, TAU), sp = R5.range(40, 150);
            ps.spawn(P.EMBER, Math.cos(a) * 8, -8 + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 70, R5.range(1.2, 2.6), H[3]);
          }
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + R5.range(-1, 1.05), sp = R5.range(130, 240);
            ps.spawn(P.BRAND, 0, -6, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.7, 1.3));
          }
          for (let i = 0; i < 28; i++)
            bits.add({ kind: B.CHUNK, x: R5.range(-8, 8), y: -3, vx: R5.range(-80, 110), vy: -R5.range(140, 340), g: 1, drag: 0.4, bounce: 0.3, life: R5.range(1.8, 2.8), a: R5.range(0, TAU), va: R5.range(-16, 16), s: R5.int(1, 3), ramp: [OUTLINE, st.shade, st.body, st.light, mix(st.light, WHITE, 0.3)] });
          for (let i = 0; i < 80; i++) {
            const u = R5.range(-1, 1), a = -Math.PI / 2 + u * 0.7 + 0.15, sp = R5.range(90, 270) * (1 - 0.4 * Math.abs(u));
            ps.spawn(P.GRIT, u * 6, -1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1.2, 2.2), R5.pick([st.light, st.body, st.body, st.shade]), R5.chance(0.45) ? 2 : 1);
          }
        }
        bits.update(dt);
        for (const b of bits.list)
          if (b.rest && !b.dusted) {
            b.dusted = true;
            for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R5.range(-1.5, 1.5), -0.5, R5.sign() * R5.range(8, 35), -R5.range(2, 18), R5.range(0.3, 0.6), st.dust, R5.range(1.3, 2.6));
          }
        blazes.update(dt);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        crater(p2);
        simDraw(p2, ps, H, "back");
        blazes.drawBack(p2);
        const k = (t - HIT2) / 0.5;
        if (k > 0 && k < 1) band(p2, 0, 0.5, 110 * ease.outCubic(k), 0.16, Math.max(1, 5 * (1 - k)), 1.15 - k, [st.body, st.light, H[4], H[1]], (g) => Math.sin(g) < 0);
      },
      draw(p2) {
        const k = (t - HIT2) / 0.5;
        if (k > 0 && k < 1) band(p2, 0, 0.5, 110 * ease.outCubic(k), 0.16, Math.max(1, 5 * (1 - k)), 1.15 - k, [st.body, st.light, H[4], H[1]], (g) => Math.sin(g) >= 0, k < 0.12);
        for (const b of bits.list) rock(p2, b, st);
        if (t < HIT2) {
          const [x, y] = pos(t), NZ = (rate, seed = 0, off2 = 0) => noise(t * rate + off2, seed);
          floorLight(p2, 0, 0.5, 30 + 40 * (t / HIT2), 7, GLOW, 0.5 * (t / HIT2) ** 2);
          [[36, 7, 0], [26, 7.5, -2.5], [26, 7.5, 2.5], [16, 8, 0]].forEach(([L, w, off2], i) => {
            const n = (S + i) * 13;
            flameBlade(p2, x - uy * off2, y + ux * off2, -ux, -uy, L * (0.85 + 0.25 * NZ(5, n)), w, NZ(3, n + 3) * 3, NZ, n, H, LAYERS, 0.5, 1.6);
          });
          meteor(p2, x, y, 6.5, 0);
          p2.glow(x, y, 46, GLOW, 0.55);
          p2.glow(x, y, 12, H[1], 0.4);
        } else {
          const a = t - HIT2, cool = clamp(a / 2.8), end = 1 - smooth(meta5.duration - 1.1, meta5.duration - 0.2, t);
          if (end > 0) {
            meteor(p2, 0, 0, 5.5, cool, end);
            p2.glow(0, -2, 22, GLOW, 0.4 * (1 - cool) * end);
          }
        }
        simDraw(p2, ps, H, "front");
        const f = (t - HIT2) / 0.08;
        if (f > 0 && f < 1) {
          p2.circle(0, -6, 11 * (1 - f * 0.3) + 1.5, H[3]);
          p2.circle(0, -6, 11 * (1 - f * 0.3), f < 0.5 ? H[1] : H[2]);
          p2.circle(0, -6, 7 * (1 - f * 0.3), f < 0.5 ? WHITE : H[1]);
        }
        const fr = (t - HIT2) / 0.24;
        if (fr > 0 && fr < 1) flare(p2, 0, -6, 44 * Math.pow(1 - fr, 1.4), 1 - fr, [H[6], H[4], H[2], H[1]]);
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/arcane/magic-circle-cast.js
  var magic_circle_cast_exports = {};
  __export(magic_circle_cast_exports, {
    create: () => create3,
    meta: () => meta6
  });

  // pixelfx/fx/arcane/_lib.js
  var BAYER3 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var bayer = (x, y) => BAYER3[(Math.floor(y) & 3) << 2 | Math.floor(x) & 3];
  function tone(R5, I, x, y, lo = 0.06, sharp = 0) {
    const b = bayer(x, y);
    if (I < lo && b > I / lo) return 0;
    const n = R5.length - 1, f = clamp(I) * n;
    let i = Math.floor(f);
    const q = sharp > 0 ? clamp((f - i - 0.5) / (1 - sharp) + 0.5) : f - i;
    if (q > b) i = Math.min(n, i + 1);
    return R5[i];
  }
  function mote(p2, x, y, vx, vy, c, size = 1, k = 1, glow = 0.4) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(16, 0.5 + sp * 0.026) * size, a = k < 0.35 ? k / 0.35 : 1;
    if (len2 > 1.2) p2.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(c, 0.55), a);
    p2.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, c, a);
    if (glow > 0) p2.glow(x, y, 2.5 + size, c, glow * k);
  }
  function streak(p2, x, y, vx, vy, c, a = 1, maxLen = 7, glow = 0.4) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, L = clamp(sp / 30, 1, maxLen);
    for (let d = L; d >= 0; d -= 0.5) p2.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L * 0.5 ? c : scale(c, 0.6), (d < L * 0.5 ? 1 : 1.2 - d / L) * a);
    if (glow > 0) p2.glow(x, y, 4, c, glow * a);
  }
  function floorRing(p2, cx, cy, r, sy, c, a = 1, keep = null) {
    if (r < 0.5) return;
    const fc = typeof c === "function", fa = typeof a === "function", ry = r * sy;
    p2.shade(cx - r - 1, cy - ry - 1, cx + r + 1, cy + ry + 1, (x, y, o) => {
      const nx = (x - cx) / r, ny = (y - cy) / Math.max(0.3, ry), d = Math.hypot(nx, ny);
      if (d < 1e-6) return;
      const g = Math.hypot(nx / r, ny / Math.max(0.3, ry)) / d;
      if (Math.abs(d - 1) / g > 0.5) return;
      const ang = Math.atan2(ny, nx);
      if (keep && !keep(ang)) return;
      o.c = fc ? c(ang) : c;
      o.a = fa ? a(ang) : a;
    });
  }
  var GLYPHS = [
    [".#.", "#.#", ".#.", ".#.", "#.#"],
    ["#.#", "#.#", ".#.", "#.#", "#.#"],
    ["##.", "#.#", "##.", "#..", "#.."],
    ["#..", "#.#", "###", "#.#", "..#"],
    [".##", "#..", ".#.", "..#", "##."],
    ["###", ".#.", "###", ".#.", ".#."],
    ["#.#", "###", "#.#", "..#", "..#"],
    [".#.", ".##", ".#.", "##.", ".#."]
  ];
  function glyph(p2, i, x, y, c, a = 1, under = 0) {
    const g = GLYPHS[(i % GLYPHS.length + GLYPHS.length) % GLYPHS.length], X = Math.round(x) - 1, Y2 = Math.round(y) - g.length + 1;
    if (under) p2.sprite(g, {}, X, Y2 + 1, { tint: under, a });
    p2.sprite(g, {}, X, Y2, { tint: c, a });
  }
  function shades(A) {
    const s = new Uint8Array(A.w * A.h);
    for (let i = 0; i < s.length; i++) if (A.mask.data[i]) s[i] = A.pixels ? luma(A.pixels[i]) < 0.24 ? 1 : luma(A.pixels[i]) < 0.62 ? 2 : 3 : 2;
    return s;
  }
  function squeezed(p2, A, sh, sx, body2, edge, a = 1, dx = 0) {
    if (sx <= 0.02) return;
    const cx = A.x + A.w / 2, half = A.w / 2 + 1;
    for (let y = 0; y < A.h; y++)
      for (let x = Math.floor(cx - half * sx); x <= Math.ceil(cx + half * sx); x++) {
        const i = Math.round(cx + (x + 0.5 - cx) / sx - 0.5) - A.x, v = i < 0 || i >= A.w ? 0 : sh[y * A.w + i];
        if (v) p2.dot(x + dx, A.y + y, v === 1 ? edge : body2, a);
      }
  }

  // pixelfx/fx/arcane/magic-circle-cast.js
  var R = 40;
  var R2 = 35;
  var RI = 24;
  var RR = 30;
  var SY = 0.3;
  var TOP = 192;
  var W = 11;
  var NRUNE = 8;
  var PEN = [0.04, 0.42];
  var PEN2 = [0.1, 0.48];
  var INNER = [0.3, 0.6];
  var STAR = [0.52, 0.88];
  var RUNES = [0.9, 1.3];
  var FLASH = 1.52;
  var BREAK2 = 2.42;
  var GONE = 3.45;
  var END = 3.9;
  var meta6 = {
    name: "Magic circle cast",
    desc: "A circle draws itself on the floor, runes ignite one by one, it flashes, and a column of light fires up and breaks apart into glints.",
    tags: ["arcane", "magic", "circle", "rune", "cast", "column", "summon", "ground", "one-shot"],
    size: [200, 220],
    origin: [100, 192],
    duration: END,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: PAL.arcane, seed: 6 }
  };
  var wrap2 = (a) => (a % TAU + TAU) % TAU;
  var fromFront = (g) => Math.abs(Math.atan2(Math.sin(g - Math.PI / 2), Math.cos(g - Math.PI / 2)));
  var outerAt = (g, w) => w[0] + fromFront(g) / Math.PI * (w[1] - w[0]);
  var innerAt = (g) => INNER[0] + wrap2(g + Math.PI / 2) / TAU * (INNER[1] - INNER[0]);
  var runeAngle = (k) => -Math.PI / 2 + (k + 0.5) * TAU / NRUNE;
  var runeLit = (k) => RUNES[0] + k * (RUNES[1] - RUNES[0]) / (NRUNE - 1);
  var runeOut = (k) => BREAK2 + 0.2 + k * 0.08;
  function level2(t) {
    if (t < RUNES[0]) return 0.55;
    if (t < FLASH) return 0.55 + 0.4 * smooth(RUNES[0], FLASH, t);
    if (t < FLASH + 0.07) return 1.2;
    if (t < BREAK2) return 0.92;
    return 0.92 * (1 - smooth(BREAK2, GONE, t));
  }
  function create3(o) {
    const C = fit(o.palette, 8), S = o.seed, Rg = new Rng(S);
    const ps = new Particles({ rng: Rg, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
    const COL = [WHITE, C[6], C[5], C[4], C[3]];
    const strands = Array.from({ length: 9 }, () => ({ o: Rg.range(-0.85, 0.85), w: Rg.range(0.04, 0.1), f: Rg.range(1, 3) }));
    const tri = (a0) => [0, 1, 2].map((k) => a0 + k * TAU / 3).map((a) => [Math.cos(a) * RI, Math.sin(a) * RI]);
    const A = tri(-Math.PI / 2), Bt = tri(Math.PI / 2), edges2 = [];
    for (let k = 0; k < 3; k++)
      for (const T2 of [A, Bt]) edges2.push({ p0: T2[k], p1: T2[(k + 1) % 3], t0: STAR[0] + k * (STAR[1] - STAR[0]) / 3, dur: (STAR[1] - STAR[0]) / 3 });
    let t = 0, flashed = false, broke = false;
    const out = new Array(NRUNE).fill(false);
    const lineCol = (lvl, age) => age < 0.05 ? WHITE : age < 0.16 ? C[6] : lvl > 1 ? WHITE : lvl > 0.8 ? C[6] : lvl > 0.45 ? C[5] : lvl > 0.28 ? C[4] : C[3];
    const lineA = (lvl) => clamp(lvl / 0.3);
    function planeLine(p2, p0, p1, t0, dur, lvl, far) {
      const s = clamp((t - t0) / dur);
      if (s <= 0) return;
      let u0 = 0, u1 = s;
      const v0 = p0[1], v1 = p1[1];
      if (v0 < 0 !== v1 < 0) {
        const uc = v0 / (v0 - v1);
        if (v0 < 0 === far) u1 = Math.min(u1, uc);
        else u0 = uc;
      } else if (v0 < 0 !== far) return;
      if (u1 <= u0) return;
      const P2 = (u) => [p0[0] + (p1[0] - p0[0]) * u, (v0 + (v1 - v0) * u) * SY];
      const [xa, ya] = P2(u0), [xb, yb] = P2(u1);
      p2.line(xa, ya, xb, yb, (q) => lineCol(lvl, t - (t0 + (u0 + (u1 - u0) * q) * dur)), lineA(lvl));
    }
    function circle(p2, far) {
      if (t >= GONE) return;
      const lvl = level2(t), keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0, a = lineA(lvl);
      const ring = (r, when, chase2) => floorRing(p2, 0, 0, r, SY, (g) => chase2 && chase2(g) ? WHITE : lineCol(lvl, t - when(g)), (g) => t < when(g) ? 0 : a, keep);
      const run = t > RUNES[0] && t < BREAK2 ? (t - RUNES[0]) * 5 + (t - RUNES[0]) ** 2 * 4 : null;
      const chase = run === null ? null : (g) => [0, Math.PI].some((o2) => Math.abs(Math.atan2(Math.sin(g - run - o2), Math.cos(g - run - o2))) < 0.22);
      ring(R, (g) => outerAt(g, PEN), chase);
      ring(R2, (g) => outerAt(g, PEN2));
      ring(RI, innerAt);
      for (let j = 0; j < 32; j++) {
        const g = (j + 0.5) * TAU / 32;
        if (Math.sin(g) < 0 !== far) continue;
        const when = outerAt(g, PEN2) + 0.03;
        if (t < when) continue;
        p2.line(Math.cos(g) * R2, Math.sin(g) * R2 * SY, Math.cos(g) * R, Math.sin(g) * R * SY, lineCol(lvl, t - when), a * (j % 2 ? 0.6 : 1));
      }
      for (const e of edges2) planeLine(p2, e.p0, e.p1, e.t0, e.dur, lvl, far);
    }
    function runes(p2, far) {
      for (let k = 0; k < NRUNE; k++) {
        const g = runeAngle(k);
        if (Math.sin(g) < 0 !== far) continue;
        const x = Math.cos(g) * RR, y0 = Math.sin(g) * RR * SY, lit = t - runeLit(k), gone = clamp((t - runeOut(k)) / 0.25);
        if (t < innerAt(g) || gone >= 1) continue;
        if (lit < 0) {
          glyph(p2, k, x, y0 - 1, C[3]);
          continue;
        }
        const rise = 3 * ease.outBack(clamp(lit / 0.2), 2.4), bob2 = lit > 0.2 ? Math.sin(t * 5 + k) * 0.5 : 0, y = y0 - 1 - rise + bob2;
        const hot = lit < 0.07 || t > FLASH && t < FLASH + 0.07, lvl = level2(t);
        glyph(p2, k, x, y, hot ? WHITE : lvl > 0.8 ? WHITE : C[6], 1 - gone, hot ? C[6] : C[4]);
        if (lit < 0.1) sparkle(p2, x, y - 2, 4 * (1 - lit / 0.1) + 1, C[6], C[5], 0.5);
        p2.glow(x, y - 2, 8, C[5], (0.3 + 0.3 * lvl) * (1 - gone));
        p2.glow(x, y0, 6, C[4], 0.2 * (1 - gone));
      }
    }
    function column2(p2) {
      if (t < FLASH - 0.22 || t > BREAK2 + 0.6) return;
      if (t < FLASH) {
        const a = smooth(FLASH - 0.22, FLASH - 0.04, t), top2 = -(TOP - 10) * ease.outCubic(a);
        for (let y = -1; y >= top2; y--) p2.dot(0, y, y > top2 + 6 ? C[6] : WHITE, a * (0.35 + 0.65 * (1 + y / TOP)));
        p2.glow(0, top2, 9, C[6], 0.5 * a);
        p2.glow(0, -6, 24, C[5], 0.4 * a);
        return;
      }
      const u = t - FLASH, brk = clamp((t - BREAK2) / 0.45), top = -TOP * ease.outExpo(clamp(u / 0.09));
      const w = t < BREAK2 ? W * (1 + 0.38 * Math.exp(-u * 9)) : W * (1 - ease.outCubic(brk) * 0.85);
      const fade = 1 - smooth(BREAK2 + 0.25, BREAK2 + 0.55, t), white = u < 0.067;
      if (fade <= 0) return;
      for (let y = 3; y >= Math.ceil(top); y--) {
        const h = -y, ww = w * (1 + 0.5 * Math.exp(-Math.max(0, h) / 6)), pulse = fract(h * 0.022 - u * 2.6) < 0.07 ? 1 : 0;
        for (let x = Math.floor(-ww * 1.3); x <= Math.ceil(ww * 1.3); x++) {
          const q = Math.abs(x + 0.5) / ww;
          if (brk > 0 && noise2(x * 0.32, h * 0.11 - (t - BREAK2) * 6, S) * 0.5 + 0.5 < brk * 1.25 - 0.1) continue;
          let lv = q < 0.2 ? 0 : q < 0.42 ? 1 : q < 0.66 ? 2 : q < 0.88 ? 3 : 4;
          for (const s of strands) if (Math.abs((x + 0.5) / ww - s.o - 0.05 * Math.sin(t * s.f + s.o * 9)) < s.w) lv = Math.max(0, lv - 1);
          lv = white ? 0 : Math.max(0, lv - pulse);
          const a = (q < 0.88 ? 1 : (1.3 - q) / 0.42) * fade;
          if (a <= bayer(x, y) * (q < 0.66 ? 0.2 : 1)) continue;
          p2.px(x, y, COL[lv]);
        }
        if ((h & 7) === 0 && h < TOP - ww * 2.4 - 8) p2.glow(0, y, ww * 2.4 + 6, C[5], 0.3 * fade);
      }
      for (let i = 0; i < 6; i++) {
        const k = (t - (FLASH + 0.08 + i * 0.16)) / 0.8;
        if (k < 0 || k > 1) continue;
        const rx = w * 1.4 * (1 + k * 0.35), ry = rx * 0.3, yc = -3 - ease.outQuad(k) * 120, n = Math.ceil(rx * 7);
        for (let j = 0; j < n; j++) {
          const g = j / n * TAU;
          p2.dot(Math.cos(g) * rx, yc + Math.sin(g) * ry, k < 0.3 ? WHITE : C[6], (1 - k) * fade * (Math.sin(g) < 0 ? 0.6 : 1));
        }
      }
      p2.glow(0, -4, 34, C[6], 0.45 * fade);
      p2.glow(0, -60, 70, C[4], 0.25 * fade);
    }
    function shock(p2, far) {
      for (const [d, r0, r1, th, dur] of [[0, R * 0.6, R * 2, 6, 0.5], [0.08, R * 0.4, R * 1.4, 3, 0.4]]) {
        const k = (t - FLASH - d) / dur;
        if (k < 0 || k >= 1) continue;
        band(p2, 0, 0, r0 + (r1 - r0) * ease.outCubic(k), SY, Math.max(1, th * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0 === far, k < 0.2);
      }
    }
    return {
      update(dt) {
        t += dt;
        if (t > PEN[0] && t < STAR[1] && Rg.chance(0.5)) {
          let x, y;
          if (t < PEN[1]) {
            const g = Math.PI / 2 + Rg.sign() * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
            x = Math.cos(g) * R, y = Math.sin(g) * R * SY;
          } else if (t < INNER[1]) {
            const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
            x = Math.cos(g) * RI, y = Math.sin(g) * RI * SY;
          } else {
            const e = Rg.pick(edges2.filter((e2) => t >= e2.t0 && t < e2.t0 + e2.dur)) ?? edges2[0], s = clamp((t - e.t0) / e.dur);
            x = e.p0[0] + (e.p1[0] - e.p0[0]) * s, y = (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY;
          }
          ps.spawn(P.EMBER, x, y - 1, Rg.range(-12, 12), Rg.range(-30, -8), Rg.range(0.25, 0.55), C[6], 1);
        }
        if (t > RUNES[1] - 0.1 && t < FLASH - 0.05 && Rg.chance(0.7)) {
          const g = Rg.range(0, TAU), D15 = Rg.range(R * 0.7, R * 1.1), T2 = Rg.range(0.16, 0.24), v = D15 * 3 / (Math.exp(3 * T2) - 1);
          const x = Math.cos(g) * D15, y = Math.sin(g) * D15 * SY - 1, l = Math.hypot(x, y + 2) || 1;
          ps.spawn(P.STREAK, x, y, -x / l * v, (-2 - y) / l * v, T2, Rg.chance(0.5) ? C[6] : C[5]);
        }
        if (!flashed && t >= FLASH) {
          flashed = true;
          lights.add(0, -56, 104, C[5], 0.9, 0.6);
          lights.add(0, -5, 36, WHITE, 0.8, 0.14);
          for (let i = 0; i < 36; i++) {
            const s = Rg.sign(), sp = Rg.range(80, 175);
            ps.spawn(P.SPARK, s * Rg.range(0, R * 0.5), -1, s * sp, -Rg.range(30, 180), Rg.range(0.25, 0.7));
          }
          for (let i = 0; i < 26; i++)
            ps.spawn(P.STAR, Rg.range(-R, R), -Rg.range(1, 6), Rg.range(-20, 20), -Rg.range(40, 130), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.8, 2.3));
          for (let i = 0; i < 34; i++) {
            const s = Rg.sign();
            ps.spawn(P.STAR, s * Rg.range(0, 14), -Rg.range(1, 4), s * Rg.range(50, 140), -Rg.range(10, 90), Rg.range(0.4, 0.95), Rg.pick([WHITE, C[6], C[6], C[5]]), Rg.range(0.7, 2.2));
          }
        }
        if (t > RUNES[0] && t < BREAK2 + 0.2 && Rg.chance(0.12)) {
          const g = Rg.range(0, TAU), r = Rg.pick([R, R2, RI]);
          ps.spawn(P.STAR, Math.cos(g) * r, Math.sin(g) * r * SY - 0.5, 0, -Rg.range(2, 8), Rg.range(0.25, 0.45), Rg.pick([WHITE, C[6]]), Rg.range(0.8, 2));
        }
        if (t > FLASH && t < BREAK2) {
          if (Rg.chance(0.5)) ps.spawn(P.STAR, Rg.range(-1, 1) * W * 1.5, -Rg.range(0, 120), Rg.range(-10, 10), -Rg.range(30, 85), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.7, 2));
          if (Rg.chance(0.35)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W * 0.8, -Rg.range(0, 50), 0, -Rg.range(160, 300), Rg.range(0.2, 0.35), Rg.chance(0.5) ? WHITE : C[6], 0.8);
        }
        if (!broke && t >= BREAK2) {
          broke = true;
          for (let i = 0; i < 46; i++)
            ps.spawn(P.STAR, Rg.range(-1, 1) * W * 0.9, -Rg.range(2, TOP * 0.8), Rg.range(-12, 12), -Rg.range(8, 40), Rg.range(0.5, 1.15), Rg.pick([WHITE, WHITE, C[6], C[5]]), Rg.range(0.6, 2.4));
        }
        if (t > BREAK2 && t < BREAK2 + 0.4 && Rg.chance(0.8)) {
          ps.spawn(P.STAR, Rg.range(-1, 1) * W * 0.7, -Rg.range(2, TOP * 0.78), Rg.range(-8, 8), -Rg.range(10, 50), Rg.range(0.4, 0.9), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.6, 1.8));
          if (Rg.chance(0.4)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W * 0.5, -Rg.range(2, TOP * 0.7), 0, -Rg.range(60, 140), Rg.range(0.2, 0.4), C[6], 0.7);
        }
        for (let k = 0; k < NRUNE; k++)
          if (!out[k] && t >= runeOut(k)) {
            out[k] = true;
            const g = runeAngle(k), x = Math.cos(g) * RR, y = Math.sin(g) * RR * SY - 5;
            for (let i = 0; i < 4; i++) ps.spawn(P.STAR, x + Rg.range(-2, 2), y + Rg.range(-2, 2), Rg.range(-14, 14), -Rg.range(10, 40), Rg.range(0.3, 0.55), Rg.pick([WHITE, C[6]]), Rg.range(0.6, 1.6));
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        const lvl = level2(t);
        if (t < GONE) {
          const k = lvl * smooth(PEN[0], PEN[1] + 0.2, t);
          p2.glow(0, 0, R * 1.3, C[4], 0.28 * k);
          for (const s of [-1, 1]) p2.glow(s * R * 0.6, 1, R * 0.7, C[5], 0.12 * k);
        }
        shock(p2, true);
        circle(p2, true);
        runes(p2, true);
        column2(p2);
        ps.draw(p2, "back");
      },
      draw(p2) {
        shock(p2, false);
        circle(p2, false);
        runes(p2, false);
        const pen = (x, y) => {
          sparkle(p2, x, y, 2, C[6], C[5], 0.5);
          p2.glow(x, y, 7, C[6], 0.45);
        };
        if (t > PEN[0] && t < PEN[1]) for (const s of [-1, 1]) {
          const g = Math.PI / 2 + s * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
          pen(Math.cos(g) * R, Math.sin(g) * R * SY);
        }
        if (t > INNER[0] && t < INNER[1]) {
          const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
          pen(Math.cos(g) * RI, Math.sin(g) * RI * SY);
        }
        for (const e of edges2)
          if (t > e.t0 && t < e.t0 + e.dur) {
            const s = (t - e.t0) / e.dur;
            pen(e.p0[0] + (e.p1[0] - e.p0[0]) * s, (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY);
          }
        if (t >= FLASH && t < FLASH + 0.24) {
          const a = (t - FLASH) / 0.24;
          flare(p2, 0, -8, 34 * Math.pow(1 - a, 1.5), 1 - a, C);
          p2.glow(0, -26, 56, WHITE, 0.5 * (1 - a));
        }
        ps.draw(p2, "front");
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/arcane/blink-out.js
  var blink_out_exports = {};
  __export(blink_out_exports, {
    act: () => act2,
    actorAlpha: () => actorAlpha,
    create: () => create4,
    meta: () => meta7
  });
  var OUT2 = 0.32;
  var SQUEEZE = 0.12;
  var COLLAPSE = 0.08;
  var POP = OUT2 + SQUEEZE + COLLAPSE;
  var meta7 = {
    name: "Blink out",
    desc: "The caster crackles with gathering light, flashes white, squeezes into a line of light that collapses and pops away in sparks.",
    tags: ["arcane", "blink", "teleport", "vanish", "movement", "magic", "one-shot"],
    size: [136, 96],
    origin: [68, 80],
    duration: 1.6,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: PAL.arcane, seed: 11 }
  };
  var IN = { turn: 1, crouch: 4, fx: -2, fy: -25, bx: 2, by: -25, armsFront: true, ffx: 0, fbx: 2 };
  var act2 = {
    onBody: true,
    poses: [
      [-0.36, READY],
      [-0.1, IN],
      [0.2, { ...IN, crouch: 5 }],
      [0.32, { ...IN, crouch: 0 }, "snap"],
      [1.6, { ...IN, crouch: 0 }]
    ]
  };
  var actorAlpha = (t) => t < OUT2 ? 1 : 0;
  function create4(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), A = o.actor, sh = shades(A);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
    const mx = A.x + A.w / 2, my = A.y + A.h * 0.55, COLS = [WHITE, C[6], C[6], C[5], C[4]];
    const inside2 = (x, y) => x >= 0 && y >= 0 && x < A.w && y < A.h && A.mask.data[y * A.w + x];
    let t = 0, out = false, popped = false;
    return {
      update(dt) {
        t += dt;
        if (t < OUT2 - 0.04 && R5.chance(0.7)) {
          const a = R5.range(0, TAU), D15 = R5.range(22, 44), T2 = R5.range(0.12, 0.18), v = D15 * 3 / (Math.exp(3 * T2) - 1);
          const x = mx + Math.cos(a) * D15, y = Math.min(-2, my + Math.sin(a) * D15), l = Math.hypot(x - mx, y - my) || 1;
          ps.spawn(P.STREAK, x, y, (mx - x) / l * v, (my - y) / l * v, T2, R5.chance(0.5) ? C[6] : C[5]);
        }
        if (!out && t >= OUT2) {
          out = true;
          lights.add(mx, my - 6, 54, C[5], 0.9, 0.3);
          lights.add(mx, my, 26, WHITE, 0.8, 0.1);
        }
        if (!popped && t >= POP) {
          popped = true;
          lights.add(mx, my - 6, 58, C[5], 0.9, 0.35);
          lights.add(mx, my, 24, WHITE, 0.9, 0.08);
          for (let i = 0; i < 110; i++) {
            const y = A.y + R5.range(2, A.h - 2), s = R5.sign();
            ps.spawn(P.EMBER, mx + R5.range(-1, 1), y, s * R5.range(25, 105), R5.range(-70, 10), R5.range(0.5, 0.95), R5.pick(COLS), R5.chance(0.3) ? 2 : 1);
          }
          for (let i = 0; i < 18; i++) {
            const a = R5.range(0, TAU), sp = R5.range(80, 240);
            ps.spawn(P.SPARK, mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 40, R5.range(0.2, 0.5));
          }
          for (let i = 0; i < 14; i++) {
            const a = R5.range(0, TAU), sp = R5.range(20, 110);
            ps.spawn(i % 2 ? P.STAR : P.MOTE, mx, my, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 20, R5.range(0.4, 0.9), R5.pick([WHITE, C[6], C[5]]), R5.range(0.8, 1.8));
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        if (t > POP && t < POP + 0.6) {
          const k2 = 0.5 * (1 - (t - POP) / 0.6);
          for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) if (sh[y * A.w + x]) p2.blend(A.x + x, A.y + y, sh[y * A.w + x] === 1 ? C[3] : C[4], k2);
        }
        const k = (t - POP) / 0.5;
        if (k >= 0 && k < 1) band(p2, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, k < 0.25);
        if (t < POP + 0.3) p2.glow(0, -1, 26, C[5], 0.3 * (t < OUT2 ? t / OUT2 : 1 - clamp((t - POP) / 0.3)));
      },
      draw(p2) {
        const f = Math.floor(t * 30);
        if (t < OUT2) {
          const k2 = t / OUT2;
          for (let y = 0; y < A.h; y++)
            for (let x = 0; x < A.w; x++) {
              if (inside2(x, y)) {
                p2.light(A.x + x, A.y + y, C[6], k2 * k2 * (sh[y * A.w + x] === 1 ? 0.3 : 0.75));
              } else if ((inside2(x - 1, y) || inside2(x + 1, y) || inside2(x, y - 1) || inside2(x, y + 1)) && rand(x, y, f) < 0.25 + 0.65 * k2)
                p2.px(A.x + x, A.y + y, k2 > 0.6 && rand(x, y, 7) < 0.5 ? WHITE : C[6]);
            }
          p2.glow(mx, my, 30, C[5], 0.5 * k2);
        } else if (t < OUT2 + 0.05) {
          squeezed(p2, A, sh, 1, WHITE, C[6]);
          p2.glow(mx, my, 40, C[5], 0.8);
        } else if (t < OUT2 + SQUEEZE) {
          const q = ease.inCubic((t - OUT2 - 0.05) / (SQUEEZE - 0.05));
          squeezed(p2, A, sh, 1 - q, WHITE, C[6]);
          p2.glow(mx, my, 34, C[5], 0.8);
        } else if (t < POP) {
          const q = (t - OUT2 - SQUEEZE) / COLLAPSE, hh = (A.h / 2 + 2) * (1 - ease.inQuad(q));
          for (let y = -hh - 3; y <= hh + 3; y++) p2.dot(mx, my + y, Math.abs(y) < hh ? WHITE : C[6], Math.abs(y) < hh ? 1 : 0.7);
          if (hh > 4) for (let y = -hh * 0.7; y <= hh * 0.7; y++) p2.dot(mx - 1, my + y, C[5], 0.6), p2.dot(mx + 1, my + y, C[5], 0.6);
          p2.glow(mx, my, 30, C[5], 0.9);
          p2.glow(mx, my, 8, WHITE, 0.5);
        }
        if (t >= POP && t < POP + 0.22) {
          const q = (t - POP) / 0.22;
          flare(p2, mx, my, 22 * Math.pow(1 - q, 1.5) + 2, 1 - q, C);
          if (q < 0.3) p2.circle(mx, my, 4 * (1 - q / 0.3) + 1, WHITE);
        }
        const k = (t - POP) / 0.5;
        if (k >= 0 && k < 1) band(p2, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, k < 0.25);
        if (t > POP && t < POP + 0.3) sparkle(p2, mx, my - 1, 3, C[6], C[5], 0.3 * (1 - (t - POP) / 0.3));
        ps.draw(p2);
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/holy/blessing.js
  var blessing_exports = {};
  __export(blessing_exports, {
    act: () => act3,
    draw: () => draw4,
    drawBack: () => drawBack2,
    meta: () => meta8
  });

  // pixelfx/fx/holy/_lib.js
  var GOLD = ["#3b1d2a", "#7a3a2c", "#c4652e", "#f0a040", "#ffd25e", "#fff0a0", "#fffbe0", "#ffffff"];
  var GREEN = ["#0e2a24", "#14472f", "#1d6e3a", "#2f9a45", "#5cc654", "#a0e46c", "#dcffb4", "#ffffff"];
  var SHAPES = /* @__PURE__ */ new WeakMap();
  function shapeOf(A) {
    let s = SHAPES.get(A.mask);
    if (s && s.x === A.x && s.y === A.y) return s;
    const m = A.mask, inside2 = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && m.data[j * m.w + i] > 0;
    const edge = [], out = [];
    for (let j = -1; j <= m.h; j++)
      for (let i = -1; i <= m.w; i++) {
        const nb = inside2(i - 1, j) + inside2(i + 1, j) + inside2(i, j - 1) + inside2(i, j + 1);
        if (inside2(i, j)) {
          if (nb < 4) edge.push([A.x + i, A.y + j]);
        } else if (nb) out.push([A.x + i, A.y + j]);
      }
    s = { x: A.x, y: A.y, edge, out, top: A.y, bottom: A.y + m.h, at: (x, y) => inside2(Math.floor(x) - A.x, Math.floor(y) - A.y) };
    SHAPES.set(A.mask, s);
    return s;
  }
  function oval(p2, cx, cy, rx, ry, c, a = 1, keep = null) {
    if (rx < 0.5) return;
    const n = Math.ceil(Math.max(rx, ry) * TAU * 1.5) + 6, fc = typeof c === "function", fa = typeof a === "function";
    for (let j = 0; j < n; j++) {
      const g = j / n * TAU;
      if (keep && !keep(g)) continue;
      p2.dot(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, fc ? c(g) : c, fa ? a(g) : a);
    }
  }
  function plus(p2, x, y, L, th, R5, a = 1, glint = false) {
    const n = R5.length, X = Math.round(x), Y2 = Math.round(y), w = th > 1 ? 1 : 0;
    const ins = (i, j) => Math.abs(i) <= w && Math.abs(j) <= L || Math.abs(j) <= w && Math.abs(i) <= L;
    for (let j = -L - 1; j <= L + 1; j++)
      for (let i = -L - 1; i <= L + 1; i++) {
        if (!ins(i, j)) {
          if (w && (ins(i - 1, j) || ins(i + 1, j) || ins(i, j - 1) || ins(i, j + 1))) p2.dot(X + i, Y2 + j, R5[Math.max(0, n - 6)], a * 0.9);
          continue;
        }
        let c;
        if (!w) c = i === 0 && j === 0 ? WHITE : Math.abs(i) + Math.abs(j) >= L ? R5[n - 3] : R5[n - 2];
        else if (i === 0 && j === 0) c = WHITE;
        else if (i === 0 || j === 0) c = Math.abs(i) + Math.abs(j) < L ? R5[n - 2] : R5[n - 3];
        else c = i < 0 || j < 0 ? R5[n - 3] : R5[n - 5];
        if (glint && (i === 0 && j === -L || i === -L && j === 0)) c = WHITE;
        p2.dot(X + i, Y2 + j, c, a);
      }
  }

  // pixelfx/fx/holy/blessing.js
  var meta8 = {
    name: "Blessing",
    desc: "A soft cone of light rests on the character from above; sparkles drift down through it, twinkling, and wink out where they land on the head and shoulders.",
    tags: ["holy", "blessing", "buff", "light", "sparkle", "character", "loop"],
    size: [80, 128],
    origin: [40, 108],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: GOLD, seed: 7 }
  };
  var OPEN = { turn: 1.15, fx: -13, fy: -31, bx: 14, by: -31, hy: -1, ffx: -3, fbx: 4 };
  var act3 = {
    onBody: true,
    poses: [
      [0, OPEN],
      [0.75, { ...OPEN, fy: -33, by: -33 }],
      [1.5, { ...OPEN, crouch: -1, fy: -35, by: -35 }],
      [2.25, { ...OPEN, fy: -33, by: -33 }],
      [3, OPEN]
    ]
  };
  var TOP2 = -108;
  var T = 3;
  var halfW = (y) => lerp(5, 20, (y - TOP2) / -TOP2);
  var RAYS = [[-0.62, 0.16, 1, 0.3], [-0.2, 0.2, 2, 1.7], [0.22, 0.14, 1, 4.1], [0.6, 0.18, 2, 2.6]];
  var ray = (q, t) => {
    let I = 0.3 * Math.max(0, 1 - q * q);
    for (const [o, w, k, ph] of RAYS) I += Math.exp(-(((q - o) / w) ** 2)) * (0.55 + 0.45 * Math.sin(t / T * TAU * k + ph)) * 0.6;
    return I * smooth(1.25, 0.75, Math.abs(q));
  };
  var LANDS = /* @__PURE__ */ new Map();
  function landings(o, S) {
    const key2 = `${o.seed}:${S.x}:${S.y}`;
    if (LANDS.has(key2)) return LANDS.get(key2);
    const out = [];
    for (let i = 0; i < 20; i++) {
      const R5 = rng(o.seed, i), q = R5.range(-0.9, 0.9), v = R5.range(22, 34), sway = R5.range(1, 3), ph = R5.range(0, TAU), size = R5.range(0.8, 2.4);
      let land = Infinity;
      for (let a = 0; a < 6; a += 0.02) {
        const y = TOP2 + 6 + v * a, x = q * halfW(y) + Math.sin(a * 2.2 + ph) * sway;
        if (y >= -1 || S.at(x, y)) {
          land = a;
          break;
        }
      }
      out.push({ q, v, sway, ph, size, land });
    }
    LANDS.set(key2, out);
    return out;
  }
  function drawBack2(p2, t, o) {
    const C = fit(o.palette, 8);
    p2.each(-24, TOP2, 24, 0.5, (x, y, sx, sy) => {
      const I = ray(x / halfW(y), t) * (0.6 + 0.4 * smooth(TOP2, 0, y));
      if (I < 0.02) return;
      p2.blendPx(sx, sy, C[6], I * 0.13);
      p2.add(sx, sy, C[4], I * 0.22);
    });
    for (const [o2, , k, ph] of [RAYS[1], RAYS[2]])
      for (let y = TOP2; y < -1; y++) {
        const pulse = 0.5 + 0.5 * Math.sin(y * 0.11 - t / T * TAU * 3 + ph);
        p2.dot(o2 * halfW(y), y, pulse > 0.85 ? WHITE : C[6], (0.1 + 0.45 * pulse) * (0.5 + 0.5 * Math.sin(t / T * TAU * k + ph)) * smooth(TOP2, TOP2 + 20, y));
      }
    p2.glow(0, -4, 30, C[4], 0.22);
  }
  function draw4(p2, t, o) {
    const C = fit(o.palette, 8), A = o.actor, S = A ? shapeOf(A) : null;
    if (A) {
      const m = A.mask;
      for (let i = 0; i < m.w; i++)
        for (let j = 0; j < m.h; j++) {
          const c = A.pixels[j * m.w + i];
          if (!c || luma(c) < 0.15) continue;
          p2.px(A.x + i, A.y + j, mix(c, C[6], 0.35));
          break;
        }
      p2.glow(0, -30, 20, C[5], 0.22);
    }
    for (let y = 0; y <= 3; y++)
      for (let x = -24; x <= 24; x++) {
        const u = Math.hypot(x / 24, y / 4);
        if (u >= 1) continue;
        p2.dot(x, y, u < 0.3 ? y ? C[5] : WHITE : u < 0.6 ? C[5] : u < 0.85 ? C[4] : C[3], y === 0 ? Math.sqrt(1 - u) : (1 - u) * 0.7);
      }
    if (S) {
      const L = landings(o, S);
      cycle(t, T, L.length, o.seed, (g) => 3, (age, life, R5, i) => {
        const s = L[i], y = TOP2 + 6 + s.v * age, x = s.q * halfW(y) + Math.sin(age * 2.2 + s.ph) * s.sway, fade = Math.min(1, age / 0.3);
        if (age > s.land) {
          const w = (age - s.land) / 0.14;
          if (w < 1) {
            const ly = TOP2 + 6 + s.v * s.land, lx = s.q * halfW(ly) + Math.sin(s.land * 2.2 + s.ph) * s.sway;
            sparkle(p2, lx, ly, 3 * (1 - w) + 1, WHITE, C[6], 0.5 * (1 - w));
          }
          return;
        }
        const tw = 0.6 + 0.4 * Math.sin(age * (7 + i % 4) + s.ph);
        if (s.size > 1.2) sparkle(p2, x, y, s.size * tw * fade, tw > 0.85 ? WHITE : C[6], C[5], 0.35 * fade);
        else {
          p2.dot(x, y, tw > 0.8 ? WHITE : C[6], fade);
          p2.glow(x, y, 3, C[5], 0.35 * fade);
        }
      });
    }
    cycle(t, T, 16, o.seed + 9, (g) => g.range(1.2, 2.4), (age, life, R5) => {
      const u = age / life, y = TOP2 + 10 + R5.range(0, 90) + u * R5.range(6, 14), q = R5.range(-1, 1), x = q * halfW(y) + Math.sin(age * 1.7 + q * 5) * 1.5, k = Math.sin(u * Math.PI) * ray(q, t);
      if (k > 0.12) p2.dot(x, y, k > 0.45 ? WHITE : C[6], Math.min(1, k * 2.2));
    });
  }

  // pixelfx/fx/impacts/hit-spark.js
  var hit_spark_exports = {};
  __export(hit_spark_exports, {
    create: () => create5,
    meta: () => meta9
  });
  var meta9 = {
    name: "Hit spark",
    desc: "The everyday hit: a sharp, lopsided cross flare with one long ray along the blow round a white diamond core, then a cone of sparks and hot chips that fall and bounce.",
    tags: ["impact", "hit", "spark", "combat", "directional", "one-shot"],
    size: [136, 80],
    origin: [44, 64],
    duration: 0.5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffe26b", "#fff3a6", "#ffffff"], height: 20, aim: 0.1, seed: 4 }
  };
  function ray2(p2, x, y, a, L, w, C, from = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let d = from * L; d <= L; d += 0.5) {
      const u = d / L, hw = w * Math.pow(1 - u, 1.6);
      const col = u < 0.3 ? WHITE : u < 0.62 ? C[5] : u < 0.88 ? C[4] : C[3];
      p2.px(x + c * d, y + s * d, col);
      if (hw > 0.45) for (let o = 0.5; o <= hw; o += 0.5) for (const e of [-o, o]) p2.px(x + c * d - s * e, y + s * d + c * e, u < 0.3 && o < 1 ? C[5] : C[4]);
    }
  }
  function diamond(p2, x, y, r, C) {
    for (let dy = -r - 1; dy <= r + 1; dy++)
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= r) p2.px(x + dx, y + dy, WHITE);
        else if (m === r + 1) p2.px(x + dx, y + dy, C[3]);
      }
  }
  function create5(o) {
    const C = fit(o.palette, 7), R5 = new Rng(o.seed), X = 0, Y2 = -o.height, A = o.aim, floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [C[6], C[5], C[4], C[2]] });
    const lights = new Lights();
    const tilt = R5.range(-0.08, 0.08);
    const rays2 = [
      { a: A + tilt, L: R5.range(33, 37), w: 2.2 },
      { a: A + Math.PI + tilt, L: R5.range(8, 10), w: 2.2 },
      { a: A - Math.PI / 2 + tilt, L: R5.range(15, 18), w: 2.6 },
      { a: A + Math.PI / 2 + tilt, L: R5.range(10, 12), w: 2.3 },
      { a: A - Math.PI / 4 + tilt, L: R5.range(5, 7), w: 1 }
    ];
    lights.add(X, Y2, 38, C[4], 0.35, 0.18);
    lights.add(X + Math.cos(A) * 10, Y2 + Math.sin(A) * 10, 22, C[5], 0.45, 0.1);
    lights.add(X, -2, 26, C[3], 0.22, 0.22);
    for (let i = 0; i < 9; i++) {
      const a = A + R5.range(-0.6, 0.6) - 0.15, v = R5.range(170, 360);
      ps.spawn(P.SPARK, X + 1, Y2, Math.cos(a) * v, Math.sin(a) * v - 40, R5.range(0.25, 0.45), WHITE, 1, i > 6 ? R5.range(0.01, 0.03) : 0);
    }
    for (let i = 0; i < 6; i++) {
      const a = A + R5.range(-1.1, 0.5) - 0.3, v = R5.range(70, 170);
      ps.spawn(P.GRIT, X + 1, Y2, Math.cos(a) * v, Math.sin(a) * v - R5.range(30, 80), R5.range(0.35, 0.45), R5.pick([C[5], C[4], C[4], C[3]]), 1);
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        ps.update(dt);
        lights.update(dt);
      },
      draw(p2) {
        ps.draw(p2);
        if (t < 0.025) {
          for (const r of rays2) ray2(p2, X, Y2, r.a, r.L, r.w, C);
          diamond(p2, X, Y2, 4, C);
        } else if (t < 0.058) {
          for (const r of rays2) ray2(p2, X, Y2, r.a, r.L * 1.2, r.w * 0.55, C, 0.12);
          diamond(p2, X, Y2, 3, C);
        } else if (t < 0.092) {
          const r = rays2[0];
          ray2(p2, X, Y2, r.a, r.L * 1.3, 0.6, [C[0], C[1], C[2], C[3], C[3], C[4]], 0.4);
        }
        const pop = Math.exp(-t / 0.045);
        if (pop > 0.02) {
          p2.glow(X, Y2, 22, C[4], 0.3 * pop);
          p2.glow(X, Y2, 7, WHITE, 0.15 * pop);
          p2.glowLine(X, Y2, X + Math.cos(A) * 26, Y2 + Math.sin(A) * 26, 4, C[5], 0.25 * pop);
        }
        lights.draw(p2);
      }
    };
  }

  // js/skillArtwork.js
  var modules = { basic: hit_spark_exports, fireball: fireball_exports, icelance: ice_lance_exports, lightning: chain_lightning_exports, clones: magic_circle_cast_exports, dash: blink_out_exports, meteor: meteor_exports, blackhole: black_hole_exports, awaken: blessing_exports };
  function installSkillArtwork() {
    for (const [id, mod] of Object.entries(modules)) {
      const btn = document.getElementById("skill-btn-" + id);
      if (!btn) continue;
      const f = createFrame(160, 160, -80, -100), fx = createFx(mod, { seed: 1 });
      fx.update(id === "blackhole" ? 0.8 : id === "basic" ? 0.07 : 0.35);
      fx.draw(f);
      const source = document.createElement("canvas");
      source.width = source.height = 160;
      const c = source.getContext("2d"), im = c.createImageData(160, 160);
      composite(f, im.data);
      c.putImageData(im, 0, 0);
      let x0 = 160, y0 = 160, x1 = 0, y1 = 0;
      for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (im.data[(y * 160 + x) * 4 + 3] > 65) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
      const icon2 = document.createElement("canvas");
      icon2.width = icon2.height = 96;
      icon2.className = "sk-ico skill-art";
      icon2.setAttribute("aria-hidden", "true");
      const d = icon2.getContext("2d"), bg = d.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, id === "fireball" || id === "meteor" ? "#af5426" : "#236e7a");
      bg.addColorStop(1, "#132736");
      d.fillStyle = bg;
      d.fillRect(0, 0, 96, 96);
      d.imageSmoothingEnabled = true;
      if (x1 > x0) {
        const size = Math.max(x1 - x0 + 1, y1 - y0 + 1), pad = 4;
        d.drawImage(source, (x0 + x1 - size) / 2 - pad, (y0 + y1 - size) / 2 - pad, size + pad * 2, size + pad * 2, 0, 0, 96, 96);
      }
      btn.querySelector(".sk-ico")?.replaceWith(icon2);
    }
  }

  // js/icons.js
  var paths = {
    basic: "M7 14V8h3V5h3v1h3v2h3v3h2v6l-5 5H9l-4-5v-5h2m3-4v6m3-7v7m3-5v5",
    fireball: "M13 2c2 5 7 7 7 12a8 8 0 0 1-16 0c0-4 3-7 5-9-1 5 2 6 3 7 2-3 0-6 1-10Z",
    icelance: "M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8 4l4 4 4-4M8 20l4-4 4 4",
    lightning: "m14 2-9 12h7l-2 8 10-13h-7l1-7Z",
    clones: "M5 5h10v14H5V5Zm4-3h10v14M8 9h4M8 13h4",
    dash: "M3 9h8M2 14h6M7 19h5m2-16 5 4-6 6 4 5-4 5m-2-13 3 3-4 5",
    meteor: "M20 2 9 13m5-11L5 11m17-4-7 7M12 17a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
    blackhole: "M20 12a8 8 0 1 1-8-8m6 6a5 5 0 1 1-6-3m3 5a3 3 0 1 1-3-2",
    awaken: "m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1 3-6Z",
    stats: "M4 20V10h4v10m4 0V4h4v16m4 0V7h3v13",
    farm: "M12 22V10M12 15C2 15 2 4 2 4c10 0 10 11 10 11Zm0-5S12 2 22 2c0 0 0 10-10 10",
    map: "m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3V5Zm6-3v17m8-14v17",
    pets: "M7 13c0-3 3-5 5-5s5 2 5 5c5 5 2 10-2 8l-3-1-3 1c-4 2-7-3-2-8ZM3 4v4m5-6v4m8-4v4m5-2v4",
    market: "M3 9h18l-2-6H5L3 9Zm1 0v12h16V9M8 21v-7h8v7",
    forge: "m3 21 13-13m-4-5 5-2 6 6-2 5-9-9Z",
    jewels: "m3 8 4-5h10l4 5-9 14L3 8Zm0 0h18M7 3l5 19 5-19",
    disciple: "M7 7a5 5 0 1 0 10 0 5 5 0 0 0-10 0ZM3 22v-3a9 9 0 0 1 18 0v3",
    reset: "M4 8a9 9 0 1 1-1 9M4 2v6h6",
    jump: "M12 22V3m-7 7 7-7 7 7",
    potion: "M9 2h6m-5 0v7L5 18c-1 3 2 4 7 4s8-1 7-4l-5-9V2M7 16h10",
    interact: "M4 2h12v20H4V2Zm7 10h1m6-4 4 4-4 4m-3-4h7",
    mount: "M3 18c-2-6 2-9 7-9l2-6 7 2 3 7-6 2-3-2-5 4v6m9-9v9",
    auto: "M4 5h16v14H4V5Zm4 4h1m6 0h1m-8 6h8M12 1v4",
    fusion: "m5 4 7 7 7-7M5 20l7-7 7 7M2 12h20",
    gold: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-3 5h6m-6 10h6m-3-10v10",
    diamond: "m2 7 5-5h10l5 5-10 15L2 7Zm0 0h20M7 2l5 20 5-20",
    lotus: "M12 20C1 17 3 8 3 8c6 1 9 8 9 12Zm0 0C23 17 21 8 21 8c-6 1-9 8-9 12Zm0-2C4 10 12 2 12 2s8 8 0 16Z",
    hat: "m2 19 10-3 10 3-10 3-10-3Zm4-2 4-13 4 5 4 8",
    none: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM5 5l14 14"
  };
  function icon(name, cls = "ui-icon") {
    return `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.lotus}"/></svg>`;
  }
  function installIcons() {
    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = icon(el.dataset.icon) + `<span>${el.textContent.trim()}</span>`;
    });
    for (const key2 of ["basic", "fireball", "icelance", "lightning", "clones", "dash", "meteor", "blackhole", "awaken"]) {
      const b = document.getElementById("skill-btn-" + key2);
      if (b) {
        const old = b.querySelector(".sk-ico");
        if (old) old.outerHTML = icon(key2, "sk-ico");
      }
    }
    installSkillArtwork();
  }

  // js/evolution.js
  var EVOLUTIONS = [
    { species: "human", id: "novice", level: 1, name: "Ph\xE1p S\u01B0 T\u1EADp S\u1EF1", description: "Nh\xE2n v\u1EADt ng\u01B0\u1EDDi, r\xE8n luy\u1EC7n v\xF5 thu\u1EADt v\xE0 ph\xE9p thu\u1EADt \u0111\u1EA7u ti\xEAn." },
    { species: "human", id: "adept", level: 10, name: "Chi\u1EBFn Ph\xE1p S\u01B0", description: "M\u1EDF v\xF5 ph\u1EE5c chi\u1EBFn \u0111\u1EA5u, gi\xE1p vai v\xE0 ma ph\xE1p m\u1EA1nh h\u01A1n." },
    { species: "human", id: "mage", level: 30, name: "Ph\xE1p S\u01B0 Tinh Anh", description: "\xC1o cho\xE0ng kh\u1EAFc \u1EA5n, b\u1EA3o th\u1EA1ch v\xE0 kh\u1EA3 n\u0103ng l\xE0m ch\u1EE7 nguy\xEAn t\u1ED1." },
    { species: "human", id: "archmage", level: 60, name: "\u0110\u1EA1i Ph\xE1p S\u01B0", description: "B\u1EADc th\u1EA7y ma ph\xE1p v\u1EDBi linh ph\u1EE5c v\xE0 h\xE0o quang nguy\xEAn t\u1ED1." }
  ];
  function getEvolution(level3 = 1) {
    return [...EVOLUTIONS].reverse().find((e) => level3 >= e.level) || EVOLUTIONS[0];
  }
  function nextEvolution(level3 = 1) {
    return EVOLUTIONS.find((e) => e.level > level3) || null;
  }

  // js/data/items.js
  var ACADEMIES = {
    hoa: {
      id: "hoa",
      name: "H\u1ECFa Ph\xF9 L\u1EE5c",
      desc: "Tinh th\xF4ng h\u1ECFa thu\u1EADt & b\xF9a n\u1ED5, s\xE1t th\u01B0\u01A1ng ph\xE9p b\xF9ng n\u1ED5 m\u1EA1nh m\u1EBD.",
      bonus: { INT: 4, STR: 2 },
      palette: {
        robe: ["#ffb088", "#e63b2e", "#9e1c20", "#540c14"],
        trim: ["#fff0a6", "#f0b424", "#a86c10", "#593408"],
        hair: ["#3a221c", "#261412", "#14090a", "#090406"],
        hat: ["#c42b2b", "#8a1820", "#4d0b14", "#29050a"],
        crystal: ["#ffffff", "#ffd866", "#ff6a2b", "#c41e1e"]
      }
    },
    thuy: {
      id: "thuy",
      name: "Th\u1EE7y \u1EA4n S\u01B0",
      desc: "Kh\u1ED1ng ch\u1EBF b\u0103ng th\u1EE7y & h\u1ED3i ph\u1EE5c linh l\u1EF1c, b\u1EC1n b\u1EC9 giao tranh d\xE0i h\u01A1i.",
      bonus: { SPI: 4, VIT: 2 },
      palette: {
        robe: ["#9ce8ff", "#2e8ce6", "#18509e", "#0b2654"],
        trim: ["#ffffff", "#a8dcff", "#5c92c4", "#2e5278"],
        hair: ["#283b66", "#1a2647", "#10162b", "#080b17"],
        hat: ["#256bc4", "#174285", "#0c2452", "#06122b"],
        crystal: ["#ffffff", "#b4f4ff", "#38b6ff", "#1560bd"]
      }
    },
    loi: {
      id: "loi",
      name: "L\xF4i Ph\xE1p Gi\u1EA3",
      desc: "T\u1ED1c \u0111\u1ED9 thi tri\u1EC3n & ch\xED m\u1EA1ng c\u1EF1c cao, tri\u1EC7u h\u1ED3i thi\xEAn l\xF4i li\xEAn ho\xE0n.",
      bonus: { AGI: 4, INT: 2 },
      palette: {
        robe: ["#e4a8ff", "#9b42e6", "#5c1e9e", "#2d0b54"],
        trim: ["#fff8b8", "#ffd447", "#b58112", "#5e3e08"],
        hair: ["#dad4eb", "#a49bc2", "#6c638c", "#3b3552"],
        hat: ["#7430b8", "#4c1a82", "#2b0c52", "#150529"],
        crystal: ["#ffffff", "#f5b8ff", "#b84aff", "#6818b8"]
      }
    }
  };
  var HERBS = {
    huyet_nguyet: {
      id: "huyet_nguyet",
      name: "Linh Th\u1EA3o Huy\u1EBFt Nguy\u1EC7t",
      seedCost: 250,
      growSec: 36,
      sellGold: 1150,
      sellDiamond: 2,
      hpRestore: 600,
      color: ["#ff4d6d", "#c9184a", "#800f2f"],
      desc: "Th\u1EA3o d\u01B0\u1EE3c \xE1nh tr\u0103ng \u0111\u1ECF, b\xE1n gi\xE1 cao ho\u1EB7c luy\u1EC7n \u0111an t\u0103ng c\xF4ng k\xEDch."
    },
    nam_tim: {
      id: "nam_tim",
      name: "N\u1EA5m T\xEDm C\u1ED5 Ng\u1EEF",
      seedCost: 420,
      growSec: 52,
      sellGold: 1950,
      sellDiamond: 4,
      mpRestore: 450,
      color: ["#e0aaff", "#9d4edd", "#5a189a"],
      desc: "H\u1EA5p th\u1EE5 linh kh\xED c\u1ED5 ng\u1EEF, h\u1ED3i ph\u1EE5c MP d\u1ED3i d\xE0o v\xE0 r\u1EA5t \u0111\u01B0\u1EE3c s\u0103n \u0111\xF3n \u1EDF Ch\u1EE3."
    },
    hoa_bang: {
      id: "hoa_bang",
      name: "Hoa B\u0103ng Tinh Th\u1EC3",
      seedCost: 680,
      growSec: 72,
      sellGold: 3200,
      sellDiamond: 7,
      expBonus: 180,
      color: ["#caf0f8", "#48cae4", "#0077b6"],
      desc: "B\xF4ng hoa k\u1EBFt tinh t\u1EEB s\u01B0\u01A1ng l\u1EA1nh v\xF9ng cao, d\xF9ng ch\u1EBF b\xF9a & b\xE1n sinh l\u1EDDi l\u1EDBn."
    }
  };
  var FARM_STEP_NAMES = [
    "0. \u0110\u1EA5t Hoang",
    "1. \u0110\xE3 X\u1EDBi \u0110\u1EA5t Ph\xE9p",
    "2. \u0110\xE3 Gieo H\u1EA1t",
    "3. \u0110ang T\u01B0\u1EDBi & B\xF3n Ph\xE2n",
    "4. Ph\xE1t Sinh S\xE2u B\u1ECD / B\u1ECD L\u1EEDa!",
    "5. \u0110ang Sinh Tr\u01B0\u1EDFng S\u1EA1ch S\xE2u",
    "6. Ch\xEDn M\u1ECDng \u2014 S\u1EB5n S\xE0ng Thu Ho\u1EA1ch!",
    "7. H\xE9o \xDAa (Qu\xE1 H\u1EA1n 24h)"
  ];
  var PETS_CATALOG = [
    // Tier A
    { id: "meo_den", name: "M\xE8o \u0110en Ti\xEAn Tri", tier: "A", fx: "wisp", color: "#a855f7", goldBonus: 0.15, mpRegen: 4, atkPct: 0.18, desc: "+15% V\xE0ng r\u01A1i & h\u1ED3i MP." },
    { id: "coc_vang", name: "C\xF3c V\xE0ng Ng\u1EADm Ti\u1EC1n", tier: "A", fx: "slime", color: "#facc15", defBonus: 0.18, goldBonus: 0.2, atkPct: 0.15, desc: "+18% Ph\xF2ng Th\u1EE7 & +20% V\xE0ng." },
    { id: "doi_tinh", name: "D\u01A1i Tinh Th\u1EC3", tier: "A", fx: "bat", color: "#38bdf8", critBonus: 0.08, atkPct: 0.22, desc: "+8% Ch\xED M\u1EA1ng & h\u1ED7 tr\u1EE3 \u0111\xE1nh t\u1EA7m xa." },
    { id: "linh_cau", name: "Linh C\u1EA9u Canh Tr\u01B0\u1EDDn", tier: "A", fx: "ghost", color: "#fb923c", farmGuard: true, atkPct: 0.24, desc: "Canh gi\u1EEF V\u01B0\u1EDDn Linh Th\u1EA3o & c\u1EAFn tr\u1ED9m." },
    // Tier S
    { id: "tieu_long", name: "Ti\u1EC3u Long Tinh Th\u1EC3", tier: "S", fx: "wisp", color: "#22d3ee", critBonus: 0.15, atkBonus: 0.22, atkPct: 0.42, desc: "Phun c\u1EA7u n\u0103ng l\u01B0\u1EE3ng, +15% Ch\xED M\u1EA1ng, +22% S\xE1t Th\u01B0\u01A1ng." },
    { id: "ho_ly_tinh", name: "H\u1ED3 Ly Ch\xEDn \u0110u\xF4i", tier: "S", fx: "ghost", color: "#f472b6", mpRegen: 12, spellBonus: 0.25, atkPct: 0.45, desc: "+25% S\xE1t Th\u01B0\u01A1ng Ph\xE9p & h\u1ED3i MP li\xEAn t\u1EE5c." },
    // Tier SSR
    { id: "phuong_hoang", name: "Ph\u01B0\u1EE3ng Ho\xE0ng L\u1EEDa", tier: "SSR", fx: "spirit-flame", color: "#ff6b2b", atkBonus: 0.4, reviveOnce: true, farmGuard: true, atkPct: 0.78, desc: "H\u1ED3i sinh 1 l\u1EA7n m\u1ED7i b\u1EA3n \u0111\u1ED3, +40% C\xF4ng & b\u1EA3o v\u1EC7 n\xF4ng tr\u1EA1i!" },
    { id: "co_long", name: "C\u1ED5 Long Th\u1EA7n Tho\u1EA1i", tier: "SSR", fx: "arcane-orb", color: "#ffd84a", atkBonus: 0.45, allStatsPct: 0.25, farmGuard: true, atkPct: 0.85, desc: "H\xE0o quang C\u1ED5 Long: +45% C\xF4ng, +25% to\xE0n ch\u1EC9 s\u1ED1 & t\u1EF1 \u0111\xE1nh + gi\u1EEF v\u01B0\u1EDDn!" }
  ];
  var MOUNTS = [
    { id: "none", name: "\u0110i B\u1ED9", domain: "T\u1EF1 do", speedBonus: 0, costGold: 0, desc: "Di chuy\u1EC3n b\u1EB1ng hai ch\xE2n." },
    { id: "su_tu", name: "S\u01B0 T\u1EED L\u1EEDa Ho\xE0ng Kim", domain: "M\u1EB7t \u0110\u1EA5t", speedBonus: 0.45, costGold: 2500, desc: "[M\u1EB7t \u0110\u1EA5t] +45% T\u1ED1c \u0110\u1ED9, b\u1EDDm l\u1EEDa uy m\xE3nh c\xE0n qu\xE9t \u0111\u1ECBa h\xECnh." },
    { id: "dai_bang", name: "\u0110\u1EA1i B\xE0ng B\xE3o T\u1ED1", domain: "Tr\xEAn Kh\xF4ng", speedBonus: 0.65, costGold: 12e3, desc: "[Tr\xEAn Kh\xF4ng] +65% T\u1ED1c \u0110\u1ED9 bay l\u01B0\u1EE3n, s\u1EA3i c\xE1nh th\u1ED1ng l\u0129nh b\u1EA7u tr\u1EDDi." },
    { id: "ca_map", name: "C\xE1 M\u1EADp S\xF3ng Th\u1EA7n", domain: "\u0110\u1EA1i D\u01B0\u01A1ng", speedBonus: 0.8, costGold: 28e3, desc: "[\u0110\u1EA1i D\u01B0\u01A1ng] +80% T\u1ED1c \u0110\u1ED9 l\u01B0\u1EDBt tr\xEAn ng\u1ECDn s\xF3ng xanh hung m\xE3nh." },
    { id: "ca_voi", name: "C\xE1 Voi Lam Huy\u1EC1n Tho\u1EA1i", domain: "\u0110\u1EA1i D\u01B0\u01A1ng", speedBonus: 0.95, costGold: 65e3, desc: "[\u0110\u1EA1i D\u01B0\u01A1ng] +95% T\u1ED1c \u0110\u1ED9, linh th\xFA bi\u1EC3n kh\u01A1i phun tr\xE0o linh th\u1EE7y." },
    { id: "rong_xanh", name: "R\u1ED3ng Thi\xEAng \u0110\u1EA1i Vi\u1EC7t", domain: "Th\u1EA7n Tho\u1EA1i", speedBonus: 1.25, costGold: 13e4, desc: "[Th\u1EA7n Tho\u1EA1i] +125% T\u1ED1c \u0110\u1ED9 & h\xE0o quang r\u1ED3ng thi\xEAng r\u1EF1c s\xE1ng." }
  ];
  var EQUIP_SLOTS = [
    { id: "staff", name: "H\u1ED9 Th\u1EE7 Linh Quy\u1EC1n", stat: "atk", base: 18 },
    { id: "robe", name: "\xC1o Cho\xE0ng", stat: "def", base: 12 },
    { id: "hat", name: "B\u0103ng V\xF5 S\u0129", stat: "maxHp", base: 140 },
    { id: "ring", name: "Nh\u1EABn C\u1ED5 Ng\u1EEF", stat: "maxMp", base: 90 }
  ];
  var DRAGON_JEWELS = [
    "Ng\u1ECDc Linh 1 (Th\u0103ng Long)",
    "Ng\u1ECDc Linh 2 (H\u1EA1 Long)",
    "Ng\u1ECDc Linh 3 (B\u1EA3n Gi\u1ED1c)",
    "Ng\u1ECDc Linh 4 (H\u1ED3ng L\u0129nh)",
    "Ng\u1ECDc Linh 5 (Ch\u01B0 \u0110\u0103ng Ya)",
    "Ng\u1ECDc Linh 6 (B\xE0 \u0110en)",
    "Ng\u1ECDc Linh 7 (S\xF4ng H\u1EADu)"
  ];
  var MARKET_TAX = {
    gold: 0.05,
    // Thuế 5% trên giao dịch Vàng
    diamond: 0.02
    // Thuế 2% trên giao dịch Kim Cương / Linh Thạch
  };
  var MARKET_ITEMS_BASE = [
    { id: "stone_1", name: "\u0110\xE1 C\u01B0\u1EDDng H\xF3a Linh Th\u1EA1ch", currency: "gold", basePrice: 650, type: "stone", amount: 1, desc: "Nguy\xEAn li\u1EC7u \u0111\u1EADp \u0111\u1ED3 L\xF2 R\xE8n +0  th\xE0nh  +15." },
    { id: "egg_pet_a", name: "Tr\u1EE9ng Pet Huy\u1EC1n B\xED (Tier A)", currency: "gold", basePrice: 4800, type: "petEgg", amount: 1, desc: "N\u1EDF ng\u1EABu nhi\xEAn 1 Pet Tier A \u0111\u1EC3 luy\u1EC7n ho\u1EB7c Tr\xF9ng \xD4n." },
    { id: "seed_hy", name: "H\u1EA1t Linh Th\u1EA3o Huy\u1EBFt Nguy\u1EC7t", currency: "gold", basePrice: 240, type: "seed", seedId: "huyet_nguyet", amount: 1, desc: "Gieo tr\u1ED3ng trong V\u01B0\u1EDDn Linh Th\u1EA3o 8 b\u01B0\u1EDBc." },
    { id: "seed_nt", name: "H\u1EA1t N\u1EA5m T\xEDm C\u1ED5 Ng\u1EEF", currency: "gold", basePrice: 410, type: "seed", seedId: "nam_tim", amount: 1, desc: "N\u1EA5m qu\xFD gi\xE1 tr\u1ECB kinh t\u1EBF cao." },
    { id: "seed_hb", name: "H\u1EA1t Hoa B\u0103ng Tinh Th\u1EC3", currency: "diamond", basePrice: 3, type: "seed", seedId: "hoa_bang", amount: 1, desc: "Hoa b\u0103ng hi\u1EBFm, giao d\u1ECBch b\u1EB1ng Kim C\u01B0\u01A1ng (thu\u1EBF 2%)." },
    { id: "stone_pack", name: "T\xFAi 10 \u0110\xE1 Linh Th\u1EA1ch Cao C\u1EA5p", currency: "diamond", basePrice: 8, type: "stone", amount: 10, desc: "\u0110\u1EADp Ph\xE1p Kh\xED m\u1ED1c +9 tr\u1EDF l\xEAn." },
    { id: "jewel_chest", name: "M\u1EA3nh Ng\u1ECDc Linh C\u1ED5 Ng\u1EEF", currency: "diamond", basePrice: 25, type: "jewel", amount: 1, desc: "Nh\u1EADn ngay 1 vi\xEAn Ng\u1ECDc Linh Vi\u1EC7t c\xF2n thi\u1EBFu." }
  ];

  // js/data/provinceVisuals.js
  var PROVINCE_VISUALS = {
    hanoi: ["H\xE0 N\u1ED9i", "city", "Th\xE1p R\xF9a  -  H\u1ED3 Ho\xE0n Ki\u1EBFm", 21.03, 105.85],
    haiphong: ["H\u1EA3i Ph\xF2ng", "coast", "H\u1EA3i c\u1EA3ng  -  \u0110\u1EA3o C\xE1t B\xE0", 20.86, 106.68],
    bacninh: ["B\u1EAFc Ninh", "temple", "Ch\xF9a D\xE2u  -  Mi\u1EC1n Quan H\u1ECD", 21.18, 106.07],
    hungyen: ["H\u01B0ng Y\xEAn", "village", "Ph\u1ED1 Hi\u1EBFn  -  \u0110\u1ED3ng l\xFAa", 20.65, 106.06],
    quangninh: ["Qu\u1EA3ng Ninh", "bay", "V\u1ECBnh H\u1EA1 Long  -  N\xFAi \u0111\xE1 v\xF4i", 20.95, 107.08],
    ninhbinh: ["Ninh B\xECnh", "karst", "Tr\xE0ng An  -  Tam C\u1ED1c", 20.25, 105.97],
    phutho: ["Ph\xFA Th\u1ECD", "temple", "\u0110\u1EC1n H\xF9ng  -  \u0110\u1ED3i c\u1ECD", 21.32, 105.4],
    thainguyen: ["Th\xE1i Nguy\xEAn", "hills", "\u0110\u1ED3i ch\xE8  -  H\u1ED3 Ba B\u1EC3", 21.59, 105.85],
    tuyenquang: ["Tuy\xEAn Quang", "karst", "\u0110\u1ED3ng V\u0103n  -  C\u1ED5ng Tr\u1EDDi", 22.15, 105.22],
    langson: ["L\u1EA1ng S\u01A1n", "gate", "\u1EA2i Chi L\u0103ng  -  Th\xE0nh c\u1ED5", 21.85, 106.76],
    caobang: ["Cao B\u1EB1ng", "waterfall", "Th\xE1c B\u1EA3n Gi\u1ED1c", 22.67, 106.26],
    laocai: ["L\xE0o Cai", "terraces", "Sa Pa  -  Ru\u1ED9ng b\u1EADc thang", 22.34, 104],
    sonla: ["S\u01A1n La", "hills", "M\u1ED9c Ch\xE2u  -  \u0110\u1ED3i ch\xE8", 21.32, 103.91],
    dienbien: ["\u0110i\u1EC7n Bi\xEAn", "terraces", "Thung l\u0169ng M\u01B0\u1EDDng Thanh", 21.38, 103.02],
    laichau: ["Lai Ch\xE2u", "mountain", "\u0110\u1EC9nh Putaleng  -  M\xE2y n\xFAi", 22.39, 103.47],
    thanhhoa: ["Thanh H\xF3a", "gate", "Th\xE0nh Nh\xE0 H\u1ED3", 19.81, 105.78],
    nghean: ["Ngh\u1EC7 An", "village", "L\xE0ng Sen  -  D\xF2ng Lam", 18.68, 105.68],
    hatinh: ["H\xE0 T\u0129nh", "mountain", "N\xFAi H\u1ED3ng  -  S\xF4ng La", 18.34, 105.9],
    quangtri: ["Qu\u1EA3ng Tr\u1ECB", "cave", "Phong Nha  -  S\xF4ng B\u1EBFn H\u1EA3i", 16.75, 107.18],
    hue: ["Hu\u1EBF", "citadel", "\u0110\u1EA1i N\u1ED9i  -  S\xF4ng H\u01B0\u01A1ng", 16.46, 107.59],
    danang: ["\u0110\xE0 N\u1EB5ng", "bridge", "C\u1EA7u R\u1ED3ng  -  Ph\u1ED1 c\u1ED5 H\u1ED9i An", 16.05, 108.2],
    quangngai: ["Qu\u1EA3ng Ng\xE3i", "coast", "\u0110\u1EA3o L\xFD S\u01A1n  -  N\xFAi Ng\u1ECDc Linh", 15.12, 108.8],
    gialai: ["Gia Lai", "volcanic", "Ch\u01B0 \u0110\u0103ng Ya  -  Th\xE1p Ch\u0103m", 13.98, 108],
    daklak: ["\u0110\u1EAFk L\u1EAFk", "waterfall", "Th\xE1c Dray Nur  -  Nh\xE0 d\xE0i", 12.67, 108.04],
    khanhhoa: ["Kh\xE1nh H\xF2a", "cham", "Th\xE1p B\xE0  -  Bi\u1EC3n Nha Trang", 12.24, 109.19],
    lamdong: ["L\xE2m \u0110\u1ED3ng", "pine", "\u0110\xE0 L\u1EA1t  -  R\u1EEBng th\xF4ng", 11.94, 108.44],
    dongnai: ["\u0110\u1ED3ng Nai", "forest", "R\u1EEBng C\xE1t Ti\xEAn  -  S\xF4ng \u0110\u1ED3ng Nai", 10.95, 106.82],
    tayninh: ["T\xE2y Ninh", "mountain", "N\xFAi B\xE0 \u0110en  -  Th\xE1nh th\u1EA5t", 11.31, 106.1],
    hcm: ["Th\xE0nh ph\u1ED1 H\u1ED3 Ch\xED Minh", "city", "B\u1EBFn Nh\xE0 R\u1ED3ng  -  \u0110\xF4 th\u1ECB", 10.78, 106.7],
    dongthap: ["\u0110\u1ED3ng Th\xE1p", "lotus", "Tr\xE0m Chim  -  \u0110\u1ED3ng sen", 10.46, 105.63],
    vinhlong: ["V\u0129nh Long", "coconut", "C\xF9 lao  -  V\u01B0\u1EDDn d\u1EEBa", 10.25, 105.97],
    cantho: ["C\u1EA7n Th\u01A1", "market", "Ch\u1EE3 n\u1ED5i C\xE1i R\u0103ng", 10.03, 105.78],
    angiang: ["An Giang", "island", "Th\u1EA5t S\u01A1n  -  Ph\xFA Qu\u1ED1c", 10.39, 105.44],
    camau: ["C\xE0 Mau", "mangrove", "\u0110\u1EA5t M\u0169i  -  R\u1EEBng U Minh", 9.18, 105.15]
  };
  var PALETTES = {
    coast: ["#163b61", "#28759b", "#a0d7d9"],
    bay: ["#123545", "#387886", "#8dc5b8"],
    karst: ["#213c4a", "#4d737a", "#a6c4ad"],
    city: ["#19213d", "#343954", "#7d6e69"],
    village: ["#233d3a", "#52795b", "#c9c27a"],
    temple: ["#29243d", "#5a4d65", "#b48a76"],
    hills: ["#173b3d", "#407663", "#a6c79a"],
    gate: ["#25313c", "#58696b", "#bcad8e"],
    waterfall: ["#153a4d", "#427e86", "#9ed4ce"],
    terraces: ["#234747", "#5d8c73", "#ccce88"],
    mountain: ["#293f58", "#667f91", "#b5c9c8"],
    cave: ["#121c30", "#263a50", "#5e938a"],
    citadel: ["#362b44", "#765d73", "#d19d8a"],
    bridge: ["#223855", "#4f7994", "#e4b28a"],
    volcanic: ["#332539", "#794b4c", "#cd9b69"],
    cham: ["#342b43", "#996d62", "#e7c493"],
    pine: ["#183843", "#456d70", "#a2bbac"],
    forest: ["#153b34", "#32614e", "#88b68d"],
    lotus: ["#283d49", "#5e8b7a", "#b7b99b"],
    coconut: ["#214440", "#4a8d7e", "#c2d1a2"],
    market: ["#1d3f4c", "#4e818c", "#d7ba8c"],
    island: ["#143951", "#388b9a", "#acdcca"],
    mangrove: ["#182f35", "#3c6c5d", "#a1ad8b"]
  };
  function provinceVisual(id) {
    const [name, biome, landmark, lat, lon] = PROVINCE_VISUALS[id] || PROVINCE_VISUALS.hanoi;
    const sky = PALETTES[biome];
    return { name, biome, landmark, lat, lon, sky, night: ["temple", "cave", "lotus", "mangrove"].includes(biome), ground: [sky[0], sky[1], sky[2], sky[0]] };
  }
  function destinationPoint(id) {
    const v = provinceVisual(id);
    return { x: 12 + (v.lon - 102) * 10, y: 6 + (23.5 - v.lat) * 5.9 };
  }

  // js/data/provinces.js
  var REGIONS = [
    { id: 1, name: "1. B\u1EAFc B\u1ED9 T\u1ED5 \u0110\xECnh", levelRange: "Lv 1\u201320", color: "#4ade80", ground: ["#1f3a24", "#2b5230", "#3a6b3b", "#142618"], sky: ["#0c1026", "#161d40", "#222c5c"] },
    { id: 2, name: "2. Vi\u1EC7t B\u1EAFc - T\xE2y B\u1EAFc", levelRange: "Lv 21\u201340", color: "#38bdf8", ground: ["#1e323b", "#284552", "#355d6e", "#122026"], sky: ["#0a1224", "#152542", "#203960"] },
    { id: 3, name: "3. B\u1EAFc Trung B\u1ED9", levelRange: "Lv 41\u201355", color: "#fbbf24", ground: ["#382b24", "#4d3a2f", "#664d3e", "#221a16"], sky: ["#160e20", "#281938", "#3d2552"] },
    { id: 4, name: "4. Duy\xEAn H\u1EA3i & T\xE2y Nguy\xEAn", levelRange: "Lv 56\u201375", color: "#fb7185", ground: ["#3d211f", "#542d29", "#703c36", "#241312"], sky: ["#1e0d18", "#361628", "#52213b"] },
    { id: 5, name: "5. \u0110\xF4ng Nam B\u1ED9 Ma Ph\xE1p", levelRange: "Lv 76\u201395", color: "#c084fc", ground: ["#231d3b", "#312854", "#443873", "#151124"], sky: ["#0b091c", "#181338", "#261f54"] },
    { id: 6, name: "6. T\xE2y Nam B\u1ED9 S\xF4ng N\u01B0\u1EDBc", levelRange: "Lv 96\u2013120", color: "#2dd4bf", ground: ["#173330", "#204742", "#2c615a", "#0d1f1d"], sky: ["#071821", "#0f2d3b", "#194557"] }
  ];
  var PROVINCES = [
    // === 1. BẮC BỘ TỔ ĐÌNH (6) ===
    {
      id: "hanoi",
      name: "H\xE0 N\u1ED9i (L\xE0ng Ph\xF9 Th\u1EE7y)",
      regionId: 1,
      minLevel: 1,
      x: 46,
      y: 20,
      landmark: "L\xE0ng H\u01B0\u01A1ng T\xEDch  -  H\u1ED3 Ho\xE0n Ki\u1EBFm Linh M\u1EA1ch",
      neighbors: ["bacninh", "haiphong", "hungyen", "phutho", "ninhbinh"],
      monsters: [{ name: "Ma R\u01A1m T\u1EADp S\u1EF1", fx: "slime", hp: 70, atk: 7, exp: 28, gold: 18 }, { name: "B\xF9 Nh\xECn B\xED Ng\xF4", fx: "ghost", hp: 110, atk: 11, exp: 42, gold: 28 }],
      boss: { name: "C\xF3c Tinh \u0110\u1EA7m Sen", fx: "slime", hp: 520, atk: 24, exp: 260, gold: 220, jewel: 0 }
    },
    {
      id: "haiphong",
      name: "H\u1EA3i Ph\xF2ng - H\u1EA3i D\u01B0\u01A1ng",
      regionId: 1,
      minLevel: 5,
      x: 56,
      y: 21,
      landmark: "\u0110\u1EA1i C\u1EA3ng Ph\xE1p Thu\u1EADt  -  \u0110\u1EA3o C\xE1t B\xE0",
      neighbors: ["hanoi", "bacninh", "hungyen", "quangninh"],
      monsters: [{ name: "Th\u1EE7y Qu\u1EF7 C\u1EA3ng C\u1ED5", fx: "jellyfish", hp: 145, atk: 14, exp: 55, gold: 36 }, { name: "D\u01A1i \u0110\xEAm B\u1EBFn C\u1EA3ng", fx: "bat", hp: 130, atk: 16, exp: 50, gold: 34 }],
      boss: { name: "Thuy\u1EC1n Tr\u01B0\u1EDFng H\u1ED3n Ma", fx: "flying-skull", hp: 850, atk: 34, exp: 420, gold: 340 }
    },
    {
      id: "bacninh",
      name: "B\u1EAFc Ninh - B\u1EAFc Giang",
      regionId: 1,
      minLevel: 8,
      x: 51,
      y: 17,
      landmark: "Kinh B\u1EAFc C\u1ED5 T\u1EF1  -  R\u1EEBng Tr\xFAc B\xF9a Ch\xFA",
      neighbors: ["hanoi", "haiphong", "quangninh", "thainguyen", "langson"],
      monsters: [{ name: "Y\xEAu Nh\u1EC7n R\u1EEBng Tr\xFAc", fx: "eyeball", hp: 200, atk: 19, exp: 75, gold: 48 }, { name: "\u0110om \u0110\xF3m Ma Tr\u01A1i", fx: "wisp", hp: 180, atk: 21, exp: 70, gold: 45 }],
      boss: { name: "H\u1ED3 Ly Kinh B\u1EAFc", fx: "ghost", hp: 1200, atk: 44, exp: 600, gold: 480 }
    },
    {
      id: "hungyen",
      name: "H\u01B0ng Y\xEAn - Th\xE1i B\xECnh",
      regionId: 1,
      minLevel: 12,
      x: 53,
      y: 24,
      landmark: "Ph\u1ED1 Hi\u1EBFn \u0110\xE8n L\u1ED3ng  -  C\xE1nh \u0110\u1ED3ng Linh Th\u1EA3o",
      neighbors: ["hanoi", "haiphong", "ninhbinh"],
      monsters: [{ name: "B\u1ECD L\u1EEDa \u0110\u1ED3ng Chi\xEAm", fx: "wisp", hp: 260, atk: 24, exp: 105, gold: 65 }, { name: "Ma R\u01A1m Cu\u1ED3ng N\u1ED9", fx: "slime", hp: 290, atk: 26, exp: 115, gold: 70 }],
      boss: { name: "Tr\xE2u S\u1EAFt Ph\u1ED1 Hi\u1EBFn", fx: "flying-skull", hp: 1750, atk: 55, exp: 900, gold: 650 }
    },
    {
      id: "quangninh",
      name: "Qu\u1EA3ng Ninh",
      regionId: 1,
      minLevel: 15,
      x: 64,
      y: 18,
      landmark: "V\u1ECBnh H\u1EA1 Long Huy\u1EC1n \u1EA2o  -  \u0110\u1EC9nh Y\xEAn T\u1EED",
      neighbors: ["haiphong", "bacninh", "langson"],
      monsters: [{ name: "R\u1ED3ng \u0110\xE1 V\u1ECBnh C\u1ED5", fx: "flying-skull", hp: 360, atk: 32, exp: 145, gold: 88 }, { name: "H\u1ED3n Ma Th\u1EE7y Tri\u1EC1u", fx: "ghost", hp: 330, atk: 30, exp: 135, gold: 82 }],
      boss: { name: "Giao Long H\u1EA1 Long", fx: "flying-skull", hp: 2400, atk: 68, exp: 1350, gold: 950, jewel: 1 }
    },
    {
      id: "ninhbinh",
      name: "Ninh B\xECnh - H\xE0 Nam - Nam \u0110\u1ECBnh",
      regionId: 1,
      minLevel: 18,
      x: 47,
      y: 27,
      landmark: "Tr\xE0ng An Th\u1EA1ch \u0110\u1ED9ng  -  R\u1EEBng C\xFAc Ph\u01B0\u01A1ng",
      neighbors: ["hanoi", "hungyen", "phutho", "thanhhoa"],
      monsters: [{ name: "\u0110\u1ED9c N\u1EA5m Tinh", fx: "slime", hp: 450, atk: 38, exp: 190, gold: 110 }, { name: "D\u01A1i Hang \u0110\u1ED9ng", fx: "bat", hp: 410, atk: 40, exp: 180, gold: 105 }],
      boss: { name: "Tr\u01B0\u1EDFng L\xE3o N\u1EA5m \u0110\u1ED9c", fx: "eyeball", hp: 3200, atk: 82, exp: 1800, gold: 1200 }
    },
    // === 2. VIỆT BẮC - TÂY BẮC (9) ===
    {
      id: "phutho",
      name: "Ph\xFA Th\u1ECD - V\u0129nh Ph\xFAc - H\xF2a B\xECnh",
      regionId: 2,
      minLevel: 21,
      x: 39,
      y: 19,
      landmark: "\u0110\u1EC1n H\xF9ng T\u1ED5 M\u1EA1ch  -  H\u1ED3 H\xF2a B\xECnh",
      neighbors: ["hanoi", "ninhbinh", "thainguyen", "tuyenquang", "sonla", "thanhhoa"],
      monsters: [{ name: "S\u01A1n Tinh H\u1EAFc \xC1m", fx: "ghost", hp: 580, atk: 46, exp: 250, gold: 140 }, { name: "R\u1EAFn \u0110\xE1 R\u1EEBng Gi\xE0", fx: "snake", hp: 540, atk: 48, exp: 240, gold: 135 }],
      boss: { name: "Ch\u1EB1n Tinh \u0110\u1ED3i T\u1ED5", fx: "flying-skull", hp: 4400, atk: 98, exp: 2600, gold: 1650 }
    },
    {
      id: "thainguyen",
      name: "Th\xE1i Nguy\xEAn - B\u1EAFc K\u1EA1n",
      regionId: 2,
      minLevel: 24,
      x: 48,
      y: 12,
      landmark: "H\u1ED3 Ba B\u1EC3 Linh Tuy\u1EC1n  -  R\u1EEBng Ch\xE8 C\u1ED5",
      neighbors: ["bacninh", "phutho", "tuyenquang", "caobang", "langson"],
      monsters: [{ name: "Linh H\u1ED3n H\u1ED3 Ba B\u1EC3", fx: "wisp", hp: 720, atk: 54, exp: 310, gold: 170 }, { name: "Ma Nh\xE3n R\u1EEBng S\xE2u", fx: "eyeball", hp: 690, atk: 56, exp: 300, gold: 165 }],
      boss: { name: "Th\u1EE7y Qu\xE1i Ba B\u1EC3", fx: "jellyfish", hp: 5800, atk: 115, exp: 3400, gold: 2100 }
    },
    {
      id: "tuyenquang",
      name: "Tuy\xEAn Quang - H\xE0 Giang",
      regionId: 2,
      minLevel: 27,
      x: 40,
      y: 8,
      landmark: "Cao Nguy\xEAn \u0110\xE1 \u0110\u1ED3ng V\u0103n  -  C\u1ED5ng Tr\u1EDDi",
      neighbors: ["phutho", "thainguyen", "caobang", "laocai"],
      monsters: [{ name: "Kh\u1EC9 \u0110\xE1 \u0110\u1EC9nh M\xE2y", fx: "flying-skull", hp: 880, atk: 64, exp: 390, gold: 210 }, { name: "B\u01B0\u1EDBm \u0110\u1ED9c Thung L\u0169ng", fx: "butterfly", hp: 820, atk: 62, exp: 365, gold: 195 }],
      boss: { name: "Th\u1EA1ch Qu\u1EF7 \u0110\u1ED3ng V\u0103n", fx: "eyeball", hp: 7500, atk: 135, exp: 4500, gold: 2600 }
    },
    {
      id: "langson",
      name: "L\u1EA1ng S\u01A1n",
      regionId: 2,
      minLevel: 30,
      x: 58,
      y: 12,
      landmark: "\u1EA2i Chi L\u0103ng  -  \u0110\u1ED9ng Tam Thanh",
      neighbors: ["bacninh", "quangninh", "thainguyen", "caobang"],
      monsters: [{ name: "Qu\u1EF7 Bi\xEAn \u1EA2i", fx: "ghost", hp: 1050, atk: 74, exp: 480, gold: 250 }, { name: "D\u01A1i Huy\u1EBFt \u0110\u1ED9ng", fx: "bat", hp: 980, atk: 76, exp: 460, gold: 240 }],
      boss: { name: "Ma T\u01B0\u1EDBng Chi L\u0103ng", fx: "flying-skull", hp: 9400, atk: 155, exp: 5800, gold: 3200 }
    },
    {
      id: "caobang",
      name: "Cao B\u1EB1ng",
      regionId: 2,
      minLevel: 32,
      x: 50,
      y: 6,
      landmark: "Th\xE1c B\u1EA3n Gi\u1ED1c  -  Hang P\xE1c B\xF3",
      neighbors: ["thainguyen", "tuyenquang", "langson"],
      monsters: [{ name: "Tinh Linh Th\xE1c B\u1EA1c", fx: "jellyfish", hp: 1250, atk: 84, exp: 570, gold: 290 }, { name: "Ng\u1EA1 Qu\u1EF7 V\xE1ch \u0110\xE1", fx: "flying-skull", hp: 1320, atk: 88, exp: 600, gold: 310 }],
      boss: { name: "B\u1EA1ch Long B\u1EA3n Gi\u1ED1c", fx: "wisp", hp: 11500, atk: 175, exp: 7e3, gold: 3800, jewel: 2 }
    },
    {
      id: "laocai",
      name: "L\xE0o Cai - Y\xEAn B\xE1i",
      regionId: 2,
      minLevel: 34,
      x: 31,
      y: 9,
      landmark: "\u0110\u1EC9nh Fansipan  -  Ru\u1ED9ng B\u1EADc Thang M\xF9 Cang Ch\u1EA3i",
      neighbors: ["tuyenquang", "laichau", "sonla"],
      monsters: [{ name: "B\u0103ng Tinh \u0110\u1EC9nh M\xE2y", fx: "wisp", hp: 1520, atk: 96, exp: 700, gold: 340 }, { name: "\xC1c Linh Tuy\u1EBFt S\u01A1n", fx: "ghost", hp: 1600, atk: 102, exp: 740, gold: 360 }],
      boss: { name: "\u0110\u1EA1i Ma Th\u1EA7n Fansipan", fx: "flying-skull", hp: 14500, atk: 200, exp: 8800, gold: 4500 }
    },
    {
      id: "sonla",
      name: "S\u01A1n La",
      regionId: 2,
      minLevel: 36,
      x: 28,
      y: 18,
      landmark: "Cao Nguy\xEAn M\u1ED9c Ch\xE2u  -  R\u1EEBng M\u01A1 Tuy\u1EBFt",
      neighbors: ["phutho", "laocai", "dienbien", "thanhhoa"],
      monsters: [{ name: "M\u1ED9c Tinh M\u1ED9c Ch\xE2u", fx: "slime", hp: 1800, atk: 112, exp: 840, gold: 400 }, { name: "D\u1EA1 Xoa S\u01B0\u01A1ng M\xF9", fx: "bat", hp: 1750, atk: 115, exp: 820, gold: 390 }],
      boss: { name: "B\u1EA1ch H\u1ED5 Cao Nguy\xEAn", fx: "eyeball", hp: 17500, atk: 225, exp: 10500, gold: 5200 }
    },
    {
      id: "dienbien",
      name: "\u0110i\u1EC7n Bi\xEAn",
      regionId: 2,
      minLevel: 38,
      x: 20,
      y: 14,
      landmark: "C\xE1nh \u0110\u1ED3ng M\u01B0\u1EDDng Thanh  -  \u0110\xE8o Pha \u0110in",
      neighbors: ["sonla", "laichau"],
      monsters: [{ name: "Chi\u1EBFn H\u1ED3n Pha \u0110in", fx: "ghost", hp: 2100, atk: 128, exp: 990, gold: 460 }, { name: "H\u1ECFa Di\u1EC7m Qu\xE1i", fx: "wisp", hp: 2050, atk: 132, exp: 970, gold: 450 }],
      boss: { name: "T\u01B0\u1EDBng Qu\xE2n B\u1EA5t T\u1EED", fx: "flying-skull", hp: 21e3, atk: 255, exp: 12800, gold: 6e3 }
    },
    {
      id: "laichau",
      name: "Lai Ch\xE2u",
      regionId: 2,
      minLevel: 40,
      x: 23,
      y: 7,
      landmark: "\u0110\u1EC9nh Pu Si Lung  -  \u0110\xE8o \xD4 Quy H\u1ED3",
      neighbors: ["laocai", "dienbien"],
      monsters: [{ name: "Phong Linh \xD4 Quy H\u1ED3", fx: "wisp", hp: 2450, atk: 145, exp: 1180, gold: 520 }, { name: "X\xE0 V\u01B0\u01A1ng \u0110\u1EC9nh N\xFAi", fx: "snake", hp: 2500, atk: 150, exp: 1220, gold: 540 }],
      boss: { name: "Phong Ma V\u01B0\u01A1ng", fx: "eyeball", hp: 25e3, atk: 285, exp: 15500, gold: 7e3 }
    },
    // === 3. BẮC TRUNG BỘ (5) ===
    {
      id: "thanhhoa",
      name: "Thanh H\xF3a",
      regionId: 3,
      minLevel: 41,
      x: 43,
      y: 31,
      landmark: "Th\xE0nh Nh\xE0 H\u1ED3  -  Su\u1ED1i C\xE1 Th\u1EA7n C\u1EA9m L\u01B0\u01A1ng",
      neighbors: ["ninhbinh", "phutho", "sonla", "nghean"],
      monsters: [{ name: "Binh \u0110o\xE0n \u0110\u1EA5t Nung", fx: "slime", hp: 2800, atk: 160, exp: 1350, gold: 590 }, { name: "H\u1ED3n \u0110\xE1 Th\xE0nh C\u1ED5", fx: "eyeball", hp: 2950, atk: 165, exp: 1420, gold: 620 }],
      boss: { name: "Th\u1EA1ch T\u01B0\u1EDBng Lam Kinh", fx: "flying-skull", hp: 29e3, atk: 315, exp: 18500, gold: 8e3 }
    },
    {
      id: "nghean",
      name: "Ngh\u1EC7 An",
      regionId: 3,
      minLevel: 44,
      x: 40,
      y: 38,
      landmark: "\u0110\u1EC9nh P\xF9 M\xE1t  -  \u0110\u1ED3i Ch\xE8 Thanh Ch\u01B0\u01A1ng",
      neighbors: ["thanhhoa", "hatinh"],
      monsters: [{ name: "Y\xEAu Lang P\xF9 M\xE1t", fx: "bat", hp: 3400, atk: 188, exp: 1680, gold: 700 }, { name: "Ma Tr\u01A1i \u0110\u1ED3i Gi\xF3", fx: "wisp", hp: 3300, atk: 182, exp: 1620, gold: 680 }],
      boss: { name: "H\u1EAFc B\xE1o \u0110\u1EA1i Ng\xE0n", fx: "ghost", hp: 35e3, atk: 360, exp: 23e3, gold: 9500 }
    },
    {
      id: "hatinh",
      name: "H\xE0 T\u0129nh",
      regionId: 3,
      minLevel: 47,
      x: 46,
      y: 43,
      landmark: "N\xFAi H\u1ED3ng L\u0129nh  -  H\u1ED3 K\u1EBB G\u1ED7",
      neighbors: ["nghean", "quangtri"],
      monsters: [{ name: "H\u1ECFa H\u1ED3 H\u1ED3ng L\u0129nh", fx: "wisp", hp: 4100, atk: 215, exp: 2050, gold: 820 }, { name: "L\u1EC7 Qu\u1EF7 K\u1EBB G\u1ED7", fx: "ghost", hp: 4200, atk: 220, exp: 2100, gold: 850 }],
      boss: { name: "Ph\u01B0\u1EE3ng Ho\xE0ng H\u1EAFc \xC1m", fx: "flying-skull", hp: 43e3, atk: 410, exp: 28500, gold: 11e3, jewel: 3 }
    },
    {
      id: "quangtri",
      name: "Qu\u1EA3ng Tr\u1ECB - Qu\u1EA3ng B\xECnh",
      regionId: 3,
      minLevel: 50,
      x: 52,
      y: 49,
      landmark: "Hang S\u01A1n \u0110o\xF2ng  -  Th\xE0nh C\u1ED5 Qu\u1EA3ng Tr\u1ECB",
      neighbors: ["hatinh", "hue"],
      monsters: [{ name: "D\u01A1i Kh\u1ED5ng L\u1ED3 S\u01A1n \u0110o\xF2ng", fx: "bat", hp: 5e3, atk: 250, exp: 2550, gold: 980 }, { name: "Nh\u0169 Th\u1EA1ch Tinh", fx: "eyeball", hp: 5200, atk: 258, exp: 2650, gold: 1020 }],
      boss: { name: "H\u1EAFc Long S\u01A1n \u0110o\xF2ng", fx: "flying-skull", hp: 54e3, atk: 470, exp: 36e3, gold: 13500 }
    },
    {
      id: "hue",
      name: "TP. Hu\u1EBF",
      regionId: 3,
      minLevel: 53,
      x: 59,
      y: 54,
      landmark: "C\u1ED1 \u0110\xF4 Ho\xE0ng Th\xE0nh  -  S\xF4ng H\u01B0\u01A1ng Huy\u1EC1n B\xED",
      neighbors: ["quangtri", "danang"],
      monsters: [{ name: "Ma Tr\u01A1i Ho\xE0ng Th\xE0nh", fx: "wisp", hp: 6e3, atk: 290, exp: 3100, gold: 1150 }, { name: "C\u1EA5m V\u1EC7 H\u1ED3n Ma", fx: "ghost", hp: 6300, atk: 300, exp: 3250, gold: 1200 }],
      boss: { name: "Ho\xE0ng \u0110\u1EBF B\xF3ng \u0110\xEAm", fx: "flying-skull", hp: 66e3, atk: 540, exp: 45e3, gold: 16500 }
    },
    // === 4. DUYÊN HẢI & TÂY NGUYÊN (6) ===
    {
      id: "danang",
      name: "\u0110\xE0 N\u1EB5ng - Qu\u1EA3ng Nam",
      regionId: 4,
      minLevel: 56,
      x: 66,
      y: 59,
      landmark: "Th\u01B0 Vi\u1EC7n Ng\u0169 H\xE0nh S\u01A1n  -  Ph\u1ED1 C\u1ED5 H\u1ED9i An",
      neighbors: ["hue", "quangngai"],
      monsters: [{ name: "Th\u1EA1ch H\u1EA7u Ng\u0169 H\xE0nh", fx: "slime", hp: 7400, atk: 340, exp: 3900, gold: 1400 }, { name: "\u0110\xE8n L\u1ED3ng Y\xEAu Qu\xE1i", fx: "wisp", hp: 7200, atk: 335, exp: 3800, gold: 1360 }],
      boss: { name: "K\u1EF3 L\xE2n Ng\u0169 H\xE0nh", fx: "eyeball", hp: 82e3, atk: 620, exp: 56e3, gold: 2e4 }
    },
    {
      id: "quangngai",
      name: "Qu\u1EA3ng Ng\xE3i - Kon Tum",
      regionId: 4,
      minLevel: 60,
      x: 64,
      y: 65,
      landmark: "\u0110\u1EC9nh Ng\u1ECDc Linh  -  \u0110\u1EA3o L\xFD S\u01A1n",
      neighbors: ["danang", "gialai"],
      monsters: [{ name: "S\xE2m Tinh Ng\u1ECDc Linh", fx: "slime", hp: 9200, atk: 400, exp: 4900, gold: 1700 }, { name: "H\u1EA3i Y\xEAu L\xFD S\u01A1n", fx: "jellyfish", hp: 9500, atk: 410, exp: 5100, gold: 1760 }],
      boss: { name: "Th\u1EA7n R\u1EEBng Ng\u1ECDc Linh", fx: "ghost", hp: 105e3, atk: 730, exp: 72e3, gold: 25e3 }
    },
    {
      id: "gialai",
      name: "Gia Lai - B\xECnh \u0110\u1ECBnh",
      regionId: 4,
      minLevel: 64,
      x: 67,
      y: 71,
      landmark: "N\xFAi L\u1EEDa Ch\u01B0 \u0110\u0103ng Ya  -  Th\xE1p Ch\u0103m \u0110\u1ED3 B\xE0n",
      neighbors: ["quangngai", "daklak"],
      monsters: [{ name: "Ng\u01B0\u1EDDi \u0110\xE1 Bazan", fx: "eyeball", hp: 11500, atk: 475, exp: 6200, gold: 2100 }, { name: "H\u1ECFa H\u1ED3 Ch\xEDn \u0110u\xF4i", fx: "wisp", hp: 12e3, atk: 495, exp: 6500, gold: 2200 }],
      boss: { name: "Th\u1EA7n L\u1EEDa Ch\u01B0 \u0110\u0103ng Ya", fx: "flying-skull", hp: 135e3, atk: 860, exp: 92e3, gold: 32e3, jewel: 4 }
    },
    {
      id: "daklak",
      name: "\u0110\u1EAFk L\u1EAFk - Ph\xFA Y\xEAn",
      regionId: 4,
      minLevel: 68,
      x: 62,
      y: 76,
      landmark: "Th\xE1c Dray Nur  -  G\xE0nh \u0110\xE1 \u0110\u0129a",
      neighbors: ["gialai", "khanhhoa", "lamdong"],
      monsters: [{ name: "Voi Ma Ph\xE1p B\u1EA3n \u0110\xF4n", fx: "slime", hp: 14500, atk: 570, exp: 7900, gold: 2600 }, { name: "H\u1EAFc \u0110i\u1EC7p Dray Nur", fx: "butterfly", hp: 14e3, atk: 560, exp: 7700, gold: 2500 }],
      boss: { name: "T\xF9 Tr\u01B0\u1EDDng B\xF3ng T\u1ED1i", fx: "ghost", hp: 17e4, atk: 1020, exp: 118e3, gold: 4e4 }
    },
    {
      id: "khanhhoa",
      name: "Kh\xE1nh H\xF2a - Ninh Thu\u1EADn",
      regionId: 4,
      minLevel: 71,
      x: 71,
      y: 80,
      landmark: "Th\xE1p P\xF4 Klong Garai  -  V\u1ECBnh Nha Trang",
      neighbors: ["daklak", "lamdong"],
      monsters: [{ name: "X\xE1c \u01AF\u1EDBp Th\xE1p Ch\xE0m", fx: "ghost", hp: 17500, atk: 670, exp: 9600, gold: 3100 }, { name: "Th\u1EE7y T\u1ED9c Nha Trang", fx: "jellyfish", hp: 18e3, atk: 690, exp: 9900, gold: 3200 }],
      boss: { name: "Long V\u01B0\u01A1ng Bi\u1EC3n \u0110\xF4ng", fx: "flying-skull", hp: 21e4, atk: 1200, exp: 148e3, gold: 48e3 }
    },
    {
      id: "lamdong",
      name: "L\xE2m \u0110\u1ED3ng - \u0110\u1EAFk N\xF4ng - B\xECnh Thu\u1EADn",
      regionId: 4,
      minLevel: 74,
      x: 61,
      y: 83,
      landmark: "\u0110\u1EC9nh Langbiang  -  \u0110\u1ED3i C\xE1t Bay M\u0169i N\xE9",
      neighbors: ["daklak", "khanhhoa", "dongnai"],
      monsters: [{ name: "Ma S\u01B0\u01A1ng Langbiang", fx: "ghost", hp: 21500, atk: 780, exp: 12e3, gold: 3700 }, { name: "Sa M\u1EA1c Th\u1EA7n Th\xFA", fx: "snake", hp: 22e3, atk: 800, exp: 12400, gold: 3850 }],
      boss: { name: "N\u1EEF Ho\xE0ng S\u01B0\u01A1ng M\xF9", fx: "wisp", hp: 26e4, atk: 1420, exp: 185e3, gold: 58e3 }
    },
    // === 5. ĐÔNG NAM BỘ MA PHÁP (3) ===
    {
      id: "dongnai",
      name: "\u0110\u1ED3ng Nai - B\xECnh Ph\u01B0\u1EDBc",
      regionId: 5,
      minLevel: 76,
      x: 54,
      y: 84,
      landmark: "V\u01B0\u1EDDn Qu\u1ED1c Gia C\xE1t Ti\xEAn  -  N\xFAi Ch\u1EE9a Chan",
      neighbors: ["lamdong", "tayninh", "hcm"],
      monsters: [{ name: "C\u01A1 Gi\u1EDBi Ma Ph\xE1p", fx: "eyeball", hp: 26e3, atk: 910, exp: 14800, gold: 4500 }, { name: "Qu\u1EF7 R\u1EEBng C\xE1t Ti\xEAn", fx: "bat", hp: 25500, atk: 890, exp: 14400, gold: 4400 }],
      boss: { name: "Golem Ma L\u1EF1c", fx: "flying-skull", hp: 32e4, atk: 1680, exp: 23e4, gold: 7e4 }
    },
    {
      id: "tayninh",
      name: "T\xE2y Ninh - Long An",
      regionId: 5,
      minLevel: 82,
      x: 43,
      y: 84,
      landmark: "N\xFAi B\xE0 \u0110en  -  \u0110\u1ED3ng Th\xE1p M\u01B0\u1EDDi B\u1EAFc",
      neighbors: ["dongnai", "hcm", "dongthap"],
      monsters: [{ name: "Qu\u1EF7 H\xFAt H\u1ED3n", fx: "ghost", hp: 35e3, atk: 1180, exp: 20500, gold: 5800 }, { name: "H\u1EAFc Linh \u0110\u1EC9nh V\xE2n S\u01A1n", fx: "wisp", hp: 36e3, atk: 1220, exp: 21200, gold: 6e3 }],
      boss: { name: "H\u1EAFc \u0110\u1EBF B\xE0 \u0110en", fx: "eyeball", hp: 44e4, atk: 2150, exp: 32e4, gold: 95e3, jewel: 5 }
    },
    {
      id: "hcm",
      name: "TP. HCM - B\xECnh D\u01B0\u01A1ng - BRVT",
      regionId: 5,
      minLevel: 88,
      x: 50,
      y: 88,
      landmark: "\u0110\u1EA1i \u0110\xF4 Th\u1ECB Ph\xF9 Th\u1EE7y S\xE0i G\xF2n  -  B\u1EBFn B\u1EA1ch \u0110\u1EB1ng",
      neighbors: ["dongnai", "tayninh", "dongthap", "vinhlong"],
      monsters: [{ name: "Ph\xF9 Th\u1EE7y H\u1EAFc \xC1m \u0110\xF4 Th\u1ECB", fx: "ghost", hp: 48e3, atk: 1550, exp: 29e3, gold: 7800 }, { name: "H\u1ED3n M\xE1y H\u01A1i N\u01B0\u1EDBc", fx: "eyeball", hp: 5e4, atk: 1620, exp: 30500, gold: 8200 }],
      boss: { name: "\u0110\u1EA1i Ph\xE1p S\u01B0 Ph\u1EA3n \u0110\u1ED3", fx: "flying-skull", hp: 62e4, atk: 2800, exp: 46e4, gold: 13e4 }
    },
    // === 6. TÂY NAM BỘ SÔNG NƯỚC (5) ===
    {
      id: "dongthap",
      name: "\u0110\u1ED3ng Th\xE1p - Ti\u1EC1n Giang",
      regionId: 6,
      minLevel: 96,
      x: 42,
      y: 90,
      landmark: "\u0110\u1EA7m L\u1EA7y Tr\xE0m Chim  -  V\u01B0\u1EDDn Sen H\u1ED3ng",
      neighbors: ["tayninh", "hcm", "vinhlong", "cantho", "angiang"],
      monsters: [{ name: "H\u1EA1c Tinh \u0110\u1EA7m L\u1EA7y", fx: "bat", hp: 68e3, atk: 2100, exp: 42e3, gold: 10500 }, { name: "\u0110\u1ED9c X\xE0 \u0110\u1ED3ng Th\xE1p", fx: "snake", hp: 71e3, atk: 2200, exp: 44e3, gold: 11e3 }],
      boss: { name: "Ch\xFAa \u0110\u1EA7m Tr\xE0m Chim", fx: "jellyfish", hp: 9e5, atk: 3800, exp: 68e4, gold: 185e3 }
    },
    {
      id: "vinhlong",
      name: "V\u0129nh Long - B\u1EBFn Tre - Tr\xE0 Vinh",
      regionId: 6,
      minLevel: 102,
      x: 49,
      y: 93,
      landmark: "X\u1EE9 D\u1EEBa C\u1ED5 T\u1EF1  -  C\xF9 Lao An B\xECnh",
      neighbors: ["hcm", "dongthap", "cantho"],
      monsters: [{ name: "M\u1ED9c Qu\u1EF7 D\u1EEBa Xanh", fx: "slime", hp: 88e3, atk: 2650, exp: 56e3, gold: 13500 }, { name: "Th\u1EE7y Linh C\u1EEDu Long", fx: "jellyfish", hp: 92e3, atk: 2780, exp: 59e3, gold: 14200 }],
      boss: { name: "C\u1EEDu \u0110\u1EA7u X\xE0", fx: "snake", hp: 125e4, atk: 4900, exp: 92e4, gold: 24e4 }
    },
    {
      id: "cantho",
      name: "C\u1EA7n Th\u01A1 - S\xF3c Tr\u0103ng - H\u1EADu Giang",
      regionId: 6,
      minLevel: 108,
      x: 41,
      y: 94,
      landmark: "Ch\u1EE3 N\u1ED5i \u0110\xE8n L\u1ED3ng C\xE1i R\u0103ng  -  Ch\xF9a D\u01A1i",
      neighbors: ["dongthap", "vinhlong", "angiang", "camau"],
      monsters: [{ name: "Ma \u0110\xE8n Ch\u1EE3 N\u1ED5i", fx: "wisp", hp: 115e3, atk: 3400, exp: 75e3, gold: 17500 }, { name: "Huy\u1EBFt B\u1EE9c Ch\xF9a D\u01A1i", fx: "bat", hp: 12e4, atk: 3550, exp: 78e3, gold: 18200 }],
      boss: { name: "Thu\u1ED3ng Lu\u1ED3ng S\xF4ng H\u1EADu", fx: "jellyfish", hp: 17e5, atk: 6200, exp: 128e4, gold: 32e4, jewel: 6 }
    },
    {
      id: "angiang",
      name: "An Giang - Ki\xEAn Giang",
      regionId: 6,
      minLevel: 114,
      x: 32,
      y: 91,
      landmark: "Th\u1EA5t S\u01A1n Huy\u1EC1n B\xED  -  \u0110\u1EA3o Ng\u1ECDc Ph\xFA Qu\u1ED1c",
      neighbors: ["dongthap", "cantho", "camau"],
      monsters: [{ name: "Th\u1EA5t S\u01A1n Y\xEAu T\u0103ng", fx: "ghost", hp: 15e4, atk: 4300, exp: 98e3, gold: 22500 }, { name: "H\u1EA3i Long Ph\xFA Qu\u1ED1c", fx: "flying-skull", hp: 158e3, atk: 4500, exp: 104e3, gold: 24e3 }],
      boss: { name: "Thi\xEAn H\u1ED5 Th\u1EA5t S\u01A1n", fx: "eyeball", hp: 23e5, atk: 7800, exp: 175e4, gold: 42e4 }
    },
    {
      id: "camau",
      name: "C\xE0 Mau - B\u1EA1c Li\xEAu",
      regionId: 6,
      minLevel: 120,
      x: 37,
      y: 98,
      landmark: "\u0110\u1EA5t M\u0169i T\u1EADn C\xF9ng  -  R\u1EEBng Tr\xE0m U Minh",
      neighbors: ["cantho", "angiang"],
      monsters: [{ name: "Thu\u1ED3ng Lu\u1ED3ng \u0110en", fx: "snake", hp: 2e5, atk: 5600, exp: 135e3, gold: 3e4 }, { name: "\xC1c Ma U Minh", fx: "flying-skull", hp: 215e3, atk: 5900, exp: 145e3, gold: 32e3 }],
      boss: { name: "Ma V\u01B0\u01A1ng H\u1EAFc \xC1m Th\xF4n Thi\xEAn", fx: "flying-skull", hp: 35e5, atk: 10500, exp: 3e6, gold: 75e4 }
    }
  ];
  for (const province of PROVINCES) {
    const visual = provinceVisual(province.id);
    province.previousName = province.name;
    province.name = visual.name;
    province.landmark = visual.landmark;
    Object.assign(province, destinationPoint(province.id));
  }
  function getProvince(id) {
    return PROVINCES.find((p2) => p2.id === id) || PROVINCES[0];
  }
  function getRegion(regionId) {
    return REGIONS.find((r) => r.id === regionId) || REGIONS[0];
  }

  // js/state.js
  var STAT_CAP = 201;
  var SAVE_KEY = "lang_phu_thuy_pixelfx_v1";
  var SECRET_SALT = "LPT_34_LINH_TINH_ANTI_F12_SALT_2026";
  function expForNextLevel(level3) {
    return Math.floor(100 * Math.pow(Math.max(1, level3), 2.5));
  }
  function signValue(payloadStr) {
    let h = 2166136261;
    const full = payloadStr + "|" + SECRET_SALT;
    for (let i = 0; i < full.length; i++) {
      h ^= full.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  function createInitialState(config = {}) {
    const academyId = config.academy || "hoa";
    const acad = ACADEMIES[academyId] || ACADEMIES.hoa;
    const nowSec = Math.floor(Date.now() / 1e3);
    const stats = {
      STR: 10 + (acad.bonus.STR || 0),
      AGI: 10 + (acad.bonus.AGI || 0),
      VIT: 10 + (acad.bonus.VIT || 0),
      INT: 10 + (acad.bonus.INT || 0),
      SPI: 10 + (acad.bonus.SPI || 0)
    };
    const plots = Array.from({ length: 6 }, (_, idx) => ({
      id: idx,
      step: 0,
      // 0..7 (8 bước)
      herbId: null,
      plantedAt: 0,
      lastActionAt: nowSec,
      watered: false,
      fertilized: false,
      bugged: false,
      trapType: idx === 0 ? "bua_cam" : null,
      // Mặc định ô 0 có Bẫy Bùa Cạm mẫu
      sig: ""
    }));
    plots.forEach((p2) => {
      p2.sig = computePlotSig(p2);
    });
    const state2 = {
      server: config.server || "V\u0169 Tr\u1EE5 1: Th\u0103ng Long",
      playerName: config.name || "Ti\u1EC3u Ph\xF9 Th\u1EE7y",
      academy: academyId,
      hat: config.hat || "witch",
      level: 1,
      exp: 0,
      statPoints: 10,
      stats,
      gold: 8500,
      diamonds: 35,
      provinceId: "hanoi",
      visitedProvinces: ["hanoi"],
      // Chạm Cột Đá Linh Mạch để mở khóa Xanh
      hp: 320,
      mp: 180,
      awakenedTimer: 0,
      // Hành trang & nguyên liệu
      inventory: {
        stones: 12,
        herbs: { huyet_nguyet: 1, nam_tim: 0, hoa_bang: 0 },
        seeds: { huyet_nguyet: 3, nam_tim: 2, hoa_bang: 1 },
        traps: { bua_cam: 2, linh_cau_bua: 1 },
        jewels: [false, false, false, false, false, false, false],
        potionsHp: 8,
        potionsMp: 8
      },
      // Trang bị & Cường hóa (+0 .. +15)
      equip: {
        staff: 0,
        robe: 0,
        hat: 0,
        ring: 0
      },
      // Thú cưỡi (Mặt Đất / Trên Không / Đại Dương / Thần Thoại)
      ownedMounts: ["none", "su_tu"],
      activeMount: "none",
      // Pet & Trùng Ôn
      pets: [
        { uid: "p_init_1", ...PETS_CATALOG[0], level: 1 },
        { uid: "p_init_2", ...PETS_CATALOG[3], level: 1 }
      ],
      activePetUid: "p_init_1",
      // Đệ tử AI 4 chế độ + Hợp thể
      disciple: {
        name: "Ti\u1EC3u \u0110\u1ED3ng Linh \u1EA4n",
        unlocked: true,
        level: 1,
        mode: "attack",
        // attack | defend | follow | rest
        autoLoot: true,
        autoHealHpPct: 45,
        autoHealMpPct: 35,
        intimacy: 40,
        fusionTimer: 0,
        fusionCooldown: 0
      },
      // Vườn Linh Thảo 8 Bước & Anti-Cheat Clock
      farm: {
        plots,
        lastServerTick: nowSec,
        thiefCatches: 0,
        finesCollected: 0,
        guardPetEnabled: true
      },
      // Chợ Phù Thủy (Sạp Hàng Tự Do)
      market: {
        listings: generateNpcMarketListings(),
        myListings: [],
        totalTaxPaidGold: 0,
        totalTaxPaidDiamond: 0
      },
      // Thống kê chiến đấu & nhật ký
      kills: 0,
      bossKills: 0,
      revivedUsedInMap: false,
      antiCheatWarnings: 0,
      logs: [
        "Ch\xE0o m\u1EEBng \u0111\u1EBFn v\u1EDBi L\xE0ng Ph\xF9 Th\u1EE7y \u2014 Huy\u1EC1n T\xEDch 34 Linh T\u1EC9nh!",
        "M\u1EB9o: Ch\u1EA1y t\u1EDBi C\u1ED9t \u0110\xE1 Linh M\u1EA1ch \u1EDF m\u1ED7i t\u1EC9nh \u0111\u1EC3 chuy\u1EC3n Waypoint t\u1EEB V\xE0ng sang Xanh."
      ]
    };
    recalcVitality(state2, true);
    return state2;
  }
  function computePlotSig(plot2) {
    return signValue(`${plot2.id}:${plot2.step}:${plot2.herbId || ""}:${plot2.plantedAt}:${plot2.lastActionAt}:${plot2.watered ? 1 : 0}:${plot2.bugged ? 1 : 0}`);
  }
  function verifyPlotSig(plot2) {
    return plot2.sig === computePlotSig(plot2);
  }
  function generateNpcMarketListings() {
    return MARKET_ITEMS_BASE.map((item, idx) => ({
      uid: "mkt_npc_" + idx,
      seller: idx % 2 === 0 ? "L\xE3o Ph\xE1p S\u01B0 Ch\u1EE3 B\u01B0\u1EDFi" : "Th\u01B0\u01A1ng Nh\xE2n C\u1ED1 \u0110\xF4",
      isPlayer: false,
      ...item,
      price: item.basePrice,
      taxRate: MARKET_TAX[item.currency]
    }));
  }
  function getActivePet(state2) {
    return state2.pets.find((p2) => p2.uid === state2.activePetUid) || null;
  }
  function computeDerivedStats(state2) {
    const s = state2.stats;
    const pet = getActivePet(state2);
    const allMul = 1 + (pet?.allStatsPct || 0) + (state2.disciple.fusionTimer > 0 ? 0.35 : 0);
    const maxEquipLv = Math.max(state2.equip.staff, state2.equip.robe, state2.equip.hat, state2.equip.ring);
    const str = Math.floor(s.STR * allMul);
    const agi = Math.floor(s.AGI * allMul);
    const vit = Math.floor(s.VIT * allMul);
    const intel = Math.floor(s.INT * allMul);
    const spi = Math.floor(s.SPI * allMul);
    const maxHp = Math.floor(180 + vit * 26 + state2.level * 22 + state2.equip.hat * 95);
    const maxMp = Math.floor(110 + intel * 16 + spi * 8 + state2.level * 12 + state2.equip.ring * 55);
    const physAtk = Math.floor(18 + str * 2.8 + state2.equip.staff * 16);
    const spellAtk = Math.floor(24 + intel * 3.6 + spi * 0.9 + state2.equip.staff * 22);
    const def = Math.floor(8 + vit * 1.4 + state2.equip.robe * 10);
    const critRate = Math.min(0.65, 0.06 + agi * 22e-4 + (pet?.critBonus || 0));
    const dodgeRate = Math.min(0.45, 0.03 + agi * 18e-4);
    const moveSpeed = 76 + agi * 0.28 + (state2.awakenedTimer > 0 ? 22 : 0);
    const castSpeedMul = 1 + agi * 25e-4 + (state2.awakenedTimer > 0 ? 0.3 : 0);
    const awakenMul = state2.awakenedTimer > 0 ? 1.65 : 1;
    const petAtkMul = 1 + (pet?.atkBonus || 0) + (pet?.spellBonus || 0);
    const finalSpellAtk = Math.floor(spellAtk * awakenMul * petAtkMul);
    const finalPhysAtk = Math.floor(physAtk * awakenMul * (1 + (pet?.atkBonus || 0)));
    return {
      str,
      agi,
      vit,
      intel,
      spi,
      maxHp,
      maxMp,
      physAtk: finalPhysAtk,
      spellAtk: finalSpellAtk,
      def,
      critRate,
      dodgeRate,
      moveSpeed,
      castSpeedMul,
      maxEquipLv
    };
  }
  function recalcVitality(state2, fillFull = false) {
    const d = computeDerivedStats(state2);
    state2.derived = d;
    if (fillFull) {
      state2.hp = d.maxHp;
      state2.mp = d.maxMp;
    } else {
      state2.hp = Math.min(state2.hp, d.maxHp);
      state2.mp = Math.min(state2.mp, d.maxMp);
    }
    return d;
  }
  function allocateStat(state2, key2, amount = 1) {
    if (!(key2 in state2.stats)) return { ok: false, msg: "Ch\u1EC9 s\u1ED1 kh\xF4ng h\u1EE3p l\u1EC7." };
    if (state2.statPoints < amount) return { ok: false, msg: "Kh\xF4ng \u0111\u1EE7 \u0111i\u1EC3m ti\u1EC1m n\u0103ng." };
    if (state2.stats[key2] >= STAT_CAP) return { ok: false, msg: `${key2} \u0111\xE3 \u0111\u1EA1t tr\u1EA7n ${STAT_CAP} \u0111i\u1EC3m!` };
    const addAmt = Math.min(amount, state2.statPoints, STAT_CAP - state2.stats[key2]);
    state2.stats[key2] += addAmt;
    state2.statPoints -= addAmt;
    recalcVitality(state2, false);
    return { ok: true, msg: `\u0110\xE3 t\u0103ng +${addAmt} ${key2} (${state2.stats[key2]}/${STAT_CAP}).` };
  }
  function grantExp(state2, amount) {
    const oldForm = getEvolution(state2.level);
    state2.exp += Math.max(0, Math.floor(amount));
    let leveled = 0;
    while (state2.level < 120) {
      const need = expForNextLevel(state2.level);
      if (state2.exp >= need) {
        state2.exp -= need;
        state2.level += 1;
        state2.statPoints += 5;
        state2.disciple.level = Math.max(state2.disciple.level, state2.level);
        leveled++;
      } else {
        break;
      }
    }
    if (leveled > 0) {
      recalcVitality(state2, true);
      addLog(state2, `Th\u0103ng c\u1EA5p Lv.${state2.level}! Nh\u1EADn +${leveled * 5} \u0111i\u1EC3m Ti\u1EC1m N\u0103ng (Cap ${STAT_CAP}).`);
    }
    const newForm = getEvolution(state2.level);
    if (newForm.id !== oldForm.id) addLog(state2, ` TI\u1EBEN H\xD3A: ${oldForm.name}  th\xE0nh  ${newForm.name}!`);
    return leveled;
  }
  function getWaypointStatus(state2, province) {
    const prov = typeof province === "string" ? getProvince(province) : province;
    const levelOk = state2.level >= prov.minLevel;
    const visited = state2.visitedProvinces.includes(prov.id);
    if (levelOk && visited) return "green";
    if (levelOk && !visited) return "yellow";
    return "gray";
  }
  function addLog(state2, text) {
    state2.logs.unshift(`[${(/* @__PURE__ */ new Date()).toLocaleTimeString("vi-VN", { hour12: false })}] ${text}`);
    if (state2.logs.length > 40) state2.logs.length = 40;
  }
  function saveState(state2) {
    try {
      const payload = JSON.stringify(state2);
      const envelope = { payload, sig: signValue(payload), savedAt: Math.floor(Date.now() / 1e3) };
      localStorage.setItem(SAVE_KEY, JSON.stringify(envelope));
    } catch {
    }
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const env = JSON.parse(raw);
      if (!env || !env.payload || signValue(env.payload) !== env.sig) {
        return { tampered: true };
      }
      const parsed = JSON.parse(env.payload);
      recalcVitality(parsed, false);
      return { state: parsed, tampered: false };
    } catch {
      return null;
    }
  }
  function clearSavedState() {
    localStorage.removeItem(SAVE_KEY);
  }

  // js/world.js
  var WORLD_W = 1920;
  var GROUND_Y = 232;
  var GRAVITY2 = 560;
  var MONOLITH_X = 960;
  var MONOLITH_Y = 186;
  var LEFT_PORTAL_X = 52;
  var LEFT_PORTAL_Y = GROUND_Y;
  var PORTAL_X = 1860;
  var PORTAL_Y = GROUND_Y;
  var PLATFORMS = [
    { x: 285, y: 174, w: 115 },
    { x: 430, y: 126, w: 120 },
    { x: 605, y: 78, w: 130 },
    { x: 1080, y: 92, w: 115 },
    { x: 1420, y: 84, w: 110 },
    { x: 430, y: 186, w: 120 },
    { x: 600, y: 146, w: 110 },
    { x: 760, y: 176, w: 95 },
    { x: 890, y: 186, w: 140 },
    // Bệ đặt Cột Đá Linh Mạch (x = 960)
    { x: 1080, y: 142, w: 115 },
    { x: 1250, y: 180, w: 125 },
    { x: 1420, y: 136, w: 110 },
    { x: 1580, y: 184, w: 130 }
  ];
  var FARM_PLOT_POSITIONS = [
    { id: 0, x: 245, y: GROUND_Y },
    { id: 1, x: 277, y: GROUND_Y },
    { id: 2, x: 309, y: GROUND_Y },
    { id: 3, x: 341, y: GROUND_Y },
    { id: 4, x: 373, y: GROUND_Y },
    { id: 5, x: 405, y: GROUND_Y }
  ];
  var FLYING_TYPES = /* @__PURE__ */ new Set(["flying-skull", "bat", "wisp", "ghost", "butterfly", "jellyfish"]);
  var WorldManager = class {
    constructor() {
      this.province = getProvince("hanoi");
      this.region = getRegion(1);
      this.enemies = [];
      this.drops = [];
      this.bossSpawnTimer = 6;
      this.nextUid = 1;
    }
    loadProvince(provinceId) {
      this.province = getProvince(provinceId);
      this.region = getRegion(this.province.regionId);
      this.enemies = [];
      this.drops = [];
      this.bossSpawnTimer = 7;
      for (let i = 0; i < 7; i++) {
        this.spawnMonster(500 + i * 165 + (Math.random() * 30 - 15));
      }
    }
    spawnMonster(xOverride = null, isBoss = false) {
      const prov = this.province;
      if (isBoss) {
        const b = prov.boss;
        this.enemies.push({
          uid: "e_" + this.nextUid++,
          name: b.name,
          fx: b.fx,
          isBoss: true,
          isFlying: FLYING_TYPES.has(b.fx),
          jewel: b.jewel !== void 0 ? b.jewel : null,
          x: 1680,
          y: FLYING_TYPES.has(b.fx) ? 168 : GROUND_Y,
          vy: 0,
          hp: b.hp,
          maxHp: b.hp,
          atk: b.atk,
          exp: b.exp,
          gold: b.gold,
          flip: true,
          hitFlash: 0,
          slowTimer: 0,
          attackCd: 1.5,
          seed: this.nextUid * 17 % 97 + 1,
          fxInst: null
        });
        return;
      }
      const list = prov.monsters;
      const tmpl = list[Math.floor(Math.random() * list.length)];
      const isFlying = FLYING_TYPES.has(tmpl.fx);
      const x = xOverride ?? 490 + Math.random() * 1160;
      const y = isFlying ? 105 + Math.random() * 75 : GROUND_Y;
      this.enemies.push({
        uid: "e_" + this.nextUid++,
        name: tmpl.name,
        fx: tmpl.fx,
        isBoss: false,
        isFlying,
        x,
        y,
        homeX: x,
        homeY: y,
        vy: 0,
        hp: tmpl.hp,
        maxHp: tmpl.hp,
        atk: tmpl.atk,
        exp: tmpl.exp,
        gold: tmpl.gold,
        flip: Math.random() < 0.5,
        hitFlash: 0,
        slowTimer: 0,
        attackCd: 1.2 + Math.random(),
        seed: this.nextUid * 31 % 97 + 1,
        fxInst: null
      });
    }
    spawnDrop(x, y, type, value = 1, label = "") {
      this.drops.push({
        uid: "d_" + this.nextUid++,
        x: Math.max(40, Math.min(WORLD_W - 40, x + (Math.random() * 20 - 10))),
        y: Math.min(GROUND_Y, y),
        vy: -95,
        type,
        value,
        label,
        age: 0
      });
    }
    update(dt, player2, onEnemyAttackPlayer2) {
      const normals = this.enemies.filter((e) => !e.isBoss);
      if (normals.length < 7) {
        this.spawnMonster();
      }
      const hasBoss = this.enemies.some((e) => e.isBoss);
      if (!hasBoss) {
        this.bossSpawnTimer -= dt;
        if (this.bossSpawnTimer <= 0) {
          this.spawnMonster(1680, true);
          this.bossSpawnTimer = 20;
        }
      }
      for (const e of this.enemies) {
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
        if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (e.attackCd > 0) e.attackCd = Math.max(0, e.attackCd - dt);
        const speedMul = e.slowTimer > 0 ? 0.6 : 1;
        const dx = player2.x - e.x;
        const dy = player2.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < (e.isBoss ? 250 : 175) && player2.x > 420) {
          e.flip = dx < 0;
          if (dist > 24) {
            const spd = (e.isBoss ? 44 : 34) * speedMul;
            e.x += Math.sign(dx) * spd * dt;
            if (e.isFlying) {
              e.y += Math.sign(dy) * spd * 0.75 * dt;
            } else if (player2.y < e.y - 24 && e.y >= GROUND_Y - 1) {
              e.vy = -175;
            }
          } else if (e.attackCd <= 0) {
            e.attackCd = e.isBoss ? 1.3 : 1.7;
            onEnemyAttackPlayer2(e);
          }
        } else {
          const hdx = (e.homeX || 800) - e.x;
          if (Math.abs(hdx) > 48) {
            e.x += Math.sign(hdx) * 18 * speedMul * dt;
            e.flip = hdx < 0;
          }
          if (e.isFlying && e.homeY) {
            e.y += (e.homeY - e.y) * dt * 1.5;
          }
        }
        if (!e.isFlying) {
          e.vy += GRAVITY2 * dt;
          e.y += e.vy * dt;
          if (e.y >= GROUND_Y) {
            e.y = GROUND_Y;
            e.vy = 0;
          }
        } else {
          e.y = Math.max(52, Math.min(GROUND_Y - 12, e.y));
        }
        e.x = Math.max(430, Math.min(WORLD_W - 50, e.x));
      }
      for (const d of this.drops) {
        d.age += dt;
        if (d.y < GROUND_Y) {
          d.vy += GRAVITY2 * 0.65 * dt;
          d.y += d.vy * dt;
          for (const p2 of PLATFORMS) {
            if (d.vy > 0 && d.x >= p2.x && d.x <= p2.x + p2.w && d.y >= p2.y && d.y <= p2.y + 8) {
              d.y = p2.y;
              d.vy = 0;
            }
          }
          if (d.y >= GROUND_Y) {
            d.y = GROUND_Y;
            d.vy = 0;
          }
        }
      }
      this.drops = this.drops.filter((d) => d.age < 35);
    }
  };

  // js/skillChoreography.js
  var idle = { nearHand: [10, -18], farHand: [-10, -18], nearElbow: [11, -24], farElbow: [-11, -24], lean: 0, energy: 0 };
  var key = (t, nearHand, farHand, nearElbow, farElbow, lean = 0, energy = 0) => ({ t, nearHand, farHand, nearElbow, farElbow, lean, energy });
  var rest = (t) => ({ t, ...idle });
  var SKILL_CLIPS = Object.freeze({
    fireball: { duration: 0.46, release: 0.17, color: "#ffb66f", bothHands: true, frames: [rest(0), key(0.09, [3, -23], [-2, -23], [7, -26], [-5, -26], -1, 0.7), key(0.17, [24, -23], [14, -24], [18, -26], [5, -26], 3, 1), key(0.25, [26, -23], [12, -23], [19, -25], [3, -25], 2, 0.3), key(0.35, [16, -21], [-3, -20], [13, -24], [-6, -24], 1, 0.05), rest(0.46)] },
    icelance: { duration: 0.5, release: 0.2, color: "#a3edff", frames: [rest(0), key(0.1, [-3, -29], [-10, -21], [5, -29], [-10, -25], -2, 0.65), key(0.2, [24, -27], [-6, -23], [17, -29], [-9, -27], 2, 1), key(0.29, [27, -22], [-4, -21], [18, -25], [-8, -25], 3, 0.25), key(0.39, [17, -20], [-8, -19], [13, -24], [-10, -24], 1, 0.03), rest(0.5)] },
    lightning: { duration: 0.58, release: 0.24, color: "#ffe5a2", frames: [rest(0), key(0.12, [9, -35], [-12, -23], [12, -29], [-12, -27], -1, 0.7), key(0.24, [5, -44], [-13, -29], [10, -34], [-13, -30], -1, 1), key(0.34, [17, -32], [-10, -26], [15, -29], [-12, -28], 1, 0.5), key(0.46, [14, -24], [-10, -21], [13, -26], [-11, -25], 0, 0.08), rest(0.58)] },
    clones: { duration: 0.64, release: 0.3, color: "#c6b6ff", bothHands: true, frames: [rest(0), key(0.13, [3, -26], [-3, -26], [9, -25], [-9, -25], 0, 0.5), key(0.3, [1, -31], [-1, -31], [9, -27], [-9, -27], 0, 1), key(0.42, [4, -30], [-4, -30], [10, -27], [-10, -27], 0, 0.65), key(0.53, [8, -23], [-8, -23], [11, -25], [-11, -25], 0, 0.08), rest(0.64)] },
    meteor: { duration: 0.72, release: 0.32, color: "#ffad78", bothHands: true, frames: [rest(0), key(0.16, [13, -32], [-13, -32], [14, -27], [-14, -27], -1, 0.65), key(0.32, [12, -44], [-12, -44], [15, -34], [-15, -34], -2, 1), key(0.46, [17, -39], [-17, -39], [16, -32], [-16, -32], -1, 0.6), key(0.59, [14, -27], [-14, -27], [13, -26], [-13, -26], 0, 0.1), rest(0.72)] },
    blackhole: { duration: 0.64, release: 0.26, color: "#bb9dff", frames: [rest(0), key(0.13, [5, -25], [-5, -23], [9, -27], [-8, -26], -1, 0.7), key(0.26, [25, -29], [3, -25], [18, -29], [-2, -27], 2, 1), key(0.38, [26, -27], [1, -25], [18, -28], [-3, -27], 2, 0.65), key(0.52, [16, -22], [-6, -21], [13, -25], [-9, -25], 1, 0.1), rest(0.64)] },
    awaken: { duration: 0.84, release: 0.36, color: "#e6eeb4", bothHands: true, frames: [rest(0), key(0.16, [3, -28], [-3, -28], [8, -28], [-8, -28], 0, 0.5), key(0.36, [23, -31], [-23, -31], [14, -29], [-14, -29], 0, 1), key(0.54, [25, -28], [-25, -28], [16, -27], [-16, -27], 0, 0.9), key(0.7, [17, -23], [-17, -23], [13, -25], [-13, -25], 0, 0.2), rest(0.84)] }
  });
  function sampleSkillClip(id, seconds, duration) {
    const clip = SKILL_CLIPS[id];
    if (!clip) return null;
    const t = Math.max(0, Math.min(clip.duration, seconds * clip.duration / (duration || clip.duration)));
    let i = clip.frames.findIndex((f) => f.t >= t);
    if (i < 0) i = clip.frames.length - 1;
    const a = clip.frames[Math.max(0, i - 1)], b = clip.frames[i], u = a === b ? 1 : (t - a.t) / (b.t - a.t), mix2 = u * u * (3 - 2 * u), out = {};
    for (const name of ["nearHand", "farHand", "nearElbow", "farElbow", "lean", "energy"]) out[name] = Array.isArray(a[name]) ? a[name].map((v, j) => v + (b[name][j] - v) * mix2) : a[name] + (b[name] - a[name]) * mix2;
    return { ...out, phase: t < clip.release ? "windup" : t < clip.release + 0.09 ? "release" : "recovery", color: clip.color, bothHands: !!clip.bothHands };
  }
  function skillReleaseOrigin(id, player2, mountOffset = 0) {
    const clip = SKILL_CLIPS[id];
    if (!clip) return { x: player2.x, y: player2.y - 18 + mountOffset };
    const pose3 = sampleSkillClip(id, clip.release, clip.duration), dir = player2.flip ? -1 : 1;
    return { x: player2.x + dir * (pose3.nearHand[0] * 0.87 + pose3.lean * 0.65), y: player2.y + mountOffset + pose3.nearHand[1] * 0.84 - 4 };
  }

  // js/animationTiming.js
  var ANIMATION_TIMING = Object.freeze({
    punch: Object.freeze({ duration: 0.32, impact: 0.13, keys: [0, 0.035, 0.075, 0.105, 0.13, 0.17, 0.24, 0.32] }),
    idle: Object.freeze({ duration: 2.1 }),
    landing: Object.freeze({ duration: 0.16 }),
    hit: Object.freeze({ duration: 0.2 })
  });
  function timedFrame(times, seconds) {
    if (seconds <= times[0]) return 0;
    for (let i = 1; i < times.length; i++) if (seconds < times[i]) return i - 1 + (seconds - times[i - 1]) / (times[i] - times[i - 1]);
    return times.length - 1;
  }

  // pixelfx/fx/explosions/small-explosion.js
  var small_explosion_exports = {};
  __export(small_explosion_exports, {
    create: () => create6,
    meta: () => meta10
  });
  var meta10 = {
    name: "Explosion",
    desc: "A ground blast: a white flash and shock rings, fire that cools into a rolling smoke column, sparks, burning brands that land and keep burning, tumbling rocks and a glowing scorch.",
    tags: ["explosion", "fire", "smoke", "debris", "impact", "one-shot"],
    size: [300, 240],
    origin: [150, 196],
    duration: 5.4,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"], stone: "#4a3f69", size: 1, seed: 7 }
  };
  var SOOT4 = hex("#0d0a12");
  var SOOT23 = hex("#17121d");
  var OUTLINE2 = hex("#1a1422");
  var WARM2 = rgb(255, 176, 96);
  function stone2(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
  }
  function scorch2(p2, F, t, rx0, cool, fade) {
    if (fade <= 0) return;
    const rx = rx0 * Math.min(1, t / 0.08), ry = 4, heat = [...F].reverse();
    for (let y = 0; y <= 2; y++)
      for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
        const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const k = rand(x * 31 + y, 3), T2 = Math.pow(clamp(1 - t / cool), 1.4) * (1.25 - d) - k * 0.35;
        if (T2 > 0.06) {
          const c = heat[Math.min(heat.length - 1, Math.floor((1 - Math.min(1, T2)) * (heat.length - 1)))];
          p2.dot(x, y, c, fade);
          if ((x & 3) === 0) p2.glow(x + 0.5, y, 6, c, 0.18 * T2 * fade);
        } else p2.dot(x, y, d < 0.5 ? SOOT4 : SOOT23, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * fade);
      }
  }
  function rock2(p2, b, st) {
    const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
    p2.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
      if (d > r + 0.9) return;
      const lit = dx * lx + dy * ly;
      out.c = d > r ? OUTLINE2 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
      out.a = fade;
    });
  }
  function create6(o) {
    const F = fit(o.palette, 8), S = o.size, RAD = 18 * S, POWER = 0.9 * Math.pow(S, 0.8), EARTH = 1.6, st = stone2(o.stone);
    const R5 = new Rng(o.seed), floor2 = () => 0;
    let blazes;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [F[6], F[5], F[3], F[2]], onLand: (x, y) => blazes.add(x, y - 0.25, R5.range(0.9, 1.5), R5.range(0.55, 0.85)) });
    blazes = new Blazes(ps);
    const rocks = new Bits({ ground: floor2 }), lights = new Lights(), flashes = [], rings = [];
    const Y2 = -RAD * 0.3;
    let t = 0;
    flashes.push({ r: RAD * 1.05, life: 0.06, max: 0.06 });
    rings.push({ r0: RAD * 0.45, r1: RAD * 2.7, life: 0.34, max: 0.34, thick: 3, c: F[5] }, { r0: RAD * 0.3, r1: RAD * 1.6, life: 0.22, max: 0.22, thick: 1.8, c: F[3] });
    lights.add(0, Y2, RAD * 3.4, WARM2, 0.6 * POWER, 0.7);
    lights.add(0, Y2, RAD * 1.6, WHITE, 0.6, 0.08);
    for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, R5.range(-2.5, 2.5), Y2 + R5.range(-2.5, 2.5), R5.range(-20, 20), R5.range(-40, -10), R5.range(0.18, 0.3), 0, R5.range(RAD * 0.4, RAD * 0.55));
    for (let i = 0; i < Math.round(28 * POWER); i++) {
      const a = R5.range(0, TAU), d = R5.range(0, RAD * 0.55), sp = R5.range(40, 210) * POWER;
      ps.spawn(P.FIRE, Math.cos(a) * d, Y2 + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 40, R5.range(0.55, 1.15), 0, R5.range(RAD * 0.22, RAD * 0.46), 0, R5.chance(0.45) ? PF.SMOKES | PF.BIG : 0);
    }
    for (let i = 0; i < 5; i++) {
      const a = R5.range(0, TAU), d = R5.range(RAD * 0.1, RAD * 0.5);
      ps.spawn(P.SMOKE, Math.cos(a) * d, Y2 + Math.sin(a) * d, Math.cos(a) * 30, Math.sin(a) * 20 - 30, R5.range(0.9, 1.5), rgb(34, 29, 38), R5.range(RAD * 0.15, RAD * 0.26), R5.range(0.06, 0.2), PF.BIG);
    }
    for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, R5.range(-RAD * 0.25, RAD * 0.25), Y2, R5.range(-12, 12), R5.range(-180, -100), R5.range(0.8, 1.3), 0, R5.range(RAD * 0.24, RAD * 0.36), R5.range(0, 0.1), R5.chance(0.6) ? PF.SMOKES | PF.BIG : 0);
    for (let i = 0; i < Math.round(10 * POWER); i++) {
      const a = R5.range(0, TAU), d = R5.range(0, RAD * 0.7), sp = R5.range(15, 100);
      ps.spawn(P.SMOKE, Math.cos(a) * d, Y2 + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.6 - 35, R5.range(1.8, 2.8), 0, R5.range(RAD * 0.26, RAD * 0.44), R5.range(0.12, 0.45), PF.BIG);
    }
    for (let i = 0; i < Math.round(80 * POWER); i++) {
      const a = R5.range(0, TAU), sp = R5.range(140, 380) * POWER;
      ps.spawn(P.SPARK, 0, Y2, Math.cos(a) * sp, Math.sin(a) * sp - 70, R5.range(0.18, 0.6));
    }
    for (let i = 0; i < Math.round(40 * POWER); i++) {
      const a = R5.range(0, TAU), sp = R5.range(30, 150);
      ps.spawn(P.EMBER, Math.cos(a) * RAD * 0.4, Y2 + Math.sin(a) * RAD * 0.4, Math.cos(a) * sp, Math.sin(a) * sp - 75, R5.range(1.2, 2.6), F[3]);
    }
    for (let i = 0; i < Math.round(R5.range(9, 14) * Math.max(0, POWER - 0.55)); i++) {
      const a = -Math.PI / 2 + R5.range(-1.35, 1.35), sp = R5.range(170, 330);
      ps.spawn(P.BRAND, 0, Y2, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.7, 1.3));
    }
    for (let i = 0; i < Math.round(RAD * 0.5); i++) {
      const s = R5.sign();
      ps.spawn(P.SMOKE, s * R5.range(0, RAD * 0.6), -R5.range(1, 5 + RAD * 0.04), s * R5.range(3, 9.5) * RAD, -R5.range(2, 15), R5.range(1.1, 2), st.dust, R5.range(4, 7) + RAD / 6, R5.range(0, 0.06), PF.BIG);
    }
    for (let i = 0; i < 26 * Math.min(1.5, S); i++)
      rocks.add({ kind: B.CHUNK, x: R5.range(-0.4, 0.4) * RAD, y: -3, vx: R5.range(-9, 9) * RAD * 0.25, vy: -R5.range(7, 16) * RAD * 0.9, g: 1, drag: 0.4, bounce: 0.3, life: R5.range(1.8, 2.6), a: R5.range(0, TAU), va: R5.range(-16, 16), s: R5.int(1, 3) });
    for (let i = 0; i < Math.round(EARTH * RAD * 4); i++) {
      const u = R5.range(-1, 1), a = -Math.PI / 2 + u * 0.5, sp = R5.range(5, 15) * RAD * (1 - 0.45 * Math.abs(u));
      ps.spawn(P.GRIT, u * 0.25 * RAD, -1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1.2, 2.2), R5.pick([st.light, st.body, st.body, st.shade]), R5.chance(0.45) ? 2 : 1);
    }
    for (let i = 0; i < Math.round(EARTH * 12); i++)
      ps.spawn(P.SMOKE, R5.range(-0.3, 0.3) * RAD, -R5.range(2, RAD * 0.6), R5.range(-15, 15), -R5.range(60, 190) * EARTH * 0.6, R5.range(1.6, 2.6), st.dust, R5.range(5, 9) * Math.sqrt(S) + RAD / 7, R5.range(0, 0.15), PF.BIG);
    return {
      update(dt) {
        t += dt;
        for (const a of [flashes, rings]) for (let i = a.length - 1; i >= 0; i--) if ((a[i].life -= dt) <= 0) a.splice(i, 1);
        rocks.update(dt);
        for (const b of rocks.list)
          if (b.rest && !b.dusted) {
            b.dusted = true;
            for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R5.range(-1.5, 1.5), -0.5, R5.sign() * R5.range(10, 55) * 0.6, -R5.range(2, 22), R5.range(0.3, 0.65), st.dust, R5.range(1.3, 2.8));
          }
        blazes.update(dt);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        scorch2(p2, F, t, 22 * S, 1.2 + RAD / 14, 1 - smooth(meta10.duration - 1.2, meta10.duration - 0.2, t));
        ps.draw(p2, "back");
        blazes.drawBack(p2);
        const k = t / 0.5;
        if (k < 1) band(p2, 0, 0.5, 80 * S * ease.outCubic(k), 0.16, Math.max(1, (2 + RAD / 9) * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) < 0);
      },
      draw(p2) {
        const k = t / 0.5;
        if (k < 1) band(p2, 0, 0.5, 80 * S * ease.outCubic(k), 0.16, Math.max(1, (2 + RAD / 9) * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) >= 0);
        for (const b of rocks.list) rock2(p2, b, st);
        ps.draw(p2, "front");
        for (const f of flashes) {
          const k2 = f.life / f.max, r = f.r * (0.8 + 0.2 * k2);
          p2.circle(0, Y2, r + 1.2, F[2]);
          p2.circle(0, Y2, r, k2 > 0.45 ? F[6] : F[5]);
          p2.circle(0, Y2, r * 0.6, k2 > 0.45 ? WHITE : F[6]);
        }
        for (const r of rings) {
          const k2 = r.life / r.max, e = 1 - Math.pow(k2, 3);
          p2.ring(0, Y2, r.r0 + (r.r1 - r.r0) * e, Math.max(1, r.thick * k2 + 0.4), r.c, Math.min(1, k2 * 1.6));
        }
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/ice/freeze.js
  var freeze_exports = {};
  __export(freeze_exports, {
    act: () => act4,
    create: () => create7,
    meta: () => meta11
  });
  var meta11 = {
    name: "Freeze",
    desc: "Frost races in and climbs the character, turning it to ice; a faceted block crystallizes round it pane by pane, glints, cracks and bursts, and the character thaws free.",
    tags: ["ice", "freeze", "frozen", "status", "crowd-control", "one-shot"],
    size: [176, 128],
    origin: [88, 108],
    duration: 4,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], seed: 5 }
  };
  var FEAR = { turn: 0.9, lean: -2, crouch: 2, fx: -8, fy: -31, bx: 9, by: -31, ffx: -3, fbx: 4 };
  var FREE = { turn: 1, crouch: 5, fx: -12, fy: -18, bx: 12, by: -18, ffx: -5, fbx: 6 };
  var act4 = {
    onBody: true,
    poses: [
      [-0.2, READY],
      [0.05, READY],
      [0.16, FEAR, "snap"],
      [0.3, { ...FEAR, lean: -1, fx: -10, fy: -34 }],
      [0.45, { ...FEAR, lean: -3, bx: 11, by: -34, fx: -7, fy: -29 }],
      [0.62, FEAR],
      [2.52, FEAR],
      [2.54, FREE, "snap"],
      [2.9, { ...FREE, crouch: 4 }],
      [3.1, { ...FREE, crouch: 3, lean: 1 }],
      [3.3, { ...FREE, crouch: 3, lean: -1 }],
      [4, READY]
    ],
    hits: [{ t: 0.62, stop: 0.03, shake: 0.08, amp: 1 }, { t: 2.52, stop: 0.05, shake: 0.2, amp: 2 }]
  };
  var SNAP = 0.16;
  var CLIMB = [0.14, 0.62];
  var SEAL = 0.6;
  var SWEEPS = [1.12, 1.82];
  var CRACK = 2.2;
  var CRACK2 = 2.34;
  var FLASH2 = 2.46;
  var BURST = 2.52;
  var THAW = 0.36;
  var MELT = [2.95, 3.7];
  var REACH = 38;
  var CORE2 = [0, -21];
  var V = {
    l0: [-15, 0],
    l1: [-17, -10],
    l2: [-17, -31],
    p1: [-12, -45],
    n1: [-6, -42],
    p2: [0, -52],
    n2: [6, -43],
    p3: [12, -47],
    r2: [17, -30],
    r1: [16, -9],
    r0: [14, 0],
    i0: [-6, -36],
    i1: [6, -35],
    i2: [-9, -21],
    i3: [3, -25],
    i4: [9, -13],
    i5: [-5, -8],
    i6: [2, 0],
    i7: [0, -40]
  };
  var FACETS = [
    ["l0 l1 i5 i6", 0.62, 0],
    ["i5 i4 i6", 0.42, 0.03],
    ["i4 r2 r1 r0 i6", 0.2, 0.05],
    ["l1 l2 i2 i5", 0.74, 0.08],
    ["i2 i3 i4 i5", 0.5, 0.1],
    ["i1 r2 i4 i3", 0.28, 0.13],
    ["l2 i0 i2", 0.7, 0.15],
    ["i0 i1 i3 i2", 0.58, 0.18],
    ["n1 i7 n2 i1 i0", 0.52, 0.2],
    ["i1 n2 p3 r2", 0.4, 0.23],
    ["l2 p1 n1 i0", 0.88, 0.25],
    ["p2 n2 i7", 0.66, 0.28],
    ["n1 p2 i7", 1, 0.31]
  ].map(([k, lit, at7], i) => ({ pts: k.split(" ").map((v) => V[v]), lit, at: SEAL + at7, i }));
  var OUTLINE3 = "l0 l1 l2 p1 n1 p2 n2 p3 r2 r1 r0".split(" ").map((v) => V[v]);
  var X0 = -18;
  var X1 = 18;
  var Y0 = -53;
  var Y1 = 0;
  var BW2 = X1 - X0;
  function floorFrost(p2, C, t, out) {
    for (let x = -REACH; x <= REACH; x++) {
      const d = Math.abs(x + 0.5) / REACH, arrive = SNAP * (1 - d), age = t - arrive;
      if (age < 0) continue;
      const a = out * clamp((1.12 - d) / 0.2), g = smooth(0, 0.4, age), h = rand(x, 31), s = x < 0 ? -1 : 1;
      if (a <= 0) continue;
      p2.dot(x, 0, age < 0.05 || h < 0.3 ? WHITE : C[6], a);
      if (h < 0.55) {
        const L = Math.round(g * (1 + rand(x, 7) * 3.4) * (1 - d * 0.55));
        for (let j = 1; j <= L; j++) p2.dot(x, -j, j === L ? WHITE : C[5], a);
        if (L >= 2) p2.dot(x + s, -L + 1, C[6], a);
        if (L >= 4) p2.dot(x - s, -L + 2, C[5], a);
      }
      const D15 = g * (2 + rand(x, 11) * 4) * (1 - d * 0.5);
      for (let j = 1; j <= D15; j++) p2.dot(x, j, rand(x * 13 + j, 5) < 0.07 ? WHITE : j < 2 ? C[5] : j < 4 ? C[4] : C[3], a * (1.05 - j / (D15 + 1)));
    }
  }
  function create7(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), A = o.actor, floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [C[7], C[6], C[5], C[4]], haze: C[5] });
    const bits = new Bits({ ground: floor2 }), lights = new Lights();
    const panes = new Panes({
      ground: floor2,
      onLand: (q, x, y, v) => {
        for (let i = 0; i < 3; i++) bits.add({ kind: B.SHARD, x: x + R5.range(-2, 2), y: y - 1, vx: q.vx * 0.6 + R5.range(-50, 50), vy: -R5.range(30, 100), g: 0.8, drag: 0.6, bounce: 0.35, life: R5.range(0.4, 0.8), a: R5.range(0, TAU), va: R5.range(-18, 18), s: R5.range(1.2, 2.4), c: C[R5.int(5, 7)] });
        ps.spawn(P.VAPOUR, x, y - 1, R5.range(-25, 25), -R5.range(2, 10), R5.range(0.4, 0.7), C[6], R5.range(1.4, 2.4));
        if (R5.chance(0.4)) ps.spawn(P.STAR, x, y - 2, 0, -6, R5.range(0.2, 0.4), WHITE, R5.range(0.8, 1.6));
      }
    });
    const W3 = A.w, H = A.h, N2 = W3 * H, on2 = (x, y) => x >= 0 && y >= 0 && x < W3 && y < H && A.mask.data[y * W3 + x] > 0;
    const dist = new Float32Array(N2).fill(Infinity), ice = new Uint32Array(N2), rim = new Uint8Array(N2);
    const open = [];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W3; x++) {
        if (!on2(x, y)) continue;
        const i = y * W3 + x;
        rim[i] = !on2(x - 1, y) || !on2(x + 1, y) || !on2(x, y - 1) ? 1 : 0;
        const up = !on2(x - 1, y) || !on2(x, y - 1);
        ice[i] = mix(up ? C[Math.min(7, C.indexOf(iceOf(A.pixels[i], C)) + 1)] : iceOf(A.pixels[i], C), C[6], 0.2);
        if (y === H - 1 || !on2(x, y + 1)) {
          if (y >= H - 4) dist[i] = R5.range(0, 1.5), open.push(i);
        }
      }
    const done = new Uint8Array(N2);
    while (open.length) {
      let bi = 0;
      for (let j = 1; j < open.length; j++) if (dist[open[j]] < dist[open[bi]]) bi = j;
      const i = open[bi];
      open[bi] = open[open.length - 1];
      open.pop();
      if (done[i]) continue;
      done[i] = 1;
      const x = i % W3, y = i / W3 | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (!on2(nx, ny)) continue;
        const j = ny * W3 + nx, w = (rim[j] ? 0.55 : 1) * (dy < 0 ? 1 : 1.3) + R5.range(0, 1.5);
        if (dist[i] + w < dist[j]) dist[j] = dist[i] + w, open.push(j);
      }
    }
    let maxD = 0;
    for (let i = 0; i < N2; i++) if (dist[i] < Infinity) maxD = Math.max(maxD, dist[i]);
    const reach = new Float32Array(N2), order = [];
    for (let i = 0; i < N2; i++)
      if (dist[i] < Infinity) {
        reach[i] = CLIMB[0] + (CLIMB[1] - CLIMB[0]) * Math.pow(dist[i] / maxD, 0.85);
        order.push(i);
      }
    order.sort((a, b) => reach[a] - reach[b]);
    const feathers = [];
    for (const i of order) {
      const x = i % W3, y = i / W3 | 0;
      if (!rim[i] || rand(i, o.seed, 3) > 0.42 || y > H - 3) continue;
      const dx = !on2(x - 1, y) ? -1 : !on2(x + 1, y) ? 1 : rand(i, 9) < 0.5 ? -1 : 1, dy = !on2(x, y - 1) ? -1 : rand(i, 4) < 0.5 ? -1 : 0;
      feathers.push({ x: A.x + x + dx, y: A.y + y + dy, dx, dy, L: 1 + Math.floor(rand(i, 7) * 2.6), at: reach[i] + 0.04 });
    }
    const fid = new Int8Array(BW2 * (Y1 - Y0)).fill(-1), inBlock = (x, y) => inPoly(OUTLINE3, x, y);
    for (let y = Y0; y < Y1; y++)
      for (let x = X0; x < X1; x++) {
        if (!inBlock(x + 0.5, y + 0.5)) continue;
        let f = FACETS.findIndex((F) => inPoly(F.pts, x + 0.5, y + 0.5));
        if (f < 0) f = FACETS.reduce((b, F, k) => Math.hypot(centroid(F.pts).x - x, centroid(F.pts).y - y) < Math.hypot(centroid(FACETS[b].pts).x - x, centroid(FACETS[b].pts).y - y) ? k : b, 0);
        fid[(y - Y0) * BW2 + (x - X0)] = f;
      }
    const at7 = (x, y) => x < X0 || x >= X1 || y < Y0 || y >= Y1 ? -1 : fid[(y - Y0) * BW2 + (x - X0)];
    for (const F of FACETS) {
      F.c = centroid(F.pts);
      F.tint = C[3 + Math.round(F.lit * 3)];
      F.alpha = 0.2 + 0.24 * F.lit;
      F.d = clamp((F.c.x + 0.55 * F.c.y + 36) / 46);
      F.len = F.pts.reduce((s, q, k) => s + Math.hypot(F.pts[(k + 1) % F.pts.length][0] - q[0], F.pts[(k + 1) % F.pts.length][1] - q[1]), 0);
    }
    const EDGES = [];
    for (const F of FACETS)
      F.pts.forEach((a, k) => {
        const b = F.pts[(k + 1) % F.pts.length];
        let e = EDGES.find((e2) => e2.a === a && e2.b === b || e2.a === b && e2.b === a);
        if (!e) EDGES.push(e = { a, b, fs: [] });
        e.fs.push(F);
      });
    for (const e of EDGES) {
      const [x0, y0] = e.a, [x1, y1] = e.b, c = e.fs[0].c;
      let nx = y1 - y0, ny = x0 - x1;
      if (nx * ((x0 + x1) / 2 - c.x) + ny * ((y0 + y1) / 2 - c.y) < 0) nx = -nx, ny = -ny;
      e.outer = e.fs.length === 1;
      e.lit = (-nx * 0.55 - ny * 0.84) / Math.hypot(nx, ny);
      e.floor = y0 === 0 && y1 === 0;
      e.at = Math.min(...e.fs.map((F) => F.at));
    }
    const VERTS = Object.values(V);
    const cracks = fractures(R5, (x, y) => inBlock(x, y), CORE2[0], CORE2[1], 3, { len: 9, a0: -2.2, spread: 3.6 });
    const cracks2 = fractures(R5, (x, y) => inBlock(x, y), CORE2[0] + 1, CORE2[1] - 2, 6, { len: 16, fork: 0.22 });
    let t = 0, formed = 0, sealed = false, struck = 0, burst2 = false, white = false;
    const jolt = () => t >= CRACK && t < CRACK + 0.06 ? 1 : t >= CRACK2 && t < FLASH2 ? Math.floor(t * 40) % 2 ? 1 : -1 : 0;
    const drawCharacter = (p2) => {
      const thaw = t >= BURST ? ease.inQuad(seg(t, BURST, BURST + THAW)) * (H + 2) - 2 : -1;
      for (const i of order) {
        const age = t - reach[i];
        if (age < 0) break;
        const x = i % W3, y = i / W3 | 0;
        if (y < thaw) continue;
        p2.px(A.x + x, A.y + y, y < thaw + 1.2 && t >= BURST ? C[7] : age < 0.016 ? WHITE : age < 0.045 ? C[6] : ice[i]);
        if (age < 0.03) p2.light(A.x + x, A.y + y, C[6], 0.3);
      }
      if (t >= BURST) return;
      for (const f of feathers) {
        const g = clamp((t - f.at) / 0.08);
        if (g <= 0) continue;
        const L = Math.round(f.L * g);
        for (let j = 0; j < L; j++) p2.px(f.x + f.dx * j, f.y + f.dy * j, j === L - 1 ? WHITE : C[6]);
      }
    };
    const drawBlock = (p2) => {
      if (t >= BURST || t < SEAL - 0.08) return;
      const jx = jolt(), wh = t >= FLASH2;
      for (const F of FACETS) F.g = SWEEPS.reduce((g, s0) => Math.max(g, Math.sin(Math.PI * clamp((t - s0 - F.d * 0.32) / 0.13))), 0) * (0.35 + 0.65 * F.lit);
      for (let y = Y0; y < Y1; y++)
        for (let x = X0; x < X1; x++) {
          const f = at7(x, y);
          if (f < 0) continue;
          const F = FACETS[f], age = t - F.at;
          if (age < 0) continue;
          if (wh) {
            p2.px(x + jx, y, WHITE);
            continue;
          }
          if (age < 0.03) {
            p2.blend(x + jx, y, C[7], 0.55);
            continue;
          }
          const fresh = 1 - clamp((age - 0.03) / 0.1), g = F.g;
          p2.blend(x + jx, y, fresh > 0.5 || g > 0.5 ? C[6] : F.tint, F.alpha + 0.25 * fresh + 0.15 * g);
          if (g > 0.05) p2.light(x + jx, y, C[5], 0.42 * g);
        }
      for (const e of EDGES) {
        if (e.floor || t < e.at) continue;
        const [x0, y0] = e.a, [x1, y1] = e.b, fresh = e.fs.some((F) => t - F.at < 0.1 || F.g > 0.6);
        if (e.outer && e.lit < 0 && !wh) p2.line(x0 + jx + 1, y0, x1 + jx + 1, y1, C[1]);
        if (e.outer) p2.glowLine(x0 + jx, y0, x1 + jx, y1, 5, C[4], 0.1);
        p2.line(x0 + jx, y0, x1 + jx, y1, wh ? C[6] : fresh ? WHITE : e.outer ? e.lit > 0.3 ? WHITE : e.lit > -0.2 ? C[6] : C[4] : (y0 + y1) / 2 < -30 ? C[6] : C[5]);
      }
      for (const F of FACETS) {
        const age = t - F.at;
        if (age < -0.07 || age >= 0) continue;
        let left = (age + 0.07) / 0.07 * F.len;
        for (let k = 0; k < F.pts.length && left > 0; k++) {
          const [x0, y0] = F.pts[k], [x1, y1] = F.pts[(k + 1) % F.pts.length], L = Math.hypot(x1 - x0, y1 - y0), v = Math.min(1, left / L);
          left -= L;
          p2.line(x0 + jx, y0, x0 + jx + (x1 - x0) * v, y0 + (y1 - y0) * v, WHITE);
          if (v < 1) p2.glow(x0 + jx + (x1 - x0) * v, y0 + (y1 - y0) * v, 6, C[6], 0.6);
        }
      }
      if (t >= CRACK && !wh) drawFractures(p2, cracks, (t - CRACK) * 150, C, { ox: jx });
      if (t >= CRACK2 && !wh) drawFractures(p2, cracks2, (t - CRACK2) * 190, C, { ox: jx });
    };
    return {
      update(dt) {
        t += dt;
        if (t < SNAP)
          for (const s of [-1, 1]) {
            const x = s * REACH * (1 - t / SNAP);
            if (R5.chance(0.12)) ps.spawn(P.VAPOUR, x, -R5.range(0, 2), -s * R5.range(40, 90), -R5.range(0, 5), R5.range(0.3, 0.5), C[6], R5.range(1.4, 2.4));
            if (R5.chance(0.45)) ps.spawn(P.STREAK, x + s * R5.range(0, 6), -R5.range(1, 4), -s * R5.range(50, 90), 0, R5.range(0.1, 0.16), R5.chance(0.5) ? C[6] : C[5]);
          }
        if (t > CLIMB[0] && t < CLIMB[1] + 0.03) {
          let lo = 0;
          while (lo < order.length && reach[order[lo]] < t - 0.06) lo++;
          let hi = lo;
          while (hi < order.length && reach[order[hi]] <= t) hi++;
          if (hi > lo && R5.chance(0.45)) {
            const i = order[R5.int(lo, hi - 1)];
            ps.spawn(P.STAR, A.x + i % W3 + 0.5, A.y + (i / W3 | 0), R5.range(-8, 8), -R5.range(0, 18), R5.range(0.2, 0.42), R5.chance(0.5) ? C[6] : WHITE, R5.range(0.6, 1.9));
          }
          if (hi > lo && R5.chance(0.12)) {
            const i = order[R5.int(lo, hi - 1)];
            ps.spawn(P.FLAKE, A.x + i % W3, A.y + (i / W3 | 0), R5.range(-20, 20), -R5.range(10, 30), R5.range(0.5, 0.9), C[6], R5.range(0.5, 1.2));
          }
        }
        while (formed < FACETS.length && t >= FACETS[formed].at) {
          const F = FACETS[formed++], c = centroid(F.pts);
          for (let i = 0; i < 3; i++) {
            const a = Math.atan2(c.y - CORE2[1], c.x - CORE2[0]) + R5.range(-0.7, 0.7), sp = R5.range(50, 120);
            bits.add({ kind: B.SHARD, x: c.x, y: c.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, g: 0.8, drag: 0.8, bounce: 0.3, life: R5.range(0.35, 0.7), a: R5.range(0, TAU), va: R5.range(-18, 18), s: R5.range(1, 2.2), c: C[R5.int(5, 7)] });
          }
          if (c.y > -14) ps.spawn(P.VAPOUR, c.x, -1, Math.sign(c.x || 1) * R5.range(10, 30), -R5.range(2, 8), R5.range(0.5, 0.8), C[6], R5.range(2.2, 3.4));
          ps.spawn(P.STAR, c.x + R5.range(-2, 2), c.y + R5.range(-2, 2), 0, -4, R5.range(0.25, 0.45), WHITE, R5.range(1.2, 2.2));
          lights.add(c.x, c.y, 16, C[6], 0.4, 0.12);
        }
        if (!sealed && formed === FACETS.length) {
          sealed = true;
          lights.add(0, -26, 70, C[5], 0.6, 0.4);
          for (let i = 0; i < 5; i++) ps.spawn(P.STAR, R5.range(-15, 15), -R5.range(6, 44), R5.range(-6, 6), -R5.range(0, 8), R5.range(0.3, 0.6), R5.chance(0.5) ? WHITE : C[6], R5.range(1, 2.2));
        }
        if (sealed && t < CRACK2) {
          if (R5.chance(0.035)) {
            const [x, y] = R5.pick(VERTS);
            ps.spawn(P.STAR, x + R5.range(-1, 1), y + R5.range(-1, 1), 0, -2, R5.range(0.3, 0.6), R5.chance(0.6) ? C[6] : WHITE, R5.range(0.8, 2.2));
          }
          if (R5.chance(0.025)) {
            const s = R5.sign();
            ps.spawn(P.VAPOUR, s * R5.range(12, 18), -R5.range(1, 3), s * R5.range(8, 24), -R5.range(1, 5), R5.range(0.7, 1.1), C[6], R5.range(1.8, 3));
          }
          if (R5.chance(0.012)) ps.spawn(P.FLAKE, R5.range(-30, 30), -R5.range(56, 76), R5.range(-4, 4), R5.range(4, 10), R5.range(1.2, 1.8), R5.chance(0.5) ? WHITE : C[6], R5.range(0.5, 1.4));
        }
        if (struck === 0 && t >= CRACK) {
          struck = 1;
          lights.add(CORE2[0], CORE2[1], 26, WHITE, 0.4, 0.1);
          for (let i = 0; i < 4; i++) bits.add({ kind: B.SHARD, x: R5.range(-14, 14), y: -R5.range(10, 40), vx: R5.range(-40, 40), vy: -R5.range(10, 60), g: 0.9, drag: 0.6, bounce: 0.3, life: R5.range(0.5, 0.9), a: R5.range(0, TAU), va: R5.range(-20, 20), s: R5.range(1, 2), c: C[R5.int(5, 7)] });
        }
        if (struck === 1 && t >= CRACK2) {
          struck = 2;
          lights.add(CORE2[0], CORE2[1], 40, C[6], 0.35, 0.16);
          for (let i = 0; i < 3; i++) ps.spawn(P.STAR, R5.range(-12, 12), -R5.range(8, 40), 0, -3, R5.range(0.15, 0.3), WHITE, R5.range(1, 2));
        }
        if (!white && t >= FLASH2) {
          white = true;
          lights.add(CORE2[0], CORE2[1], 60, WHITE, 0.9, 0.1);
        }
        if (!burst2 && t >= BURST) {
          burst2 = true;
          lights.add(CORE2[0], CORE2[1], 64, WHITE, 0.85, 0.14);
          lights.add(CORE2[0], CORE2[1] - 4, 72, C[4], 0.55, 0.6);
          const chop = (pts, depth) => {
            const c = centroid(pts);
            return c.area < 20 || depth > 2 ? [pts] : splitPoly(pts, c.x, c.y, R5.range(0, Math.PI)).flatMap((q) => chop(q, depth + 1));
          };
          for (const F of FACETS) {
            for (const part of chop(F.pts, 0)) {
              const m = centroid(part), dx = m.x - CORE2[0], dy = m.y - CORE2[1], d = Math.hypot(dx, dy) || 1, sp = R5.range(40, 85) * (1.2 - Math.min(0.5, m.area / 120));
              panes.add({
                pts: part.map(([x, y]) => [x - m.x, y - m.y]),
                x: m.x,
                y: m.y,
                vx: dx / d * sp + R5.range(-15, 15),
                vy: dy / d * sp * 0.6 - R5.range(90, 190),
                a: 0,
                va: R5.range(-9, 9),
                f: R5.range(-0.8, 0.8),
                vf: R5.sign() * R5.range(5, 13),
                lit: F.lit,
                g: 0.85,
                drag: 0.7,
                brittle: true,
                life: R5.range(1, 1.45)
              });
            }
          }
          for (let i = 0; i < 50; i++) {
            let x = 0, y = 0;
            for (let k = 0; k < 12 && at7(x, y) < 0; k++) x = R5.int(X0, X1 - 1), y = R5.int(Y0, Y1 - 1);
            const dx = x - CORE2[0], dy = y - CORE2[1], d = Math.hypot(dx, dy) || 1, sp = R5.range(50, 130);
            bits.add({ kind: B.SHARD, x, y, vx: dx / d * sp, vy: dy / d * sp * 0.7 - R5.range(60, 170), g: 0.85, drag: 0.9, bounce: 0.3, life: R5.range(0.8, 1.4), a: R5.range(0, TAU), va: R5.range(-22, 22), s: R5.range(1.5, 3.2), c: C[R5.int(4, 7)] });
          }
          for (const f of feathers)
            if (R5.chance(0.5)) bits.add({ kind: B.SHARD, x: f.x, y: f.y, vx: f.dx * R5.range(20, 70), vy: -R5.range(20, 90), g: 0.8, drag: 0.8, bounce: 0.3, life: R5.range(0.4, 0.8), a: R5.range(0, TAU), va: R5.range(-20, 20), s: R5.range(1, 1.8), c: WHITE });
          for (let i = 0; i < 12; i++) {
            const s = R5.sign();
            ps.spawn(P.VAPOUR, s * R5.range(2, 16), -R5.range(1, 6), s * R5.range(30, 90), -R5.range(4, 16), R5.range(0.6, 1.1), C[6], R5.range(2.2, 4));
          }
          for (let i = 0; i < 8; i++) ps.spawn(P.VAPOUR, R5.range(-14, 14), -R5.range(8, 40), R5.range(-30, 30), -R5.range(10, 30), R5.range(0.6, 1), C[6], R5.range(3, 5));
          for (let i = 0; i < 18; i++) {
            const a = R5.range(-Math.PI, 0), sp = R5.range(40, 130);
            ps.spawn(P.FLAKE, R5.range(-10, 10), CORE2[1] + R5.range(-12, 12), Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1, 1.5), R5.chance(0.6) ? WHITE : C[6], R5.range(0.5, 1.6));
          }
          for (let i = 0; i < 7; i++) ps.spawn(P.STAR, R5.range(-26, 26), -R5.range(6, 52), R5.range(-12, 12), -R5.range(4, 16), R5.range(0.4, 0.8), R5.chance(0.5) ? WHITE : C[6], R5.range(1, 2.4));
        }
        if (burst2 && t < BURST + 0.9 && R5.chance(0.07)) {
          const b = R5.pick(bits.list.length ? bits.list : [{ x: 0, y: -10 }]);
          ps.spawn(P.STAR, b.x, b.y - 1, 0, -3, R5.range(0.2, 0.4), R5.chance(0.5) ? WHITE : C[6], R5.range(0.6, 1.6));
        }
        if (burst2 && t < BURST + THAW && R5.chance(0.12)) {
          const y = -H + ease.inQuad(seg(t, BURST, BURST + THAW)) * H;
          bits.add({ kind: B.DRIP, x: R5.range(-9, 9), y, vy: 10, g: 0.5, life: 0.8, c: C[5] });
        }
        ps.update(dt);
        bits.update(dt);
        panes.update(dt);
        lights.update(dt);
        endBy(t, meta11.duration, ps, bits, panes);
      },
      drawBack(p2) {
        const out = 1 - smooth(MELT[0], MELT[1], t);
        if (out > 0) floorFrost(p2, C, t, out);
        ps.draw(p2, "back");
      },
      draw(p2) {
        drawCharacter(p2);
        drawBlock(p2);
        const hold = smooth(CLIMB[0], SEAL, t) * (1 - smooth(BURST, BURST + 0.6, t)), crk = smooth(CRACK, FLASH2, t);
        if (hold > 0) {
          p2.glow(0, -2, 34, C[4], 0.22 * hold * (0.85 + 0.15 * Math.sin(t * 3)));
          p2.glow(CORE2[0], CORE2[1] - 4, 40, C[3], (0.22 + 0.1 * crk) * hold);
        }
        if (t > CLIMB[0] && t < CLIMB[1]) p2.glow(0, -38 * ease.outQuad(seg(t, CLIMB[0], CLIMB[1])), 18, C[5], 0.28);
        const top = FACETS[FACETS.length - 1].at, g = t - top;
        if (g > 0 && g < 0.3) sparkle(p2, V.p2[0], V.p2[1], 8 * ease.outBack(Math.min(1, g / 0.06)) * (1 - g / 0.3), C[6], C[4], 0.6);
        if (t >= FLASH2 && t < BURST + 0.16) {
          const a = clamp((t - FLASH2) / 0.22);
          flare(p2, CORE2[0], CORE2[1], 34 * Math.pow(1 - a, 1.4), 1 - a, C);
        }
        panes.draw(p2, C);
        bits.draw(p2);
        ps.draw(p2, "front");
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/arcane/blink-in.js
  var blink_in_exports = {};
  __export(blink_in_exports, {
    act: () => act5,
    actorAlpha: () => actorAlpha2,
    create: () => create8,
    meta: () => meta12
  });
  var LINE = 0.26;
  var GROW = 0.1;
  var OPEN2 = 0.12;
  var ARRIVE = LINE + GROW + OPEN2;
  var meta12 = {
    name: "Blink in",
    desc: "Glittering bits spiral in to a point of light that opens into a line, then into a white silhouette that cools into the caster.",
    tags: ["arcane", "blink", "teleport", "appear", "movement", "magic", "one-shot"],
    size: [136, 96],
    origin: [68, 80],
    duration: 1.4,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: PAL.arcane, seed: 12 }
  };
  var LANDED = { crouch: 7, lean: 3, fx: 9, fy: -12, bx: 12, by: -12, ffx: 8, fbx: -6 };
  var act5 = {
    onBody: true,
    poses: [
      [0, LANDED],
      [0.48, LANDED],
      [0.56, { ...LANDED, crouch: 6 }, "snap"],
      [0.95, READY],
      [1.4, READY]
    ],
    hits: [{ t: 0.48, stop: 0.03, shake: 0.1, amp: 1 }],
    dust: [{ t: 0.48, x: 0, n: 7 }]
  };
  var actorAlpha2 = (t) => t < ARRIVE ? 0 : 1;
  function create8(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), A = o.actor, sh = shades(A);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
    const mx = A.x + A.w / 2, my = A.y + A.h * 0.55, COLS = [WHITE, C[6], C[6], C[5], C[4]];
    const inside2 = (x, y) => x >= 0 && y >= 0 && x < A.w && y < A.h && A.mask.data[y * A.w + x];
    const bits = Array.from({ length: 230 }, () => {
      const a = R5.range(0, TAU), d = R5.range(16, 46), ty = A.y + R5.range(3, A.h - 2);
      let oy = Math.sin(a) * d * 0.8 - 6;
      if (ty + oy > -2) oy = -Math.abs(oy) - 2;
      return { tx: mx + R5.range(-1, 1), ty, ox: Math.cos(a) * d, oy, t0: R5.range(0, 0.1), t1: LINE + R5.range(-0.02, GROW), spin: R5.range(0.8, 1.8) * R5.sign(), c: R5.pick(COLS) };
    });
    let t = 0, arrived = false;
    const at7 = (b, tt) => {
      const k = clamp((tt - b.t0) / (b.t1 - b.t0)), e = ease.outCubic(k), r = 1 - e, sp = b.spin * r * 1.2;
      const ox = b.ox * Math.cos(sp) - b.oy * Math.sin(sp), oy = b.ox * Math.sin(sp) + b.oy * Math.cos(sp);
      return [b.tx + ox * r, Math.min(-1, b.ty + oy * r), k];
    };
    return {
      update(dt) {
        t += dt;
        if (t < LINE && R5.chance(0.6)) {
          const a = R5.range(0, TAU), D15 = R5.range(22, 44), T2 = R5.range(0.12, 0.18), v = D15 * 3 / (Math.exp(3 * T2) - 1);
          const x = mx + Math.cos(a) * D15, y = Math.min(-2, my + Math.sin(a) * D15), l = Math.hypot(x - mx, y - my) || 1;
          ps.spawn(P.STREAK, x, y, (mx - x) / l * v, (my - y) / l * v, T2, R5.chance(0.5) ? C[6] : C[5]);
        }
        if (!arrived && t >= ARRIVE) {
          arrived = true;
          lights.add(mx, my - 6, 56, C[5], 0.9, 0.35);
          lights.add(mx, my, 24, WHITE, 0.8, 0.1);
          for (let i = 0; i < 30; i++) {
            const a = R5.range(0, TAU), sp = R5.range(35, 110);
            ps.spawn(R5.chance(0.6) ? P.STAR : P.MOTE, mx, my, Math.cos(a) * sp, Math.sin(a) * sp * 0.7 - 30, R5.range(0.4, 0.85), R5.pick(COLS), R5.range(0.6, 1.6));
          }
          for (let i = 0; i < 12; i++) {
            const s = R5.sign();
            ps.spawn(P.SPARK, mx + s * R5.range(2, 8), -1, s * R5.range(60, 180), -R5.range(20, 110), R5.range(0.2, 0.45));
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        const k = (t - ARRIVE + 0.03) / 0.5;
        if (k >= 0 && k < 1) band(p2, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, k < 0.25);
        p2.glow(0, -1, 26, C[5], 0.3 * (t < ARRIVE ? t / ARRIVE : 1 - clamp((t - ARRIVE) / 0.5)));
      },
      draw(p2) {
        for (const b of bits) {
          if (t < b.t0 || t > b.t1 + 0.02) continue;
          const [x, y, k2] = at7(b, t);
          p2.dot(x, y, k2 > 0.75 ? WHITE : b.c, Math.min(1, 0.35 + k2 * 2));
          if (k2 > 0.55) {
            const [px, py] = at7(b, t - 0.015);
            p2.dot((x + px) / 2, (y + py) / 2, C[5], 0.8);
          }
          if (k2 > 0.8) p2.glow(x, y, 3, C[6], 0.3);
        }
        if (t >= LINE - 0.04 && t < LINE) {
          const q = (t - LINE + 0.04) / 0.04;
          sparkle(p2, mx, my, 2 + 3 * q, C[6], C[5], 0.6);
        } else if (t >= LINE && t < LINE + GROW) {
          const q = ease.outCubic((t - LINE) / GROW), hh = (A.h / 2 + 3) * q;
          for (let y = -hh - 2; y <= hh + 2; y++) p2.dot(mx, my + y, Math.abs(y) < hh ? WHITE : C[6], Math.abs(y) < hh ? 1 : 0.7);
          for (let y = -hh * 0.7; y <= hh * 0.7; y++) p2.dot(mx - 1, my + y, C[5], 0.6), p2.dot(mx + 1, my + y, C[5], 0.6);
          p2.glow(mx, my, 30, C[5], 0.9);
          p2.glow(mx, my, 8, WHITE, 0.5);
        } else if (t >= LINE + GROW && t < ARRIVE) {
          const q = ease.outCubic((t - LINE - GROW) / OPEN2);
          squeezed(p2, A, sh, q, WHITE, C[6]);
          p2.glow(mx, my, 36, C[5], 0.8);
        } else if (t >= ARRIVE && t < ARRIVE + 0.42) {
          const k2 = 1 - (t - ARRIVE) / 0.42, f = Math.floor(t * 30);
          if (k2 > 0.86) squeezed(p2, A, sh, 1, WHITE, C[6]);
          for (let y = 0; y < A.h; y++)
            for (let x = 0; x < A.w; x++)
              if (inside2(x, y)) p2.light(A.x + x, A.y + y, C[6], k2 * k2 * (sh[y * A.w + x] === 1 ? 0.3 : 0.8));
              else if ((inside2(x - 1, y) || inside2(x + 1, y) || inside2(x, y - 1) || inside2(x, y + 1)) && rand(x, y, f) < 0.85 * k2) p2.px(A.x + x, A.y + y, k2 > 0.5 && rand(x, y, 7) < 0.5 ? WHITE : C[6]);
          p2.glow(mx, my, 34, C[5], 0.6 * k2);
        }
        if (t >= ARRIVE && t < ARRIVE + 0.2) {
          const q = (t - ARRIVE) / 0.2;
          flare(p2, mx, my - 4, 18 * Math.pow(1 - q, 1.5) + 2, 1 - q, C);
        }
        const k = (t - ARRIVE + 0.03) / 0.5;
        if (k >= 0 && k < 1) band(p2, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, k < 0.25);
        ps.draw(p2);
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/holy/heal-aoe.js
  var heal_aoe_exports = {};
  __export(heal_aoe_exports, {
    create: () => create9,
    meta: () => meta13
  });
  var meta13 = {
    name: "Healing ring",
    desc: "A seed of green light sinks into the floor and a soft ring rolls out from it; the floor glows where it passes and plus signs sprout and float up.",
    tags: ["holy", "heal", "aoe", "ring", "plus", "ground", "one-shot"],
    size: [256, 136],
    origin: [128, 104],
    duration: 2.9,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: GREEN, reach: 104, seed: 6 }
  };
  var SY2 = 0.2;
  var SEED = 0.3;
  var ROLL = 1;
  function create9(o) {
    const C = fit(o.palette, 8), REACH2 = o.reach, R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] });
    const lights = new Lights();
    const front = (tt) => tt < SEED ? 0 : REACH2 * ease.outCubic(seg(tt, SEED, SEED + ROLL));
    const passed = (d) => SEED + ROLL * (1 - Math.cbrt(1 - Math.min(0.999, d / REACH2)));
    const sites = Array.from({ length: 26 }, (_, i) => {
      const a = R5.range(0, TAU), d = REACH2 * Math.sqrt(R5.range(0.04, 0.92)), big = i % 5 < 2;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, t0: passed(d) + R5.range(0, 0.06), rise: R5.range(18, 34), life: R5.range(0.9, 1.3), sway: R5.range(0, TAU), L: big ? 3 + (i % 5 === 0 ? 1 : 0) : i % 5 === 2 ? 1 : 2, thick: big ? 3 : 1, popped: false };
    });
    const riders = Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * TAU + R5.range(-0.2, 0.2), w: R5.range(0.6, 1.1) * (i % 2 ? 1 : -1) }));
    let t = 0, released = false;
    function wash(p2) {
      const fr = front(t);
      if (fr < 2 || t > 2.6) return;
      p2.shade(-fr - 1, -fr * SY2 - 1, fr + 1, fr * SY2 + 1, (x, y, out) => {
        const d = Math.hypot(x, y / SY2);
        if (d > fr) return;
        const age = t - passed(d), k = Math.exp(-age / 0.35) * smooth(fr, fr - 6, d) * (1 - smooth(1.4, 1.9, t));
        if (k < 0.04) return;
        out.l = C[4];
        out.k = 0.32 * k;
      });
    }
    function ring(p2, back) {
      if (t < SEED) return;
      const u = seg(t, SEED, SEED + ROLL + 0.25), fr = front(t), k = u < 0.7 ? 1 : (1 - u) / 0.3;
      if (k <= 0) return;
      const keep = back ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
      band(p2, 0, 0, fr, SY2, Math.max(2, 7 * (1 - u * 0.7)), k, C.slice(2), keep, t < SEED + 0.08);
      oval(p2, 0, 0, fr + 1, (fr + 1) * SY2, (g) => Math.sin(g) > 0.3 ? WHITE : C[6], k * (back ? 0.7 : 1), keep);
      for (let j = 0, n = Math.ceil(fr * 0.9); j < n; j++) {
        const g = j / n * TAU, near = Math.sin(g) >= 0;
        if (near === back || rand(j, Math.floor(t * 20)) > 0.45) continue;
        const x = Math.cos(g) * fr, y = Math.sin(g) * fr * SY2, h = (1 + rand(j, 7) * 4) * k * (near ? 1 : 0.6);
        for (let i = 1; i <= h; i++) p2.dot(x, y - i, i > h - 1 ? WHITE : C[6], k * (1.2 - i / (h + 1)));
      }
      for (const r of riders) {
        const g = r.a + r.w * (t - SEED) * 2.2, near = Math.sin(g) >= 0;
        if (near === back) continue;
        const x = Math.cos(g) * fr, y = Math.sin(g) * fr * SY2;
        if (near) sparkle(p2, x, y - 1, 2 + (Math.sin(t * 9 + r.a * 5) > 0.3 ? 1 : 0), WHITE, C[6], 0.35 * k);
        else p2.dot(x, y, C[6], k);
      }
      if (!back) for (let i = 0; i < 8; i++) {
        const g = i / 8 * TAU;
        p2.glow(Math.cos(g) * fr, Math.sin(g) * fr * SY2 - 2, 16, C[4], 0.22 * k);
      }
    }
    function sprouts(p2, back) {
      for (const s of sites) {
        const a = t - s.t0;
        if (a < 0 || a > s.life || s.z < 0 !== back) continue;
        const u = a / s.life, h = s.rise * ease.outCubic(u), x = s.x + Math.sin(a * 4 + s.sway) * 1.5 * u, y = s.z * SY2 - 2 - h;
        const pop = ease.outBack(clamp(a / 0.12), 2.6), end = s.life - 0.15, L = Math.max(1, Math.round(s.L * pop - (back ? 1 : 0)));
        if (a < 0.04) sparkle(p2, x, y, 3, WHITE, C[6], 0.5);
        else if (a < end) plus(p2, x, y, L, back && L < 3 ? 1 : s.thick, back ? C.slice(0, 7) : C, back ? 0.8 : 1, !back && Math.sin(a * 12 + s.sway * 3) > 0.8);
        else {
          const v = (a - end) / 0.15;
          for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p2.dot(x + dx * (2 + v * 5), y + dy * (2 + v * 5) - v * 2, v < 0.4 ? WHITE : C[6], 1 - v);
        }
        if (u < 0.5) for (let j = 1; j < h * (1 - u * 2); j += 1.5) p2.dot(s.x, s.z * SY2 - 2 - h + j + 3, C[5], (1 - j / h) * (1 - u * 2) * (back ? 0.5 : 0.8));
        p2.glow(x, y, 7 + L * 2, C[5], (back ? 0.2 : 0.34) * (a < end ? 1 : 1 - (a - end) / 0.15));
      }
    }
    return {
      update(dt) {
        t += dt;
        if (t < SEED - 0.04 && R5.chance(0.7)) {
          const a = R5.range(0, TAU), D15 = R5.range(24, 48), x = Math.cos(a) * D15, y = Math.sin(a) * D15 * SY2 - R5.range(1, 8);
          const T2 = R5.range(0.16, 0.24), l = Math.hypot(x, y + 3) || 1, v = l * 3 / (Math.exp(3 * T2) - 1);
          ps.spawn(P.STREAK, x, y, -x / l * v, (-3 - y) / l * v, T2, R5.chance(0.5) ? C[6] : C[5]);
        }
        if (!released && t >= SEED) {
          released = true;
          lights.add(0, -16, 76, C[5], 0.85, 0.55);
          lights.add(0, -6, 28, WHITE, 0.8, 0.12);
          for (let i = 0; i < 10; i++) ps.spawn(P.MOTE, R5.range(-2, 2), -R5.range(2, 10), R5.range(-25, 25), -R5.range(80, 170), R5.range(0.3, 0.6), R5.chance(0.5) ? WHITE : C[6], R5.range(0.6, 1));
          for (let i = 0; i < 16; i++) {
            const a = R5.range(Math.PI * 1.05, Math.PI * 1.95), sp = R5.range(40, 120);
            ps.spawn(P.STAR, 0, -3, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.4, 0.8), R5.chance(0.5) ? WHITE : C[6], R5.range(0.6, 2));
          }
        }
        for (const s of sites)
          if (!s.popped && t >= s.t0) {
            s.popped = true;
            for (let i = 0; i < 3; i++) ps.spawn(P.STAR, s.x + R5.range(-3, 3), s.z * SY2 - 1, R5.range(-10, 10), -R5.range(15, 40), R5.range(0.3, 0.6), R5.chance(0.5) ? WHITE : C[6], R5.range(0.5, 1.2), 0, s.z < 0 ? 4 : 0);
          }
        if (t > SEED + 0.1 && t < 1.9 && R5.chance(0.35)) {
          const fr = front(t), a = R5.range(0, TAU), d = fr * Math.sqrt(R5.next());
          ps.spawn(P.EMBER, Math.cos(a) * d, Math.sin(a) * d * SY2 - 1, R5.range(-5, 5), -R5.range(10, 30), R5.range(0.5, 1), C[5], 1, 0, Math.sin(a) < 0 ? 4 : 0);
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        wash(p2);
        ring(p2, true);
        sprouts(p2, true);
        ps.draw(p2, "back");
      },
      draw(p2) {
        ring(p2, false);
        if (t < SEED) {
          const k = t / SEED;
          sparkle(p2, 0, -3, 2 + 4 * k * k, WHITE, C[6], 0.3 + 0.4 * k);
          p2.glow(0, -3, 10 + 16 * k, C[4], 0.5 * k);
        } else if (t < SEED + 0.2) flare(p2, 0, -3, 22 * Math.pow(1 - (t - SEED) / 0.2, 1.5), 1 - (t - SEED) / 0.2, C.slice(3));
        const g = seg(t, SEED, SEED + 0.5);
        if (g > 0 && g < 1) {
          const top = -4 - 46 * ease.outCubic(Math.min(1, g * 2.2)) - 10 * g, bot = -2 - 50 * ease.inQuad(seg(g, 0.35, 1)), w = 1 + 2.4 * (1 - g);
          if (bot - top > 2) {
            p2.beam(0, bot, 0, top, w * 2, (u, v) => v < 0.45 ? WHITE : u > 0.8 ? C[5] : C[6]);
            p2.glowLine(0, bot, 0, top, 12, C[5], 0.55 * (1 - g));
            sparkle(p2, 0, top, 4 * (1 - g) + 1, WHITE, C[6], 0.5 * (1 - g));
          }
        }
        sprouts(p2, false);
        ps.draw(p2, "front");
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/spawn/poof.js
  var poof_exports = {};
  __export(poof_exports, {
    create: () => create10,
    meta: () => meta14
  });
  var meta14 = {
    name: "Poof",
    desc: "A cartoon death poof: a white pop, a ring of soft round smoke balls bursting out between speed lines, little stars spinning off, and the cloud lifting and thinning away.",
    tags: ["spawn", "death", "despawn", "smoke", "poof", "cartoon", "one-shot"],
    size: [112, 92],
    origin: [56, 80],
    duration: 1.6,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#2a2440", "#5e5878", "#9a94b4", "#cdc8e0", "#f2f0fa", "#ffffff"],
      stars: ["#ffd84a", "#fff3a6", "#ffffff"],
      seed: 21
    }
  };
  var CY = -17;
  function create10(o) {
    const C = fit(o.palette, 6), S = fit(o.stars, 3), R5 = new Rng(o.seed), floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [WHITE, S[1], S[0], C[2]] }), lights = new Lights();
    const balls = [], lines = [];
    const ring = 9;
    for (let i = 0; i < ring; i++) {
      const a = i / ring * TAU + R5.range(-0.2, 0.2), sp = R5.range(95, 140), r = R5.range(5, 7);
      balls.push({ x: Math.cos(a) * 3, y: CY + Math.sin(a) * 3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - 12, r0: r * 0.5, r1: r, life: R5.range(0.7, 1.05), delay: R5.range(0, 0.03) });
    }
    for (let i = 0; i < 5; i++) {
      const a = R5.range(0, TAU), sp = R5.range(20, 60);
      balls.push({ x: Math.cos(a) * 2, y: CY + Math.sin(a) * 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 16, r0: 4, r1: R5.range(6.5, 8.5), life: R5.range(0.85, 1.2), delay: R5.range(0.02, 0.06) });
    }
    for (let i = 0; i < 7; i++) {
      const a = R5.range(0, TAU), sp = R5.range(170, 240), r = R5.range(2.2, 3.6);
      balls.push({ x: Math.cos(a) * 4, y: CY + Math.sin(a) * 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75 - 10, r0: r * 0.6, r1: r, life: R5.range(0.32, 0.5), delay: R5.range(0.01, 0.04) });
    }
    for (const b of balls) b.max = b.life;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + R5.range(-0.12, 0.12) + 0.13, sa = Math.sin(a);
      lines.push({ a, r1: Math.min(R5.range(24, 34), sa > 0.1 ? (-2 - CY) / sa : 99), d: R5.range(0, 0.04) });
    }
    for (let i = 0; i < 7; i++) {
      const a = R5.range(-Math.PI, 0.3), sp = R5.range(70, 125);
      ps.spawn(P.STAR, Math.cos(a) * 6, CY + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 30, R5.range(0.55, 0.95), R5.pick([S[2], S[1], S[1], S[0]]), R5.range(1.3, 2.4), R5.range(0.02, 0.1));
    }
    for (let i = 0; i < 10; i++) {
      const a = R5.range(0, TAU), sp = R5.range(40, 110);
      ps.spawn(P.STAR, Math.cos(a) * 5, CY + Math.sin(a) * 5, Math.cos(a) * sp, Math.sin(a) * sp - 20, R5.range(0.3, 0.6), R5.pick([WHITE, S[1]]), 0.6, R5.range(0, 0.08));
    }
    for (let i = 0; i < 6; i++) {
      const s = R5.sign();
      ps.spawn(P.DUST, s * R5.range(1, 6), -1, s * R5.range(25, 70), -R5.range(2, 10), R5.range(0.4, 0.7), C[2], R5.range(1.6, 3), R5.range(0.02, 0.08));
    }
    lights.add(0, CY, 46, C[4], 0.8, 0.4);
    lights.add(0, CY, 22, WHITE, 0.8, 0.1);
    let t = 0;
    const radius2 = (b) => {
      const age = b.max - b.life, u = age / b.max;
      const grow = b.r0 + (b.r1 - b.r0) * ease.outBack(clamp(age / 0.22), 2), breathe = 1 + 0.06 * Math.sin(age * 14 + b.r1);
      return grow * breathe * (u < 0.62 ? 1 : 1 - ease.inBack(clamp((u - 0.62) / 0.38), 1.4));
    };
    const drawBall = (p2, b, layer) => {
      const age = b.max - b.life, r = radius2(b), a = Math.min(1, age * 20), lit = age < 0.12;
      if (r < 0.6) return;
      const hy = (b.y - CY + 6) / 14, lo = hy > 0.4, hi = hy < -0.3;
      if (layer === "shade") p2.disc(b.x + r * 0.16, b.y + r * 0.2, r, lit ? C[3] : lo ? C[1] : C[2], 0.8 * a);
      else if (layer === "body") p2.disc(b.x - r * 0.06, b.y - r * 0.08, r * 0.86, lit ? C[4] : lo ? C[2] : C[3], 0.88 * a);
      else if (!lo || lit) {
        p2.disc(b.x - r * 0.28, b.y - r * 0.34, r * 0.42, lit || hi ? WHITE : C[4], 0.85 * a);
        if (age < 0.25) p2.disc(b.x - r * 0.3, b.y - r * 0.38, r * 0.2, WHITE, 0.9 * a * (1 - age / 0.25));
      }
    };
    return {
      update(dt) {
        t += dt;
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          if (b.delay > 0) {
            b.delay -= dt;
            continue;
          }
          if ((b.life -= dt) <= 0) {
            if (b.r1 > 4) ps.spawn(P.STAR, b.x, b.y, 0, -8, 0.22, WHITE, 0.6);
            balls.splice(i, 1);
            continue;
          }
          b.vx -= b.vx * 7 * dt;
          b.vy -= b.vy * 7 * dt + 30 * dt;
          b.x += b.vx * dt;
          b.y = Math.min(b.y + b.vy * dt, -radius2(b) * 0.7);
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        const s = 1 - smooth(0.1, 0.9, t);
        if (s > 0) p2.glow(0, -1, 26, C[4], 0.25 * s);
        ps.draw(p2, "back");
      },
      draw(p2) {
        const live = balls.filter((b) => b.delay <= 0);
        for (const layer of ["shade", "body", "cap"]) for (const b of live) drawBall(p2, b, layer);
        if (t < 0.07) {
          const k = t / 0.07;
          p2.circle(0, CY, 9 + 3 * k, C[4]);
          p2.circle(0, CY, 7 + 3 * k, WHITE);
          flare(p2, 0, CY, 20 * (1 - k * 0.5), 1 - k, C);
        }
        const rk = (t - 0.03) / 0.2;
        if (rk > 0 && rk < 1) p2.ring(0, CY, 8 + 18 * ease.outCubic(rk), Math.max(1, 2.5 * (1 - rk)), rk < 0.3 ? WHITE : C[4], 1.1 - rk);
        for (const l of lines) {
          const u = (t - l.d) / 0.2;
          if (u <= 0 || u >= 1) continue;
          const head2 = 8 + (l.r1 - 8) * ease.outExpo(clamp(u / 0.6)), tail = 8 + (l.r1 - 8) * ease.inCubic(u), ca = Math.cos(l.a), sa = Math.sin(l.a);
          p2.line(ca * tail, CY + sa * tail, ca * head2, CY + sa * head2, (v) => v > 0.6 ? WHITE : C[4]);
          p2.glowLine(ca * tail, CY + sa * tail, ca * head2, CY + sa * head2, 3, C[4], 0.25);
        }
        ps.draw(p2, "front");
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/ui/damage-number.js
  var damage_number_exports = {};
  __export(damage_number_exports, {
    create: () => create11,
    meta: () => meta15
  });

  // pixelfx/fx/ui/_lib.js
  function spell(str, font = "big") {
    const F = FONTS[font], letters = [];
    let x = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()] ?? null;
      const w = g ? g.w : F.space;
      letters.push({ ch, g, x, w, h: F.h });
      x += w + F.gap;
    }
    return { letters, w: Math.max(0, x - F.gap), h: F.h };
  }
  var ids = new Int16Array(4096);
  var edges = new Uint8Array(4096);
  function drawWord(p2, items, st) {
    if (!items.length) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const it of items) {
      const h = it.g.rows.length * it.sy, w = it.g.w * it.sx, sl = Math.abs(it.slant ?? 0) * it.g.rows.length;
      x0 = Math.min(x0, it.x - sl);
      x1 = Math.max(x1, it.x + w + sl);
      y0 = Math.min(y0, it.y);
      y1 = Math.max(y1, it.y + h);
    }
    const ow = st.ow ?? 1;
    x0 = Math.floor(x0) - 1 - ow;
    y0 = Math.floor(y0) - 1 - ow;
    x1 = Math.ceil(x1) + 2 + ow;
    y1 = Math.ceil(y1) + 3 + ow;
    const W3 = x1 - x0, H = y1 - y0;
    if (W3 * H > ids.length) ids = new Int16Array(W3 * H * 2), edges = new Uint8Array(W3 * H * 2);
    ids.fill(0, 0, W3 * H);
    items.forEach((it, k) => {
      const g = it.g, gh = g.rows.length, h = gh * it.sy, bot = it.y + h, sl = it.slant ?? 0;
      for (let py = Math.floor(it.y); py < Math.ceil(bot); py++) {
        const gy = Math.floor((py + 0.5 - it.y) / it.sy);
        if (gy < 0 || gy >= gh) continue;
        const shift2 = Math.round((bot - py - 0.5) / it.sy * sl);
        const ry = py + 0.5 - it.y - gy * it.sy, row = g.rows[gy];
        for (let px = Math.floor(it.x + shift2) - 1; px <= Math.ceil(it.x + shift2 + g.w * it.sx); px++) {
          const fx = px + 0.5 - it.x - shift2, gx = Math.floor(fx / it.sx);
          if (gx < 0 || gx >= g.w || !row[gx]) continue;
          const i = (py - y0) * W3 + (px - x0);
          if (i < 0 || i >= W3 * H) continue;
          ids[i] = k + 1;
          const rx = fx - gx * it.sx, up = gy > 0 ? g.rows[gy - 1] : null, dn = gy < gh - 1 ? g.rows[gy + 1] : null;
          const open = (r) => !r || !r[gx] && !r[gx - 1] && !r[gx + 1];
          edges[i] = (ry < 1 && open(up) ? 1 : 0) | (ry >= it.sy - 1 && open(dn) ? 2 : 0) | (rx < 1 && !(gx > 0 && row[gx - 1]) ? 4 : 0);
        }
      }
    });
    const at7 = (x, y) => x < x0 || y < y0 || x >= x1 || y >= y1 ? 0 : ids[(y - y0) * W3 + (x - x0)];
    const F = st.fill, nF = F.length, shine = st.shine, glint = st.glint ?? WHITE, sy0 = st.shineY ?? y0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const id = at7(x, y);
        if (id) {
          const it = items[id - 1], v = (y + 0.5 - it.y) / (it.g.rows.length * it.sy);
          let i = Math.min(nF - 1, Math.max(0, Math.floor((1 - v) * nF)));
          let c = F[i];
          const e = edges[(y - y0) * W3 + (x - x0)];
          if (e & 1) c = st.edge ?? F[nF - 1];
          else if (e & 2) c = st.under ?? F[0];
          else if (e & 4 && i < nF - 1) c = F[i + 1];
          if (shine !== void 0 && shine !== null) {
            const d = Math.abs(x + 0.5 - (y + 0.5 - sy0) * 0.6 - shine);
            if (d < 1.1) c = WHITE;
            else if (d < 2.4) c = glint;
          }
          if (it.flash > 0.6 || it.flash > 0.25 && v < 0.5) c = WHITE;
          p2.dot(x, y, c, it.a ?? 1);
          continue;
        }
        let n = 0;
        for (let dy = -ow; dy <= ow && !n; dy++) for (let dx = -ow; dx <= ow && !n; dx++) if (ow < 2 || Math.abs(dx) + Math.abs(dy) < 4) n = at7(x + dx, y + dy);
        if (n) {
          p2.dot(x, y, st.outline, items[n - 1].a ?? 1);
          continue;
        }
        const s = at7(x - ow, y - 1 - ow) || at7(x + 1 - ow, y - 1 - ow) || at7(x - ow, y - ow);
        if (s && st.shadow) p2.dot(x, y, st.shadow, (items[s - 1].a ?? 1) * 0.9);
      }
  }
  function tintActor(p2, A, k, ramp2) {
    if (!A || k <= 0.12) return;
    const m = A.mask, pix = A.pixels, cut = k > 0.6 ? 0 : k > 0.3 ? 0.22 : 0.5;
    for (let j = 0; j < m.h; j++)
      for (let i = 0; i < m.w; i++) {
        const q = j * m.w + i;
        if (!m.data[q]) continue;
        const l = pix ? luma(pix[q]) : 0.6;
        if (l < cut) continue;
        p2.px(A.x + i, A.y + j, l > 0.5 ? k > 0.8 ? WHITE : ramp2[2] : l > 0.22 ? ramp2[1] : ramp2[0]);
      }
  }
  function lightActor(p2, A, c, k, rim = 0, t = 0) {
    if (!A || k <= 0.01 && rim <= 0.01) return;
    const m = A.mask, pix = A.pixels, has = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && m.data[j * m.w + i];
    for (let j = 0; j < m.h; j++)
      for (let i = 0; i < m.w; i++) {
        if (!m.data[j * m.w + i]) continue;
        if (k > 0.01) p2.light(A.x + i, A.y + j, c, k * (1.1 - 0.5 * j / m.h));
        if (rim <= 0.01 || !has(i - 1, j) || !has(i + 1, j) || !has(i, j - 1)) continue;
        if (has(i - 2, j) && has(i + 2, j) && has(i, j - 2)) continue;
        const f = rim * (0.75 + 0.35 * noise(j * 0.6 - t * 8, i * 3));
        if (f > 0.25) p2.px(A.x + i, A.y + j, mix(pix ? pix[j * m.w + i] || c : c, c, Math.min(0.85, f)));
      }
  }
  function haloActor(p2, A, c, k, t = 0) {
    if (!A || k <= 0.02) return;
    p2.outline(A.mask, A.x, A.y, c, (mx, my) => k * (0.75 + 0.45 * noise(my * 0.45 - t * 7, mx * 3)));
  }
  function shake(t, amp, t0 = 0, len2 = 0.3, seed = 1, hz = 32) {
    if (t < t0 || t > t0 + len2) return [0, 0];
    const k = 1 - (t - t0) / len2;
    return [Math.round(noise(t * hz, seed) * amp * k * 1.7), Math.round(noise(t * hz, seed + 7) * amp * k * 1.3)];
  }

  // pixelfx/fx/ui/damage-number.js
  var meta15 = {
    name: "Damage number",
    desc: "A red -27 punches out of a hit spark, white for a frame, arcs up, lands with a squash and a little hop, then fades as it lifts away.",
    tags: ["ui", "damage", "number", "combat", "text", "hit", "one-shot"],
    size: [76, 68],
    origin: [30, 52],
    duration: 1.05,
    loop: false,
    fps: 30,
    bg: "dark",
    options: { palette: ["#1a0508", "#4a0b12", "#8c1420", "#d42a2e", "#ff5a4a", "#ff9a86", "#ffd8cc", "#ffffff"], text: "-27", seed: 2 }
  };
  var LAND = -8;
  var FADE2 = 0.84;
  function create11(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), word = spell(o.text);
    const ps = new Particles({ rng: R5, sparks: [C[7], C[6], C[4], C[2]] }), lights = new Lights();
    const n = { x: 0, y: LAND, vx: 34, vy: -175, sq: 0, hops: 0 };
    const spikes = Array.from({ length: 9 }, (_, i) => [i / 9 * TAU + R5.range(-0.2, 0.2), R5.range(8, 14)]);
    let t = 0, hit = false;
    return {
      update(dt) {
        t += dt;
        if (!hit) {
          hit = true;
          lights.add(0, -4, 30, C[5], 0.7, 0.25);
          lights.add(0, -4, 14, WHITE, 0.6, 0.08);
          for (let i = 0; i < 9; i++) {
            const an = R5.range(-Math.PI * 0.95, -0.05) + (i % 2 ? Math.PI * 0.08 : 0), sp = R5.range(90, 200);
            ps.spawn(P.SPARK, 0, -4, Math.cos(an) * sp, Math.sin(an) * sp, R5.range(0.1, 0.25));
          }
        }
        if (n.hops < 2) {
          n.vy += 900 * dt;
          n.vx -= n.vx * 2 * dt;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          if (n.y >= LAND && n.vy > 0) {
            n.y = LAND;
            n.sq = 1;
            n.hops++;
            n.vy = n.hops < 2 ? -n.vy * 0.36 : 0;
            if (n.hops === 1) for (const s of [-1, 1]) ps.spawn(P.STAR, n.x + s * 14, LAND + R5.range(-2, 1), s * R5.range(15, 35), -R5.range(5, 20), R5.range(0.2, 0.35), C[6], R5.range(0.5, 1.2));
          }
        }
        n.sq = Math.max(0, n.sq - dt / 0.09);
        ps.update(dt);
        lights.update(dt);
      },
      draw(p2) {
        if (t < 0.07) {
          const big = t < 0.035;
          spikes.forEach(([an, L], i) => {
            const l = L * (big ? 1 : 1.3), ca = Math.cos(an), sa = Math.sin(an);
            if (big) {
              p2.line(-sa, -4 + ca, ca * l * 0.7 - sa, -4 + sa * l * 0.7 + ca, C[4]);
              p2.line(sa, -4 - ca, ca * l * 0.7 + sa, -4 + sa * l * 0.7 - ca, C[4]);
            }
            p2.line(ca * (big ? 0 : l * 0.45), -4 + sa * (big ? 0 : l * 0.45), ca * l, -4 + sa * l, big ? WHITE : i % 2 ? C[6] : C[5]);
          });
          if (big) p2.circle(0, -4, 3.2, WHITE);
        } else if (t < 0.16) sparkle(p2, 0, -4, 5 * (1 - (t - 0.07) / 0.09), WHITE, C[5], 0.6);
        const rk = t / 0.22;
        if (rk < 1) p2.ring(0, -4, 3 + 10 * ease.outCubic(rk), Math.max(1, 2 * (1 - rk)), rk < 0.4 ? WHITE : C[5], 1.2 - rk);
        ps.draw(p2);
        const out = seg(t, FADE2, meta15.duration - 0.04);
        if (out < 1) {
          let s = 2 + 1.4 * Math.exp(-t * 22) * Math.cos(t * 30), sx = s, sy = s;
          if (n.sq > 0) sx = s * (1 + 0.18 * n.sq), sy = s * (1 - 0.2 * n.sq);
          else if (n.hops < 2 && Math.abs(n.vy) > 120) sx = s * 0.92, sy = s * 1.1;
          const W3 = word.w * sx, H = 7 * sy, x0 = n.x - W3 / 2, y0 = n.y - H - 6 * ease.inQuad(out);
          const flash = t < 0.035 ? 1 : t < 0.07 ? 0.4 : 0;
          const items = word.letters.filter((L) => L.g).map((L) => ({ g: L.g, x: x0 + L.x * sx, y: y0, sx, sy, flash, a: 1 - out }));
          drawWord(p2, items, { fill: [C[3], C[3], C[4], C[5]], edge: C[6], under: C[2], outline: C[0], shadow: scale(C[0], 0.5) });
          p2.glow(n.x, y0 + H / 2, 18, C[4], 0.3 * (1 - out) + (t < 0.1 ? 0.4 * (1 - t / 0.1) : 0));
        }
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/ui/crit-number.js
  var crit_number_exports = {};
  __export(crit_number_exports, {
    create: () => create12,
    meta: () => meta16
  });
  var meta16 = {
    name: "Crit number",
    desc: "CRIT 128! slams in huge and white over a jagged starburst with a hard shake and speed lines, cools to fire, holds with a shine, then pops into sparks.",
    tags: ["ui", "critical", "damage", "number", "combat", "text", "one-shot"],
    size: [152, 120],
    origin: [76, 60],
    duration: 1.5,
    loop: false,
    fps: 30,
    bg: "dark",
    options: { palette: ["#2a0710", "#5e0f16", "#a3191c", "#e0401c", "#ff7b22", "#ffb93b", "#ffe68a", "#ffffff"], text: "128!", label: "CRIT", seed: 3 }
  };
  var FOLD = 0.92;
  var TAGOUT = 0.98;
  var POP2 = 1.06;
  var SX = 1.3;
  var NS = 4;
  var NY = 5;
  function starburst(p2, C, cx, cy, R5, rot, tips, heat, boil, a = 1) {
    if (R5 < 2 || a <= 0) return;
    const n = tips.length, V2 = [];
    for (let i = 0; i < n * 2; i++) {
      const an = rot + i * Math.PI / n, r = R5 * (i % 2 ? 0.6 + tips[i >> 1].dip : tips[i >> 1].len * (1 + 0.14 * (rand(boil, i) - 0.5)));
      V2.push([Math.cos(an) * r, Math.sin(an) * r, an]);
    }
    const step = Math.PI / n;
    const edge = (dx, dy) => {
      let a2 = Math.atan2(dy, dx) - rot;
      a2 -= Math.floor(a2 / TAU) * TAU;
      const i = Math.min(V2.length - 1, Math.floor(a2 / step)), [x0, y0] = V2[i], [x1, y1] = V2[(i + 1) % V2.length];
      const ex = x1 - x0, ey = y1 - y0, den = dx * ey - dy * ex;
      return Math.abs(den) < 1e-9 ? Math.hypot(x0, y0) : (x0 * ey - y0 * ex) / den;
    };
    const M2 = R5 * 1.15 + 2;
    p2.shade(cx - M2 * SX, cy - M2, cx + M2 * SX, cy + M2, (x, y, o) => {
      const dx = (x - cx) / SX, dy = y - cy, d = Math.hypot(dx, dy);
      if (d < 0.01) return WHITE;
      const L = edge(dx / d, dy / d), gap = (L - d) * (1 + 0.3 * Math.abs(dx / d)), q = d / L;
      if (gap < 0) return;
      o.a = a;
      if (heat > 0.85) return gap < 1 ? C[6] : WHITE;
      if (gap < 1) return C[1];
      if (gap < 2.2) return heat > 0.3 ? WHITE : C[6];
      if (gap < 3.4) return heat > 0.3 ? C[6] : C[5];
      if (gap >= 6 && gap < 7) return heat > 0.5 ? WHITE : C[4];
      const an = Math.atan2(dy, dx) - rot, sp = Math.abs((an / TAU * n + 0.5) % 1 - 0.5) * (TAU / n) * d;
      if (sp < 0.6 && q > 0.25) return heat > 0.5 ? WHITE : q > 0.6 ? C[5] : C[4];
      const i = Math.round((q > 0.72 ? 3 : q > 0.45 ? 4 : 5) - heat * 5);
      return i <= 0 ? WHITE : [WHITE, C[6], C[5], C[4], C[3], C[2]][i];
    });
  }
  function tag(p2, C, x, y, w, h, lean) {
    p2.shade(x - 1, y - 1, x + w + lean + 1, y + h + 1, (px, py) => {
      const lx = px - x - lean * ((y + h - py) / h);
      if (py < y || py > y + h || lx < 0 || lx > w) return;
      if (lx < 1 || lx > w - 1 || py < y + 1 || py > y + h - 1) return C[0];
      return py < y + 2 ? C[4] : py < y + h * 0.55 ? C[3] : C[2];
    });
  }
  function speedLines(p2, C, t, lines) {
    const k = t / 0.24;
    if (k <= 0 || k >= 1) return;
    for (const l of lines) {
      const r0 = l.r * (1 + 0.5 * ease.outExpo(k)), r1 = r0 + l.len * (1 - k) + 2, ca = Math.cos(l.a) * 1.2, sa = Math.sin(l.a) * 0.92;
      p2.line(ca * r0, sa * r0, ca * r1, sa * r1, (u) => u > 0.5 || k < 0.3 ? WHITE : C[6]);
    }
  }
  function create12(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), SHADOW = scale(C[0], 0.5);
    const ps = new Particles({ rng: R5, sparks: [C[7], C[6], C[5], C[3]] }), bits = new Bits(), lights = new Lights();
    const num = spell(o.text), lab = spell(o.label, "mini");
    const tips = Array.from({ length: 13 }, () => ({ len: R5.range(0.86, 1.12), dip: R5.range(-0.06, 0.06) }));
    const lines = Array.from({ length: 18 }, (_, i) => ({ a: i / 18 * TAU + R5.range(-0.1, 0.1), r: R5.range(31, 34), len: R5.range(8, 15) }));
    const reach = (v, d) => v <= d * 2.2 ? 9 : -Math.log(1 - d * 2.2 / v) / 2.2;
    const end = meta16.duration - 0.05;
    let t = 0, slammed = false, stamped = false, popped = false, tagGone = false;
    const spawnStar = (x, y, vx, vy, life, c, size) => ps.spawn(P.STAR, x, y, vx, vy, Math.min(life, end - t), c, size);
    const sizeAt = (t2) => NS + 3 * Math.exp(-t2 * 26) * Math.cos(t2 * 38);
    return {
      update(dt) {
        t += dt;
        if (!slammed) {
          slammed = true;
          lights.add(0, 0, 70, WHITE, 0.9, 0.16);
          lights.add(0, 0, 60, C[4], 0.45, 0.5);
          for (let i = 0; i < 30; i++) {
            const an = R5.range(0, TAU), sp = R5.range(140, 300);
            ps.spawn(P.SPARK, Math.cos(an) * 8, Math.sin(an) * 6, Math.cos(an) * sp * 1.15, Math.sin(an) * sp - 40, Math.min(R5.range(0.12, 0.32), reach(sp * 1.15, 40)));
          }
          for (let i = 0; i < 10; i++) {
            const an = R5.range(0, TAU), sp = R5.range(90, 170);
            bits.add({ kind: B.SHARD, x: Math.cos(an) * 10, y: Math.sin(an) * 7, vx: Math.cos(an) * sp * 1.15, vy: Math.sin(an) * sp - 60, g: 0.35, drag: 1.6, life: Math.min(R5.range(0.3, 0.5), end - t), a: R5.range(0, TAU), va: R5.range(-24, 24), s: R5.range(2, 3.5), c: R5.pick([C[7], C[6], C[5]]) });
          }
        }
        if (!stamped && t >= 0.09) {
          stamped = true;
          lights.add(-4, -20, 30, C[6], 0.5, 0.2);
          for (let i = 0; i < 6; i++) ps.spawn(P.STAR, -4 + R5.range(-16, 16), -20 + R5.range(-4, 4), R5.range(-40, 40), R5.range(-30, 10), R5.range(0.2, 0.4), C[6], R5.range(0.5, 1.4));
        }
        if (!tagGone && t >= TAGOUT) {
          tagGone = true;
          for (let i = 0; i < 6; i++) spawnStar(-10 + R5.range(-16, 16), -14 + R5.range(-5, 5), R5.range(-50, 50), -R5.range(10, 60), R5.range(0.25, 0.4), R5.pick([C[7], C[6]]), i ? 0.6 : 1.6);
        }
        if (t > 0.3 && t < FOLD - 0.1 && R5.chance(0.07)) {
          const an = R5.range(0, TAU), sp = R5.range(70, 150);
          ps.spawn(P.SPARK, Math.cos(an) * 30 * SX, Math.sin(an) * 30, Math.cos(an) * sp, Math.sin(an) * sp - 30, Math.min(R5.range(0.12, 0.26), reach(sp, 14)));
        }
        if (t > 0.12 && t < FOLD && R5.chance(0.16)) {
          const an = R5.range(0, TAU), r = R5.range(14, 28);
          ps.spawn(P.EMBER, Math.cos(an) * r * SX, Math.sin(an) * r, R5.range(-10, 10), -R5.range(15, 40), Math.min(R5.range(0.5, 0.9), end - t), C[5], R5.range(1, 2));
        }
        if (!popped && t >= POP2 + 0.05) {
          popped = true;
          lights.add(0, 0, 44, C[6], 0.7, 0.25);
          for (let i = 0; i < 14; i++) {
            const an = i / 14 * TAU + R5.range(-0.15, 0.15), sp = R5.range(60, 130);
            ps.spawn(P.STAR, Math.cos(an) * 10 * SX, Math.sin(an) * 7, Math.cos(an) * sp * SX, Math.sin(an) * sp - 10, Math.min(R5.range(0.3, 0.42), end - t), R5.pick([C[7], C[6], C[5]]), i % 3 ? 0.6 : R5.range(1.3, 2.2));
          }
          for (let i = 0; i < 8; i++) {
            const an = R5.range(0, TAU), sp = R5.range(120, 240);
            ps.spawn(P.SPARK, Math.cos(an) * 6, Math.sin(an) * 4, Math.cos(an) * sp, Math.sin(an) * sp - 30, Math.min(R5.range(0.15, 0.3), end - t, reach(sp, 40)));
          }
        }
        ps.update(dt);
        bits.update(dt);
        lights.update(dt);
      },
      draw(p2) {
        const [sx, sy] = shake(t, 4, 0, 0.32, o.seed), [lx, ly] = shake(t, 2, 0.09, 0.15, o.seed + 3);
        const grow = t < 0.04 ? 1.25 : 1 + 0.1 * Math.exp(-(t - 0.04) * 14), fold2 = 1 - ease.inBack(seg(t, FOLD - 0.12, FOLD), 2.4);
        const heat = t < 0.035 ? 1 : clamp(1 - (t - 0.035) / 0.12), breathe = 1 + 0.04 * Math.sin(t * 16);
        if (fold2 > 0.02) starburst(p2, C, sx, sy, 31 * grow * fold2 * breathe, -Math.PI / 2 + 0.25 * t, tips, heat, t < 0.2 ? 0 : Math.floor(t * 10));
        speedLines(p2, C, t, lines);
        const rk = t / 0.26;
        const rr = 30 + 22 * ease.outCubic(rk);
        if (rk > 0 && rk < 1) p2.ellipse(0, 0, rr * SX, rr, rk < 0.35 ? WHITE : C[6], (d) => d > 1 - 1.6 / rr ? 1.2 - rk : 0);
        bits.draw(p2);
        ps.draw(p2);
        let s = sizeAt(t), sxN = s, syN = s, flash = t < 0.035 ? 1 : t < 0.07 ? 0.5 : 0;
        const pu = (t - POP2) / 0.05;
        if (pu >= 1) {
          const k = (t - POP2 - 0.05) / 0.22;
          if (k > 0 && k < 1) p2.ellipse(0, 0, (6 + 22 * ease.outCubic(k)) * SX, 6 + 22 * ease.outCubic(k), k < 0.4 ? WHITE : C[6], (d) => d > 1 - 1.5 / (6 + 22 * ease.outCubic(k)) ? 1.3 - k : 0);
        } else {
          const sq = seg(t, POP2 - 0.07, POP2);
          if (sq > 0 && pu <= 0) sxN = NS * (1 + 0.14 * sq), syN = NS * (1 - 0.12 * sq);
          if (pu > 0) sxN = syN = NS * (1 + 0.25 * pu), flash = 1;
          const W3 = num.w * sxN, H = 7 * syN, x0 = sx - W3 / 2 - 3, y0 = sy + NY - H / 2 - 3 * smooth(0.15, FOLD, t);
          const items = num.letters.filter((L) => L.g).map((L) => ({ g: L.g, x: x0 + L.x * sxN, y: y0, sx: sxN, sy: syN, slant: 1, flash }));
          const sh = seg(t, 0.36, 0.6), shine = sh > 0 && sh < 1 ? x0 - 10 + (W3 + 26) * ease.inOutSine(sh) : null;
          drawWord(p2, items, { fill: [C[5], C[6], C[6], C[7]], edge: WHITE, under: C[4], outline: C[0], ow: 2, shadow: SHADOW, shine, shineY: y0, glint: C[5] });
          if (shine !== null && shine > x0 && shine < x0 + W3) p2.glowLine(shine, y0, shine + 0.6 * H, y0 + H, 8, C[6], 0.3);
          const lk = t - 0.06, lo = seg(t, TAGOUT - 0.05, TAGOUT);
          if (lk > 0 && t < TAGOUT) {
            const ls = lk < 0.035 ? 3 : lk < 0.07 ? 1.8 : 2 * (1 + 0.15 * lo), LW = lab.w * ls, lh = 5 * ls, lxo = sx + lx - 8 - LW / 2, lyo = y0 - 3 - lh + ly - 2 * lo;
            if (lo > 0.5) tag(p2, { 0: WHITE, 2: WHITE, 3: WHITE, 4: WHITE }, lxo - 4, lyo - 3, LW + 8, lh + 5, 3);
            else tag(p2, C, lxo - 4, lyo - 3, LW + 8, lh + 5, 3);
            const lit = lab.letters.filter((L) => L.g).map((L) => ({ g: L.g, x: lxo + 1 + L.x * ls, y: lyo, sx: ls, sy: ls, slant: 0.5, flash: lk < 0.035 ? 1 : 0 }));
            drawWord(p2, lit, { fill: [C[6], C[7], C[7]], edge: WHITE, under: C[5], outline: 0, shadow: C[1] });
          }
          const g = (t - 0.6) / 0.24;
          if (g > 0 && g < 1) sparkle(p2, x0 + W3 - 2, y0 + 1, 6 * Math.sin(g * Math.PI), C[6], C[5], 0.6);
        }
        const hold = smooth(0, 0.1, t) * (1 - smooth(FOLD - 0.1, POP2 + 0.1, t));
        p2.glow(sx, sy, 56, C[4], 0.14 * hold * (1 + 0.2 * Math.sin(t * 16)));
        if (t < 0.12) p2.glow(0, 0, 64, WHITE, 0.8 * (1 - t / 0.12));
        lights.draw(p2);
      }
    };
  }

  // pixelfx/fx/ui/level-up.js
  var level_up_exports = {};
  __export(level_up_exports, {
    act: () => act6,
    create: () => create13,
    meta: () => meta17
  });
  var meta17 = {
    name: "Level up",
    desc: "Gold gathers at the feet and bursts up as a pillar of light round the hero; rings climb it, LEVEL UP! drops in letter by letter, a shine sweeps it, sparkles twinkle.",
    tags: ["ui", "level", "reward", "text", "light", "one-shot"],
    size: [176, 138],
    origin: [88, 114],
    duration: 3.2,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: ["#2a1405", "#5c3008", "#9a5a0e", "#d48e18", "#f5b92c", "#ffde5e", "#fff4bc", "#ffffff"], text: "LEVEL UP!", seed: 5 }
  };
  var COIL = { turn: 0.9, crouch: 7, lean: 2, fx: -6, fy: -13, bx: 7, by: -13, ffx: -5, fbx: 6 };
  var LEAP2 = { turn: 1.1, y: -16, crouch: -1, fx: -6, fy: -45, bx: 7, by: -44, ffx: -2, ffy: -8, fbx: 5, fby: -3, toeB: true };
  var PUMP = { turn: 0.9, crouch: 0, fx: -6, fy: -45, bx: 9, by: -15, ffx: -3, fbx: 4 };
  var act6 = {
    onBody: true,
    follow: 0,
    poses: [
      [-0.3, READY],
      [0.28, COIL],
      [0.3, LEAP2, "snap"],
      [0.46, { ...LEAP2, y: -19 }],
      [0.72, { ...LEAP2, y: 0, ffy: -4, fby: -4 }, "in"],
      [0.74, { ...COIL, crouch: 5 }, "snap"],
      [0.95, PUMP, "out"],
      [1.2, { ...PUMP, crouch: 1, fy: -43 }],
      [1.45, PUMP],
      [2.3, { ...PUMP, fy: -41 }],
      [2.8, READY],
      [3.2, READY]
    ],
    hits: [{ t: 0.28, stop: 0.05, shake: 0.14, amp: 2 }],
    dust: [{ t: 0.3, x: 0, n: 7 }, { t: 0.74, x: 0, n: 6 }]
  };
  var REL = 0.28;
  var RET = 1.02;
  var GONE2 = 1.34;
  var TOP3 = 100;
  var TY = -68;
  var DROP = 0.5;
  var STAG = 0.05;
  var LANDED2 = 1.06;
  var SHINE = 1.24;
  var EXIT = 2.3;
  var STRANDS = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8 - 0.5) * 1.5 + (rand(i, 1) - 0.5) * 0.16, sp: 170 + rand(i, 2) * 170, per: 10 + rand(i, 3) * 16, duty: 0.3 + rand(i, 4) * 0.35, ph: rand(i, 5), lvl: rand(i, 6) < 0.35 ? 1 : 2, end: 0.5 + rand(i, 7) * 0.42 }));
  var widthAt = (t) => t < REL ? 0 : 12 * (1 + 0.4 * Math.exp(-(t - REL) * 10)) * (1 - 0.82 * smooth(RET - 0.12, RET + 0.16, t));
  function column(p2, C, t) {
    const a = t - REL;
    if (a < 0 || t > GONE2) return;
    const top = -TOP3 * ease.outExpo(clamp(a / 0.12)), bot = -TOP3 * ease.inCubic(seg(t, RET, GONE2)), W3 = widthAt(t), k = 1 - smooth(RET, GONE2, t);
    p2.glowLine(0, top, 0, Math.min(bot, -34), W3 * 1.6 + 6, C[5], 0.2 * k + 0.06);
    p2.glowLine(0, top, 0, Math.min(bot, -40), 5, WHITE, 0.18 * k);
    if (a < 0.04) {
      for (let y = Math.floor(top); y < bot; y++) {
        const wr = W3 * 0.55 * (1 - 0.3 * (-y / TOP3));
        for (let x = Math.floor(-wr); x <= Math.ceil(wr); x++) p2.dot(x, y, Math.abs(x + 0.5) < wr - 1.5 ? WHITE : C[6], clamp((y + TOP3) / 20) * 1.5);
      }
      return;
    }
    for (let y = Math.ceil(top); y < Math.ceil(bot); y++) {
      const h = -y / TOP3, fade = clamp((y + TOP3) / 16) * (t < RET ? 1 : clamp((bot - y) / 10)), head2 = y - top < 3 && a < 0.16;
      const wr = W3 * (1 - 0.3 * h) + 0.9 * noise2(y * 0.2, t * 12, 3);
      for (const s of [-1, 1]) {
        const run = fract(y * 0.06 + t * 3.4 + (s > 0 ? 0.5 : 0)) < 0.78, xw = s * wr;
        p2.dot(xw, y, head2 ? WHITE : run ? C[6] : C[5], fade * 1.4);
        p2.dot(xw + s, y, C[4], fade * (run ? 0.5 : 0.25));
        if (run) p2.dot(xw - s, y, C[5], fade * 1.2);
      }
      p2.dot(0, y, WHITE, fade * 1.6);
      p2.dot(-1, y, noise2(y * 0.3, t * 14, 5) > -0.2 ? WHITE : C[6], fade * 1.3);
      if (noise2(y * 0.25, t * 9, 8) > 0.25) p2.dot(1, y, C[6], fade * 1.2);
      for (const S of STRANDS) {
        if (h > S.end) continue;
        const ph = fract((y + t * S.sp) / S.per + S.ph);
        if (ph > S.duty) continue;
        const u = ph / S.duty;
        p2.px(S.x * wr, y, head2 || u < 0.2 ? WHITE : u < 0.65 ? C[7 - S.lvl] : C[6 - S.lvl]);
      }
    }
  }
  function plate(p2, C, t, k) {
    if (k <= 0.02) return;
    const rx = 9 + 9 * k + Math.sin(t * 9), ry = 2.2;
    p2.shade(-rx, -ry, rx, ry, (x, y, o) => {
      const dx = x / rx, dy = y / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) return;
      const u = d / Math.max(0.05, k);
      o.c = u < 0.3 ? WHITE : u < 0.55 ? C[6] : u < 0.8 ? C[5] : C[4];
      o.a = d < 0.6 * k ? 1 : k * (1 - d) * 2.2;
    });
    p2.glow(0, -1, rx * 2.2, C[4], 0.35 * k);
  }
  function rays(p2, C, t, k, cx, cy) {
    if (k <= 0.02) return;
    for (let i = 0; i < 20; i++) {
      const an = i / 20 * TAU + 0.08, ca = Math.cos(an), sa = Math.sin(an), long = i % 2 === 0;
      if (Math.abs(sa) < 0.4) continue;
      const r0 = 1 / Math.sqrt((ca / 52) ** 2 + (sa / 12) ** 2) + 2 * k, len2 = (long ? 15 + 7 * rand(i, 9) : 7 + 4 * rand(i, 8)) * k;
      if (len2 < 1) continue;
      const sh = 0.75 + 0.25 * Math.sin(t * 7 + i * 2.1), x0 = cx + ca * r0, y0 = cy + sa * r0;
      p2.line(x0, y0, x0 + ca * len2, y0 + sa * len2, (u) => u < 0.3 ? C[7] : u < 0.6 ? C[6] : C[5], (u) => sh * (u < 0.55 ? 1.3 : 1.3 * (1 - u) / 0.45));
    }
  }
  function create13(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), A = o.actor, SHADOW = scale(C[0], 0.5);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: [C[7], C[6], C[5], C[3]] }), lights = new Lights();
    const spawn = (k, x, y, vx, vy, life, ...rest2) => ps.spawn(k, x, y, vx, vy, Math.min(life, meta17.duration - 0.05 - t), ...rest2);
    const word = spell(o.text), BASE = TY + 14, X02 = -word.w;
    const lets = word.letters.filter((L) => L.g).map((L, i) => ({ g: L.g, w: L.w, cx: X02 + (L.x + L.w / 2) * 2, born: DROP + i * STAG, pop: EXIT + i * 0.04, off: -18, v: 60, sq: 0, flash: 0, on: false, landed: false, rest: false, burst: false }));
    const right = X02 + word.w * 2;
    const sats = Array.from({ length: 8 }, (_, i) => {
      const s = i % 2 ? 1 : -1, x = s * R5.range(20, 60), y = TY + 7 + (Math.abs(x) < 50 ? R5.sign() * R5.range(11, 18) : R5.range(-14, 14));
      return { x, y, t0: SHINE - 0.1 + i * 0.13 + R5.range(0, 0.05), dur: R5.range(0.32, 0.5), L: R5.range(3, 6) };
    });
    const halos = [];
    let t = 0, released = false, nextHalo = REL + 0.03, gather = 0;
    const rush = [];
    const drawRush = (p2, back) => {
      for (const m of rush) {
        if (m.back !== back) continue;
        const sp = Math.hypot(m.vx, m.vy), ux = m.vx / sp, uy = m.vy / sp, L = m.len;
        p2.line(m.x - ux * L, m.y - uy * L, m.x - ux * L * 0.4, m.y - uy * L * 0.4, m.c);
        p2.line(m.x - ux * L * 0.35, m.y - uy * L * 0.35, m.x, m.y, WHITE);
        p2.glow(m.x, m.y, 4, C[5], 0.25);
      }
    };
    return {
      update(dt) {
        t += dt;
        for (gather += t < REL ? dt * 420 : 0; gather >= 1; gather--) {
          const kind = R5.next(), sp = R5.range(140, 250) * (1 + t * 2);
          let x, y, tx, ty;
          if (kind < 0.42) {
            const an = R5.range(0, TAU), D15 = R5.range(22, 70);
            x = Math.cos(an) * D15, y = -1 - Math.abs(Math.sin(an)) * D15 * 0.1, tx = Math.cos(an) * 3, ty = -1;
          } else if (kind < 0.84) {
            const an = R5.range(0, TAU), D15 = R5.range(34, 64);
            x = Math.cos(an) * D15, y = Math.min(-3, -20 + Math.sin(an) * D15 * 0.85), tx = Math.cos(an) * 11, ty = -20 + Math.sin(an) * 14;
          } else {
            if (t < REL * 0.4) continue;
            x = R5.range(-9, 9), y = -1, tx = x * 0.7, ty = -R5.range(26, 44);
          }
          const dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1;
          rush.push({ x, y, vx: dx / l * sp, vy: dy / l * sp, life: Math.min(l / sp, REL + 0.06 - t), len: R5.range(5, 9), c: R5.chance(0.45) ? C[6] : C[5], back: kind > 0.84 && R5.chance(0.5) });
        }
        for (let i = rush.length - 1; i >= 0; i--) {
          const m = rush[i];
          if ((m.life -= dt) <= 0) rush.splice(i, 1);
          else m.x += m.vx * dt, m.y += m.vy * dt;
        }
        if (t < REL && R5.chance(0.12)) spawn(P.STAR, R5.range(-30, 30), -R5.range(0, 3), 0, -R5.range(10, 30), R5.range(0.3, 0.5), C[6], 0.6);
        if (!released && t >= REL) {
          released = true;
          lights.add(0, -24, 90, C[5], 0.6, 0.7);
          lights.add(0, -8, 40, WHITE, 0.6, 0.12);
          for (let i = 0; i < 22; i++) {
            const an = i / 22 * TAU + R5.range(-0.12, 0.12), sp = R5.range(260, 460);
            const y0 = -18 + Math.sin(an) * 8, vy = Math.sin(an) * sp * 0.8, life = Math.min(R5.range(0.1, 0.2), vy > 0 ? -y0 / vy : vy < 0 ? (y0 + 104) / -vy : 1, 78 / Math.abs(Math.cos(an) * sp));
            spawn(P.MOTE, Math.cos(an) * 6, y0, Math.cos(an) * sp, vy, life, R5.chance(0.4) ? C[7] : C[6], 1, 0, an > 0.3 && an < Math.PI - 0.3 ? PF.BACK : 0);
          }
          for (let i = 0; i < 26; i++) {
            const an = -Math.PI / 2 + R5.range(-1.3, 1.3), sp = R5.range(120, 290);
            spawn(P.SPARK, R5.range(-5, 5), -2, Math.cos(an) * sp, Math.sin(an) * sp, R5.range(0.35, 0.8));
          }
          for (let i = 0; i < 16; i++)
            spawn(P.STAR, R5.range(-10, 10), R5.range(-36, -4), R5.range(-30, 30), -R5.range(15, 60), R5.range(0.6, 1.3), R5.pick([C[7], C[6], C[5]]), R5.chance(0.35) ? R5.range(1.5, 2.6) : R5.range(0.4, 0.9), 0, R5.chance(0.4) ? PF.BACK : 0);
        }
        const W3 = widthAt(t);
        if (t >= nextHalo && t < RET - 0.1) halos.push(t), nextHalo += 0.16;
        if (t > REL && t < RET + 0.1 && R5.chance(0.5)) {
          const s = R5.sign();
          const y = R5.range(-4, -60), vy = -R5.range(140, 260);
          spawn(P.MOTE, s * R5.range(0.75, 1.6) * W3, y, 0, vy, Math.min(R5.range(0.16, 0.32), (y + 96) / -vy), R5.chance(0.5) ? C[7] : C[6], R5.range(0.6, 1), 0, R5.chance(0.5) ? PF.BACK : 0);
        }
        if (t > REL && t < 2.4 && R5.chance(0.14 * (1 - seg(t, 1.6, 2.4)))) {
          spawn(P.EMBER, R5.range(-20, 20), -R5.range(1, 30), R5.range(-15, 15), -R5.range(20, 55), R5.range(0.8, 1.6), C[5], R5.range(1, 2), 0, R5.chance(0.4) ? PF.BACK : 0);
        }
        if (A && t > REL + 0.1 && t < 2.2 && R5.chance(0.09)) {
          const m = A.mask;
          for (let n = 0; n < 12; n++) {
            const i = R5.int(0, m.w - 1), j = R5.int(0, m.h - 1);
            if (!m.data[j * m.w + i]) continue;
            spawn(P.STAR, A.x + i + 0.5, A.y + j + 0.5, R5.range(-8, 8), -R5.range(14, 34), R5.range(0.6, 1.1), R5.pick([C[7], C[6], C[5]]), R5.chance(0.2) ? 1.5 : 0.6, 0, R5.chance(0.5) ? PF.BACK : 0);
            break;
          }
        }
        if (t > 1 && t < 2.5 && R5.chance(0.13)) {
          const up = R5.chance(0.6), x = up ? R5.range(-58, 58) : R5.range(-20, 20), y = up ? TY + 7 + R5.range(-16, 16) : R5.range(-44, -6);
          spawn(P.STAR, x, y, R5.range(-6, 6), -R5.range(4, 14), R5.range(0.4, 0.8), R5.pick([C[7], C[6], C[6], C[5]]), R5.chance(0.3) ? R5.range(1.5, 2.4) : 0.6, 0, R5.chance(0.3) ? PF.BACK : 0);
        }
        for (const L of lets) {
          if (t < L.born) continue;
          L.on = true;
          if (!L.rest) {
            L.v += 1700 * dt;
            L.off += L.v * dt;
            if (L.off >= 0 && L.v > 0) {
              L.off = 0;
              if (L.v > 110) {
                L.sq = 1;
                if (!L.landed) {
                  L.landed = true;
                  L.flash = 1;
                  lights.add(L.cx, BASE - 7, 18, C[5], 0.55, 0.25);
                  for (const s of [-1, 1]) spawn(P.STAR, L.cx + s * L.w, BASE - R5.range(0, 3), s * R5.range(15, 40), -R5.range(5, 25), R5.range(0.25, 0.45), C[6], R5.range(0.5, 1.2));
                }
                L.v = -L.v * 0.3;
              } else L.v = 0, L.rest = true;
            }
          }
          L.sq = Math.max(0, L.sq - dt / 0.1);
          L.flash = Math.max(0, L.flash - dt / 0.12);
          if (!L.burst && t >= L.pop + 0.06) {
            L.burst = true;
            for (let i = 0; i < 3; i++) {
              const an = R5.range(0, TAU), sp = R5.range(20, 55);
              spawn(P.STAR, L.cx + R5.range(-3, 3), BASE - 7 + R5.range(-4, 4), Math.cos(an) * sp, Math.sin(an) * sp - 15, R5.range(0.3, 0.6), R5.pick([C[7], C[6]]), i ? 0.6 : R5.range(1.2, 2));
            }
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p2) {
        rays(p2, C, t, ease.outExpo(seg(t, LANDED2, LANDED2 + 0.2)) * (1 - ease.inQuad(seg(t, EXIT - 0.15, EXIT + 0.1))), 0, TY + 7);
        if (t < REL) {
          const k = seg(t, 0.02, REL);
          band(p2, 0, 0, 4 + 52 * (1 - ease.inQuad(k)), 0.2, 1.5, k * 1.1, C, (g) => Math.sin(g) < 0);
        }
        for (const [d, r1, th] of [[0, 72, 4], [0.08, 46, 2.5]]) {
          const k = (t - REL - d) / 0.55;
          if (k > 0 && k < 1) band(p2, 0, 0, 5 + r1 * ease.outCubic(k), 0.2, Math.max(1, th * (1 - k)), 1.15 - k, C, (g) => Math.sin(g) < 0, k < 0.15);
        }
        for (const h0 of halos) {
          const k = (t - h0) / 0.6;
          if (k > 0 && k < 1) band(p2, 0, -2 - 72 * ease.outQuad(k), (widthAt(t) * 1.45 + 4) * (1 - 0.4 * k), 0.3, 1.5, (1 - k) * 1.4, C, (g) => Math.sin(g) < 0, k < 0.12);
        }
        column(p2, C, t);
        plate(p2, C, t, t < REL ? 0.55 * seg(t, 0.05, REL) : 1 - smooth(RET - 0.1, GONE2 + 0.2, t));
        ps.draw(p2, "back");
        drawRush(p2, true);
      },
      draw(p2) {
        if (t < REL) {
          const k = seg(t, 0.02, REL);
          band(p2, 0, 0, 4 + 52 * (1 - ease.inQuad(k)), 0.2, 1.5, k * 1.1, C, (g2) => Math.sin(g2) >= 0);
        }
        for (const [d, r1, th] of [[0, 72, 4], [0.08, 46, 2.5]]) {
          const k = (t - REL - d) / 0.55;
          if (k > 0 && k < 1) band(p2, 0, 0, 5 + r1 * ease.outCubic(k), 0.2, Math.max(1, th * (1 - k)), 1.15 - k, C, (g2) => Math.sin(g2) >= 0, k < 0.15);
        }
        for (const h0 of halos) {
          const k = (t - h0) / 0.6;
          if (k > 0 && k < 1) band(p2, 0, -2 - 72 * ease.outQuad(k), (widthAt(t) * 1.45 + 4) * (1 - 0.4 * k), 0.3, 1.5, (1 - k) * 1.4, C, (g2) => Math.sin(g2) >= 0, k < 0.12);
        }
        const lit = smooth(REL - 0.02, REL + 0.04, t) * (1 - smooth(RET, 2.5, t));
        tintActor(p2, A, t < REL ? 0 : t < REL + 0.06 ? 1 : Math.exp(-(t - REL - 0.06) / 0.07), [C[4], C[5], C[6]]);
        lightActor(p2, A, C[5], 0.1 * seg(t, 0.05, REL) * (1 - lit) + 0.06 * lit, 0.6 * lit, t);
        haloActor(p2, A, C[5], 0.85 * lit * (1 - smooth(RET, GONE2 + 0.3, t)) + 0.3 * lit, t);
        if (t < REL) {
          const k = seg(t, 0.05, REL), beat = 1 + 0.4 * Math.exp(-((t - REL * 0.6) ** 2) / 1e-3);
          sparkle(p2, 0, -2, (1 + 4 * k * k) * beat, C[6], C[5], 0.3 + 0.4 * k);
        } else if (t < REL + 0.22) {
          const a = (t - REL) / 0.22;
          flare(p2, 0, -4, 28 * Math.pow(1 - a, 1.5), 1 - a, C);
          p2.glow(0, -16, 48, WHITE, 0.3 * (1 - a));
        }
        ps.draw(p2, "front");
        drawRush(p2, false);
        const items = [], done = (t - LANDED2) / 0.12;
        for (const L of lets) {
          if (!L.on) continue;
          let sx = 2, sy = 2, flash = L.flash;
          if (!L.landed && L.v > 150) sx = 1.8, sy = 2.3;
          if (L.sq > 0) sx = 2 * (1 + 0.22 * L.sq), sy = 2 * (1 - 0.22 * L.sq);
          const pu = (t - L.pop) / 0.07, hop = seg(t, L.pop - 0.1, L.pop);
          if (pu >= 1) continue;
          if (hop > 0 && pu <= 0) sx = 2 * (1 - 0.1 * hop), sy = 2 * (1 + 0.15 * hop);
          if (pu > 0) sx = sy = 2 * (1 + 0.3 * pu), flash = 1;
          flash = Math.max(flash, done > 0 && done < 1 ? 1 - done : 0);
          const h = 7 * sy, w = L.w * sx;
          items.push({ g: L.g, x: L.cx - w / 2, y: BASE + L.off - h - 3 * ease.outQuad(hop), sx, sy, a: clamp((t - L.born) / 0.05), flash });
        }
        const sh = seg(t, SHINE, SHINE + 0.34), shine = sh > 0 && sh < 1 ? X02 - 14 + (right - X02 + 30) * ease.inOutSine(sh) : null;
        drawWord(p2, items, { fill: [C[3], C[4], C[5], C[6]], edge: WHITE, under: C[2], outline: C[0], shadow: SHADOW, shine, shineY: TY, glint: C[6] });
        if (shine !== null && shine > X02 && shine < right) p2.glowLine(shine, TY, shine + 8.4, BASE, 9, C[6], 0.3);
        const hold = smooth(0.9, 1.2, t) * (1 - smooth(EXIT, EXIT + 0.4, t));
        if (hold > 0) p2.glow(0, TY + 7, 50, C[5], 0.22 * hold + (done > 0 && done < 1 ? 0.3 * (1 - done) : 0));
        for (const L of lets) {
          const u = (t - L.pop - 0.07) / 0.16;
          if (u > 0 && u < 1) sparkle(p2, L.cx, BASE - 7, 6 * (1 - u) * (1 - u), C[6], C[5], 0.5);
        }
        const g = (t - SHINE - 0.3) / 0.26;
        if (g > 0 && g < 1) sparkle(p2, right - 2, TY + 1, 7 * Math.sin(g * Math.PI), C[6], C[5], 0.6);
        for (const s of sats) {
          const u = (t - s.t0) / s.dur;
          if (u > 0 && u < 1) sparkle(p2, s.x, s.y, s.L * Math.pow(Math.sin(u * Math.PI), 0.7), C[6], C[5], 0.5);
        }
        lights.draw(p2);
      }
    };
  }

  // js/combat.js
  var SKILLS = [
    { id: "basic", key: "J", alt: "Space", name: "Li\xEAn Ho\xE0n Quy\u1EC1n", mp: 0, cd: 0.32, desc: "3 nh\u1ECBp \u0111\xE1nh \xE1p s\xE1t, h\u1ED3i +5 MP \u0111\xF2n th\u1EE9 3." },
    { id: "fireball", key: "Z", alt: "1", name: "C\u1EA7u L\u1EEDa Ph\u01B0\u1EE3ng Ho\xE0ng", mp: 14, cd: 1.3, desc: "Ph\xF3ng c\u1EA7u l\u1EEDa PixelFX n\u1ED5 lan khi ch\u1EA1m m\u1EE5c ti\xEAu." },
    { id: "icelance", key: "X", alt: "2", name: "B\u0103ng Ti\u1EC5n H\xE0n B\u0103ng", mp: 18, cd: 2, desc: "B\u1EAFn 3 m\u0169i b\u0103ng xuy\xEAn m\u1EE5c ti\xEAu & l\xE0m ch\u1EADm 40% trong 3s." },
    { id: "lightning", key: "K", alt: "3", name: "Thi\xEAn L\xF4i Gi\xE1ng Th\u1EBF", mp: 28, cd: 3.5, desc: "S\xE9t gi\u1EADt lan t\u1ED1i \u0111a 4 qu\xE1i v\u1EADt xung quanh." },
    { id: "clones", key: "V", name: "Ph\xE2n Th\xE2n B\xF9a Gi\u1EA5y", mp: 40, cd: 12, desc: "Tri\u1EC7u h\u1ED3i 2 Ph\xE2n Th\xE2n bay \u0111\xE1nh qu\xE1i trong 15s." },
    { id: "dash", key: "F", name: "L\u01B0\u1EDBt \u1EA2nh \u0110\u1ED9n Th\u1ED5", mp: 10, cd: 1.8, desc: "L\u01B0\u1EDBt t\u1EE9c th\u1EDDi tr\xEAn kh\xF4ng/m\u1EB7t \u0111\u1EA5t & mi\u1EC5n nhi\u1EC5m 0.5s." },
    { id: "meteor", key: "B", name: "M\u01B0a Thi\xEAn Th\u1EA1ch Ng\u0169 H\xE0nh", mp: 55, cd: 9, desc: "G\u1ECDi 6 thi\xEAn th\u1EA1ch r\u01A1i c\xE0n qu\xE9t to\xE0n m\xE0n h\xECnh." },
    { id: "blackhole", key: "N", name: "H\u1ED1 \u0110en H\u01B0 Kh\xF4ng", mp: 60, cd: 11, desc: "H\xFAt to\xE0n b\u1ED9 qu\xE1i (c\u1EA3 qu\xE1i bay) v\u1EC1 t\xE2m trong 4s r\u1ED3i ph\xE1t n\u1ED5!" },
    { id: "awaken", key: "C", name: "Th\u1EE9c T\u1EC9nh \u0110\u1EA1i Ph\xE1p S\u01B0", mp: 0, cd: 28, desc: "H\u1ED3i \u0111\u1EA7y MP, +65% S\xE1t Th\u01B0\u01A1ng Ph\xE9p & +30% T\u1ED1c \u0110\u1ED9 20s." }
  ];
  var CombatManager = class {
    constructor() {
      this.fxList = [];
      this.projectiles = [];
      this.blackHoles = [];
      this.meteorStrikes = [];
      this.clones = [];
      this.cooldowns = {};
      this.combo = 0;
      this.pendingMelee = [];
      this.pendingCasts = [];
      this.seedCounter = 1;
    }
    nextSeed() {
      this.seedCounter = this.seedCounter % 997 + 1;
      return this.seedCounter;
    }
    spawnFx(mod, x, y, opts = {}) {
      const inst = createFx(mod, { x, y, seed: this.nextSeed(), ...opts });
      this.fxList.push({ inst, x, y, firstStep: this.releaseAge });
      return inst;
    }
    triggerLevelUp(x, y) {
      this.spawnFx(level_up_exports, x, y, { text: "LEVEL UP!" });
    }
    triggerHealFx(x, y) {
      this.spawnFx(heal_aoe_exports, x, y, {});
    }
    useHerbPotion(player2, state2) {
      if (state2.inventory.potionsHp <= 0 && state2.inventory.potionsMp <= 0) {
        addLog(state2, "H\u1EBFt b\xECnh h\u1ED3i ph\u1EE5c / \u0110\u1EADu Th\u1EA7n! C\xF3 th\u1EC3 mua \u1EDF b\u1EA3ng \u0110\u1EC7 T\u1EED.");
        return false;
      }
      if (state2.inventory.potionsHp > 0) state2.inventory.potionsHp -= 1;
      if (state2.inventory.potionsMp > 0) state2.inventory.potionsMp -= 1;
      state2.hp = state2.derived.maxHp;
      state2.mp = state2.derived.maxMp;
      this.triggerHealFx(player2.x, player2.y);
      addLog(state2, " D\xF9ng Linh Th\u1EA3o H\u1ED3i Sinh! Ph\u1EE5c h\u1ED3i 100% HP & MP.");
      return true;
    }
    castSkill(skillId, player2, state2, world2) {
      const sk = SKILLS.find((s) => s.id === skillId);
      if (!sk) return false;
      if ((this.cooldowns[skillId] || 0) > 0) return false;
      if (state2.mp < sk.mp) return false;
      const d = state2.derived;
      player2.skillId = skillId;
      player2.actionTime = 0;
      player2.actionToken = (player2.actionToken || 0) + 1;
      player2.actionDuration = ANIMATION_TIMING.punch.duration / d.castSpeedMul;
      state2.mp -= sk.mp;
      this.cooldowns[skillId] = sk.cd / d.castSpeedMul;
      const dir = player2.flip ? -1 : 1;
      if (skillId === "basic") {
        this.combo = (this.combo + 1) % 3;
        player2.animState = "attack";
        player2.animTimer = player2.actionDuration;
        if (this.combo === 2) {
          state2.mp = Math.min(d.maxMp, state2.mp + 5 + Math.floor(d.spi * 0.1));
        }
        const near = world2.enemies.find((e) => Math.hypot(e.x - player2.x, e.y - player2.y) < 75);
        if (near) {
          player2.flip = near.x < player2.x;
          const stepX = Math.sign(near.x - player2.x) * Math.min(18, Math.abs(near.x - player2.x) * 0.45);
          player2.x = Math.max(20, Math.min(WORLD_W - 20, player2.x + stepX));
          player2.y += (near.y - player2.y) * 0.35;
        }
        const atkDir = player2.flip ? -1 : 1;
        this.pendingMelee.push({
          remaining: ANIMATION_TIMING.punch.impact / d.castSpeedMul,
          damage: d.physAtk * (this.combo === 2 ? 1.38 : 1),
          dir: atkDir,
          actionToken: player2.actionToken,
          provinceId: world2.province.id
        });
        return true;
      }
      const clip = SKILL_CLIPS[skillId];
      if (clip) {
        player2.animState = "cast";
        player2.actionDuration = clip.duration / d.castSpeedMul;
        player2.animTimer = player2.actionDuration;
        this.pendingCasts.push({ remaining: clip.release / d.castSpeedMul, skillId, actionToken: player2.actionToken, provinceId: world2.province.id, derived: { ...d } });
        return true;
      }
      return this.releaseSkill(skillId, player2, state2, world2, d);
    }
    releaseSkill(skillId, player2, state2, world2, d = state2.derived) {
      const dir = player2.flip ? -1 : 1;
      const origin = skillReleaseOrigin(skillId, player2, state2.activeMount && state2.activeMount !== "none" ? -24 : 0);
      if (skillId === "fireball") {
        const fxInst = createFx(fireball_exports, { x: origin.x, y: origin.y, flip: player2.flip, seed: this.nextSeed() });
        this.projectiles.push({
          type: "fireball",
          spawnAge: this.releaseAge,
          x: origin.x,
          y: origin.y,
          vx: dir * 215,
          vy: 0,
          dmg: d.spellAtk * 1.65,
          aoe: 38,
          hitSet: /* @__PURE__ */ new Set(),
          life: 1.5,
          fxInst
        });
        return true;
      }
      if (skillId === "icelance") {
        for (const vyOff of [-28, 0, 28]) {
          const fxInst = createFx(ice_lance_exports, { x: origin.x, y: origin.y, flip: player2.flip, seed: this.nextSeed() });
          this.projectiles.push({
            type: "icelance",
            spawnAge: this.releaseAge,
            x: origin.x,
            y: origin.y,
            vx: dir * 245,
            vy: vyOff,
            dmg: d.spellAtk * 1.15,
            pierce: true,
            slow: 3,
            hitSet: /* @__PURE__ */ new Set(),
            life: 1.3,
            fxInst
          });
        }
        return true;
      }
      if (skillId === "lightning") {
        this.spawnFx(chain_lightning_exports, player2.x + dir * 14, player2.y, { flip: player2.flip });
        const targets = world2.enemies.filter((e) => Math.hypot(e.x - player2.x, e.y - player2.y) < 220).sort((a, b) => Math.hypot(a.x - player2.x, a.y - player2.y) - Math.hypot(b.x - player2.x, b.y - player2.y)).slice(0, 4);
        targets.forEach((e, idx) => {
          this.damageEnemy(e, d.spellAtk * (1.85 - idx * 0.15), state2, world2, player2);
        });
        return true;
      }
      if (skillId === "clones") {
        for (const offX of [-26, 26]) {
          const cx = Math.max(24, Math.min(WORLD_W - 24, player2.x + offX));
          this.spawnFx(poof_exports, cx, player2.y, {});
          this.clones.push({ x: cx, y: player2.y, flip: player2.flip, timer: 15, attackCd: 0.4, spawnAge: this.releaseAge, animT: 0 });
        }
        addLog(state2, " Tri\u1EC7u h\u1ED3i 2 Ph\xE2n Th\xE2n B\xF9a Gi\u1EA5y bay \u0111\xE1nh qu\xE1i trong 15s!");
        return true;
      }
      if (skillId === "dash") {
        this.spawnFx(blink_out_exports, player2.x, player2.y, { flip: player2.flip });
        player2.animState = "dash";
        player2.animTimer = 0.25;
        player2.invulnTimer = 0.5;
        player2.ghosts.push({ x: player2.x, y: player2.y, flip: player2.flip, alpha: 0.7 });
        player2.x = Math.max(20, Math.min(WORLD_W - 20, player2.x + dir * 92));
        player2.ghosts.push({ x: player2.x - dir * 38, y: player2.y, flip: player2.flip, alpha: 0.5 });
        this.spawnFx(blink_in_exports, player2.x, player2.y, { flip: player2.flip });
        return true;
      }
      if (skillId === "meteor") {
        this.spawnFx(magic_circle_cast_exports, player2.x, Math.min(GROUND_Y, player2.y), {});
        for (let i = 0; i < 6; i++) {
          const tx = Math.max(80, Math.min(WORLD_W - 80, player2.x + dir * (35 + i * 52) + (Math.random() * 34 - 17)));
          this.spawnFx(meteor_exports, tx, GROUND_Y, {});
          this.meteorStrikes.push({ x: tx, y: GROUND_Y, delay: 0.62, dmg: d.spellAtk * 2.15, triggered: false, spawnAge: this.releaseAge });
        }
        return true;
      }
      if (skillId === "blackhole") {
        const bx = Math.max(60, Math.min(WORLD_W - 60, player2.x + dir * 105));
        const by = player2.y;
        const bhFx = createFx(black_hole_exports, { x: bx, y: by, seed: this.nextSeed() });
        this.blackHoles.push({ x: bx, y: by, timer: 4, spawnAge: this.releaseAge, tickCd: 0.4, dmg: d.spellAtk * 0.75, fxInst: bhFx });
        return true;
      }
      if (skillId === "awaken") {
        state2.awakenedTimer = 20;
        recalcVitality(state2, false);
        state2.mp = state2.derived.maxMp;
        this.spawnFx(magic_circle_cast_exports, player2.x, player2.y, {});
        this.spawnFx(blessing_exports, player2.x, player2.y, {});
        addLog(state2, " Th\u1EE9c T\u1EC9nh \u0110\u1EA1i Ph\xE1p S\u01B0! H\u1ED3i \u0111\u1EA7y MP, +65% Ph\xE9p & +30% T\u1ED1c \u0111\u1ED9 (20s)!");
        return true;
      }
      return false;
    }
    damageEnemy(e, rawDmg, state2, world2, player2) {
      if (!e || e.hp <= 0) return;
      const d = state2.derived;
      const isCrit = Math.random() < d.critRate;
      const dmg = Math.max(1, Math.floor(rawDmg * (isCrit ? 1.85 : 1) * (0.93 + Math.random() * 0.14)));
      e.hp -= dmg;
      e.hitFlash = 0.16;
      if (isCrit) {
        this.spawnFx(crit_number_exports, e.x, e.y - 24, { text: `${dmg}!`, label: "CRIT" });
      } else {
        this.spawnFx(damage_number_exports, e.x, e.y - 20, { text: `-${dmg}` });
      }
      if (e.hp <= 0) {
        this.handleEnemyKilled(e, state2, world2, player2);
      }
    }
    handleEnemyKilled(e, state2, world2, player2) {
      world2.enemies = world2.enemies.filter((x) => x !== e);
      state2.kills += 1;
      if (e.isBoss) state2.bossKills += 1;
      const pet = getActivePet(state2);
      const goldMul = 1 + (pet?.goldBonus || 0);
      const goldGain = Math.floor(e.gold * goldMul);
      world2.spawnDrop(e.x, e.y, "gold", goldGain, `${goldGain}V`);
      if (Math.random() < (e.isBoss ? 1 : 0.4)) {
        world2.spawnDrop(e.x + 8, e.y, "stone", e.isBoss ? 3 : 1, e.isBoss ? "3 \u0110\xE1 CH" : "\u0110\xE1 CH");
      }
      if (e.isBoss && e.jewel !== null && !state2.inventory.jewels[e.jewel]) {
        world2.spawnDrop(e.x - 8, e.y, "jewel", e.jewel, `Ng\u1ECDc ${e.jewel + 1}`);
      }
      if (e.isBoss && Math.random() < 0.75) {
        world2.spawnDrop(e.x + 12, e.y - 8, "diamond", 3, "3 KC");
      }
      const leveled = grantExp(state2, e.exp);
      if (leveled > 0) {
        this.triggerLevelUp(player2.x, player2.y);
      }
      this.spawnFx(small_explosion_exports, e.x, e.y - 10, {});
    }
    update(dt, player2, state2, world2) {
      this.pendingCasts = this.pendingCasts.filter((cast) => {
        if (cast.provinceId !== world2.province.id || cast.actionToken !== player2.actionToken || state2.hp <= 0) return false;
        cast.remaining -= dt;
        if (cast.remaining > 1e-8) return true;
        this.releaseAge = Math.max(0, -cast.remaining);
        this.releaseSkill(cast.skillId, player2, state2, world2, cast.derived);
        this.releaseAge = void 0;
        return false;
      });
      this.pendingMelee = this.pendingMelee.filter((hit) => {
        if (hit.provinceId !== world2.province.id || hit.actionToken !== player2.actionToken || state2.hp <= 0) return false;
        hit.remaining -= dt;
        if (hit.remaining > 1e-8) return true;
        this.spawnFx(hit_spark_exports, player2.x + hit.dir * 20, player2.y - 16, { flip: hit.dir < 0, height: 14 });
        for (const enemy of [...world2.enemies]) {
          if (Math.abs(enemy.x - (player2.x + hit.dir * 18)) < 42 && Math.abs(enemy.y - player2.y) < 36)
            this.damageEnemy(enemy, hit.damage, state2, world2, player2);
        }
        return false;
      });
      for (const k of Object.keys(this.cooldowns)) {
        if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
      }
      for (const item of this.fxList) {
        item.inst.update(item.firstStep ?? dt);
        delete item.firstStep;
      }
      this.fxList = this.fxList.filter((item) => !item.inst.done());
      for (const p2 of this.projectiles) {
        const step = p2.spawnAge ?? dt;
        delete p2.spawnAge;
        p2.life -= step;
        p2.x += p2.vx * step;
        p2.y += p2.vy * step;
        p2.fxInst.options.x = p2.x;
        p2.fxInst.options.y = p2.y;
        p2.fxInst.update(step);
        for (const e of [...world2.enemies]) {
          if (p2.hitSet.has(e.uid)) continue;
          if (Math.abs(e.x - p2.x) < 26 && Math.abs(e.y - 16 - p2.y) < 26) {
            p2.hitSet.add(e.uid);
            if (p2.slow) e.slowTimer = p2.slow;
            this.damageEnemy(e, p2.dmg, state2, world2, player2);
            if (p2.type === "fireball") {
              this.spawnFx(small_explosion_exports, p2.x, p2.y + 12, {});
              for (const other of [...world2.enemies]) {
                if (other !== e && Math.hypot(other.x - p2.x, other.y - 14 - p2.y) < p2.aoe) {
                  this.damageEnemy(other, p2.dmg * 0.65, state2, world2, player2);
                }
              }
              p2.life = 0;
              break;
            }
            if (p2.type === "icelance") {
              this.spawnFx(freeze_exports, e.x, e.y, {});
            }
          }
        }
      }
      this.projectiles = this.projectiles.filter((p2) => p2.life > 0 && p2.x > -40 && p2.x < WORLD_W + 40);
      for (const m of this.meteorStrikes) {
        m.delay -= m.spawnAge ?? dt;
        delete m.spawnAge;
        if (!m.triggered && m.delay <= 0) {
          m.triggered = true;
          for (const e of [...world2.enemies]) {
            if (Math.abs(e.x - m.x) < 56) {
              this.damageEnemy(e, m.dmg, state2, world2, player2);
            }
          }
        }
      }
      this.meteorStrikes = this.meteorStrikes.filter((m) => !m.triggered);
      for (const bh of this.blackHoles) {
        const step = bh.spawnAge ?? dt;
        delete bh.spawnAge;
        bh.timer -= step;
        bh.tickCd -= step;
        bh.fxInst.update(step);
        for (const e of world2.enemies) {
          const dx = bh.x - e.x, dy = bh.y - e.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 165 && dist > 6) {
            e.x += dx / dist * 85 * step;
            e.y += dy / dist * 70 * step;
          }
        }
        if (bh.tickCd <= 0) {
          bh.tickCd = 0.65;
          for (const e of [...world2.enemies]) {
            if (Math.hypot(e.x - bh.x, e.y - bh.y) < 62) {
              this.damageEnemy(e, bh.dmg, state2, world2, player2);
            }
          }
        }
        if (bh.timer <= 0) {
          this.spawnFx(small_explosion_exports, bh.x, bh.y, {});
          for (const e of [...world2.enemies]) {
            if (Math.hypot(e.x - bh.x, e.y - bh.y) < 76) {
              this.damageEnemy(e, bh.dmg * 2.4, state2, world2, player2);
            }
          }
        }
      }
      this.blackHoles = this.blackHoles.filter((bh) => bh.timer > 0);
      for (const c of this.clones) {
        const step = c.spawnAge ?? dt;
        delete c.spawnAge;
        c.timer -= step;
        c.animT += step;
        c.attackCd -= step;
        let nearest = null, bestD = 220;
        for (const e of world2.enemies) {
          const dist = Math.hypot(e.x - c.x, e.y - c.y);
          if (dist < bestD) {
            bestD = dist;
            nearest = e;
          }
        }
        if (nearest) {
          c.flip = nearest.x < c.x;
          if (bestD > 28) {
            const dx = nearest.x - c.x, dy = nearest.y - c.y;
            c.x += dx / bestD * 76 * step;
            c.y += dy / bestD * 65 * step;
          } else if (c.attackCd <= 0) {
            c.attackCd = 0.62;
            this.spawnFx(hit_spark_exports, nearest.x, nearest.y - 12, { flip: c.flip, height: 12 });
            this.damageEnemy(nearest, state2.derived.spellAtk * 0.72, state2, world2, player2);
          }
        }
        if (c.timer <= 0) this.spawnFx(poof_exports, c.x, c.y, {});
      }
      this.clones = this.clones.filter((c) => c.timer > 0);
    }
    collectDrop(drop, state2, world2) {
      world2.drops = world2.drops.filter((d) => d !== drop);
      if (drop.type === "gold") {
        state2.gold += drop.value;
      } else if (drop.type === "stone") {
        state2.inventory.stones += drop.value;
      } else if (drop.type === "diamond") {
        state2.diamonds += drop.value;
      } else if (drop.type === "jewel") {
        state2.inventory.jewels[drop.value] = true;
        addLog(state2, ` Nh\u1EB7t \u0111\u01B0\u1EE3c ${DRAGON_JEWELS[drop.value]}!`);
      }
    }
  };

  // pixelfx/fx/critters/slime.js
  var slime_exports = {};
  __export(slime_exports, {
    draw: () => draw5,
    drawBack: () => drawBack3,
    materialHalfWidth: () => halfW2,
    materialPose: () => pose,
    meta: () => meta18
  });

  // pixelfx/fx/critters/_lib.js
  var shift = (t, D15, seed = 1) => wrap(t + (seed - 1) * 0.618 * D15, D15);
  function curve(x, list) {
    if (x <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
      const [x0, v0] = list[i - 1], [x1, v1] = list[i];
      if (x <= x1) {
        const u = (x - x0) / (x1 - x0 || 1);
        return v0 + (v1 - v0) * u * u * (3 - 2 * u);
      }
    }
    return list[list.length - 1][1];
  }
  var lnoise = (t, D15, F, off2 = 0, seed = 0) => tileNoise(t / D15 * F + off2, 0.5, F, 0, seed);
  var spring = (age, hz, damp) => age < 0 ? 0 : Math.exp(-age * damp) * Math.cos(age * hz * TAU);
  function toss(x, y, vx, vy, age, g, floor2 = 0) {
    const tl = g > 0 ? (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (floor2 - y)))) / g : Infinity;
    if (age < tl) return { x: x + vx * age, y: y + vy * age + 0.5 * g * age * age, vx, vy: vy + g * age, landed: false, at: tl, lx: x + vx * tl };
    return { x: x + vx * tl, y: floor2, vx: 0, vy: 0, landed: true, at: tl, lx: x + vx * tl };
  }
  var Grid = class {
    constructor(x0, y0, w, h) {
      this.x0 = Math.floor(x0);
      this.y0 = Math.floor(y0);
      this.w = w;
      this.h = h;
      this.c = new Uint32Array(w * h);
      this.a = new Float32Array(w * h);
      this.tag = new Uint8Array(w * h);
      this.o = { a: 1, t: 0 };
    }
    idx(x, y) {
      const ix = Math.floor(x) - this.x0, iy = Math.floor(y) - this.y0;
      return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? -1 : iy * this.w + ix;
    }
    /** Paint a cell: color c, alpha a (below 1 is drawn translucent), tag (any 0..255 label for later passes). */
    set(x, y, c, a = 1, tag2 = 0) {
      const i = this.idx(x, y);
      if (i >= 0 && c) this.c[i] = c, this.a[i] = a, this.tag[i] = tag2;
    }
    get(x, y) {
      const i = this.idx(x, y);
      return i < 0 ? 0 : this.c[i];
    }
    tagAt(x, y) {
      const i = this.idx(x, y);
      return i < 0 ? 0 : this.tag[i];
    }
    erase(x, y) {
      const i = this.idx(x, y);
      if (i >= 0) this.c[i] = 0;
    }
    /**
     * fn(x, y, out) at each cell center in the box returns a color (or 0 / undefined to leave it); it may set
     * out.a (alpha) and out.t (tag).
     */
    shade(x0, y0, x1, y1, fn) {
      const o = this.o;
      for (let y = Math.floor(y0); y <= Math.floor(y1); y++)
        for (let x = Math.floor(x0); x <= Math.floor(x1); x++) {
          o.a = 1;
          o.t = 0;
          const c = fn(x + 0.5, y + 0.5, o);
          if (c) this.set(x, y, c, o.a, o.t);
        }
    }
    /** Filled ellipse; c may be fn(nx, ny) of the normalized offset (-1..1), returning a color. */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) return 0;
        o.a = a;
        return typeof c === "function" ? c(nx, ny) : c;
      });
    }
    /** 1 px line; c may be fn(u). */
    line(x0, y0, x1, y1, c, a = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i / n) : c, a);
    }
    /** A line of discs, r may be fn(u): tails, tentacles, legs. c may be fn(u, v) with v 0 center .. 1 edge. */
    tube(pts, r, c, a = 1) {
      for (let k = 1; k < pts.length; k++) {
        const [ax, ay] = pts[k - 1], [bx, by] = pts[k], L = Math.max(1, Math.hypot(bx - ax, by - ay));
        for (let s = 0; s <= L; s += 0.5) {
          const u = (k - 1 + s / L) / (pts.length - 1), rr = typeof r === "function" ? r(u) : r;
          const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L;
          if (rr < 0.75) {
            this.set(x, y, typeof c === "function" ? c(u, 0) : c, a);
            continue;
          }
          this.shade(x - rr, y - rr, x + rr, y + rr, (px, py, o) => {
            const d = Math.hypot(px - x, py - y) / rr;
            o.a = a;
            return d > 1 ? 0 : typeof c === "function" ? c(u, d) : c;
          });
        }
      }
    }
    /** Filled polygon (even-odd); c may be fn(x, y). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside2 = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
        }
        o.a = a;
        return inside2 ? typeof c === "function" ? c(x, y) : c : 0;
      });
    }
    /**
     * A sprite from strings, its pixel (ax, ay) placed at (X, Y). opts: { sx, sy (scale), rot, flip }.
     * Scaled or turned sprites are resampled nearest-neighbour, so they stay hard pixels.
     */
    sprite(rows, pal, X, Y2, { ax = 0, ay = 0, sx = 1, sy = 1, rot = 0, flip = false } = {}) {
      const H = rows.length, W3 = rows[0].length, cache = {};
      const col = (ch) => ch in cache ? cache[ch] : cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
      if (sx === 1 && sy === 1 && rot === 0) {
        for (let r = 0; r < H; r++)
          for (let q = 0; q < W3; q++) {
            const ch = rows[r][flip ? W3 - 1 - q : q];
            if (ch === "." || ch === " ") continue;
            const c = col(ch);
            if (c) this.set(Math.round(X - (flip ? W3 - 1 - ax : ax)) + q, Math.round(Y2 - ay) + r, c);
          }
        return;
      }
      const cs = Math.cos(rot), sn = Math.sin(rot);
      const R5 = Math.hypot(Math.max(ax, W3 - ax) * Math.abs(sx), Math.max(ay, H - ay) * Math.abs(sy)) + 1;
      this.shade(X - R5, Y2 - R5, X + R5, Y2 + R5, (x, y) => {
        const dx = x - X, dy = y - Y2, u = (dx * cs + dy * sn) / sx, v = (-dx * sn + dy * cs) / sy;
        let q = Math.floor(ax + u), r = Math.floor(ay + v);
        if (q < 0 || r < 0 || q >= W3 || r >= H) return 0;
        if (flip) q = W3 - 1 - q;
        const ch = rows[r][q];
        return ch === "." || ch === " " ? 0 : col(ch);
      });
    }
    /**
     * How deep each filled cell sits: 1 on the edge (next to an empty cell, 4-neighbour), 2 one in, ... up to max.
     * Returns a Uint8Array over the grid (0 where empty); depth(x, y) reads it.
     */
    depths(max = 4) {
      const { w, h, c } = this, d = new Uint8Array(w * h), q = [];
      for (let i = 0; i < w * h; i++) {
        if (!c[i]) continue;
        const x = i % w, y = i / w | 0;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !c[i - 1] || !c[i + 1] || !c[i - w] || !c[i + w]) d[i] = 1, q.push(i);
      }
      for (let k = 0; k < q.length; k++) {
        const i = q[k], v = d[i];
        if (v >= max) continue;
        for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && c[j] && !d[j]) d[j] = v + 1, q.push(j);
      }
      for (let i = 0; i < w * h; i++) if (c[i] && !d[i]) d[i] = max;
      this.d = d;
      return d;
    }
    depth(x, y) {
      const i = this.idx(x, y);
      return i < 0 || !this.d ? 0 : this.d[i];
    }
    /**
     * Wrap everything drawn so far in a 1 px outline (4-neighbour). c is a color, or fn(x, y, nx, ny) with
     * (nx, ny) the outward direction there (summed from the filled neighbours), so the outline can be picked
     * per side: darker under the light, broken where a highlight touches it. Return 0 to leave a gap.
     */
    outline(c, a = 1) {
      const src = this.c.slice(), w = this.w, h = this.h, fn = typeof c === "function";
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (src[i]) continue;
          const l = x > 0 && src[i - 1], r = x < w - 1 && src[i + 1], u = y > 0 && src[i - w], d = y < h - 1 && src[i + w];
          if (!(l || r || u || d)) continue;
          const col = fn ? c(this.x0 + x, this.y0 + y, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0)) : c;
          if (col) this.c[i] = col, this.a[i] = a, this.tag[i] = 255;
        }
    }
    /** Rework every filled cell: fn(x, y, color, alpha, tag) returns its new color (0 erases it). */
    recolor(fn) {
      for (let i = 0; i < this.w * this.h; i++) {
        if (!this.c[i]) continue;
        this.c[i] = fn(this.x0 + i % this.w, this.y0 + (i / this.w | 0), this.c[i], this.a[i], this.tag[i]) || 0;
      }
    }
    /** Put the grid on the painter, moved by (dx, dy): opaque cells dithered by fade, translucent ones blended. */
    draw(p2, fade = 1, dx = 0, dy = 0) {
      const X = this.x0 + Math.round(dx), Y2 = this.y0 + Math.round(dy);
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const i = y * this.w + x, c = this.c[i];
          if (!c) continue;
          const a = this.a[i];
          if (a >= 0.999) p2.dot(X + x, Y2 + y, c, fade);
          else p2.blend(X + x, Y2 + y, c, a * fade);
        }
    }
    clear() {
      this.c.fill(0);
      this.tag.fill(0);
      this.d = null;
      return this;
    }
  };
  var Swarm = class {
    constructor(opts = {}) {
      this.ps = new Particles({ rng: new Rng(1), ...opts });
    }
    begin(t) {
      this.ps.list.length = 0;
      this.ps.t = t;
      return this;
    }
    add(k, x, y, vx, vy, age, life, col = WHITE, size = 1, flag = 0, seed = 0) {
      if (age < 0 || age >= life) return;
      this.ps.list.push({ k, x, y, vx, vy, life: life - age, max: life, col: col ? hex(col) : 0, size, seed, delay: 0, flag });
    }
    draw(p2, layer) {
      this.ps.draw(p2, layer);
    }
  };
  var LAYERS2 = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
  function tongue(p2, x, y, h, w, sx, t, D15, n, heat, only = -1) {
    if (h < 1) return;
    const F1 = Math.max(1, Math.round(9 * D15)), F2 = Math.max(1, Math.round(4 * D15));
    for (let li = 0; li < LAYERS2.length; li++) {
      if (only >= 0 && li !== only) continue;
      const [lw, lh, ri] = LAYERS2[li];
      const H = h * lh, col = heat[ri];
      for (let r = 0; r <= H; r++) {
        const u = r / Math.max(1, H);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + lnoise(t, D15, F1, r * 0.45, n) * 0.5;
        const cx = x + sx * u * u * lh + lnoise(t, D15, F2, r * 0.2, n + 7) * u * 1.1;
        if (half < 0.3) continue;
        for (let px = Math.round(cx - half); px <= Math.round(cx + half); px++) p2.px(px, Math.round(y - r), col);
      }
    }
  }
  function firePuff2(p2, x, y, k, size, seed, heat) {
    const age = 1 - k, n = heat.length, hot = Math.min(0.999, Math.pow(age, 0.62) + seed % 1 * 0.1);
    const idx = Math.min(n - 2, Math.floor(hot * (n - 1)));
    const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = heat[idx];
    if (idx >= n - 2) return p2.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
    p2.circle(x, y, r, heat[Math.min(n - 1, idx + 2)]);
    p2.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
    if (r > 1.6) p2.circle(x, y - r * 0.9, r * 0.42, c);
    if (idx <= 3 && r > 1.8) p2.circle(x - r * 0.28, y - r * 0.34, r * 0.36, heat[Math.max(0, idx - 1)]);
    if (idx < 6) p2.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
  }
  function bubble(p2, cx, cy, r, cols, a = 1, wob = 0) {
    const [HI, LIT, RIM, SHADE] = cols;
    if (r < 0.9) return p2.dot(cx, cy, r < 0.7 ? RIM : LIT, a);
    if (r < 1.5) {
      const px = Math.floor(cx), py = Math.floor(cy);
      p2.dot(px, py, HI, a);
      p2.dot(px + 1, py, LIT, a);
      p2.dot(px, py + 1, RIM, a);
      p2.dot(px + 1, py + 1, SHADE, a);
      p2.glow(cx + 0.5, cy + 0.5, 3, LIT, 0.12 * a);
      return;
    }
    const rx = r * (1 + wob), ry = r * (1 - wob);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy) * r;
        if (d > r + 0.5) continue;
        const l = (-dx - dy) / Math.SQRT2 / Math.max(0.01, d / r);
        if (d > r - 0.6) p2.dot(x, y, l > 0.45 ? LIT : l < -0.55 ? SHADE : RIM, a);
      }
    const hx = Math.round(cx - rx * 0.45), hy = Math.round(cy - ry * 0.45);
    p2.dot(hx, hy, HI, a);
    if (r >= 2.5) p2.dot(hx + 1, hy, LIT, a), p2.dot(hx, hy + 1, LIT, a);
    if (r >= 2) p2.dot(Math.round(cx + rx * 0.5), Math.round(cy + ry * 0.5), LIT, a);
    p2.glow(cx, cy, r * 2.4 + 2, RIM, 0.14 * a);
  }
  function shadow(p2, cx, cy, rx, ry, c, a) {
    if (rx <= 0 || ry <= 0 || a <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d < 1) p2.blend(x, y, c, a * (1 - d) ** 0.7);
      }
  }
  function bounce(x, y, vx, vy, age, g, floor2 = 0, e = 0.45) {
    let hops = 0;
    for (; hops < 6; hops++) {
      const f = toss(x, y, vx, vy, age, g, floor2);
      if (!f.landed) return { x: f.x, y: f.y, vx: f.vx, vy: f.vy, hops, rest: false };
      const vl = vy + g * f.at;
      age -= f.at;
      x = f.lx;
      y = floor2 - 0.01;
      vx *= 0.7;
      vy = -vl * e;
      if (Math.abs(vy) < 25) break;
    }
    return { x, y: floor2 - 0.25, vx: 0, vy: 0, hops, rest: true };
  }

  // pixelfx/fx/critters/slime.js
  var meta18 = {
    name: "Slime",
    desc: "A glossy slime hops in place: it squashes to wind up, stretches into the jump, rounds out in the air, splats down flinging droplets that creep back, then wobbles and blinks.",
    tags: ["critter", "slime", "monster", "hop", "goo", "loop"],
    size: [112, 88],
    origin: [56, 72],
    duration: 1.8,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#061412", "#0b2f2b", "#12594a", "#1f8f4f", "#47c752", "#a6f06a", "#f0ffd2"], hop: 24, seed: 1 }
  };
  var GRID2 = new Grid(-30, -64, 60, 66);
  var D3 = meta18.duration;
  var T_SQ = 0.5;
  var T_UP = 0.84;
  var T_LIFT = 0.9;
  var T_LAND = 1.44;
  var SNAP2 = 0.965;
  var W0 = 30;
  var H0 = 22;
  var VC = 0.4;
  var G = 640;
  var NDROP = 12;
  function pose(t, hop) {
    const age = wrap(t - T_LAND, D3);
    let s, by = 0, lean = 0, round = 0.1, q = -1;
    if (t >= T_LIFT && t < T_LAND) {
      q = (t - T_LIFT) / (T_LAND - T_LIFT);
      by = -hop * 4 * q * (1 - q);
      s = curve(q, [[0, 0.36], [0.4, 0.02], [0.55, -0.05], [0.85, 0.08], [1, 0.16]]);
      round = 0.1 + 0.8 * smooth(0, 0.16, q) * (1 - smooth(0.86, 1, q));
    } else if (t >= T_UP && t < T_LIFT) s = lerp(-0.3, 0.36, ease.outCubic(seg(t, T_UP, T_LIFT)));
    else if (t >= T_SQ && t < T_UP) {
      const u = seg(t, T_SQ, T_UP);
      s = -0.3 * ease.inOutSine(u) + 0.018 * Math.sin(t * TAU * 16) * smooth(0.55, 1, u);
    } else {
      s = age < 0.06 ? -0.46 : -0.46 * spring(age - 0.06, 2.1, 4.6);
      lean = 0.07 * Math.exp(-age * 4) * Math.sin(age * TAU * 1.9);
      if (t < T_SQ) s += 0.02 * Math.sin(t / T_SQ * TAU);
    }
    return { s, by, lean, round, q, age, W: W0 / Math.sqrt(1 + s), H: H0 * (1 + s) };
  }
  function halfW2(v, P2) {
    if (v < 0 || v > 1) return -1;
    const { W: W3, H, round } = P2;
    if (v >= VC) {
      const q2 = (v - VC) / (1 - VC);
      return W3 / 2 * Math.sqrt(1 - q2 * q2);
    }
    const q = (VC - v) / VC, hb = v * H, rc = 3;
    let hw = W3 / 2 * Math.sqrt(Math.max(0, 1 - round * q * q));
    if (hb < rc) hw -= rc - Math.sqrt(rc * rc - (rc - hb) ** 2);
    return hw;
  }
  var inside = (P2, x, y) => {
    const v = (P2.by - 1 - y) / P2.H, hw = halfW2(v, P2);
    return hw >= 0 && Math.abs(x - P2.lean * v * P2.H) <= hw;
  };
  function body(g, C, P2) {
    const yb = P2.by - 1, half = P2.W / 2 + 3;
    const cx = P2.lean * 0.45 * P2.H, cy = yb - P2.H * 0.5, lx = cx - P2.W * 0.24, ly = cy - P2.H * 0.36;
    const lit = (x, y, k) => inside(P2, lx + (x - lx) / k, ly + (y - ly) / k);
    g.clear();
    g.shade(-half, yb - P2.H - 1, half, yb, (x, y, o) => {
      if (!inside(P2, x, y)) return 0;
      o.t = 1;
      o.a = 0.92;
      let i = lit(x, y, 0.42) ? 5 : lit(x, y, 0.7) ? 4 : 3;
      const v = (yb - y) / P2.H;
      if (v < 0.3 && inside(P2, x, y + 1.4)) i = !inside(P2, x, y + 2.4) ? 5 : v < 0.2 ? 4 : i;
      if (!inside(P2, x + 2, y + 2.4)) i = 2, o.a = 1;
      const ang = Math.atan2(y - cy, (x - cx) * (P2.H / P2.W));
      if (!inside(P2, x - 1.6, y - 1.6) && inside(P2, x - 0.7, y - 0.7) && ang > -2.75 && ang < -1.55) i = ang > -2.45 && ang < -1.8 ? 6 : 5, o.a = 1;
      if (i === 2 && inside(P2, x + 1, y + 1.2) && !inside(P2, x + 2, y + 2.4) && ang > 0.3 && ang < 1.5) i = 4;
      return C[i];
    });
    const hx = Math.round(cx - P2.W * 0.27), hy = Math.round(cy - P2.H * 0.14);
    if (inside(P2, hx - 1, hy) && inside(P2, hx + 1, hy + 1)) g.set(hx, hy, C[6]), g.set(hx, hy + 1, C[5]);
  }
  function face(g, C, P2, t) {
    const yb = P2.by - 1, ev = 0.47, ey = Math.round(yb - P2.H * ev), ex = Math.max(3, Math.round(P2.W * 0.16)), xc = Math.round(P2.lean * ev * P2.H);
    const air = P2.q >= 0, shut = P2.age < 0.16 && !air, blink = t > 0.22 && t < 0.29;
    const wind = t >= T_SQ && t < T_LIFT ? seg(t, T_SQ, T_UP) : 0, look2 = air ? P2.q < 0.45 ? -1 : P2.q > 0.7 ? 1 : 0 : 0;
    const eh = clamp(Math.round(4 * (1 + P2.s * 0.8) - wind * 2 + (air && P2.q < 0.6 ? 1 : 0)), 1, 5);
    for (const side of [-1, 1]) {
      const x = xc + side * ex - (side > 0 ? 1 : 0);
      if (shut) {
        const a = side < 0 ? 0 : 1, b = 1 - a;
        g.set(x + a, ey - 1, C[0]);
        g.set(x + b, ey, C[0]);
        g.set(x + a, ey + 1, C[0]);
        continue;
      }
      if (blink) {
        g.set(x, ey + 1, C[0]);
        g.set(x + 1, ey + 1, C[0]);
        continue;
      }
      const top = ey + 2 - eh + look2;
      for (let k = 0; k < eh; k++) g.set(x, top + k, C[0]), g.set(x + 1, top + k, C[0]);
      g.set(x + (look2 > 0 ? 1 : 0), top + (look2 > 0 ? 1 : 0), C[6]);
      if (eh >= 4) g.set(x + 1, top + eh - 1, C[2]);
    }
    const my = Math.round(yb - P2.H * 0.31);
    if (air && P2.q < 0.75) g.set(xc, my, C[0]), g.set(xc - 1, my, C[0]), g.set(xc, my + 1, C[1]), g.set(xc - 1, my + 1, C[1]);
    else if (!shut) g.set(xc, my, C[1]), g.set(xc - 1, my, C[1]);
  }
  var POP3 = 0.4;
  function bubbleIn(g, C, P2, t) {
    if (t > POP3) return;
    const v = lerp(0.18, 0.86, ease.inQuad(t / POP3)), hw = halfW2(v, P2), x = P2.lean * v * P2.H - hw * lerp(0.35, 0.05, t / POP3), y = P2.by - 1 - v * P2.H;
    g.set(x, y, C[6]);
    g.set(x + 1, y, C[5]);
    g.set(x, y + 1, C[5]);
    g.set(x + 1, y + 1, C[4]);
  }
  function droplet(i, o, age) {
    const r = rng(o.seed, i, 7), a = -Math.PI / 2 + r.range(-1.2, 1.2), sp = r.range(60, 118), size = r.chance(0.35) ? 1 : r.chance(0.7) ? 2 : 3;
    const fa = a + Math.PI / 2, x0 = Math.sin(fa) * 21, y0 = -1 - Math.cos(fa) * 12.5;
    const f = toss(x0, y0, Math.cos(a) * sp * 0.75, Math.sin(a) * sp, age, G, -1);
    f.size = size;
    if (f.landed) {
      const home = Math.sign(f.lx || 1) * (W0 / 2 - 2), dur = Math.min(0.55, 0.22 + Math.abs(f.lx - home) / 60), u = seg(age - f.at - 0.14, 0, dur);
      f.x = lerp(f.lx, home, ease.inOutSine(u));
      f.k = 1 - u;
      f.gone = u >= 1;
      f.splat = clamp(1 - (age - f.at) / 0.14);
    }
    return f;
  }
  function puddleR(t, P2) {
    if (P2.q >= 0) return (W0 / Math.sqrt(1.36) / 2 + 3) * (1 - 0.22 * P2.q);
    return P2.W / 2 + 3 + 9 * Math.exp(-P2.age * 5) * (1 - Math.exp(-P2.age * 40)) * (t >= T_LAND || t < T_SQ ? 1 : 0);
  }
  function draw5(p2, time, o) {
    const t = shift(time, D3, o.seed), C = fit(o.palette, 7), P2 = pose(t, o.hop), yb = P2.by - 1, age = P2.age;
    const g = GRID2;
    body(g, C, P2);
    face(g, C, P2, t);
    bubbleIn(g, C, P2, t);
    g.outline((x, y, nx, ny) => ny < 0 && nx <= 0 && y < yb - P2.H * 0.5 ? C[1] : C[0]);
    g.draw(p2);
    if (t >= POP3 && t < POP3 + 0.16) {
      const k = (t - POP3) / 0.16, x = P2.lean * P2.H - halfW2(0.86, P2) * 0.05, y = yb - P2.H - 0.5;
      for (let a = 0; a < TAU; a += 0.6) p2.dot(x + Math.cos(a) * (1 + k * 3), y + Math.sin(a) * (1 + k * 3) * 0.7, C[6], 1.2 - k);
      for (const s of [-1, 1]) p2.dot(x + s * (1 + k * 4), y - 1 - k * 6 + k * k * 4, C[5], 1.3 - k);
      p2.glow(x, y, 6, C[5], 0.4 * (1 - k));
    }
    for (let i = 0; i < NDROP; i++) {
      const f = droplet(i, o, age);
      if (f.landed || inside(P2, f.x, f.y)) continue;
      const sv = Math.hypot(f.vx, f.vy) || 1, ux = f.vx / sv, uy = f.vy / sv, L = Math.min(2.5, sv / 50);
      p2.line(f.x - ux * L, f.y - uy * L, f.x, f.y, C[3]);
      if (f.size >= 2) p2.px(f.x - 1, f.y, C[4]), p2.px(f.x - 1, f.y + 1, C[3]), p2.px(f.x, f.y + 1, C[2]);
      if (f.size >= 3) p2.px(f.x + 1, f.y, C[3]), p2.px(f.x - 1, f.y - 1, C[4]), p2.px(f.x, f.y - 1, C[5]);
      p2.px(f.x, f.y, f.size >= 2 ? C[6] : C[5]);
      p2.glow(f.x, f.y, 5 + f.size, C[4], 0.32);
    }
    cycle(t, D3, 7, o.seed * 13 + 1, (r) => r.range(1.2, 1.8), (ag, L, r, i) => {
      const k = ag / L, x = r.range(-24, 24) + Math.sin(ag * 2.1 + i * 1.7) * 3, y = -2 - r.range(9, 17) * ag - 5 * ag * ag;
      const a = Math.min(1, k * 4) * Math.min(1, (1 - k) * 2.5), tw = 0.6 + 0.4 * Math.sin(ag * 7 + i * 2.3), big = r.chance(0.35);
      p2.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
      if (big) p2.dot(x + 1, y, C[5], a), p2.dot(x, y + 1, C[4], a), p2.dot(x + 1, y + 1, C[4], a * 0.6);
      p2.glow(x, y, big ? 9 : 6, C[5], (big ? 0.45 : 0.32) * a * tw);
    });
    for (const [t0, dx] of DRIPS) {
      const a2 = wrap(t - t0, D3);
      if (a2 > 0.6) continue;
      const P0 = pose(t0, o.hop), f = toss(dx, P0.by - 0.5, 0, 12, a2, G, -1);
      if (!f.landed) p2.px(dx, f.y, C[5]), p2.px(dx, f.y - 1, C[4]), p2.glow(dx, f.y, 4, C[4], 0.3);
      else if (a2 - f.at < 0.14) {
        const k = (a2 - f.at) / 0.14;
        for (const s2 of [-1, 1]) p2.dot(dx + s2 * (1 + k * 3), -2 - k * 3 + k * k * 3, C[5], 1.2 - k);
      }
    }
    if (P2.q > 0.4 && P2.q < 0.64) {
      const k = Math.sin(Math.PI * seg(P2.q, 0.4, 0.64));
      sparkle(p2, P2.lean * 0.8 * P2.H - P2.W * 0.21, yb - P2.H * 0.8, 1 + 2.5 * k, C[6], C[5], 0.5 * k);
    }
    const cx = P2.lean * P2.H * 0.4, cy = yb - P2.H * 0.45, near = clamp(1 + P2.by / (o.hop * 1.1));
    const R5 = puddleR(t, P2), br = 0.9 + 0.1 * Math.sin(t / D3 * TAU * 2);
    p2.glow(cx * 0.5, -14, 64, C[3], 0.3 * br);
    p2.glow(cx, cy, 30 + P2.W * 0.3, C[4], 0.2);
    p2.glow(cx, cy + 3, 14, C[5], 0.16);
    p2.glow(0, -2, R5 * 1.3 + 6, C[4], 0.12 + 0.08 * near);
    if (t >= T_LAND || t < T_SQ) p2.glow(0, -3, 40, C[5], 0.42 * Math.exp(-age * 9));
  }
  var DRIPS = [[1.02, -4], [1.18, 3]];
  function drawBack3(p2, time, o) {
    const t = shift(time, D3, o.seed), C = fit(o.palette, 7), P2 = pose(t, o.hop), age = P2.age;
    const R5 = puddleR(t, P2), hp = Math.min(2.4, 0.9 + R5 * 0.06);
    for (let x = Math.floor(-R5); x <= Math.ceil(R5); x++) {
      const d = Math.abs(x + 0.5) / R5;
      if (d > 1) continue;
      const top = -1 - Math.round(Math.sqrt(1 - d * d) * hp);
      for (let y = top; y <= 0; y++) {
        let c = y === top ? C[5] : y === 0 ? C[2] : C[4];
        if (d > 0.88) c = y === top ? C[4] : C[3];
        if (y === top && d < 0.88) {
          const n = lnoise(t, D3, 7, x * 0.18, 3) + lnoise(t, D3, 4, x * 0.07, 4) * 0.6;
          if (n > 0.55) c = C[6];
        } else if (y === top + 1 && d < 0.8 && lnoise(t, D3, 3, x * 0.12, 5) > 0.3) c = C[5];
        p2.px(x, y, c);
      }
      if (d > 0.96) p2.px(x, top - 1, C[1]);
    }
    cycle(t, D3, 4, o.seed * 17 + 3, (r) => r.range(0.45, 0.75), (ag, L, r) => {
      const x = r.range(-0.85, 0.85) * R5, k = ag / L, rb = r.range(1.4, 2.6) * (0.3 + 0.7 * ease.outCubic(Math.min(1, k * 1.25)));
      if (Math.abs(x) < P2.W / 2 + 1 && P2.q < 0) return;
      const sy = -1 - Math.round(Math.sqrt(Math.max(0, 1 - (x / R5) ** 2)) * hp);
      if (k < 0.85) {
        for (let y = Math.floor(sy - rb); y <= sy; y++)
          for (let xx = Math.floor(x - rb - 1); xx <= Math.ceil(x + rb + 1); xx++) {
            const dx = xx + 0.5 - x, dy = y + 0.5 - sy, dd = Math.hypot(dx, dy);
            if (dd > rb + 0.5) continue;
            if (dd > rb - 0.7) p2.px(xx, y, dx < 0 && dy < -rb * 0.3 ? C[6] : C[4]);
            else p2.blend(xx, y, C[5], 0.3);
          }
        p2.glow(x, sy - rb * 0.5, rb * 2 + 3, C[5], 0.2);
      } else {
        const q = (k - 0.85) / 0.15;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0.6, -0.7], [-0.6, -0.7], [0, -1]]) p2.dot(x + dx * (2 + 3 * q), sy + dy * (2 + 3 * q), C[6], 1.2 - q);
      }
    });
    for (let i = 0; i < NDROP; i++) {
      const f = droplet(i, o, age);
      if (!f.landed || f.gone) continue;
      const x = Math.round(f.x), w = f.size + (f.splat > 0 ? 1 : 0);
      for (let j = 0; j < w; j++) p2.px(x - (w >> 1) + j, -1, j === 0 ? C[5] : C[4]);
      if (f.size >= 2 && f.splat <= 0) p2.px(x, -2, C[5]), p2.px(x - 1, -2, C[4]);
      p2.px(x, 0, C[3]);
      const dir = Math.sign(f.lx - f.x);
      for (let j = 1; j < Math.min(8, Math.abs(f.lx - f.x)); j++) p2.dot(x + dir * j, 0, C[2], 0.7 - j * 0.08);
      p2.glow(x, -1, 5, C[4], 0.25 * f.k + 0.1);
    }
    if (t >= T_LIFT && t < SNAP2) {
      const bot = P2.by - 1, u = (t - T_LIFT) / (SNAP2 - T_LIFT);
      for (let y = Math.floor(bot); y < 0; y++) {
        const m = Math.sin((y - bot) / -bot * Math.PI);
        p2.px(-1, y, C[4]);
        if (m * u < 0.45) p2.px(0, y, C[3]);
      }
    } else if (t >= SNAP2 && t < SNAP2 + 0.3) {
      const a2 = t - SNAP2, ys = pose(SNAP2, o.hop).by - 1, f = toss(-1, ys * 0.45, 0, 0, a2, G * 1.3, -2);
      if (!f.landed) p2.px(-1, f.y, C[5]), p2.px(-1, f.y - 1, C[3]);
      const nub = 3 * (1 - a2 / 0.12);
      for (let j = 0; j < nub; j++) p2.px(-1, P2.by + j, j === 0 ? C[3] : C[4]);
    }
  }

  // pixelfx/fx/critters/frog.js
  var frog_exports = {};
  __export(frog_exports, {
    draw: () => draw6,
    drawBack: () => drawBack4,
    meta: () => meta19
  });
  var meta19 = {
    name: "Frog",
    desc: "A frog puffs its throat, blinks, crouches and leaps to snap a buzzing fly out of the air, then lands with a squash and a puff of dust, gulps and settles.",
    tags: ["critter", "frog", "animal", "hop", "ground", "loop"],
    size: [112, 88],
    origin: [56, 80],
    duration: 2.6,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#0a160c", "#173a18", "#256024", "#3a8a2e", "#62b440", "#a8e070", "#e8ffc0"],
      belly: ["#5e5a24", "#bdb45a", "#efe9a8"],
      seed: 1
    }
  };
  var D4 = meta19.duration;
  var GRID3 = new Grid(-22, -40, 44, 44);
  var SWARM = new Swarm();
  var T_CROUCH = 0.95;
  var T_UP2 = 1.2;
  var T_LAND2 = 1.62;
  var T_SNAP = 1.4;
  var T_BACK = 1.95;
  var G2 = 1e3;
  var HOP = G2 * (T_LAND2 - T_UP2) ** 2 / 8;
  var EYE = ["#3a2a08", "#c89420", "#ffd860"].map(hex);
  var TONGUE = hex("#e8607a");
  var FLY = hex("#141018");
  var WINGS = hex("#c8d0e0");
  var DUST2 = hex("#8a7f92");
  function pose2(t) {
    let by = 0, rot = 0, sq = 0, leg = 0, throat = 0, shut = 0;
    const age = wrap(t - T_LAND2, D4);
    for (const [a, b] of [[0.05, 0.45], [0.5, 0.85], [1.75, 1.95]]) if (t > a && t < b) throat = Math.sin(Math.PI * ((t - a) / (b - a))) ** 0.7 * (a > 1 ? 0.6 : 1);
    if (t > 0.88 && t < 0.95) shut = 1;
    if (t >= T_CROUCH && t < T_UP2) {
      const u = ease.inOutSine(seg(t, T_CROUCH, T_UP2));
      sq = -0.18 * u;
      rot = -0.12 * u;
    } else if (t >= T_UP2 && t < T_LAND2) {
      const q = (t - T_UP2) / (T_LAND2 - T_UP2);
      by = -HOP * 4 * q * (1 - q);
      rot = lerp(0.42, -0.25, q);
      sq = lerp(0.18, 0.02, Math.min(1, q * 2));
      leg = q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;
    } else {
      sq = -0.24 * spring(age, 2.4, 6.5);
      rot = -0.08 * Math.exp(-age * 6);
    }
    return { by, rot, sq, leg, throat, shut, air: t >= T_UP2 && t < T_LAND2 };
  }
  function fly2(t) {
    if (t > T_SNAP && t < T_BACK) return null;
    const a = t / D4 * TAU * 3, home = [16 + 6 * Math.sin(a), -40 + 3 * Math.sin(2 * a)];
    const inn = wrap(t - T_BACK, D4);
    if (inn < 0.45) {
      const u = ease.outCubic(inn / 0.45);
      return [lerp(-52, home[0], u), lerp(-46, home[1], u) + Math.sin(inn * 30) * 1.5];
    }
    return home;
  }
  function frog(g, C, Bl, Pz, t) {
    g.clear();
    const cs = Math.cos(Pz.rot), sn = Math.sin(Pz.rot), sx = 1 + Pz.sq * -0.6, sy = 1 + Pz.sq;
    const local = (x, y) => {
      const dx = x, dy = y + 7;
      return [(dx * cs + dy * sn) / sx, (-dx * sn + dy * cs) / sy - 7];
    };
    const inBody = (x, y) => ((x + 1) / 10.5) ** 2 + ((y + 7) / 6) ** 2 <= 1 || ((x - 6) / 6.2) ** 2 + ((y + 8.6) / 4.8) ** 2 <= 1;
    const inEye = (x, y) => (x - 5.5) ** 2 + (y + 13.2) ** 2 <= 3.2 ** 2;
    const lit = (x, y, k) => inBody(-4 + (x + 4) / k, -13 + (y + 13) / k);
    g.shade(-15, -22, 15, 1, (x, y) => {
      const [u, v] = local(x, y);
      if (!inBody(u, v) && !inEye(u, v)) return 0;
      if (inEye(u, v)) {
        const d = Math.hypot(u - 5.5, v - 13.2 * -1);
        if (Pz.shut) return v < -13.2 ? C[4] : C[3];
        if (Math.abs(v + 13) < 0.7 && Math.abs(u - 6) < 1.8) return C[0];
        if (u < 4.7 && v < -14) return EYE[2];
        return d < 2.4 ? EYE[1] : EYE[0];
      }
      if (v > -5 && u > -6) return v > -3 ? Bl[1] : Bl[2];
      for (const [px, py, r] of [[-5, -10, 1.6], [0, -11.5, 1.3], [-8, -7, 1.2], [3, -12.5, 0.9]]) if (Math.hypot(u - px, v - py) < r) return C[2];
      if (!inBody(u + 2, v + 2.4)) return C[2];
      return lit(u, v, 0.5) ? C[5] : lit(u, v, 0.8) ? C[4] : C[3];
    });
    const legs = [];
    if (Pz.leg < 0.5) {
      g.ellipse(-7.5, -4.5 + (1 - sy) * 3, 5, 3.6, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.35 ? C[4] : ny > 0.4 ? C[2] : C[3]);
      legs.push([[-4, -1.5], [-9, -1], [-3, -0.5], [4, -0.5]]);
    } else {
      const ex = -8 - 10 * Pz.leg, ey = 4 + 6 * Pz.leg;
      legs.push([[-6, -5], [-10, 0], [ex, ey], [ex - 5, ey + 2]]);
    }
    for (const L of legs) {
      g.tube(L, (u) => lerp(2, 0.7, u), (u, v) => v > 0.55 ? C[2] : u > 0.66 ? C[3] : C[4]);
      const [fx, fy] = L[L.length - 1], [px, py] = L[L.length - 2], dx = fx - px, dy = fy - py, l = Math.hypot(dx, dy) || 1;
      for (const k of [-1, 0, 1]) g.line(fx, fy, fx + dx / l * 2 - dy / l * k * 1.6, fy + dy / l * 2 + dx / l * k * 1.6, C[3]);
    }
    if (!Pz.shut) {
      const [gx, gy] = [4.6, -14.4], X = gx * cs - (gy + 7) * sn * 1, Y2 = gx * sn + (gy + 7) * cs - 7;
      g.set(X, Y2, C[6]);
    }
    for (let u = 3; u <= 11; u++) {
      const v = -7.8 + (u - 3) * 0.05, X = u * sx * cs - (v + 7) * sy * sn, Y2 = u * sx * sn + (v + 7) * sy * cs - 7;
      g.set(X, Y2, C[1]);
    }
    const fl = Pz.air ? [[7, -4], [9, -1]] : [[7, -4], [8, -0.5]];
    g.line(fl[0][0], fl[0][1], fl[1][0], fl[1][1], C[3]);
    g.set(fl[1][0] + 1, fl[1][1], C[3]);
    g.set(fl[1][0] - 1, fl[1][1], C[3]);
    if (Pz.throat > 0.05) {
      const r = 0.8 + 2.8 * Pz.throat, cx = 7, cy = -5.2 + r * 0.25;
      g.ellipse(cx, cy, r * 1.1, r, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.55 ? Bl[2] : ny > 0.5 ? Bl[1] : mix(Bl[2], C[5], 0.4), 0.9);
      g.set(cx - r * 0.4, cy - r * 0.45, C[6]);
    }
    g.outline(C[0]);
  }
  function draw6(p2, time, o) {
    const t = shift(time, D4, o.seed), C = fit(o.palette, 7), Bl = fit(o.belly, 3), Pz = pose2(t);
    const g = GRID3;
    frog(g, C, Bl, Pz, t);
    g.draw(p2, 1, 0, Math.round(Pz.by));
    const ts = (t - T_SNAP + 0.06) / 0.14;
    if (ts > 0 && ts < 1) {
      const f2 = fly2(T_SNAP - 1e-3), e = Math.sin(Math.PI * ts), mx = 11, my = Pz.by - 8;
      const x1 = lerp(mx, f2[0], e), y1 = lerp(my, f2[1], e);
      p2.line(mx, my, x1, y1, TONGUE);
      p2.line(mx, my + 1, x1, y1 + 1, mix(TONGUE, C[0], 0.4));
      p2.circle(x1, y1, 1.4, TONGUE);
    }
    const f = fly2(t);
    if (f) {
      const flap = Math.sin(t * 90) > 0;
      p2.px(f[0], f[1], FLY);
      p2.px(f[0] + 1, f[1], FLY);
      p2.dot(f[0], f[1] - (flap ? 1 : 0), WINGS, 0.8);
      p2.dot(f[0] + 1, f[1] - (flap ? 0 : 1), WINGS, 0.8);
      p2.glow(f[0], f[1], 3, WINGS, 0.15);
    }
    const sw = SWARM.begin(t);
    for (const [t0, n, pow] of [[T_UP2, 7, 0.6], [T_LAND2, 18, 1]]) {
      const age = wrap(t - t0, D4);
      for (let i = 0; i < n; i++) {
        const r = rng(o.seed, i, t0 * 100), L = r.range(0.6, 1.1) * pow;
        if (age > L) continue;
        const s = r.sign(), v = r.range(24, 70) * pow, x = s * (7 + v / 3.5 * (1 - Math.exp(-age * 3.5))), y = -1.5 - r.range(1, 5) * age;
        sw.add(P.SMOKE, x, y, 0, 0, age, L, DUST2, r.range(2.2, 4.2) * (0.65 + 0.35 * pow), 2);
      }
      if (pow === 1)
        for (let i = 0; i < 8; i++) {
          const r = rng(o.seed, i, 909), b = toss(r.range(-8, 8), -1, r.range(-40, 40), -r.range(30, 70), age, 700, -0.5);
          if (age < 0.7) p2.dot(b.x, b.y, i % 2 ? hex("#6a6074") : hex("#9a90a4"), b.landed ? 1.4 - age * 2 : 1);
        }
    }
    sw.draw(p2);
  }
  function drawBack4(p2, time, o) {
    const t = shift(time, D4, o.seed), C = fit(o.palette, 7), Pz = pose2(t), hgt = clamp(-Pz.by / HOP);
    shadow(p2, 0, -0.2, 13 * (1 - 0.35 * hgt), 1.6, C[0], 0.6 - 0.3 * hgt);
  }

  // pixelfx/fx/critters/bat.js
  var bat_exports = {};
  __export(bat_exports, {
    draw: () => draw7,
    meta: () => meta20
  });
  var meta20 = {
    name: "Bat",
    desc: "A bat flaps in four snappy wing frames along a figure-eight, its body lifting on each downbeat, moonlight on its wing bones, red eyes glowing and glinting.",
    tags: ["critter", "bat", "night", "flying", "spooky", "loop"],
    size: [112, 80],
    origin: [56, 40],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: { palette: ["#0c0912", "#1f1629", "#382645", "#5b3f66", "#866089", "#b88fb0", "#e8cfe0"], eyes: ["#8a1020", "#ff3b30", "#ffb04a", "#fff0c0"], seed: 1 }
  };
  var D5 = meta20.duration;
  var FLAPS = 6;
  var GRID4 = new Grid(-24, -22, 48, 40);
  var FRAMES = [
    { arm: -58, al: 8, f: [-112, -76, -38], fl: [9, 11, 9], lift: 1 },
    { arm: -18, al: 9, f: [-40, -12, 16], fl: [10, 11, 9], lift: 0 },
    { arm: 28, al: 8, f: [50, 72, 94], fl: [9, 10, 8], lift: -2 },
    { arm: -42, al: 6, f: [-66, -38, -10], fl: [7, 8, 6], lift: -1 }
  ];
  var rad = (d) => d * Math.PI / 180;
  function at(t) {
    const a = t / D5 * TAU;
    return { x: 22 * Math.sin(a), y: 7 * Math.sin(2 * a), vx: Math.cos(a) };
  }
  var frameAt = (t) => Math.floor(wrap(t / D5 * FLAPS, 1) * 4) % 4;
  function wingPts(F, s) {
    const sh = [s * 2.5, -2], ar = rad(F.arm), wr = [sh[0] + s * Math.cos(ar) * F.al, sh[1] + Math.sin(ar) * F.al];
    const tips = F.f.map((d, i) => [wr[0] + s * Math.cos(rad(d)) * F.fl[i], wr[1] + Math.sin(rad(d)) * F.fl[i]]);
    const pull = (a, b, k) => [lerp((a[0] + b[0]) / 2, wr[0], k), lerp((a[1] + b[1]) / 2, wr[1], k)];
    const hip = [s * 2, 3.5];
    return { sh, wr, tips, hip, poly: [sh, wr, tips[0], pull(tips[0], tips[1], 0.22), tips[1], pull(tips[1], tips[2], 0.22), tips[2], pull(tips[2], hip, 0.38), hip] };
  }
  function bat(g, C, E2, F, t) {
    g.clear();
    for (const s of [-1, 1]) {
      const w = wingPts(F, s), lead = (x, y) => {
        const [ax, ay] = w.wr, [bx, by] = w.tips[0], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
        return Math.abs(((x - ax) * dy - (y - ay) * dx) / L);
      };
      g.poly(w.poly, (x, y) => {
        const near = Math.hypot(x - w.sh[0], y - w.sh[1]);
        if (lead(x, y) < 1.2 && F.arm < 20) return C[3];
        return near < 4.5 ? C[1] : C[2];
      });
      g.line(w.sh[0], w.sh[1], w.wr[0], w.wr[1], C[4]);
      for (const tip of w.tips) g.line(w.wr[0], w.wr[1], tip[0], tip[1], (u) => u < 0.6 ? C[4] : C[3]);
      g.set(w.wr[0], w.wr[1] - 1, C[5]);
    }
    g.ellipse(0, 0.5, 3.8, 4.8, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.45 ? C[4] : nx * 0.6 + ny * 0.8 > 0.55 ? C[2] : ny > 0.1 && Math.abs(nx) < 0.5 ? C[4] : C[3]);
    for (const s of [-1, 1]) {
      g.poly([[s * 0.6, -3.5], [s * 3.6, -9.5], [s * 3.8, -3]], s < 0 ? C[4] : C[3]);
      g.line(s * 2.6, -4, s * 3.2, -7.5, C[5]);
    }
    g.set(-2, -1, E2[1]);
    g.set(1, -1, E2[1]);
    g.set(-1, 0, C[1]);
    g.set(0, 0, C[1]);
    g.set(-1, 1, C[6]);
    g.set(0, 1, C[6]);
    g.set(-2, 5, C[3]);
    g.set(1, 5, C[3]);
    g.outline(C[0]);
  }
  function draw7(p2, time, o) {
    const t = shift(time, D5, o.seed), C = fit(o.palette, 7), E2 = fit(o.eyes, 4), S = at(t), fi = frameAt(t), F = FRAMES[fi];
    const X = Math.round(S.x), Y2 = Math.round(S.y + F.lift);
    for (let k = 2; k <= 16; k++) {
      const A = at(t - (k - 1) * 0.022), B2 = at(t - k * 0.022), u = 1 - k / 17;
      for (const ex of [-1.5, 1.5]) p2.glowLine(A.x + ex, A.y - 0.5, B2.x + ex, B2.y - 0.5, 2.6, E2[1], 0.16 * u);
    }
    cycle(t, D5, 9, o.seed * 11 + 1, D5, (age, L, r) => {
      const x = r.range(-50, 50) + Math.sin(age * 1.1 + r.next() * 6) * 3, y = r.range(-34, 34) + age * r.range(-2, 3);
      const tw = Math.sin(age * 2.6 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.4 + 0.5 * tw);
      p2.dot(x, y, tw > 0.7 ? C[6] : C[5], a);
      if (tw > 0.5) p2.glow(x, y, 3, C[5], 0.2 * a);
    });
    const g = GRID4;
    if (fi === 2) {
      bat(g, C, E2, FRAMES[1], t);
      g.recolor((x, y, c) => mix(c, C[4], 0.35));
      g.a.fill(0.35);
      g.draw(p2, 1, X, Y2 - FRAMES[1].lift + F.lift);
    }
    bat(g, C, E2, F, t);
    g.draw(p2, 1, X, Y2);
    p2.glow(X - 3, Y2 - 6, 10, C[5], 0.12);
    for (const ex of [-1.5, 1.5]) p2.glow(X + ex, Y2 - 0.5, 7, E2[1], 0.6), p2.glow(X + ex, Y2 - 0.5, 2.5, E2[2], 0.5);
    p2.glow(X, Y2, 22, E2[0], 0.25);
    for (const g0 of [0.3, 1.5]) {
      const k = wrap(t - g0, D5) / 0.24;
      if (k < 1) sparkle(p2, X - 2, Y2 - 1, 1 + 2.5 * Math.sin(Math.PI * k), E2[3], E2[2], 0.4 * Math.sin(Math.PI * k));
    }
  }

  // pixelfx/fx/critters/bird.js
  var bird_exports = {};
  __export(bird_exports, {
    draw: () => draw8,
    meta: () => meta21
  });
  var meta21 = {
    name: "Bird",
    desc: "A songbird flies in place: bursts of wingbeats that lift its body on each downstroke, a glide on spread wings, its tail fanning, a loose feather drifting away.",
    tags: ["critter", "bird", "flying", "animal", "loop"],
    size: [112, 80],
    origin: [56, 40],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#0a0e1e", "#18244a", "#24407a", "#3466aa", "#5a94d4", "#9cc8f0", "#eaf6ff"],
      breast: ["#4a1a0e", "#a8441c", "#e8783a", "#ffb070"],
      seed: 1
    }
  };
  var D6 = meta21.duration;
  var GRID5 = new Grid(-26, -26, 52, 46);
  var BEAK = hex("#f0b030");
  var BEAKD = hex("#a86a18");
  var POSE = {
    up: [[0, 0], [-1, -8], [-5, -15], [-8, -13.5], [-10.5, -10.5], [-11, -7], [-9, -3], [-6, 1]],
    mid: [[0, 0], [-3, -2.5], [-9, -2.5], [-10.5, -0.5], [-10, 1.2], [-8.5, 2], [-7, 2.2], [-5, 2]],
    down: [[0, 0], [-1, 6], [-3.5, 12], [-6, 11], [-7.5, 8.5], [-8, 6], [-7, 3], [-5, 2]],
    fold: [[0, 0], [-3, -4], [-10, -5.5], [-11, -4], [-10, -2.5], [-8.5, -1], [-7, 0.5], [-5, 1.5]],
    glide: [[0, 0], [-2, -5], [-7, -10], [-10, -9], [-12, -6.5], [-11.5, -3.5], [-9, -1], [-6, 1]]
  };
  var mixPose = (a, b, u) => a.map(([x, y], i) => [lerp(x, b[i][0], u), lerp(y, b[i][1], u)]);
  var FLAPS2 = 4;
  var GLIDE = 1.5;
  function wing(t) {
    t = wrap(t, D6);
    if (t < GLIDE) {
      const u = t / GLIDE * FLAPS2 % 1;
      if (u < 0.4) {
        const k2 = ease.inOutSine(u / 0.4);
        return { pts: k2 < 0.5 ? mixPose(POSE.up, POSE.mid, k2 * 2) : mixPose(POSE.mid, POSE.down, k2 * 2 - 1), down: true, u };
      }
      const k = ease.inOutSine((u - 0.4) / 0.6);
      return { pts: k < 0.5 ? mixPose(POSE.down, POSE.fold, k * 2) : mixPose(POSE.fold, POSE.up, k * 2 - 1), down: false, u };
    }
    const g = (t - GLIDE) / (D6 - GLIDE), into = smooth(0, 0.15, g), out = smooth(0.85, 1, g);
    return { pts: mixPose(mixPose(POSE.up, POSE.glide, into), POSE.up, out), down: false, u: 0 };
  }
  function lift(t) {
    t = wrap(t, D6);
    let y = 0;
    for (let k = 0; k < 6; k++) if (wing(t - k * 0.02).down) y -= 0.45;
    if (t >= GLIDE) y += 2.2 * Math.sin(Math.PI * ((t - GLIDE) / (D6 - GLIDE)));
    return y + 1.2;
  }
  var SH = [1, -2];
  var wingPts2 = (w, far) => w.pts.map(([x, y]) => [SH[0] + x - (far ? 1 : 0), SH[1] + y * (far ? 0.85 : 1) - (far ? 1 : 0)]);
  function bird(g, C, Br, t, w) {
    g.clear();
    g.poly(wingPts2(w, true), C[1]);
    const tf = 0.25 + 0.35 * Math.sin(t / D6 * TAU * 2);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI + (i - 1) * tf * 0.5 + 0.1, L = 9 - Math.abs(i - 1);
      g.poly([[-7, -2.4], [-7 + Math.cos(a) * L, -1 + Math.sin(a) * L - 1.2], [-7 + Math.cos(a) * L, -1 + Math.sin(a) * L + 1.2], [-7, 0.6]], i === 0 ? C[3] : C[2]);
    }
    const inBody = (x, y) => ((x + 1) / 8.5) ** 2 + (y / 5.2) ** 2 <= 1 || (x - 6.5) ** 2 + (y + 3) ** 2 <= 4.6 ** 2;
    g.shade(-10, -9, 12, 6, (x, y) => {
      if (!inBody(x, y)) return 0;
      const top = !inBody(x, y - 2.2), under = !inBody(x + 0.5, y + 1.6);
      if (y > -0.5 && x > -2.5) return under ? Br[1] : x > 3 && y < 2 ? Br[3] : Br[2];
      if (y > 1.5) return under ? C[4] : C[5];
      return top ? x > 2 ? C[5] : C[4] : y < -3.5 && x > 3 ? C[4] : C[3];
    });
    g.poly([[10.5, -4.5], [14.5, -3], [10.5, -2]], (x, y) => y < -3 ? BEAK : BEAKD);
    g.set(8, -4, C[0]);
    g.set(8, -5, C[6]);
    g.set(9, -4, C[0]);
    g.line(5, -7, 9, -6.5, C[2]);
    const wp = wingPts2(w, false);
    const edge = (x, y) => {
      let m = Infinity;
      for (let i = 1; i < 3; i++) {
        const [ax, ay] = wp[i - 1], [bx, by] = wp[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        m = Math.min(m, Math.hypot(ax + dx * u - x, ay + dy * u - y));
      }
      return m;
    };
    g.poly(wp, (x, y) => {
      const d = edge(x, y);
      return d < 1.2 ? C[5] : d < 3 ? C[4] : C[3];
    });
    for (let i = 3; i < 7; i++) g.line(wp[1][0], wp[1][1], lerp(wp[1][0], wp[i][0], 0.92), lerp(wp[1][1], wp[i][1], 0.92), C[2]);
    g.outline(C[0]);
  }
  function draw8(p2, time, o) {
    const t = shift(time, D6, o.seed), C = fit(o.palette, 7), Br = fit(o.breast, 4), w = wing(t), y = lift(t);
    const g = GRID5;
    if (w.down && w.u > 0.1) {
      const s = t - 0.05, ws = wing(s);
      g.clear();
      g.poly(wingPts2(ws, false), C[6]);
      g.a.fill(0.42);
      g.draw(p2, 1, 0, Math.round(lift(s)));
    }
    bird(g, C, Br, t, w);
    g.draw(p2, 1, 0, Math.round(y));
    const fa = wrap(t - 0.45, D6);
    if (fa < 1.8) {
      const fx = -6 - 14 * fa - 3 * Math.sin(fa * 5), fy = 4 + 9 * fa + 1.5 * Math.cos(fa * 5) * fa, rock3 = Math.sin(fa * 5) * 0.8;
      const a = Math.min(1, (1.8 - fa) * 2);
      for (let i = -2; i <= 2; i++) p2.dot(fx + i * Math.cos(rock3), fy + i * Math.sin(rock3) * 0.8, i < 0 ? C[5] : C[4], a);
      p2.dot(fx + 2.6 * Math.cos(rock3), fy + 2.6 * Math.sin(rock3) * 0.8, C[3], a);
    }
    p2.glow(2, y - 6, 16, C[5], 0.12);
  }

  // pixelfx/fx/critters/butterfly.js
  var butterfly_exports = {};
  __export(butterfly_exports, {
    draw: () => draw9,
    meta: () => meta22
  });
  var meta22 = {
    name: "Butterfly",
    desc: "An iridescent butterfly wanders a loop in bursts of quick wingbeats and open-winged glides, its veined, spotted wings shedding a twinkling trail of glowing dust.",
    tags: ["critter", "butterfly", "insect", "flying", "magic", "glow", "loop"],
    size: [128, 88],
    origin: [64, 44],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#0b0f24", "#16224f", "#1f3f8a", "#2f74c8", "#4fb4f0", "#a0e6ff", "#ffffff"],
      spots: ["#3a1a08", "#c8641a", "#ffb43c", "#fff0b0"],
      seed: 1
    }
  };
  var D7 = meta22.duration;
  var GRID6 = new Grid(-22, -20, 44, 40);
  var FORE = [[0, -1], [3, -6], [8, -11], [13, -12.5], [16.5, -10.5], [16.5, -6], [13, -1.5], [7, 1], [2, 1.5]];
  var HIND = [[0, 1], [6, 1.5], [11, 4], [12.5, 8.5], [10.5, 12.5], [6.5, 13.5], [3, 11], [0.5, 6]];
  var BURSTS = [[0, 0.95], [1.5, 2.55]];
  function flapping(t) {
    for (const [a, b] of BURSTS) if (t >= a && t < b) return true;
    return false;
  }
  function fold(t) {
    t = wrap(t, D7);
    for (const [a, b] of BURSTS)
      if (t >= a && t < b) {
        const n = Math.round((b - a) * 6.3), ph = (t - a) / (b - a) * n;
        return 0.14 + 0.86 * (0.5 + 0.5 * Math.cos(ph * TAU));
      }
    return 1;
  }
  function at2(t) {
    t = wrap(t, D7);
    const a = t / D7 * TAU;
    let lift4 = 0;
    for (const [s, e] of BURSTS) lift4 += -3 * Math.sin(Math.PI * clamp((t - s) / (e - s)));
    return { x: 30 * Math.sin(a) + 6 * Math.sin(3 * a), y: 12 * Math.sin(2 * a + 0.4) + lift4, vx: Math.cos(a) };
  }
  var inPoly2 = (pts, x, y) => {
    let inside2 = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
    }
    return inside2;
  };
  function edgeDist(pts, x, y) {
    let m = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const u = clamp(((x - ax) * dx + (y - ay) * dy) / L2), px = ax + dx * u - x, py = ay + dy * u - y;
      m = Math.min(m, Math.hypot(px, py));
    }
    return m;
  }
  var FSPOTS = [[13.2, -10.2], [15.2, -8.4], [14.6, -5.6], [11.6, -11.4]];
  function wingColor(C, Sp, hind, u, v) {
    const pts = hind ? HIND : FORE, e = edgeDist(pts, u, v), r = Math.hypot(u, v), ang = Math.atan2(v, u);
    if (e < 1) return C[0];
    if (!hind) {
      if (u + v * -0.45 > 14.2 || r > 12.5 && v < -4) {
        for (const [sx, sy] of FSPOTS) if (Math.hypot(u - sx, v - sy) < 0.9) return C[6];
        return C[0];
      }
    } else {
      if (e < 2 && r > 8) return Math.sin(ang * 10) > 0.5 ? C[5] : C[1];
      const d = Math.hypot(u - 7.6, v - 9.4);
      if (d < 0.7) return C[6];
      if (d < 1.4) return C[0];
      if (d < 2.2) return Sp[2];
    }
    for (const va of hind ? [0.5, 1, 1.45] : [-1.2, -0.75, -0.3]) if (Math.abs(ang - va) * r < 0.45 && r > 3.5) return C[1];
    if (r < 3) return C[2];
    if (r < 6) return C[3];
    if (!hind && e < 2.4 && v < -3) return C[5];
    return C[4];
  }
  function butterfly(g, C, Sp, w, t) {
    g.clear();
    for (const s of [-1, 1])
      for (const hind of [true, false]) {
        const pts = hind ? HIND : FORE;
        g.shade(-20, -15, 20, 16, (x, y) => {
          if (Math.sign(x + 1e-3) !== s) return 0;
          const u = (Math.abs(x) - 1) / w, v = y;
          if (u < 0 || !inPoly2(pts, u, v)) return 0;
          let c = wingColor(C, Sp, hind, u, v);
          if (w < 0.5 && c !== C[0]) c = mix(c, C[1], (0.5 - w) * 1.6);
          return c;
        });
      }
    g.ellipse(0, 0.5, 1.6, 2.6, (nx, ny) => nx + ny < -0.4 ? C[3] : C[1]);
    for (let y = 3; y < 10; y++) g.set(-1, y, y < 6 ? C[2] : C[1]), y < 8 && g.set(0, y, C[1]);
    g.set(-1, -3, C[3]);
    g.set(0, -3, C[2]);
    g.set(-1, -4, C[2]);
    g.set(0, -4, C[1]);
    for (const s of [-1, 1]) {
      const tip = [s * 4 - (s > 0 ? 0 : 1), -9.5];
      g.line(s > 0 ? 0 : -1, -5, tip[0], tip[1], C[2]);
      g.set(tip[0], tip[1], C[6]);
    }
    g.outline((x, y, nx, ny) => C[0]);
  }
  function draw9(p2, time, o) {
    const t = shift(time, D7, o.seed), C = fit(o.palette, 7), Sp = fit(o.spots, 4), S = at2(t), w = fold(t);
    cycle(t, D7, 56, o.seed * 7 + 1, (r) => r.range(1, 1.8), (age, L, r, i) => {
      const born = wrap(t - age, D7), B2 = at2(born), k = age / L;
      if (!flapping(born) && r.chance(0.45)) return;
      const x = B2.x + r.range(-9, 9) + Math.sin(age * 3 + i) * 1.5, y = B2.y + r.range(-4, 8) + 7 * age + 3 * age * age;
      const tw = 0.5 + 0.5 * Math.sin(age * 11 + i * 2.1), a = Math.min(1, k * 8) * (1 - k);
      p2.dot(x, y, tw > 0.7 ? C[6] : r.chance(0.3) ? Sp[2] : C[5], a * 1.2);
      p2.glow(x, y, 6, C[4], 0.5 * a * tw);
      if (i % 9 === 0 && tw > 0.85 && k < 0.5) sparkle(p2, x, y, 2, C[6], C[5], 0.3 * a);
    });
    const g = GRID6;
    butterfly(g, C, Sp, w, t);
    g.draw(p2, 1, S.x, S.y);
    p2.glow(S.x, S.y, 38, C[4], 0.16 + 0.14 * w);
    p2.glow(S.x, S.y, 12, C[5], 0.12 + 0.1 * w);
  }

  // pixelfx/fx/critters/flying-skull.js
  var flying_skull_exports = {};
  __export(flying_skull_exports, {
    draw: () => draw10,
    drawBack: () => drawBack5,
    meta: () => meta23
  });
  var meta23 = {
    name: "Flying skull",
    desc: "A cracked bone skull bobs in the air, jaw chattering, eyes burning, a fire roaring off its crown that sheds flame puffs, embers and smoke and throws warm light.",
    tags: ["critter", "skull", "undead", "fire", "flying", "monster", "loop"],
    size: [96, 132],
    origin: [48, 120],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      bone: ["#1a1114", "#3e2b2a", "#6b5144", "#9e8467", "#cdb892", "#efe2bf", "#fffaea"],
      hover: 40,
      floor: true,
      seed: 1
    }
  };
  var D8 = meta23.duration;
  var GRID7 = new Grid(-14, -20, 28, 40);
  var SOCKET = hex("#120a0c");
  var SWARM2 = new Swarm();
  function at3(t, hover) {
    const a = t / D8 * TAU;
    return {
      x: 3 * Math.sin(a),
      y: -hover + 3 * Math.sin(2 * a + 0.5),
      vx: 3 * TAU * Math.cos(a) / D8,
      vy: 6 * TAU * Math.cos(2 * a + 0.5) / D8
    };
  }
  function jaw(t) {
    const ch = Math.max(0, Math.sin(t / D8 * TAU * 22)), b1 = burst(t, 0.15, 0.75), b2 = burst(t, 1.3, 1.95);
    const gape = burst(t, 1.95, 2.3);
    return Math.round(Math.max(ch * 2.4 * Math.max(b1, b2), gape * 3.4));
  }
  var burst = (t, a, b) => t <= a || t >= b ? 0 : Math.sin(Math.PI * ((t - a) / (b - a))) ** 0.5;
  var flick = (t) => 0.74 + 0.16 * lnoise(t, D8, 18, 0, 1) + 0.1 * lnoise(t, D8, 46, 0, 2);
  var inCranium = (x, y) => (x / 11) ** 2 + ((y + 6) / 10.5) ** 2 <= 1;
  var inFace = (x, y) => y >= -3 && y <= 6.5 && Math.abs(x) <= lerp(10.2, 7.2, (y + 3) / 9.5);
  var inSkull = (x, y) => inCranium(x, y) || inFace(x, y);
  var browY = (x) => -6.6 + (8.5 - Math.abs(x)) * 0.3;
  var inSocket = (x, y) => ((Math.abs(x) - 5.1) / 3.3) ** 2 + ((y + 2.9) / 3.3) ** 2 <= 1 && y > browY(x);
  var NOSE = [[-1, 1], [0, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [-2, 3], [1, 3]];
  var CRACK3 = [[4, -16], [4, -15], [5, -14], [5, -13], [4, -12], [5, -11], [6, -10], [6, -9]];
  var topY = (x) => -6 - 10.5 * Math.sqrt(Math.max(0, 1 - (x / 11) ** 2));
  function skull(g, B2, F, open, t) {
    const warm = mix(B2[6], F[6], 0.45), rim = mix(B2[5], F[5], 0.3);
    const lx = -4, ly = -15, lit = (x, y, k) => inSkull(lx + (x - lx) / k, ly + (y - ly) / k);
    g.clear();
    g.shade(-12, -17, 12, 8, (x, y, o) => {
      if (!inSkull(x, y)) return 0;
      let c = lit(x, y, 0.45) ? B2[5] : lit(x, y, 0.74) ? B2[4] : B2[3];
      if (Math.abs(x) > 8.2 && y > -7 && y < -1) c = x < 0 ? B2[3] : B2[2];
      if (!inSkull(x + 2, y + 2.2) || x > 0 && !inSkull(x + 2.6, y)) c = B2[2];
      if (!inSkull(x + 1, y + 1.2) && y > 2) c = B2[1];
      if (!inSkull(x, y - 1.5)) c = Math.abs(x) < 7 ? warm : rim;
      else if (!inSkull(x, y - 2.5) && Math.abs(x) < 6) c = rim;
      if (y > browY(x) - 1.2 && y < browY(x) + 0.4 && Math.abs(x) > 1.6 && Math.abs(x) < 8.6) c = x < 0 ? B2[4] : B2[3];
      if (Math.abs(x) > 6.2 && Math.abs(x) < 9.2 && y > 0 && y < 2) c = x < 0 ? B2[5] : B2[3];
      if (y > 6) {
        if (Math.abs(x) > 6.4) return 0;
        const cx = Math.floor(x), gap = cx === -6 || cx === -3 || cx === 2 || cx === 5;
        c = gap ? B2[1] : y < 7 ? x < 0 ? B2[5] : B2[4] : cx === -1 || cx === 0 ? B2[3] : B2[4];
      }
      return c;
    });
    g.shade(-9, -7, 9, 1, (x, y) => {
      if (!inSocket(x, y)) return 0;
      if (!inSocket(x, y + 1.3)) return mix(B2[2], F[4], 0.55);
      return SOCKET;
    });
    for (const [x, y] of NOSE) g.set(x, y, y === 3 ? B2[1] : SOCKET);
    g.set(-1, 3, B2[2]);
    g.set(0, 3, B2[2]);
    for (const [x, y] of CRACK3) g.set(x, y, B2[1]), g.set(x - 1, y, B2[5]);
    g.set(7, -7, B2[1]);
    g.set(8, -6, B2[1]);
    const jy = 8 + open;
    g.shade(-8, 4, 8, jy + 6, (x, y) => {
      const ax = Math.abs(x);
      if (ax > 6.6 && ax < 8.1 && y > 4 && y < jy + 2) return x < 0 ? B2[3] : B2[2];
      if (y < jy || y > jy + 5.5) return 0;
      const v = y - jy, hw = 7.4 - v * 0.45 - (v > 4 ? (v - 4) * 1.2 : 0);
      if (ax > hw) return 0;
      if (v < 1.5) {
        if (ax > 6) return x < 0 ? B2[4] : B2[3];
        const cx = Math.floor(x), gap = cx === -5 || cx === -2 || cx === 1 || cx === 4;
        return gap ? B2[1] : v < 1 ? B2[5] : B2[4];
      }
      return !inJaw(x + 1.6, y + 1.6, jy) ? B2[1] : v < 2.5 ? x < 0 ? B2[4] : B2[3] : B2[3];
    });
    if (open > 0) for (let y = 8; y < jy; y++) for (let x = -6; x <= 5; x++) g.set(x, y, y === jy - 1 ? mix(SOCKET, F[3], 0.5) : SOCKET);
    g.outline((x, y, nx, ny) => ny < 0 ? mix(B2[0], F[1], 0.75) : B2[0]);
  }
  function inJaw(x, y, jy) {
    const v = y - jy, hw = 7.4 - v * 0.45 - (v > 4 ? (v - 4) * 1.2 : 0);
    return v >= 0 && v <= 5.5 && Math.abs(x) <= hw;
  }
  function crown(seed) {
    const out = [];
    for (let x = -10; x <= 10; x += 2) out.push({ x, h: 13 + 13 * (1 - (x / 11) ** 2), w: 2.3 + rand(x + 20, seed, 3) * 0.8, n: 37 + x * 3 + seed * 11, front: false });
    for (const s of [-1, 1]) out.push({ x: s * 11, y: -5, h: 10, w: 1.8, n: 61 + s * 13 + seed * 5, front: false });
    for (let x = -5; x <= 5; x += 2.5) out.push({ x, h: 5 + 3 * rand(x * 4 + 20, seed, 5), w: 1.6, n: 91 + x * 5 + seed * 7, front: true });
    return out;
  }
  function height(f, t, k) {
    const leap = Math.max(0, lnoise(t, D8, 6, f.n * 3.1, 70) - 0.55) * 1.6;
    return (f.h + 0.25 * f.h * lnoise(t, D8, 8, f.n * 1.7, 5) + f.h * leap) * (0.9 + 0.1 * k);
  }
  function draw10(p2, time, o) {
    const t = shift(time, D8, o.seed), F = fit(o.palette, 9), heat = [...F].reverse(), B2 = fit(o.bone, 7);
    const S = at3(t, o.hover), k = flick(t), lean = clamp(-S.vx / 60, -0.8, 0.8), stretch = clamp(S.vy / 90, -0.3, 0.45);
    const tongues = crown(o.seed).sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
    const X = Math.round(S.x), Y2 = Math.round(S.y);
    const lick = (f) => lnoise(t, D8, 5, f.n, 40) * 2 + lean * height(f, t, k) * 0.9 - clamp(f.x * 0.25, -2, 2);
    for (let li = 0; li < 4; li++)
      for (const f of tongues) if (!f.front) tongue(p2, X + f.x, Y2 + (f.y ?? topY(f.x) + 3), height(f, t, k) * (1 + stretch), f.w * (1 - 0.25 * Math.abs(lean)), lick(f), t, D8, f.n, heat, li);
    particles(p2, t, o, heat, F, true);
    const g = GRID7;
    skull(g, B2, F, jaw(t), t);
    g.draw(p2, 1, X, Y2);
    for (const s of [-1, 1]) {
      const ex = X + s * 5.1 - 0.5, ey = Y2 - 2.4, fl = 0.75 + 0.25 * lnoise(t, D8, 30, s * 9, 12);
      p2.px(ex, ey, heat[0]);
      p2.px(ex + 1, ey, heat[1]);
      p2.px(ex, ey + 1, heat[2]);
      p2.px(ex + 1, ey + 1, heat[3]);
      if (fl > 0.8) p2.px(ex, ey - 1, heat[3]), p2.px(ex + 1, ey - 1, heat[5]);
      p2.glow(ex + 1, ey + 1, 6, F[5], 0.45 * fl);
      p2.glow(ex + 1, ey + 0.5, 3, F[7], 0.5 * fl);
    }
    const open = jaw(t);
    if (open > 0) p2.glow(X, Y2 + 8 + open * 0.5, 4 + open * 2, F[5], 0.25 * open);
    for (let i = 0; i < 9; i++) {
      const r = rng(o.seed, i, 21), born = 1.98 + i * 0.03, age = wrap(t - born, D8), L = r.range(0.25, 0.45);
      if (age >= L) continue;
      const S0 = at3(born, o.hover), [x, y] = fly(S0.x + r.range(-3, 3), S0.y + 11, r.range(-22, 22), r.range(40, 75), age, -70, 3.5);
      firePuff2(p2, x, y, 1 - age / L, r.range(1.1, 2), r.next() * 100, heat);
    }
    for (let li = 0; li < 4; li++)
      for (const f of tongues) if (f.front) tongue(p2, X + f.x, Y2 + topY(f.x) + 1.5, height(f, t, k) * (1 + stretch), f.w, lick(f) * 0.6, t, D8, f.n, heat, li);
    particles(p2, t, o, heat, F, false);
    const br = 0.92 + 0.08 * Math.sin(t / D8 * TAU * 2);
    p2.glow(X + lean * 4, Y2 - 20, 74 * br * (0.9 + 0.1 * k), mix(F[4], F[5], 0.5), 0.48 * k);
    p2.glow(X, Y2 - 21, 24, F[6], 0.3 * k);
    p2.glow(X, Y2 - 15, 9, F[8], 0.16 * k);
  }
  function particles(p2, t, o, heat, F, back) {
    const sw = SWARM2.begin(t);
    sw.ps.sparks = [F[7], F[6], F[4], F[2]];
    if (back) {
      cycle(t, D8, 15, o.seed * 7 + 1, (r) => r.range(1.7, 2.5), (age, L, r) => {
        const S0 = at3(wrap(t - age, D8), o.hover), x0 = S0.x + r.range(-6, 6), y0 = S0.y - 22 - r.range(0, 8);
        const [x, y] = fly(x0, y0, r.range(-5, 5), -r.range(16, 26), age, -12, 1.2);
        sw.add(P.SMOKE, x + Math.sin(age * 1.3 + r.next() * 6) * 3 * age, y, 0, 0, age, L, mix(hex("#5b5566"), F[2], 0.3), r.range(2.8, 4.4), PF.BIG);
      });
      sw.draw(p2);
      return;
    }
    cycle(t, D8, 40, o.seed * 7 + 2, (r) => r.range(0.18, 0.36), (age, L, r) => {
      const S0 = at3(wrap(t - age, D8), o.hover), side = r.chance(0.3), a = side ? r.sign() * r.range(0.9, 1.45) : r.range(-0.8, 0.8);
      const x0 = S0.x + Math.sin(a) * 10.5, y0 = S0.y - 6 - Math.cos(a) * 10 - (side ? 0 : r.range(2, 10));
      const [x, y] = fly(x0, y0, r.range(-6, 6) + Math.sin(a) * 6, -r.range(18, 34), age, -95, 3.2);
      firePuff2(p2, x + Math.sin(age * 17 + r.next() * 6) * 0.8, y, 1 - age / L, r.range(1, 2.2), r.next() * 100, heat);
    });
    cycle(t, D8, 18, o.seed * 7 + 3, 0.26, (age, L, r) => {
      const S0 = at3(wrap(t - age, D8), o.hover), fx = r.range(-10, 10), x0 = S0.x + fx, y0 = S0.y + topY(fx) - r.range(4, 16) * (1 - Math.abs(fx) / 14);
      const kk = 1 - age / L, x = x0 + r.range(-3, 3) * age, y = y0 - r.range(12, 20) * age, rr = r.range(0.9, 1.7) * (0.4 + 0.6 * kk);
      p2.circle(x, y, rr + 0.6, kk > 0.5 ? heat[5] : heat[6]);
      if (kk > 0.35) p2.circle(x, y - 0.3, rr * 0.6, kk > 0.7 ? heat[2] : heat[4]);
    });
    cycle(t, D8, 24, o.seed * 7 + 4, (r) => r.range(1, 2.4), (age, L, r) => {
      const S0 = at3(wrap(t - age, D8), o.hover), x0 = S0.x + r.range(-11, 11), y0 = S0.y - r.range(6, 24), s = r.next() * 100;
      const [x, y] = fly(x0, y0, r.range(-22, 22), -r.range(25, 70), age, -20, 1.6);
      sw.add(P.EMBER, x + Math.sin(age * 2.3 + s) * 4 * Math.min(1, age), y, 0, 0, age, L, F[4], r.chance(0.3) ? 2 : 1, 0, s);
    });
    if (o.floor)
      cycle(t, D8, 5, o.seed * 7 + 5, (r) => r.range(0.9, 1.4), (age, L, r) => {
        const S0 = at3(wrap(t - age, D8), o.hover), b = bounce(S0.x + r.range(-6, 6), S0.y - r.range(10, 18), r.range(-28, 28), -r.range(50, 110), age, 430, -0.5, 0.42);
        sw.add(P.SPARK, b.x, b.y, b.rest ? 0.1 : b.vx, b.rest ? 0 : b.vy, age, L, 0, 1, 0, r.next() * 100);
      });
    sw.draw(p2);
  }
  function drawBack5(p2, time, o) {
    if (!o.floor) return;
    const t = shift(time, D8, o.seed), F = fit(o.palette, 9), S = at3(t, o.hover), k = flick(t);
    shadow(p2, S.x, 0, 9, 1.6, hex("#0d0a12"), 0.6);
    for (let x = -30; x <= 30; x += 6) p2.glow(S.x + x, -1, 20, mix(F[4], F[5], 0.5), 0.15 * k * (1 - Math.abs(x) / 40));
  }

  // pixelfx/fx/critters/ghost.js
  var ghost_exports = {};
  __export(ghost_exports, {
    draw: () => draw11,
    drawBack: () => drawBack6,
    meta: () => meta24
  });
  var meta24 = {
    name: "Ghost",
    desc: "A sheet ghost bobs over the floor: its scalloped hem ripples and trails its drift, little arms flutter, it glances about and blinks, motes trickle off its hem.",
    tags: ["critter", "ghost", "spirit", "undead", "spooky", "float", "loop"],
    size: [96, 100],
    origin: [48, 90],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#10142a", "#232c52", "#3e4f86", "#6b84bb", "#a3b8e2", "#d8e4ff", "#ffffff"], hover: 14, seed: 1 }
  };
  var D9 = meta24.duration;
  var GRID8 = new Grid(-20, -40, 40, 46);
  var R3 = 10.5;
  function at4(t, hover) {
    const a = t / D9 * TAU;
    return { x: 4 * Math.sin(a), y: -hover - 3 * Math.sin(2 * a + 0.8) };
  }
  function halfW3(h) {
    const top = 2 * R3 + 9;
    if (h > top || h < -1) return -1;
    if (h > top - R3) return Math.sqrt(Math.max(0, R3 * R3 - (h - (top - R3)) ** 2));
    return lerp(R3 + 2.2, R3, (h / (top - R3)) ** 0.7);
  }
  function sheet(g, C, t, o, lagX) {
    g.clear();
    const top = 2 * R3 + 9, ph = t / D9 * TAU * 2, NL2 = 4, HW = R3 + 2.2, LW = 2 * HW / NL2;
    const off2 = (h) => lagX * (1 - clamp(h / top)) ** 1.4;
    const lobe = (X) => {
      const j = clamp(Math.floor((X + HW) / LW), 0, NL2 - 1), c = -HW + (j + 0.5) * LW, u = (X - c) / (LW / 2);
      return { j, u, d: (2.2 + 1.1 * Math.sin(ph - j * 1.5)) * Math.sqrt(Math.max(0, 1 - u * u)) };
    };
    const inside2 = (x, y) => {
      const h = -y, X = x - off2(h);
      if (h < 0 && -h > lobe(X).d) return false;
      const hw = halfW3(Math.max(0, h));
      return hw >= 0 && Math.abs(X) <= hw;
    };
    const arm = (x, y) => {
      for (const s of [-1, 1]) {
        const ax = s * (R3 + 1.2) + off2(13), ay = -13 + 1.6 * Math.sin(ph + s * 1.3);
        if (((x - ax) / 3) ** 2 + ((y - ay) / 2.2) ** 2 <= 1) return true;
      }
      return false;
    };
    const any = (x, y) => inside2(x, y) || arm(x, y);
    const lx = -9, ly = -top - 1;
    const lit = (x, y, k) => any(lx + (x - lx) / k, ly + (y - ly) / k);
    g.shade(-19, -top - 2, 19, 5, (x, y, o2) => {
      if (!any(x, y)) return 0;
      const h = -y, X = x - off2(h);
      let i = lit(x, y, 0.62) ? 5 : 4;
      if (!any(x + 2.4, y + 1.8)) i = 3;
      if (!any(x + 1.2, y + 1) && X > 2) i = 2;
      if (h > top - R3 - 2 && X < 1 && !any(x - 1.5, y - 1.5) && any(x - 0.6, y - 0.6)) i = 6;
      if (h < 1) {
        const L = lobe(X);
        if (L.u > 0.1 || -h > L.d - 1.2) i = Math.min(i, 3);
      }
      if (h < 7 && h >= -0.5) {
        for (let j = 1; j < NL2; j++) {
          const cx = -HW + j * LW + 0.6 * Math.sin(ph - j), w = (7 - h) * 0.09;
          if (Math.abs(X - cx) <= w + 0.3) i = Math.min(i, 3);
          else if (cx - X > w + 0.3 && cx - X < w + 1.3 && i === 4) i = 5;
        }
      }
      o2.a = h < 2 ? 0.86 : 0.95;
      return C[i];
    });
    return { inside: inside2, off: off2, top };
  }
  function draw11(p2, time, o) {
    const t = shift(time, D9, o.seed), C = fit(o.palette, 7), S = at4(t, o.hover), lagX = at4(t - 0.3, o.hover).x - S.x;
    const g = GRID8;
    const sh = sheet(g, C, t, o, lagX), top = sh.top;
    const look2 = wrap(t, D9) < 0.7 ? 0 : wrap(t, D9) < 1.3 ? 1 : wrap(t, D9) < 1.9 ? -1 : 0, blink = wrap(t, D9) > 1.95 && wrap(t, D9) < 2.03;
    const ey = -top + R3 - 1, mo = 0.5 + 0.5 * Math.sin(t / D9 * TAU * 2);
    for (const s of [-1, 1]) {
      const ex = s * 4 - (s > 0 ? 1 : 0) + look2;
      if (blink) g.set(ex, ey + 2, C[1]), g.set(ex + 1, ey + 2, C[1]);
      else {
        for (let k = 0; k < 4; k++) g.set(ex, ey + k, C[0]), g.set(ex + 1, ey + k, C[0]);
        g.set(ex + (look2 < 0 ? 0 : 1), ey, C[2]);
      }
    }
    const my = ey + 6;
    g.set(look2 - 1, my, C[1]);
    g.set(look2, my, C[1]);
    if (mo > 0.4) g.set(look2 - 1, my + 1, C[0]), g.set(look2, my + 1, C[0]);
    g.outline((x, y, nx, ny) => ny > 0 ? C[2] : C[1], 0.95);
    g.draw(p2, 1, S.x, S.y);
    cycle(t, D9, 12, o.seed * 3 + 1, (r) => r.range(1, 1.7), (age, L, r, i) => {
      const S0 = at4(wrap(t - age, D9), o.hover), k = age / L, x0 = S0.x + r.range(-10, 10), y0 = S0.y + 1.5;
      const x = x0 + Math.sin(age * 2.2 + i) * 2.4, y = y0 + r.range(5, 11) * age - 3 * age * age;
      const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.2), tw = 0.6 + 0.4 * Math.sin(age * 8 + i * 1.7);
      p2.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
      if (r.chance(0.3)) p2.dot(x, y - 1, C[4], a * 0.7);
      p2.glow(x, y, 7, C[4], 0.42 * a * tw);
    });
    p2.glow(S.x, S.y - top * 0.55, 54, C[3], 0.3);
    p2.glow(S.x - 3, S.y - top * 0.72, 14, C[5], 0.12);
  }
  function drawBack6(p2, time, o) {
    const t = shift(time, D9, o.seed), C = fit(o.palette, 7), S = at4(t, o.hover), hgt = clamp((-S.y - 8) / 16);
    shadow(p2, S.x, 0, 11 - 3 * hgt, 1.6, C[0], 0.55 - 0.2 * hgt);
    for (let x = -24; x <= 24; x += 6) p2.glow(S.x + x, -1, 16, C[4], 0.14 * (1 - Math.abs(x) / 34) * (1 - 0.4 * hgt));
  }

  // pixelfx/fx/critters/wisp.js
  var wisp_exports = {};
  __export(wisp_exports, {
    draw: () => draw12,
    drawBack: () => drawBack7,
    meta: () => meta25
  });
  var meta25 = {
    name: "Wisp",
    desc: "A will-o'-the-wisp loops a figure-eight over the floor: a little soul-flame with a face, its flame tail licking up and streaming behind, shedding puffs and sparks.",
    tags: ["critter", "wisp", "spirit", "flame", "magic", "flying", "loop"],
    size: [128, 104],
    origin: [64, 96],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#0a1f2e", "#0f3d52", "#14707e", "#1fa8a8", "#4fe0c8", "#a8fff0", "#ffffff"], hover: 36, seed: 1 }
  };
  var D10 = meta25.duration;
  var SWARM3 = new Swarm();
  function at5(t, hover) {
    const a = t / D10 * TAU;
    return { x: 34 * Math.sin(a), y: -hover - 10 * Math.sin(2 * a), vx: 34 * TAU / D10 * Math.cos(a), vy: -20 * TAU / D10 * Math.cos(2 * a) };
  }
  function draw12(p2, time, o) {
    const t = shift(time, D10, o.seed), C = fit(o.palette, 7), S = at5(t, o.hover);
    const heat = [C[6], C[6], C[5], C[5], C[4], C[4], C[3], C[3], C[3]];
    const lean = clamp(-S.vx / 80, -0.9, 0.9), stretch = clamp(S.vy / 120, -0.3, 0.4), X = S.x, Y2 = S.y;
    cycle(t, D10, 30, o.seed * 7 + 1, (r) => r.range(0.3, 0.6), (age, L, r) => {
      const S0 = at5(wrap(t - age, D10), o.hover), [x, y] = fly(S0.x + r.range(-3, 3), S0.y - r.range(0, 4), r.range(-8, 8), -r.range(6, 16), age, -40, 2.5);
      firePuff2(p2, x, y, 1 - age / L, r.range(1.2, 2.6), r.next() * 100, heat);
    });
    const tails = [[-3.5, 13, 2.5, 3], [3.5, 14, 2.5, 7], [0, 20, 3.2, 11]];
    for (let li = 0; li < 4; li++)
      for (const [dx, h, w, n] of tails) {
        const hh = (h + 0.25 * h * lnoise(t, D10, 9, n, 5)) * (1 + stretch);
        tongue(p2, X + dx, Y2 - 2, hh, w, lnoise(t, D10, 6, n, 40) * 1.5 + lean * hh * 0.9, t, D10, n, heat, li);
      }
    const R5 = 7.5;
    p2.shade(X - R5 - 2, Y2 - R5 - 2, X + R5 + 2, Y2 + R5 + 2, (x, y, out) => {
      const dx = x - X, dy = y - Y2, ang = Math.atan2(dy, dx), rr = R5 + 0.7 * lnoise(t, D10, 16, ang * 1.6 + 10, 3) + (dy > 0 ? -0.6 : 0);
      const d = Math.hypot(dx, dy) / rr;
      if (d > 1) return 0;
      return d < 0.42 ? C[6] : d < 0.68 ? C[5] : d < 0.88 ? C[4] : C[3];
    });
    const look2 = Math.round(clamp(S.vx / 60, -1, 1)), blink = wrap(t, D10) > 2.2 && wrap(t, D10) < 2.28;
    for (const s of [-1, 1]) {
      const ex = Math.round(X) + s * 2 - (s > 0 ? 0 : 1) + look2, ey = Math.round(Y2) - 1;
      if (blink) p2.px(ex, ey + 1, C[1]), p2.px(ex + 1, ey + 1, C[1]);
      else {
        for (let k = 0; k < 3; k++) p2.px(ex, ey + k, C[1]), p2.px(ex + 1, ey + k, C[1]);
        p2.px(ex + (look2 > 0 ? 1 : 0), ey, C[6]);
      }
    }
    p2.px(Math.round(X) + look2, Math.round(Y2) + 3, C[2]);
    p2.px(Math.round(X) - 1 + look2, Math.round(Y2) + 3, C[2]);
    const sw = SWARM3.begin(t);
    sw.ps.sparks = [C[6], C[5], C[4], C[3]];
    cycle(t, D10, 26, o.seed * 7 + 2, (r) => r.range(0.8, 1.6), (age, L, r) => {
      const S0 = at5(wrap(t - age, D10), o.hover), s = r.next() * 100, [x, y] = fly(S0.x + r.range(-5, 5), S0.y - r.range(4, 12), r.range(-20, 20), -r.range(20, 45), age, -15, 1.6);
      sw.add(P.EMBER, x + Math.sin(age * 2.3 + s) * 3 * Math.min(1, age), y, 0, 0, age, L, C[4], r.chance(0.3) ? 2 : 1, 0, s);
    });
    sw.draw(p2);
    const fl = 0.85 + 0.15 * lnoise(t, D10, 22, 0, 9);
    p2.glow(X + lean * 3, Y2 - 6, 46 * fl, C[4], 0.38);
    p2.glow(X, Y2 - 1, 13, C[5], 0.35 * fl);
  }
  function drawBack7(p2, time, o) {
    const t = shift(time, D10, o.seed), C = fit(o.palette, 7), S = at5(t, o.hover), near = clamp(1 - (-S.y - 24) / 30);
    shadow(p2, S.x, 0, 7, 1.2, C[0], 0.4);
    for (let x = -24; x <= 24; x += 6) p2.glow(S.x + x, -1, 16, C[4], (0.08 + 0.1 * near) * (1 - Math.abs(x) / 32));
  }

  // pixelfx/fx/critters/eyeball.js
  var eyeball_exports = {};
  __export(eyeball_exports, {
    draw: () => draw13,
    drawBack: () => drawBack8,
    meta: () => meta26
  });
  var meta26 = {
    name: "Eyeball",
    desc: "A bloodshot eyeball floats in its fleshy lids: its glowing iris snaps from one look to the next, it blinks, and its nerve sways behind it as it bobs.",
    tags: ["critter", "eyeball", "eye", "monster", "spooky", "float", "loop"],
    size: [96, 108],
    origin: [48, 100],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#2a1420", "#6a3040", "#b07078", "#dcbcb4", "#f4e9de", "#ffffff"],
      flesh: ["#1e0c16", "#4a1a2c", "#7c2c40", "#b04a58", "#e07a80"],
      iris: ["#0c2a14", "#1f6a2a", "#3fae3a", "#9be05a", "#e8ffb0"],
      hover: 48,
      seed: 1
    }
  };
  var D11 = meta26.duration;
  var GRID9 = new Grid(-18, -18, 36, 38);
  var NERVE = new Grid(-20, -70, 40, 64);
  var R4 = 13;
  var VEIN = hex("#c42a3a");
  var LOOKS = [[0, 0, 0], [0.55, 4.2, -1.2], [1.15, -4.4, 0.8], [1.95, 1.2, 3.4], [2.5, -2, -3.4], [3, 0, 0]];
  function look(t) {
    let i = LOOKS.length - 1;
    while (i > 0 && t < LOOKS[i][0]) i--;
    const [t0, x1, y1] = LOOKS[i], [, x0, y0] = LOOKS[(i + LOOKS.length - 1) % LOOKS.length], u = ease.outBack(clamp((t - t0) / 0.08), 2.2);
    return [lerp(x0, x1, u), lerp(y0, y1, u)];
  }
  var lid = (t) => t > 1.74 && t < 1.92 ? Math.sin(Math.PI * ((t - 1.74) / 0.18)) : 0;
  function at6(t, hover) {
    const a = t / D11 * TAU;
    return { x: 1.5 * Math.sin(a), y: -hover - 3 * Math.sin(2 * a + 0.4) };
  }
  function veins(seed) {
    const out = [], r = rng(seed, 77);
    for (let i = 0; i < 7; i++) {
      let a = i / 7 * TAU + r.range(-0.3, 0.3), d = R4 - 0.5;
      const pts = [[Math.cos(a) * d, Math.sin(a) * d]];
      for (let k = 0; k < 4; k++) {
        a += r.range(-0.35, 0.35);
        d -= r.range(1.2, 2.1);
        pts.push([Math.cos(a) * d, Math.sin(a) * d]);
      }
      out.push(pts);
    }
    return out;
  }
  function eye(g, C, Fl, I, t, seed) {
    g.clear();
    const [lx, ly] = look(t), L = lid(t), V2 = veins(seed);
    const lit = (x, y, k) => Math.hypot(-4 + (x + 4) / k, -4.5 + (y + 4.5) / k) <= R4;
    g.shade(-R4, -R4, R4, R4, (x, y) => {
      const d = Math.hypot(x, y);
      if (d > R4) return 0;
      if (!(Math.hypot(x + 2, y + 2.2) <= R4)) return C[2];
      return lit(x, y, 0.5) ? C[5] : lit(x, y, 0.8) ? C[4] : C[3];
    });
    for (const pts of V2) {
      const sh = pts.map(([x, y]) => [x + lx * 0.35 * (1 - Math.hypot(x, y) / R4), y + ly * 0.35 * (1 - Math.hypot(x, y) / R4)]);
      for (let k = 1; k < sh.length; k++) g.line(sh[k - 1][0], sh[k - 1][1], sh[k][0], sh[k][1], k < 2 ? VEIN : mix(VEIN, C[3], 0.45));
    }
    const off2 = Math.hypot(lx, ly), fx = 1 - 0.32 * (Math.abs(lx) / R4) ** 1.4 * 3, fy = 1 - 0.32 * (Math.abs(ly) / R4) ** 1.4 * 3;
    const ir = 6.4, pr = 2 + 0.4 * Math.sin(t / D11 * TAU * 2);
    g.shade(lx - ir - 1, ly - ir - 1, lx + ir + 1, ly + ir + 1, (x, y) => {
      const dx = (x - lx) / (ir * fx), dy = (y - ly) / (ir * fy), d = Math.hypot(dx, dy);
      if (d > 1 || Math.hypot(x, y) > R4 - 0.5) return 0;
      const pd = Math.hypot((x - lx) / fx, (y - ly) / fy);
      if (pd < pr) return C[0];
      if (d > 0.86) return I[0];
      const ang = Math.atan2(dy, dx), streak2 = Math.sin(ang * 9 + d * 4) > 0.5;
      if (d < 0.5) return streak2 ? I[4] : I[3];
      if (d < 0.7) return streak2 ? I[3] : I[2];
      return streak2 ? I[2] : I[1];
    });
    if (L < 0.5) g.set(-4, -5, C[5]), g.set(-3, -5, C[5]), g.set(-4, -4, C[5]), g.set(1, -2, C[5]);
    const up = lerp(-R4 + 3, R4 * 0.42, L), dn = lerp(R4 - 2.2, R4 * 0.42, L);
    const flit = (x, y, k) => Math.hypot(-4 + (x + 4) / k, -5 + (y + 5) / k) <= R4 + 0.6;
    g.shade(-R4 - 1, -R4 - 1, R4 + 1, R4 + 1, (x, y) => {
      const d = Math.hypot(x, y);
      if (d > R4 + 0.6) return 0;
      const ue = up + 1.8 * (x / R4) ** 2, de = dn - 1.4 * (x / R4) ** 2;
      const tone2 = !(Math.hypot(x + 2, y + 2.2) <= R4 + 0.6) ? Fl[1] : flit(x, y, 0.55) ? Fl[4] : flit(x, y, 0.85) ? Fl[3] : Fl[2];
      if (y < ue) return y > ue - 1.2 ? Fl[0] : tone2;
      if (y > de) return y < de + 1.1 ? Fl[0] : tone2 === Fl[4] ? Fl[3] : tone2;
      return 0;
    });
    g.outline(C[0]);
  }
  function draw13(p2, time, o) {
    const t = shift(time, D11, o.seed), C = fit(o.palette, 6), Fl = fit(o.flesh, 5), I = fit(o.iris, 5), S = at6(t, o.hover);
    const ng = NERVE.clear();
    for (let s = 0; s <= 20; s += 0.5) {
      const B2 = at6(t - s * 0.035, o.hover), sw = 2.6 * (s / 20) ** 1.3 * Math.sin(t / D11 * TAU * 2 - s * 0.16), r = lerp(2, 0.6, s / 20);
      const cx = B2.x + 1 + sw, cy = B2.y + R4 - 2 + s;
      ng.shade(cx - r - 1, cy - 1, cx + r + 1, cy + 1, (x, y) => {
        const v = (x - cx) / Math.max(0.6, r);
        if (Math.abs(v) > 1 || Math.abs(y - cy) > 0.5) return 0;
        return v < -0.35 ? Fl[4] : v < 0.4 ? Fl[3] : Fl[2];
      });
    }
    ng.outline(Fl[0]);
    ng.draw(p2);
    const g = GRID9;
    eye(g, C, Fl, I, t, o.seed);
    g.draw(p2, 1, S.x, S.y);
    const [lx, ly] = look(t), snap = Math.max(...LOOKS.map(([t0]) => Math.max(0, 1 - Math.abs(wrap(t - t0 + D11 / 2, D11) - D11 / 2) / 0.2)));
    const open = 1 - lid(t);
    p2.glow(S.x + lx, S.y + ly, 15, I[3], (0.5 + 0.3 * snap) * open);
    p2.glow(S.x + lx, S.y + ly, 5, I[4], 0.4 * open);
    p2.glow(S.x, S.y, 50, I[1], 0.3);
    for (let i = 0; i < 8; i++) {
      const sp = (i % 2 ? 1 : -1) * (i % 3 ? 1 : 2), a0 = i * TAU / 8, rr = 19 + i % 3 * 2;
      let prev = null;
      for (let k = 5; k >= 0; k--) {
        const a = t / D11 * TAU * sp + a0 - sp * k * 0.035, z = Math.sin(a), x = S.x + Math.cos(a) * rr, y = S.y + z * 5 - Math.cos(a) * 3;
        if (z < 0 && Math.hypot(x - S.x, y - S.y) < R4 + 1) {
          prev = null;
          continue;
        }
        if (prev && k > 0) p2.line(prev[0], prev[1], x, y, I[2], 0.4 + (5 - k) * 0.12);
        if (k === 0) p2.px(x, y, z > 0 ? I[4] : I[3]), p2.glow(x, y, 5, I[3], 0.45);
        prev = [x, y];
      }
    }
  }
  function drawBack8(p2, time, o) {
    const t = shift(time, D11, o.seed), I = fit(o.iris, 5), S = at6(t, o.hover);
    shadow(p2, S.x, 0, 10, 1.5, hex("#0d0a12"), 0.5);
    for (let x = -26; x <= 26; x += 6) p2.glow(S.x + x, -1, 18, I[2], 0.15 * (1 - Math.abs(x) / 34));
  }

  // pixelfx/fx/critters/jellyfish.js
  var jellyfish_exports = {};
  __export(jellyfish_exports, {
    draw: () => draw14,
    meta: () => meta27
  });
  var meta27 = {
    name: "Jellyfish",
    desc: "A see-through jellyfish pulses: its bell squeezes to shove it up and relaxes as it sinks, frilled arms and long tentacles trailing, a glow inside, bubbles drifting by.",
    tags: ["critter", "jellyfish", "sea", "underwater", "glow", "swim", "loop"],
    size: [96, 120],
    origin: [48, 38],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#140b2b", "#2a1650", "#4b2386", "#7a3cb8", "#b066e0", "#e09cf5", "#ffd6ff", "#ffffff"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D12 = meta27.duration;
  var BEAT = D12 / 2;
  var GRID10 = new Grid(-22, -28, 44, 36);
  var W02 = 32;
  var H02 = 18;
  function squeeze(u) {
    if (u < 0.16) return ease.outCubic(u / 0.16);
    if (u < 0.22) return 1;
    if (u < 0.72) return lerp(1, -0.14, ease.inOutSine((u - 0.22) / 0.5));
    return lerp(-0.14, 0, ease.inOutSine((u - 0.72) / 0.28));
  }
  function lift2(u) {
    return u < 0.42 ? -6 * ease.outCubic(seg(u, 0.04, 0.42)) : -6 + 6 * ease.inOutSine((u - 0.42) / 0.58);
  }
  function bell(t) {
    t = wrap(t, D12);
    const u = t % BEAT / BEAT, c = squeeze(u);
    return { x: 2 * Math.sin(t / D12 * TAU), y: lift2(u), c, W: W02 * (1 - 0.3 * c), H: H02 * (1 + 0.24 * c) };
  }
  function halfW4(h, B2) {
    if (h > B2.H) return -1;
    let hw = B2.W / 2 * Math.sqrt(Math.max(0, 1 - (Math.max(0, h) / B2.H) ** 2));
    if (h < B2.H * 0.3) hw -= B2.c * 2.4 * (1 - h / (B2.H * 0.3));
    return hw;
  }
  var scallop = (dx, B2) => 1.1 * Math.max(0, Math.sin(dx / (B2.W / 2) * Math.PI * 4 + Math.PI / 2));
  function drawBell(p2, C, G3, B2, t) {
    const g = GRID10.clear(), bx = Math.round(B2.x), by = Math.round(B2.y);
    const inside2 = (x, y) => {
      const dx = x - B2.x, h = B2.y - y;
      if (h < -scallop(dx, B2)) return false;
      const hw = halfW4(Math.max(0, h), B2);
      return hw >= 0 && Math.abs(dx) <= hw;
    };
    g.shade(-20, -26, 20, 3, (x, y, o) => {
      const X = x + bx, Y2 = y + by;
      if (!inside2(X, Y2)) return 0;
      o.t = 1;
      return C[3];
    });
    g.depths(4);
    const iw = B2.W * 0.36, ih = B2.H * 0.66, lx = B2.x - B2.W * 0.22, ly = B2.y - B2.H * 0.78;
    g.recolor((x, y, c, a, tag2) => {
      if (tag2 !== 1) return c;
      const X = x + bx + 0.5, Y2 = y + by + 0.5, d = g.depth(x, y), dx = X - B2.x, h = B2.y - Y2, v = h / B2.H;
      const i = g.idx(x, y);
      let col = C[3], al = 0.26 + 0.2 * clamp(v);
      const ie = (dx / iw) ** 2 + (Math.max(0, h) / ih) ** 2;
      if (ie > 0.8 && ie < 1.12 && h > 0.5) col = C[4], al = 0.55;
      if (h < 1) col = C[5], al = 0.85;
      if (d === 2) col = v > 0.5 && dx < 0 ? C[5] : C[4], al = 0.75;
      if (d === 1) col = dx < 0 && v > 0.25 ? C[6] : C[5], al = 0.92;
      const gx = X - lx, gy = Y2 - ly;
      if (d === 2 && dx < -1 && v > 0.45 && gx * gx + gy * gy < 26) col = C[7], al = 1;
      g.a[i] = al;
      return col;
    });
    for (const s of [-0.62, 0.62]) {
      for (let h = 2; h < B2.H - 2; h++) {
        const hw = halfW4(h, B2), x = B2.x + s * hw * 0.9, y = B2.y - h;
        if (g.depth(x - bx, y - by) >= 3) g.set(x - bx, y - by, C[4], 0.5);
      }
    }
    const pulse = 0.5 + 0.5 * B2.c, cy = B2.y - B2.H * 0.42, rx = B2.W * 0.2, ry = B2.H * 0.2;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(B2.x - rx); x <= B2.x + rx; x++) {
        const d = ((x + 0.5 - B2.x) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d > 1 || g.depth(x - bx, y - by) < 2) continue;
        g.set(x - bx, y - by, d < 0.3 ? C[6] : d < 0.65 ? C[5] : C[4], d < 0.3 ? 0.9 : 0.6);
      }
    g.outline((x, y, nx, ny) => ny > 0 ? 0 : C[1], 0.9);
    g.draw(p2, 1, bx, by);
    p2.glow(B2.x, B2.y - B2.H * 0.45, 30 + 6 * B2.c, C[4], 0.22 + 0.12 * pulse);
    p2.glow(B2.x, B2.y - B2.H * 0.45, 11, C[6], 0.14 + 0.16 * pulse);
    for (const s of [-1, 1])
      for (const q of [0.14, 0.42, 0.78]) {
        const x = B2.x + s * halfW4(0.5, B2) * q, y = B2.y + 1, tw = 0.6 + 0.4 * Math.sin(t / D12 * TAU * 3 + q * 9 + s);
        p2.px(x, y, tw > 0.85 ? G3[3] : G3[2]);
        p2.glow(x, y, 4, G3[2], 0.4 * tw);
      }
  }
  function strand(t, off2, len2, step, lag, sway, ph, pull) {
    const pts = [], B1 = bell(t), o1 = off2(B1);
    for (let s = 0; s <= len2; s += step) {
      const B2 = bell(t - s * lag), relax = 1 - clamp(B2.c), ox = lerp(o1[0], off2(B2)[0], 0.4);
      const w = (0.3 + s * sway) * (0.55 + 0.65 * relax) * Math.sin(t / D12 * TAU * 2 - s * 0.11 + ph);
      pts.push([B2.x + ox + w + ox * s * (9e-3 * relax - 5e-3 * pull * B2.c), B2.y + o1[1] + s * (0.88 + 0.05 * B2.c)]);
    }
    return pts;
  }
  function drawTentacle(p2, C, G3, pts, back, t, i) {
    const n = pts.length;
    for (let k = 1; k < n; k++) {
      const u = k / (n - 1), [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
      const c = back ? u < 0.3 ? C[3] : u < 0.7 ? C[2] : C[1] : u < 0.2 ? C[5] : u < 0.45 ? C[4] : u < 0.78 ? C[3] : C[2];
      p2.line(x0, y0, x1, y1, c);
    }
    if (back) return;
    for (let k = 3; k < n; k += 4) {
      const tw = Math.sin(t / D12 * TAU * 2 - k * 0.5 + i * 1.7);
      if (tw < 0.3) continue;
      const [x, y] = pts[k];
      p2.px(x, y, tw > 0.8 ? G3[3] : G3[2]);
      p2.glow(x, y, 3.5, G3[2], 0.35 * tw);
    }
  }
  var ARMS = new Grid(-40, -40, 80, 100);
  function drawArms(p2, C, list, back) {
    const g = ARMS.clear(), a = back ? 0.6 : 0.88;
    for (const arm of list) {
      if (arm.back !== back) continue;
      const pts = arm.pts, n = pts.length;
      let lastRow = -1e9;
      for (let k = 1; k < n; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], m = Math.max(1, Math.ceil(Math.abs(y1 - y0) * 2));
        for (let j = 0; j < m; j++) {
          const q = j / m, x = lerp(x0, x1, q), y = lerp(y0, y1, q), u = (k - 1 + q) / (n - 1), wd = lerp(2.2, 0.6, u);
          for (let i = -Math.ceil(wd); i <= Math.ceil(wd); i++) {
            if (Math.abs(i) > wd + 0.2) continue;
            g.set(x + i, y, i < 0 ? C[back ? 4 : 6] : i > 0 ? C[back ? 2 : 4] : C[back ? 3 : 5], a);
          }
          const row = Math.floor(y);
          if (row !== lastRow && row % 3 === 0 && u < 0.85) g.set(x + (row / 3 % 2 ? -wd - 1.2 : wd + 1.2), y, C[back ? 4 : 6], a);
          lastRow = row;
        }
      }
    }
    g.draw(p2);
  }
  function draw14(p2, time, o) {
    const t = shift(time, D12, o.seed), C = fit(o.palette, 8), G3 = fit(o.glow, 4), B2 = bell(t);
    cycle(t, D12, 16, o.seed * 5 + 1, D12, (age, L, r) => {
      const x = r.range(-42, 42) + Math.sin(age * 0.8 + r.next() * 6) * 3, y = r.range(-34, 66) + age * r.range(1, 4);
      const tw = Math.sin(age * 2.2 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.35 + 0.35 * tw);
      p2.dot(x, y, tw > 0.8 ? G3[2] : C[3], a);
    });
    const tents = [], arms = [];
    for (let i = 0; i < 9; i++) {
      const r = rng(o.seed, i, 4), q = -0.88 + 1.76 * i / 8 + r.range(-0.05, 0.05), back = i % 2 === 1;
      tents.push({ back, i, pts: strand(t, (b) => [q * halfW4(0.5, b), 0.5], r.range(36, 50), 1.5, 0.022, 0.065, r.range(0, TAU), 1) });
    }
    for (let i = 0; i < 4; i++) {
      const r = rng(o.seed, i, 9), q = [-0.32, -0.1, 0.12, 0.3][i], back = i === 1 || i === 2;
      arms.push({ back, pts: strand(t, (b) => [q * b.W * 0.5, -1], r.range(20, 27), 1, 0.03, 0.06, r.range(0, TAU) + i, 0.4) });
    }
    for (let b = 0; b < 2; b++) {
      const age = wrap(t - b * BEAT - 0.05, D12);
      if (age > 0.9) continue;
      const B0 = bell(b * BEAT + 0.05), e = ease.outCubic(age / 0.9), k = 1 - age / 0.9;
      const cx = B0.x, cy = B0.y + 3 + 14 * e, rx = B0.W * 0.32 + 9 * e, ry = 1.5 + 2.5 * e;
      for (let j = 0; j < 8; j++) {
        const a = j / 8 * TAU + e * 0.8;
        p2.glow(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 5 + 3 * e, C[5], 0.14 * k);
      }
      for (let j = 0; j < 7; j++) {
        const a = j / 7 * TAU + e * 2.4 + b, x = cx + Math.cos(a) * rx * 1.05, y = cy + Math.sin(a) * ry * 1.4 - Math.cos(a * 2) * 0.6;
        if (k < 0.15 && j % 2) continue;
        p2.dot(x, y, Math.sin(a) > 0 ? G3[3] : G3[2], Math.min(1, k * 2.5));
        p2.glow(x, y, 3, G3[2], 0.3 * k);
      }
      for (let i = 0; i < 4; i++) {
        const r = rng(o.seed, b, i, 13), L = r.range(1.4, 2.2), ag = wrap(t - b * BEAT - 0.08 - i * 0.04, D12);
        if (ag > L) continue;
        const rad2 = r.range(0.6, 1.5), sx = r.sign(), x = B0.x + sx * (B0.W * 0.4 + r.range(0, 4) + ag * r.range(4, 10)), y = B0.y + 2 - (14 + 10 * rad2) * ag + 6 * Math.exp(-ag * 4);
        if (y < -33) continue;
        bubble(p2, x + Math.sin(ag * 5 + i) * 0.8, y, rad2, [G3[3], G3[3], G3[2], G3[1]], Math.min(1, ag * 6, (L - ag) * 3, (y + 33) / 6));
      }
    }
    for (const a of tents) if (a.back) drawTentacle(p2, C, G3, a.pts, true, t, a.i);
    drawArms(p2, C, arms, true);
    drawBell(p2, C, G3, B2, t);
    drawArms(p2, C, arms, false);
    for (const a of tents) if (!a.back) drawTentacle(p2, C, G3, a.pts, false, t, a.i);
    cycle(t, D12, 7, o.seed * 5 + 2, (r) => r.range(1.8, 3), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.4) : r.range(1.6, 2.6), x0 = r.range(-30, 30), y0 = r.range(10, 70), v = 20 + 13 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p2, x, y, rad2, [G3[3], G3[3], G3[2], G3[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    p2.glow(B2.x, B2.y + 6, 58, C[3], 0.14);
  }

  // pixelfx/fx/critters/snake.js
  var snake_exports = {};
  __export(snake_exports, {
    draw: () => draw15,
    drawBack: () => drawBack9,
    meta: () => meta28
  });
  var meta28 = {
    name: "Snake",
    desc: "A snake slithers along the floor, head raised: humps rise and roll back down its patterned body to the tail, dust puffs where it touches down, its forked tongue flicks.",
    tags: ["critter", "snake", "reptile", "ground", "loop"],
    size: [136, 56],
    origin: [68, 48],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#081410", "#123a1e", "#1d5e2a", "#2f8a36", "#5cb848", "#a8e070", "#e8ffc0"],
      belly: ["#4a3a14", "#b08a34", "#f0d878"],
      seed: 1
    }
  };
  var D13 = meta28.duration;
  var HEAD = 30;
  var LEN = 70;
  var GRID11 = new Grid(-44, -24, 88, 26);
  var SWARM4 = new Swarm();
  var TONGUE2 = hex("#e8304a");
  var DUST3 = hex("#8a7f92");
  var K = TAU / 30;
  var W2 = TAU * 2 / D13;
  function lift3(u, t) {
    const wave = Math.max(0, Math.sin(K * u - W2 * t)) ** 0.85, env = smooth(8, 18, u) * (1 - smooth(LEN - 14, LEN - 2, u));
    const neck = u < 12 ? 6 * (1 - u / 12) ** 2 : 0;
    return 7 * wave * env + neck;
  }
  var radius = (u) => u < 6 ? 3.3 : lerp(3.4, 0.6, ((u - 6) / (LEN - 6)) ** 1.3);
  var bob = (t) => 0.8 * Math.sin(W2 * t);
  function tongue2(t) {
    for (const t0 of [0.3, 1.5]) {
      const k = (t - t0) / 0.5;
      if (k >= 0 && k < 1) return Math.max(0, Math.sin(k * Math.PI * 3)) ** 0.6;
    }
    return 0;
  }
  function snake(g, C, B2, t) {
    g.clear();
    const hb = bob(t);
    for (let u = LEN; u >= 2; u -= 0.5) {
      const x = HEAD - u, r0 = radius(u), cy = -r0 - lift3(u, t) + (u < 12 ? hb * (1 - u / 12) : 0), hump = lift3(u, t);
      const slope = lift3(u + 0.5, t) - lift3(u - 0.5, t), r = r0 * Math.sqrt(1 + slope * slope);
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        const v = (y + 0.5 - cy) / r;
        if (Math.abs(v) > 1) continue;
        let c = v < -0.5 ? C[4] : v < 0.1 ? C[3] : v < 0.45 ? C[2] : v < 0.8 ? B2[1] : B2[0];
        const dm = Math.abs((u + 2) % 7 - 3.5) / 3.5 + Math.abs(v + 0.25) / 0.55;
        if (dm < 0.85 && v < 0.35 && u > 4) c = dm < 0.5 ? C[1] : C[2];
        if (v < -0.62 && hump > 4.5 && dm >= 0.85) c = hump > 6 ? C[6] : C[5];
        if (v > 0.45 && v < 0.8 && Math.floor(u) % 3 === 0) c = B2[2];
        g.set(x, y, c);
      }
    }
    const hx = HEAD + 2, hy = -9.5 + hb;
    g.shade(hx - 5, hy - 4, hx + 6, hy + 4, (x, y) => {
      const dx = (x - hx) / (x > hx ? 5.6 : 4.6), dy = (y - hy) / (3.6 - Math.max(0, x - hx) * 0.18);
      if (dx * dx + dy * dy > 1) return 0;
      if (dy > 0.55) return B2[1];
      return dy < -0.3 ? dx < 0.3 ? C[5] : C[4] : C[3];
    });
    g.line(hx - 1, hy + 1.5, hx + 5, hy + 1.2, C[1]);
    g.set(hx + 1, hy - 2, C[0]);
    g.set(hx + 2, hy - 2, B2[2]);
    g.set(hx + 1, hy - 1, B2[2]);
    g.set(hx + 2, hy - 1, C[0]);
    g.set(hx + 1, hy - 3, C[6]);
    g.set(hx + 5, hy - 1, C[1]);
    g.outline(C[0]);
  }
  function draw15(p2, time, o) {
    const t = shift(time, D13, o.seed), C = fit(o.palette, 7), B2 = fit(o.belly, 3), hb = bob(t);
    const e = tongue2(t), tx = HEAD + 7.5, ty = -8.2 + hb;
    if (e > 0.05) {
      const L = 7 * e, wig = Math.sin(t * 60) * 0.6 * e;
      p2.line(tx, ty, tx + L, ty + wig, TONGUE2);
      if (L > 3) p2.px(tx + L + 1, ty + wig - 1, TONGUE2), p2.px(tx + L + 1, ty + wig + 1, TONGUE2);
    }
    const g = GRID11;
    snake(g, C, B2, t);
    g.draw(p2);
    const sw = SWARM4.begin(t);
    cycle(t, D13, 26, o.seed * 7 + 1, (r) => r.range(0.6, 1.1), (age, L, r) => {
      const born = wrap(t - age, D13), m = r.int(0, 2), u = (Math.PI + W2 * born + m * TAU) / K;
      if (u < 18 || u > LEN - 10) return;
      const x = HEAD - u + r.range(-2, 2) - r.range(6, 16) * age;
      sw.add(P.SMOKE, x, -0.5 - age * r.range(3, 8), 0, 0, age, L, DUST3, r.range(1.8, 3.4));
    });
    sw.draw(p2);
    p2.glow(HEAD + 3.5, -11 + hb, 4, B2[2], 0.35);
  }
  function drawBack9(p2, time, o) {
    const t = shift(time, D13, o.seed), C = fit(o.palette, 7);
    for (let u = 2; u <= LEN; u += 2) {
      const h = lift3(u, t), r = radius(u);
      shadow(p2, HEAD - u, -0.2, 2.2 + r * 0.4, 1.2, C[0], 0.5 * (1 - clamp(h / 10)) + 0.1);
    }
    shadow(p2, HEAD + 2, -0.2, 5, 1.2, C[0], 0.35);
  }

  // js/pixelfxCreatures.js
  var CREATURE_MODULES = { slime: slime_exports, frog: frog_exports, bat: bat_exports, bird: bird_exports, butterfly: butterfly_exports, "flying-skull": flying_skull_exports, ghost: ghost_exports, wisp: wisp_exports, eyeball: eyeball_exports, jellyfish: jellyfish_exports, snake: snake_exports, "spirit-flame": wisp_exports, "arcane-orb": eyeball_exports };
  var frames = /* @__PURE__ */ new Map();
  var gelFrames = /* @__PURE__ */ new Map();
  var frame2 = createFrame(160, 160, -80, -140);
  function originalSurface(type, t) {
    const mod = CREATURE_MODULES[type] || slime_exports, slot = Math.floor(t % mod.meta.duration * 24), key2 = type + ":" + slot;
    if (frames.has(key2)) return frames.get(key2);
    clearFrame(frame2);
    const fx = createFx(mod, { seed: 1 });
    fx.update(slot / 24);
    fx.draw(frame2);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 160;
    const c = cv.getContext("2d"), img = c.createImageData(160, 160);
    composite(frame2, img.data);
    c.putImageData(img, 0, 0);
    if (frames.size >= 384) frames.delete(frames.keys().next().value);
    frames.set(key2, cv);
    return cv;
  }
  var clamp2 = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  function gelSample(x, y, t, pose3 = null) {
    const P2 = pose3 || pose(t, 24), v = (P2.by - 1 - y) / P2.H, hw = halfW2(v, P2), cx = P2.lean * v * P2.H;
    if (hw <= 0 || Math.abs(x - cx) > hw) return null;
    const nx = (x - cx) / hw, ny = clamp2((v - 0.4) * 1.35, -0.8, 0.8), nz = Math.sqrt(Math.max(0, 1 - nx * nx)) * Math.sqrt(1 - ny * ny);
    const diffuse = clamp2(-nx * 0.38 + ny * 0.46 + nz * 0.72), spec = Math.pow(clamp2(-nx * 0.32 + ny * 0.38 + nz * 0.87), 40) * 0.62;
    const transmission = Math.pow(1 - nz, 3) * 0.24, pool = Math.exp(-(((v - 0.12) / 0.11) ** 2)) * 0.17;
    const veins2 = (Math.sin(x * 1.3 + y * 0.8 + Math.sin(y * 0.7 + t) * 2) + Math.sin(x * 0.7 - y * 1.1)) * 1.1;
    const grain = Math.sin(x * 93.7 + y * 59.1) * 43758.5 % 1;
    let r = 24 + diffuse * 69 + spec * 150 + transmission * 95 + veins2, g = 66 + diffuse * 94 + spec * 120 + pool * 150 + transmission * 75, b = 39 + diffuse * 43 + spec * 110 + transmission * 71;
    for (let i = 0; i < 5; i++) {
      const bx = Math.sin(i * 7.3) * P2.W * 0.24, by = P2.by - P2.H * (0.2 + (t * 0.11 + i * 0.17) % 0.65), d = Math.hypot(x - bx, y - by), rad2 = 0.6 + i % 3 * 0.4;
      if (d < rad2 + 0.2) {
        const ring = Math.exp(-(((d - rad2) / 0.2) ** 2));
        r += ring * 38;
        g += ring * 55;
        b += ring * 46;
      }
    }
    const edge = clamp2((hw - Math.abs(x - cx)) * 4) * clamp2(v * P2.H * 4) * clamp2((1 - v) * P2.H * 4);
    return [clamp2(r + grain * 1.2, 0, 255), clamp2(g + grain * 1.2, 0, 255), clamp2(b, 0, 255), Math.round(edge * 242)];
  }
  function gelSurface(t) {
    const slot = Math.floor(t % meta18.duration * 24), key2 = slot;
    if (gelFrames.has(key2)) return gelFrames.get(key2);
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 352;
    const c = cv.getContext("2d"), img = c.createImageData(cv.width, cv.height), tt = slot / 24;
    const pose3 = pose(tt, 24), minY = Math.max(0, Math.floor((80 + pose3.by - 2 - pose3.H) * 4)), maxY = Math.min(cv.height, Math.ceil((80 + pose3.by) * 4)), minX = Math.max(0, Math.floor((32 - pose3.W * 0.7) * 4)), maxX = Math.min(cv.width, Math.ceil((32 + pose3.W * 0.7) * 4));
    for (let py = minY; py < maxY; py++) for (let px = minX; px < maxX; px++) {
      const col = gelSample(px / 4 - 32, py / 4 - 80, tt, pose3);
      if (col) {
        const i = (py * cv.width + px) * 4;
        img.data.set(col, i);
      }
    }
    c.putImageData(img, 0, 0);
    const P2 = pose(tt, 24), ey = P2.by - 1 - P2.H * 0.47, ex = Math.max(3, P2.W * 0.16), shut = P2.age < 0.16 && P2.q < 0, blink = tt > 0.22 && tt < 0.29;
    c.save();
    c.scale(4, 4);
    c.translate(32, 80);
    for (const s of [-1, 1]) {
      c.fillStyle = "#253f29";
      c.beginPath();
      c.ellipse(s * ex, ey, 1.15, shut || blink ? 0.35 : 2.15, 0, 0, Math.PI * 2);
      c.fill();
      if (!shut && !blink) {
        c.fillStyle = "#e5eed1";
        c.beginPath();
        c.ellipse(s * ex - 0.35, ey - 0.9, 0.35, 0.55, 0, 0, 6.29);
        c.fill();
      }
    }
    c.strokeStyle = "#314f2e";
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(-1.4, P2.by - 1 - P2.H * 0.3);
    c.quadraticCurveTo(0, P2.by + 1 - P2.H * 0.3, 1.4, P2.by - 1 - P2.H * 0.3);
    c.stroke();
    c.restore();
    gelFrames.set(key2, cv);
    return cv;
  }
  function drawPixelFXCreature(c, x, y, type, t, o = {}) {
    const mod = CREATURE_MODULES[type] || slime_exports, phase = ((t + (o.seed || 0) * 0.618) % mod.meta.duration + mod.meta.duration) % mod.meta.duration;
    const scale2 = o.scale ?? (o.isBoss ? 1.8 : 1.05);
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    c.translate(x, y);
    c.scale(o.flip ? -scale2 : scale2, scale2);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    if (o.hitFlash > 0) c.filter = "brightness(1.6)";
    c.drawImage(originalSurface(type, phase), -80, -140, 160, 160);
    if (type === "slime") c.drawImage(gelSurface(phase), -32, -80, 64, 88);
    c.restore();
  }

  // js/hdCreatures.js
  var TAU2 = Math.PI * 2;
  function material(c, x, y, r, light, base, dark) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 0.1, x, y, r);
    g.addColorStop(0, light);
    g.addColorStop(0.65, base);
    g.addColorStop(1, dark);
    return g;
  }
  function ellipse(c, x, y, rx, ry, fill, stroke4 = "#243b43", w = 0.7) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU2);
    c.fillStyle = fill;
    c.fill();
    if (stroke4) {
      c.strokeStyle = stroke4;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function shape(c, fill, fn, stroke4 = "#243b43", w = 0.7) {
    c.beginPath();
    fn();
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (stroke4) {
      c.strokeStyle = stroke4;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function eyes(c, x, y, color = "#e7d390", gap = 4, blink = false) {
    for (const dx of [-gap, gap]) {
      ellipse(c, x + dx, y, 2, blink ? 0.4 : 2.7, "#fff6dc", "#324844", 0.4);
      if (!blink) {
        ellipse(c, x + dx + 0.6, y + 0.2, 1, 1.9, color, null);
        ellipse(c, x + dx + 0.8, y + 0.3, 0.45, 1.4, "#173139", null);
        ellipse(c, x + dx + 0.2, y - 0.7, 0.5, 0.7, "#ffffff", null);
      }
    }
  }
  function drawHDCreature(c, x, y, type, t = 0, o = {}) {
    if (CREATURE_MODULES[type]) return drawPixelFXCreature(c, x, y, type, t, o);
    const boss = !!o.isBoss, s = o.scale ?? (boss ? 1.8 : 1), phase = t * 3 + (o.seed || 0) * 0.2, bob2 = Math.sin(phase) * 1.5;
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    c.translate(x, y);
    c.scale(o.flip ? -s : s, s);
    c.translate(0, bob2);
    c.lineCap = "round";
    c.lineJoin = "round";
    if (o.hitFlash > 0) c.filter = "brightness(1.6)";
    const green2 = material(c, -2, -13, 18, "#d2f3af", "#60b986", "#2d7669"), blue2 = material(c, -2, -15, 21, "#d6f9ef", "#74b7c8", "#4b7399");
    if (type === "slime") {
      const squash = Math.sin(phase * 2) * 0.07;
      c.save();
      c.scale(1 + squash, 1 - squash);
      shape(c, green2, () => {
        c.moveTo(-15, 0);
        c.bezierCurveTo(-20, -7, -12, -24, 0, -23);
        c.bezierCurveTo(13, -24, 19, -7, 15, 0);
        c.quadraticCurveTo(0, 4, -15, 0);
      });
      ellipse(c, -6, -16, 4, 2, "#e8ffdb99", null);
      eyes(c, 3, -10, "#46866b", 4);
      c.strokeStyle = "#3e856c";
      c.beginPath();
      c.arc(3, -4, 3, 0, Math.PI);
      c.stroke();
      for (let i = 0; i < 5; i++) ellipse(c, -10 + i * 5, -4, 1, 0.6, "#c6ecc499", null);
      c.restore();
    } else if (type === "frog") {
      ellipse(c, -9, -3, 7, 4, green2);
      ellipse(c, 9, -3, 7, 4, green2);
      ellipse(c, 0, -10, 12, 9, green2);
      ellipse(c, 2, -8, 8, 5, "#ddd19d");
      ellipse(c, 0, -20, 13, 8, green2);
      for (const ex of [-7, 7]) ellipse(c, ex, -25, 5, 5, green2);
      eyes(c, 0, -25, "#bb9e4e", 7);
      c.strokeStyle = "#386a57";
      c.beginPath();
      c.moveTo(-8, -17);
      c.quadraticCurveTo(0, -13, 8, -17);
      c.stroke();
    } else if (["ghost", "wisp", "spirit-flame", "arcane-orb"].includes(type)) {
      if (type === "arcane-orb") {
        c.save();
        c.translate(0, -21);
        c.rotate(t);
        c.strokeStyle = "#bca5e7";
        for (let i = 0; i < 3; i++) {
          c.rotate(TAU2 / 3);
          c.beginPath();
          c.ellipse(0, 0, 21, 8, 0.4, 0, TAU2);
          c.stroke();
        }
        ellipse(c, 0, 0, 8, 8, blue2);
        c.restore();
      } else {
        const isFire = type !== "ghost";
        shape(c, isFire ? material(c, 0, -16, 26, "#f2ffde", "#7fd8d6", "#467ca6") : blue2, () => {
          c.moveTo(-11, 0);
          c.bezierCurveTo(-17, -15, -6, -27, 3, -32);
          c.quadraticCurveTo(0, -21, 11, -17);
          c.quadraticCurveTo(20, -5, 10, 1);
          for (let i = 0; i < 4; i++) c.quadraticCurveTo(7 - i * 5, -4 + Math.sin(phase + i) * 2, 5 - i * 5, 2);
        });
        if (!isFire) eyes(c, 2, -15, "#657f9d", 4);
        else ellipse(c, 0, -12, 3, 8, "#edfff4bb", null);
      }
    } else if (type === "flying-skull") {
      for (let i = 0; i < 5; i++) {
        const xx = -9 + i * 4, h = 12 + Math.sin(phase * 2 + i) * 7;
        shape(c, material(c, xx, -29, 22, "#fff3be", "#f9b455", "#c9664d"), () => {
          c.moveTo(xx - 5, -24);
          c.quadraticCurveTo(xx - 8, -33, xx - 2, -40 - h * 0.5);
          c.quadraticCurveTo(xx + 2, -32, xx + 5, -25);
        });
      }
      const bone = material(c, -2, -13, 17, "#fff7de", "#d1c6a6", "#8f9285");
      shape(c, bone, () => {
        c.moveTo(-10, -6);
        c.bezierCurveTo(-18, -24, -8, -32, 5, -28);
        c.bezierCurveTo(18, -26, 16, -11, 10, -6);
        c.lineTo(6, 0);
        c.lineTo(-6, 0);
      });
      for (const xx of [-5, 6]) {
        ellipse(c, xx, -15, 4.2, 4.6, "#354754");
        ellipse(c, xx + 1, -15, 1.5, 2.2, "#e8bb7c", null);
      }
      shape(c, "#53616a", () => {
        c.moveTo(0, -10);
        c.lineTo(-2, -6);
        c.lineTo(2, -6);
      });
      for (let i = -2; i <= 2; i++) {
        c.strokeStyle = "#68736e";
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(i * 2.5, -3);
        c.lineTo(i * 2.5, 0.2);
        c.stroke();
      }
      c.strokeStyle = "#8d9b90";
      c.beginPath();
      c.moveTo(0, -27);
      c.lineTo(2, -23);
      c.lineTo(-1, -20);
      c.stroke();
    } else if (["bat", "butterfly", "bird", "phoenix"].includes(type)) {
      const flap = Math.sin(phase * 4) * 10, butterfly2 = type === "butterfly", fire = type === "phoenix";
      for (const side of [-1, 1]) {
        const wing2 = material(c, side * 10, -15, 27, fire ? "#ffe0a0" : butterfly2 ? "#d8c7ef" : "#b2b4d7", fire ? "#d99261" : butterfly2 ? "#8874b2" : "#73799b", "#3d5267");
        shape(c, wing2, () => {
          c.moveTo(0, -11);
          c.quadraticCurveTo(side * 9, -32 - flap, side * 25, -22 - flap);
          c.quadraticCurveTo(side * 21, -15 - flap * 0.5, side * 19, -5);
          c.quadraticCurveTo(side * 11, -14, side * 6, -5);
        });
        c.strokeStyle = "#ebe5db66";
        c.lineWidth = 0.45;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(0, -12);
          c.lineTo(side * (10 + i * 5), -15 - flap * 0.6 + i * 2);
          c.stroke();
        }
        if (butterfly2) ellipse(c, side * 14, -15 - flap * 0.5, 4, 3, "#d9c5a5");
      }
      ellipse(c, 0, -12, 5, 8, blue2);
      eyes(c, 0, -17, "#e7d390", 2);
      if (type === "bird" || fire) shape(c, "#e4b26c", () => {
        c.moveTo(4, -15);
        c.lineTo(11, -12);
        c.lineTo(4, -10);
      });
    } else if (type === "eyeball") {
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = "#a480a1";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-2, -2);
        c.bezierCurveTo(-15 + i * 5, 5, -5 + i * 5, 9, -10 + i * 4, 15 + Math.sin(phase + i) * 4);
        c.stroke();
      }
      ellipse(c, 0, -14, 14, 13, material(c, -3, -17, 18, "#fff7ec", "#e1d8d1", "#9b9eaf"));
      ellipse(c, 5, -14, 7, 8, green2);
      for (let i = 0; i < 18; i++) {
        const a = i * TAU2 / 18;
        c.strokeStyle = "#4f8c83";
        c.lineWidth = 0.4;
        c.beginPath();
        c.moveTo(5 + Math.cos(a) * 3, -14 + Math.sin(a) * 3);
        c.lineTo(5 + Math.cos(a) * 6, -14 + Math.sin(a) * 7);
        c.stroke();
      }
      ellipse(c, 6, -14, 3, 5, "#1c3743", null);
      ellipse(c, 3, -18, 2, 2, "#ffffff", null);
    } else if (type === "jellyfish") {
      for (let i = 0; i < 9; i++) {
        c.strokeStyle = i % 2 ? "#9abde0" : "#d4e2ec";
        c.lineWidth = i % 3 ? 0.6 : 1.3;
        c.beginPath();
        const xx = -11 + i * 2.7;
        c.moveTo(xx, -10);
        c.bezierCurveTo(xx + Math.sin(phase + i) * 8, 3, xx - 6, 14, xx + Math.sin(phase * 2 + i) * 6, 22);
        c.stroke();
      }
      shape(c, material(c, -2, -24, 23, "#f6e8ff", "#b29dd6", "#6e8cb9"), () => {
        c.moveTo(-17, -10);
        c.bezierCurveTo(-18, -35, 17, -35, 17, -10);
        c.quadraticCurveTo(0, -3, -17, -10);
      });
      ellipse(c, -5, -23, 5, 2, "#ffffff88", null);
    } else if (type === "snake" || type === "dragon") {
      const dragon = type === "dragon";
      for (let i = 0; i < 9; i++) {
        const xx = -27 + i * 6, yy = -5 + Math.sin(phase + i * 0.6) * 4;
        ellipse(c, xx, yy, 6, dragon ? 6 : 4, green2);
        if (dragon) shape(c, "#d9c992", () => {
          c.moveTo(xx - 2, yy - 5);
          c.lineTo(xx, yy - 11);
          c.lineTo(xx + 2, yy - 5);
        });
      }
      ellipse(c, 25, -8, dragon ? 11 : 8, 6, green2);
      eyes(c, 26, -10, "#bcba7d", 3);
      if (dragon) {
        c.strokeStyle = "#d7c995";
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(22 + side * 3, -12);
          c.quadraticCurveTo(17 + side * 8, -22, 20 + side * 7, -24);
          c.stroke();
        }
      }
      c.strokeStyle = "#c58b99";
      c.beginPath();
      c.moveTo(33, -7);
      c.lineTo(39, -6);
      c.stroke();
    } else if (["lion", "shark", "whale", "eagle"].includes(type)) {
      if (type === "eagle") {
        drawHDCreature(c, 0, 3, "bird", t, { scale: 1.4 });
      } else if (type === "lion") {
        const fur = material(c, -4, -14, 30, "#eed6a2", "#c5a06d", "#8b7862");
        for (const xx of [-16, 12]) {
          c.strokeStyle = "#7c7161";
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(xx, -11);
          c.lineTo(xx + Math.sin(phase * 3) * 3, 0);
          c.stroke();
        }
        ellipse(c, -2, -15, 22, 10, fur);
        ellipse(c, 18, -21, 14, 15, material(c, 15, -25, 19, "#d7b17e", "#9d7958", "#665e53"));
        ellipse(c, 21, -22, 8, 9, fur);
        eyes(c, 24, -24, "#927b57", 3);
        ellipse(c, 26, -17, 5, 3, "#e0c49a");
        c.strokeStyle = "#7b705e";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-22, -18);
        c.quadraticCurveTo(-38, -30, -29, -34);
        c.stroke();
      } else {
        const whale = type === "whale";
        ellipse(c, 0, -15, 29, whale ? 14 : 11, blue2);
        ellipse(c, 3, -10, 22, 5, "#d4ece8", null);
        shape(c, "#6b9eb0", () => {
          c.moveTo(-23, -15);
          c.lineTo(-40, -28);
          c.lineTo(-35, -15);
          c.lineTo(-40, -3);
        });
        eyes(c, 20, -19, "#7194a4", 2);
        if (!whale) shape(c, "#568697", () => {
          c.moveTo(-8, -23);
          c.lineTo(-10, -37);
          c.lineTo(7, -24);
        });
        else {
          c.strokeStyle = "#b7ecef";
          c.lineWidth = 1.7;
          c.beginPath();
          c.moveTo(14, -27);
          c.bezierCurveTo(8, -44, 16, -48, 22, -43);
          c.stroke();
        }
      }
    } else {
      const fox = type === "fox", hound = type === "hound", fur = material(c, -3, -9, 20, fox ? "#f1d6d3" : hound ? "#ddc9a0" : "#92a5bb", fox ? "#b87f98" : hound ? "#a48c6b" : "#485d78", fox ? "#745d7e" : "#273e54");
      for (let i = 0; i < (fox ? 6 : 1); i++) {
        c.strokeStyle = fox ? "#d4a7bb" : "#526b83";
        c.lineWidth = fox ? 5 : 3;
        c.beginPath();
        c.moveTo(-8, -4);
        c.bezierCurveTo(-23 - i, -3 - i * 2, -21 - i, -20 - i * 2, -15 - i, -17 - i * 2 + Math.sin(phase + i) * 3);
        c.stroke();
      }
      ellipse(c, -2, -5, 11, 8, fur);
      for (const xx of [-6, 5]) ellipse(c, xx, 1, 3, 3, fur);
      ellipse(c, 6, -15, hound ? 10 : 8, 8, fur);
      for (const side of [-1, 1]) shape(c, fur, () => {
        c.moveTo(6 + side * 5, -19);
        c.lineTo(6 + side * 8, -29);
        c.lineTo(6 + side * 1, -23);
      });
      eyes(c, 7, -15, "#dbcc8e", 3, t % 4 > 3.87);
      ellipse(c, 8, -10, 1.3, 0.8, "#d3a5b3", null);
      c.strokeStyle = "#abb9c5";
      c.lineWidth = 0.35;
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(8 + side * 2, -9);
        c.lineTo(8 + side * 9, -11 + i * 2);
        c.stroke();
      }
      if (type === "cat") {
        ellipse(c, 5, -23, 14, 2.5, "#31465c");
        shape(c, "#34485d", () => {
          c.moveTo(-2, -24);
          c.quadraticCurveTo(1, -31, -3, -35);
          c.quadraticCurveTo(8, -32, 12, -24);
        });
        c.strokeStyle = "#d9c48b";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, -25);
        c.lineTo(10, -25);
        c.stroke();
      }
    }
    c.restore();
  }
  function petSpecies(pet) {
    return { meo_den: "cat", coc_vang: "frog", doi_tinh: "bat", linh_cau: "hound", tieu_long: "dragon", ho_ly_tinh: "fox", phuong_hoang: "phoenix", co_long: "dragon" }[pet.id] || "wisp";
  }
  function drawHDMount(c, x, y, flip, id, t) {
    const type = { su_tu: "lion", dai_bang: "eagle", ca_map: "shark", ca_voi: "whale", rong_xanh: "dragon" }[id];
    if (type) drawHDCreature(c, x, y, type, t, { flip, scale: 1.05 });
  }

  // js/animeVillage.js
  var INK3 = "#39465b";
  var TAU3 = Math.PI * 2;
  function p(c, pts, col, line = INK3, w = 0.55) {
    c.beginPath();
    pts.forEach((a, i) => {
      if (!i) c.moveTo(a[0], a[1]);
      else if (a.length === 4) c.quadraticCurveTo(...a);
      else if (a.length === 6) c.bezierCurveTo(...a);
      else c.lineTo(...a);
    });
    c.closePath();
    c.fillStyle = col;
    c.fill();
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function stroke2(c, pts, col, w = 0.4) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function roof(c, x, y, w, h, red2 = false) {
    const base = red2 ? "#b95d51" : "#38778a", light = red2 ? "#e8a171" : "#8dc1c2", dark = red2 ? "#703c4c" : "#325166";
    p(c, [[x - w * 0.55, y + 3], [x - w * 0.39, y - h * 0.2], [x - w * 0.18, y - h * 0.66], [x, y - h], [x + w * 0.2, y - h * 0.6], [x + w * 0.42, y - h * 0.15], [x + w * 0.56, y + 1], [x + w * 0.48, y + 7], [x - w * 0.48, y + 8]], dark);
    p(c, [[x - w * 0.55, y], [x - w * 0.3, y - h * 0.26], [x, y - h], [x + w * 0.3, y - h * 0.27], [x + w * 0.55, y], [x + w * 0.3, y + 3], [x, y + 1], [x - w * 0.3, y + 4]], base);
    for (let row = 1; row <= 5; row++) {
      const t = row / 6, yy = y - h * (1 - t) * (1 - t), span = w * 0.5 * t;
      const pts = [[x - span, yy + 2], [x, yy - 1], [x + span, yy + 1]];
      stroke2(c, pts, light, 0.5);
      stroke2(c, pts.map(([a, b]) => [a, b + 1]), dark, 0.45);
    }
    for (let i = -5; i <= 5; i++) {
      const end = x + i * w * 0.047;
      c.strokeStyle = dark;
      c.lineWidth = 0.3;
      c.beginPath();
      c.moveTo(x + i * 0.2, y - h + 2);
      c.quadraticCurveTo(x + i * w * 0.02, y - h * 0.4, end, y + 2);
      c.stroke();
    }
    stroke2(c, [[x - w * 0.55, y], [x - w * 0.3, y + 4], [x, y + 1], [x + w * 0.3, y + 3], [x + w * 0.55, y]], "#d2c3a2", 1);
  }
  function window2(c, x, y, w = 7, h = 13) {
    p(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], "#516d7f", INK3, 0.35);
    p(c, [[x + 0.7, y + 0.7], [x + w - 0.7, y + 0.7], [x + w - 0.7, y + h * 0.4], [x + 0.7, y + h * 0.65]], "#b6d8d3", null);
    stroke2(c, [[x + w * 0.5, y], [x + w * 0.5, y + h]], "#d5bc90", 0.65);
    stroke2(c, [[x, y + h * 0.5], [x + w, y + h * 0.5]], "#d5bc90", 0.65);
  }
  function banner(c, x, y, w, h) {
    p(c, [[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + w * 0.55, y + h - 3], [x + 1, y + h]], "#b84250", "#653b4e", 0.45);
    p(c, [[x + 1, y + 1], [x + 3, y + 1], [x + 2, y + h - 1], [x + 1, y + h]], "#e3746d", null);
    c.strokeStyle = "#f3dcaa";
    c.lineWidth = 0.55;
    c.beginPath();
    c.ellipse(x + w * 0.5, y + h * 0.43, w * 0.26, w * 0.32, 0.3, 0, TAU3);
    c.stroke();
    stroke2(c, [[x + w * 0.5, y + h * 0.24], [x + w * 0.72, y + h * 0.45], [x + w * 0.5, y + h * 0.6], [x + w * 0.3, y + h * 0.4], [x + w * 0.5, y + h * 0.24]], "#f7e5bc", 0.55);
    stroke2(c, [[x - 1, y], [x + w + 2, y + 1]], "#6b5140", 1.1);
  }
  function tower(c, x, y, w, h, red2 = false) {
    const g = c.createLinearGradient(x - w * 0.5, 0, x + w * 0.5, 0);
    g.addColorStop(0, "#87a5a6");
    g.addColorStop(0.3, "#f4e5bf");
    g.addColorStop(0.65, "#dfd6b8");
    g.addColorStop(1, "#879da5");
    p(c, [[x - w * 0.42, y], [x - w * 0.5, y - h + 8], [x - w * 0.34, y - h - 2], [x + w * 0.33, y - h - 2], [x + w * 0.5, y - h + 8], [x + w * 0.42, y]], g, "#667e8a", 0.4);
    for (let row = 1; row < 4; row++) for (let j = -1; j <= 1; j++) window2(c, x + j * w * 0.25 - 2.4, y - h + row * h * 0.21, 4.8, 8);
    for (let row = 1; row < 6; row++) stroke2(c, [[x - w * 0.46, y - h + row * h / 6], [x + w * 0.46, y - h + row * h / 6]], "#c4b59b", 0.3);
    roof(c, x, y - h + 5, w * 1.2, h * 0.2, red2);
    roof(c, x, y - h * 0.52, w * 1.08, h * 0.16, red2);
    if (w > 35) banner(c, x + w * 0.23, y - h * 0.43, 8, 23);
  }
  function drawAnimeSkyline(c, reg) {
    if (!["city", "village", "temple", "citadel", "gate", "cham"].includes(reg.biome)) return;
    c.save();
    c.globalAlpha = reg.night ? 0.44 : 0.72;
    for (const [x, w, h, red2] of [[28, 44, 98, false], [126, 36, 83, true], [224, 52, 120, false], [349, 42, 89, true], [466, 49, 116, false], [586, 38, 78, true]]) tower(c, x, 290, w, h, red2);
    c.restore();
  }
  function drawAnimeDojo(c, y) {
    c.save();
    c.translate(153, y);
    p(c, [[-48, 0], [-44, -7], [39, -7], [48, 0], [48, 5], [-48, 5]], "#76877f");
    p(c, [[-39, -4], [-39, -57], [27, -57], [36, -5]], "#f0dbaf");
    p(c, [[27, -57], [43, -51], [43, -4], [36, -5]], "#a68f7a");
    p(c, [[-39, -57], [-39, -50], [27, -50], [27, -57]], "#b59879", null);
    for (const x of [-38, -12, 13, 30]) {
      p(c, [[x, -54], [x + 3, -54], [x + 3, -5], [x, -5]], "#765243");
      stroke2(c, [[x + 0.8, -50], [x + 0.8, -7]], "#b28b62", 0.4);
    }
    p(c, [[-38, -31], [31, -31], [31, -28], [-38, -28]], "#765243");
    roof(c, 0, -52, 104, 28, false);
    p(c, [[-16, -72], [-16, -88], [13, -88], [16, -72]], "#dfd3b0");
    window2(c, -6, -85, 10, 10);
    roof(c, -1, -86, 42, 13, true);
    p(c, [[-14, -48], [13, -48], [13, -39], [-14, -39]], "#6a4c3f");
    stroke2(c, [[-12, -46], [11, -46]], "#d7bd83", 0.4);
    c.fillStyle = "#f3dca1";
    c.font = "bold 4px serif";
    c.textAlign = "center";
    c.fillText("L\xC0NG PH\xD9 TH\u1EE6Y", -0.5, -42.1);
    p(c, [[-8, -27], [11, -27], [11, -5], [-8, -5]], "#483e3e");
    for (let i = 0; i < 5; i++) stroke2(c, [[-6 + i * 3.5, -25], [-6 + i * 3.5, -7]], "#b8956e", 0.65);
    stroke2(c, [[-7, -20], [10, -20]], "#b8956e", 0.6);
    stroke2(c, [[-7, -13], [10, -13]], "#b8956e", 0.6);
    window2(c, -31, -45, 13, 13);
    window2(c, 17, -45, 11, 13);
    for (const yy of [-4, -1, 2]) p(c, [[-15, yy], [18, yy], [21, yy + 2], [-17, yy + 2]], "#acaa92", INK3, 0.25);
    banner(c, -46, -47, 10, 29);
    banner(c, 34, -46, 8, 25);
    for (const x of [-32, 27]) {
      stroke2(c, [[x, -51], [x, -43]], "#5f4c3d", 0.6);
      c.fillStyle = "#eab16d";
      c.beginPath();
      c.ellipse(x, -38, 3.3, 5.2, 0, 0, TAU3);
      c.fill();
      stroke2(c, [[x, -43], [x, -33]], "#f7d798", 0.6);
      stroke2(c, [[x - 2, -42], [x + 2, -42]], "#775249", 0.8);
      stroke2(c, [[x - 2, -34], [x + 2, -34]], "#775249", 0.8);
      stroke2(c, [[x, -33], [x, -29]], "#bf6357", 0.6);
    }
    c.restore();
  }

  // js/lushLandscape.js
  var textures = /* @__PURE__ */ new Map();
  var noise3 = (x, y, s = 1) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function polygon(c, p2, col) {
    c.fillStyle = col;
    c.beginPath();
    p2.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    c.fill();
  }
  var foliage = { mystic: ["#153740", "#224b50", "#2f5c5d", "#47736b", "#70958a", "#98b2a0", "#c0cdb0"], green: ["#1c3d42", "#29564b", "#387553", "#529553", "#79b856", "#a3cf68", "#d0e78c"], pink: ["#393c57", "#60516c", "#88638d", "#b17fae", "#d198c9", "#edbadc", "#f9d9e7"], ice: ["#213c54", "#285976", "#2b83a1", "#3ba8c5", "#71cde0", "#a4e7ec", "#dcfcf4"] };
  function treeTexture(theme, seed) {
    const key2 = `hd-tree:${theme}:${seed}`;
    if (textures.has(key2)) return textures.get(key2);
    const cv = canvas(576, 624), c = cv.getContext("2d");
    c.scale(4, 4);
    const bark = c.createLinearGradient(56, 0, 88, 0);
    bark.addColorStop(0, "#455d61");
    bark.addColorStop(0.4, "#9c9384");
    bark.addColorStop(1, "#4d6265");
    c.fillStyle = bark;
    c.strokeStyle = "#354e53";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(58, 154);
    c.bezierCurveTo(75, 130, 68, 111, 62, 77);
    c.lineTo(75, 65);
    c.bezierCurveTo(70, 110, 76, 138, 93, 154);
    c.quadraticCurveTo(74, 146, 58, 154);
    c.fill();
    c.stroke();
    for (const [x, y] of [[30, 55], [107, 43], [46, 30], [112, 75]]) {
      c.lineWidth = 4;
      c.strokeStyle = "#617572";
      c.beginPath();
      c.moveTo(71, 115);
      c.quadraticCurveTo(65, 80, x, y);
      c.stroke();
      c.lineWidth = 0.8;
      c.strokeStyle = "#abb3a0";
      c.stroke();
    }
    const cols = foliage[theme] || foliage.green, centers = [[34, 60, 28, 22], [59, 37, 31, 27], [91, 36, 30, 26], [111, 61, 25, 24], [73, 65, 41, 28]];
    for (let i = 0; i < 30; i++) {
      const x = 12 + noise3(i, 21, seed) * 118, y = 17 + noise3(i, 22, seed) * 65;
      c.strokeStyle = i % 2 ? "#687765" : "#394c44";
      c.lineWidth = 0.5 + noise3(i, 23, seed) * 1.2;
      c.beginPath();
      c.moveTo(70, 112);
      c.bezierCurveTo(66, 75, x - 9, y + 12, x, y);
      c.stroke();
    }
    for (let i = 0; i < 1100; i++) {
      const x = 5 + noise3(i, 24, seed) * 133, y = 7 + noise3(i, 25, seed) * 88;
      if (!centers.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.85 + noise3(i, 26, seed) * 0.3)) continue;
      const shade = Math.min(5, Math.max(0, Math.floor(4 - y / 24 + noise3(i, 27, seed) * 2))), r = 1 + noise3(i, 28, seed) * 3.2;
      c.fillStyle = cols[shade];
      c.beginPath();
      c.ellipse(x, y, r * 1.4, r * 0.6, noise3(i, 29, seed) * 3, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 2800; i++) {
      const x = 8 + noise3(i, 0, seed) * 128, y = 10 + noise3(i, 1, seed) * 86;
      if (!centers.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.92)) continue;
      const r = 0.35 + noise3(i, 2, seed) * 1.6, shade = Math.min(5, Math.max(1, Math.floor((1 - y / 115) * 4 + noise3(i, 3, seed) * 2)));
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
      g.addColorStop(0, cols[Math.min(6, shade + 1)]);
      g.addColorStop(1, cols[Math.max(0, shade - 1)]);
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.4, noise3(i, 4, seed) * 3, 0, Math.PI * 2);
      c.fill();
      if (i % 5 === 0) {
        c.strokeStyle = cols[Math.min(6, shade + 1)];
        c.lineWidth = 0.25;
        c.beginPath();
        c.moveTo(x - r * 0.4, y);
        c.lineTo(x + r * 0.4, y);
        c.stroke();
      }
    }
    c.strokeStyle = "#bec3a166";
    c.lineWidth = 0.45;
    for (let i = 0; i < 12; i++) {
      c.beginPath();
      c.moveTo(66 + i % 5 * 2, 106 + i * 2);
      c.quadraticCurveTo(70 + i % 5 * 2, 120 + i, 68 + i % 5 * 2, 139 + i % 8);
      c.stroke();
    }
    textures.set(key2, cv);
    return cv;
  }
  function drawTree(c, x, y, size = 1, theme = "green", seed = 1) {
    const tree = treeTexture(theme, seed);
    c.drawImage(tree, Math.round(x - 72 * size), Math.round(y - 154 * size), Math.round(144 * size), Math.round(156 * size));
  }
  function rockTexture(w, h, seed, floating, ice) {
    const key2 = `rock:${w}:${h}:${seed}:${floating}:${ice}`;
    if (textures.has(key2)) return textures.get(key2);
    const cv = canvas((w + 8) * 4, (h + 10) * 4), c = cv.getContext("2d");
    c.scale(4, 4);
    const pal = ice ? ["#273e52", "#3d5363", "#5a6a72", "#82918d", "#a6afa3"] : ["#283c46", "#4b4c49", "#726453", "#94816a", "#bcaa80"];
    c.save();
    c.beginPath();
    c.moveTo(3, 3);
    c.lineTo(w + 4, 3);
    if (floating) {
      c.lineTo(w - 5, h * 0.48);
      c.lineTo(w * 0.74, h * 0.8);
      c.lineTo(w * 0.57, h);
      c.lineTo(w * 0.24, h * 0.76);
      c.lineTo(8, h * 0.37);
    } else {
      c.lineTo(w + 4, h + 8);
      c.lineTo(3, h + 8);
    }
    c.closePath();
    c.clip();
    c.fillStyle = pal[0];
    c.fillRect(0, 0, w + 8, h + 10);
    const img = c.createImageData(cv.width, cv.height), rgba = img.data;
    const rgb2 = ice ? [89, 111, 128] : [95, 88, 73];
    const smooth3 = (x, y, scale2) => {
      const a = x / scale2, b = y / scale2, ix = Math.floor(a), iy = Math.floor(b), u = (a - ix) ** 2 * (3 - 2 * (a - ix)), v = (b - iy) ** 2 * (3 - 2 * (b - iy));
      return (noise3(ix, iy, seed) * (1 - u) + noise3(ix + 1, iy, seed) * u) * (1 - v) + (noise3(ix, iy + 1, seed) * (1 - u) + noise3(ix + 1, iy + 1, seed) * u) * v;
    };
    const height2 = (x, y) => smooth3(x, y, 22) * 0.65 + smooth3(x, y, 7) * 0.25 + smooth3(x, y, 2) * 0.1;
    for (let py = 0; py < cv.height; py++) for (let px = 0; px < cv.width; px++) {
      const x = px / 4, y = py / 4, ht = height2(x, y), dx = height2(x + 0.5, y) - height2(x - 0.5, y), dy = height2(x, y + 0.5) - height2(x, y - 0.5);
      const vein = Math.abs(Math.sin(x * 0.13 + smooth3(x, y, 28) * 5 + y * 0.031)), strata = Math.abs(Math.sin(y * 0.17 + smooth3(x, y, 16) * 2)), crack = vein < 0.028 || strata < 0.025;
      let light = 0.65 + ht * 0.6 - dx * 3 - dy * 5;
      if (crack) light *= 0.4;
      const grit = (noise3(px, py, seed) - 0.5) * 8, moss = y < 13 + smooth3(x, y, 12) * 15 && smooth3(x, y, 5) > 0.46;
      const i = (py * cv.width + px) * 4;
      rgba[i] = Math.max(0, Math.min(255, rgb2[0] * light + grit - (moss ? 21 : 0)));
      rgba[i + 1] = Math.max(0, Math.min(255, rgb2[1] * light + grit + (moss ? 16 : 0)));
      rgba[i + 2] = Math.max(0, Math.min(255, rgb2[2] * light + grit - (moss ? 9 : 0)));
      rgba[i + 3] = 255;
    }
    const stone3 = canvas(cv.width, cv.height);
    stone3.getContext("2d").putImageData(img, 0, 0);
    c.drawImage(stone3, 0, 0, w + 8, h + 10);
    c.restore();
    const grass = ice ? ["#3c7796", "#6db9d2", "#b0eced"] : ["#35684c", "#68a653", "#b2d569"];
    const turf = c.createLinearGradient(0, 0, 0, 8);
    turf.addColorStop(0, grass[2]);
    turf.addColorStop(1, grass[0]);
    c.fillStyle = turf;
    c.fillRect(3, 1, w, 5);
    for (let i = 0; i < w * 5; i++) {
      const x = 3 + noise3(i, 7, seed) * w, y = 1 + noise3(i, 8, seed) * 4, len2 = 0.7 + noise3(i, 9, seed) * 3;
      c.strokeStyle = grass[i % 3];
      c.lineWidth = 0.18;
      c.beginPath();
      c.moveTo(x, y + len2);
      c.quadraticCurveTo(x - 0.3, y, x + 0.6, y - len2 * 0.4);
      c.stroke();
    }
    for (let i = 0; i < w / 13; i++) {
      const x = 4 + i * 13, y = noise3(i, 11, seed) * 3;
      if (i % 3 === 0) {
        c.strokeStyle = grass[1];
        c.lineWidth = 0.24;
        c.beginPath();
        c.moveTo(x, y + 3);
        c.lineTo(x, y - 2);
        c.stroke();
        for (let j = 0; j < 5; j++) {
          c.fillStyle = i % 2 ? "#d5b6d4" : "#ebd8ae";
          c.beginPath();
          c.ellipse(x + Math.cos(j * 1.26) * 0.65, y - 2 + Math.sin(j * 1.26) * 0.65, 0.45, 0.35, j, 0, 6.29);
          c.fill();
        }
      }
    }
    textures.set(key2, cv);
    return cv;
  }
  function waterfall(c, x, top, bottom, t, width = 11) {
    const h = bottom - top;
    if (h <= 0) return;
    c.save();
    const g = c.createLinearGradient(x, 0, x + width, 0);
    g.addColorStop(0, "#b9ede6aa");
    g.addColorStop(0.12, "#b6edebee");
    g.addColorStop(0.35, "#4aacc4dd");
    g.addColorStop(0.75, "#5fc2d4cc");
    g.addColorStop(1, "#dcfff099");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, top);
    c.bezierCurveTo(x + 0.5, top + h * 0.3, x - 1, bottom - h * 0.2, x - 2, bottom);
    c.lineTo(x + width + 2, bottom);
    c.bezierCurveTo(x + width - 1, bottom - h * 0.2, x + width + 0.5, top + h * 0.3, x + width, top);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < width * 4; i++) {
      const xx = x + i * 0.25, yy = top + (t * (43 + i % 5 * 5) + i * 11) % h, len2 = 4 + i % 7 * 1.3;
      c.strokeStyle = i % 3 ? "#c7f5ed66" : "#f1fff3bb";
      c.lineWidth = 0.18 + i % 2 * 0.13;
      c.beginPath();
      c.moveTo(xx, yy);
      c.quadraticCurveTo(xx + Math.sin(t * 3 + i) * 0.4, yy + len2 * 0.5, xx + 0.4, yy + len2);
      c.stroke();
    }
    c.restore();
    for (let i = 0; i < 22; i++) {
      const a = t * 4 + i * 1.7, xx = x + width * 0.5 + Math.sin(a) * width * 0.8, y = bottom - Math.abs(Math.cos(a * 0.7)) * (2 + i % 4);
      c.fillStyle = i % 3 ? "#d4f9ef88" : "#f3fff2cc";
      c.beginPath();
      c.ellipse(xx, y, 0.6 + i % 3 * 0.3, 0.3 + i % 2 * 0.2, 0, 0, 6.29);
      c.fill();
    }
    const mist = c.createRadialGradient(x + width * 0.5, bottom, 0, x + width * 0.5, bottom, width * 1.8);
    mist.addColorStop(0, "#d8f7e844");
    mist.addColorStop(1, "#d8f7e800");
    c.fillStyle = mist;
    c.fillRect(x - width * 1.5, bottom - width, width * 4, width * 2);
    c.restore();
  }
  function drawFloatingIsland(c, p2, reg, t, ground) {
    const ice = reg.id === 2, seed = Math.floor(p2.x / 13), h = 35 + Math.round(p2.w * 0.13);
    if (p2.w >= 110) drawTree(c, p2.x + p2.w * 0.77, p2.y, 0.37, ice ? "ice" : reg.night ? "mystic" : "green", seed % 5 + 1);
    c.drawImage(rockTexture(p2.w, h, seed, true, ice), p2.x - 4, p2.y, p2.w + 8, h + 10);
    if (t !== null && (seed % 3 === 1 || p2.x === 285 || p2.x === 430)) waterfall(c, p2.x + p2.w * 0.36, p2.y + 3, ground, t, 8);
  }
  function drawLushGround(c, ox, y, reg, t) {
    const ice = reg.id === 2;
    for (let x = Math.floor(ox / 256) * 256 - 256; x < ox + 900; x += 256) c.drawImage(rockTexture(256, 78, 3, false, ice), x - 4, y, 264, 88);
  }
  function drawForegroundGrove(c, ox, y, reg, t) {
    for (const [x, scale2, seed] of [[78, 0.92, 3], [332, 0.83, 5], [915, 0.75, 1], [1370, 0.88, 4], [1780, 0.72, 2]]) {
      if (x < ox - 130 || x > ox + 770) continue;
      drawTree(c, x, y, scale2, reg.id === 2 ? "ice" : x === 332 && reg.id === 1 ? "pink" : reg.night ? "mystic" : "green", seed);
    }
  }
  function mountainMaterial(col, seed) {
    const key2 = "mountain-material:" + col + seed;
    if (textures.has(key2)) return textures.get(key2);
    const cv = canvas(768, 360), c = cv.getContext("2d"), img = c.createImageData(768, 360), rgb2 = col.slice(1).match(/../g).map((v) => parseInt(v, 16));
    const grids = [48, 17, 5].map((step, k) => {
      const w = Math.ceil(768 / step) + 3, h = Math.ceil(360 / step) + 3, data = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = noise3(x, y, seed + k * 3);
      return { step, w, data };
    });
    const sample = (g, x, y) => {
      const xx = x / g.step, yy = y / g.step, ix = Math.floor(xx), iy = Math.floor(yy), u = xx - ix, v = yy - iy, a = g.data[iy * g.w + ix], b = g.data[iy * g.w + ix + 1], d = g.data[(iy + 1) * g.w + ix], e = g.data[(iy + 1) * g.w + ix + 1];
      return (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v;
    };
    for (let y = 0; y < 360; y++) for (let x = 0; x < 768; x++) {
      const broad = sample(grids[0], x, y), mid = sample(grids[1], x, y), fine = sample(grids[2], x, y), erosion = Math.abs(Math.sin(x * 0.085 + broad * 7 + y * 8e-3)), shade = 0.88 + broad * 0.15 + (mid - 0.5) * 0.11 + (fine - 0.5) * 0.045 - (erosion < 0.06 ? 0.055 : 0), i = (y * 768 + x) * 4;
      img.data[i] = rgb2[0] * shade;
      img.data[i + 1] = rgb2[1] * shade;
      img.data[i + 2] = rgb2[2] * shade;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    textures.set(key2, cv);
    return cv;
  }
  function animeCloud(seed) {
    const key2 = "anime-cloud:" + seed;
    if (textures.has(key2)) return textures.get(key2);
    const cv = canvas(512, 224), c = cv.getContext("2d"), img = c.createImageData(512, 224);
    const lobes = [[16, 35, 16, 8], [29, 28, 17, 12], [46, 20, 19, 18], [67, 23, 20, 16], [86, 30, 18, 12], [108, 36, 17, 8]];
    for (let py = 0; py < 224; py++) for (let px = 0; px < 512; px++) {
      const x = px / 4, y = py / 4;
      let dist = 10, cy = 0;
      for (const [cx, yy, rx, ry] of lobes) {
        const d = ((x - cx) / rx) ** 2 + ((y - yy) / ry) ** 2;
        if (d < dist) {
          dist = d;
          cy = yy;
        }
      }
      const edge = (1 - dist) * 10 + (noise3(Math.floor(px / 4), Math.floor(py / 4), seed) - 0.5) * 0.25;
      if (edge <= 0) continue;
      const shade = Math.max(0, Math.min(1, (y - cy + 8) / 24)), grain = noise3(px, py, seed) * 1.5, i = (py * 512 + px) * 4;
      img.data[i] = 255 - shade * 38 + grain;
      img.data[i + 1] = 255 - shade * 16 + grain;
      img.data[i + 2] = 243 - shade * 17 + grain;
      img.data[i + 3] = Math.min(255, edge * 255);
    }
    c.putImageData(img, 0, 0);
    textures.set(key2, cv);
    return cv;
  }
  function drawLushBackdrop(c, ox, t, reg) {
    const cave = reg.biome === "cave", night = reg.night, sky = c.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, night ? "#143547" : "#54bee4");
    sky.addColorStop(1, night ? "#527c83" : "#d7f3dc");
    c.fillStyle = sky;
    c.fillRect(0, 0, 640, 360);
    if (night) {
      const mx = 420 - ox * 0.035, g = c.createRadialGradient(mx, 62, 10, mx, 62, 65);
      g.addColorStop(0, "#b6e4db44");
      g.addColorStop(1, "#b6e4db00");
      c.fillStyle = g;
      c.fillRect(mx - 65, -3, 130, 130);
      c.fillStyle = "#cee7da";
      c.beginPath();
      c.arc(mx, 62, 23, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 12; i++) {
        c.fillStyle = "#92b4ad33";
        c.beginPath();
        c.ellipse(mx - 13 + noise3(i, 0) * 26, 47 + noise3(i, 1) * 27, 1 + noise3(i, 2) * 4, 1 + noise3(i, 3) * 3, 0, 0, 6.29);
        c.fill();
      }
      for (let i = 0; i < 25; i++) {
        c.fillStyle = "#ccded477";
        c.fillRect(i * 27 % 640, noise3(i, 7) * 90, 1, 1);
      }
    }
    if (!night && !cave) for (let i = -1; i < 6; i++) {
      const x = i * 155 - ox * 0.06 % 155 + t * 0.7 % 155, y = 12 + i % 3 * 22;
      c.drawImage(animeCloud((i + 6) % 3), x, y, 140, 61);
    }
    const layers = night ? [["#3c6375", 0.1, 115], ["#315b6c", 0.19, 155], ["#224e5d", 0.32, 205]] : [["#97ced2", 0.1, 105], ["#72b4bf", 0.19, 150], ["#51989f", 0.32, 193]];
    for (const [col, speed, base] of layers) {
      const ridge = c.createLinearGradient(0, base - 40, 0, 360);
      ridge.addColorStop(0, col);
      ridge.addColorStop(1, night ? "#4c777b" : "#b1d4a2");
      c.fillStyle = ridge;
      c.beginPath();
      c.moveTo(0, 360);
      const height2 = (wx) => base + Math.sin(wx * 0.014) * 25 + Math.sin(wx * 0.033) * 14 + Math.sin(wx * 0.071) * 5 + Math.sin(wx * 0.129) * 2;
      for (let x = 0; x <= 650; x += 3) c.lineTo(x, height2(x + ox * speed));
      c.lineTo(650, 360);
      c.closePath();
      c.fill();
      c.save();
      c.clip();
      c.globalAlpha = 0.76;
      c.drawImage(mountainMaterial(col, Math.round(base)), 0, 0, 650, 360);
      c.restore();
    }
    if (!night && !cave) {
      const sx = 96 - ox * 0.025, sy = 53, g = c.createRadialGradient(sx, sy, 4, sx, sy, 83);
      g.addColorStop(0, "#fff1bf88");
      g.addColorStop(1, "#ffe7b000");
      c.fillStyle = g;
      c.fillRect(sx - 83, sy - 83, 166, 166);
      c.fillStyle = "#fff0c6";
      c.beginPath();
      c.arc(sx, sy, 12, 0, 6.29);
      c.fill();
      c.save();
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const ray3 = c.createLinearGradient(sx, sy, sx + 160 + i * 15, 350);
        ray3.addColorStop(0, "#fff2bd00");
        ray3.addColorStop(0.3, "#fff2bd15");
        ray3.addColorStop(1, "#fff2bd00");
        polygon(c, [[sx - 4 + i * 4, sy], [sx + 5 + i * 4, sy], [sx + 190 + i * 46, 360], [sx + 140 + i * 39, 360]], ray3);
      }
      c.restore();
    }
    for (let i = -1; i < 6; i++) {
      const x = i * 170 - ox * 0.26 % 170, base = 250 + Math.sin(i * 3) * 11, top = base - 100;
      const stone3 = c.createLinearGradient(x, top, x + 75, base);
      stone3.addColorStop(0, night ? "#567680" : "#84a6a5");
      stone3.addColorStop(0.3, night ? "#365d6b" : "#618b90");
      stone3.addColorStop(1, night ? "#264b5c" : "#46777f");
      c.fillStyle = stone3;
      c.beginPath();
      c.moveTo(x - 20, 360);
      c.bezierCurveTo(x + 5, base - 12, x - 3, top + 30, x + 21, top + 6);
      c.bezierCurveTo(x + 34, top - 13, x + 45, top + 4, x + 52, top + 19);
      c.bezierCurveTo(x + 72, top + 23, x + 65, base - 20, x + 91, 360);
      c.closePath();
      c.fill();
      c.save();
      c.clip();
      for (let j = 0; j < 35; j++) {
        const xx = x + noise3(i, j, 4) * 80, yy = top + noise3(j, i, 5) * 150;
        c.strokeStyle = j % 2 ? "#a5b2a120" : "#1f425333";
        c.lineWidth = 0.4 + noise3(j, i, 6);
        c.beginPath();
        c.moveTo(xx, yy);
        c.bezierCurveTo(xx - 5, yy + 9, xx + 4, yy + 15, xx - 3, yy + 28);
        c.stroke();
      }
      c.restore();
    }
    if (night) for (let i = -1; i < 6; i++) {
      const x = i * 150 - ox * 0.32 % 150, base = 274 - i % 2 * 16;
      c.fillStyle = "#355966";
      c.fillRect(x, base - 66, 9, 66);
      c.fillRect(x + 43, base - 66, 9, 66);
      c.fillRect(x - 4, base - 72, 60, 8);
      c.fillStyle = "#6a8280";
      c.fillRect(x - 4, base - 72, 60, 1);
      c.fillRect(x + 2, base - 61, 2, 50);
      c.fillRect(x + 45, base - 61, 2, 50);
      c.fillStyle = "#685470";
      c.fillRect(x + 21, base - 60, 11, 29);
      c.strokeStyle = "#a99269";
      c.lineWidth = 0.6;
      c.beginPath();
      c.ellipse(x + 26.5, base - 47, 3, 5, 0, 0, 6.29);
      c.stroke();
    }
    drawAnimeSkyline(c, reg);
    for (let i = 0; i < 14; i++) drawTree(c, i * 55 - ox * 0.41 % 55, 300 + Math.sin(i) * 14, 0.45, night ? "mystic" : "green", i % 4 + 1);
    const mist = c.createLinearGradient(0, 230, 0, 360);
    mist.addColorStop(0, "#c3e5d100");
    mist.addColorStop(1, night ? "#8ab9b433" : "#d2ebcd77");
    c.fillStyle = mist;
    c.fillRect(0, 230, 640, 130);
  }
  function drawPlatformWater(c, platforms, t, ground, ox = 0) {
    for (const p2 of platforms) {
      if (p2.x + p2.w < ox - 30 || p2.x > ox + 680) continue;
      const seed = Math.floor(p2.x / 13);
      if (seed % 3 === 1 || p2.x === 285 || p2.x === 430) waterfall(c, p2.x + p2.w * 0.36, p2.y + 3, ground, t, 8);
    }
  }

  // js/provinceScenery.js
  var box = (c, x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function poly(c, pts, col) {
    c.fillStyle = col;
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    c.fill();
  }
  function roof2(c, x, y, w, col) {
    poly(c, [[x - 4, y], [x + w / 2, y - 12], [x + w + 4, y]], col);
    box(c, x - 5, y, w + 10, 3, "#d4ac78");
  }
  function drawProvinceScenery(c, province, ox, t, baseY) {
    const v = provinceVisual(province.id), kind = v.biome, x = 390 - ox * 0.28, y = baseY - 16;
    c.save();
    c.translate(x, y);
    const water = ["city", "bay", "karst", "coast", "market", "island", "coconut", "lotus", "mangrove", "bridge", "citadel", "waterfall"].includes(kind);
    if (water) {
      box(c, -650, -18, 1600, 38, "#3d778c");
      for (let i = -80; i < 100; i++) box(c, i * 11 + Math.sin(t + i) * 2, -8 + i % 4 * 7, 7, 1, "#8ab6bb88");
    }
    const mountain = ["karst", "bay", "mountain", "pine", "terraces", "hills", "volcanic", "island", "waterfall", "forest", "mangrove", "cave"].includes(kind);
    if (mountain) {
      for (let i = -3; i < 4; i++) {
        const px = i * 94, h = kind === "bay" || kind === "karst" ? 80 + i % 3 * 15 : 45 + Math.abs(Math.sin(i * 7)) * 72;
        poly(c, [[px - 52, 0], [px - 30, -h * 0.6], [px - 11, -h], [px + 8, -h + 5], [px + 30, -h * 0.5], [px + 52, 0]], i % 2 ? "#395968" : "#4f7375");
        if (kind === "terraces" || kind === "hills") for (let j = 0; j < 5; j++) box(c, px - 32 + j * 3, -j * 12, 64 - j * 7, 3, j % 2 ? "#b6ba7d" : "#6c996c");
        if (kind === "volcanic") poly(c, [[px - 12, -h], [px + 9, -h + 5], [px + 17, -h + 17], [px, -h + 12]], "#dc9569");
      }
    }
    if (["temple", "citadel", "gate", "cham", "city", "village"].includes(kind)) {
      const red2 = kind === "citadel" ? "#aa665d" : "#7a6a55";
      if (kind === "cham") {
        for (let i = 0; i < 4; i++) box(c, -25 + i * 4, -15 - i * 15, 50 - i * 8, 16, "#aa795e");
        roof2(c, -12, -74, 24, "#634948");
      } else if (kind === "city") {
        if (province.id === "hanoi") {
          box(c, -20, -38, 40, 38, "#d6c49a");
          for (let i = 0; i < 3; i++) {
            box(c, -13 + i * 11, -23, 6, 20, "#3d5260");
          }
          roof2(c, -22, -39, 44, "#57586a");
          box(c, -14, -55, 28, 13, "#c3b497");
          roof2(c, -16, -56, 32, "#5a6270");
          box(c, -5, -72, 10, 12, "#d2bd94");
          roof2(c, -7, -73, 14, "#5a6270");
        } else {
          for (let i = 0; i < 5; i++) {
            const h = 35 + i % 3 * 20;
            box(c, -65 + i * 29, -h, 23, h, "#7a8391");
            for (let j = 0; j < h / 9; j++) for (let k = 0; k < 2; k++) box(c, -61 + i * 29 + k * 9, -h + 5 + j * 9, 3, 4, "#e6c88f");
          }
          box(c, 35, -112, 13, 112, "#a9a591");
          box(c, 30, -92, 24, 6, "#d5c9a5");
        }
      } else {
        const w = kind === "citadel" ? 130 : kind === "gate" ? 86 : 68;
        box(c, -w / 2, -39, w, 39, "#b5a17d");
        box(c, -w / 2 - 8, -16, w + 16, 16, "#857c6a");
        for (let i = -1; i <= 1; i++) {
          box(c, i * 23 - 6, -28, 12, 28, "#39434d");
          box(c, i * 23 - 7, -31, 14, 4, "#5a5360");
        }
        roof2(c, -w / 2 - 3, -40, w + 6, red2);
        box(c, -20, -59, 40, 17, "#b8a177");
        roof2(c, -26, -60, 52, red2);
      }
    }
    if (kind === "bridge") {
      for (let i = 0; i < 11; i++) {
        box(c, -100 + i * 20, -25 - Math.sin(i / 10 * Math.PI) * 22, 16, 5, "#d3b577");
        box(c, -100 + i * 20, -20, 2, 20, "#bba26c");
      }
      box(c, -110, -20, 230, 5, "#a9825f");
    }
    if (kind === "waterfall") {
      box(c, -16, -91, 33, 94, "#68b8d1");
      for (let i = 0; i < 7; i++) box(c, -14 + i * 5, -88 + (t * 35 + i * 11) % 60, 2, 26, "#caf7f1");
      for (let i = 0; i < 9; i++) box(c, -26 + i * 6, -3 + Math.sin(t * 8 + i) * 3, 5, 3, "#c0ece6");
    }
    if (kind === "cave") {
      poly(c, [[-66, 0], [-55, -60], [-12, -95], [43, -74], [70, 0]], "#3e5262");
      poly(c, [[-32, 0], [-26, -42], [0, -61], [26, -40], [36, 0]], "#111f32");
      for (let i = 0; i < 5; i++) box(c, -20 + i * 10, -39 + Math.abs(i - 2) * 5, 3, 13, "#7bc4ba");
    }
    if (["forest", "pine", "coconut", "mangrove", "village", "lotus", "market"].includes(kind)) {
      for (let i = -3; i <= 3; i++) {
        const px = i * 65, h = 48 + i % 2 * 10;
        box(c, px, -h, 4, h, "#7f8064");
        if (kind === "coconut" || kind === "market") {
          for (let s = -1; s <= 1; s++) poly(c, [[px, -h], [px + s * 31, -h - 9], [px + s * 39, -h + 6], [px, -h + 3]], "#62a28b");
        } else if (kind !== "lotus") for (let j = 0; j < 3; j++) poly(c, [[px - 18 - j * 4, -h + 18 + j * 13], [px + 1, -h - 12 + j * 13], [px + 22 + j * 4, -h + 18 + j * 13]], "#568879");
      }
    }
    if (["market", "coast", "island", "coconut", "lotus"].includes(kind)) {
      for (let i = -1; i < 3; i++) {
        const px = i * 80;
        poly(c, [[px - 22, -4], [px + 28, -4], [px + 15, 5], [px - 12, 5]], "#b18c64");
        box(c, px, -42, 2, 38, "#b8b095");
        if (kind !== "lotus") poly(c, [[px + 3, -40], [px + 3, -9], [px + 24, -9]], "#ded0a0");
        else {
          box(c, px - 12, -9, 25, 2, "#7ca98a");
          box(c, px - 3, -15, 6, 6, "#dd9fb4");
        }
      }
    }
    c.restore();
  }

  // js/monsterRenderer.js
  function monsterLabelHeight(enemy) {
    const type = enemy.isBoss && enemy.name.includes("C\xF3c") ? "frog" : enemy.fx;
    const heights = {
      slime: 40,
      "flying-skull": 87,
      ghost: 62,
      wisp: 78,
      bat: 42,
      eyeball: 50,
      jellyfish: 65,
      snake: 34,
      butterfly: 45,
      frog: 48,
      "spirit-flame": 80,
      "arcane-orb": 86
    };
    return (heights[type] || 62) * (enemy.isBoss ? 1.9 : 1.05);
  }
  var MonsterRenderer = class {
    draw(ctx, enemy, time) {
      const type = enemy.isBoss && enemy.name.includes("C\xF3c") ? "frog" : enemy.fx;
      drawPixelFXCreature(ctx, enemy.x, enemy.y, type, time, enemy);
      if (enemy.slowTimer > 0) {
        ctx.save();
        ctx.strokeStyle = "#b2f1ff99";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(enemy.x, enemy.y - 15, 18, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  // js/scenery2d.js
  var TAU4 = Math.PI * 2;
  function shape2(c, points, fill, stroke4 = "#253749") {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (stroke4) {
      c.strokeStyle = stroke4;
      c.lineWidth = 0.7;
      c.stroke();
    }
  }
  function drawVillage(c, y, t) {
    drawAnimeDojo(c, y);
  }
  function drawSmoothMagic(c, combat2, t) {
    c.save();
    c.globalCompositeOperation = "screen";
    for (const p2 of combat2.projectiles) {
      c.save();
      c.translate(p2.x, p2.y);
      c.scale(p2.vx < 0 ? -1 : 1, 1);
      const ice = p2.type === "icelance", color = ice ? "#a4f4ff" : "#ffb34f";
      c.shadowColor = color;
      c.shadowBlur = 10;
      const g = c.createLinearGradient(-25, 0, 6, 0);
      g.addColorStop(0, ice ? "#74d5ff00" : "#ff733300");
      g.addColorStop(1, color);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(7, 0);
      c.bezierCurveTo(-5, -12, -12, -3, -29, -4);
      c.quadraticCurveTo(-10, 9, 7, 0);
      c.fill();
      if (ice) shape2(c, [[10, 0], [-3, -3], [-8, 0], [-3, 3]], "#e8ffff", null);
      else {
        c.fillStyle = "#fff2c4";
        c.beginPath();
        c.ellipse(0, 0, 5, 3.5, 0, 0, TAU4);
        c.fill();
      }
      c.restore();
    }
    for (const h of combat2.blackHoles) {
      c.save();
      c.translate(h.x, h.y);
      c.rotate(t);
      c.shadowColor = "#c6a0ff";
      c.shadowBlur = 12;
      c.strokeStyle = "#e5c2ff";
      c.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        c.rotate(TAU4 / 3);
        c.beginPath();
        c.ellipse(0, 0, 22, 8, 0.4, 0, Math.PI * 1.6);
        c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  function drawPortal2D(c, x, y, t, color = "#bf9bf5") {
    c.save();
    c.translate(x, y - 20);
    const halo2 = c.createRadialGradient(0, 0, 5, 0, 0, 30);
    halo2.addColorStop(0, "#9e78cb22");
    halo2.addColorStop(1, "#9e78cb00");
    c.fillStyle = halo2;
    c.fillRect(-30, -32, 60, 64);
    c.strokeStyle = "#506a80";
    c.lineWidth = 5;
    c.beginPath();
    c.ellipse(0, 0, 12, 22, 0, Math.PI, TAU4);
    c.stroke();
    const g = c.createRadialGradient(0, 0, 1, 0, 0, 22);
    g.addColorStop(0, "#141b3f");
    g.addColorStop(0.8, "#7952bb77");
    g.addColorStop(1, "#c7b5ff00");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 0, 11, 21, 0, 0, TAU4);
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(0, 0, 10, 20, 0, 0, TAU4);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * TAU4 / 8 + t * 0.5;
      c.fillStyle = "#eee2ff";
      c.beginPath();
      c.arc(Math.cos(a) * 10, Math.sin(a) * 20, 1, 0, TAU4);
      c.fill();
    }
    c.restore();
  }

  // pixelfx/fx/arcane/portal.js
  var portal_exports = {};
  __export(portal_exports, {
    draw: () => draw16,
    drawBack: () => drawBack10,
    meta: () => meta29
  });
  var D14 = 2.4;
  var meta29 = {
    name: "Portal",
    desc: "An upright rift: fibrous spiral arms wind down into the dark, a lit rim wobbles, motes and streaks are pulled in, the floor glows.",
    tags: ["arcane", "portal", "rift", "teleport", "magic", "ground", "loop"],
    size: [152, 116],
    origin: [76, 106],
    duration: D14,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: PAL.arcane, width: 17, height: 29, seed: 4 }
  };
  var wrapPi = (a) => a - TAU * Math.floor((a + Math.PI) / TAU);
  function setup(t, o) {
    const C = fit(o.palette, 8), rx = o.width, ry = o.height, ph = t / D14, S = o.seed;
    const CY2 = -(ry + 5);
    const rim = (th) => 1 + 0.05 * tileNoise(th / TAU * 10 + ph * 10, ph * 4, 10, 4, S) + 0.018 * Math.sin(th * 3 - ph * TAU * 2);
    const at7 = (th, rho) => {
      const out = Math.max(0, rho - 1), k = Math.min(1, rho);
      return [Math.cos(th) * (k * rx + out * 21), Math.min(-1, CY2 + Math.sin(th) * (k * ry + out * 16))];
    };
    const spots = [ph * TAU * 2 - 0.6, ph * TAU * 2 + Math.PI - 0.6];
    const hot = (th) => Math.max(Math.exp(-(wrapPi(th - spots[0]) ** 2) / 0.12), 0.85 * Math.exp(-(wrapPi(th - spots[1]) ** 2) / 0.08)) + 0.35 * Math.max(0, Math.cos(th + 2.3));
    return { C, rx, ry, ph, S, CY: CY2, rim, at: at7, hot, spots };
  }
  function rift(p2, s) {
    const { C, rx, ry, ph, CY: CY2, rim, hot } = s;
    p2.shade(-rx - 4, CY2 - ry - 4, rx + 4, CY2 + ry + 4, (x, y, out) => {
      const u = x / rx, v = (y - CY2) / ry, r = Math.hypot(u, v) || 1e-6, th = Math.atan2(v, u), R0 = rim(th);
      const g = Math.hypot(u / rx, v / ry) / r, e = (r - R0) / g, h = hot(th);
      if (e > 2.5) return;
      if (e > 1.5) {
        if (h > 0.6) out.c = C[3], out.a = 0.5;
        return;
      }
      if (e > 0.5) {
        out.c = h > 0.5 ? C[4] : C[2];
        return;
      }
      if (e > -0.5) {
        out.c = h > 0.42 ? WHITE : C[6];
        out.k = 0.25 + 0.4 * h;
        return;
      }
      const d = r / R0, z = -Math.log(Math.max(0.02, d)), phi = 3 * th + 6.5 * z - TAU * 3 * ph;
      const c1 = 0.5 + 0.5 * Math.cos(phi), c2 = 0.5 + 0.5 * Math.cos(phi + Math.PI + 0.6 * z), lit = Math.pow(d, 1.5), sink = smooth(0.2, 0.62, d);
      const knot = Math.pow(Math.max(0, Math.cos(4 * z - phi / 3 + TAU * 5 * ph)), 6);
      let st = smooth(0.4, 0.7, d) + 0.6 * smooth(0.8, 0.95, d);
      const crest = Math.pow(c1, 16) * (0.6 + 5.6 * lit) * (1 + 0.5 * knot) * sink;
      st += crest + Math.pow(c1, 5) * 1.1 * lit;
      st += Math.pow(c2, 18) * (0.3 + 1.8 * lit) * sink;
      st += Math.pow(0.5 + 0.5 * Math.cos(TAU * (z * 1.5 - ph * 2)), 20) * 1.3 * sink * (1 - 0.5 * c1);
      st += Math.pow(0.5 + 0.5 * Math.cos(3 * phi + 2 * z + 1.3), 10) * 1.1 * lit * sink;
      st += 2.2 * Math.pow(smooth(0.8, 1, d), 2) * (0.75 + 0.45 * h);
      out.c = tone(C, st / 7, x, y, 0, 0.65);
      if (crest > 2.2) out.k = 0.12 + 0.05 * crest;
    });
  }
  function well(p2, s) {
    const { C, rx, ry, ph, S, CY: CY2, rim } = s, t = ph * D14;
    cycle(t, D14, 18, S * 7 + 5, (g) => g.range(1.1, 1.8), (age, life, r) => {
      const q = age / life, th = r.range(0, TAU) + q * 2.6, rho = 0.92 * (1 - ease.inQuad(q) * 0.9), R0 = rim(th);
      const x = Math.cos(th) * rho * R0 * rx, y = CY2 + Math.sin(th) * rho * R0 * ry, tw = Math.sin(ph * TAU * r.int(14, 22) + r.range(0, TAU));
      const a = Math.min(1, q * 6) * (rho > 0.25 ? 1 : rho / 0.25);
      if (tw > -0.3) p2.dot(x, y, rho > 0.6 && tw > 0.6 ? WHITE : rho > 0.45 ? C[6] : C[5], a);
    });
  }
  function orbit(p2, s) {
    const { C, rx, ry, ph, S, CY: CY2 } = s;
    for (let i = 0; i < 7; i++) {
      const k = (ph * 2 + i / 7) % 1, th = (i * 2.39 + S) % TAU + ph * TAU * 2 + k * 2.5, rho = 1.2 + 0.35 * (i * 0.618 % 1) - 0.3 * ease.inQuad(k);
      const x = Math.cos(th) * rho * rx, y = CY2 + Math.sin(th) * rho * ry, a = Math.min(1, Math.sin(k * Math.PI) * 2.2);
      mote(p2, x, y, -Math.sin(th) * rx * 10, Math.cos(th) * ry * 10, i % 3 ? C[6] : WHITE, 0.6, a, 0.3);
    }
  }
  function infall(p2, s) {
    const { C, ph, S, rim, at: at7 } = s, t = ph * D14;
    cycle(t, D14, 60, S * 7 + 1, (g) => g.range(0.3, 0.5), (age, life, r) => {
      const a0 = r.range(0, TAU), d0 = r.range(1.8, 3), spin = r.range(0.8, 1.8) * (r.chance(0.8) ? 1 : 0.35), size = r.range(0.8, 1.5), hue = r.next();
      const pos = (q2) => at7(a0 + spin * q2 * q2, d0 * (1 - Math.pow(q2, 1.4)));
      const q = age / life, [x, y] = pos(q), [x2, y2] = pos(Math.min(1, q + 0.015)), vx = (x2 - x) / (0.015 * life), vy = (y2 - y) / (0.015 * life);
      const rho = d0 * (1 - Math.pow(q, 1.4)), R0 = rim(a0 + spin * q * q), fade = Math.min(1, q * 5);
      if (rho > R0 + 0.06) mote(p2, x, y, vx, vy, hue < 0.25 ? WHITE : hue < 0.55 ? C[6] : hue < 0.8 ? C[5] : C[4], hue < 0.8 ? size : size * 1.4, fade, hue < 0.8 ? 0.4 : 0.15);
      else if (rho > 0.3) p2.dot(x, y, rho > 0.65 ? C[6] : C[5], rho);
    });
    cycle(t, D14, 12, S * 7 + 2, (g) => g.range(0.36, 0.5), (age, life, r) => {
      const a0 = r.range(0, TAU), d0 = r.range(2.3, 3), spin = r.range(0.2, 0.5);
      const qc = Math.sqrt(1 - 1.05 / d0), q = age / life;
      const pos = (q2) => at7(a0 + spin * q2 * q2, d0 * (1 - q2 * q2));
      if (q < qc) {
        const [x, y] = pos(q), [x2, y2] = pos(q + 0.015);
        streak(p2, x, y, (x2 - x) / (0.015 * life), (y2 - y) / (0.015 * life), C[6], Math.min(1, q * 5));
      } else {
        const k = 1 - (q - qc) / (1 - qc), [x, y] = pos(qc);
        if (k > 0.55) p2.px(x, y, WHITE);
        p2.glow(x, y, 7, C[6], 0.6 * k * k);
      }
    });
  }
  function skaters(p2, s) {
    const { C, ph, S, CY: CY2, ry } = s, t = ph * D14, foot = CY2 + ry;
    cycle(t, D14, 14, S * 7 + 3, (g) => g.range(0.7, 1.1), (age, life, r) => {
      const side = r.sign(), x0 = side * r.range(22, 50), y0 = -1 - r.range(0, 1.5), q = age / life, e = ease.inCubic(q);
      const x = x0 * (1 - e), y = y0 + (foot + 2) * smooth(0.55, 1, q);
      const [xb, yb] = [x0 * (1 - ease.inCubic(Math.max(0, q - 0.04))), y0 + (foot + 2) * smooth(0.55, 1, q - 0.04)];
      const big = r.chance(0.3);
      mote(p2, x, y, (x - xb) * 25, (y - yb) * 25, big ? C[6] : C[5], big ? 0.9 : 0.6, Math.min(1, q * 4) * (1 - smooth(0.85, 1, q)), 0.3);
    });
  }
  function floor(p2, s) {
    const { C, ph } = s, pulse = 0.85 + 0.15 * Math.sin(ph * TAU * 2);
    for (let x = -36; x <= 36; x++) {
      const u = Math.abs(x + 0.5) / 36, a = (u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45) * (0.8 + 0.2 * pulse);
      p2.dot(x, 0, u < 0.2 ? WHITE : u < 0.5 ? C[6] : C[5], a);
      if (u < 0.3) p2.dot(x, 1, u < 0.15 ? C[5] : C[4], u < 0.15 ? 1 : 0.5);
    }
  }
  function drawBack10(p2, t, o) {
    floor(p2, setup(t, o));
  }
  function draw16(p2, t, o) {
    const s = setup(t, o), { C, CY: CY2, rx, ry, ph, rim, spots } = s, pulse = 0.85 + 0.15 * Math.sin(ph * TAU * 2);
    rift(p2, s);
    well(p2, s);
    orbit(p2, s);
    infall(p2, s);
    skaters(p2, s);
    p2.glow(0, CY2, ry * 5, C[4], 0.17 * pulse);
    p2.glow(0, CY2, ry * 2.6, C[4], 0.1 * pulse);
    for (let i = 0; i < 16; i++) {
      const th = i / 16 * TAU, R0 = rim(th) * 1.08;
      p2.glow(Math.cos(th) * R0 * rx, CY2 + Math.sin(th) * R0 * ry, 15, C[4], 0.15 * pulse);
    }
    for (const th of spots) p2.glow(Math.cos(th) * rim(th) * rx, CY2 + Math.sin(th) * rim(th) * ry, 16, C[6], 0.42);
    for (let i = -3; i <= 3; i++) p2.glow(i * 7, -1, 16, C[5], 0.12 * pulse);
  }

  // js/fighterPose.js
  var TAU_IDLE = Math.PI * 2 / ANIMATION_TIMING.idle.duration;
  var clamp3 = (x) => Math.max(0, Math.min(1, x));
  var smooth2 = (x) => {
    x = clamp3(x);
    return x * x * (3 - 2 * x);
  };
  var WALK_FRAMES = [
    [0, 0, 0, 0, -0.2],
    [0.5, 0, 2, 1, 0],
    [0.87, 0, 4, 2, 0.2],
    [1, 0, 5, 2, 0.4],
    [0.87, 1, 3, 1, 0.2],
    [0.5, 3, 1, 0, 0],
    [0, 5, 0, 0, 0.2],
    [-0.5, 4, 0, 1, 0],
    [-0.87, 2, 0, 2, -0.2],
    [-1, 0, 0, 2, -0.4],
    [-0.87, 0, 1, 1, -0.2],
    [-0.5, 0, 2, 0, 0]
  ];
  var ATTACK_FRAMES = [[0, 0, 0], [-3, -1, 2], [-4, -2, 1], [8, 1, -1], [16, 3, -2], [14, 2, -1], [5, 1, 0], [0, 0, 0]];
  var AIR_FRAMES = [[-13, -8, -17, -14], [-12, -9, -16, -15], [-9, -12, -13, -16], [-6, -9, -12, -13], [-3, -5, -10, -11], [-1, -2, -9, -9]];
  function sampleFrames(frames2, frame3, loop2 = false) {
    const n = frames2.length, pos = loop2 ? (frame3 % n + n) % n : Math.max(0, Math.min(n - 1, frame3));
    const i = Math.floor(pos), j = loop2 ? (i + 1) % n : Math.min(n - 1, i + 1), mix2 = smooth2(pos - i);
    return frames2[i].map((v, k) => v + (frames2[j][k] - v) * mix2);
  }
  function fighterPose(o = {}) {
    const t = o.animTime || 0, s = o.animState || "idle", a = Math.max(0, o.actionTime ?? t % 0.32);
    const walk2 = s === "walk", jump = s === "jump", fly3 = s === "fly", dash = s === "dash";
    const gait = sampleFrames(WALK_FRAMES, t * 18, true), stride = walk2 ? gait[0] : 0;
    const duration = o.actionDuration || ANIMATION_TIMING.punch.duration;
    const strike = sampleFrames(ATTACK_FRAMES, timedFrame(ANIMATION_TIMING.punch.keys, a * ANIMATION_TIMING.punch.duration / duration)), hit = s === "attack" ? strike[0] : 0;
    const cast = s === "cast" ? smooth2(a / 0.16) : 0, land = clamp3((o.landingTimer || 0) / 0.16), air = jump || fly3 || dash || s === "cast" && !!o.inAir;
    const recoil = clamp3((o.hitFlash || 0) / ANIMATION_TIMING.hit.duration);
    const legs = sampleFrames(AIR_FRAMES, clamp3(((o.vy || 0) + 225) / 450) * 5);
    const pose3 = {
      stride: stride * 5,
      bob: walk2 ? gait[3] : fly3 ? Math.sin(t * 5) * 1.4 : Math.sin(t * TAU_IDLE) * 0.6,
      lean: (dash ? 5 : fly3 ? 2 : s === "attack" ? strike[1] : walk2 ? gait[4] : 0) - Math.sin(recoil * Math.PI) * 2.5,
      squash: land * 0.12,
      farFoot: [-5 - stride * 6, air ? legs[0] : -2 - (walk2 ? gait[2] : 0)],
      nearFoot: [5 + stride * 6, air ? legs[1] : -2 - (walk2 ? gait[1] : 0)],
      farKnee: [-6 - stride * 2.5, air ? legs[2] : -9 - (walk2 ? gait[2] * 0.4 : 0)],
      nearKnee: [6 + stride * 2.5, air ? legs[3] : -9 - (walk2 ? gait[1] * 0.4 : 0)],
      farHand: [-10 + stride * 4 - hit * 0.15, air ? -25 : -18 + stride * 1.5],
      farElbow: [-11 + stride, -24],
      nearHand: [10 - stride * 4 + hit, -18 + stride * 2 - cast * 13 - (air ? 5 : 0) + (s === "attack" ? strike[2] : 0)],
      nearElbow: [11 - stride * 2 + hit * 0.35, -24 + stride * 1.5 - cast * 4],
      hit,
      cast,
      air,
      blink: t % 4.1 > 3.94,
      scarf: Math.sin(t * (walk2 ? 13 : 4) - 0.7) * 2 + (walk2 ? 4 : fly3 ? 7 : 0) + hit * 0.14
    };
    const clip = s === "cast" ? sampleSkillClip(o.skillId, a, o.actionDuration) : null;
    if (clip) {
      for (const name of ["nearHand", "farHand", "nearElbow", "farElbow", "lean"]) pose3[name] = clip[name];
      pose3.cast = clip.energy;
      pose3.skillEnergy = clip.energy;
      pose3.offhandEnergy = clip.bothHands ? clip.energy : 0;
      pose3.skillColor = clip.color;
      pose3.skillPhase = clip.phase;
    } else {
      pose3.skillEnergy = 0;
      pose3.offhandEnergy = 0;
      pose3.skillColor = "#9bdef4";
      pose3.skillPhase = "none";
    }
    return pose3;
  }
  var actors = /* @__PURE__ */ new WeakMap();
  function mixedFighterPose(o = {}) {
    const next = fighterPose(o);
    if (!o.actor) return next;
    const last = actors.get(o.actor), now = o.animTime || 0;
    if (!last || now < last.time || now - last.time > 0.25) {
      actors.set(o.actor, { pose: next, time: now });
      return next;
    }
    const blend = 1 - Math.exp(-Math.max(0, now - last.time) * 30), out = {};
    for (const k of Object.keys(next)) {
      const v = next[k], old = last.pose[k];
      out[k] = Array.isArray(v) ? v.map((n, i) => old[i] + (n - old[i]) * blend) : typeof v === "number" ? old + (v - old) * blend : v;
    }
    actors.set(o.actor, { pose: out, time: now });
    return out;
  }

  // js/illustratedFighter.js
  var TAU5 = Math.PI * 2;
  var INK4 = "#263044";
  var heads = /* @__PURE__ */ new Map();
  var COLORS = { hoa: ["#f9dcac", "#dba076", "#a95350", "#653c50", "#e7bf79"], thuy: ["#c9e9e8", "#7cb8c5", "#3b6a90", "#2b3c64", "#c7c5a0"], loi: ["#e7d7f0", "#b6a4cd", "#6b558c", "#383653", "#d5bb87"] };
  function shape3(c, p2, fill, outline = INK4, w = 0.42) {
    c.beginPath();
    p2.forEach((a, i) => {
      if (!i) c.moveTo(a[0], a[1]);
      else if (a.length === 4) c.quadraticCurveTo(...a);
      else if (a.length === 6) c.bezierCurveTo(...a);
      else c.lineTo(...a);
    });
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (outline) {
      c.lineWidth = w;
      c.strokeStyle = outline;
      c.stroke();
    }
  }
  function ellipse2(c, x, y, rx, ry, col, outline = null, w = 0.3) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU5);
    c.fillStyle = col;
    c.fill();
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function stroke3(c, p2, col, w = 0.3) {
    c.beginPath();
    p2.forEach((a, i) => {
      if (!i) c.moveTo(...a);
      else if (a.length === 4) c.quadraticCurveTo(...a);
      else if (a.length === 6) c.bezierCurveTo(...a);
      else c.lineTo(...a);
    });
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function linear(c, x, y, xx, yy, colors) {
    const g = c.createLinearGradient(x, y, xx, yy);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function radial(c, x, y, r, colors) {
    const g = c.createRadialGradient(x - r * 0.25, y - r * 0.25, 0.1, x, y, r);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function headSurface(form, academy, hat, blink, focus) {
    const key2 = [form, academy, hat, blink, focus].join(":");
    if (heads.has(key2)) return heads.get(key2);
    const cv = document.createElement("canvas");
    cv.width = 240;
    cv.height = 248;
    const c = cv.getContext("2d");
    c.scale(8, 8);
    c.translate(15, 23);
    c.lineCap = "round";
    c.lineJoin = "round";
    const master = form === "archmage", hair = master ? ["#f5e9d1", "#c4cbd2", "#8697b0", "#4c5b78"] : academy === "hoa" ? ["#a19ca9", "#685d75", "#38354d", "#202b40"] : academy === "loi" ? ["#aaa3bf", "#71688c", "#403c5c", "#272c44"] : ["#9caecc", "#5c779d", "#304762", "#202e45"];
    shape3(c, [[-8.8, 1], [-11, -3, -9.8, -8.8], [-10.5, -13, -6.3, -16], [-3, -20, 2, -18], [6.5, -20, 10, -15], [13, -11, 10.3, -6], [12, -2, 9, 2], [7, 5, 5.5, 7], [-4, 8, -8.8, 1]], linear(c, -8, -17, 8, 4, [hair[1], hair[2], hair[3]]), INK4, 0.55);
    shape3(c, [[-7.9, -7], [-5, -11, 1, -10.1], [6.7, -10.3, 8.7, -5.6], [9.8, -1.9, 8.3, 3.3], [7, 7, 2.1, 9.2], [-1.2, 10, -5.4, 6.3], [-8.5, 3, -7.9, -7]], radial(c, -2, -2, 14, ["#fff0d7", "#f0c4a2", "#d49680", "#ad7070"]), "#624c51", 0.44);
    c.save();
    c.clip();
    shape3(c, [[5, -10], [11, -6], [10, 6], [3, 10], [-2, 8.6], [3.7, 6.4, 5.9, 2], [6.8, -3, 5, -10]], "#bd7b7950", null);
    shape3(c, [[-6, 3], [-2, 6, 0.7, 7.1], [4.1, 7.8, 5.9, 5], [3.8, 9, -0.3, 8.9], [-5, 7, -6, 3]], "#fff0c933", null);
    c.restore();
    ellipse2(c, -8, 1, 1.7, 2.7, linear(c, -10, -1, -7, 3, ["#f2c6a0", "#c58b7a"]), "#695354");
    stroke3(c, [[-8.6, -0.2], [-7.4, 0.2, -8.1, 2]], "#a46f6b", 0.35);
    for (const [x, y, rx] of [[-2.55, 0.8, 2.9], [4.6, 0.65, 2.3]]) {
      if (blink) {
        stroke3(c, [[x - rx, y], [x, y + 1.1, x + rx, y - 0.2]], "#3c354a", 0.65);
        continue;
      }
      shape3(c, [[x - rx, y - 1.45], [x - 0.7, y - 2.5, x + rx, y - 1.1], [x + rx - 0.1, y + 1.7, x + 0.4, y + 2.3], [x - rx + 0.3, y + 2, x - rx, y - 1.45]], linear(c, x, y - 2, x, y + 3, ["#d5d9dc", "#fffaf0", "#efe5d3"]), "#5f4d58", 0.34);
      const eye2 = academy === "thuy" ? ["#b8f1e3", "#4f9cb6", "#315c82"] : academy === "loi" ? ["#dcb6ef", "#9876b6", "#55456d"] : ["#f7d498", "#b98c50", "#674d4f"];
      c.save();
      c.beginPath();
      c.ellipse(x + 0.45, y + 0.4, rx * 0.64, 2.05, 0, 0, TAU5);
      c.clip();
      c.fillStyle = linear(c, 0, y - 2, 0, y + 2.6, [eye2[2], eye2[1], eye2[0]]);
      c.fillRect(x - rx, y - 2.3, rx * 2, 5);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU5 / 12;
        stroke3(c, [[x + 0.45 + Math.cos(a) * 0.7, y + 0.4 + Math.sin(a) * 0.9], [x + 0.45 + Math.cos(a) * rx * 0.61, y + 0.4 + Math.sin(a) * 1.9]], i % 2 ? eye2[2] : eye2[0], 0.1);
      }
      ellipse2(c, x + 0.5, y + 0.25, 0.56, 1.45, "#283140");
      c.restore();
      ellipse2(c, x - 0.3, y - 0.6, 0.75, 0.68, "#fffdf4");
      ellipse2(c, x + 1.1, y + 1.2, 0.29, 0.32, "#fbefd4");
      stroke3(c, [[x - rx - 0.15, y - 1.4], [x - 0.5, y - 2.35, x + rx + 0.15, y - 1.1]], "#303047", 0.72);
      stroke3(c, [[x - rx + 0.1, y - (focus ? x < 0 ? 3.4 : 2.5 : 3.3)], [x + 0.2, y - 3.6, x + rx, y - (focus ? x < 0 ? 2.5 : 3.4 : 3.1)]], hair[3], 0.55);
    }
    stroke3(c, [[1.9, 2.9], [2.8, 4.4], [1.7, 4.65]], "#ba8275", 0.24);
    stroke3(c, [[-0.6, 6.1], [1.9, 7.4, 4.4, 5.9]], "#995f64", 0.36);
    stroke3(c, [[0.3, 7.3], [2.1, 7.8, 3.2, 7]], "#ffe6c0", 0.26);
    ellipse2(c, -4.8, 4.1, 1.3, 0.7, "#e9999333");
    const locks = [
      [[-9.3, -2], [-11.8, -8, -7.5, -13], [-6.4, -16, -4.4, -18.1], [-5.6, -10, -3.8, -7], [-5.5, -2.6, -7.4, 1.8], [-7.7, -2, -9.3, -2]],
      [[-8, -9], [-6.9, -17, -1.4, -19.6], [-3.5, -14, -1, -12.4], [-0.7, -7.3, -4.8, -3.8], [-4.8, -8.2, -8, -9]],
      [[-3.3, -13], [-0.6, -21.2, 5, -20.1], [1.6, -17.5, 3.6, -14.5], [3.2, -8.2, -1, -4.6], [-0.9, -9.5, -3.3, -13]],
      [[1.3, -13.8], [6, -20, 10.7, -17], [8.8, -16.4, 8, -12.2], [6.4, -8.2, 3.3, -6.2], [5, -11.5, 1.3, -13.8]],
      [[6.7, -12.8], [11, -16.5, 13, -12.2], [10.4, -12.8, 9.9, -8.4], [9.9, -5.6, 7.2, -3.1], [7.9, -8, 6.7, -12.8]],
      [[-4, -8], [-3.5, -13, 0.4, -13], [2.3, -9.3, -0.2, -5.2], [-1.6, -2.4, -3.1, -1.1], [-2.8, -5.6, -4, -8]],
      [[2, -9.5], [5.1, -13.6, 7.8, -10.6], [8.2, -6.5, 5, -2.7], [4.9, -6.7, 2, -9.5]],
      [[8, -6], [11.7, -7.1, 10.2, -1.2], [9.9, 1.6, 8.4, 3.9], [8.7, -0.3, 7.5, -1.5], [8, -6]]
    ];
    locks.forEach((pts, i) => {
      shape3(c, pts, linear(c, -6, -19, 8, 1, [hair[0], hair[1], hair[2], hair[3]]), "#273147", 0.36);
      c.save();
      c.clip();
      const bx = -8 + i * 2.6;
      stroke3(c, [[bx, -18], [bx - 3, -12, bx + 0.5, -7], [bx + 1, -4, bx - 1, -1]], hair[0] + "88", 0.25);
      stroke3(c, [[bx + 1, -17], [bx - 1, -10, bx + 2, -5]], hair[3] + "88", 0.19);
      c.restore();
    });
    if (hat !== "none") {
      const band2 = COLORS[academy] || COLORS.hoa;
      shape3(c, [[-8.5, -5.8], [-0.5, -6.4, 8.4, -4.7], [8.8, -2.8], [0, -4.2, -8.3, -3.8]], linear(c, 0, -6, 0, -3, [band2[1], band2[2], band2[3]]), "#344052", 0.33);
      shape3(c, [[-3, -5.9], [3.8, -5.3], [3.7, -3.1], [-3.2, -3.6]], linear(c, -2, -6, 2, -3, ["#e2ebea", "#94afc1", "#5f7d96"]), "#455169", 0.28);
      stroke3(c, [[-0.3, -5.1], [1.1, -4.1], [-0.3, -3.7], [-1, -4.5], [-0.3, -5.1]], "#fff1c6", 0.22);
    }
    heads.set(key2, cv);
    return cv;
  }
  function limb(c, a, b, d, width, colors, kind = "arm") {
    const nodes = [], left = [], right = [], profile = kind === "leg" ? [1, 1.14, 0.8, 0.72, 0.91, 0.7, 0.52] : [0.82, 0.98, 0.72, 0.63, 0.82, 0.6, 0.43];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, u = t < 0.5 ? t * 2 : (t - 0.5) * 2, A = t < 0.5 ? a : b, B2 = t < 0.5 ? b : d;
      nodes.push([A[0] + (B2[0] - A[0]) * u, A[1] + (B2[1] - A[1]) * u]);
    }
    nodes.forEach(([x, y], i) => {
      const prev = nodes[Math.max(0, i - 1)], next = nodes[Math.min(32, i + 1)], dx2 = next[0] - prev[0], dy2 = next[1] - prev[1], len3 = Math.hypot(dx2, dy2) || 1, at7 = i / 32 * 6, k = Math.min(5, Math.floor(at7)), r = width * (profile[k] + (profile[k + 1] - profile[k]) * (at7 - k));
      left.push([x - dy2 / len3 * r, y + dx2 / len3 * r]);
      right.push([x + dy2 / len3 * r, y - dx2 / len3 * r]);
    });
    shape3(c, [...left, ...right.reverse()], linear(c, a[0] - width, a[1], d[0] + width, d[1], colors), "#414052", 0.27);
    c.save();
    c.clip();
    stroke3(c, [[a[0] - width * 0.35, a[1]], [b[0] - width * 0.35, b[1], d[0] - width * 0.2, d[1]]], colors[0] + "66", 0.4);
    stroke3(c, [[a[0] + width * 0.5, a[1] + 0.5], [b[0] + width * 0.45, b[1] + 0.3, d[0] + width * 0.25, d[1] - 0.5]], colors[3] + "88", 0.45);
    c.restore();
    const dx = d[0] - a[0], dy = d[1] - a[1], len2 = Math.hypot(dx, dy) || 1, nx = -dy / len2, ny = dx / len2;
    stroke3(c, [[b[0] - nx * width * 0.4, b[1] - ny * width * 0.4], [b[0] - 0.2, b[1] + 0.3], [b[0] + nx * width * 0.4, b[1] + ny * width * 0.4]], colors[3] + "77", 0.2);
  }
  function fist(c, wrist, elbow, colors) {
    const angle = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
    c.save();
    c.translate(...wrist);
    c.rotate(angle);
    shape3(c, [[-0.8, -1.1], [0.3, -1.7, 1.5, -1.25], [2.2, -0.8, 2.05, 0.2], [2, 1.2, 1.1, 1.45], [-0.6, 1.3], [-1.2, 0.6, -0.8, -1.1]], linear(c, -1, -1.4, 2, 1.5, colors), "#775d66", 0.26);
    shape3(c, [[-0.6, -1], [0.6, -1.6, 1, -0.6], [0.7, 0.2, -0.25, 0.25], [-1, 0.05, -0.6, -1]], colors[1], null);
    for (const yy of [-0.72, -0.12, 0.47]) stroke3(c, [[1.3, yy], [1.8, yy + 0.1]], colors[3], 0.15);
    stroke3(c, [[-1.15, -1], [-1.15, 1]], "#738198", 0.65);
    c.restore();
  }
  function castingHand(c, wrist, elbow, colors) {
    c.save();
    c.translate(...wrist);
    c.rotate(Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]));
    const fill = linear(c, -1, -2, 3, 2, colors);
    shape3(c, [[-1, -1.15], [0.5, -1.7, 1.6, -1.3], [2.1, -0.8, 1.9, 0.6], [1.1, 1.6, -0.5, 1.25], [-1, -1.15]], fill, "#775d66", 0.24);
    const fingers = [[1, -1, 3.8, -2.1], [1.6, -0.5, 4.6, -0.9], [1.7, 0.1, 4.4, 0.35], [1.4, 0.7, 3.7, 1.5]];
    for (const [x, y, xx, yy] of fingers) {
      stroke3(c, [[x, y], [(x + xx) * 0.5, y, xx, yy]], "#936c70", 0.7);
      stroke3(c, [[x, y], [(x + xx) * 0.5, y, xx, yy]], colors[1], 0.43);
    }
    stroke3(c, [[0.3, -0.8], [0.1, -2, -0.7, -2.45]], "#936c70", 0.85);
    stroke3(c, [[0.3, -0.8], [0.1, -2, -0.7, -2.45]], colors[1], 0.56);
    stroke3(c, [[-1.05, -1.05], [-1.05, 1]], "#738198", 0.65);
    c.restore();
  }
  function boot(c, F, K2, far, air) {
    if (!air && F[1] > -2.6) ellipse2(c, F[0] + 1, F[1] + 1.7, 4.1, 0.55, "#182b3744");
    c.save();
    c.translate(F[0], F[1]);
    if (air) c.rotate(Math.max(-0.25, Math.min(0.3, (F[0] - K2[0]) * 0.025)));
    shape3(c, [[-1.8, -4.8], [1.9, -4.8], [2.1, -2.6, 2.8, -1.3], [5.4, -0.6, 5, 0.8], [4.3, 1.45, 2.1, 1.35], [-2.5, 1.2], [-3, -0.1, -2.1, -1.1], [-1.8, -4.8]], linear(c, -2, -4, 4, 1, far ? ["#5c5e6c", "#3c4557", "#273349"] : ["#89818a", "#555766", "#303d53"]), "#313c50", 0.3);
    stroke3(c, [[-2.2, 0.75], [0.5, 1.1, 4.5, 0.8]], "#a7b6c4", 0.32);
    for (let j = 0; j < 4; j++) stroke3(c, [[-1.55, -4.4 + j * 0.65], [1.6, -4.05 + j * 0.65]], j % 2 ? "#b3b7bd" : "#ded5c4", 0.23);
    stroke3(c, [[1.8, -1.6], [3, -1.1, 3.5, -0.4]], "#a6a2a7", 0.22);
    c.restore();
  }
  function drawIllustratedFighter(c, x, y, o = {}) {
    const p2 = mixedFighterPose(o), form = getEvolution(o.level || 1).id, elite = ["mage", "archmage"].includes(form), master = form === "archmage";
    const pal = o.disciple ? COLORS.thuy : COLORS[o.academy] || COLORS.hoa, skin = ["#ffe3bf", "#eac0a0", "#cf9987", "#9a6b70"], pants = ["#91a3bb", "#566b87", "#34465e", "#253148"];
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    c.translate(x, y);
    if (o.disciple) c.scale(0.82, 0.82);
    c.scale(o.flip ? -1 : 1, 1);
    c.translate(p2.lean * 0.65, -p2.bob * 0.6);
    c.scale(1 + p2.squash * 0.6, 1 - p2.squash * 0.6);
    c.lineJoin = "round";
    c.lineCap = "round";
    if (o.hitFlash > 0) c.filter = "brightness(1.5)";
    shape3(c, [[-4, -28], [-11, -26, -12 - p2.scarf * 0.6, -18], [-14 - p2.scarf * 0.7, -8, -12 - p2.scarf * 0.5, -3], [-10 - p2.scarf * 0.4, -6, -8, -5], [-6, -11, -2, -20]], linear(c, -11, -25, 0, -4, [pal[1], pal[2], pal[3]]));
    for (let i = 0; i < 5; i++) {
      const xx = -5 - i * 1.45;
      stroke3(c, [[xx, -25], [xx - 3 - p2.scarf * 0.4, -16, xx - 2 - p2.scarf * 0.4, -7]], i % 2 ? pal[0] + "66" : pal[3] + "99", i % 2 ? 0.23 : 0.5);
    }
    stroke3(c, [[-10, -23], [-14 - p2.scarf * 0.4, -13, -11 - p2.scarf * 0.4, -5]], pal[4], 0.27);
    const foot = (q) => [q[0] * 0.86, q[1] * 0.88], knee = (q) => [q[0] * 0.8, q[1] * 0.9 - 1];
    for (const [h, k, f, far] of [[-3, p2.farKnee, p2.farFoot, true], [3, p2.nearKnee, p2.nearFoot, false]]) {
      const K2 = knee(k), F = foot(f);
      limb(c, [h, -15], K2, [F[0], F[1] - 2], 3, far ? [pants[1], pants[2], pants[3], pants[3]] : pants, "leg");
      stroke3(c, [[h - 1, -13], [K2[0] - 2, K2[1], K2[0] + 1, K2[1] + 1], [F[0] - 0.4, F[1] - 5]], "#b2c4d955", 0.32);
      stroke3(c, [[K2[0] - 2, K2[1]], [K2[0] + 1, K2[1] + 1], [K2[0] - 1, K2[1] + 2]], "#18283d77", 0.35);
      boot(c, F, K2, far, p2.air);
    }
    const guard = 1 - Math.min(1, (p2.skillEnergy || 0) * 2 + Math.abs(p2.hit || 0) / 4);
    const hand = (q) => [q[0] * 0.87, q[1] * 0.84 - (q === p2.nearHand ? 4 + guard * 7 : 0)], elbow = (q) => [q[0] * 0.87 + (q === p2.nearElbow ? guard * 2 : 0), q[1] * 0.84 - (q === p2.nearElbow ? 1.7 - guard : 0)];
    limb(c, [-6, -25], elbow(p2.farElbow), hand(p2.farHand), 2.6, ["#d4aa94", "#bd8c7f", "#9b6f71", "#705867"]);
    (p2.offhandEnergy > 0.12 ? castingHand : fist)(c, hand(p2.farHand), elbow(p2.farElbow), skin);
    shape3(c, [[-5.5, -28], [-2, -30, 2, -28.8], [5.8, -28, 7.4, -24.5], [6.4, -20, 5.9, -17], [6, -14.5, 7, -12.8], [-6.5, -12.8], [-6.1, -17, -7.1, -22], [-8.2, -26, -5.5, -28]], linear(c, -6, -27, 6, -13, [pal[0], pal[1], pal[2], pal[3]]));
    shape3(c, [[1.2, -27], [4.8, -26, 5.7, -23], [4.6, -18, 6, -14], [-0.3, -14], [1.9, -18, 0.5, -21]], pal[3] + "77", null);
    shape3(c, [[-4.4, -28], [-1.7, -28.7], [0.8, -24.7], [-1.7, -17.2], [-3.7, -18.2]], linear(c, -4, -27, 0, -18, ["#fff1d6", "#d8c9af", "#a89a92"]), INK4, 0.3);
    shape3(c, [[3.3, -27.8], [0.8, -24.7], [1.7, -18.1], [3.6, -20]], pal[0], INK4, 0.25);
    for (let i = 0; i < 5; i++) {
      const yy = -24 + i * 1.8;
      stroke3(c, [[-5.5, yy], [-4.6, yy + 0.4, -5.3, yy + 1]], pal[4], 0.18);
    }
    stroke3(c, [[-5.7, -26], [-6, -20, -4.8, -15]], pal[0] + "99", 0.22);
    for (const [yy, dx] of [[-22, -0.5], [-19, 0.3], [-16, -0.2]]) {
      stroke3(c, [[2.3, yy], [4, yy - 0.6], [5.5 + dx, yy + 0.3]], pal[3], 0.25);
      stroke3(c, [[-5, yy + 1], [-3.4, yy + 0.4]], pal[0] + "aa", 0.22);
    }
    shape3(c, [[-6, -14.8], [6.4, -14.8], [6.4, -12], [-6.3, -12]], linear(c, 0, -15, 0, -12, ["#b69a6a", "#7e6b52", "#4e4950"]), INK4, 0.3);
    ellipse2(c, 0.8, -13.4, 1.4, 1.25, "#b99f68", "#efdb9f", 0.3);
    ellipse2(c, 0.8, -13.4, 0.75, 0.7, "#79694f");
    shape3(c, [[1, -12], [3, -12], [3.6, -7], [2.3, -6.2], [1.6, -8.7]], pal[2], INK4, 0.28);
    if (form !== "novice") for (const side of [-1, 1]) {
      shape3(c, [[side * 4.3, -28], [side * 7.2, -28], [side * 9, -25.7], [side * 7.8, -23.7], [side * 4, -25.1]], linear(c, -5, -28, 7, -23, ["#e7d2a5", "#b39b73", "#75687a"]), INK4, 0.32);
      stroke3(c, [[side * 5, -27], [side * 7, -26.8], [side * 8, -25.5]], "#fff0c4", 0.22);
    }
    if (elite) {
      for (const side of [-1, 1]) {
        shape3(c, [[side * 3, -13], [side * 6, -13], [side * 8, -6, side * 8.5, -1.5], [side * 4.5, -3], [side * 2.5, -9]], linear(c, -7, -13, 7, 0, [pal[1], pal[2], pal[3]]), INK4, 0.32);
        stroke3(c, [[side * 5, -11], [side * 7, -4], [side * 7.5, -3]], pal[4], 0.25);
      }
      shape3(c, [[-1.3, -22], [0, -24], [1.4, -22], [0, -19.8]], "#8cdee3", "#e1f9f3", 0.25);
    }
    shape3(c, [[-2.4, -31], [3, -31], [3.2, -27.4], [0.5, -25.9], [-2.4, -27]], linear(c, -2, -31, 3, -26, skin), INK4, 0.35);
    const head2 = headSurface(form, o.disciple ? "thuy" : o.academy || "hoa", o.hat, p2.blink && p2.skillEnergy < 0.2, p2.skillEnergy > 0.2);
    c.drawImage(head2, -15, -59, 30, 31);
    const H = hand(p2.nearHand), E2 = elbow(p2.nearElbow);
    limb(c, [6, -25], E2, H, 2.55, skin);
    const shoulder = [6, -25], cuff = [6 + (E2[0] - 6) * 0.42, -25 + (E2[1] + 25) * 0.42];
    limb(c, shoulder, [(shoulder[0] + cuff[0]) * 0.5, (shoulder[1] + cuff[1]) * 0.5], cuff, 2.8, [pal[0], pal[1], pal[2], pal[3]]);
    stroke3(c, [[cuff[0] - 0.8, cuff[1] + 0.8], [cuff[0] + 0.8, cuff[1] - 0.8]], pal[4], 0.35);
    (p2.skillEnergy > 0.12 ? castingHand : fist)(c, H, E2, skin);
    if (master) {
      c.save();
      c.globalAlpha = 0.32;
      c.strokeStyle = pal[4];
      c.lineWidth = 0.27;
      c.beginPath();
      c.ellipse(0, -27, 15, 20, 0, 0, TAU5);
      c.stroke();
      c.restore();
    }
    const light = (h, energy) => {
      if (energy < 0.02) return;
      c.save();
      c.globalCompositeOperation = "screen";
      const col = p2.skillColor || "#9cdef3", r = 3 + energy * 5, g = c.createRadialGradient(h[0] + 2, h[1], 0, h[0] + 2, h[1], r);
      g.addColorStop(0, "#fff6dc");
      g.addColorStop(0.3, col + "bb");
      g.addColorStop(1, col + "00");
      c.globalAlpha = energy;
      c.fillStyle = g;
      c.fillRect(h[0] + 2 - r, h[1] - r, r * 2, r * 2);
      c.strokeStyle = col;
      c.lineWidth = 0.3;
      c.beginPath();
      c.ellipse(h[0] + 2, h[1], r * 0.7, r * 0.4, (o.animTime || 0) * 5, 0, TAU5);
      c.stroke();
      c.restore();
    };
    light(H, p2.skillEnergy || 0);
    light(hand(p2.farHand), p2.offhandEnergy || 0);
    c.restore();
  }

  // js/renderer.js
  var VIEW_W = 640;
  var VIEW_H = 360;
  var VIEW_OY = -76;
  var PixelRenderer = class {
    constructor(canvas2, textCanvas) {
      this.canvas = canvas2;
      this.canvas.width = 1920;
      this.canvas.height = 1080;
      this.ctx = canvas2.getContext("2d", { alpha: false, desynchronized: true });
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = "high";
      canvas2.dataset.renderer = "pixel-art-2d";
      this.textCanvas = textCanvas;
      if (this.textCanvas) {
        this.textCanvas.width = 1280;
        this.textCanvas.height = 720;
        this.tctx = this.textCanvas.getContext("2d");
      }
      this.fxCanvas = document.createElement("canvas");
      this.fxCanvas.width = VIEW_W;
      this.fxCanvas.height = VIEW_H;
      this.fxCtx = this.fxCanvas.getContext("2d");
      this.frame = createFrame(VIEW_W, VIEW_H, 0, VIEW_OY);
      this.img = this.fxCtx.createImageData(VIEW_W, VIEW_H);
      this.camX = 0;
      this.monsterRenderer = new MonsterRenderer();
      this.portalRight = createFx(portal_exports, { x: PORTAL_X, y: PORTAL_Y, width: 15, height: 26, seed: 4 });
      this.portalLeft = createFx(portal_exports, { x: LEFT_PORTAL_X, y: LEFT_PORTAL_Y, width: 13, height: 22, seed: 9 });
      this.petVisual = null;
      this.petKey = "";
      this.sceneCache = null;
      this.backdropCache = null;
      this.backdropAt = -1;
    }
    render(dt, timeSec2, state2, world2, player2, disciple2, combat2) {
      const desiredHeight = Math.min(1080, Math.max(720, Math.round(this.canvas.clientHeight * (globalThis.devicePixelRatio || 1) / 18) * 18));
      const desiredWidth = Math.round(desiredHeight * 16 / 9);
      if (this.canvas.height !== desiredHeight) {
        this.canvas.width = desiredWidth;
        this.canvas.height = desiredHeight;
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = "high";
      }
      this.rasterScale = this.canvas.width / VIEW_W;
      const portrait = this.canvas.clientWidth / this.canvas.clientHeight < 1;
      const targetCam = portrait ? player2.x - VIEW_W / 2 : Math.max(0, Math.min(WORLD_W - VIEW_W, player2.x - VIEW_W / 2));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);
      const ox = this.camX;
      const ctx = this.ctx;
      ctx.save();
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.scale(this.rasterScale, this.rasterScale);
      const reg = { ...world2.region, ...provinceVisual(world2.province.id) };
      const skyCols = reg.sky;
      const gndCols = reg.ground;
      const skyEndY = GROUND_Y - VIEW_OY;
      if (!this.backdropCache || this.backdropProvince !== world2.province.id) {
        if (!this.backdropCache) {
          this.backdropCache = document.createElement("canvas");
          this.backdropCache.width = 3840;
          this.backdropCache.height = 1080;
        }
        const b = this.backdropCache.getContext("2d");
        b.setTransform(3, 0, 0, 3, 0, 0);
        b.clearRect(0, 0, 1280, 360);
        drawLushBackdrop(b, 0, 0, reg);
        b.save();
        b.globalAlpha = 0.82;
        drawProvinceScenery(b, world2.province, 0, 0, skyEndY);
        b.restore();
        b.save();
        b.setTransform(-1, 0, 0, 1, 3840, 0);
        b.drawImage(this.backdropCache, 0, 0, 1920, 1080, 0, 0, 1920, 1080);
        b.restore();
        this.backdropProvince = world2.province.id;
        this.backdropAt = timeSec2;
      }
      ctx.drawImage(this.backdropCache, Math.max(0, ox * 0.2) * 3, 0, 1920, 1080, 0, 0, 640, 360);
      ctx.save();
      ctx.translate(-ox, -VIEW_OY);
      if (!this.sceneCache || this.sceneProvince !== world2.province.id) {
        this.sceneCache = document.createElement("canvas");
        this.sceneCache.width = (WORLD_W + 160) * 3;
        this.sceneCache.height = 1080;
        const s = this.sceneCache.getContext("2d");
        s.scale(3, 3);
        s.translate(80, -VIEW_OY);
        drawForegroundGrove(s, -130, GROUND_Y, reg, 0);
        for (const camera of [0, 640, 1280]) {
          drawForegroundGrove(s, camera, GROUND_Y, reg, 0);
          drawLushGround(s, camera, GROUND_Y, reg, 0);
        }
        for (const plat of PLATFORMS) drawFloatingIsland(s, plat, reg, null, GROUND_Y);
        drawVillage(s, GROUND_Y, 0);
        this.sceneProvince = world2.province.id;
      }
      ctx.drawImage(this.sceneCache, (ox + 80) * 3, 0, VIEW_W * 3, 1080, ox, VIEW_OY, VIEW_W, 360);
      drawPlatformWater(ctx, PLATFORMS, timeSec2, GROUND_Y, ox);
      this.drawFarmPlots2D(ctx, state2, timeSec2);
      this.drawMonolith2D(ctx, state2, world2.province, timeSec2);
      for (const d of world2.drops) {
        const bob2 = Math.sin(timeSec2 * 5 + d.x) * 2;
        const col = d.type === "gold" ? "#fde047" : d.type === "stone" ? "#38bdf8" : d.type === "jewel" ? "#f43f5e" : "#e879f9";
        ctx.fillStyle = col;
        ctx.strokeStyle = "#141122";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(d.x, d.y - 5 + bob2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      for (const e of world2.enemies) {
        if (e.x < ox - 110 || e.x > ox + VIEW_W + 110) continue;
        if (e.y < GROUND_Y - 2) {
          ctx.fillStyle = "rgba(0,0,0,0.3)";
          ctx.beginPath();
          ctx.ellipse(e.x, GROUND_Y + 1, 9, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        this.drawMonster2D(ctx, e, timeSec2);
      }
      if (disciple2) {
        if (disciple2.y < GROUND_Y - 2) {
          ctx.fillStyle = "rgba(0,0,0,0.28)";
          ctx.beginPath();
          ctx.ellipse(disciple2.x, GROUND_Y + 1, 8, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        drawIllustratedFighter(ctx, disciple2.x, disciple2.y, {
          level: state2.level,
          academy: state2.academy,
          disciple: true,
          hat: "nonla",
          actor: disciple2,
          animState: disciple2.animState,
          animTime: disciple2.animTime,
          actionTime: disciple2.actionTime,
          flip: disciple2.flip,
          isDisciple: true,
          alpha: state2.disciple.fusionTimer > 0 ? 0.45 : 1
        });
      }
      for (const c of combat2.clones) {
        drawIllustratedFighter(ctx, c.x, c.y, {
          level: state2.level,
          academy: state2.academy,
          hat: state2.hat,
          animState: "fly",
          animTime: c.animT,
          flip: c.flip,
          alpha: 0.65
        });
      }
      if (player2.y < GROUND_Y - 2) {
        ctx.fillStyle = "rgba(0,0,0,0.32)";
        ctx.beginPath();
        ctx.ellipse(player2.x, GROUND_Y + 1, 10, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const g of player2.ghosts) {
        drawIllustratedFighter(ctx, g.x, g.y, {
          level: state2.level,
          academy: state2.academy,
          hat: state2.hat,
          animState: "dash",
          animTime: 0,
          flip: g.flip,
          alpha: g.alpha * 0.55
        });
      }
      const mountOffsetY = state2.activeMount !== "none" ? -24 : 0;
      if (state2.activeMount !== "none") {
        drawHDMount(ctx, player2.x, player2.y, player2.flip, state2.activeMount, timeSec2);
      } else if (player2.isFlying) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
        ctx.beginPath();
        ctx.ellipse(player2.x, player2.y + 1, 11, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawIllustratedFighter(ctx, player2.x, player2.y + mountOffsetY, {
        level: state2.level,
        academy: state2.academy,
        hat: state2.hat,
        actor: player2,
        animState: player2.animState,
        animTime: player2.animTime,
        actionTime: player2.actionTime,
        skillId: player2.skillId,
        inAir: player2.isFlying || !player2.isGrounded,
        actionDuration: player2.actionDuration,
        hitFlash: player2.hitFlash,
        vy: player2.vy,
        landingTimer: player2.landingTimer,
        flip: player2.flip,
        upgradeLv: state2.derived.maxEquipLv,
        awakened: state2.awakenedTimer > 0,
        combo: combat2.combo
      });
      ctx.restore();
      ctx.restore();
      const f = clearFrame(this.frame);
      f.ox = Math.round(ox);
      f.oy = VIEW_OY;
      this.portalLeft.update(dt);
      this.portalRight.update(dt);
      const activePet = getActivePet(state2);
      if (activePet) {
        const key2 = activePet.uid + "_" + activePet.fx;
        if (this.petKey !== key2) {
          this.petKey = key2;
          this.petVisual = { x: player2.x - 30, y: player2.y - 23 };
        }
        const targetX = player2.x + (player2.flip ? 32 : -32), targetY = player2.y - 25;
        const blend = 1 - Math.exp(-dt * 7);
        const snap = Math.hypot(this.petVisual.x - targetX, this.petVisual.y - targetY) > 180;
        this.petVisual.x += (targetX - this.petVisual.x) * (snap ? 1 : blend);
        this.petVisual.y += (targetY - this.petVisual.y) * (snap ? 1 : blend);
        this.petVisual.flip = player2.flip;
      }
      for (const p2 of combat2.projectiles) p2.fxInst.draw(f);
      for (const bh of combat2.blackHoles) bh.fxInst.draw(f);
      for (const fx of combat2.fxList) fx.inst.draw(f);
      if (combat2.projectiles.length || combat2.blackHoles.length || combat2.fxList.length) {
        composite(f, this.img.data, null);
        this.fxCtx.putImageData(this.img, 0, 0);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(this.fxCanvas, 0, 0, this.canvas.width, this.canvas.height);
        ctx.restore();
      }
      ctx.save();
      ctx.scale(this.rasterScale, this.rasterScale);
      ctx.translate(-ox, -VIEW_OY);
      if (LEFT_PORTAL_X > ox - 40 && LEFT_PORTAL_X < ox + 680) drawPortal2D(ctx, LEFT_PORTAL_X, LEFT_PORTAL_Y, timeSec2);
      if (PORTAL_X > ox - 40 && PORTAL_X < ox + 680) drawPortal2D(ctx, PORTAL_X, PORTAL_Y, timeSec2);
      drawSmoothMagic(ctx, combat2, timeSec2);
      if (activePet && this.petVisual) drawHDCreature(ctx, this.petVisual.x, this.petVisual.y, petSpecies(activePet), timeSec2, { flip: player2.flip, scale: 0.85 });
      ctx.restore();
      this.canvas.dataset.playerX = player2.x.toFixed(1);
      this.canvas.dataset.effects = String(combat2.fxList.length + combat2.projectiles.length + combat2.blackHoles.length);
      this.canvas.dataset.province = world2.province.id;
      this.canvas.dataset.form = getEvolution(state2.level).id;
      this.canvas.dataset.species = "human";
      this.canvas.dataset.skill = player2.animState === "cast" ? player2.skillId || "none" : "none";
      this.drawCrispLabels(ox, state2, world2, player2, disciple2);
    }
    drawPlatform2D(ctx, plat, gndCols, accentCol) {
      const { x, y, w } = plat;
      ctx.save();
      ctx.fillStyle = "#3b364a";
      ctx.strokeStyle = "#141122";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x, y, w, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#524c66";
      ctx.fillRect(x + 3, y + 4, w - 6, 4);
      ctx.fillStyle = gndCols[2];
      ctx.beginPath();
      ctx.roundRect(x - 1, y - 1, w + 2, 5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.moveTo(x + 12, y);
      ctx.lineTo(x + 15, y - 6);
      ctx.lineTo(x + 18, y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawWitchHouse2D(ctx, timeSec2) {
      const hy = GROUND_Y;
      ctx.save();
      ctx.strokeStyle = "#161224";
      ctx.lineWidth = 1.4;
      ctx.fillStyle = "#5c3d2e";
      ctx.fillRect(126, hy - 48, 72, 48);
      ctx.strokeRect(126, hy - 48, 72, 48);
      ctx.fillStyle = "#992b30";
      ctx.beginPath();
      ctx.moveTo(114, hy - 46);
      ctx.quadraticCurveTo(162, hy - 74, 210, hy - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(138, hy - 34, 15, 15);
      ctx.strokeRect(138, hy - 34, 15, 15);
      ctx.fillStyle = "#331e15";
      ctx.fillRect(166, hy - 32, 18, 32);
      ctx.strokeRect(166, hy - 32, 18, 32);
      const sw = Math.sin(timeSec2 * 3) * 1.5;
      ctx.fillStyle = "#ff5e5e";
      ctx.beginPath();
      ctx.arc(120 + sw, hy - 40, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawFarmPlots2D(ctx, state2, timeSec2) {
      for (const pos of FARM_PLOT_POSITIONS) {
        const plot2 = state2.farm.plots[pos.id];
        const x = pos.x, y = pos.y;
        ctx.save();
        ctx.fillStyle = plot2.step === 0 ? "#4a3222" : "#6e472b";
        ctx.strokeStyle = "#161224";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(x - 13, y - 3, 26, 6, 2);
        ctx.fill();
        ctx.stroke();
        if (plot2.step >= 2 && plot2.step <= 6 && plot2.herbId) {
          const herb = HERBS[plot2.herbId];
          const h = plot2.step === 2 ? 5 : plot2.step < 6 ? 10 : 15;
          ctx.fillStyle = herb.color[1];
          ctx.beginPath();
          ctx.ellipse(x, y - 2 - h * 0.5, 2.5, h * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = herb.color[0];
          ctx.beginPath();
          ctx.arc(x, y - 3 - h, plot2.step === 6 ? 5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (plot2.step === 4) {
            ctx.fillStyle = "#ff3b30";
            ctx.beginPath();
            ctx.arc(x + Math.sin(timeSec2 * 8) * 5, y - 9, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (plot2.trapType) {
          ctx.fillStyle = plot2.trapType === "linh_cau_bua" ? "#fb923c" : "#facc15";
          ctx.beginPath();
          ctx.arc(x + 9, y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawMonolith2D(ctx, state2, province, timeSec2) {
      const status = getWaypointStatus(state2, province);
      const col = status === "green" ? "#4ade80" : status === "yellow" ? "#facc15" : "#64748b";
      ctx.save();
      ctx.strokeStyle = "#161224";
      ctx.lineWidth = 1.4;
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(MONOLITH_X - 8, MONOLITH_Y);
      ctx.lineTo(MONOLITH_X - 5, MONOLITH_Y - 34);
      ctx.lineTo(MONOLITH_X, MONOLITH_Y - 40);
      ctx.lineTo(MONOLITH_X + 5, MONOLITH_Y - 34);
      ctx.lineTo(MONOLITH_X + 8, MONOLITH_Y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = status !== "gray" ? 8 + Math.sin(timeSec2 * 4) * 3 : 0;
      ctx.fillRect(MONOLITH_X - 2.2, MONOLITH_Y - 26, 4.4, 14);
      ctx.restore();
    }
    drawMonster2D(ctx, enemy, timeSec2) {
      this.monsterRenderer.draw(ctx, enemy, timeSec2);
    }
    drawCrispLabels(ox, state2, world2, player2, disciple2) {
      if (!this.tctx) return;
      const ctx = this.tctx;
      const scaleX = 2;
      const scaleY = 2;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      const drawLbl = (wx, wy, text, color, size = 13) => {
        const sx = (wx - ox) * scaleX;
        const sy = (wy - VIEW_OY) * scaleY;
        if (sx < -120 || sx > 1400) return;
        ctx.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "rgba(8, 10, 22, 0.92)";
        ctx.strokeText(text, sx, sy);
        ctx.fillStyle = color;
        ctx.fillText(text, sx, sy);
      };
      const st = getWaypointStatus(state2, world2.province);
      drawLbl(MONOLITH_X, MONOLITH_Y - 42, st === "green" ? "C\u1ED9t Linh M\u1EA1ch [Xanh]" : "Ch\u1EA1m M\u1EDF Kh\xF3a [E]", st === "green" ? "#4ade80" : st === "yellow" ? "#facc15" : "#cbd5e1", 12);
      drawLbl(LEFT_PORTAL_X, LEFT_PORTAL_Y - 34, "C\u1ED5ng Tr\xE1i [E]", "#93c5fd", 11);
      drawLbl(PORTAL_X, PORTAL_Y - 40, "C\u1ED5ng 34 T\u1EC9nh [E/M]", "#d8b4fe", 12);
      drawLbl(325, GROUND_Y + 20, "V\u01B0\u1EDDn Linh Th\u1EA3o [E]", "#86efac", 12);
      for (const e of world2.enemies) {
        const sx = (e.x - ox) * scaleX;
        const sy = (e.y - VIEW_OY) * scaleY;
        if (sx < -90 || sx > 1370) continue;
        const bw = e.isBoss ? 76 : 44;
        const labelHeight = monsterLabelHeight(e);
        const barY = sy - labelHeight * scaleY;
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(sx - bw / 2 - 1, barY - 1, bw + 2, 6);
        ctx.fillStyle = e.isBoss ? "#facc15" : "#ef4444";
        ctx.fillRect(sx - bw / 2, barY, Math.round(bw * pct), 4);
        drawLbl(e.x, e.y - labelHeight - 5, e.name, e.isBoss ? "#fde047" : "#f8fafc", e.isBoss ? 14 : 12);
      }
      if (disciple2) {
        drawLbl(disciple2.x, disciple2.y - 52, state2.disciple.name, "#6ee7b7", 12);
      }
      const mountOffsetY = state2.activeMount !== "none" ? -24 : 0;
      drawLbl(player2.x, player2.y + mountOffsetY - 65, `${state2.playerName} (Lv.${state2.level})`, state2.awakenedTimer > 0 ? "#fde047" : "#ffffff", 13);
      ctx.restore();
    }
  };

  // js/data/vietnamOutline.js
  var VIETNAM_OUTLINE = "M35.34,82.78L44.00,80.40L54.50,79.98L50.11,76.40L66.91,71.86L68.15,64.79L65.83,60.86L67.65,54.96L65.13,50.79L57.56,46.68L51.26,41.49L42.95,34.51L30.97,30.99L33.83,28.86L40.23,27.32L36.35,22.17L24.04,22.13L19.55,16.77L13.70,12.11L19.07,10.67L27.05,10.70L36.77,10.02L45.29,6.87L50.11,9.09L59.25,10.16L57.67,13.56L62.43,15.96L72.50,17.49L59.15,22.54L50.82,28.11L48.62,32.21L56.27,38.43L65.62,46.14L74.69,49.78L80.77,54.52L85.35,65.44L84.00,75.82L75.66,79.70L64.21,83.50L56.05,88.42L43.58,93.91L39.95,90.13L42.76,86.13L35.34,82.78Z";

  // js/mapView.js
  function mapPins(provinces) {
    const pins = provinces.map((p2) => ({ id: p2.id, x: p2.x, y: p2.y, ax: p2.x, ay: p2.y }));
    for (let pass = 0; pass < 140; pass++) {
      for (let i = 0; i < pins.length; i++) for (let j = i + 1; j < pins.length; j++) {
        const a = pins[i], b = pins[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.25;
        const d = Math.hypot(dx, dy) || 0.01, min = 5.3;
        if (d < min) {
          const f = (min - d) / d * 0.35, ux = d === 0.01 ? 0.5 : dx, uy = d === 0.01 ? 0.5 : dy;
          a.x -= ux * f;
          a.y -= uy * f / 1.25;
          b.x += ux * f;
          b.y += uy * f / 1.25;
        }
      }
      for (const p2 of pins) {
        p2.x += (p2.ax - p2.x) * 0.012;
        p2.y += (p2.ay - p2.y) * 0.012;
        p2.x = Math.max(6, Math.min(93, p2.x));
        p2.y = Math.max(5, Math.min(94, p2.y));
      }
    }
    return pins;
  }
  function renderProvinceMap(provinces, state2, current, status) {
    const pins = mapPins(provinces);
    return `<svg class="vn-outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="vn-land" x2="1" y2="1"><stop stop-color="#3a6765"/><stop offset="1" stop-color="#22484e"/></linearGradient></defs>
  <path d="${VIETNAM_OUTLINE}" fill="url(#vn-land)" stroke="#8daaa0" stroke-width=".35"/>
  ${pins.map((p2) => `<line x1="${p2.ax}" y1="${p2.ay}" x2="${p2.x}" y2="${p2.y}" stroke="#8bb3b0" stroke-width=".16"/><circle cx="${p2.ax}" cy="${p2.ay}" r=".35" fill="#c1d0ba"/>`).join("")}
  <text x="80" y="43" fill="#7ea3ae" font-size="2.7" text-anchor="middle">BI\u1EC2N \u0110\xD4NG</text>
  </svg>
  ${provinces.map((p2, i) => {
      const pin = pins[i], st = status(state2, p2);
      return `<button class="map-node ${st} ${p2.id === current.id ? "current" : ""}" style="left:${pin.x}%;top:${pin.y}%" data-prov="${p2.id}" aria-label="${p2.name}, c\u1EA5p ${p2.minLevel}" title="${i + 1}. ${p2.name}  -  Lv.${p2.minLevel}  -  ${p2.landmark}"><span class="node-dot">${i + 1}</span><span class="node-lbl">${p2.name}</span></button>`;
    }).join("")}
  <div class="map-caption">34 \u0111i\u1EC3m \u0111\u1EBFn  -  B\u1EA5m s\u1ED1 \u0111\u1EC3 ch\u1ECDn<br><small>S\u01A1 \u0111\u1ED3 h\xE0nh tr\xECnh, kh\xF4ng th\u1EC3 hi\u1EC7n ranh gi\u1EDBi t\u1EC9nh</small></div>`;
  }

  // js/farming.js
  var WILT_OVERDUE_SEC = 86400;
  var THIEF_FINE_GOLD = 5e3;
  function tickFarm(state2, nowSec = Math.floor(Date.now() / 1e3)) {
    const farm = state2.farm;
    if (nowSec < farm.lastServerTick - 5) {
      state2.antiCheatWarnings += 1;
      addLog(state2, " C\u1EA3nh b\xE1o Anti-Cheat: Ph\xE1t hi\u1EC7n l\u1EC7ch \u0111\u1ED3ng h\u1ED3 h\u1EC7 th\u1ED1ng! M\u1ED1c sinh tr\u01B0\u1EDFng b\u1ECB kh\xF3a theo timestamp m\xE1y ch\u1EE7.");
      return;
    }
    farm.lastServerTick = nowSec;
    for (const plot2 of farm.plots) {
      if (!verifyPlotSig(plot2)) {
        state2.antiCheatWarnings += 1;
        plot2.step = 0;
        plot2.herbId = null;
        plot2.plantedAt = 0;
        plot2.bugged = false;
        plot2.sig = computePlotSig(plot2);
        addLog(state2, ` Anti-Cheat: \xD4 \u0111\u1EA5t #${plot2.id + 1} c\xF3 d\u1EA5u hi\u1EC7u s\u1EEDa localStorage! \u0110\xE3 reset v\u1EC1 \u0110\u1EA5t Hoang.`);
        continue;
      }
      if (!plot2.herbId) continue;
      const herb = HERBS[plot2.herbId];
      if (!herb) continue;
      const elapsed = Math.max(0, nowSec - plot2.plantedAt);
      if (plot2.step >= 2 && plot2.step <= 6 && elapsed >= herb.growSec + WILT_OVERDUE_SEC) {
        plot2.step = 7;
        plot2.sig = computePlotSig(plot2);
        addLog(state2, ` \xD4 \u0111\u1EA5t #${plot2.id + 1} (${herb.name}) \u0111\xE3 h\xE9o \xFAa do qu\xE1 h\u1EA1n 24h kh\xF4ng thu ho\u1EA1ch!`);
        continue;
      }
      if (plot2.step === 3 && !plot2.bugged && elapsed >= herb.growSec * 0.35) {
        plot2.step = 4;
        plot2.bugged = true;
        plot2.sig = computePlotSig(plot2);
        addLog(state2, ` \xD4 \u0111\u1EA5t #${plot2.id + 1} xu\u1EA5t hi\u1EC7n S\xE2u B\u1ECD / B\u1ECD L\u1EEDa! H\xE3y b\u1EAFt s\xE2u tr\u1EEB t\xE0.`);
      }
      if (plot2.step === 5 && elapsed >= herb.growSec) {
        plot2.step = 6;
        plot2.sig = computePlotSig(plot2);
        addLog(state2, ` \xD4 \u0111\u1EA5t #${plot2.id + 1} (${herb.name}) \u0111\xE3 ch\xEDn! C\xF3 th\u1EC3 thu ho\u1EA1ch ngay.`);
      }
    }
  }
  function interactFarmPlot(state2, plotId, action, param = null) {
    const nowSec = Math.floor(Date.now() / 1e3);
    tickFarm(state2, nowSec);
    const plot2 = state2.farm.plots.find((p2) => p2.id === plotId);
    if (!plot2) return { ok: false, msg: "Kh\xF4ng t\xECm th\u1EA5y \xF4 \u0111\u1EA5t." };
    if (action === "setTrap") {
      const trapType = param || "bua_cam";
      if ((state2.inventory.traps[trapType] || 0) <= 0) {
        return { ok: false, msg: "H\u1EBFt b\u1EABy trong t\xFAi! C\xF3 th\u1EC3 mua th\xEAm t\u1EA1i Ch\u1EE3 Ph\xF9 Th\u1EE7y." };
      }
      state2.inventory.traps[trapType] -= 1;
      plot2.trapType = trapType;
      plot2.sig = computePlotSig(plot2);
      addLog(state2, ` \u0110\xE3 \u0111\u1EB7t ${trapType === "linh_cau_bua" ? "Linh C\u1EA9u Canh Tr\u01B0\u1EDDn" : "B\u1EABy B\xF9a C\u1EA1m"} t\u1EA1i \xF4 #${plot2.id + 1}.`);
      return { ok: true, msg: "\u0110\u1EB7t b\u1EABy ch\u1ED1ng tr\u1ED9m th\xE0nh c\xF4ng!" };
    }
    if (plot2.step === 0) {
      plot2.step = 1;
      plot2.lastActionAt = nowSec;
      plot2.sig = computePlotSig(plot2);
      return { ok: true, msg: `\u0110\xE3 x\u1EDBi \u0111\u1EA5t ph\xE9p \xF4 #${plot2.id + 1}. Ti\u1EBFp theo: Gieo h\u1EA1t linh th\u1EA3o.` };
    }
    if (plot2.step === 1) {
      const herbId = param || "huyet_nguyet";
      if ((state2.inventory.seeds[herbId] || 0) <= 0) {
        return { ok: false, msg: `Kh\xF4ng \u0111\u1EE7 h\u1EA1t ${HERBS[herbId]?.name || herbId}.` };
      }
      state2.inventory.seeds[herbId] -= 1;
      plot2.step = 2;
      plot2.herbId = herbId;
      plot2.plantedAt = nowSec;
      plot2.lastActionAt = nowSec;
      plot2.watered = false;
      plot2.fertilized = false;
      plot2.bugged = false;
      plot2.sig = computePlotSig(plot2);
      return { ok: true, msg: `\u0110\xE3 gieo h\u1EA1t ${HERBS[herbId].name} v\xE0o \xF4 #${plot2.id + 1}.` };
    }
    if (plot2.step === 2) {
      plot2.step = 3;
      plot2.watered = true;
      plot2.fertilized = true;
      plot2.lastActionAt = nowSec;
      plot2.sig = computePlotSig(plot2);
      return { ok: true, msg: `\u0110\xE3 t\u01B0\u1EDBi n\u01B0\u1EDBc su\u1ED1i ngu\u1ED3n & b\xF3n ph\xE2n ma thu\u1EADt cho \xF4 #${plot2.id + 1}!` };
    }
    if (plot2.step === 4) {
      plot2.step = 5;
      plot2.bugged = false;
      plot2.lastActionAt = nowSec;
      plot2.sig = computePlotSig(plot2);
      grantExp(state2, 35);
      return { ok: true, msg: `\u0110\xE3 b\u1EAFt s\xE2u b\u1ECD & tr\u1EEB t\xE0 \xF4 #${plot2.id + 1}! (+35 EXP)` };
    }
    if (plot2.step === 6) {
      const herb2 = HERBS[plot2.herbId];
      state2.inventory.herbs[plot2.herbId] = (state2.inventory.herbs[plot2.herbId] || 0) + 1;
      const bonusGold = Math.floor(herb2.sellGold * 0.4);
      state2.gold += bonusGold;
      grantExp(state2, herb2.expBonus || 90);
      addLog(state2, ` Thu ho\u1EA1ch ${herb2.name} t\u1EA1i \xF4 #${plot2.id + 1}! Nh\u1EADn +1 ${herb2.name} & +${bonusGold} V\xE0ng.`);
      plot2.step = 0;
      plot2.herbId = null;
      plot2.plantedAt = 0;
      plot2.watered = false;
      plot2.fertilized = false;
      plot2.bugged = false;
      plot2.sig = computePlotSig(plot2);
      return { ok: true, msg: `Thu ho\u1EA1ch th\xE0nh c\xF4ng +1 ${herb2.name} (+${bonusGold} V\xE0ng)!`, harvested: true };
    }
    if (plot2.step === 7) {
      plot2.step = 0;
      plot2.herbId = null;
      plot2.plantedAt = 0;
      plot2.sig = computePlotSig(plot2);
      return { ok: true, msg: `\u0110\xE3 d\u1ECDn s\u1EA1ch linh th\u1EA3o h\xE9o \xFAa \u1EDF \xF4 #${plot2.id + 1}.` };
    }
    const herb = HERBS[plot2.herbId];
    const remain = herb ? Math.max(0, herb.growSec - (nowSec - plot2.plantedAt)) : 0;
    return { ok: false, msg: `Linh th\u1EA3o \u0111ang l\u1EDBn, c\xF2n ${remain} gi\xE2y...` };
  }
  function simulateFarmThiefRaid(state2) {
    const farm = state2.farm;
    const target = farm.plots.find((p2) => p2.step >= 3 && p2.step <= 6) || farm.plots[0];
    const activePet = getActivePet(state2);
    const hasSsrOrGuard = farm.guardPetEnabled && activePet && (activePet.tier === "SSR" || activePet.farmGuard);
    const hasTrap = !!target.trapType;
    if (hasSsrOrGuard || hasTrap) {
      state2.gold += THIEF_FINE_GOLD;
      farm.thiefCatches += 1;
      farm.finesCollected += THIEF_FINE_GOLD;
      const defender = hasSsrOrGuard ? `Pet ${activePet.name} (${activePet.tier})` : target.trapType === "linh_cau_bua" ? "Linh C\u1EA9u Canh Tr\u01B0\u1EDDn" : "B\u1EABy B\xF9a C\u1EA1m";
      if (!hasSsrOrGuard && hasTrap) {
        target.trapType = null;
        target.sig = computePlotSig(target);
      }
      const msg2 = ` B\u1EAET QU\u1EA2 TANG K\u1EBA TR\u1ED8M! ${defender} \u0111\xE3 ph\u1EA3n c\xF4ng t\xF3m g\u1ECDn t\xEAn tr\u1ED9m t\u1EA1i \xF4 #${target.id + 1}, thu ph\u1EA1t +${THIEF_FINE_GOLD.toLocaleString("vi-VN")} V\xE0ng!`;
      addLog(state2, msg2);
      return { caught: true, defender, fine: THIEF_FINE_GOLD, msg: msg2 };
    }
    const stolen = Math.min(state2.gold, 800);
    state2.gold -= stolen;
    if (target.step === 6) {
      target.step = 5;
      target.plantedAt = Math.floor(Date.now() / 1e3) - 10;
      target.sig = computePlotSig(target);
    }
    const msg = ` K\u1EBB tr\u1ED9m \u0111\u1ED9t nh\u1EADp V\u01B0\u1EDDn Linh Th\u1EA3o (kh\xF4ng c\xF3 b\u1EABy/Pet gi\u1EEF v\u01B0\u1EDDn), cu\u1ED7m m\u1EA5t ${stolen} V\xE0ng! H\xE3y \u0111\u1EB7t B\u1EABy B\xF9a C\u1EA1m ho\u1EB7c b\u1EADt Pet SSR!`;
    addLog(state2, msg);
    return { caught: false, stolen, msg };
  }

  // js/ui.js
  var DISCIPLE_MODES = [
    { id: "attack", label: " T\u1EF1 \u0110\xE1nh" },
    { id: "defend", label: " B\u1EA3o V\u1EC7" },
    { id: "follow", label: " \u0110i Theo" },
    { id: "rest", label: " Ngh\u1EC9 Ng\u01A1i" }
  ];
  var portraitCache = /* @__PURE__ */ new Map();
  function characterPortrait(level3, academy) {
    const key2 = getEvolution(level3).id + academy;
    if (portraitCache.has(key2)) return portraitCache.get(key2);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, "#31536d");
    g.addColorStop(1, "#17253c");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.translate(64, 232);
    c.scale(4.4, 4.4);
    drawIllustratedFighter(c, 0, 0, { level: level3, academy, hat: "witch", animState: "idle", animTime: 0 });
    const data = cv.toDataURL();
    portraitCache.set(key2, data);
    return data;
  }
  var UIManager = class {
    constructor(callbacks) {
      this.cb = callbacks;
      this.previewLevel = 1;
      this.activeModal = null;
      this.selectedSeed = "huyet_nguyet";
      this.breedSelection = [];
    }
    initTitleScreen(onStartGame, hasSaved, onLoadSaved) {
      const loadBtn = document.getElementById("btn-continue-game");
      if (hasSaved && loadBtn) {
        loadBtn.classList.remove("hidden");
        loadBtn.onclick = onLoadSaved;
      }
      document.querySelectorAll("[data-preview-level]").forEach((btn) => {
        btn.onclick = () => {
          this.previewLevel = Number(btn.dataset.previewLevel);
          document.querySelectorAll("[data-preview-level]").forEach((b) => b.classList.toggle("active", b === btn));
        };
      });
      const startBtn = document.getElementById("btn-start-game");
      startBtn.onclick = () => {
        const name = (document.getElementById("inp-char-name").value || "").trim() || "Ti\u1EC3u Ph\xF9 Th\u1EE7y";
        const server = document.getElementById("sel-server").value;
        const academy = document.querySelector(".acad-card.active")?.dataset.acad || "hoa";
        const hat = document.querySelector(".hat-btn.active")?.dataset.hat || "witch";
        onStartGame({ name, server, academy, hat });
      };
      document.querySelectorAll(".acad-card").forEach((btn) => {
        btn.onclick = () => {
          document.querySelectorAll(".acad-card").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        };
      });
      document.querySelectorAll(".hat-btn").forEach((btn) => {
        btn.onclick = () => {
          document.querySelectorAll(".hat-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        };
      });
    }
    renderPreview(timeSec2) {
      const cv = document.getElementById("preview-mage-canvas");
      if (!cv || cv.offsetParent === null) return;
      const ctx = cv.getContext("2d");
      if (cv.width !== 480) {
        cv.width = 480;
        cv.height = 440;
      }
      const academy = document.querySelector(".acad-card.active")?.dataset.acad || "hoa";
      const hat = document.querySelector(".hat-btn.active")?.dataset.hat || "witch";
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.save();
      ctx.translate(240, 365);
      ctx.scale(5.5, 5.5);
      ctx.fillStyle = "#8ce7da22";
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      drawIllustratedFighter(ctx, 0, 0, { level: this.previewLevel, academy, hat, animState: "idle", animTime: timeSec2 });
      ctx.restore();
    }
    updateHud(state2, world2, player2, combat2) {
      const d = state2.derived;
      const portrait = document.getElementById("hud-portrait"), portraitKey = getEvolution(state2.level).id + state2.academy;
      if (portrait && portrait.dataset.key !== portraitKey) {
        portrait.src = characterPortrait(state2.level, state2.academy);
        portrait.dataset.key = portraitKey;
      }
      const journey = document.getElementById("hud-journey");
      if (journey) journey.textContent = `\u0110\xE3 h\u1EA1 ${state2.kills} qu\xE1i - Kh\xE1m ph\xE1 ${state2.visitedProvinces.length}/34 linh t\u1EC9nh`;
      const evolutionText = document.getElementById("hud-evolution");
      if (evolutionText) {
        const form = getEvolution(state2.level), next = nextEvolution(state2.level);
        evolutionText.textContent = `${form.name}  -  ${next ? `Th\u0103ng b\u1EADc Lv.${next.level}` : "B\u1EADc ma ph\xE1p t\u1ED1i cao"}`;
      }
      const needExp = expForNextLevel(state2.level);
      document.getElementById("hud-name").textContent = state2.playerName;
      document.getElementById("hud-level").textContent = `Lv.${state2.level}`;
      document.getElementById("hud-hp-text").textContent = `${Math.floor(state2.hp).toLocaleString()} / ${d.maxHp.toLocaleString()}`;
      document.getElementById("hud-mp-text").textContent = `${Math.floor(state2.mp).toLocaleString()} / ${d.maxMp.toLocaleString()}`;
      document.getElementById("hud-exp-text").textContent = `EXP ${Math.floor(state2.exp / needExp * 100)}%`;
      document.getElementById("hud-hp-fill").style.width = `${Math.min(100, state2.hp / d.maxHp * 100)}%`;
      document.getElementById("hud-mp-fill").style.width = `${Math.min(100, state2.mp / d.maxMp * 100)}%`;
      document.getElementById("hud-exp-fill").style.width = `${Math.min(100, state2.exp / needExp * 100)}%`;
      document.getElementById("hud-gold").textContent = state2.gold.toLocaleString("vi-VN");
      document.getElementById("hud-diamonds").textContent = state2.diamonds.toLocaleString("vi-VN");
      const prov = world2.province;
      const reg = world2.region;
      document.getElementById("hud-map-title").textContent = `${prov.name}`;
      document.getElementById("hud-map-sub").textContent = `${reg.name}  -  ${prov.landmark}`;
      const modeObj = DISCIPLE_MODES.find((m) => m.id === state2.disciple.mode) || DISCIPLE_MODES[0];
      document.getElementById("btn-disciple-mode").textContent = modeObj.label;
      const pet = getActivePet(state2);
      document.getElementById("hud-pet-badge").textContent = pet ? ` ${pet.name} [${pet.tier}]` : " Ch\u01B0a c\xF3 Pet";
      const fusionBtn = document.getElementById("btn-soul-fusion");
      if (state2.disciple.fusionTimer > 0) {
        fusionBtn.textContent = ` H\u1EE3p Th\u1EC3 (${Math.ceil(state2.disciple.fusionTimer)}s)`;
        fusionBtn.classList.add("active");
      } else if (state2.disciple.fusionCooldown > 0) {
        fusionBtn.textContent = `H\u1EE3p Th\u1EC3 (${Math.ceil(state2.disciple.fusionCooldown)}s)`;
        fusionBtn.classList.remove("active");
      } else {
        fusionBtn.textContent = " H\u1EE3p Th\u1EC3 Linh H\u1ED3n";
        fusionBtn.classList.remove("active");
      }
      const statBadge = document.getElementById("badge-stat-pts");
      if (statBadge) {
        statBadge.textContent = state2.statPoints > 0 ? state2.statPoints : "";
        statBadge.style.display = state2.statPoints > 0 ? "inline-flex" : "none";
      }
      SKILLS.forEach((sk) => {
        const btn = document.getElementById(`skill-btn-${sk.id}`);
        if (!btn) return;
        const cd = combat2.cooldowns[sk.id] || 0;
        const cdEl = btn.querySelector(".sk-cd");
        if (cd > 0.05) {
          cdEl.textContent = cd.toFixed(1);
          cdEl.style.display = "flex";
        } else {
          cdEl.style.display = "none";
        }
        btn.classList.toggle("no-mp", state2.mp < sk.mp);
      });
      this.drawRadar(state2, world2, player2);
      const logEl = document.getElementById("hud-log-line");
      if (logEl && state2.logs[0]) logEl.textContent = state2.logs[0];
    }
    drawRadar(state2, world2, player2) {
      const cv = document.getElementById("radar-canvas");
      if (!cv) return;
      if (cv.width !== 220) {
        cv.width = 220;
        cv.height = 220;
      }
      const c = cv.getContext("2d"), W3 = 220, H = 220;
      c.clearRect(0, 0, W3, H);
      c.save();
      c.beginPath();
      c.arc(110, 110, 107, 0, Math.PI * 2);
      c.clip();
      const bg = c.createRadialGradient(100, 75, 4, 110, 110, 120);
      bg.addColorStop(0, "#29545a");
      bg.addColorStop(1, "#0d2833");
      c.fillStyle = bg;
      c.fillRect(0, 0, W3, H);
      c.fillStyle = "#416b68";
      c.beginPath();
      c.moveTo(0, 170);
      for (let x = 0; x <= 220; x += 8) c.lineTo(x, 140 + Math.sin(x * 0.06) * 9);
      c.lineTo(220, 220);
      c.lineTo(0, 220);
      c.fill();
      const sx = (x) => 23 + x / 1920 * 174, sy = (y) => 66 + y / 270 * 86;
      c.strokeStyle = "#a8bf91";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(20, sy(GROUND_Y));
      c.lineTo(200, sy(GROUND_Y));
      c.stroke();
      c.strokeStyle = "#7caa97";
      c.lineWidth = 2;
      for (const p2 of PLATFORMS) {
        c.beginPath();
        c.moveTo(sx(p2.x), sy(p2.y));
        c.lineTo(sx(p2.x + p2.w), sy(p2.y));
        c.stroke();
      }
      for (const [x, color] of [[52, "#91c5bf"], [1860, "#bb99e8"]]) {
        c.shadowColor = color;
        c.shadowBlur = 6;
        c.strokeStyle = color;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(sx(x), sy(220), 4, 6, 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.shadowBlur = 0;
      for (const e of world2.enemies) {
        c.fillStyle = e.isBoss ? "#e1a993" : "#ce8c89";
        c.beginPath();
        c.arc(sx(e.x), sy(e.y), e.isBoss ? 3 : 2, 0, Math.PI * 2);
        c.fill();
      }
      const px = sx(player2.x), py = sy(player2.y);
      c.fillStyle = "#eed79c";
      c.shadowColor = "#e9d68e";
      c.shadowBlur = 8;
      c.beginPath();
      c.moveTo(px, py - 5);
      c.lineTo(px + 3, py);
      c.lineTo(px, py + 4);
      c.lineTo(px - 3, py);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#e7dbb0";
      c.beginPath();
      c.arc(117, 35, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#1d444e";
      c.beginPath();
      c.arc(121, 31, 8, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    cycleDiscipleMode(state2) {
      const idx = DISCIPLE_MODES.findIndex((m) => m.id === state2.disciple.mode);
      const next = DISCIPLE_MODES[(idx + 1) % DISCIPLE_MODES.length];
      state2.disciple.mode = next.id;
      addLog(state2, ` \u0110\u1EC7 t\u1EED chuy\u1EC3n sang ch\u1EBF \u0111\u1ED9: ${next.label}`);
    }
    openModal(name, state2, world2) {
      this.activeModal = name;
      document.querySelector(".hud-right-col")?.classList.remove("menu-open");
      document.getElementById("btn-menu-tray")?.setAttribute("aria-expanded", "false");
      const modal = document.getElementById("game-modal");
      modal.dataset.view = name;
      modal.classList.remove("hidden");
      this.renderModal(state2, world2);
    }
    closeModal() {
      this.activeModal = null;
      document.getElementById("game-modal").classList.add("hidden");
    }
    renderModal(state2, world2) {
      if (!this.activeModal) return;
      const titleEl = document.getElementById("modal-title");
      const bodyEl = document.getElementById("modal-body");
      if (this.activeModal === "stats") {
        titleEl.textContent = ` Nh\xE2n V\u1EADt & Ti\u1EC1m N\u0103ng`;
        const needExp = expForNextLevel(state2.level);
        const d = state2.derived;
        const statDefs = [
          { k: "STR", name: "S\u1EE9c M\u1EA1nh (STR)", desc: "T\u0103ng s\xE1t th\u01B0\u01A1ng \u0111\u1EA5m tay & c\u1EADn chi\u1EBFn" },
          { k: "AGI", name: "Nhanh Nh\u1EB9n (AGI)", desc: "T\u0103ng T\u1ED1c \u0111\u1ED9 di chuy\u1EC3n, thi tri\u1EC3n, N\xE9 & Ch\xED M\u1EA1ng" },
          { k: "VIT", name: "Th\u1EC3 L\u1EF1c (VIT)", desc: "T\u0103ng HP t\u1ED1i \u0111a & Ph\xF2ng th\u1EE7 ch\u1ED1ng ch\u1ECBu" },
          { k: "INT", name: "Tr\xED Tu\u1EC7 (INT)", desc: "T\u0103ng MP t\u1ED1i \u0111a & S\xE1t th\u01B0\u01A1ng ph\xE9p thu\u1EADt" },
          { k: "SPI", name: "Tinh Th\u1EA7n (SPI)", desc: "T\u0103ng h\u1ED3i HP/MP & buff Pet / \u0110\u1EC7 t\u1EED" }
        ];
        bodyEl.innerHTML = `
        <div class="stat-summary-grid">
          <div class="info-pill">C\u1EA5p \u0111\u1ED9: <b>Lv.${state2.level}</b></div>
          <div class="info-pill">\u0110i\u1EC3m Ti\u1EC1m N\u0103ng: <b class="gold-txt">${state2.statPoints}</b></div>
          <div class="info-pill">EXP: <b>${state2.exp.toLocaleString()} / ${needExp.toLocaleString()}</b></div>
          <div class="info-pill">C\xF4ng Ph\xE9p: <b class="cyan-txt">${d.spellAtk}</b> | C\xF4ng V\u1EADt L\xFD: <b>${d.physAtk}</b></div>
          <div class="info-pill">Th\u1EE7: <b>${d.def}</b> | Ch\xED M\u1EA1ng: <b>${Math.round(d.critRate * 100)}%</b></div>
          <div class="info-pill">C\xF4ng th\u1EE9c: <code>\u230A100 \xD7 Level^2.5\u230B</code></div>
        </div>
        <div class="evolution-roadmap">${EVOLUTIONS.map((e) => `<div class="evolution-step ${state2.level >= e.level ? "unlocked" : ""}"><b>Lv.${e.level}  -  ${e.name}</b><small>${e.description}</small></div>`).join("")}</div>
        <div class="stat-rows">
          ${statDefs.map((sd) => {
          const val = state2.stats[sd.k];
          const pct = Math.min(100, val / STAT_CAP * 100);
          return `
              <div class="stat-row">
                <div class="stat-meta">
                  <b>${sd.name}</b> <span class="cap-badge">${val} / ${STAT_CAP}</span>
                  <small>${sd.desc}</small>
                  <div class="cap-bar"><div class="cap-fill" style="width:${pct}%"></div></div>
                </div>
                <div class="stat-actions">
                  <button class="btn-sm" data-stat="${sd.k}" data-amt="1">+1</button>
                  <button class="btn-sm" data-stat="${sd.k}" data-amt="5">+5</button>
                </div>
              </div>`;
        }).join("")}
        </div>
      `;
        bodyEl.querySelectorAll("[data-stat]").forEach((btn) => {
          btn.onclick = () => {
            const res = allocateStat(state2, btn.dataset.stat, Number(btn.dataset.amt));
            if (!res.ok) addLog(state2, res.msg);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
      } else if (this.activeModal === "farm") {
        tickFarm(state2);
        const nowSec = Math.floor(Date.now() / 1e3);
        titleEl.textContent = " V\u01B0\u1EDDn Linh Th\u1EA3o 8 B\u01B0\u1EDBc & Ch\u1ED1ng Tr\u1ED9m Tr\u1EA1i";
        bodyEl.innerHTML = `
        <div class="farm-header-bar">
          <div>
            <span> H\u1EA1t gi\u1ED1ng:</span>
            ${Object.values(HERBS).map((h) => `
              <button class="btn-chip ${this.selectedSeed === h.id ? "active" : ""}" data-pick-seed="${h.id}">
                ${h.name} (${state2.inventory.seeds[h.id] || 0})
              </button>
            `).join("")}
          </div>
          <div class="farm-anti-cheat">
            <span> B\u1EAFt tr\u1ED9m: <b>${state2.farm.thiefCatches}</b> (+${state2.farm.finesCollected.toLocaleString()} V\xE0ng)</span>
            <button class="btn-sm warn" id="btn-test-thief"> M\xF4 Ph\u1ECFng K\u1EBB Tr\u1ED9m</button>
            <button class="btn-sm ${state2.farm.guardPetEnabled ? "ok" : ""}" id="btn-toggle-pet-guard">
              ${state2.farm.guardPetEnabled ? " Pet Gi\u1EEF V\u01B0\u1EDDn: B\u1EACT" : " Pet Gi\u1EEF V\u01B0\u1EDDn: T\u1EAET"}
            </button>
          </div>
        </div>
        <div class="farm-grid">
          ${state2.farm.plots.map((p2) => {
          const herb = p2.herbId ? HERBS[p2.herbId] : null;
          const remain = herb && p2.step >= 2 && p2.step < 6 ? Math.max(0, herb.growSec - (nowSec - p2.plantedAt)) : 0;
          const sigOk = verifyPlotSig(p2);
          let btnLabel = "X\u1EDBi \u0110\u1EA5t Ph\xE9p";
          if (p2.step === 1) btnLabel = `Gieo ${HERBS[this.selectedSeed].name}`;
          else if (p2.step === 2) btnLabel = "T\u01B0\u1EDBi N\u01B0\u1EDBc & B\xF3n Ph\xE2n";
          else if (p2.step === 3) btnLabel = `\u0110ang L\u1EDBn (${remain}s)`;
          else if (p2.step === 4) btnLabel = " B\u1EAFt S\xE2u / Tr\u1EEB T\xE0!";
          else if (p2.step === 5) btnLabel = `Ch\u1EDD Ch\xEDn (${remain}s)`;
          else if (p2.step === 6) btnLabel = " Thu Ho\u1EA1ch Ngay!";
          else if (p2.step === 7) btnLabel = " D\u1ECDn C\xE2y H\xE9o";
          return `
              <div class="farm-card step-${p2.step}">
                <div class="farm-card-top">
                  <b>\xD4 #${p2.id + 1}</b>
                  <span class="sig-pill ${sigOk ? "ok" : "bad"}">${sigOk ? "Unix Sig OK" : "Tamper!"}</span>
                </div>
                <div class="farm-step-name">${FARM_STEP_NAMES[p2.step]}</div>
                <div class="farm-herb-info">${herb ? herb.name : "Ch\u01B0a c\xF3 linh th\u1EA3o"}</div>
                <div class="farm-trap-line">
                  B\u1EA3o v\u1EC7: ${p2.trapType === "linh_cau_bua" ? " Linh C\u1EA9u" : p2.trapType === "bua_cam" ? " B\u1EABy B\xF9a C\u1EA1m" : "Tr\u1ED1ng"}
                </div>
                <div class="farm-card-actions">
                  <button class="btn-sm primary" data-farm-act="${p2.id}">${btnLabel}</button>
                  <button class="btn-sm" data-farm-trap="${p2.id}" data-trap="bua_cam" title="\u0110\u1EB7t B\u1EABy B\xF9a C\u1EA1m (${state2.inventory.traps.bua_cam || 0})"> (${state2.inventory.traps.bua_cam || 0})</button>
                  <button class="btn-sm" data-farm-trap="${p2.id}" data-trap="linh_cau_bua" title="\u0110\u1EB7t Linh C\u1EA9u (${state2.inventory.traps.linh_cau_bua || 0})"> (${state2.inventory.traps.linh_cau_bua || 0})</button>
                </div>
              </div>
            `;
        }).join("")}
        </div>
        <div class="herb-stash">
          <b>Kho Linh Th\u1EA3o \u0110\xE3 Thu Ho\u1EA1ch:</b>
          ${Object.values(HERBS).map((h) => `
            <span>${h.name}: <b>${state2.inventory.herbs[h.id] || 0}</b>
              <button class="btn-xs" data-sell-herb="${h.id}">B\xE1n (+${h.sellGold}V)</button>
            </span>
          `).join(" | ")}
        </div>
      `;
        bodyEl.querySelectorAll("[data-pick-seed]").forEach((b) => {
          b.onclick = () => {
            this.selectedSeed = b.dataset.pickSeed;
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-farm-act]").forEach((b) => {
          b.onclick = () => {
            const res = interactFarmPlot(state2, Number(b.dataset.farmAct), "step", this.selectedSeed);
            addLog(state2, res.msg);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-farm-trap]").forEach((b) => {
          b.onclick = () => {
            const res = interactFarmPlot(state2, Number(b.dataset.farmTrap), "setTrap", b.dataset.trap);
            addLog(state2, res.msg);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-sell-herb]").forEach((b) => {
          b.onclick = () => {
            const id = b.dataset.sellHerb;
            if ((state2.inventory.herbs[id] || 0) > 0) {
              state2.inventory.herbs[id] -= 1;
              state2.gold += HERBS[id].sellGold;
              addLog(state2, ` B\xE1n 1 ${HERBS[id].name} thu +${HERBS[id].sellGold} V\xE0ng.`);
              saveState(state2);
              this.renderModal(state2, world2);
            }
          };
        });
        document.getElementById("btn-test-thief").onclick = () => {
          simulateFarmThiefRaid(state2);
          saveState(state2);
          this.renderModal(state2, world2);
        };
        document.getElementById("btn-toggle-pet-guard").onclick = () => {
          state2.farm.guardPetEnabled = !state2.farm.guardPetEnabled;
          saveState(state2);
          this.renderModal(state2, world2);
        };
      } else if (this.activeModal === "map") {
        titleEl.textContent = " Vi\u1EC7t Nam  -  H\xE0nh Tr\xECnh 34 T\u1EC9nh Th\xE0nh";
        const curProv = world2.province;
        bodyEl.innerHTML = `
        <div class="map-legend">
          <span class="leg green"> Xanh: \u0110\xE3 l\u01B0u t\u1ECDa \u0111\u1ED9 & \u0111\u1EE7 c\u1EA5p (B\u1EA5m d\u1ECBch chuy\u1EC3n ngay)</span>
          <span class="leg yellow"> V\xE0ng: \u0110\u1EE7 c\u1EA5p nh\u01B0ng ch\u01B0a ch\u1EA1m C\u1ED9t \u0110\xE1 (\u0110i t\u1EEB t\u1EC9nh l\xE2n c\u1EADn t\u1EDBi)</span>
          <span class="leg gray"> X\xE1m: Ch\u01B0a \u0111\u1EE7 c\u1EA5p \u0111\u1ED9 y\xEAu c\u1EA7u</span>
        </div>
        <div class="map-layout">
          <div class="vn-map-board">
            ${renderProvinceMap(PROVINCES, state2, curProv, getWaypointStatus)}
          </div>
          <div class="region-list">
            ${REGIONS.map((r) => `
              <div class="reg-block">
                <div class="reg-title" style="color:${r.color}">${r.name} <small>(${r.levelRange})</small></div>
                <div class="reg-provs">
                  ${PROVINCES.filter((p2) => p2.regionId === r.id).map((p2) => {
          const st = getWaypointStatus(state2, p2);
          const isNeighbor = curProv.neighbors.includes(p2.id);
          const canWalk = st === "yellow" && isNeighbor;
          const label = st === "green" ? "D\u1ECBch chuy\u1EC3n" : canWalk ? "\u0110i b\u1ED9 sang" : `Lv.${p2.minLevel}`;
          return `
                      <button class="prov-row ${st} ${p2.id === curProv.id ? "current" : ""}" data-prov="${p2.id}">
                        <span>${PROVINCES.indexOf(p2) + 1}. ${p2.name}</span>
                        <small>${label}</small>
                      </button>`;
        }).join("")}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
        bodyEl.querySelectorAll("[data-prov]").forEach((btn) => {
          btn.onclick = () => {
            const target = getProvince(btn.dataset.prov);
            const st = getWaypointStatus(state2, target);
            const isNeighbor = curProv.neighbors.includes(target.id);
            if (st === "green") {
              this.cb.travelToProvince(target.id, true);
              this.closeModal();
            } else if (st === "yellow" && isNeighbor) {
              this.cb.travelToProvince(target.id, false);
              this.closeModal();
            } else if (st === "yellow") {
              addLog(state2, ` ${target.name} ch\u01B0a ch\u1EA1m C\u1ED9t \u0110\xE1 Linh M\u1EA1ch! H\xE3y di chuy\u1EC3n qua c\xE1c t\u1EC9nh l\xE2n c\u1EADn (${target.neighbors.map((n) => getProvince(n).name).join(", ")}) \u0111\u1EC3 t\u1EDBi m\u1EDF kh\xF3a.`);
            } else {
              addLog(state2, ` C\u1EA7n \u0111\u1EA1t Lv.${target.minLevel} \u0111\u1EC3 v\xE0o ${target.name}.`);
            }
          };
        });
      } else if (this.activeModal === "pets") {
        titleEl.textContent = " Linh Th\xFA & L\xF2 Tr\xF9ng \xD4n \u0110\u1ED9t Bi\u1EBFn (A  th\xE0nh  S / SSR)";
        const tierAPets = state2.pets.filter((p2) => p2.tier === "A");
        bodyEl.innerHTML = `
        <div class="breed-box">
          <div>
            <b> Ph\xE1p Tr\u1EADn Tr\xF9ng \xD4n (Ph\u1ED1i 2 Pet Tier A):</b>
            <p class="muted">T\u1EC9 l\u1EC7 \u0111\u1ED9t bi\u1EBFn: <b class="green-txt">80% Tier A</b>  -  <b class="cyan-txt">15% Tier S</b>  -  <b class="gold-txt">5% Tuy\u1EC7t \u0110\u1EC9nh SSR</b> (Ph\xED 1.500 V\xE0ng)</p>
          </div>
          <div class="breed-actions">
            <span>\u0110\xE3 ch\u1ECDn: <b>${this.breedSelection.length}/2</b> Pet Tier A</span>
            <button class="btn-sm primary" id="btn-breed-pet" ${this.breedSelection.length === 2 ? "" : "disabled"}> Ti\u1EBFn H\xE0nh Tr\xF9ng \xD4n</button>
            <button class="btn-sm" id="btn-buy-egg"> Mua Tr\u1EE9ng Tier A (4.800V)</button>
          </div>
        </div>
        <div class="pet-grid">
          ${state2.pets.map((p2) => {
          const isActive = p2.uid === state2.activePetUid;
          const isSel = this.breedSelection.includes(p2.uid);
          return `
              <div class="pet-card tier-${p2.tier} ${isActive ? "active" : ""}">
                <div class="pet-head">
                  <b>${p2.name}</b>
                  <span class="tier-badge ${p2.tier}">${p2.tier}</span>
                </div>
                <small>${p2.desc}</small>
                <div class="pet-btns">
                  <button class="btn-xs primary" data-equip-pet="${p2.uid}">${isActive ? "\u0110ang Xu\u1EA5t Chi\u1EBFn" : "Xu\u1EA5t Chi\u1EBFn"}</button>
                  ${p2.tier === "A" ? `<button class="btn-xs ${isSel ? "warn" : ""}" data-sel-breed="${p2.uid}">${isSel ? "B\u1ECF Ch\u1ECDn" : "Ch\u1ECDn Tr\xF9ng \xD4n"}</button>` : ""}
                </div>
              </div>
            `;
        }).join("")}
        </div>
      `;
        bodyEl.querySelectorAll("[data-equip-pet]").forEach((b) => {
          b.onclick = () => {
            state2.activePetUid = b.dataset.equipPet;
            recalcVitality(state2, false);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-sel-breed]").forEach((b) => {
          b.onclick = () => {
            const uid = b.dataset.selBreed;
            if (this.breedSelection.includes(uid)) {
              this.breedSelection = this.breedSelection.filter((x) => x !== uid);
            } else if (this.breedSelection.length < 2) {
              this.breedSelection.push(uid);
            }
            this.renderModal(state2, world2);
          };
        });
        document.getElementById("btn-buy-egg").onclick = () => {
          if (state2.gold < 4800) return addLog(state2, "Kh\xF4ng \u0111\u1EE7 4.800 V\xE0ng!");
          state2.gold -= 4800;
          const poolA = PETS_CATALOG.filter((p2) => p2.tier === "A");
          const pick = poolA[Math.floor(Math.random() * poolA.length)];
          state2.pets.push({ uid: "p_" + Date.now() + "_" + Math.floor(Math.random() * 999), ...pick, level: 1 });
          addLog(state2, ` M\u1EDF Tr\u1EE9ng nh\u1EADn \u0111\u01B0\u1EE3c ${pick.name} [Tier A]!`);
          saveState(state2);
          this.renderModal(state2, world2);
        };
        document.getElementById("btn-breed-pet").onclick = () => {
          if (this.breedSelection.length !== 2) return;
          if (state2.gold < 1500) return addLog(state2, "C\u1EA7n 1.500 V\xE0ng l\xE0m ch\u1EA5t x\xFAc t\xE1c Tr\xF9ng \xD4n!");
          if (tierAPets.length < 2) return;
          state2.gold -= 1500;
          state2.pets = state2.pets.filter((p2) => !this.breedSelection.includes(p2.uid));
          if (!state2.pets.some((p2) => p2.uid === state2.activePetUid)) {
            state2.activePetUid = state2.pets[0]?.uid || null;
          }
          this.breedSelection = [];
          const roll = Math.random();
          const targetTier = roll < 0.05 ? "SSR" : roll < 0.2 ? "S" : "A";
          const pool = PETS_CATALOG.filter((p2) => p2.tier === targetTier);
          const result = pool[Math.floor(Math.random() * pool.length)];
          const newPet = { uid: "p_" + Date.now(), ...result, level: 1 };
          state2.pets.push(newPet);
          state2.activePetUid = newPet.uid;
          recalcVitality(state2, false);
          addLog(state2, ` TR\xD9NG \xD4N TH\xC0NH C\xD4NG! Nh\u1EADn \u0111\u01B0\u1EE3c [${targetTier}] ${result.name}!`);
          saveState(state2);
          this.renderModal(state2, world2);
        };
      } else if (this.activeModal === "market") {
        titleEl.textContent = " Ch\u1EE3 Ph\xF9 Th\u1EE7y (Ch\u1EE3 T\u1EF1 Do  -  Thu\u1EBF 5% V\xE0ng / 2% Kim C\u01B0\u01A1ng)";
        const allListings = [...state2.market.myListings, ...state2.market.listings];
        bodyEl.innerHTML = `
        <div class="market-tax-banner">
          <span> Thu\u1EBF giao d\u1ECBch V\xE0ng: <b>5%</b></span>
          <span> Thu\u1EBF giao d\u1ECBch Kim C\u01B0\u01A1ng: <b>2%</b></span>
          <span> \u0110\xE3 thu thu\u1EBF ch\u1ED1ng l\u1EA1m ph\xE1t: <b>${state2.market.totalTaxPaidGold.toLocaleString()} V\xE0ng</b>  -  <b>${state2.market.totalTaxPaidDiamond} KC</b></span>
        </div>
        <div class="market-sell-bar">
          <b>B\xE0y b\xE1n s\u1EA1p h\xE0ng c\u1EE7a b\u1EA1n:</b>
          <select id="mkt-sell-item">
            <option value="stone_5">5 \u0110\xE1 C\u01B0\u1EDDng H\xF3a (G\u1EE3i \xFD 3.200 V\xE0ng)</option>
            <option value="herb_hy">1 Linh Th\u1EA3o Huy\u1EBFt Nguy\u1EC7t (G\u1EE3i \xFD 1.250 V\xE0ng)</option>
            <option value="herb_nt">1 N\u1EA5m T\xEDm C\u1ED5 Ng\u1EEF (G\u1EE3i \xFD 2.100 V\xE0ng)</option>
            <option value="herb_hb">1 Hoa B\u0103ng Tinh Th\u1EC3 (G\u1EE3i \xFD 6 Kim C\u01B0\u01A1ng)</option>
          </select>
          <input id="mkt-sell-price" type="number" value="3200" min="1" style="width:90px">
          <select id="mkt-sell-curr">
            <option value="gold">V\xE0ng (Thu\u1EBF 5%)</option>
            <option value="diamond">Kim C\u01B0\u01A1ng (Thu\u1EBF 2%)</option>
          </select>
          <button class="btn-sm primary" id="btn-list-market"> \u0110\u0103ng B\xE1n</button>
        </div>
        <div class="market-list">
          ${allListings.map((item) => {
          const tax = Math.max(1, Math.ceil(item.price * MARKET_TAX[item.currency]));
          const currIcon = item.currency === "gold" ? " V\xE0ng" : " KC";
          return `
              <div class="mkt-row">
                <div>
                  <b>${item.name}</b> <small class="muted">(${item.seller})</small>
                  <div class="muted">${item.desc}</div>
                </div>
                <div class="mkt-price">
                  <span>${item.price.toLocaleString()} ${currIcon}</span>
                  <small class="muted">Thu\u1EBF ${item.currency === "gold" ? "5%" : "2%"}: ${tax}</small>
                </div>
                <div>
                  ${item.isPlayer ? `<button class="btn-xs warn" data-mkt-simulate-buy="${item.uid}">Kh\xE1ch Mua Ngay</button>` : `<button class="btn-xs primary" data-mkt-buy="${item.uid}">Mua</button>`}
                </div>
              </div>
            `;
        }).join("")}
        </div>
      `;
        document.getElementById("btn-list-market").onclick = () => {
          const key2 = document.getElementById("mkt-sell-item").value;
          const price = Math.max(1, Math.floor(Number(document.getElementById("mkt-sell-price").value) || 100));
          const curr = document.getElementById("mkt-sell-curr").value;
          let name = "", type = "", amount = 1, herbId = null;
          if (key2 === "stone_5") {
            if (state2.inventory.stones < 5) return addLog(state2, "Kh\xF4ng \u0111\u1EE7 5 \u0110\xE1 C\u01B0\u1EDDng H\xF3a!");
            state2.inventory.stones -= 5;
            name = "5 \u0110\xE1 C\u01B0\u1EDDng H\xF3a Linh Th\u1EA1ch";
            type = "stone";
            amount = 5;
          } else {
            const map = { herb_hy: "huyet_nguyet", herb_nt: "nam_tim", herb_hb: "hoa_bang" };
            herbId = map[key2];
            if ((state2.inventory.herbs[herbId] || 0) < 1) return addLog(state2, `Kh\xF4ng \u0111\u1EE7 ${HERBS[herbId].name}!`);
            state2.inventory.herbs[herbId] -= 1;
            name = HERBS[herbId].name;
            type = "herb";
          }
          state2.market.myListings.push({
            uid: "my_" + Date.now(),
            seller: state2.playerName,
            isPlayer: true,
            name,
            type,
            amount,
            herbId,
            price,
            currency: curr,
            desc: "H\xE0ng k\xFD g\u1EEDi Ch\u1EE3 T\u1EF1 Do L\xE0ng Ph\xF9 Th\u1EE7y."
          });
          addLog(state2, ` \u0110\xE3 b\xE0y b\xE1n ${name} v\u1EDBi gi\xE1 ${price} ${curr === "gold" ? "V\xE0ng" : "Kim C\u01B0\u01A1ng"}.`);
          saveState(state2);
          this.renderModal(state2, world2);
        };
        bodyEl.querySelectorAll("[data-mkt-simulate-buy]").forEach((b) => {
          b.onclick = () => {
            const item = state2.market.myListings.find((x) => x.uid === b.dataset.mktSimulateBuy);
            if (!item) return;
            const taxRate = MARKET_TAX[item.currency];
            const tax = Math.max(1, Math.floor(item.price * taxRate));
            const net = Math.max(1, item.price - tax);
            if (item.currency === "gold") {
              state2.gold += net;
              state2.market.totalTaxPaidGold += tax;
            } else {
              state2.diamonds += net;
              state2.market.totalTaxPaidDiamond += tax;
            }
            state2.market.myListings = state2.market.myListings.filter((x) => x.uid !== item.uid);
            addLog(state2, ` B\xE1n th\xE0nh c\xF4ng ${item.name}! Thu v\u1EC1 ${net} (\u0111\xE3 tr\u1EEB thu\u1EBF ${tax}).`);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-mkt-buy]").forEach((b) => {
          b.onclick = () => {
            const item = state2.market.listings.find((x) => x.uid === b.dataset.mktBuy);
            if (!item) return;
            if (item.currency === "gold" && state2.gold < item.price) return addLog(state2, "Kh\xF4ng \u0111\u1EE7 V\xE0ng!");
            if (item.currency === "diamond" && state2.diamonds < item.price) return addLog(state2, "Kh\xF4ng \u0111\u1EE7 Kim C\u01B0\u01A1ng!");
            const tax = Math.max(1, Math.floor(item.price * MARKET_TAX[item.currency]));
            if (item.currency === "gold") {
              state2.gold -= item.price;
              state2.market.totalTaxPaidGold += tax;
            } else {
              state2.diamonds -= item.price;
              state2.market.totalTaxPaidDiamond += tax;
            }
            if (item.type === "stone") state2.inventory.stones += item.amount;
            else if (item.type === "seed") state2.inventory.seeds[item.seedId] = (state2.inventory.seeds[item.seedId] || 0) + item.amount;
            else if (item.type === "petEgg") {
              const poolA = PETS_CATALOG.filter((p2) => p2.tier === "A");
              const pick = poolA[Math.floor(Math.random() * poolA.length)];
              state2.pets.push({ uid: "p_" + Date.now(), ...pick, level: 1 });
            } else if (item.type === "jewel") {
              const idx = state2.inventory.jewels.findIndex((v) => !v);
              if (idx >= 0) state2.inventory.jewels[idx] = true;
            }
            addLog(state2, ` Mua th\xE0nh c\xF4ng ${item.name}! (Thu\u1EBF th\u1ECB tr\u01B0\u1EDDng: ${tax} ${item.currency === "gold" ? "V\xE0ng" : "KC"})`);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
      } else if (this.activeModal === "forge") {
        titleEl.textContent = " L\xF2 R\xE8n Ph\xE1p Kh\xED (+0  th\xE0nh  +15) & Th\xFA C\u01B0\u1EE1i";
        bodyEl.innerHTML = `
        <div class="forge-top">
          <span> \u0110\xE1 C\u01B0\u1EDDng H\xF3a hi\u1EC7n c\xF3: <b class="cyan-txt">${state2.inventory.stones}</b></span>
          <span class="muted">M\u1ED1c h\xE0o quang: +6 Xanh  -  +9 T\xEDm  -  +12 V\xE0ng R\u1ED3ng  -  +15 C\xE1nh Ma Ph\xE1p!</span>
        </div>
        <div class="forge-grid">
          ${EQUIP_SLOTS.map((slot) => {
          const lv = state2.equip[slot.id] || 0;
          const stoneNeed = 1 + Math.floor(lv / 2);
          const goldNeed = 400 + lv * 350;
          const rate = Math.max(25, 100 - lv * 5);
          return `
              <div class="forge-card">
                <b>${slot.name} <span class="gold-txt">+${lv}</span></b>
                <small>T\u1EC9 l\u1EC7 th\xE0nh c\xF4ng: ${rate}%  -  C\u1EA7n ${stoneNeed} \u0110\xE1 + ${goldNeed} V\xE0ng</small>
                <button class="btn-sm primary" data-forge="${slot.id}" ${lv >= 15 ? "disabled" : ""}>
                  ${lv >= 15 ? "\u0110\u1EA1t C\u1EA5p T\u1ED1i \u0110a (+15)" : "\u0110\u1EADp C\u01B0\u1EDDng H\xF3a"}
                </button>
              </div>
            `;
        }).join("")}
        </div>
        <h4 style="margin:12px 0 6px;"> Th\xFA C\u01B0\u1EE1i Huy\u1EC1n Tho\u1EA1i</h4>
        <div class="mount-grid">
          ${MOUNTS.map((m) => {
          const owned = state2.ownedMounts.includes(m.id);
          const active = state2.activeMount === m.id;
          return `
              <div class="forge-card">
                <b>${m.name}</b>
                <small>${m.desc}</small>
                ${owned ? `<button class="btn-xs primary" data-use-mount="${m.id}">${active ? "\u0110ang C\u01B0\u1EE1i" : "Tri\u1EC7u H\u1ED3i"}</button>` : `<button class="btn-xs" data-buy-mount="${m.id}">Mua (${m.costGold.toLocaleString()}V)</button>`}
              </div>
            `;
        }).join("")}
        </div>
      `;
        bodyEl.querySelectorAll("[data-forge]").forEach((b) => {
          b.onclick = () => {
            const id = b.dataset.forge;
            const lv = state2.equip[id] || 0;
            if (lv >= 15) return;
            const stoneNeed = 1 + Math.floor(lv / 2);
            const goldNeed = 400 + lv * 350;
            if (state2.inventory.stones < stoneNeed || state2.gold < goldNeed) {
              return addLog(state2, "Kh\xF4ng \u0111\u1EE7 \u0110\xE1 C\u01B0\u1EDDng H\xF3a ho\u1EB7c V\xE0ng!");
            }
            state2.inventory.stones -= stoneNeed;
            state2.gold -= goldNeed;
            const rate = Math.max(0.25, 1 - lv * 0.05);
            if (Math.random() <= rate) {
              state2.equip[id] += 1;
              recalcVitality(state2, false);
              addLog(state2, ` C\u01B0\u1EDDng h\xF3a th\xE0nh c\xF4ng ${id.toUpperCase()} l\xEAn +${state2.equip[id]}!`);
            } else {
              addLog(state2, ` C\u01B0\u1EDDng h\xF3a th\u1EA5t b\u1EA1i (ph\xE1p kh\xED gi\u1EEF nguy\xEAn +${lv}).`);
            }
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-use-mount]").forEach((b) => {
          b.onclick = () => {
            state2.activeMount = b.dataset.useMount;
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        bodyEl.querySelectorAll("[data-buy-mount]").forEach((b) => {
          b.onclick = () => {
            const m = MOUNTS.find((x) => x.id === b.dataset.buyMount);
            if (!m || state2.gold < m.costGold) return addLog(state2, "Kh\xF4ng \u0111\u1EE7 V\xE0ng mua Th\xFA C\u01B0\u1EE1i!");
            state2.gold -= m.costGold;
            state2.ownedMounts.push(m.id);
            state2.activeMount = m.id;
            addLog(state2, ` S\u1EDF h\u1EEFu & tri\u1EC7u h\u1ED3i ${m.name}!`);
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
      } else if (this.activeModal === "jewels") {
        titleEl.textContent = " 7 Vi\xEAn Ng\u1ECDc Linh Vi\u1EC7t & Tri\u1EC7u H\u1ED3i C\u1ED5 Long";
        const allReady = state2.inventory.jewels.every(Boolean);
        bodyEl.innerHTML = `
        <p class="muted">S\u0103n Boss Y\xEAu T\u01B0\u1EDBng t\u1EA1i c\xE1c t\u1EC9nh tr\u1ECDng \u0111i\u1EC3m (H\xE0 N\u1ED9i, Qu\u1EA3ng Ninh, Cao B\u1EB1ng, H\xE0 T\u0129nh, Gia Lai, T\xE2y Ninh, C\u1EA7n Th\u01A1) \u0111\u1EC3 thu th\u1EADp \u0111\u1EE7 7 Vi\xEAn Ng\u1ECDc Linh!</p>
        <div class="jewel-grid">
          ${DRAGON_JEWELS.map((j, i) => `
            <div class="jewel-slot ${state2.inventory.jewels[i] ? "owned" : ""}">
              <span class="j-orb">${state2.inventory.jewels[i] ? "" : ""}</span>
              <small>${j}</small>
            </div>
          `).join("")}
        </div>
        <div class="wish-box">
          <b>\u0110i\u1EC1u \u01AF\u1EDBc C\u1ED5 Long Th\u1EA7n Tho\u1EA1i ${allReady ? "(S\u1EB5n s\xE0ng tri\u1EC7u h\u1ED3i!)" : "(Ch\u01B0a \u0111\u1EE7 7 vi\xEAn)"}</b>
          <div class="wish-btns">
            <button class="btn-sm primary" data-wish="gold" ${allReady ? "" : "disabled"}> 100.000 V\xE0ng</button>
            <button class="btn-sm primary" data-wish="stones" ${allReady ? "" : "disabled"}> 25 \u0110\xE1 C\u01B0\u1EDDng H\xF3a</button>
            <button class="btn-sm primary" data-wish="pet" ${allReady ? "" : "disabled"}> Pet C\u1ED5 Long SSR</button>
            <button class="btn-sm primary" data-wish="diamonds" ${allReady ? "" : "disabled"}> 60 Kim C\u01B0\u01A1ng</button>
          </div>
        </div>
      `;
        bodyEl.querySelectorAll("[data-wish]").forEach((b) => {
          b.onclick = () => {
            if (!state2.inventory.jewels.every(Boolean)) return;
            state2.inventory.jewels = [false, false, false, false, false, false, false];
            const w = b.dataset.wish;
            if (w === "gold") state2.gold += 1e5;
            else if (w === "stones") state2.inventory.stones += 25;
            else if (w === "diamonds") state2.diamonds += 60;
            else if (w === "pet") {
              const coLong = PETS_CATALOG.find((p2) => p2.id === "co_long");
              state2.pets.push({ uid: "p_ssr_" + Date.now(), ...coLong, level: 1 });
            }
            addLog(state2, " C\u1ED5 Long Th\u1EA7n Tho\u1EA1i \u0111\xE3 ban \u0111i\u1EC1u \u01B0\u1EDBc!");
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
      } else if (this.activeModal === "disciple") {
        titleEl.textContent = " \u0110\u1EC7 T\u1EED AI \u0110a Ch\u1EBF \u0110\u1ED9 & Nh\u1EB7t \u0110\u1ED3 Th\xF4ng Minh";
        bodyEl.innerHTML = `
        <div class="disciple-panel">
          <p>\u0110\u1EC7 t\u1EED <b>${state2.disciple.name}</b> (Lv.${state2.disciple.level}) t\u1EF1 \u0111\u1ED9ng nh\u1EB7t V\xE0ng, \u0110\xE1 C\u01B0\u1EDDng H\xF3a, Ng\u1ECDc Linh r\u01A1i tr\xEAn \u0111\u1EA5t v\xE0 t\u1EF1 b\u01A1m m\xE1u/MP cho s\u01B0 ph\u1EE5!</p>
          <div class="mode-row">
            ${DISCIPLE_MODES.map((m) => `
              <button class="btn-sm ${state2.disciple.mode === m.id ? "primary" : ""}" data-dmode="${m.id}">${m.label}</button>
            `).join("")}
          </div>
          <div class="disciple-toggles">
            <label><input type="checkbox" id="chk-auto-loot" ${state2.disciple.autoLoot ? "checked" : ""}> T\u1EF1 \u0111\u1ED9ng nh\u1EB7t \u0111\u1ED3 r\u01A1i tr\xEAn \u0111\u1EA5t</label>
            <label>Ng\u01B0\u1EE1ng b\u01A1m b\xECnh HP (%): <input type="number" id="inp-heal-hp" value="${state2.disciple.autoHealHpPct}" min="10" max="90" style="width:60px"> (C\xF2n ${state2.inventory.potionsHp} b\xECnh)</label>
            <label>Ng\u01B0\u1EE1ng b\u01A1m b\xECnh MP (%): <input type="number" id="inp-heal-mp" value="${state2.disciple.autoHealMpPct}" min="10" max="90" style="width:60px"> (C\xF2n ${state2.inventory.potionsMp} b\xECnh)</label>
          </div>
          <div class="potion-buy">
            <button class="btn-sm" id="btn-buy-pots"> Mua 5 B\xECnh HP + 5 B\xECnh MP (800 V\xE0ng)</button>
          </div>
        </div>
      `;
        bodyEl.querySelectorAll("[data-dmode]").forEach((b) => {
          b.onclick = () => {
            state2.disciple.mode = b.dataset.dmode;
            saveState(state2);
            this.renderModal(state2, world2);
          };
        });
        document.getElementById("chk-auto-loot").onchange = (e) => {
          state2.disciple.autoLoot = e.target.checked;
          saveState(state2);
        };
        document.getElementById("inp-heal-hp").onchange = (e) => {
          state2.disciple.autoHealHpPct = Math.max(10, Math.min(90, Number(e.target.value) || 45));
          saveState(state2);
        };
        document.getElementById("inp-heal-mp").onchange = (e) => {
          state2.disciple.autoHealMpPct = Math.max(10, Math.min(90, Number(e.target.value) || 35));
          saveState(state2);
        };
        document.getElementById("btn-buy-pots").onclick = () => {
          if (state2.gold < 800) return addLog(state2, "Kh\xF4ng \u0111\u1EE7 800 V\xE0ng!");
          state2.gold -= 800;
          state2.inventory.potionsHp += 5;
          state2.inventory.potionsMp += 5;
          saveState(state2);
          this.renderModal(state2, world2);
        };
      }
    }
  };

  // js/main.js
  var state = null;
  var world = new WorldManager();
  var combat = new CombatManager();
  var renderer = null;
  var ui = null;
  var player = {
    x: 165,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    isGrounded: true,
    isFlying: false,
    dropThroughTimer: 0,
    flip: false,
    animState: "idle",
    animTime: 0,
    animTimer: 0,
    invulnTimer: 0,
    hitFlash: 0,
    ghosts: []
  };
  var disciple = {
    x: 132,
    y: GROUND_Y,
    flip: false,
    animState: "idle",
    animTime: 0,
    attackCd: 0
  };
  var keys = {};
  var joy = { active: false, dx: 0, dy: 0 };
  var autoFight = false;
  var timeSec = 0;
  var lastFrameMs = performance.now();
  var farmTickAcc = 0;
  var saveAcc = 0;
  var petAtkAcc = 0;
  var runningGame = false;
  function startGameWithState(loadedState) {
    state = loadedState;
    combat.pendingMelee = [];
    combat.pendingCasts = [];
    player.actionToken = (player.actionToken || 0) + 1;
    player.actionTime = 0;
    player.animTimer = 0;
    player.skillId = null;
    recalcVitality(state, false);
    world.loadProvince(state.provinceId || "hanoi");
    player.x = 165;
    player.y = GROUND_Y;
    player.vy = 0;
    player.isGrounded = true;
    player.isFlying = false;
    disciple.x = 132;
    disciple.y = GROUND_Y;
    document.getElementById("screen-title").classList.add("hidden");
    document.getElementById("screen-game").classList.remove("hidden");
    runningGame = true;
    combat.spawnFx(blink_in_exports, player.x, player.y, {});
  }
  function travelToProvince(provinceId, viaPortal) {
    const prov = getProvince(provinceId);
    state.provinceId = prov.id;
    state.revivedUsedInMap = false;
    world.loadProvince(prov.id);
    player.x = viaPortal ? 960 : 110;
    player.y = viaPortal ? MONOLITH_Y : GROUND_Y;
    player.vy = 0;
    player.isFlying = false;
    disciple.x = player.x - 28;
    disciple.y = player.y;
    combat.pendingMelee = [];
    combat.pendingCasts = [];
    player.actionToken = (player.actionToken || 0) + 1;
    player.actionTime = 0;
    player.animTimer = 0;
    player.skillId = null;
    combat.projectiles = [];
    combat.blackHoles = [];
    combat.clones = [];
    combat.spawnFx(blink_in_exports, player.x, player.y, {});
    addLog(state, `${viaPortal ? " D\u1ECBch chuy\u1EC3n t\u1EDBi" : " \u0110\xE3 \u0111\u1EB7t ch\xE2n t\u1EDBi"} ${prov.name}! ${!state.visitedProvinces.includes(prov.id) ? "H\xE3y nh\u1EA3y l\xEAn C\u1ED9t \u0110\xE1 Linh M\u1EA1ch gi\u1EEFa map \u0111\u1EC3 m\u1EDF Waypoint Xanh!" : ""}`);
    saveState(state);
  }
  function tryInteract() {
    if (Math.hypot(player.x - MONOLITH_X, player.y - MONOLITH_Y) < 48) {
      const prov = world.province;
      if (!state.visitedProvinces.includes(prov.id)) {
        if (state.level >= prov.minLevel) {
          state.visitedProvinces.push(prov.id);
          combat.spawnFx(blink_in_exports, MONOLITH_X, MONOLITH_Y, {});
          addLog(state, ` \u0110\xE3 ch\u1EA1m C\u1ED9t \u0110\xE1 Linh M\u1EA1ch! L\u01B0u t\u1ECDa \u0111\u1ED9 d\u1ECBch chuy\u1EC3n ${prov.name}.`);
          saveState(state);
        } else {
          addLog(state, ` C\u1EA7n Lv.${prov.minLevel} \u0111\u1EC3 k\xEDch ho\u1EA1t C\u1ED9t \u0110\xE1 Linh M\u1EA1ch t\u1EA1i ${prov.name}.`);
        }
      } else {
        addLog(state, ` Waypoint ${prov.name} \u0111\xE3 \u0111\u01B0\u1EE3c k\xEDch ho\u1EA1t s\u1EB5n.`);
      }
      return;
    }
    if (Math.hypot(player.x - PORTAL_X, player.y - PORTAL_Y) < 52 || Math.hypot(player.x - LEFT_PORTAL_X, player.y - LEFT_PORTAL_Y) < 52) {
      ui.openModal("map", state, world);
      return;
    }
    const nearFarm = FARM_PLOT_POSITIONS.some((p2) => Math.hypot(player.x - p2.x, player.y - p2.y) < 38);
    if (nearFarm) {
      ui.openModal("farm", state, world);
      return;
    }
    for (const d of [...world.drops]) {
      if (Math.hypot(player.x - d.x, player.y - d.y) < 32) {
        combat.collectDrop(d, state, world);
      }
    }
  }
  function toggleMount() {
    const owned = state.ownedMounts;
    if (owned.length <= 1) {
      addLog(state, "B\u1EA1n ch\u01B0a c\xF3 Th\xFA C\u01B0\u1EE1i ngo\xE0i Ch\u1ED5i Bay! H\xE3y m\u1EDF L\xF2 R\xE8n \u0111\u1EC3 xem Th\xFA C\u01B0\u1EE1i.");
      return;
    }
    const idx = owned.indexOf(state.activeMount);
    state.activeMount = owned[(idx + 1) % owned.length];
    const m = MOUNTS.find((x) => x.id === state.activeMount);
    addLog(state, ` \u0110\u1ED5i tr\u1EA1ng th\xE1i: ${m?.name || "\u0110i B\u1ED9"}`);
  }
  function toggleAutoFight() {
    autoFight = !autoFight;
    const btn = document.getElementById("btn-auto-fight");
    if (btn) {
      btn.classList.toggle("active", autoFight);
      btn.textContent = autoFight ? " AUTO: B\u1EACT" : " AUTO: T\u1EAET";
    }
    addLog(state, autoFight ? " \u0110\xE3 B\u1EACT ch\u1EBF \u0111\u1ED9 T\u1EF1 \u0110\u1ED9ng Bay & S\u0103n Qu\xE1i!" : " \u0110\xE3 T\u1EAET ch\u1EBF \u0111\u1ED9 Auto \u0110\xE1nh.");
  }
  function setupControls() {
    window.addEventListener("keydown", (e) => {
      if (!runningGame) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
      }
      if (ui.activeModal) {
        if (k === "escape") ui.closeModal();
        return;
      }
      if ((k === "w" || k === "arrowup") && !keys[k]) {
        if (player.isGrounded) {
          player.vy = -225;
          player.isGrounded = false;
        } else {
          player.isFlying = true;
        }
      }
      if ((k === "s" || k === "arrowdown") && !keys[k]) {
        player.dropThroughTimer = 0.22;
        player.isFlying = false;
      }
      keys[k] = true;
      const skillByKey = SKILLS.find((s) => s.key.toLowerCase() === k || s.alt && s.alt.toLowerCase() === k);
      if (skillByKey) {
        combat.castSkill(skillByKey.id, player, state, world);
      } else if (k === " " || k === "j") {
        combat.castSkill("basic", player, state, world);
      } else if (k === "h" || k === "4") {
        combat.useHerbPotion(player, state);
      } else if (k === "e") {
        tryInteract();
      } else if (k === "r") {
        toggleMount();
      } else if (k === "m" || k === "tab") {
        e.preventDefault();
        ui.openModal("map", state, world);
      }
    });
    window.addEventListener("keyup", (e) => {
      keys[e.key.toLowerCase()] = false;
    });
    const jBase = document.getElementById("joystick-base");
    const jThumb = document.getElementById("joystick-thumb");
    if (jBase && jThumb) {
      const updateJoy = (clientX, clientY) => {
        const rect = jBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = rect.width / 2 - 10;
        let dx = clientX - cx, dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = dx / dist * maxR;
          dy = dy / dist * maxR;
        }
        jThumb.style.transform = `translate(${dx}px, ${dy}px)`;
        joy.dx = dx / maxR;
        joy.dy = dy / maxR;
      };
      jBase.addEventListener("pointerdown", (e) => {
        joy.active = true;
        jBase.setPointerCapture(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });
      jBase.addEventListener("pointermove", (e) => {
        if (joy.active) updateJoy(e.clientX, e.clientY);
      });
      const endJoy = () => {
        joy.active = false;
        joy.dx = 0;
        joy.dy = 0;
        jThumb.style.transform = "translate(0px, 0px)";
      };
      jBase.addEventListener("pointerup", endJoy);
      jBase.addEventListener("pointercancel", endJoy);
    }
    document.getElementById("btn-modal-close").onclick = () => ui.closeModal();
    document.getElementById("btn-open-stats").onclick = () => ui.openModal("stats", state, world);
    document.getElementById("btn-open-farm").onclick = () => ui.openModal("farm", state, world);
    document.getElementById("btn-open-map").onclick = () => ui.openModal("map", state, world);
    document.getElementById("btn-open-pets").onclick = () => ui.openModal("pets", state, world);
    document.getElementById("btn-open-market").onclick = () => ui.openModal("market", state, world);
    document.getElementById("btn-open-forge").onclick = () => ui.openModal("forge", state, world);
    document.getElementById("btn-open-jewels").onclick = () => ui.openModal("jewels", state, world);
    document.getElementById("btn-open-disciple").onclick = () => ui.openModal("disciple", state, world);
    document.getElementById("btn-disciple-mode").onclick = () => ui.cycleDiscipleMode(state);
    document.getElementById("btn-soul-fusion").onclick = () => {
      if (state.disciple.fusionTimer > 0 || state.disciple.fusionCooldown > 0) return;
      state.disciple.fusionTimer = 60;
      state.disciple.fusionCooldown = 120;
      recalcVitality(state, false);
      combat.spawnFx(blink_in_exports, player.x, player.y, {});
      addLog(state, " K\xCDCH HO\u1EA0T H\u1EE2P TH\u1EC2 LINH H\u1ED2N! To\xE0n b\u1ED9 ch\u1EC9 s\u1ED1 t\u0103ng +35% trong 60 gi\xE2y!");
    };
    document.getElementById("btn-reset-save").onclick = () => {
      if (confirm("T\u1EA1o l\u1EA1i nh\xE2n v\u1EADt m\u1EDBi t\u1EEB \u0111\u1EA7u?")) {
        clearSavedState();
        location.reload();
      }
    };
    SKILLS.forEach((sk) => {
      const btn = document.getElementById(`skill-btn-${sk.id}`);
      if (btn) btn.onclick = () => combat.castSkill(sk.id, player, state, world);
    });
    document.getElementById("btn-herb-hud").onclick = () => combat.useHerbPotion(player, state);
    document.getElementById("btn-interact-hud").onclick = tryInteract;
    document.getElementById("btn-mount-hud").onclick = toggleMount;
    document.getElementById("btn-auto-fight").onclick = toggleAutoFight;
    const jumpBtn = document.getElementById("btn-jump-fly");
    if (jumpBtn) {
      jumpBtn.onpointerdown = () => {
        keys["w"] = true;
        if (player.isGrounded) {
          player.vy = -225;
          player.isGrounded = false;
        } else {
          player.isFlying = true;
        }
      };
      jumpBtn.onpointerup = () => {
        keys["w"] = false;
      };
      jumpBtn.onpointercancel = () => {
        keys["w"] = false;
      };
    }
  }
  function updatePlayer(dt) {
    const wasGrounded = player.isGrounded;
    player.landingTimer = Math.max(0, (player.landingTimer || 0) - dt);
    const d = state.derived;
    const mount = MOUNTS.find((m) => m.id === state.activeMount) || MOUNTS[0];
    const spd = (d.moveSpeed + 28) * (1 + mount.speedBonus);
    let mx = joy.active ? joy.dx : 0;
    const upHeld = keys["w"] || keys["arrowup"] || joy.active && joy.dy < -0.35;
    const downHeld = keys["s"] || keys["arrowdown"] || joy.active && joy.dy > 0.45;
    if (keys["a"] || keys["arrowleft"]) mx -= 1;
    if (keys["d"] || keys["arrowright"]) mx += 1;
    if (autoFight && Math.abs(mx) < 0.1 && !upHeld && !downHeld && world.enemies.length > 0) {
      let target = world.enemies[0], bestD = Infinity;
      for (const e of world.enemies) {
        const dist = Math.hypot(e.x - player.x, e.y - player.y);
        if (dist < bestD) {
          bestD = dist;
          target = e;
        }
      }
      if (target) {
        const dx = target.x - player.x, dy = target.y - player.y;
        player.flip = dx < 0;
        if (Math.abs(dx) > 26) mx = Math.sign(dx);
        if (dy < -24) {
          player.isFlying = true;
          player.vy = -125;
        } else if (dy > 24 && !player.isGrounded) {
          player.vy = 135;
        }
        if (bestD < 130 && player.animTimer <= 0) {
          if ((combat.cooldowns["fireball"] || 0) <= 0 && state.mp >= 14) {
            combat.castSkill("fireball", player, state, world);
          } else if ((combat.cooldowns["lightning"] || 0) <= 0 && state.mp >= 28) {
            combat.castSkill("lightning", player, state, world);
          }
        }
        if (bestD < 44 && player.animTimer <= 0 && (combat.cooldowns["basic"] || 0) <= 0) {
          combat.castSkill("basic", player, state, world);
        }
      }
    }
    if (Math.abs(mx) > 0.08) {
      player.vx = Math.max(-1, Math.min(1, mx)) * spd;
      player.flip = mx < 0;
    } else {
      player.vx = 0;
    }
    if (state.activeMount !== "none") {
      player.isFlying = true;
    } else if (upHeld && !player.isGrounded) {
      player.isFlying = true;
    }
    if (player.isFlying) {
      const mpCost = state.activeMount !== "none" ? 0 : 2.2 * dt;
      if (state.mp >= mpCost) {
        state.mp -= mpCost;
        if (upHeld) {
          player.vy = -135;
        } else if (downHeld) {
          player.vy = 145;
        } else {
          player.vy = Math.sin(timeSec * 4) * 10;
        }
      } else {
        player.isFlying = false;
      }
    } else {
      if (upHeld && player.isGrounded) {
        player.vy = -225;
        player.isGrounded = false;
      }
      player.vy += GRAVITY2 * dt;
    }
    const prevY = player.y;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    if (player.dropThroughTimer > 0) player.dropThroughTimer -= dt;
    player.isGrounded = false;
    if (player.vy >= 0 && player.dropThroughTimer <= 0 && !upHeld) {
      for (const plat of PLATFORMS) {
        if (player.x >= plat.x - 4 && player.x <= plat.x + plat.w + 4 && prevY <= plat.y + 4 && player.y >= plat.y) {
          player.y = plat.y;
          player.vy = 0;
          player.isGrounded = true;
          if (state.activeMount === "none") player.isFlying = false;
          break;
        }
      }
    }
    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.isGrounded = true;
      if (state.activeMount === "none") player.isFlying = false;
    }
    if (player.y < 44) {
      player.y = 44;
      if (player.vy < 0) player.vy = 0;
    }
    player.x = Math.max(20, Math.min(WORLD_W - 20, player.x));
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt);
    player.ghosts.forEach((g) => {
      g.alpha -= dt * 2.4;
    });
    player.ghosts = player.ghosts.filter((g) => g.alpha > 0.05);
    if (!wasGrounded && player.isGrounded) player.landingTimer = 0.16;
    if (player.animTimer > 0) {
      player.actionTime = (player.actionTime || 0) + dt;
      player.animTimer -= dt;
    } else if (player.isFlying || !player.isGrounded) {
      player.animState = player.isFlying ? "fly" : "jump";
    } else {
      player.animState = Math.abs(player.vx) > 6 ? "walk" : "idle";
    }
    player.animTime += dt;
    const prov = world.province;
    if (!state.visitedProvinces.includes(prov.id) && state.level >= prov.minLevel) {
      if (Math.hypot(player.x - MONOLITH_X, player.y - MONOLITH_Y) < 32) {
        state.visitedProvinces.push(prov.id);
        combat.spawnFx(blink_in_exports, MONOLITH_X, MONOLITH_Y, {});
        addLog(state, ` Ch\u1EA1m C\u1ED9t \u0110\xE1 Linh M\u1EA1ch! \u0110\xE3 m\u1EDF kh\xF3a Waypoint Xanh cho ${prov.name}.`);
        saveState(state);
      }
    }
    for (const drop of [...world.drops]) {
      if (Math.hypot(player.x - drop.x, player.y - drop.y) < 22) {
        combat.collectDrop(drop, state, world);
      }
    }
  }
  function updateDiscipleAndPet(dt) {
    const disc = state.disciple;
    if (disc.fusionTimer > 0) {
      disc.fusionTimer = Math.max(0, disc.fusionTimer - dt);
      if (disc.fusionTimer === 0) recalcVitality(state, false);
    }
    if (disc.fusionCooldown > 0) disc.fusionCooldown = Math.max(0, disc.fusionCooldown - dt);
    if (disciple.attackCd > 0) disciple.attackCd = Math.max(0, disciple.attackCd - dt);
    const d = state.derived;
    if (state.hp / d.maxHp * 100 < disc.autoHealHpPct && state.inventory.potionsHp > 0) {
      state.inventory.potionsHp -= 1;
      state.hp = Math.min(d.maxHp, state.hp + Math.floor(d.maxHp * 0.45));
      combat.triggerHealFx(player.x, player.y);
      addLog(state, " \u0110\u1EC7 t\u1EED t\u1EF1 \u0111\u1ED9ng b\u01A1m b\xECnh HP cho s\u01B0 ph\u1EE5!");
    }
    if (state.mp / d.maxMp * 100 < disc.autoHealMpPct && state.inventory.potionsMp > 0) {
      state.inventory.potionsMp -= 1;
      state.mp = Math.min(d.maxMp, state.mp + Math.floor(d.maxMp * 0.5));
      addLog(state, " \u0110\u1EC7 t\u1EED t\u1EF1 \u0111\u1ED9ng b\u01A1m b\xECnh MP cho s\u01B0 ph\u1EE5!");
    }
    let targetDrop = null;
    if (disc.autoLoot && disc.mode !== "rest" && world.drops.length > 0) {
      targetDrop = world.drops[0];
    }
    let moving = false;
    if (targetDrop) {
      const dx = targetDrop.x - disciple.x, dy = targetDrop.y - disciple.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 16) {
        combat.collectDrop(targetDrop, state, world);
      } else {
        disciple.x += dx / dist * 105 * dt;
        disciple.y += dy / dist * 85 * dt;
        disciple.flip = dx < 0;
        moving = true;
      }
    } else if (disc.mode === "attack" || disc.mode === "defend") {
      const maxRange = disc.mode === "attack" ? 240 : 105;
      let nearest = null, bestD = maxRange;
      for (const e of world.enemies) {
        const dist = Math.hypot(e.x - player.x, e.y - player.y);
        if (dist < bestD) {
          bestD = dist;
          nearest = e;
        }
      }
      if (nearest) {
        const dx = nearest.x - disciple.x, dy = nearest.y - disciple.y;
        const dist = Math.hypot(dx, dy);
        disciple.flip = dx < 0;
        if (dist > 28) {
          disciple.x += dx / dist * 88 * dt;
          disciple.y += dy / dist * 75 * dt;
          moving = true;
        } else if (disciple.attackCd <= 0) {
          disciple.attackCd = 0.85;
          disciple.animState = "attack";
          disciple.actionTime = 0;
          combat.spawnFx(hit_spark_exports, nearest.x, nearest.y - 12, { flip: disciple.flip, height: 12 });
          combat.damageEnemy(nearest, d.spellAtk * 0.55, state, world, player);
        }
      } else {
        moving = followPlayer(dt);
      }
    } else if (disc.mode === "follow") {
      moving = followPlayer(dt);
    }
    if (disciple.attackCd <= 0.5) {
      disciple.animState = disciple.y < GROUND_Y - 4 ? "fly" : moving ? "walk" : "idle";
    }
    disciple.animTime += dt;
    disciple.actionTime = (disciple.actionTime || 0) + dt;
    const pet = getActivePet(state);
    if (pet) {
      petAtkAcc += dt;
      if (petAtkAcc >= 1.6) {
        petAtkAcc = 0;
        if (pet.mpRegen) state.mp = Math.min(d.maxMp, state.mp + pet.mpRegen);
        if (pet.atkPct && world.enemies.length > 0) {
          const nearest = world.enemies.find((e) => Math.hypot(e.x - player.x, e.y - player.y) < 180);
          if (nearest) {
            combat.spawnFx(hit_spark_exports, nearest.x, nearest.y - 12, { height: 10 });
            combat.damageEnemy(nearest, d.spellAtk * pet.atkPct, state, world, player);
          }
        }
      }
    }
  }
  function followPlayer(dt) {
    const tx = player.x + (player.flip ? 26 : -26);
    const ty = player.y;
    const dx = tx - disciple.x, dy = ty - disciple.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 12) {
      disciple.x += dx / dist * 95 * dt;
      disciple.y += dy / dist * 80 * dt;
      disciple.flip = dx < 0;
      return true;
    }
    return false;
  }
  function onEnemyAttackPlayer(e) {
    if (player.invulnTimer > 0) return;
    const d = state.derived;
    if (Math.random() < d.dodgeRate) return;
    const dmg = Math.max(1, Math.floor(e.atk - d.def * 0.45));
    state.hp -= dmg;
    player.hitFlash = 0.2;
    if (state.hp <= 0) {
      const pet = getActivePet(state);
      if (pet?.reviveOnce && !state.revivedUsedInMap) {
        state.revivedUsedInMap = true;
        state.hp = Math.floor(d.maxHp * 0.7);
        combat.triggerHealFx(player.x, player.y);
        addLog(state, " Ph\u01B0\u1EE3ng Ho\xE0ng L\u1EEDa k\xEDch ho\u1EA1t H\u1ED2I SINH t\u1EA1i ch\u1ED7!");
      } else {
        state.hp = d.maxHp;
        state.mp = d.maxMp;
        player.x = 165;
        player.y = GROUND_Y;
        player.vy = 0;
        player.isFlying = false;
        addLog(state, " Tr\u1ECDng th\u01B0\u01A1ng! \u0110\xE3 quay v\u1EC1 L\xE0ng an to\xE0n v\xE0 h\u1ED3i ph\u1EE5c to\xE0n b\u1ED9 sinh l\u1EF1c.");
      }
    }
  }
  function loop(nowMs) {
    const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1e3);
    lastFrameMs = nowMs;
    timeSec += dt;
    if (!runningGame) {
      ui.renderPreview(timeSec);
      requestAnimationFrame(loop);
      return;
    }
    if (state.awakenedTimer > 0) {
      state.awakenedTimer = Math.max(0, state.awakenedTimer - dt);
      if (state.awakenedTimer === 0) recalcVitality(state, false);
    }
    const d = state.derived;
    state.hp = Math.min(d.maxHp, state.hp + (2 + d.spi * 0.25) * dt);
    state.mp = Math.min(d.maxMp, state.mp + (3 + d.spi * 0.35) * dt);
    updatePlayer(dt);
    updateDiscipleAndPet(dt);
    world.update(dt, player, onEnemyAttackPlayer);
    combat.update(dt, player, state, world);
    farmTickAcc += dt;
    if (farmTickAcc >= 1) {
      farmTickAcc = 0;
      tickFarm(state);
      if (ui.activeModal === "farm") ui.renderModal(state, world);
    }
    saveAcc += dt;
    if (saveAcc >= 10) {
      saveAcc = 0;
      saveState(state);
    }
    renderer.render(dt, timeSec, state, world, player, disciple, combat);
    if (!ui.lastHudAt || nowMs - ui.lastHudAt >= 80) {
      ui.updateHud(state, world, player, combat);
      ui.lastHudAt = nowMs;
    }
    requestAnimationFrame(loop);
  }
  function initApp() {
    installIcons();
    const menu = document.getElementById("btn-menu-tray");
    menu.addEventListener("click", () => {
      const open = document.querySelector(".hud-right-col").classList.toggle("menu-open");
      menu.setAttribute("aria-expanded", String(open));
    });
    const tray = document.getElementById("btn-skill-tray");
    tray.addEventListener("click", () => {
      const open = document.querySelector(".skills-dock").classList.toggle("tray-open");
      tray.setAttribute("aria-expanded", String(open));
    });
    const canvas2 = document.getElementById("game-canvas");
    const textCanvas = document.getElementById("ui-text-canvas");
    renderer = new PixelRenderer(canvas2, textCanvas);
    ui = new UIManager({ travelToProvince });
    const loaded = loadState();
    if (loaded?.tampered) {
      alert(" Ph\xE1t hi\u1EC7n d\u1EEF li\u1EC7u l\u01B0u tr\u1EEF b\u1ECB ch\u1EC9nh s\u1EEDa tr\xE1i ph\xE9p! H\u1EC7 th\u1ED1ng Anti-Cheat \u0111\xE3 kh\u1EDFi t\u1EA1o l\u1EA1i nh\xE2n v\u1EADt an to\xE0n.");
      clearSavedState();
    }
    ui.initTitleScreen(
      (cfg) => {
        const fresh = createInitialState(cfg);
        saveState(fresh);
        startGameWithState(fresh);
      },
      !!(loaded && loaded.state),
      () => {
        if (loaded?.state) startGameWithState(loaded.state);
      }
    );
    setupControls();
    requestAnimationFrame(loop);
  }
  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
