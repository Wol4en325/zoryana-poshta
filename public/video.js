// Запис листа у відео прямо в браузері: лист малюється на canvas, звук змішується, нічого нікуди не надсилається.
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Amatic+SC:wght@700&family=Bad+Script&family=Caveat:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Lora:ital,wght@0,500;0,600;1,500&family=Marck+Script&family=Neucha&family=Pacifico&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap";
const VIDEO_TYPES = ["video/mp4;codecs=avc1.4d002a,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
const canRecord = () => !!window.MediaRecorder && !!HTMLCanvasElement.prototype.captureStream && VIDEO_TYPES.some(t => MediaRecorder.isTypeSupported(t));

async function loadFonts(families) {
  if (!document.querySelector("link[data-video-fonts]")) {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: FONTS_URL });
    link.dataset.videoFonts = "1";
    await new Promise(done => { link.onload = link.onerror = done; document.head.append(link); });
  }
  const loads = families.map(f => document.fonts.load(`40px "${f}"`, "Привіт Hello"));
  await Promise.race([Promise.allSettled(loads), new Promise(r => setTimeout(r, 4000))]);
}
const picture = src => new Promise(done => { if (!src) return done(null); const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });

// малює весь ролик: повертає { length, draw(time), voiceAt }
async function buildStory(C, W, H, voiceLength) {
  const theme = THEMES[C.theme], night = C.bg || theme.night, gold = C.accent || theme.gold, cream = "#f6ecd8", ink = "#2b2118";
  const paper = PAPERS[C.paper], wax = SEALS[C.seal][1];
  const hand = `"${C.hand}", cursive`, serif = `"${C.serif}", serif`;
  await loadFonts([C.hand, C.serif]);
  const [photo, bgPhoto, ...gallery] = await Promise.all([picture(C.blocks.photo ? C.photo : ""), picture(C.bgPhoto), ...C.gallery.map(g => picture(g.src))]);
  const events = await Promise.all(C.timeline.map(t => picture(t.photo)));
  const locale = L.locale;
  const clamp01 = v => Math.max(0, Math.min(1, v)), ease = v => 1 - (1 - clamp01(v)) ** 3;

  const back = Object.assign(document.createElement("canvas"), { width: W, height: H }), bg = back.getContext("2d");
  bg.fillStyle = night; bg.fillRect(0, 0, W, H);
  const cover = img => { const k = Math.max(W / img.width, H / img.height); bg.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); };
  if (bgPhoto) cover(bgPhoto);
  else if (C.backdrop !== "none") paintScenery(bg, C.backdrop, W, H);
  else theme.glow.forEach((color, i) => {
    const x = [.2, .85, .7, .15][i] * W, y = [.15, .3, .85, .75][i] * H, g = bg.createRadialGradient(x, y, 0, x, y, W * .75);
    g.addColorStop(0, color + "aa"); g.addColorStop(1, color + "00"); bg.fillStyle = g; bg.fillRect(0, 0, W, H);
  });
  if (bgPhoto || C.backdrop !== "none") { bg.fillStyle = `rgba(0,0,0,${C.dim / 100})`; bg.fillRect(0, 0, W, H); }

  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const flakes = Array.from({ length: 70 }, () => ({ x: rnd() * W, y: rnd() * H, r: rnd() * 2 + .6, p: rnd() * 6 }));
  const sign = { petals: "❀", snow: "❄", hearts: "❤", confetti: "▮", bubbles: "◯", fireflies: "•", games: "🎮" }[C.effect];
  function sky(g, time) {
    g.drawImage(back, 0, 0);
    if (C.effect === "none") return;
    for (const s of flakes) {
      g.globalAlpha = .25 + .65 * Math.abs(Math.sin(time * .9 + s.p));
      if (sign) {
        g.font = `${14 + s.r * 9}px serif`; g.textAlign = "center";
        g.fillStyle = { snow: "#eaf6ff", confetti: `hsl(${Math.round(s.p) * 60},90%,65%)`, bubbles: "#bfe9ff", fireflies: "#eaff7a" }[C.effect] || "#ff9db0";
        const travel = (s.y + time * 14 * s.r) % (H + 40) - 20;
        g.fillText(sign, s.x + Math.sin(time * .7 + s.p) * 22, C.effect === "bubbles" ? H - travel : travel);
      } else { g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  }

  const measure = document.createElement("canvas").getContext("2d");
  function wrap(text, font, width) {
    measure.font = font;
    const out = [];
    for (const part of String(text).split("\n")) {
      let line = "";
      for (let word of part.split(/\s+/)) {
        while (measure.measureText(word).width > width && word.length > 1) {   // дуже довге слово ріжемо
          let n = word.length - 1;
          while (n > 1 && measure.measureText(word.slice(0, n)).width > width) n--;
          if (line) { out.push(line); line = ""; }
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        const next = line ? line + " " + word : word;
        if (line && measure.measureText(next).width > width) { out.push(line); line = word; } else line = next;
      }
      out.push(line);
    }
    return out;
  }
  function write(g, text, x, y, { font = `40px ${serif}`, color = cream, width = W - 100, gap, shadow = true } = {}) {
    const size = +font.match(/(\d+(\.\d+)?)px/)[1], step = gap || size * 1.25, lines = wrap(text, font, width);
    g.save(); g.font = font; g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
    if (shadow) { g.shadowColor = "#000c"; g.shadowBlur = 12; }
    lines.forEach((l, i) => g.fillText(l, x, y + i * step));
    g.restore();
    return lines.length * step;
  }
  const box = (g, x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
  const drop = (g, draw) => { g.save(); g.shadowColor = "#000a"; g.shadowBlur = 40; g.shadowOffsetY = 18; draw(); g.restore(); };
  const paperFill = (g, y, h) => { const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, paper[1]); f.addColorStop(1, paper[2]); return f; };
  const fitImage = (g, img, x, y, w, h) => {   // заповнює рамку без спотворення
    const k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k;
    g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  };

  const scenes = [], add = (dur, draw, name) => scenes.push({ dur, draw, name });
  const EW = 600, EH = 390, ex = (W - EW) / 2, ey = 520;

  add(3.2, (g, t) => {
    write(g, L.brand.toUpperCase(), W / 2, 200, { font: `600 24px ${serif}`, color: gold });
    write(g, C.title, W / 2, 275, { font: `italic 500 62px ${serif}`, width: W - 90 });
    const k = ease(t / 1.3);
    g.save(); g.translate(W / 2 + (1 - k) * 420, ey + EH / 2 - (1 - k) * 600); g.rotate((1 - k) * .7 - .025); g.translate(-EW / 2, -EH / 2);
    drop(g, () => box(g, 0, 0, EW, EH, 10, paperFill(g, 0, EH)));
    box(g, 16, 16, EW - 32, EH - 32, 4, null, "#8e1f2f55");
    g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = ink; g.font = `500 30px ${hand}`;
    g.fillText(L.from + C.from, 42, 62, EW - 200);
    box(g, EW - 134, 38, 94, 116, 4, night, "#fff");
    g.textAlign = "center"; g.font = "54px serif"; g.fillText(C.stamp, EW - 87, 98);
    g.fillStyle = "#2b211888"; g.font = `600 22px ${serif}`; g.fillText(C.postmark, EW - 200, 140, 120);
    g.strokeStyle = "#2b211855"; g.lineWidth = 2; g.beginPath(); g.arc(EW - 200, 140, 66, 0, 7); g.stroke();
    g.textAlign = "left"; g.fillStyle = ink; g.font = `italic 26px ${serif}`; g.fillText(L.to, 210, 230);
    g.font = `700 52px ${hand}`; g.fillText(C.name, 210, 286, EW - 240);
    g.restore();
    write(g, C.sub, W / 2, 1000, { font: `italic 500 32px ${serif}` });
  }, "envelope");

  add(3.4, (g, t) => {
    const turn = ease(t / .7), open = ease((t - 1.3) / .7), out = ease((t - 2.1) / .9);
    g.save(); g.translate(W / 2, ey + EH / 2 + out * 90); g.scale(Math.max(.02, turn), 1); g.translate(-EW / 2, -EH / 2);
    drop(g, () => box(g, 0, 0, EW, EH, 10, paper[2]));
    const flap = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(EW / 2, (1 - 2 * open) * EH * .58); g.lineTo(EW, 0); g.closePath(); g.fillStyle = paper[1]; g.fill(); g.strokeStyle = "#8a6a3a66"; g.stroke(); };
    if (open > .5) flap();
    const sy = 30 - out * 300;
    box(g, 40, sy, EW - 80, EH - 70, 6, "#fbf3e1", "#8e1f2f33");
    write(g, C.sheet, EW / 2, sy + 75, { font: `700 40px ${hand}`, color: wax, shadow: false, width: EW - 140 });
    g.beginPath(); g.moveTo(0, 0); g.lineTo(EW / 2, EH * .55); g.lineTo(EW, 0); g.lineTo(EW, EH); g.lineTo(0, EH); g.closePath();
    g.fillStyle = paperFill(g, 0, EH); g.fill(); g.strokeStyle = "#8a6a3a66"; g.stroke();
    g.beginPath(); g.moveTo(0, EH); g.lineTo(EW * .44, EH * .5); g.moveTo(EW, EH); g.lineTo(EW * .56, EH * .5); g.stroke();
    if (open <= .5) flap();
    const crack = ease((t - 1) / .5);
    g.globalAlpha = 1 - crack;
    for (const side of [-1, 1]) {
      g.save(); g.translate(EW / 2 + side * crack * 90, EH * .57 + crack * 130); g.rotate(side * crack);
      g.beginPath(); g.arc(0, 0, 52, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? Math.PI * 1.5 : Math.PI / 2); g.fillStyle = wax; g.fill();
      g.restore();
    }
    g.fillStyle = "#f6d9c9"; g.font = "46px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(C.mark, EW / 2, EH * .57);
    g.restore();
  }, "open");

  // сам лист, за потреби на кількох аркушах
  const bodySize = Math.round(36 * ({ s: .88, m: 1, l: 1.15, xl: 1.3 }[C.size] || 1)), bodyFont = `500 ${bodySize}px ${hand}`, lineStep = bodySize * 1.35;
  const rows = [{ text: new Date().toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }), align: "right" }];
  [...C.letter, C.sign, C.ps].filter(Boolean).forEach(p => {
    rows.push({ text: "" });
    wrap(p, bodyFont, 540).forEach(text => rows.push({ text, align: p === C.sign ? "right" : "left" }));
  });
  const perPage = Math.floor(940 / lineStep);
  for (let at = 0; at < rows.length;) {
    while (at < rows.length && !rows[at].text) at++;
    const page = rows.slice(at, at += perPage);
    if (!page.length) break;
    const chars = page.reduce((s, r) => s + r.text.length, 0), dur = Math.min(13, Math.max(4, chars * .055 + 2.2));
    add(dur, (g, t) => {
      drop(g, () => box(g, 40, 130, W - 80, 1020, 8, paperFill(g, 130, 1020)));
      box(g, 54, 144, W - 108, 992, 4, null, "#8e1f2f44");
      if (C.lined) { g.strokeStyle = "#4a6a8a33"; g.beginPath(); for (let y = 190 + lineStep / 2; y < 1120; y += lineStep) { g.moveTo(70, y); g.lineTo(W - 70, y); } g.stroke(); }
      const speed = (chars || 1) / Math.max(1, dur - 2.2);
      let left = Math.floor(t * speed);
      g.font = bodyFont; g.textBaseline = "middle"; g.fillStyle = ink;
      page.forEach((r, i) => {
        const shown = r.text.slice(0, Math.max(0, left)); left -= r.text.length;
        const full = g.measureText(r.text).width;
        g.textAlign = "left"; g.fillText(shown, r.align === "right" ? W - 90 - full : 90, 195 + i * lineStep);
      });
    }, "letter");
  }

  let voiceScene = null;
  if (voiceLength) {
    add(voiceLength + 1, (g, t) => {
      write(g, L.from + C.from, W / 2, 420, { font: `italic 600 42px ${serif}` });
      g.font = "110px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🎙", W / 2, 580);
      g.fillStyle = gold;
      for (let i = 0; i < 31; i++) { const h = 14 + Math.abs(Math.sin(t * 6 + i * .9) * Math.sin(t * 2.3 + i * .37)) * 150; box(g, 75 + i * 19, 800 - h / 2, 10, h, 5, gold); }
    }, "voice");
    voiceScene = scenes.at(-1);
  }

  if (C.cards.length) add(2.6 + C.cards.length * .8, (g, t) => {
    const rowsCount = Math.ceil(C.cards.length / 2), h = Math.min(230, 960 / rowsCount - 20), top = (H - rowsCount * (h + 20)) / 2;
    C.cards.forEach((text, i) => {
      const k = ease((t - .3 - i * .8) / .5);
      if (!k) return;
      const x = 50 + (i % 2) * 320, y = top + Math.floor(i / 2) * (h + 20);
      g.save(); g.translate(x + 150, y + h / 2); g.scale(k, 1); g.translate(-150, -h / 2);
      drop(g, () => box(g, 0, 0, 300, h, 12, "#f6ecd8", gold));
      const lines = wrap(text, `500 32px ${hand}`, 260);
      write(g, text, 150, h / 2 - (lines.length - 1) * 19, { font: `500 32px ${hand}`, color: ink, width: 260, gap: 38, shadow: false });
      g.restore();
    });
  }, "cards");

  C.gallery.forEach((item, i) => gallery[i] && add(2.8, (g, t) => {
    const k = ease(t / .6), side = 540;
    g.save(); g.translate(W / 2, H / 2 + (1 - k) * 200); g.rotate((i % 2 ? .05 : -.05) * k); g.globalAlpha = k;
    drop(g, () => box(g, -side / 2 - 24, -side / 2 - 60, side + 48, side + 150, 6, "#f6ecd8"));
    fitImage(g, gallery[i], -side / 2, -side / 2 - 36, side, side);
    write(g, item.cap, 0, side / 2 + 42, { font: `700 44px ${hand}`, color: ink, shadow: false, width: side });
    g.restore();
  }, "photo"));

  if (C.timeline.length) {
    const heights = C.timeline.map((e, i) => 46 + wrap(e.text, `500 32px ${serif}`, 500).length * 40 + (events[i] ? 180 : 0) + 30);
    const total = heights.reduce((a, b) => a + b, 0), k = Math.min(1, 960 / total);
    add(2.4 + C.timeline.length * 1.6, (g, t) => {
      write(g, L.story, W / 2, 130, { font: `italic 600 54px ${serif}` });
      g.save(); g.translate(W / 2 * (1 - k), 210); g.scale(k, k);
      let y = 0;
      C.timeline.forEach((e, i) => {
        g.globalAlpha = ease((t - .3 - i * 1.4) / .7);
        g.fillStyle = gold; g.beginPath(); g.arc(90, y + 18, 11, 0, 7); g.fill(); g.fillRect(89, y + 34, 2, heights[i] - 40);
        g.textAlign = "left"; g.textBaseline = "middle"; g.font = `600 34px ${serif}`; g.fillText(e.date, 130, y + 18);
        g.fillStyle = cream; g.font = `500 32px ${serif}`;
        const lines = wrap(e.text, g.font, 500);
        lines.forEach((l, j) => g.fillText(l, 130, y + 62 + j * 40));
        if (events[i]) fitImage(g, events[i], 130, y + 50 + lines.length * 40, 270, 170);
        y += heights[i];
      });
      g.restore(); g.globalAlpha = 1;
    }, "timeline");
  }

  C.openWhen.forEach(w => add(Math.min(8, 2.6 + w.text.length * .045), (g, t) => {
    write(g, L.when, W / 2, 250, { font: `italic 600 46px ${serif}`, color: gold });
    write(g, w.label, W / 2, 330, { font: `600 34px ${serif}` });
    const k = ease((t - .3) / .6);
    g.font = "150px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = gold; g.fillText("✉", W / 2, 500 - k * 30);
    g.globalAlpha = ease((t - .8) / .6);
    write(g, w.text, W / 2, 680, { font: `500 ${w.text.length > 220 ? 32 : 46}px ${hand}`, width: W - 140 });
    g.globalAlpha = 1;
  }, "when"));

  if (C.invite.game) add(3.6, g => {
    g.setLineDash([14, 10]); box(g, 70, 420, W - 140, 440, 24, night + "cc", gold); g.setLineDash([]);
    write(g, L.invite, W / 2, 490, { font: `600 28px ${serif}`, color: gold });
    write(g, C.invite.game, W / 2, 590, { font: `italic 600 56px ${serif}`, width: W - 200 });
    write(g, C.invite.when && "🕒 " + C.invite.when, W / 2, 720, { font: `500 36px ${serif}` });
    write(g, C.invite.where && "📍 " + C.invite.where, W / 2, 785, { font: `500 36px ${serif}` });
  }, "invite");

  if (C.scratch.text) {
    const layer = Object.assign(document.createElement("canvas"), { width: 580, height: 260 }), s = layer.getContext("2d");
    add(4.6, (g, t) => {
      write(g, C.scratch.label || L.scratch, W / 2, 400, { font: `italic 600 46px ${serif}` });
      box(g, 70, 510, 580, 260, 22, "#f6ecd8");
      write(g, C.scratch.text, W / 2, 620, { font: `600 46px ${serif}`, color: ink, width: 520, shadow: false });
      const done = clamp01((t - .8) / 2.2);
      s.globalCompositeOperation = "source-over"; s.clearRect(0, 0, 580, 260);
      const metal = s.createLinearGradient(0, 0, 580, 260);
      [[0, "#b99146"], [.35, "#f1dca6"], [.6, "#c9a15a"], [1, "#8f6d32"]].forEach(c => metal.addColorStop(...c));
      box(s, 0, 0, 580, 260, 22, metal);
      write(s, "✦ " + L.scratch + " ✦", 290, 130, { font: `600 36px ${serif}`, color: "#3b2a0c", shadow: false, width: 540 });
      if (done) {
        s.globalCompositeOperation = "destination-out"; s.lineWidth = 90; s.lineCap = "round"; s.lineJoin = "round"; s.beginPath();
        for (let i = 0; i <= Math.round(done * 120); i++) { const k = i / 120, row = Math.floor(Math.min(.999, k) * 4), p = Math.min(.999, k) * 4 % 1; const x = 30 + (row % 2 ? 1 - p : p) * 520, y = 30 + row * 66; i ? s.lineTo(x, y) : s.moveTo(x, y); }
        s.stroke();
      }
      g.globalAlpha = 1 - ease((t - 3) / .4); g.drawImage(layer, 70, 510); g.globalAlpha = 1;
    }, "scratch");
  }

  if (C.question.text) add(4.2, (g, t) => {
    write(g, C.question.text, W / 2, 500, { font: `italic 500 50px ${serif}`, width: W - 120 });
    [[C.question.yes, 200], [C.question.no, 520]].forEach(([label, x], i) => {
      const run = i && t > 1.6 ? Math.sin(t * 5) * 60 : 0;
      box(g, x - 130 + run, 760 + run, 260, 90, 45, night, gold);
      write(g, label, x + run, 806 + run, { font: `600 32px ${serif}`, color: gold, width: 230 });
    });
  }, "question");

  const days = C.blocks.days && C.since ? Math.floor((Date.now() - new Date(C.since)) / 864e5) : 0;
  if (days > 0) add(3.2, g => write(g, L.days(days), W / 2, 580, { font: `italic 500 52px ${serif}`, width: W - 140 }), "days");

  if (C.blocks.galaxy) {
    const cloud = Array.from({ length: 90 }, (_, i) => ({ word: C.words[i % C.words.length], a: rnd() * 6.3, r: 60 + rnd() ** .8 * 330, y: (rnd() - .5) * 760, size: 16 + rnd() * 16 }));
    add(7, (g, t) => {
      const zoom = .6 + ease(t / 3) * .4;
      g.textAlign = "center"; g.textBaseline = "middle";
      cloud.map(p => ({ p, z: Math.sin(p.a + t * .45) })).sort((a, b) => a.z - b.z).forEach(({ p, z }) => {
        const x = W / 2 + Math.cos(p.a + t * .45) * p.r * zoom, y = H / 2 + 40 + (z * p.r * .45 + p.y * .5) * zoom;
        g.globalAlpha = .4 + (z + 1) * .3; g.fillStyle = p.size > 26 ? cream : gold;
        g.font = `600 ${Math.round(p.size * (1 + z * .25))}px ${serif}`; g.fillText(p.word, x, y);
      });
      g.globalAlpha = 1;
      write(g, C.galaxyTitle, W / 2, 140, { font: `italic 500 52px ${serif}` });
    }, "galaxy");
  }

  if (photo) {
    // фото збирається з кольорових крапок
    const n = 72, k = Math.min(600 / photo.width, 800 / photo.height), pw = photo.width * k, ph = photo.height * k;
    const cols = n, rowsN = Math.max(1, Math.round(n * ph / pw)), sample = Object.assign(document.createElement("canvas"), { width: cols, height: rowsN });
    const sg = sample.getContext("2d"); sg.drawImage(photo, 0, 0, cols, rowsN);
    const data = sg.getImageData(0, 0, cols, rowsN).data, dot = pw / cols;
    const dots = [];
    for (let y = 0; y < rowsN; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      dots.push({ x: (W - pw) / 2 + (x + .5) * dot, y: 250 + (y + .5) * dot, fx: rnd() * W, fy: rnd() * H, d: rnd() * .8, color: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})` });
    }
    add(6.5, (g, t) => {
      write(g, C.caption, W / 2, 150, { font: `italic 500 46px ${serif}` });
      const solid = ease((t - 2.8) / 1);
      g.globalAlpha = 1 - solid;
      for (const p of dots) { const m = ease((t - p.d) / 2); g.fillStyle = p.color; g.fillRect(p.fx + (p.x - p.fx) * m - dot / 2, p.fy + (p.y - p.fy) * m - dot / 2, dot * 1.05, dot * 1.05); }
      g.globalAlpha = solid; g.drawImage(photo, (W - pw) / 2, 250, pw, ph); g.globalAlpha = 1;
      write(g, C.photoCaption, W / 2, 250 + ph + 60, { font: `700 46px ${hand}`, color: gold });
    }, "final");
  }
  add(3, g => {
    g.font = "120px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = gold; g.fillText("✉", W / 2, 480);
    write(g, L.brand, W / 2, 660, { font: `italic 600 60px ${serif}`, color: gold });
  }, "end");

  const length = scenes.reduce((s, x) => s + x.dur, 0);
  let at = 0; for (const s of scenes) { s.start = at; at += s.dur; }
  return {
    length, scenes, voiceAt: voiceScene ? voiceScene.start + .4 : 0,
    draw(g, time) {
      const s = scenes.findLast(x => time >= x.start) || scenes[0], t = time - s.start;
      sky(g, time);
      g.save(); s.draw(g, t); g.restore();
      const fade = 1 - Math.min(1, t / .35, Math.max(0, s.dur - t) / .35);   // плавна зміна сцен
      if (fade > 0 && s.name !== "envelope") { g.save(); g.globalAlpha = fade; sky(g, time); g.restore(); }
    },
  };
}

// записує відео; canvas показує хід запису. Повертає Blob.
async function recordVideo(C, canvas, { onProgress, signal } = {}) {
  const Audio_ = window.AudioContext || window.webkitAudioContext, audio = new Audio_();   // створюємо одразу після натискання
  let recorder = null, stream = null;
  try {
    await audio.resume();
    const decode = async url => url ? audio.decodeAudioData(await (await fetch(url)).arrayBuffer()).catch(() => null) : null;
    const [voice, song] = await Promise.all([decode(C.voice), decode(C.blocks.music ? C.music : "")]);
    const W = canvas.width = 720, H = canvas.height = 1280, g = canvas.getContext("2d");
    const story = await buildStory(C, W, H, voice?.duration || 0);
    const out = audio.createMediaStreamDestination(), music = audio.createGain(), speech = audio.createGain();
    music.connect(out); speech.connect(out); speech.gain.value = 1;
    story.draw(g, 0);
    stream = canvas.captureStream(30);
    out.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const type = VIDEO_TYPES.find(t => MediaRecorder.isTypeSupported(t));
    recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5_000_000, audioBitsPerSecond: 128_000 });
    // перший запуск кодера повільний і лишає паузу, тому спершу холостий запис
    const warm = new MediaRecorder(stream, { mimeType: type });
    warm.start(200);
    for (let i = 0; i < 45; i++) { story.draw(g, 0); await new Promise(r => setTimeout(r, 1000 / 30)); }
    await new Promise(r => { warm.onstop = r; warm.stop(); });
    if (signal?.aborted) throw new Error("abort");
    const parts = [];
    recorder.ondataavailable = e => e.data.size && parts.push(e.data);
    const t0 = audio.currentTime + .1, end = t0 + story.length;
    const level = song ? .8 : 1.6, low = level * .2;
    music.gain.setValueAtTime(level, t0);
    if (voice) {
      const from = t0 + story.voiceAt;
      music.gain.setValueAtTime(level, from - .5); music.gain.linearRampToValueAtTime(low, from);
      music.gain.setValueAtTime(low, from + voice.duration); music.gain.linearRampToValueAtTime(level, from + voice.duration + .8);
      const s = audio.createBufferSource(); s.buffer = voice; s.connect(speech); s.start(from);
    }
    music.gain.setValueAtTime(level, Math.max(t0, end - 1.6)); music.gain.linearRampToValueAtTime(.0001, end);
    if (song) { const s = audio.createBufferSource(); s.buffer = song; s.loop = true; s.connect(music); s.start(t0); s.stop(end); }
    else if (C.blocks.music) scheduleTune(audio, music, C.tune, t0, story.length);
    recorder.start(1000);
    await new Promise((done, fail) => {
      const timer = setInterval(() => {
        if (signal?.aborted) return finish(new Error("abort"));
        if (document.hidden) return finish(new Error("hidden"));
        const time = audio.currentTime - t0;
        if (time >= story.length) return finish();
        story.draw(g, Math.max(0, time));
        onProgress?.(Math.max(0, time) / story.length, story.length);
      }, 1000 / 30);
      const finish = error => { clearInterval(timer); error ? fail(error) : done(); };
    });
    await new Promise(r => { recorder.onstop = r; recorder.stop(); });
    return new Blob(parts, { type: type.split(";")[0] });
  } finally {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    stream?.getTracks().forEach(t => t.stop());
    audio.close();
  }
}
