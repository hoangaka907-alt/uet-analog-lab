import type { NodeSignal, SimulationContext } from '../../types/lab';
import {
  bitToSignal,
  isDigitalPowered,
  readDigitalOrAfgSignal,
  readLogicBit,
} from '../digitalUtils';

export function solveDM205(ctx: SimulationContext): Record<string, NodeSignal> {
  const { mainPower, netlist, railVoltages, afgSignals } = ctx;
  const out: Record<string, NodeSignal> = {};

  // =========================================================================
  // D5-1: MULTIPLEXER (A: 2:1, B: 74LS157 4-bit 2:1, C: 74LS251 8:1)
  // =========================================================================
  if (isDigitalPowered('d5_1:+5V', netlist, railVoltages, mainPower)) {
    // D5-1A: 2:1 MUX using 74LS00
    const a = readLogicBit('d5_1:A_IN', netlist, railVoltages);
    const b = readLogicBit('d5_1:B_IN', netlist, railVoltages);
    const s = readLogicBit('d5_1:S_IN', netlist, railVoltages);
    out['d5_1:Y_21'] = bitToSignal(s === 0 ? a : b);

    // D5-1B: 74LS157 Quad 2:1 MUX (G_bar active LOW, S selects A when 0, B when 1)
    const gBar = readLogicBit('d5_1:G_157', netlist, railVoltages, 0);
    const s157 = readLogicBit('d5_1:S_157', netlist, railVoltages, 0);
    for (let ch = 1; ch <= 4; ch++) {
      if (gBar === 1) {
        out[`d5_1:${ch}Y`] = bitToSignal(0);
      } else {
        const srcPin = s157 === 0 ? `d5_1:${ch}A` : `d5_1:${ch}B`;
        const sig = readDigitalOrAfgSignal(srcPin, netlist, railVoltages, afgSignals);
        out[`d5_1:${ch}Y`] = sig ?? bitToSignal(0);
      }
    }

    // D5-1C: 74LS251 8:1 MUX (EN_bar active LOW)
    const enBar = readLogicBit('d5_1:EN_251', netlist, railVoltages, 0);
    const addr =
      readLogicBit('d5_1:A_251', netlist, railVoltages) +
      (readLogicBit('d5_1:B_251', netlist, railVoltages) << 1) +
      (readLogicBit('d5_1:C_251', netlist, railVoltages) << 2);
    if (enBar === 1) {
      out['d5_1:Y_251'] = bitToSignal(0);
      out['d5_1:Yn_251'] = bitToSignal(1);
    } else {
      const sig = readDigitalOrAfgSignal(`d5_1:D${addr}`, netlist, railVoltages, afgSignals);
      if (sig && (sig.acPeak ?? 0) > 0.1) {
        out['d5_1:Y_251'] = sig;
        out['d5_1:Yn_251'] = {
          dc: 5 - sig.dc,
          acPeak: sig.acPeak,
          frequency: sig.frequency,
          waveform: (t) => 5 - (sig.waveform ? sig.waveform(t) : sig.dc),
        };
      } else {
        const dBit = sig && sig.dc >= 2.2 ? 1 : 0;
        out['d5_1:Y_251'] = bitToSignal(dBit);
        out['d5_1:Yn_251'] = bitToSignal((dBit ^ 1) as 0 | 1);
      }
    }
  }

  // =========================================================================
  // D5-2: DEMULTIPLEXER (A: 1:2, B: 74LS155 Dual 2:4)
  // =========================================================================
  if (isDigitalPowered('d5_2:+5V', netlist, railVoltages, mainPower)) {
    // D5-2A: 1:2 DMUX (74LS04 + 74LS00)
    const aDmux = readLogicBit('d5_2:A_12', netlist, railVoltages);
    const sDmux = readLogicBit('d5_2:S_12', netlist, railVoltages);
    // Active NAND outputs: Y1 = !(A & !S), Y2 = !(A & S) -> or positive logic in table D5-4
    // Per PDF D5-2a (74LS00 NAND): Y1 = ~(A & S), Y2 = ~(A & ~S)
    out['d5_2:Y1_12'] = bitToSignal((aDmux & sDmux ? 0 : 1) as 0 | 1);
    out['d5_2:Y2_12'] = bitToSignal((aDmux & (sDmux ^ 1) ? 0 : 1) as 0 | 1);

    // D5-2B: 74LS155 Dual 2:4 (active LOW outputs!)
    const sel =
      readLogicBit('d5_2:A_155', netlist, railVoltages) +
      (readLogicBit('d5_2:B_155', netlist, railVoltages) << 1);
    const g1Bar = readLogicBit('d5_2:1G', netlist, railVoltages, 0);
    const c1 = readLogicBit('d5_2:1C', netlist, railVoltages, 1); // active HIGH data
    const g2Bar = readLogicBit('d5_2:2G', netlist, railVoltages, 0);
    const c2Bar = readLogicBit('d5_2:2C', netlist, railVoltages, 0); // active LOW data

    for (let i = 0; i < 4; i++) {
      const en1 = g1Bar === 0 && c1 === 1 && sel === i;
      out[`d5_2:1Y${i}`] = bitToSignal(en1 ? 0 : 1);

      const en2 = g2Bar === 0 && c2Bar === 0 && sel === i;
      out[`d5_2:2Y${i}`] = bitToSignal(en2 ? 0 : 1);
    }
  }

  // =========================================================================
  // D5-3: SWITCH ANALOG (CD4051 8-1)
  // =========================================================================
  if (isDigitalPowered('d5_3:+5V', netlist, railVoltages, mainPower)) {
    const eBar = readLogicBit('d5_3:E', netlist, railVoltages, 0);
    const addr =
      readLogicBit('d5_3:A0', netlist, railVoltages) +
      (readLogicBit('d5_3:A1', netlist, railVoltages) << 1) +
      (readLogicBit('d5_3:A2', netlist, railVoltages) << 2);
    const zSig = readDigitalOrAfgSignal('d5_3:Z', netlist, railVoltages, afgSignals);

    for (let i = 0; i < 8; i++) {
      if (eBar === 0 && addr === i && zSig) {
        out[`d5_3:Y${i}`] = zSig;
      } else {
        out[`d5_3:Y${i}`] = bitToSignal(0);
      }
    }
  }

  return out;
}
