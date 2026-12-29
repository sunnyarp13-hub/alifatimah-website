/** Suara layar sapa: musik, party popper, terompet, dan sambutan. Musiknya dibuat di browser, jadi gratis dan tanpa hak cipta. */

/** Lama musik untuk satu tamu, dalam detik. */
export const LENGTH = 18;

/** Nama seperti yang diucapkan: "Bpk Roni & Kel." dibaca "Bapak Roni dan keluarga". */
export function spokenName(name: string) {
  const words: Record<string, string> = { bpk: "Bapak", bp: "Bapak", bu: "Ibu", sdr: "Saudara", sdri: "Saudari", kel: "keluarga", klg: "keluarga" };
  const out = name.replace(/&/g, " dan ").replace(/\+/g, " dan ").replace(/[(),]/g, " ").split(/\s+/).filter(Boolean)
    .map((w) => words[w.toLowerCase().replace(/\.$/, "")] ?? w);
  const last = out.length - 1;
  if (last > 0 && out[last].toLowerCase() === "keluarga" && out[last - 1].toLowerCase() !== "dan") out.splice(last, 0, "dan");
  return out.join(" ");
}

export const greetingText = (guest: string, couple: string) => `Assalamu'alaikum. Selamat datang kepada ${spokenName(guest)}, di pernikahan ${couple.replace(/&/g, "dan")}.`;

/** Suara perempuan berbahasa Indonesia yang tersedia di perangkat; "Gadis" (Microsoft Edge) paling halus. */
export function femaleVoice(voices: SpeechSynthesisVoice[]) {
  const local = voices.filter((v) => /^id([-_]|$)/i.test(v.lang) && !/ardi|andika|\bmale\b/i.test(v.name));
  return local.find((v) => /gadis/i.test(v.name)) ?? local.find((v) => /google/i.test(v.name)) ?? local[0];
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Jadwalkan seluruh bunyi satu sambutan mulai `at`. Mengembalikan pengatur volume musiknya. */
export function schedule(ctx: BaseAudioContext, out: AudioNode, at: number) {
  const music = ctx.createGain();
  music.gain.setValueAtTime(1, at);
  music.connect(out);
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(1, at + LENGTH - 3);
  fade.gain.linearRampToValueAtTime(0, at + LENGTH);
  fade.connect(music);
  // Gema sederhana supaya terdengar lembut seperti di ruangan.
  const echo = ctx.createDelay(1), back = ctx.createGain();
  echo.delayTime.value = 0.33; back.gain.value = 0.32;
  echo.connect(back).connect(echo); echo.connect(fade);

  const note = (midi: number, start: number, long: number, peak: number, type: OscillatorType, attack: number, to: AudioNode) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = hz(midi);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + long);
    osc.connect(gain).connect(to);
    osc.start(start); osc.stop(start + long + 0.05);
  };

  // Musik romantis: akor lembut C – Am – F – G dengan petikan seperti harpa.
  const chords = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]];
  for (let bar = 0; bar * 3 < LENGTH; bar++) {
    const start = at + bar * 3, chord = chords[bar % chords.length];
    for (const midi of chord) note(midi, start, 3.6, 0.045, "sine", 0.7, fade);
    [1, 2, 3, 2, 3, 1].forEach((i, step) => {
      note(chord[i] + 12, start + step * 0.5, 1.2, 0.06, "triangle", 0.01, fade);
      note(chord[i] + 12, start + step * 0.5, 1.2, 0.03, "triangle", 0.01, echo);
    });
  }

  // Party popper: letupan, lalu gemerisik kertas berkilau.
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const burst = (start: number, long: number, freq: number, peak: number) => {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = noise;
    filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = 0.8;
    gain.gain.setValueAtTime(peak, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + long);
    source.connect(filter).connect(gain).connect(out);
    source.start(start); source.stop(start + long);
  };
  // Sekali saat tamu masuk, sekali lagi saat semburan di layar diulang.
  for (const pop of [at, at + 9]) for (const side of [0, 0.14]) {
    burst(pop + side, 0.16, 900, 0.9);
    note(36, pop + side, 0.18, 0.35, "sine", 0.005, out);
    for (let i = 0; i < 14; i++) burst(pop + side + 0.1 + Math.random() * 0.9, 0.04, 5000 + Math.random() * 4000, 0.12);
  }

  // Terompet pembuka: sol – do – mi – sol.
  const brass = ctx.createBiquadFilter();
  brass.type = "lowpass"; brass.frequency.value = 2400; brass.connect(out);
  [[67, 0.25], [72, 0.43], [76, 0.61], [79, 0.82]].forEach(([midi, start], i) => note(midi, at + start, i === 3 ? 0.9 : 0.2, 0.09, "sawtooth", 0.03, brass));

  return music.gain;
}

/** Pemutar di layar sapa. `onBlocked`: browser menolak bunyi sebelum layar diketuk; `onDone`: sambutan selesai. */
export function createPlayer({ onReady, onBlocked, onDone }: { onReady: () => void; onBlocked: () => void; onDone: () => void }) {
  const ctx = new AudioContext();
  let current: GainNode | null = null, music: AudioParam | null = null, timer = 0;
  // Disimpan supaya browser tidak membuang ucapan sebelum selesai.
  let utterance: SpeechSynthesisUtterance | null = null;
  let text = "", speakAt = 0, endAt = 0, said = true, spoken = true;

  const silence = () => {
    if (utterance) utterance.onstart = utterance.onend = utterance.onerror = null;
    window.speechSynthesis?.cancel();
  };
  const hush = () => {
    clearInterval(timer);
    silence();
    const old = current;
    current = null;
    if (!old) return;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    setTimeout(() => old.disconnect(), 700);
  };
  function say() {
    const synth = window.speechSynthesis;
    said = true;
    utterance = new SpeechSynthesisUtterance(text);
    const voice = femaleVoice(synth.getVoices());
    if (voice) utterance.voice = voice;
    utterance.lang = "id-ID"; utterance.rate = 0.9; utterance.pitch = 1.1;
    // Musik dipelankan selama berbicara.
    utterance.onstart = () => music?.setTargetAtTime(0.35, ctx.currentTime, 0.2);
    utterance.onend = () => { spoken = true; music?.setTargetAtTime(1, ctx.currentTime, 0.6); };
    utterance.onerror = (e) => { if (e.error === "not-allowed") onBlocked(); };
    synth.resume();
    synth.speak(utterance);
  }
  // Waktunya mengikuti jam audio, jadi ikut berhenti saat dijeda.
  function tick() {
    if (ctx.state !== "running") return;
    if (!said && ctx.currentTime >= speakAt) say();
    if (ctx.currentTime >= endAt && (spoken || ctx.currentTime >= endAt + 10)) { clearInterval(timer); onDone(); }
  }

  ctx.onstatechange = () => { if (ctx.state === "running") onReady(); };
  // Bila browser sudah mengizinkan bunyi, langsung siap; bila belum, menunggu satu ketukan di mana saja.
  if (ctx.state === "running") onReady();
  else { ctx.resume().catch(() => {}); onBlocked(); }

  return {
    unlock() { ctx.resume().then(onReady).catch(() => {}); },
    welcome(guest: string, couple: string) {
      hush();
      ctx.resume();
      current = ctx.createGain();
      current.connect(ctx.destination);
      music = schedule(ctx, current, ctx.currentTime + 0.05);
      text = greetingText(guest, couple);
      speakAt = ctx.currentTime + 1.5; endAt = ctx.currentTime + LENGTH;
      said = spoken = !window.speechSynthesis;
      timer = window.setInterval(tick, 200);
    },
    pause() {
      ctx.suspend();
      // Jeda ucapan tidak andal di semua browser, jadi kalimatnya diulang dari awal saat diputar lagi.
      silence();
      if (!spoken) said = false;
    },
    resume() { ctx.resume(); },
    close() { hush(); ctx.onstatechange = null; ctx.close(); },
  };
}
