// Міні-ігри всередині листа. renderGame(тип, блок, { prize, burst })
const GAME_LABELS = { none: "Без гри", catch: "Злови сердечка", memory: "Знайди пари", xo: "Хрестики-нулики", puzzle: "Склади фото" };

function renderGame(type, box, { prize, burst, image }) {
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });
  const title = el("p", "game-title", L.games[type]), status = el("p", "game-status"), area = el("div", "game-area");
  const again = el("button", "btn", L.play);
  box.replaceChildren(title, status, area, again);
  const win = () => {
    status.textContent = prize || L.win;
    for (let i = 0; i < 4; i++) setTimeout(() => burst(innerWidth * (.2 + Math.random() * .6), innerHeight * (.25 + Math.random() * .4), 18), i * 200);
  };
  let stop = () => {};

  const games = {
    catch() {
      const c = el("canvas", "game-canvas"), g = c.getContext("2d");
      c.width = 320; c.height = 400; area.replaceChildren(c);
      let x = 160, score = 0, drops = [], last = 0, spawn = 0, alive = true;
      const move = e => { const r = c.getBoundingClientRect(); x = Math.max(30, Math.min(290, (e.clientX - r.left) * 320 / r.width)); };
      c.onpointermove = c.onpointerdown = move;
      stop = () => alive = false;
      requestAnimationFrame(function step(now) {
        if (!alive || !c.isConnected) return;
        const dt = Math.min(50, now - (last || now)) / 1000; last = now;
        if ((spawn -= dt) <= 0) { drops.push({ x: 25 + Math.random() * 270, y: -20, v: 110 + Math.random() * 80 + score * 8 }); spawn = .7; }
        g.clearRect(0, 0, 320, 400);
        g.font = "30px serif"; g.textAlign = "center";
        drops = drops.filter(d => {
          d.y += d.v * dt;
          g.fillText("❤️", d.x, d.y);
          if (d.y > 350 && d.y < 385 && Math.abs(d.x - x) < 40) { score++; return false; }
          return d.y < 420;
        });
        g.font = "46px serif"; g.fillText("🧺", x, 385);
        status.textContent = L.caught(score);
        if (score >= 10) return win();
        requestAnimationFrame(step);
      });
      status.textContent = L.catchHint;
    },
    memory() {
      const faces = ["❤️", "⭐", "🌸", "🎮", "🍕", "🐱"].flatMap(f => [f, f]).sort(() => Math.random() - .5);
      const grid = el("div", "game-grid memory");
      let open = [], found = 0;
      faces.forEach(face => {
        const b = el("button", "cell", "?");
        b.onclick = () => {
          if (open.length > 1 || b.textContent !== "?") return;
          b.textContent = face; open.push(b);
          if (open.length < 2) return;
          if (open[0].textContent === open[1].textContent) { open = []; if ((found += 2) === faces.length) win(); }
          else setTimeout(() => { open.forEach(o => o.textContent = "?"); open = []; }, 700);
        };
        grid.append(b);
      });
      area.replaceChildren(grid); status.textContent = L.memoryHint;
    },
    xo() {
      const grid = el("div", "game-grid xo"), lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const cells = Array.from({ length: 9 }, () => el("button", "cell"));
      let over = false;
      const has = s => lines.some(l => l.every(i => cells[i].textContent === s));
      const free = () => cells.filter(c => !c.textContent);
      const finish = text => { over = true; status.textContent = text; };
      cells.forEach(cell => cell.onclick = () => {
        if (over || cell.textContent) return;
        cell.textContent = "✕";
        if (has("✕")) { over = true; return win(); }
        if (!free().length) return finish(L.xoDraw);
        // суперник: іноді блокує, іноді помиляється — щоб можна було виграти
        const spot = s => lines.map(l => l.map(i => cells[i])).map(l => l.filter(c => c.textContent === s).length === 2 && l.find(c => !c.textContent)).find(Boolean);
        const pickFree = free()[Math.floor(Math.random() * free().length)];
        (spot("◯") || (Math.random() < .6 && spot("✕")) || pickFree).textContent = "◯";
        if (has("◯")) finish(L.xoLost);
        else if (!free().length) finish(L.xoDraw);
      });
      grid.append(...cells); area.replaceChildren(grid); status.textContent = L.xoTurn;
    },
    puzzle() {
      let picture = image;
      if (!picture) {   // без фото складаємо намальоване серце
        const c = Object.assign(document.createElement("canvas"), { width: 300, height: 300 }), g = c.getContext("2d");
        const fill = g.createLinearGradient(0, 0, 300, 300); fill.addColorStop(0, "#f2a65a"); fill.addColorStop(1, "#8e1f2f");
        const sky = g.createLinearGradient(300, 0, 0, 300); sky.addColorStop(0, "#f6ecd8"); sky.addColorStop(.5, "#7fd1c9"); sky.addColorStop(1, "#20333a");
        g.fillStyle = sky; g.fillRect(0, 0, 300, 300);
        "★✦❀☾♪✿❦✉∞".split("").forEach((ch, i) => { g.fillStyle = "#ffffffcc"; g.font = "34px serif"; g.fillText(ch, 18 + (i % 3) * 100, 40 + Math.floor(i / 3) * 100); });
        g.fillStyle = fill; g.font = "270px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("♥", 150, 160);
        picture = c.toDataURL();
      }
      const grid = el("div", "game-grid puzzle"), order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      do order.sort(() => Math.random() - .5); while (order.every((v, i) => v === i));
      let first = null, done = false;
      const cells = order.map(() => el("button", "cell piece"));
      const draw = () => cells.forEach((c, i) => {
        c.style.backgroundImage = `url(${picture})`;
        c.style.backgroundPosition = `${order[i] % 3 * 50}% ${Math.floor(order[i] / 3) * 50}%`;
      });
      cells.forEach((c, i) => c.onclick = () => {
        if (done) return;
        if (first === null) { first = i; return c.classList.add("picked"); }
        [order[first], order[i]] = [order[i], order[first]];
        cells[first].classList.remove("picked"); first = null; draw();
        if (order.every((v, k) => v === k)) { done = true; win(); }
      });
      // картинку обрізаємо до квадрата, щоб шматочки не спотворювались
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.width, img.height), c = Object.assign(document.createElement("canvas"), { width: 600, height: 600 });
        c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 600, 600);
        picture = c.toDataURL("image/jpeg", .85); draw();
      };
      img.src = picture;
      grid.append(...cells); area.replaceChildren(grid); status.textContent = L.puzzleHint;
    },
  };
  again.onclick = () => { stop(); again.textContent = L.again; games[type](); };
}

// Намальовані фонові картинки
const BACKDROPS = { none: "Без картинки", mountains: "Гори", sea: "Море на заході", city: "Нічне місто", aurora: "Північне сяйво", forest: "Ліс", clouds: "Хмари" };

function paintScenery(g, type, W, H) {
  let seed = 7;
  const r = (a = 0, b = 1) => a + (seed = seed * 16807 % 2147483647) / 2147483647 * (b - a);
  const sky = (...stops) => {
    const s = g.createLinearGradient(0, 0, 0, H);
    stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = s; g.fillRect(0, 0, W, H);
  };
  const disc = (x, y, rad, color, blur) => {
    g.save(); g.shadowColor = color; g.shadowBlur = blur; g.fillStyle = color;
    g.beginPath(); g.arc(x, y, rad, 0, 6.3); g.fill(); g.restore();
  };
  const ridge = (base, amp, step, color) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + step; x += step) g.lineTo(x, base - r(0, amp));
    g.lineTo(W, H); g.fill();
  };
  const stars = n => { g.fillStyle = "#fff"; for (let i = 0; i < n; i++) g.fillRect(r(0, W), r(0, H * .6), 1.5, 1.5); };
  const size = Math.min(W, H);
  if (type === "mountains") {
    sky("#0b1d3a", "#3b4f7a", "#d98e73"); stars(120); disc(W * .78, H * .2, size * .06, "#fff2cc", 40);
    ridge(H * .72, H * .26, W / 7, "#3a476b"); ridge(H * .82, H * .2, W / 10, "#232d4a"); ridge(H * .94, H * .12, W / 16, "#111828");
  } else if (type === "sea") {
    sky("#2b1b4e", "#b0475a", "#ffb067"); disc(W * .5, H * .58, size * .14, "#ffe1a0", 60);
    const s = g.createLinearGradient(0, H * .6, 0, H); s.addColorStop(0, "#8a3d55"); s.addColorStop(1, "#101a33");
    g.fillStyle = s; g.fillRect(0, H * .6, W, H * .4);
    for (let i = 0; i < 260; i++) {
      const y = r(H * .61, H), near = (y - H * .6) / (H * .4);
      g.fillStyle = `rgba(255,214,150,${r(.1, .5)})`;
      g.fillRect(W * .5 + r(-1, 1) * (W * .08 + near * W * .4), y, r(6, 30), 2);
    }
  } else if (type === "city") {
    sky("#050a1c", "#17234a", "#3c2f5c"); stars(150); disc(W * .2, H * .16, size * .05, "#eef2ff", 30);
    [["#141c3a", .55], ["#0a0f22", .72]].forEach(([color, top]) => {
      for (let x = 0; x < W;) {
        const w = r(30, 80), y = H * top + r(-H * .12, H * .12);
        g.fillStyle = color; g.fillRect(x, y, w, H - y);
        for (let wy = y + 8; wy < H - 8; wy += 14) for (let wx = x + 6; wx < x + w - 8; wx += 12)
          if (r() < .22) { g.fillStyle = "#ffd98a"; g.fillRect(wx, wy, 4, 6); }
        x += w + 3;
      }
    });
  } else if (type === "aurora") {
    sky("#030b18", "#082033", "#0a2a2e"); stars(220);
    ["#3cffb0", "#46d7ff", "#a97bff"].forEach((color, k) => {
      for (let x = 0; x < W; x += 6) {
        const y = H * (.2 + k * .09) + Math.sin(x / (W / 7) + k * 2) * H * .07, s = g.createLinearGradient(0, y - H * .12, 0, y + H * .16);
        s.addColorStop(0, color + "00"); s.addColorStop(.6, color + "44"); s.addColorStop(1, color + "00");
        g.fillStyle = s; g.fillRect(x, y - H * .12, 6, H * .28);
      }
    });
    ridge(H * .9, H * .14, W / 12, "#04101a");
  } else if (type === "forest") {
    sky("#0d2b2a", "#3f6b55", "#c9b77a"); disc(W * .7, H * .25, size * .07, "#fff0c0", 50);
    [["#2f5a46", .68, 90], ["#1c3d31", .8, 130], ["#0c2119", .96, 180]].forEach(([color, base, tall]) => {
      g.fillStyle = color;
      for (let x = -20; x < W + 40; x += r(22, 46)) {
        const h = r(tall * .5, tall), y = H * base;
        g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * .28, y); g.lineTo(x - h * .28, y); g.fill();
      }
      g.fillRect(0, H * base - 2, W, H);
    });
  } else if (type === "clouds") {
    sky("#3d5a9a", "#8fa8d8", "#f4c4c0");
    for (let i = 0; i < 16; i++) {
      const x = r(0, W), y = r(H * .1, H), s = r(30, 90);
      for (let j = 0; j < 9; j++) disc(x + r(-s, s) * 1.4, y + r(-s, s) * .3, r(s * .3, s * .7), "rgba(255,255,255,.16)", 25);
    }
  }
}
