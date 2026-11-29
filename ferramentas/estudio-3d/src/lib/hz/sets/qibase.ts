// CANAL_D · sets do longo 002 (hz-qi, 17/11/2026): índices, luz e controles. Não mexe nos índices 0..5 do 001.
//   10 DENTRO DA CABEÇA · 11 BRASÍLIA · 12 TELÃO DO MUNDO   (registrados em BUILDERS: new HzSetsWorld() já liga os 3)
import { HzDesc, HzLight, GRADES } from "./base";

export const SET_QI = { cabeca: 10, brasilia: 11, telao: 12 } as const;

export const LIGHT_QI = {
  cabeca: { lit: [1.15, 1.22, 1.5], shade: [0.24, 0.28, 0.55], sat: 1.12, lift: [0.02, 0.02, 0.07], bg: "#070a1e", sun: [-20, 40, 20], grade: GRADES.GRADE_NIGHT, cards: 1 },   // cidade-biblioteca noturna
  brasilia: { lit: [1.4, 1.3, 1.16], shade: [0.46, 0.46, 0.62], sat: 1.05, lift: [0.03, 0.025, 0.03], bg: "#e8dcc8", sun: [-6, 12, 8], grade: GRADES.GRADE_ROOM, cards: 1 },  // sala de reunião
  telao: { lit: [1.08, 1.12, 1.35], shade: [0.3, 0.32, 0.58], sat: 1.1, lift: [0.02, 0.02, 0.06], bg: "#0a0c1c", sun: [0, 20, 30], grade: GRADES.GRADE_NIGHT, cards: 0.95 },    // salão escuro, luz do telão
} satisfies Record<string, HzLight>;

/** HzDesc + controles dos sets do 002 (todos opcionais). Passe no describe: `{ ...setDesc(...), mem: [...], ... } as QiDesc`. */
export type QiDesc = HzDesc & {
  // 10 · DENTRO DA CABEÇA
  mem?: Record<number, number>;     // brilho de cada cubo de lembrança (índice -> 0..1). Padrão 1 (aceso). Use CABECA.mem.<nome>
  memFall?: Record<number, number>; // 0..1: o cubo é empurrado pro lado, apaga e cai no escuro
  eqIn?: Record<number, number>;    // bloco de equação k (0..5): 0 = escondido no alto, 1 = pousado no lugar (CABECA.eqSlot[k])
  voce?: number;                    // 0..1: nível do tubo "VOCÊ" na praça (1 = 100 %)
  nome?: number;                    // 0..1: brilho do cubo central "HEROI" (Cap 5)
  cidade?: number;                  // 0..1: luz geral das janelas da biblioteca (Cap 4 apaga, Cap 5 reacende pela metade)
  // 11 · BRASÍLIA
  pastasVoam?: number;              // 0..1: pastas da mesa sobem e giram (canto 2 = confete)
  // 12 · TELÃO
  telaoLuz?: number;                // 0..1 brilho das janelinhas (padrão 1)
  aplauso?: number;                 // 0..1: rostos trocam pra feliz + papel picado caindo (sábado)
};
