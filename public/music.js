// Мелодії (синтезуються в браузері) та програвач. Класичні теми — суспільне надбання, решта власні.
// mel: нота на кожен крок; "-" тягне попередню, "." пауза. bass: одна нота на кожні `bar` кроків.
const TUNES = {
  box: ["Музична скринька", { step: .34, voice: "bell", bar: 4, bass: "C3 A2 F2 G2",
    mel: "C5 E5 G5 B5 A5 G5 E5 . D5 F5 A5 C6 B5 G5 E5 ." }],
  lull: ["Колискова Брамса", { step: .42, voice: "flute", bar: 3, bass: "C3 C3 C3 C3 F2 C3 G2 G2 G2 G2 G2 C3 C3",
    mel: "E4 E4 G4 - . E4 E4 G4 - . E4 G4 C5 - B4 A4 - A4 G4 - D4 E4 F4 D4 - D4 E4 F4 - . D4 F4 B4 A4 G4 B4 C5 - - - . ." }],
  party: ["Свято", { step: .22, voice: "pluck", bar: 4, bass: "C3 C3 F2 G2",
    mel: "C5 . E5 G5 . E5 G5 . A5 . G5 E5 . C5 D5 . F5 . A5 C6 . A5 G5 . E5 . D5 E5 C5 - . ." }],
  birthday: ["З днем народження", { step: .27, voice: "piano", bar: 6, bass: "C3 G2 G2 C3 C3 F2 C3 C3",
    mel: "G4 G4 A4 - G4 - C5 - B4 - - . G4 G4 A4 - G4 - D5 - C5 - - . G4 G4 G5 - E5 - C5 - B4 - A4 - F5 F5 E5 - C5 - D5 - C5 - - - . ." }],
  canon: ["Канон Пахельбеля", { step: .36, voice: "piano", bar: 2, bass: "D3 A2 B2 F#2 G2 D2 G2 A2",
    mel: "F#5 - E5 - D5 - C#5 - B4 - A4 - B4 - C#5 - D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A4 G4 B4 A4 G4" }],
  elise: ["До Елізи", { step: .21, voice: "piano", bar: 6, bass: "A2 A2 E2 A2 A2 A2 E2 A2",
    mel: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4 - . C4 E4 A4 B4 - . E4 G#4 B4 C5 - . E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4 - . C4 E4 A4 B4 - . E4 C5 B4 A4 - - - . ." }],
  joy: ["Ода радості", { step: .32, voice: "flute", bar: 4, bass: "C3 G2 C3 G2 C3 G2 C3 C3",
    mel: "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 - D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 - C4 C4" }],
  green: ["Зелені рукави", { step: .3, voice: "pluck", bar: 6, bass: "A2 C3 G2 A2 E2 A2 C3 G2 A2 A2",
    mel: "A4 C5 - D5 E5 F5 E5 D5 - B4 G4 A4 B4 C5 - A4 A4 G#4 A4 B4 - G#4 E4 - A4 C5 - D5 E5 F5 E5 D5 - B4 G4 A4 B4 C5 B4 A4 G#4 F#4 G#4 A4 - - - . ." }],
  jingle: ["Дзвіночки", { step: .23, voice: "bell", bar: 8, bass: "C3 C3 F2 G2",
    mel: "E5 E5 E5 - E5 E5 E5 - E5 G5 C5 D5 E5 - - . F5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 E5 D5 - G5 -" }],
  evening: ["Тихий вечір", { step: .38, voice: "flute", bar: 8, bass: "F2 E2 D2 C2",
    mel: "A4 - C5 E5 - - D5 C5 B4 - G4 B4 - - . . A4 - F4 A4 - C5 D5 - E5 - - C5 - - . ." }],
  waltz: ["Вальс для двох", { step: .28, voice: "bell", bar: 6, bass: "C3 A2 F2 G2 C3 E2 F2 C3",
    mel: "E5 - - G5 - - C6 - B5 A5 - - A5 - - F5 - - G5 - A5 B5 - G5 E5 - - G5 - - B5 - A5 G5 - - F5 - E5 D5 - F5 E5 - D5 C5 - -" }],
  chip: ["8-бітна катка", { step: .16, voice: "chip", bar: 4, bass: "A2 A2 F2 F2 C3 C3 G2 G2",
    mel: "A4 C5 E5 A5 E5 C5 A4 . F4 A4 C5 F5 C5 A4 F4 . C5 E5 G5 C6 G5 E5 C5 . G4 B4 D5 G5 D5 B4 G4 ." }],
};

const noteHz = n => {
  const [, letter, sharp, octave] = n.match(/^([A-G])(#?)(\d)$/);
  return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[letter] + (sharp ? 1 : 0)) / 12 + octave - 4);
};
// голоси: [хвиля, множник частоти, гучність], атака та затухання
const VOICES = {
  bell:  { parts: [["sine", 1, .09], ["sine", 2, .028], ["sine", 4.2, .008]], attack: .005, tail: 1.8 },
  piano: { parts: [["triangle", 1, .11], ["sine", 2, .025], ["sine", 3, .008]], attack: .008, tail: 1.1 },
  flute: { parts: [["sine", 1, .1], ["triangle", 2, .012]], attack: .09, tail: .5, hold: true },
  pluck: { parts: [["sawtooth", 1, .05], ["triangle", 1, .06]], attack: .004, tail: .55, cut: 2200 },
  chip:  { parts: [["square", 1, .035]], attack: .004, tail: .12, hold: true },
  bass:  { parts: [["sine", 1, .08], ["triangle", 2, .014]], attack: .03, tail: .9, hold: true },
};

// програвач однієї мелодії або завантаженого файлу: { start(), stop() }
function musicPlayer(tune, file) {
  if (file) {
    const a = new Audio(file);
    a.loop = true; a.volume = .7;
    return { start: () => a.play().catch(() => {}), stop: () => a.pause() };
  }
  const t = (TUNES[tune] || TUNES.box)[1], mel = t.mel.split(" "), bass = t.bass.split(" ");
  let audio = null, out = null, timer = null, i = 0, next = 0;
  function play(name, freq, at, length) {
    const v = VOICES[name], end = at + (v.hold ? length : 0) + v.tail;
    for (const [type, mult, volume] of v.parts) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.value = freq * mult;
      g.gain.setValueAtTime(.0001, at);
      g.gain.exponentialRampToValueAtTime(volume, at + v.attack);
      if (v.hold) g.gain.setValueAtTime(volume, at + Math.max(v.attack, length * .8));
      g.gain.exponentialRampToValueAtTime(.0001, end);
      let node = o.connect(g);
      if (v.cut) { const f = audio.createBiquadFilter(); f.frequency.value = v.cut; node = node.connect(f); }
      node.connect(out);
      o.start(at); o.stop(end + .05);
    }
  }
  function schedule() {
    if (next < audio.currentTime) next = audio.currentTime + .05;
    while (next < audio.currentTime + 1.3) {
      const k = i % mel.length, token = mel[k];
      if (token !== "." && token !== "-") {
        let n = 1;
        while (mel[k + n] === "-") n++;
        play(t.voice, noteHz(token), next, n * t.step);
      }
      if (i % t.bar === 0) play("bass", noteHz(bass[(i / t.bar) % bass.length]), next, t.bar * t.step * .9);
      next += t.step; i++;
    }
  }
  return {
    start() {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      // легка луна й обмежувач, щоб звучало м’якше
      out = audio.createGain();
      const limit = audio.createDynamicsCompressor(), delay = audio.createDelay(), back = audio.createGain();
      delay.delayTime.value = .27; back.gain.value = .22;
      out.connect(limit); out.connect(delay); delay.connect(back); back.connect(delay); back.connect(limit);
      limit.connect(audio.destination);
      i = 0; next = 0; audio.resume(); schedule(); timer = setInterval(schedule, 200);
    },
    stop() { clearInterval(timer); audio?.close(); audio = null; },
  };
}

// свій файл → data URI. Великий MP3 обрізається (без обкладинки), інші формати мають бути малими.
const MUSIC_MAX = 2_000_000;
async function readMusic(file) {
  const type = /\.mp3$/i.test(file.name) ? "audio/mpeg" : /\.(m4a|mp4)$/i.test(file.name) ? "audio/mp4" : /\.(ogg|opus)$/i.test(file.name) ? "audio/ogg"
    : /\.wav$/i.test(file.name) ? "audio/wav" : /\.webm$/i.test(file.name) ? "audio/webm" : /\.aac$/i.test(file.name) ? "audio/aac" : "";
  if (!type) throw new Error("Підійдуть mp3, m4a, ogg, wav, webm або aac.");
  let blob = file, cut = false;
  if (type === "audio/mpeg") {
    const h = new Uint8Array(await file.slice(0, 10).arrayBuffer());
    const skip = h[0] === 73 && h[1] === 68 && h[2] === 51 ? 10 + ((h[6] << 21) | (h[7] << 14) | (h[8] << 7) | h[9]) : 0;
    cut = file.size - skip > MUSIC_MAX;
    blob = file.slice(skip, skip + MUSIC_MAX);
  } else if (file.size > MUSIC_MAX) throw new Error("Файл завеликий: до 2 МБ. Більші можна лише у форматі mp3.");
  const data = await new Promise((done, fail) => {
    const r = new FileReader();
    r.onload = () => done(`data:${type};base64,` + r.result.split(",")[1]); r.onerror = fail;
    r.readAsDataURL(blob);
  });
  // перевіряємо, що браузер справді може це зіграти
  await new Promise((done, fail) => {
    const a = new Audio();
    a.onloadedmetadata = done; a.onerror = () => fail(new Error("Цей файл не програється. Спробуй інший."));
    a.src = data;
  });
  return { data, cut };
}

// уся мелодія одразу, у заданий вихід (для запису відео)
function scheduleTune(audio, out, tune, start, length) {
  const t = (TUNES[tune] || TUNES.box)[1], mel = t.mel.split(" "), bass = t.bass.split(" ");
  const play = (name, freq, at, held) => {
    const v = VOICES[name], end = at + (v.hold ? held : 0) + v.tail;
    for (const [type, mult, volume] of v.parts) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.value = freq * mult;
      g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(volume, at + v.attack);
      if (v.hold) g.gain.setValueAtTime(volume, at + Math.max(v.attack, held * .8));
      g.gain.exponentialRampToValueAtTime(.0001, end);
      o.connect(g).connect(out); o.start(at); o.stop(end + .05);
    }
  };
  for (let i = 0; i * t.step < length; i++) {
    const at = start + i * t.step, note = mel[i % mel.length];
    if (note !== "-" && note !== ".") { let hold = 1; while (mel[(i + hold) % mel.length] === "-" && hold < 8) hold++; play(t.voice, noteHz(note), at, hold * t.step); }
    if (i % t.bar === 0) play("bass", noteHz(bass[(i / t.bar) % bass.length]), at, t.bar * t.step);
  }
}
