import type { NodeSignal, SimulationContext } from '../../types/lab';
import { bitToSignal, isDigitalPowered, readLogicBit } from '../digitalUtils';

export function solveDM204(ctx: SimulationContext): Record<string, NodeSignal> {
  const { mainPower, netlist, railVoltages } = ctx;
  const out: Record<string, NodeSignal> = {};

  // D4-1: 2x Gated Full Adder
  if (isDigitalPowered('d4_1:+5V', netlist, railVoltages, mainPower)) {
    const x1 = readLogicBit('d4_1:X1', netlist, railVoltages);
    const y1 = readLogicBit('d4_1:Y1', netlist, railVoltages);
    const cin1 = readLogicBit('d4_1:Cin1', netlist, railVoltages);
    const sum1 = (x1 ^ y1 ^ cin1) as 0 | 1;
    const cout1 = ((x1 & y1) | (cin1 & (x1 ^ y1))) as 0 | 1;

    out['d4_1:S1'] = bitToSignal(sum1);
    out['d4_1:Cout1'] = bitToSignal(cout1);

    const x2 = readLogicBit('d4_1:X2', netlist, railVoltages);
    const y2 = readLogicBit('d4_1:Y2', netlist, railVoltages);
    // Cin2 can be wired from Cout1 directly
    const cin2 = netlist.connected('d4_1:Cin2', 'd4_1:Cout1')
      ? cout1
      : readLogicBit('d4_1:Cin2', netlist, railVoltages);
    const sum2 = (x2 ^ y2 ^ cin2) as 0 | 1;
    const cout2 = ((x2 & y2) | (cin2 & (x2 ^ y2))) as 0 | 1;

    out['d4_1:S2'] = bitToSignal(sum2);
    out['d4_1:Cout2'] = bitToSignal(cout2);
  }

  // D4-2: Gated Subtractor
  if (isDigitalPowered('d4_2:+5V', netlist, railVoltages, mainPower)) {
    const x = readLogicBit('d4_2:X1', netlist, railVoltages);
    const y = readLogicBit('d4_2:Y1', netlist, railVoltages);
    const bin = readLogicBit('d4_2:Bin', netlist, railVoltages);
    const diff = (x ^ y ^ bin) as 0 | 1;
    const bout = (((x ^ 1) & y) | ((x ^ 1) & bin) | (y & bin)) as 0 | 1;
    out['d4_2:D'] = bitToSignal(diff);
    out['d4_2:Bout'] = bitToSignal(bout);
  }

  // D4-3: 4-bit IC Adder/Subtractor (74LS83 + 74LS86)
  if (isDigitalPowered('d4_3:+5V', netlist, railVoltages, mainPower)) {
    const cin = readLogicBit('d4_3:Cin', netlist, railVoltages);
    const a =
      readLogicBit('d4_3:A0', netlist, railVoltages) +
      (readLogicBit('d4_3:A1', netlist, railVoltages) << 1) +
      (readLogicBit('d4_3:A2', netlist, railVoltages) << 2) +
      (readLogicBit('d4_3:A3', netlist, railVoltages) << 3);

    const b0 = (readLogicBit('d4_3:B0', netlist, railVoltages) ^ cin) as 0 | 1;
    const b1 = (readLogicBit('d4_3:B1', netlist, railVoltages) ^ cin) as 0 | 1;
    const b2 = (readLogicBit('d4_3:B2', netlist, railVoltages) ^ cin) as 0 | 1;
    const b3 = (readLogicBit('d4_3:B3', netlist, railVoltages) ^ cin) as 0 | 1;
    const bXor = b0 + (b1 << 1) + (b2 << 2) + (b3 << 3);

    const total = a + bXor + cin;
    out['d4_3:S0'] = bitToSignal(((total >> 0) & 1) as 0 | 1);
    out['d4_3:S1'] = bitToSignal(((total >> 1) & 1) as 0 | 1);
    out['d4_3:S2'] = bitToSignal(((total >> 2) & 1) as 0 | 1);
    out['d4_3:S3'] = bitToSignal(((total >> 3) & 1) as 0 | 1);
    out['d4_3:Cout'] = bitToSignal(((total >> 4) & 1) as 0 | 1);
  }

  return out;
}
