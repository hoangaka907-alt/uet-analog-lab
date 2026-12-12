import type { NodeSignal, SimulationContext } from '../../types/lab';
import { bitToSignal, isDigitalPowered, readLogicBit } from '../digitalUtils';

// Bitmask for 7 segments: bit0=a, bit1=b, bit2=c, bit3=d, bit4=e, bit5=f, bit6=g
// 1 means segment is LIT
const BCD_7447_SEGMENTS: number[] = [
  0b0111111, // 0: a b c d e f
  0b0000110, // 1: b c
  0b1011011, // 2: a b d e g
  0b1001111, // 3: a b c d g
  0b1100110, // 4: b c f g
  0b1101101, // 5: a c d f g
  0b1111100, // 6: c d e f g (74LS47 style)
  0b0000111, // 7: a b c
  0b1111111, // 8: all
  0b1100111, // 9: a b c f g
  0b1011000, // 10
  0b1001100, // 11
  0b1100010, // 12
  0b1101001, // 13
  0b1111000, // 14
  0b0000000, // 15: blank
];

function decode7447Mask(bcd: number, lt: 0 | 1, rbi: 0 | 1, rbo: 0 | 1): number {
  if (rbo === 0) return 0; // Blanking forced
  if (lt === 0) return 0b1111111; // Lamp Test: all segments on
  if (bcd === 0 && rbi === 0) return 0; // Ripple blanking leading zero
  return BCD_7447_SEGMENTS[bcd & 0xf] ?? 0;
}

export function solveDM203(ctx: SimulationContext): Record<string, NodeSignal> {
  const signals: Record<string, NodeSignal> = {};
  if (!ctx.mainPower || ctx.netlist.shortCircuit.hasShort) return signals;

  const { netlist, railVoltages, boardState } = ctx;

  // ========== D3-1: DECODERS ==========
  if (isDigitalPowered('dm203:D1_VCC', netlist, railVoltages, ctx.mainPower)) {
    // 2-to-4 Active-High Decoder (74LS04 + 74LS11)
    const a2 = readLogicBit('dm203:D1_2_A', netlist, railVoltages, 0);
    const b2 = readLogicBit('dm203:D1_2_B', netlist, railVoltages, 0);
    const eBar = readLogicBit('dm203:D1_2_E', netlist, railVoltages, 0);
    const val2 = (b2 << 1) | a2;
    for (let i = 0; i < 4; i++) {
      signals[`dm203:D1_2_Y${i}`] = bitToSignal(eBar === 0 && val2 === i ? 1 : 0);
    }

    // 3-to-8 Active-Low Decoder (IC4 74LS138)
    const a3 = readLogicBit('dm203:D1_138_A', netlist, railVoltages, 0);
    const b3 = readLogicBit('dm203:D1_138_B', netlist, railVoltages, 0);
    const c3 = readLogicBit('dm203:D1_138_C', netlist, railVoltages, 0);
    const g1 = readLogicBit('dm203:D1_138_G1', netlist, railVoltages, 1);
    const g2a = readLogicBit('dm203:D1_138_G2A', netlist, railVoltages, 0);
    const g2b = readLogicBit('dm203:D1_138_G2B', netlist, railVoltages, 0);
    const en138 = g1 === 1 && g2a === 0 && g2b === 0;
    const val3 = (c3 << 2) | (b3 << 1) | a3;
    for (let i = 0; i < 8; i++) {
      signals[`dm203:D1_138_Y${i}`] = bitToSignal(en138 && val3 === i ? 0 : 1);
    }

    // BCD to 7-Segment (IC5 74LS47 + DS1)
    const a4 = readLogicBit('dm203:D1_47_A', netlist, railVoltages, 0);
    const b4 = readLogicBit('dm203:D1_47_B', netlist, railVoltages, 0);
    const c4 = readLogicBit('dm203:D1_47_C', netlist, railVoltages, 0);
    const d4 = readLogicBit('dm203:D1_47_D', netlist, railVoltages, 0);
    const lt = readLogicBit('dm203:D1_47_LT', netlist, railVoltages, 1);
    const rbi = readLogicBit('dm203:D1_47_RBI', netlist, railVoltages, 1);
    const rbo = readLogicBit('dm203:D1_47_RBO', netlist, railVoltages, 1);
    const bcd = (d4 << 3) | (c4 << 2) | (b4 << 1) | a4;
    const mask = decode7447Mask(bcd, lt, rbi, rbo);
    signals['dm203:D1_SEG_MASK'] = { dc: mask };
  }

  // ========== D3-2: 2-DIGIT BCD COUNTER (74LS90 + 74LS47 + DS1/DS2) ==========
  if (isDigitalPowered('dm203:D2_VCC', netlist, railVoltages, ctx.mainPower)) {
    const clr = readLogicBit('dm203:D2_CLR', netlist, railVoltages, 0);
    const lt = readLogicBit('dm203:D2_LT', netlist, railVoltages, 1);
    const rbi = readLogicBit('dm203:D2_RBI', netlist, railVoltages, 1);
    const rbo = readLogicBit('dm203:D2_RBO', netlist, railVoltages, 1);

    const rawCount = clr === 1 ? 0 : Math.max(0, Math.min(99, boardState.memory?.d2_count ?? 0));
    const units = rawCount % 10;
    const tens = Math.floor(rawCount / 10);

    signals['dm203:D2_A1'] = bitToSignal((units & 1) ? 1 : 0);
    signals['dm203:D2_B1'] = bitToSignal((units & 2) ? 1 : 0);
    signals['dm203:D2_C1'] = bitToSignal((units & 4) ? 1 : 0);
    signals['dm203:D2_D1'] = bitToSignal((units & 8) ? 1 : 0);

    signals['dm203:D2_A2'] = bitToSignal((tens & 1) ? 1 : 0);
    signals['dm203:D2_B2'] = bitToSignal((tens & 2) ? 1 : 0);
    signals['dm203:D2_C2'] = bitToSignal((tens & 4) ? 1 : 0);
    signals['dm203:D2_D2'] = bitToSignal((tens & 8) ? 1 : 0);

    signals['dm203:D2_SEG1_MASK'] = { dc: decode7447Mask(units, lt, 1, rbo) };
    signals['dm203:D2_SEG2_MASK'] = { dc: decode7447Mask(tens, lt, rbi, rbo) };
  }

  // ========== D3-3: ENCODERS ==========
  if (isDigitalPowered('dm203:D3_VCC', netlist, railVoltages, ctx.mainPower)) {
    // 4-to-2 Encoder (IC1 74LS27, active-high inputs Y1..Y3 -> active-high A, B)
    const y1 = readLogicBit('dm203:D3_4_Y1', netlist, railVoltages, 0);
    const y2 = readLogicBit('dm203:D3_4_Y2', netlist, railVoltages, 0);
    const y3 = readLogicBit('dm203:D3_4_Y3', netlist, railVoltages, 0);
    // Standard 4->2 encoding: Y1 -> 01 (A=1,B=0), Y2 -> 10 (A=0,B=1), Y3 -> 11 (A=1,B=1)
    const outA: 0 | 1 = y1 === 1 || y3 === 1 ? 1 : 0;
    const outB: 0 | 1 = y2 === 1 || y3 === 1 ? 1 : 0;
    signals['dm203:D3_4_A'] = bitToSignal(outA);
    signals['dm203:D3_4_B'] = bitToSignal(outB);

    // 8-to-3 Priority Encoder (IC2 74LS148, active-low I/O)
    const ei = readLogicBit('dm203:D3_148_EI', netlist, railVoltages, 1);
    if (ei === 1) {
      // Disabled
      signals['dm203:D3_148_A0'] = bitToSignal(1);
      signals['dm203:D3_148_A1'] = bitToSignal(1);
      signals['dm203:D3_148_A2'] = bitToSignal(1);
      signals['dm203:D3_148_GS'] = bitToSignal(1);
      signals['dm203:D3_148_EO'] = bitToSignal(1);
    } else {
      let highest = -1;
      for (let i = 7; i >= 0; i--) {
        const bit = readLogicBit(`dm203:D3_148_I${i}`, netlist, railVoltages, 1);
        if (bit === 0) {
          highest = i;
          break;
        }
      }
      if (highest === -1) {
        // Enabled, no active input
        signals['dm203:D3_148_A0'] = bitToSignal(1);
        signals['dm203:D3_148_A1'] = bitToSignal(1);
        signals['dm203:D3_148_A2'] = bitToSignal(1);
        signals['dm203:D3_148_GS'] = bitToSignal(1);
        signals['dm203:D3_148_EO'] = bitToSignal(0);
      } else {
        // Active-low outputs: inverted binary of highest index
        signals['dm203:D3_148_A0'] = bitToSignal((highest & 1) ? 0 : 1);
        signals['dm203:D3_148_A1'] = bitToSignal((highest & 2) ? 0 : 1);
        signals['dm203:D3_148_A2'] = bitToSignal((highest & 4) ? 0 : 1);
        signals['dm203:D3_148_GS'] = bitToSignal(0);
        signals['dm203:D3_148_EO'] = bitToSignal(1);
      }
    }
  }

  return signals;
}

export function onDM203Pulse(
  source: 'ds1' | 'ds2' | 'b1' | 'b2',
  ctx: SimulationContext
): Record<string, number> {
  const prev = { ...(ctx.boardState.memory ?? {}) };
  if (!ctx.mainPower || ctx.netlist.shortCircuit.hasShort) return prev;
  if (!isDigitalPowered('dm203:D2_VCC', ctx.netlist, ctx.railVoltages, ctx.mainPower)) return prev;

  const srcPin = source === 'ds1' ? 'dtlab:DS1' : source === 'ds2' ? 'dtlab:DS2' : '';
  if (!srcPin) return prev;

  if (ctx.netlist.connected(srcPin, 'dm203:D2_CLR')) {
    prev.d2_count = 0;
  } else if (ctx.netlist.connected(srcPin, 'dm203:D2_CLK')) {
    const clr = readLogicBit('dm203:D2_CLR', ctx.netlist, ctx.railVoltages, 0);
    prev.d2_count = clr === 1 ? 0 : ((prev.d2_count ?? 0) + 1) % 100;
  }

  return prev;
}
