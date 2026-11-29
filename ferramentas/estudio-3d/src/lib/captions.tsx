// Legenda palavra a palavra (estilo RicksClips: 1–2 palavras, branca com contorno preto, ~68 % da altura).
// Palavras de 1–2 letras grudam na seguinte ("A man"). words = words.json (w, s em segundos).
import React from "react";

type W = { w: string; s: number };
const groups = (words: W[], fps: number) => {
  const out: { t: string; f: number }[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].w.trim();
    const prev = out[out.length - 1];
    const f = Math.round(words[i].s * fps);
    if (prev && prev.t.replace(/[^A-Za-z0-9$]/g, "").length <= 2 && !/[.,?!]$/.test(prev.t) && f - prev.f < 10) prev.t += " " + w;
    else out.push({ t: w, f });
  }
  return out;
};
const CACHE = new WeakMap<W[], { t: string; f: number }[]>();

export const Captions: React.FC<{ words: W[]; frame: number; fps?: number; top?: string; size?: number; clean?: boolean }> = ({ words, frame, fps = 30, top = "66%", size = 86, clean = false }) => {
  let g = CACHE.get(words); if (!g) { g = groups(words, fps); CACHE.set(words, g); }
  let cur: { t: string; f: number } | null = null;
  for (let i = 0; i < g.length; i++) { const end = g[i + 1] ? g[i + 1].f : g[i].f + 30; if (frame >= g[i].f && frame < Math.min(end, g[i].f + 40)) cur = g[i]; }
  if (!cur) return null;
  const k = frame - cur.f, pop = k < 2 ? 0.9 + 0.05 * k : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", transform: `scale(${pop})` }}>
      <span style={{ fontFamily: "'Arial Black', Arial, sans-serif", fontSize: size, color: "#ffffff", WebkitTextStroke: "14px #111", paintOrder: "stroke fill", letterSpacing: 1 }}>
        {clean ? cur.t.replace(/[.,:;…!]+(?=\s|$)/g, "") : cur.t.replace(/[.,]$/, "")}
      </span>
    </div>
  );
};
