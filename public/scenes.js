// Фінальні сцени. Кожна розставляє крапки та слова в просторі; з них потім складається фото.
// add(частинка), h — допоміжні функції, n — множник кількості (менший на телефоні)
const SCENE_LABELS = { galaxy: "Галактика", garden: "Букет квітів", balloons: "Повітряні кульки", cake: "Святковий торт", tree: "Родинне дерево", arcade: "Ігровий джойстик" };
// tilt — нахил камери, rx/ry — пів ширини й висоти сцени для автомасштабу, glow — колір світіння
const SCENE_VIEW = {
  arcade: { tilt: -.08, rx: 380, ry: 330, glow: "170,130,255" },
  galaxy: { tilt: -.72, glow: "255,170,100" },
  garden: { tilt: -.08, rx: 350, ry: 360, glow: "255,150,180" },
  balloons: { tilt: -.06, rx: 350, ry: 370, glow: "150,200,255" },
  cake: { tilt: -.3, rx: 340, ry: 330, glow: "255,200,120" },
  tree: { tilt: -.08, rx: 360, ry: 370, glow: "200,230,130" },
};

// слова по колу навколо сцени
function orbit(add, h, words, count, r, y, spin, colors) {
  for (let i = 0; i < count; i++)
    add({ r, a: i / count * 6.283, spin, tilt: .12, y, img: h.sprite(words[i % words.length], colors[i % colors.length]), size: 13 });
}
function ball(add, h, cx, cy, cz, rx, ry, count, colors, extra) {
  for (let i = 0; i < count; i++) {
    const u = 1 - 2 * (i + .5) / count, q = Math.sqrt(1 - u * u), a = i * 2.39996;
    add({ x: cx + Math.cos(a) * q * rx, y: cy + u * ry, z: cz + Math.sin(a) * q * rx, color: h.pick(colors), size: h.rand(2, 4), ...extra });
  }
}
function line(add, h, from, to, count, color, spread, extra) {
  for (let i = 0; i < count; i++) {
    const k = i / count;
    add({ x: from[0] + (to[0] - from[0]) * k + h.gauss() * spread, y: from[1] + (to[1] - from[1]) * k + h.gauss() * spread,
      z: from[2] + (to[2] - from[2]) * k + h.gauss() * spread, color, size: h.rand(1.5, 3.2), ...extra });
  }
}

const SCENES = {
  arcade(add, h, words, n) {
    ball(add, h, 0, -20, 0, 190, 95, 1400 * n, ["#6c5ce7", "#8578f0"]);
    [-1, 1].forEach(s => ball(add, h, s * 175, 55, 0, 92, 130, 900 * n, ["#6c5ce7", "#8578f0"]));
    for (let i = 0; i < 420 * n; i++) { // хрестовина
      const flat = i % 2, a = h.rand(-52, 52), b = h.rand(-16, 16);
      add({ x: -130 + (flat ? a : b), y: -10 + (flat ? b : a), z: 108, color: "#f6ecd8", size: h.rand(3, 4.5) });
    }
    [[130, -48, "#ffd166"], [168, -10, "#ff5a66"], [130, 28, "#4cc9f0"], [92, -10, "#80ed99"]].forEach(([x, y, color]) =>
      ball(add, h, x, y, 105, 17, 17, 100 * n, [color]));
    for (let i = 0; i < 700 * n; i++) add({ x: h.rand(-380, 380), y: h.rand(-330, 320), z: h.rand(-260, 260),
      color: h.pick(["#4cc9f0", "#ff5a9d", "#ffd166", "#80ed99"]), size: h.rand(2.5, 5.5), bob: h.rand(0, 6) });
    orbit(add, h, words, 16, 355, -30, .24, ["#4cc9f0", "#ff8fc0", "#ffd166", "#80ed99"]);
  },
  garden(add, h, words, n) {
    const heads = [[0, -175, 40, 82], [-125, -120, 0, 68], [128, -125, -10, 70], [-60, -55, 85, 62], [70, -50, 80, 64],
      [-185, -15, -20, 52], [188, -20, -20, 54], [-20, -110, -90, 66], [5, -5, 120, 50]];
    const tones = [["#ff6f91", "#ff9ab0"], ["#ffd1dc", "#fff0f3"], ["#e4394f", "#ff6b6b"], ["#ffb45c", "#ffd98a"], ["#d68bff", "#efc4ff"]];
    heads.forEach(([x, y, z, r], f) => {
      const tone = tones[f % tones.length], petals = 5 + f % 3;
      for (let i = 0; i < 330 * n; i++) {
        const a = h.rand(0, 6.283), d = Math.sqrt(Math.random()) * r * (.55 + .45 * Math.abs(Math.cos(a * petals / 2 + f)));
        add({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .92, z: z - (d / r) ** 2 * 34 + 20, color: tone[d > r * .55 ? 0 : 1], size: h.rand(2, 4.4) });
      }
      for (let i = 0; i < 45 * n; i++) add({ x: x + h.gauss() * 16, y: y + h.gauss() * 16, z: z + 26, color: "#ffe27a", size: h.rand(2, 4) });
      line(add, h, [x, y + r * .4, z], [x * .08, 215, 0], 75 * n, "#5fa86a", 3);
    });
    for (let i = 0; i < 260 * n; i++) { // листя
      const s = i % 2 ? 1 : -1, t = Math.random() * 6.283, d = Math.sqrt(Math.random());
      add({ x: s * 120 + Math.cos(t) * d * 60, y: 55 + Math.sin(t) * d * 24 - s * Math.cos(t) * d * 30, z: h.gauss() * 30, color: h.pick(["#3f8a52", "#6fbf73"]), size: h.rand(2, 4) });
    }
    for (let i = 0; i < 900 * n; i++) { // паперова обгортка
      const k = Math.random(), a = h.rand(0, 6.283), r = 105 - 75 * k;
      add({ x: Math.cos(a) * r, y: 150 + k * 185, z: Math.sin(a) * r * .5, color: h.pick(["#e8cfa0", "#d9b47c"]), size: h.rand(2, 4) });
    }
    for (let i = 0; i < 160 * n; i++) add({ x: h.gauss() * 80, y: 218 + h.gauss() * 16, z: 45, color: "#c4475a", size: 4 });
    for (let i = 0; i < 90 * n; i++) add({ x: h.rand(-340, 340), y: h.rand(-340, 320), z: h.rand(-200, 200), color: "#ffc2d9", size: h.rand(2, 5), bob: h.rand(0, 6) });
    orbit(add, h, words, 16, 320, -40, .16, ["#fff4d6", "#ffc2d9", "#ffd98a"]);
  },

  balloons(add, h, words, n) {
    const list = [[0, -200, 0, "#ff5a66"], [-135, -130, 40, "#ffd166"], [140, -140, 30, "#4cc9f0"], [-62, -75, 100, "#80ed99"],
      [78, -60, -90, "#b388ff"], [-190, -5, -60, "#ff9f6b"], [195, -15, 10, "#ff8fc0"]];
    list.forEach(([x, y, z, color], i) => {
      const bob = i * .9;
      ball(add, h, x, y, z, 62, 77, 440 * n, [color, color, color, "#ffffff"], { bob });
      line(add, h, [x, y + 80, z], [0, 285, 0], 70 * n, "#f6ecd8", 1, { bob: bob });
      add({ x, y, z: z + 66, img: h.sprite(words[i % words.length], "#ffffff"), size: 11, bob });
    });
    for (let i = 0; i < 300 * n; i++) add({ x: h.gauss() * 55, y: 305 + h.gauss() * 26, z: h.gauss() * 30, color: h.pick(["#ffd166", "#f6ecd8"]), size: 4 });
    for (let i = 0; i < 700 * n; i++) add({ x: h.rand(-360, 360), y: h.rand(-360, 340), z: h.rand(-260, 260),
      color: h.pick(["#ff5a66", "#ffd166", "#4cc9f0", "#80ed99", "#b388ff"]), size: h.rand(2.5, 6), bob: h.rand(0, 6) });
    orbit(add, h, words, 14, 325, 90, .2, ["#ffd166", "#4cc9f0", "#80ed99", "#ff8fc0"]);
  },

  cake(add, h, words, n) {
    [[215, 200, 110, "#8a4b32"], [160, 100, 100, "#ff9ab0"], [105, 10, 85, "#fff0d8"]].forEach(([r, y, tall, color], tier) => {
      for (let i = 0; i < [1100, 850, 600][tier] * n; i++) {
        const a = h.rand(0, 6.283), k = Math.random(), drip = k < .14 + .14 * Math.max(0, Math.sin(a * 11));
        add({ x: Math.cos(a) * r, y: y - tall / 2 + k * tall, z: Math.sin(a) * r, color: drip ? "#fff7ea" : color, size: h.rand(2.4, 4.4) });
      }
      for (let i = 0; i < [420, 300, 260][tier] * n; i++) {
        const a = h.rand(0, 6.283), d = Math.sqrt(Math.random()) * r;
        add({ x: Math.cos(a) * d, y: y - tall / 2, z: Math.sin(a) * d, color: h.pick(["#fff7ea", "#ffe3ec", "#ffd98a"]), size: h.rand(2.4, 4) });
      }
    });
    for (let c = 0; c < 5; c++) {
      const a = c / 5 * 6.283, x = Math.cos(a) * 62, z = Math.sin(a) * 62;
      line(add, h, [x, -34, z], [x, -108, z], 45 * n, ["#4cc9f0", "#ff5a66", "#80ed99"][c % 3], 2);
      for (let i = 0; i < 60 * n; i++) add({ x: x + h.gauss() * 9, y: -128 + h.gauss() * 20, z: z + h.gauss() * 9, color: "#ffd166", size: h.rand(2.5, 6), flame: true });
    }
    for (let i = 0; i < 500 * n; i++) { // тарілка
      const a = h.rand(0, 6.283), d = h.rand(230, 265);
      add({ x: Math.cos(a) * d, y: 258, z: Math.sin(a) * d, color: "#cfe3ee", size: h.rand(2, 3.5) });
    }
    for (let i = 0; i < 260 * n; i++) add({ x: h.rand(-340, 340), y: h.rand(-330, 120), z: h.rand(-220, 220),
      color: h.pick(["#ff5a66", "#ffd166", "#4cc9f0", "#80ed99"]), size: h.rand(2, 5), bob: h.rand(0, 6) });
    orbit(add, h, words, 16, 305, -190, .22, ["#fff4d6", "#ffd166", "#ff9ab0"]);
  },

  tree(add, h, words, n) {
    for (let i = 0; i < 700 * n; i++) { // стовбур
      const k = Math.random(), a = h.rand(0, 6.283), r = 22 + 40 * (1 - k) ** 4 + 8 * (1 - k);
      add({ x: Math.cos(a) * r, y: 310 - k * 300, z: Math.sin(a) * r, color: h.pick(["#8a5a3a", "#a9764c"]), size: h.rand(2.5, 4.4) });
    }
    [[-150, -110, 20], [155, -125, -10], [-70, -195, -50], [75, -200, 50], [0, -235, 0]].forEach(([x, y, z]) =>
      line(add, h, [0, 45, 0], [x, y, z], 130 * n, "#96653f", 5));
    [[0, -205, 0, 130], [-150, -130, 20, 105], [155, -140, -10, 105], [-70, -90, 90, 80], [85, -85, -90, 85], [20, -135, 95, 90]].forEach(([x, y, z, r]) => {
      for (let i = 0; i < 540 * n; i++) {
        const u = h.rand(-1, 1), a = h.rand(0, 6.283), d = r * (.55 + .45 * Math.random()), q = Math.sqrt(1 - u * u);
        add({ x: x + Math.cos(a) * q * d, y: y + u * d * .8, z: z + Math.sin(a) * q * d, color: h.pick(["#5fa86a", "#8fcf6e", "#c9d96a", "#3f8a52", "#f2c14e"]), size: h.rand(2.4, 4.6) });
      }
    });
    for (let i = 0; i < 26; i++) add({ x: h.rand(-220, 220), y: h.rand(-270, -40), z: h.rand(40, 140), img: h.sprite(words[i % words.length], "#fff4d6"), size: 11 });
    for (let i = 0; i < 420 * n; i++) add({ x: h.gauss() * 260, y: 312 + h.gauss() * 6, z: h.gauss() * 140, color: h.pick(["#3f8a52", "#5fa86a"]), size: h.rand(2, 4) });
    for (let i = 0; i < 60 * n; i++) add({ x: h.rand(-340, 340), y: h.rand(-200, 290), z: h.rand(-160, 160), color: "#f2c14e", size: h.rand(3, 6), bob: h.rand(0, 6) });
  },
};
