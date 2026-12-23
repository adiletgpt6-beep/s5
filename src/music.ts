// Песня запускается по касанию печати, затихает в фоне и повторяется без стыка.
const LOOP = 32.735, START = 0.4;
let song: Promise<ArrayBuffer> | null = null;
/** Песня скачивается ещё на обложке, чтобы зазвучать сразу после касания. */
export const prepare = () => song ??= fetch("/media/song.m4a").then((r) => { if (!r.ok) throw new Error("song " + r.status); return r.arrayBuffer(); }).catch((e) => { song = null; throw e; });
let ctx: AudioContext | null = null, gain: GainNode, on = false, wanted = true, timer = 0;
let paint: (on: boolean) => void = () => {};
export const bind = (f: (on: boolean) => void) => { paint = f; };
function fade(to: number, s: number) { const t = ctx!.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(to, t + s); }
function create() {
  ctx = new AudioContext({ latencyHint: "playback" });
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (session) session.type = "playback";
  gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
  void prepare().then((b) => ctx!.decodeAudioData(b.slice(0))).then((b) => {
    const s = ctx!.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = START; s.loopEnd = START + LOOP; s.connect(gain); s.start();
    if (on) fade(0.75, 1.4);
  }).catch(() => { void ctx?.close(); ctx = null; set(false); });
}
function set(v: boolean) {
  on = v; paint(v); clearTimeout(timer);
  if (v) { try { if (!ctx) create(); } catch { on = false; paint(false); return; } void ctx!.resume(); fade(0.75, 1.2); }
  else if (ctx) { fade(0, 0.35); timer = window.setTimeout(() => void ctx?.suspend(), 450); }
}
/** Перезвон колокольчиков в момент касания печати — звучит, даже если песня ещё грузится. */
function chime() {
  if (!ctx) return;
  const out = ctx.createGain(); out.gain.value = 0.16; out.connect(ctx.destination);
  [659.3, 830.6, 987.8, 1318.5, 1661.2].forEach((f, i) => {
    const at = ctx!.currentTime + 0.02 + i * 0.085;
    for (const [k, v] of [[1, 1], [2.76, 0.22]]) {
      const o = ctx!.createOscillator(), g = ctx!.createGain(); o.frequency.value = f * k;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * 0.6, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, at + 1.7 / k);
      o.connect(g).connect(out); o.start(at); o.stop(at + 1.8);
    }
  });
}
/** Короткий перелив шара; молчит, если гость выключил музыку. */
export function ring() {
  if (!ctx || !on) return;
  const out = ctx.createGain(), root = [523.3, 587.3, 659.3, 784][Math.floor(Math.random() * 4)]; out.gain.value = 0.11; out.connect(ctx.destination);
  [1, 1.25, 1.5, 2, 2.5, 3].forEach((k, i) => { const at = ctx!.currentTime + 0.02 + i * 0.07, o = ctx!.createOscillator(), g = ctx!.createGain(); o.frequency.value = root * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.6, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, at + 1.5); o.connect(g).connect(out); o.start(at); o.stop(at + 1.6); });
}
export const begin = () => { if (wanted) { set(true); chime(); } };
export const toggle = () => { wanted = !on; set(!on); };
document.addEventListener("visibilitychange", () => {
  if (!on || !ctx) return;
  clearTimeout(timer);
  if (document.hidden) { fade(0, 0.2); timer = window.setTimeout(() => void ctx?.suspend(), 260); } else { void ctx.resume(); fade(0.75, 0.8); }
});
