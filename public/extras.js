// Додаткові блоки листа: голосове, «наша історія», «відкрий, коли», стиральна картка, відповідь.
function renderExtras(C, { $, burst, onVoice }) {
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });
  const block = (id, title) => { const box = $(id); box.hidden = false; box.replaceChildren(...(title ? [el("h3", "", title)] : [])); return box; };

  if (C.voice) {
    const box = block("voice"), audio = new Audio(C.voice), button = el("button", "btn", L.voice);
    button.onclick = () => audio.paused ? audio.play() : audio.pause();
    audio.onplay = () => { button.textContent = L.pause; onVoice(true); };
    audio.onpause = () => { button.textContent = L.voice; onVoice(false); };
    box.append(button);
  }
  if (C.timeline.length) {
    const box = block("timeline", L.story);
    C.timeline.forEach(t => {
      const row = el("div", "event"), body = el("div");
      body.append(el("b", "", t.date), el("p", "", t.text));
      if (t.photo) body.append(Object.assign(new Image(), { src: t.photo }));
      row.append(el("i"), body); box.append(row);
    });
  }
  if (C.openWhen.length) {
    const box = block("when", L.when), grid = el("div", "minis"), text = el("p", "when-text");
    C.openWhen.forEach(w => {
      const b = el("button", "mini");
      b.append(el("span", "", "✉"), el("small", "", w.label));
      b.onclick = e => {
        const open = b.classList.contains("open");
        grid.querySelectorAll(".mini").forEach(x => x.classList.remove("open"));
        b.classList.toggle("open", !open);
        text.textContent = open ? "" : w.text;
        if (!open) burst(e.clientX, e.clientY, 10);
      };
      grid.append(b);
    });
    box.append(grid, text);
  }
  if (C.scratch.text) {
    const box = block("scratch", C.scratch.label || L.scratch), card = el("div", "scratchcard"), cover = el("canvas");
    cover.width = 320; cover.height = 130;
    card.append(el("p", "", C.scratch.text), cover); box.append(card);
    const g = cover.getContext("2d"), metal = g.createLinearGradient(0, 0, 320, 130);
    [[0, "#b99146"], [.35, "#f1dca6"], [.6, "#c9a15a"], [1, "#8f6d32"]].forEach(s => metal.addColorStop(...s));
    g.fillStyle = metal; g.fillRect(0, 0, 320, 130);
    g.fillStyle = "#3b2a0c"; g.font = "600 20px serif"; g.textAlign = "center"; g.fillText("✦ " + L.scratch + " ✦", 160, 72);
    g.globalCompositeOperation = "destination-out";
    let last = null, done = false;
    const rub = e => {
      const r = cover.getBoundingClientRect(), p = [(e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * 130 / r.height];
      g.lineWidth = 36; g.lineCap = "round"; g.beginPath(); g.moveTo(...(last || p)); g.lineTo(p[0] + .1, p[1]); g.stroke(); last = p;
    };
    const lift = e => {
      last = null;
      if (done) return;
      const d = g.getImageData(0, 0, 320, 130).data;
      let clear = 0;
      for (let i = 3; i < d.length; i += 64) if (!d[i]) clear++;
      if (clear > d.length / 64 * .5) { done = true; cover.classList.add("gone"); burst(e.clientX, e.clientY, 30); }
    };
    cover.onpointerdown = e => { cover.setPointerCapture(e.pointerId); rub(e); };
    cover.onpointermove = e => e.buttons && rub(e);
    cover.onpointerup = cover.onpointercancel = lift;
  }
  if (C.blocks.reply) {
    const box = block("reply", L.replyTitle), input = el("textarea"), send = el("button", "btn", L.send), note = el("p");
    input.rows = 3; input.maxLength = 500; input.placeholder = L.replyHint;
    send.onclick = async e => {
      const text = input.value.trim();
      if (!text) return;
      const [id, key] = location.hash.slice(1).split(".");
      if (new URLSearchParams(location.search).has("preview") || !id || !key) return note.textContent = L.replyPreview;
      send.disabled = true;
      try {
        await api(`/${encodeURIComponent(id)}/replies`, { method: "POST", body: await encrypt({ text }, key) });
        send.textContent = L.sent; input.value = ""; note.textContent = ""; burst(e.clientX, e.clientY, 24);
      } catch { send.disabled = false; note.textContent = L.replyFail; }
    };
    box.append(input, send, note);
  }
}
