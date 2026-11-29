// CANAL_D · SETS compartilhados (longo hz-dinheiro) · tipos, posições e luz.
// Cada set vive num "lote" do eixo x: origem = [SET_X * índice, 0, 0]. O mundo (HzSetsWorld) liga só o set onde a câmera está.
// Índices fixos (não mude: os capítulos dependem deles). Sets próprios de capítulo: use índices >= 10.
import * as THREE from "three";
import type { StageDesc } from "../../stage";
import { GRADE_DAY, GRADE_NIGHT, GRADE_ROOM } from "../../../videos/annie-taylor/grades";
import type { GradeParams } from "../../post/grade";

export type V3 = [number, number, number];
export const SET_X = 1600;
export const SET = { quarto: 0, celular: 1, rua: 2, padaria: 3, agencia: 4, casa: 5 } as const;
export type SetName = keyof typeof SET;
/** origem (canto 0,0,0) do set no mundo */
export const setO = (i: number): V3 => [SET_X * i, 0, 0];
/** ponto relativo ao set -> absoluto */
export const rel = (i: number, p: V3): V3 => [SET_X * i + p[0], p[1], p[2]];

/** câmera-base sugerida (absoluta) */
export type HzCam = { pos: V3; look: V3; fov: number; nota: string };
export const cam = (i: number, pos: V3, look: V3, fov: number, nota: string): HzCam => ({ pos: rel(i, pos), look: rel(i, look), fov, nota });

/** luz do set (aplicada no TONE a cada quadro pelo HzSetsWorld) */
export type HzLight = { lit: V3; shade: V3; sat: number; lift: V3; bg: string; sun: V3; grade: GradeParams; cards: number };
export const LIGHT = {
  noite: { lit: [0.95, 0.86, 0.8], shade: [0.26, 0.3, 0.55], sat: 1.05, lift: [0.02, 0.02, 0.06], bg: "#141838", sun: [0.55, 1, -2.6], grade: GRADE_NIGHT, cards: 0.92 },  // quarto à noite (abajur)
  celular: { lit: [1.25, 1.3, 1.45], shade: [0.42, 0.42, 0.72], sat: 1.1, lift: [0.03, 0.03, 0.08], bg: "#0c0f2e", sun: [-30, 40, 30], grade: GRADE_NIGHT, cards: 1 },
  dia: { lit: [1.5, 1.42, 1.3], shade: [0.5, 0.52, 0.68], sat: 1.08, lift: [0.02, 0.02, 0.04], bg: "#8ec4ec", sun: [-30, 40, 30], grade: GRADE_DAY, cards: 1 },          // rua
  interior: { lit: [1.38, 1.3, 1.16], shade: [0.46, 0.46, 0.62], sat: 1.06, lift: [0.03, 0.025, 0.03], bg: "#e9dcc4", sun: [-6, 12, 8], grade: GRADE_ROOM, cards: 1 },   // padaria / casa
  agencia: { lit: [1.2, 1.22, 1.26], shade: [0.42, 0.48, 0.66], sat: 1.08, lift: [0.02, 0.03, 0.05], bg: "#cfe0ea", sun: [-6, 12, 8], grade: GRADE_DAY, cards: 1 },        // banco (luz fria)
} satisfies Record<string, HzLight>;

/** o que cada set constrói */
export type HzSet = {
  name: string; group: THREE.Group; light: HzLight;
  /** objeto que segue a câmera (céu) */
  follow?: THREE.Object3D;
  /** animação do set (letreiro, ônibus, pilha de dinheiro...) */
  tick?: (d: HzDesc, f: number, cam: THREE.PerspectiveCamera) => void;
  /** sombras dos cartões: ignore cartões com z < shadowMinZ (atrás de vidro) */
  shadowMinZ?: number;
};
/** StageDesc + controles dos sets (todos opcionais) */
export type HzDesc = StageDesc & {
  pile?: number;      // celular: altura da pilha de dinheiro (m)
  heap?: number;      // celular/rua: 0..1 montanha de dinheiro principal
  city?: number;      // rua/celular: 0..1 montanhas da cidade inteira
  dim?: number;       // 0..1 escurece (noite chegando, susto)
  clock?: [string, string]; // rua: relógio digital (hora, temperatura)
  noShadow?: string[];     // slots sem sombra
  lamp?: number;      // quarto: abajur 0..1 (1 = aceso)
  tela?: number;      // casa: brilho da TV 0..1
  camSeg?: number;    // agência: giro da câmera de segurança (graus; 0 = olha o salão, -45 = a mesa do gerente)
  porta?: number;     // casa: 0..1 sombra de juba no vidro da porta (Leão chegando)
};
export const GRADES = { GRADE_DAY, GRADE_NIGHT, GRADE_ROOM };
