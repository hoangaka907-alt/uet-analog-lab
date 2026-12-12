import type { NodeSignal, SimulationContext } from '../../types/lab';
import { bitToSignal, isDigitalPowered, readLogicBit } from '../digitalUtils';

export function solveDM206(ctx: SimulationContext): Record<string, NodeSignal> {
  const { mainPower, netlist, boardState, railVoltages } = ctx;
  const mem = boardState.memory ?? {};
  const out: Record<string, NodeSignal> = {};

  // D6-1: Bistable (A: BJT, B: 74LS04, C: 74LS02 NOR RS, D: 74LS00 NAND RS)
  if (isDigitalPowered('d6_1:+5V', netlist, railVoltages, mainPower)) {
    const qA = (mem['d6_1:A_Q'] ?? 1) as 0 | 1;
    out['d6_1:A_Q'] = bitToSignal(qA);
    out['d6_1:A_Qn'] = bitToSignal((qA ^ 1) as 0 | 1);

    const qB = (mem['d6_1:B_Q'] ?? 1) as 0 | 1;
    out['d6_1:B_Q'] = bitToSignal(qB);
    out['d6_1:B_Qn'] = bitToSignal((qB ^ 1) as 0 | 1);

    // NOR RS Latch (active HIGH R, S)
    const rNor = readLogicBit('d6_1:C_R', netlist, railVoltages);
    const sNor = readLogicBit('d6_1:C_S', netlist, railVoltages);
    let qNor = (mem['d6_1:C_Q'] ?? 0) as 0 | 1;
    let qnNor = (qNor ^ 1) as 0 | 1;
    if (sNor === 1 && rNor === 1) {
      qNor = 0;
      qnNor = 0;
    } else if (sNor === 1) {
      qNor = 1;
      qnNor = 0;
    } else if (rNor === 1) {
      qNor = 0;
      qnNor = 1;
    }
    out['d6_1:C_Q'] = bitToSignal(qNor);
    out['d6_1:C_Qn'] = bitToSignal(qnNor);

    // NAND RS Latch (active LOW S_bar, R_bar)
    const sNand = readLogicBit('d6_1:D_Sbar', netlist, railVoltages, 1);
    const rNand = readLogicBit('d6_1:D_Rbar', netlist, railVoltages, 1);
    let qNand = (mem['d6_1:D_Q'] ?? 1) as 0 | 1;
    let qnNand = (qNand ^ 1) as 0 | 1;
    if (sNand === 0 && rNand === 0) {
      qNand = 1;
      qnNand = 1;
    } else if (sNand === 0) {
      qNand = 1;
      qnNand = 0;
    } else if (rNand === 1 && sNand === 1) {
      // hold
    } else if (rNand === 0) {
      qNand = 0;
      qnNand = 1;
    }
    out['d6_1:D_Q'] = bitToSignal(qNand);
    out['d6_1:D_Qn'] = bitToSignal(qnNand);
  }

  // D6-2: Clocked RS F-F
  if (isDigitalPowered('d6_2:+5V', netlist, railVoltages, mainPower)) {
    const q2 = (mem['d6_2:Q'] ?? 0) as 0 | 1;
    out['d6_2:Q'] = bitToSignal(q2);
    out['d6_2:Qn'] = bitToSignal((q2 ^ 1) as 0 | 1);
  }

  // D6-4: 74LS74 D F-F (Async PR_bar, CLR_bar override clock)
  if (isDigitalPowered('d6_4:+5V', netlist, railVoltages, mainPower)) {
    const prBar = readLogicBit('d6_4:PR', netlist, railVoltages, 1);
    const clrBar = readLogicBit('d6_4:CLR', netlist, railVoltages, 1);
    let q4 = (mem['d6_4:Q'] ?? 0) as 0 | 1;
    let qn4 = (q4 ^ 1) as 0 | 1;
    if (prBar === 0 && clrBar === 0) {
      q4 = 1;
      qn4 = 1;
    } else if (prBar === 0) {
      q4 = 1;
      qn4 = 0;
    } else if (clrBar === 0) {
      q4 = 0;
      qn4 = 1;
    }
    out['d6_4:Q'] = bitToSignal(q4);
    out['d6_4:Qn'] = bitToSignal(qn4);
  }

  // D6-6: 74LS374 8-bit Latch (OC active LOW)
  if (isDigitalPowered('d6_6:+5V', netlist, railVoltages, mainPower)) {
    const ocBar = readLogicBit('d6_6:OC', netlist, railVoltages, 0);
    for (let i = 1; i <= 8; i++) {
      if (ocBar === 1) {
        out[`d6_6:${i}Q`] = bitToSignal(0); // High-Z -> LED off
      } else {
        out[`d6_6:${i}Q`] = bitToSignal(((mem[`d6_6:${i}Q`] ?? 0) ? 1 : 0) as 0 | 1);
      }
    }
  }

  // D6-7: Shift Register (4-bit discrete + 8-bit 74LS166)
  if (isDigitalPowered('d6_7:+5V', netlist, railVoltages, mainPower)) {
    for (let i = 1; i <= 4; i++) {
      out[`d6_7:${i}Q`] = bitToSignal(((mem[`d6_7:${i}Q`] ?? 0) ? 1 : 0) as 0 | 1);
    }
    const clrBar = readLogicBit('d6_7:CLR', netlist, railVoltages, 1);
    const serOut = clrBar === 0 ? 0 : ((mem['d6_7:166_7'] ?? 0) ? 1 : 0);
    out['d6_7:SER_OUT'] = bitToSignal(serOut as 0 | 1);
  }

  return out;
}

export function pulseDM206(
  source: 'ds1' | 'ds2' | 'b1' | 'b2',
  ctx: SimulationContext
): Record<string, number> {
  const { netlist, boardState, railVoltages } = ctx;
  const nextMem: Record<string, number> = { ...(boardState.memory ?? {}) };

  if (source === 'b1') {
    nextMem['d6_1:A_Q'] = 0;
    nextMem['d6_1:B_Q'] = 0;
    return nextMem;
  }
  if (source === 'b2') {
    nextMem['d6_1:A_Q'] = 1;
    nextMem['d6_1:B_Q'] = 1;
    return nextMem;
  }

  const pulsePin = source === 'ds1' ? 'dtlab:DS1' : 'dtlab:DS2';

  // Clocked RS F-F (D6-2)
  if (netlist.connected('d6_2:C', pulsePin)) {
    const s = readLogicBit('d6_2:S', netlist, railVoltages);
    const r = readLogicBit('d6_2:R', netlist, railVoltages);
    if (s === 1 && r === 0) nextMem['d6_2:Q'] = 1;
    else if (s === 0 && r === 1) nextMem['d6_2:Q'] = 0;
  }

  // 74LS74 D F-F (D6-4)
  if (netlist.connected('d6_4:CLK', pulsePin)) {
    const pr = readLogicBit('d6_4:PR', netlist, railVoltages, 1);
    const clr = readLogicBit('d6_4:CLR', netlist, railVoltages, 1);
    if (pr === 1 && clr === 1) {
      nextMem['d6_4:Q'] = readLogicBit('d6_4:D', netlist, railVoltages);
    }
  }

  // 74LS374 Latch (D6-6)
  if (netlist.connected('d6_6:CK', pulsePin)) {
    for (let i = 1; i <= 8; i++) {
      nextMem[`d6_6:${i}Q`] = readLogicBit(`d6_6:${i}D`, netlist, railVoltages);
    }
  }

  // 4-bit Shift Register (D6-7)
  if (netlist.connected('d6_7:CK', pulsePin)) {
    const load = readLogicBit('d6_7:LOAD', netlist, railVoltages);
    if (load === 1) {
      for (let i = 1; i <= 4; i++) {
        nextMem[`d6_7:${i}Q`] = readLogicBit(`d6_7:${i}D`, netlist, railVoltages);
      }
    } else {
      const serIn = readLogicBit('d6_7:SER_IN', netlist, railVoltages);
      nextMem['d6_7:4Q'] = nextMem['d6_7:3Q'] ?? 0;
      nextMem['d6_7:3Q'] = nextMem['d6_7:2Q'] ?? 0;
      nextMem['d6_7:2Q'] = nextMem['d6_7:1Q'] ?? 0;
      nextMem['d6_7:1Q'] = serIn;
    }
  }

  // 74LS166 8-bit Shift Register (D6-7)
  if (netlist.connected('d6_7:CK166', pulsePin)) {
    const clrBar = readLogicBit('d6_7:CLR', netlist, railVoltages, 1);
    const cki = readLogicBit('d6_7:CKI', netlist, railVoltages, 0);
    const shLd = readLogicBit('d6_7:SH_LD', netlist, railVoltages, 1);
    if (clrBar === 0) {
      for (let i = 0; i < 8; i++) nextMem[`d6_7:166_${i}`] = 0;
    } else if (cki === 0) {
      if (shLd === 0) {
        const pins = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        pins.forEach((p, idx) => {
          nextMem[`d6_7:166_${idx}`] = readLogicBit(`d6_7:${p}`, netlist, railVoltages);
        });
      } else {
        const ser = readLogicBit('d6_7:SER_IN166', netlist, railVoltages);
        for (let i = 7; i >= 1; i--) {
          nextMem[`d6_7:166_${i}`] = nextMem[`d6_7:166_${i - 1}`] ?? 0;
        }
        nextMem['d6_7:166_0'] = ser;
      }
    }
  }

  return nextMem;
}
