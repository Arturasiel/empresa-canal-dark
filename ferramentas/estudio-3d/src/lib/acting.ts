// Kit de atuação para personagens-cartão (estilo RicksClips): tudo é função pura do quadro (o Remotion renderiza fora
// de ordem). Medido na referência 20_<ID_VIDEO_REF>: troca de cartão em 1 q, troca grande de expressão passa por
// olho fechado (1–2 q), piscada "de vida" de 3 q, boca trocando a cada 3–5 q na fala, cabeça com deriva em degraus
// de ±5–10 px a cada ~10 q, suor que nasce/escorre/cai em 6 q, prop que entra pela borda em ~6 q, cadeia de reação
// (fecha olho 2 q -> "O O" + suor). Nada de balanço senoidal contínuo: vida = degraus segurados + molas curtas.

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const easeIn = (x: number) => clamp01(x) ** 3;
export const hash = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

export type Key<P> = [number, Partial<P>];
/** pose por chaves em degrau (troca em 1 q, como cartão) */
export const keyed = <P>(f: number, base: P, keys: Key<P>[]): P => {
  let p = { ...base };
  for (const [kf, d] of [...keys].sort((a, b) => a[0] - b[0])) if (f >= kf) p = { ...p, ...d };
  return p;
};
/** troca grande de expressão: olho fechado em fW-closed..fW-1, cara nova em fW */
export const xc = <P extends { eyes: string }>(fW: number, to: Partial<P>, closed = 2, shut = "shut"): Key<P>[] =>
  [[fW - closed, { eyes: shut } as Partial<P>], [fW, to]];

/** piscadas: calm 45–75 q (3–4 q: meia/fechada/meia), nervous 8–15 q (2–3 q). Retorna "half" | "shut" | null */
export const blinkLid = (f: number, a: number, b: number, mood: "calm" | "nervous" | "none", seed: number): "half" | "shut" | null => {
  if (mood === "none" || f < a || f >= b) return null;
  let t = a + (mood === "calm" ? 14 : 5) + Math.floor(hash(seed) * 10), i = 0;
  while (t <= f) {
    const len = mood === "calm" ? 3 + (hash(seed, i) > 0.5 ? 1 : 0) : 2 + (hash(seed, i + 9) > 0.6 ? 1 : 0);
    const k = f - t;
    if (k < len) return k === 0 || k === len - 1 ? "half" : "shut";
    t += mood === "calm" ? 40 + Math.floor(hash(seed, i + 3) * 30) : 8 + Math.floor(hash(seed, i + 5) * 7);
    i++;
  }
  return null;
};

/** boca de fala: troca no início de cada palavra (e no meio das longas) seguindo o ciclo, segura o resto.
 *  words = quadros de início das palavras (do words.json). Fora de [a, b) retorna null. */
export const talkMouth = <M>(f: number, words: number[], a: number, b: number, cycle: M[], seed = 0): M | null => {
  if (f < a || f >= b) return null;
  let idx = -1, start = a;
  for (let i = 0; i < words.length; i++) { if (words[i] <= f && words[i] >= a - 2) { idx = i; start = words[i]; } }
  if (idx < 0) return null;
  const next = words[idx + 1] ?? start + 12;
  const half = next - start > 8 && f - start >= Math.floor((next - start) / 2) ? 1 : 0;
  return cycle[Math.floor(hash(idx * 3 + half, seed) * cycle.length)];
};

/** deriva da cabeça em degraus: offset em px (espaço do cartão) segurado `every` q, ±amp */
export const stepSway = (f: number, a: number, b: number, amp = 8, every = 10, seed = 0) => {
  if (f < a || f >= b) return 0;
  const k = Math.floor((f - a) / every);
  return (hash(k, seed) * 2 - 1) * amp;
};

/** antecipação -> ação -> assentamento em volta de um quadro de impacto fHit.
 *  sq: agacha (pre q antes) 1 -> 1-amt, estica no impacto 1+amt*0.8, assenta com mola em post q. */
export const anticip = (f: number, fHit: number, pre = 4, post = 6, amt = 0.07) => {
  const t = f - fHit;
  if (t < -pre || t > post + 6) return 1;
  if (t < 0) return 1 - amt * smooth((t + pre) / pre);
  return 1 + amt * 0.8 * Math.exp(-t / (post * 0.45)) * Math.cos((t / post) * Math.PI * 1.5);
};

/** mola amortecida (resposta a degrau): 0 -> 1 com overshoot. t em q, T = período, z = amortecimento */
export const spring = (t: number, T = 8, z = 0.35) => {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / T;
  return 1 - Math.exp(-z * w * t) * Math.cos(w * Math.sqrt(1 - z * z) * t);
};
/** valor que segue um alvo em degraus com atraso + overshoot (prop/chapéu/braço atrasado do corpo) */
export const lagged = (f: number, keys: [number, number][], lag = 2, T = 8, z = 0.35) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [kf, kv] = keys[i]; const prev = keys[i - 1][1]; if (f >= kf + lag) v += (kv - prev) * spring(f - kf - lag, T, z); }
  return v;
};

/** gota de suor que nasce (1 q), escorre acelerando e cai fora: vida 6 q por padrão. Retorna dy (px) ou null */
export const sweatRun = (f: number, f0: number, life = 6, speed = 20) => {
  const t = f - f0; if (t < 0 || t >= life) return null;
  return t < 2 ? 0 : speed * ((t - 1) ** 2) / 2;
};

/** prop que entra pela borda em n q (ease-out) e segura; sai em nOut q a partir de fOut */
export const enterHold = (f: number, f0: number, n = 6, fOut = 1e9, nOut = 4) =>
  f < f0 ? 0 : f < fOut ? easeOut((f - f0 + 1) / n) : 1 - easeIn((f - fOut + 1) / nOut);

/** arco de entrada (lupa, mão): progresso 0..1 em n q com ease-out + leve overshoot no fim */
export const arcIn = (f: number, f0: number, n = 8) => {
  const t = (f - f0 + 1) / n; if (t <= 0) return 0; if (t >= 1.6) return 1;
  return t < 1 ? easeOut(t) * 1.04 : 1 + 0.04 * Math.cos((t - 1) * Math.PI / 1.2) - 0.0;
};

/** cadeia de reação padrão: estímulo em fS -> olhos fecham em fS+d (closed q) -> cara nova em fS+d+closed */
export const reaction = <P extends { eyes: string }>(fS: number, to: Partial<P>, d = 1, closed = 2): Key<P>[] =>
  [[fS + d, { eyes: "shut" } as Partial<P>], [fS + d + closed, to]];

/** degraus de nervoso (presunçoso -> preocupado -> arregalado -> dentes), cada um via piscada, a cada `step` q */
export const ladder = <P extends { eyes: string }>(f0: number, steps: Partial<P>[], step = 10): Key<P>[] =>
  steps.flatMap((s, i) => (i === 0 ? [[f0, s] as Key<P>] : xc<P>(f0 + i * step, s, 1)));

/** quadro (a 30 fps) de uma palavra no words.json (n-ésima ocorrência) */
export const wordFrame = (words: { w: string; s: number }[], w: string, n = 0, fps = 30) => {
  let k = 0;
  for (const x of words) if (x.w.toLowerCase().replace(/[^a-z0-9$]/g, "") === w.toLowerCase()) { if (k === n) return Math.round(x.s * fps); k++; }
  throw new Error("wordFrame: " + w);
};
