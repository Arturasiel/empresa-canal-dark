// Motion-graphics kit decoded from the owner's reference creatives. Every element is driven by useCurrentFrame().
// Times (`at`, `dur`) are in FRAMES relative to the enclosing <Sequence>/<Series.Sequence>.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import '@fontsource/inter/400.css'; import '@fontsource/inter/700.css'; import '@fontsource/inter/800.css';
import '@fontsource/inter/400-italic.css'; import '@fontsource/inter/700-italic.css';
import '@fontsource/playfair-display/400-italic.css'; import '@fontsource/playfair-display/700-italic.css'; import '@fontsource/playfair-display/700.css';
import '@fontsource/montserrat/800.css'; import '@fontsource/montserrat/900.css';

// ---------- tokens ----------
export const T = {
  // Style A "Editorial Light" (ref: brand-agency listicle)
  paper: '#EEEBEF', ink: '#141414', mute: '#8A8A8E',
  // Style B "Kinetic Red/Black" (ref: Instagram-profile explainer)
  night: '#131313', red: '#E40202', pink: '#F6C9CC', white: '#FFFFFF', fog: '#EDECEF',
  // CTV / Base
  baseRed: '#D7192A', yellow: '#FFD400',
};
export const F = {
  sans: '"Inter", "Helvetica Neue", Arial, sans-serif',
  serif: '"Playfair Display", Georgia, serif',
  heavy: '"Montserrat", "Arial Black", sans-serif',
};
export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // ease-out-quint: fast in, soft land (used everywhere)
export const EASE_IN = Easing.bezier(0.64, 0, 0.78, 0);
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const prog = (f: number, at: number, dur: number, e = EASE) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: e });

// ---------- TEXT ----------
// Letter-by-letter reveal (the signature of both refs). Each char: opacity 0→1, blur 8→0, small rise. ~1.3 frames/char.
export type TypeProps = { text: string; at?: number; size: number; weight?: number; italic?: boolean; color?: string; font?: string;
  per?: number; rise?: number; box?: string; boxPad?: number; ls?: number; style?: React.CSSProperties; upper?: boolean };
export const TypeOn: React.FC<TypeProps> = ({ text, at = 0, size, weight = 700, italic, color = T.ink, font = F.sans, per = 1.3, rise = 0.35, box, boxPad = 0.12, ls = -0.02, style, upper }) => {
  const f = useCurrentFrame();
  const chars = Array.from(upper ? text.toUpperCase() : text);
  const boxP = prog(f, at - 2, 7);
  return (
    <span style={{ position: 'relative', display: 'inline-block', whiteSpace: 'pre', fontFamily: font, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal',
      fontSize: size, lineHeight: 0.92, letterSpacing: `${ls}em`, color, padding: box ? `0 ${boxPad}em` : 0, ...style }}>
      {box && <span style={{ position: 'absolute', inset: '0.06em 0 0.02em 0', background: box, transformOrigin: 'left center', transform: `scaleX(${boxP})`,
        filter: `blur(${(1 - boxP) * 6}px)` }} />}
      {chars.map((c, i) => {
        const p = prog(f, at + (box ? 3 : 0) + i * per, 6);
        return <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateY(${(1 - p) * rise}em)` }}>{c}</span>;
      })}
    </span>
  );
};

// Stacked kinetic line block: mixed sizes/weights per word, tight negative leading, indents. Words appear ON the VO word (`at`).
export type Piece = TypeProps & { dx?: number; dy?: number };
export const Stack: React.FC<{ lines: Piece[][]; x: number; y: number; align?: 'left' | 'right' | 'center'; gap?: number; width?: number }> = ({ lines, x, y, align = 'left', gap = 0, width = 960 }) => (
  <div style={{ position: 'absolute', left: align === 'right' ? x - width : align === 'center' ? x - width / 2 : x, top: y, width, display: 'flex', flexDirection: 'column',
    alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center', gap }}>
    {lines.map((ln, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'baseline' }}>
        {ln.map((p, j) => <span key={j} style={{ marginLeft: (p.dx ?? 0) + (j ? p.size * 0.24 : 0), marginTop: p.dy ?? 0 }}><TypeOn {...p} /></span>)}
      </div>
    ))}
  </div>
);

// Hand-drawn scribble circle around a word (ref: "WRONG").
export const Scribble: React.FC<{ at: number; x: number; y: number; w: number; h: number; color?: string; stroke?: number }> = ({ at, x, y, w, h, color = T.red, stroke = 5 }) => {
  const f = useCurrentFrame(); const p = prog(f, at, 12);
  const d = `M ${w * 0.1} ${h * 0.55} C ${w * 0.05} ${h * 0.05}, ${w * 0.95} ${-h * 0.05}, ${w * 0.97} ${h * 0.5} S ${w * 0.2} ${h * 1.1}, ${w * 0.06} ${h * 0.45} S ${w * 0.6} ${h * 0.02}, ${w * 0.85} ${h * 0.2}`;
  return <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
    <path d={d} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /></svg>;
};

// ---------- BACKGROUNDS ----------
export const DotBg: React.FC<{ color?: string; dot?: string }> = ({ color = T.paper, dot = 'rgba(0,0,0,.10)' }) => (
  <AbsoluteFill style={{ background: color }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dot} 2px, transparent 2.5px)`, backgroundSize: '34px 34px',
      maskImage: 'radial-gradient(ellipse 45% 30% at 50% 45%, #000 30%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 45% 30% at 50% 45%, #000 30%, transparent 100%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 45%, rgba(255,255,255,.55), transparent 70%)' }} />
  </AbsoluteFill>
);
export const GridBg: React.FC<{ color?: string; line?: string; cell?: number }> = ({ color = '#FFFFFF', line = 'rgba(0,0,0,.09)', cell = 300 }) => (
  <AbsoluteFill style={{ background: color, backgroundImage: `linear-gradient(${line} 3px, transparent 3px), linear-gradient(90deg, ${line} 3px, transparent 3px)`, backgroundSize: `${cell}px ${cell}px`, backgroundPosition: 'center' }} />
);
// Dark scene base: near-black + soft vignette + optional thin arcs + ruler ticks.
export const NightBg: React.FC<{ arcs?: boolean; ruler?: boolean }> = ({ arcs = true, ruler = false }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: T.night }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #1d1d1d, #0b0b0b 100%)' }} />
      {arcs && <svg width={1080} height={1920} style={{ position: 'absolute', transform: `rotate(${f * 0.08}deg)`, transformOrigin: '540px 960px' }}>
        {[700, 980].map((r, i) => <circle key={r} cx={i ? 1180 : -120} cy={i ? 1500 : 300} r={r} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth={2.5}
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, i * 4, 24)} />)}
      </svg>}
      {ruler && <div style={{ position: 'absolute', left: 26, top: 520, height: 880, width: 30, backgroundImage: 'linear-gradient(rgba(255,255,255,.35) 2px, transparent 2px)', backgroundSize: '100% 22px',
        maskImage: 'linear-gradient(transparent, #000 20%, #000 80%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 20%, #000 80%, transparent)' }} />}
    </AbsoluteFill>
  );
};
// Light scene with a soft "palm/window shadow" overlay (fallback = blurred diagonal bands; better: a generated shadow PNG via `src`).
export const ShadowLight: React.FC<{ src?: string; color?: string }> = ({ src, color = T.fog }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: color }}>
      {src ? <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35, mixBlendMode: 'multiply', transform: `translateX(${Math.sin(f / 40) * 10}px)` }} />
        : <AbsoluteFill style={{ background: 'repeating-linear-gradient(115deg, rgba(0,0,0,.07) 0 60px, transparent 60px 150px)', filter: 'blur(24px)', transform: `translateX(${Math.sin(f / 40) * 12}px) scale(1.2)` }} />}
    </AbsoluteFill>
  );
};
// Ambient floaters at the edges (money bills / leaves). Pass `src` (cutout PNG) for the real look; default = red bill shapes.
export const Floaters: React.FC<{ src?: string; n?: number; opacity?: number; tint?: string }> = ({ src, n = 7, opacity = 0.35, tint = '#7a0d10' }) => {
  const f = useCurrentFrame();
  const spots = [[-60, 80], [880, -40], [930, 520], [-90, 760], [900, 1350], [-40, 1620], [600, 1780], [320, -80]].slice(0, n);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{spots.map(([x, y], i) => {
    const rot = (i * 47) % 360 + f * (i % 2 ? 0.25 : -0.2); const dy = Math.sin((f + i * 30) / 45) * 18;
    const st: React.CSSProperties = { position: 'absolute', left: x, top: y + dy, width: 300, height: 140, opacity, transform: `rotate(${rot}deg)`, filter: 'blur(1.5px)' };
    return src ? <Img key={i} src={staticFile(src)} style={{ ...st, height: 'auto' }} />
      : <div key={i} style={{ ...st, background: tint, borderRadius: 10, boxShadow: `inset 0 0 0 10px ${tint}, inset 0 0 0 13px rgba(255,255,255,.18)` }} />;
  })}</AbsoluteFill>;
};

// ---------- SHAPES / FRAMES ----------
// Dashed ring that draws itself (ref A: every hero image sits in one).
export const DashedRing: React.FC<{ at?: number; cx: number; cy: number; r: number; color?: string; dur?: number }> = ({ at = 0, cx, cy, r, color = T.ink, dur = 18 }) => {
  const f = useCurrentFrame(); const p = prog(f, at, dur); const id = `m${cx}${cy}${r}`;
  return <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs><mask id={id}><circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(120 ${cx} ${cy})`} /></mask></defs>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={3.5} strokeDasharray="7 9" mask={`url(#${id})`} />
  </svg>;
};
// Image/cutout that slides+settles in, then drifts slowly (never static). from: direction it comes from.
export const Cutout: React.FC<{ src: string; at?: number; x: number; y: number; w: number; from?: 'left' | 'right' | 'bottom' | 'top' | 'scale'; rot?: number;
  circle?: boolean; filter?: string; shadow?: boolean; duo?: 'red' | 'mono' }> = ({ src, at = 0, x, y, w, from = 'right', rot = 0, circle, filter, shadow = true, duo }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 16, mass: 0.7 } });
  const off = (1 - s) * 700; const drift = interpolate(f - at, [0, 240], [1, 1.06], clamp);
  const tr = from === 'left' ? `translateX(${-off}px)` : from === 'right' ? `translateX(${off}px)` : from === 'bottom' ? `translateY(${off}px)` : from === 'top' ? `translateY(${-off}px)` : `scale(${0.6 + 0.4 * s})`;
  const duoF = duo === 'red' ? 'url(#duoRed)' : duo === 'mono' ? 'grayscale(1) contrast(1.15)' : '';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, s * 2), transform: `${tr} rotate(${rot * (1 - s * 0.3)}deg) scale(${drift})` }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><filter id="duoRed"><feColorMatrix type="matrix" values="0.20 0.40 0.08 0 0.32  0.29 0.57 0.11 0 -0.18  0.29 0.57 0.11 0 -0.16  0 0 0 1 0" /></filter></svg>
      <Img src={staticFile(src)} style={{ width: '100%', display: 'block', borderRadius: circle ? '50%' : 0, aspectRatio: circle ? '1' : undefined, objectFit: 'cover',
        filter: [duoF, shadow ? 'drop-shadow(0 30px 40px rgba(0,0,0,.28))' : '', filter ?? ''].join(' ') }} />
    </div>
  );
};
// Big black arrow swoosh crossing the frame (ref A transition into "Growth needs").
export const SwooshArrow: React.FC<{ at?: number; color?: string }> = ({ at = 0, color = T.ink }) => {
  const f = useCurrentFrame(); const p = prog(f, at, 14);
  const arrow = (k: number) => <svg viewBox="0 0 200 200" width={520} height={520} style={{ position: 'absolute', left: k ? 650 + (1 - p) * 500 : -170 - (1 - p) * 500, top: k ? 1520 + (1 - p) * 500 : -120 - (1 - p) * 500,
    transform: `rotate(${k ? 0 : 180}deg)`, filter: `blur(${(1 - p) * 14}px) drop-shadow(0 20px 30px rgba(0,0,0,.35))` }}>
    <path d="M30 170 L120 80 L95 55 L180 20 L145 105 L120 80" fill="none" stroke={color} strokeWidth={34} strokeLinejoin="miter" /></svg>;
  return <AbsoluteFill>{arrow(0)}{arrow(1)}</AbsoluteFill>;
};
// Red starburst badge (ref B).
export const Burst: React.FC<{ at?: number; x: number; y: number; size?: number; color?: string }> = ({ at = 0, x, y, size = 170, color = T.red }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 9 } });
  const pts = Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 0.78 : 1; const a = (i / 32) * Math.PI * 2; return `${50 + 50 * r * Math.cos(a)},${50 + 50 * r * Math.sin(a)}`; }).join(' ');
  return <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${f * 1.2}deg)`, filter: 'drop-shadow(0 0 30px rgba(228,2,2,.55))' }}>
    <polygon points={pts} fill={color} /></svg>;
};
// White rounded icon tiles popping in sequence with red glow (ref B: cursor / like / eye).
const ICONS: Record<string, string> = {
  cursor: 'M30 18 L30 78 L44 64 L54 86 L64 81 L54 60 L74 60 Z',
  heart: 'M50 82 C20 60 14 44 22 32 C30 20 46 22 50 36 C54 22 70 20 78 32 C86 44 80 60 50 82 Z',
  eye: 'M10 50 C28 22 72 22 90 50 C72 78 28 78 10 50 Z M50 36 A14 14 0 1 0 50.1 36 Z',
  play: 'M34 24 L78 50 L34 76 Z', check: 'M22 52 L42 72 L80 30', star: 'M50 14 L60 40 L88 40 L65 57 L74 84 L50 67 L26 84 L35 57 L12 40 L40 40 Z',
  ball: 'M50 14 A36 36 0 1 0 50.1 14 Z M50 34 L64 44 L59 61 L41 61 L36 44 Z',
};
export const IconTiles: React.FC<{ icons: string[]; at?: number; x: number; y: number; size?: number; gap?: number; color?: string; stagger?: number }> = ({ icons, at = 0, x, y, size = 160, gap = 34, color = T.red, stagger = 5 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>{icons.map((k, i) => {
    const s = spring({ frame: f - at - i * stagger, fps, config: { damping: 10, mass: 0.6 } });
    return <div key={k + i} style={{ width: size, height: size, borderRadius: size * 0.16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${s}) translateY(${(1 - s) * 40}px)`, boxShadow: `0 0 ${40 * s}px rgba(228,2,2,.6), inset 0 0 0 4px ${color}` }}>
      <svg viewBox="0 0 100 100" width={size * 0.6} height={size * 0.6}><path d={ICONS[k] ?? ICONS.star} fill={k === 'check' ? 'none' : 'none'} stroke={color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" fillRule="evenodd" /></svg>
    </div>;
  })}</div>;
};

// ---------- DATA ----------
export const Counter: React.FC<{ from?: number; to: number; at?: number; dur?: number; prefix?: string; suffix?: string; size?: number; color?: string; font?: string }> = ({ from = 0, to, at = 0, dur = 30, prefix = '', suffix = '', size = 130, color = T.white, font = F.sans }) => {
  const f = useCurrentFrame(); const v = interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <span style={{ fontFamily: font, fontWeight: 800, fontSize: size, color, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{prefix}{Math.round(v).toLocaleString('en-US')}{suffix}</span>;
};
// Red card with a line chart that draws (down = loss, up = growth) + counter above it (ref B "$29 → $1,000").
export const ChartCard: React.FC<{ at?: number; x: number; y: number; w?: number; to: number; prefix?: string; dir?: 'down' | 'up'; bg?: string; label?: string }> = ({ at = 0, x, y, w = 560, to, prefix = '$', dir = 'down', bg = T.red, label }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 14 } }); const p = prog(f, at + 6, 40, Easing.inOut(Easing.cubic));
  const pts = dir === 'down' ? [[8, 12], [22, 30], [34, 26], [48, 52], [60, 46], [74, 74], [92, 88]] : [[8, 88], [22, 70], [34, 74], [48, 48], [60, 54], [74, 26], [92, 10]];
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `scale(${0.85 + 0.15 * s})`, opacity: s }}>
    <div style={{ textAlign: 'center', marginBottom: 18 }}><Counter to={to} at={at} dur={44} prefix={prefix} size={w * 0.2} />{label && <div style={{ fontFamily: F.sans, color: '#fff', fontSize: 40, fontStyle: 'italic' }}>{label}</div>}</div>
    <div style={{ width: w, height: w, borderRadius: w * 0.07, background: bg, boxShadow: '0 0 0 6px rgba(255,255,255,.9), 0 40px 80px rgba(0,0,0,.5)', overflow: 'hidden', position: 'relative',
      backgroundImage: 'linear-gradient(rgba(255,255,255,.22) 2px, transparent 2px)', backgroundSize: `100% ${w / 8}px` }}>
      <svg viewBox="0 0 100 100" width={w} height={w} style={{ position: 'absolute' }}><polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={2.2}
        strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /></svg>
    </div>
  </div>;
};
// Vertical flow: node → line draws → boxed node → … (ref B "show proof → Results → Testimonials").
export const Flow: React.FC<{ nodes: { t: string; box?: boolean; color?: string; size?: number }[]; at?: number; x: number; y: number; step?: number }> = ({ nodes, at = 0, x, y, step = 14 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 300, top: y, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>{nodes.map((n, i) => {
    const a = at + i * step; const lp = prog(f, a - 6, 8);
    return <React.Fragment key={i}>
      {i > 0 && <div style={{ width: 4, height: 90 * lp, marginBottom: 90 * (1 - lp), background: '#ddd' }} />}
      <div style={{ padding: n.box ? '8px 26px' : 0, border: n.box ? `4px solid ${T.red}` : 'none', borderRadius: 10, opacity: prog(f, a, 6) }}>
        <TypeOn text={n.t} at={a} size={n.size ?? 64} color={n.color ?? '#fff'} weight={700} /></div>
    </React.Fragment>;
  })}</div>;
};

// ---------- UI MOCKUPS (built in code: always crisp, easy to localize) ----------
export const Phone: React.FC<{ x: number; y: number; w?: number; at?: number; tilt?: number; dark?: boolean; glow?: boolean; children?: React.ReactNode }> = ({ x, y, w = 470, at = 0, tilt = 0, dark, glow, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 15, mass: 0.8 } });
  const float = Math.sin((f - at) / 22) * 6;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: w * 2.05, borderRadius: w * 0.14, background: dark ? '#0d0d0d' : '#fff', border: `${w * 0.028}px solid #0a0a0a`,
    boxShadow: `0 50px 90px rgba(0,0,0,.45)${glow ? ', 0 0 60px rgba(255,255,255,.25)' : ''}`, overflow: 'hidden', opacity: Math.min(1, s * 1.6),
    transform: `perspective(1600px) translateY(${(1 - s) * 260 + float}px) rotateY(${tilt * (1 - s * 0.4)}deg) rotateX(${(1 - s) * 18}deg) scale(${0.9 + 0.1 * s})` }}>
    <div style={{ position: 'absolute', top: w * 0.025, left: '50%', width: w * 0.3, height: w * 0.065, marginLeft: -w * 0.15, borderRadius: 99, background: '#0a0a0a', zIndex: 5 }} />
    <div style={{ position: 'absolute', inset: 0, paddingTop: w * 0.12 }}>{children}</div>
  </div>;
};
// Instagram-like profile that BUILDS itself as `p` goes 0→1 (empty profile → finished profile). Use inside <Phone>.
export const IgProfile: React.FC<{ at?: number; dur?: number; w?: number; dark?: boolean; name?: string; cells?: string[] }> = ({ at = 0, dur = 50, w = 470, dark, name = 'base.foot', cells }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [at, at + dur], [0, 1], clamp);
  const on = (t: number) => ({ opacity: interpolate(p, [t, t + 0.08], [0, 1], clamp), transform: `translateY(${interpolate(p, [t, t + 0.08], [12, 0], clamp)}px)` });
  const fg = dark ? '#fff' : '#111'; const sub = dark ? '#333' : '#e6e6e6'; const u = w / 470;
  const grid = cells ?? ['#c62828', '#222', '#f2f2f2', '#9e9e9e', '#e53935', '#111', '#ef9a9a', '#424242', '#b71c1c'];
  return <div style={{ padding: `0 ${22 * u}px`, fontFamily: F.sans, color: fg }}>
    <div style={{ ...on(0), fontWeight: 700, fontSize: 24 * u, marginBottom: 18 * u }}>‹ &nbsp;{name}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26 * u, ...on(0.08) }}>
      <div style={{ width: 96 * u, height: 96 * u, borderRadius: '50%', background: `conic-gradient(${T.red}, #ff9800, ${T.red})`, padding: 5 * u }}><div style={{ width: '100%', height: '100%', borderRadius: '50%', background: dark ? '#222' : '#ddd', border: `4px solid ${dark ? '#0d0d0d' : '#fff'}` }} /></div>
      {[['465', 'posts'], ['12k', 'followers'], ['38', 'following']].map(([a, b], i) => <div key={b} style={{ textAlign: 'center', ...on(0.12 + i * 0.04) }}><div style={{ fontWeight: 800, fontSize: 24 * u }}>{a}</div><div style={{ fontSize: 15 * u }}>{b}</div></div>)}
    </div>
    {[0.7, 0.9, 0.55].map((wd, i) => <div key={i} style={{ height: 11 * u, width: `${wd * 100}%`, background: sub, borderRadius: 6, marginTop: 12 * u, ...on(0.25 + i * 0.05) }} />)}
    <div style={{ display: 'flex', gap: 10 * u, marginTop: 20 * u, ...on(0.42) }}><div style={{ flex: 1, height: 38 * u, borderRadius: 9, background: '#4f5bd5' }} /><div style={{ flex: 1, height: 38 * u, borderRadius: 9, background: sub }} /></div>
    <div style={{ display: 'flex', gap: 22 * u, marginTop: 20 * u }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 62 * u, height: 62 * u, borderRadius: '50%', border: `3px solid ${sub}`, background: i % 2 ? T.red : (dark ? '#222' : '#f3f3f3'), ...on(0.5 + i * 0.04) }} />)}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, marginTop: 24 * u, marginLeft: -22 * u, marginRight: -22 * u }}>
      {grid.map((c, i) => { const t = 0.66 + i * 0.035; const k = interpolate(p, [t, t + 0.06], [0, 1], clamp); return <div key={i} style={{ aspectRatio: '1', background: c, transform: `scale(${0.6 + 0.4 * k})`, opacity: k }} />; })}
    </div>
  </div>;
};
// Pointer that glides between points and taps (ripple). pts: [{x,y,at}] ; taps: frame numbers.
export const Cursor: React.FC<{ pts: { x: number; y: number; at: number }[]; taps?: number[]; size?: number }> = ({ pts, taps = [], size = 90 }) => {
  const f = useCurrentFrame();
  const i = Math.max(0, pts.findIndex((q, k) => f < (pts[k + 1]?.at ?? Infinity)));
  const a = pts[i], b = pts[i + 1] ?? a; const k = b === a ? 0 : prog(f, a.at, b.at - a.at, Easing.inOut(Easing.cubic));
  const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
  const tap = taps.map((t) => f - t).find((d) => d >= 0 && d < 14);
  const show = prog(f, pts[0].at - 6, 6);
  return <div style={{ position: 'absolute', left: x, top: y, opacity: show }}>
    {tap !== undefined && <div style={{ position: 'absolute', left: -60, top: -60, width: 120, height: 120, borderRadius: '50%', border: '5px solid rgba(255,255,255,.9)', transform: `scale(${0.3 + tap / 10})`, opacity: 1 - tap / 14 }} />}
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: `scale(${tap !== undefined && tap < 5 ? 0.85 : 1})`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.4))' }}>
      <path d={ICONS.cursor} fill="#fff" stroke="#111" strokeWidth={4} strokeLinejoin="round" /></svg>
  </div>;
};

// ---------- TRANSITIONS / CAMERA ----------
// Scene wrapper: enter/exit + slow camera push. Put one per <Series.Sequence>.
export const Scene: React.FC<{ dur: number; enter?: 'cut' | 'fade' | 'blur' | 'push' | 'iris'; exit?: 'cut' | 'fade' | 'blur' | 'push' | 'iris'; push?: number; children: React.ReactNode }> = ({ dur, enter = 'cut', exit = 'cut', push = 1.04, children }) => {
  const f = useCurrentFrame();
  const i = prog(f, 0, 8); const o = prog(f, dur - 8, 8, EASE_IN);
  let st: React.CSSProperties = { transform: `scale(${interpolate(f, [0, dur], [1, push])})` };
  const fx: string[] = [];
  if (enter === 'fade') st.opacity = i; if (enter === 'blur') { st.opacity = i; fx.push(`blur(${(1 - i) * 30}px)`); }
  if (enter === 'push') st.transform += ` translateX(${(1 - i) * 100}%)`;
  if (exit === 'fade') st.opacity = (st.opacity as number ?? 1) * (1 - o); if (exit === 'blur') { st.opacity = 1 - o; fx.push(`blur(${o * 30}px)`); }
  if (exit === 'push') st.transform += ` translateX(${-o * 100}%)`;
  if (fx.length) st.filter = fx.join(' ');
  const iris = enter === 'iris' ? 1 - i : exit === 'iris' ? o : 0;
  return <AbsoluteFill style={{ overflow: 'hidden' }}><AbsoluteFill style={st}>{children}</AbsoluteFill>{iris > 0 && <Iris k={iris} />}</AbsoluteFill>;
};
// Elliptical iris to black (k: 0 open → 1 closed). Ref B ends + mid "spotlight" moments (use k≈0.45 as a spotlight).
export const Iris: React.FC<{ k: number; color?: string }> = ({ k, color = '#000' }) => {
  const r = interpolate(k, [0, 1], [130, 0.5]);
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse ${r * 0.62}% ${r}% at 50% 50%, transparent 55%, ${color} 100%)` }} />;
};
// Focus pull: blur + darken the layer under an overlay statement (ref B "We fix 5 THINGS").
export const FocusPull: React.FC<{ at: number; amount?: number; children: React.ReactNode }> = ({ at, amount = 18, children }) => {
  const f = useCurrentFrame(); const p = prog(f, at, 10);
  return <AbsoluteFill><AbsoluteFill style={{ filter: `blur(${p * amount}px) brightness(${1 - p * 0.35})` }}>{children}</AbsoluteFill><Iris k={p * 0.45} /></AbsoluteFill>;
};

// ---------- CTV FORMAT PIECES (the owner's own ads) ----------
const TORN = 'polygon(0 6%,4% 0,12% 5%,22% 1%,33% 6%,45% 0,57% 5%,70% 1%,82% 6%,93% 0,100% 5%,98% 50%,100% 95%,90% 100%,78% 95%,66% 100%,54% 95%,42% 100%,30% 95%,18% 100%,7% 95%,0 100%,2% 50%)';
export const TornLabel: React.FC<{ text: string; y: number; at?: number; size?: number }> = ({ text, y, at = 0, size = 56 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 11, mass: 0.7 } });
  return <div style={{ position: 'absolute', top: y, left: 70, right: 70, display: 'flex', justifyContent: 'center', transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-6, -1])}deg)` }}>
    <div style={{ background: T.baseRed, color: '#fff', fontFamily: F.heavy, fontWeight: 900, fontSize: size, lineHeight: 1.05, textAlign: 'center', padding: '26px 44px', textTransform: 'uppercase',
      boxShadow: '0 0 0 9px #f4f4f4, 0 18px 40px rgba(0,0,0,.4)', clipPath: TORN }}>{text}</div></div>;
};
// Facebook-style comment bubble the avatar "replies to" (CTV hook format).
export const CommentCard: React.FC<{ name: string; text: string; y: number; at?: number; meta?: string }> = ({ name, text, y, at = 0, meta = "J'aime · Répondre · 2 h" }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 14 } });
  return <div style={{ position: 'absolute', top: y, left: 40, right: 40, background: '#fff', borderRadius: 26, padding: '26px 30px', display: 'flex', gap: 22, fontFamily: F.sans,
    boxShadow: '0 20px 50px rgba(0,0,0,.35)', transform: `translateY(${(1 - s) * 60}px) scale(${0.9 + 0.1 * s})`, opacity: s }}>
    <div style={{ width: 74, height: 74, borderRadius: '50%', background: '#d9dde3', flexShrink: 0 }} />
    <div><div style={{ fontWeight: 700, fontSize: 32, color: '#1c2b5a' }}>{name}</div><div style={{ fontSize: 34, color: '#111', lineHeight: 1.25, marginTop: 4 }}>{text}</div>
      <div style={{ fontSize: 26, color: '#65676b', marginTop: 10, fontWeight: 600 }}>{meta}</div></div></div>;
};
// News-article card (CTV "notícia" format): photo + red rule + condensed uppercase headline + meta.
export const NewsCard: React.FC<{ img: string; headline: string; meta: string; at?: number; y?: number }> = ({ img, headline, meta, at = 0, y = 70 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 16 } });
  return <div style={{ position: 'absolute', top: y, left: 40, right: 40, background: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,.15)', transform: `translateY(${(1 - s) * -80}px)`, opacity: s }}>
    <Img src={staticFile(img)} style={{ width: '100%', height: 520, objectFit: 'cover', display: 'block' }} />
    <div style={{ padding: '34px 44px 40px' }}><div style={{ height: 6, width: `${prog(f, at + 8, 14) * 100}%`, background: '#E4572E', marginBottom: 26 }} />
      <div style={{ fontFamily: F.heavy, fontWeight: 800, fontSize: 60, lineHeight: 1.05, letterSpacing: '-0.01em', color: '#222', textTransform: 'uppercase' }}>{headline}</div>
      <div style={{ fontFamily: F.sans, fontSize: 26, color: '#9a9a9a', marginTop: 22, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{meta}</div></div></div>;
};
export const Broll: React.FC<{ src: string; top?: number; h?: number }> = ({ src, top = 0, h = 1920 }) => (
  <div style={{ position: 'absolute', top, left: 0, width: 1080, height: h, overflow: 'hidden' }}><OffthreadVideo muted src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
);

// ---------- END CARD ----------
export const EndCard: React.FC<{ name: string; tagline: string; accentWord?: string; cta?: string; at?: number; logo?: React.ReactNode }> = ({ name, tagline, accentWord, cta = 'FOLLOW', at = 0, logo }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = spring({ frame: f - at, fps, config: { damping: 10 } }); const ring = prog(f, at + 10, 16);
  const tg = accentWord ? tagline.replace(accentWord, '').trimEnd() : tagline;
  return <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
    <div style={{ background: T.red, color: '#fff', fontFamily: F.sans, fontWeight: 800, fontSize: 44, padding: '14px 40px', borderRadius: 10, transform: `scale(${s}) skewX(-6deg)`, boxShadow: '0 12px 30px rgba(228,2,2,.35)', marginBottom: 50 }}>{cta}</div>
    <div style={{ position: 'relative', width: 250, height: 250, borderRadius: '50%', background: T.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${spring({ frame: f - at - 4, fps, config: { damping: 12 } })})` }}>
      {logo}<div style={{ position: 'absolute', inset: -70, borderRadius: '50%', background: 'rgba(228,2,2,.25)', transform: `scale(${ring})`, opacity: 1 - ring }} /></div>
    <div style={{ marginTop: 44 }}><TypeOn text={name} at={at + 10} size={96} weight={800} /></div>
    <div style={{ marginTop: 14 }}><TypeOn text={tg + ' '} at={at + 22} size={46} weight={400} color="#333" />{accentWord && <TypeOn text={accentWord} at={at + 22 + tg.length * 1.3} size={46} weight={700} color={T.red} />}</div>
  </AbsoluteFill>;
};
