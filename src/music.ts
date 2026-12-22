// Песня запускается по касанию печати, затихает в фоне и повторяется без стыка.
const LOOP = 32.735, START = 0.4;
let ctx: AudioContext | null = null, gain: GainNode, on = false, wanted = true, timer = 0;
let paint: (on: boolean) => void = () => {};
export const bind = (f: (on: boolean) => void) => { paint = f; };
function fade(to: number, s: number) { const t = ctx!.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(to, t + s); }
function create() {
  ctx = new AudioContext({ latencyHint: "playback" });
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (session) session.type = "playback";
  gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
  void fetch("/media/song.m4a").then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => ctx!.decodeAudioData(b)).then((b) => {
    const s = ctx!.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = START; s.loopEnd = START + LOOP; s.connect(gain); s.start();
    if (on) fade(0.75, 2.6);
  }).catch(() => { void ctx?.close(); ctx = null; set(false); });
}
function set(v: boolean) {
  on = v; paint(v); clearTimeout(timer);
  if (v) { try { if (!ctx) create(); } catch { on = false; paint(false); return; } void ctx!.resume(); fade(0.75, 1.2); }
  else if (ctx) { fade(0, 0.35); timer = window.setTimeout(() => void ctx?.suspend(), 450); }
}
export const begin = () => { if (wanted) set(true); };
export const toggle = () => { wanted = !on; set(!on); };
document.addEventListener("visibilitychange", () => {
  if (!on || !ctx) return;
  clearTimeout(timer);
  if (document.hidden) { fade(0, 0.2); timer = window.setTimeout(() => void ctx?.suspend(), 260); } else { void ctx.resume(); fade(0.75, 0.8); }
});
