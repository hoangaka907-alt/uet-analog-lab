import type { NodeSignal, SimulationContext } from '../../types/lab';
import { bitToSignal, isDigitalPowered, readLogicBit } from '../digitalUtils';

function voltSignal(v: number): NodeSignal {
  return { dc: v, acPeak: 0, waveform: () => v };
}

function getRailVoltage(terminalId: string, ctx: SimulationContext): number {
  const root = ctx.netlist.find(terminalId);
  for (const [id, v] of Object.entries(ctx.railVoltages)) {
    if (ctx.netlist.find(id) === root) return v;
  }
  return 0;
}

export function solveDM201(ctx: SimulationContext): Record<string, NodeSignal> {
  const signals: Record<string, NodeSignal> = {};
  if (!ctx.mainPower || ctx.netlist.shortCircuit.hasShort) return signals;

  const { netlist, railVoltages, boardState } = ctx;
  const j = boardState.jumpers;

  // ========== D1-1: IC LOGIC GATES - DEFINITION ==========
  if (isDigitalPowered('dm201:D1_VCC', netlist, railVoltages, ctx.mainPower)) {
    // TTL floating inputs default to 1 (HIGH) — key teaching point in D1-1!
    // IC1 74LS04 (NOT)
    const a1 = readLogicBit('dm201:D1_1A_A', netlist, railVoltages, 1);
    signals['dm201:D1_1A_C'] = bitToSignal(a1 === 1 ? 0 : 1);

    // IC2 74LS07 (Non-inverting Open-Collector Buffer, pull-up via J1)
    const a2 = readLogicBit('dm201:D1_2A_A', netlist, railVoltages, 1);
    const hasJ1 = !!j['dm201:D1_J1'];
    signals['dm201:D1_2A_C'] = hasJ1 ? bitToSignal(a2) : voltSignal(0);

    // IC3 74LS03 (2-Input Open-Collector NAND, pull-up via J2)
    const a3 = readLogicBit('dm201:D1_3A_A', netlist, railVoltages, 1);
    const b3 = readLogicBit('dm201:D1_3A_B', netlist, railVoltages, 1);
    const nand3: 0 | 1 = a3 === 1 && b3 === 1 ? 0 : 1;
    const hasJ2 = !!j['dm201:D1_J2'];
    signals['dm201:D1_3A_C'] = hasJ2 ? bitToSignal(nand3) : voltSignal(0);

    // IC4 74LS00 (2-Input NAND)
    const a4 = readLogicBit('dm201:D1_4A_A', netlist, railVoltages, 1);
    const b4 = readLogicBit('dm201:D1_4A_B', netlist, railVoltages, 1);
    signals['dm201:D1_4A_C'] = bitToSignal(a4 === 1 && b4 === 1 ? 0 : 1);

    // IC5 74LS32 (2-Input OR)
    const a5 = readLogicBit('dm201:D1_5A_A', netlist, railVoltages, 1);
    const b5 = readLogicBit('dm201:D1_5A_B', netlist, railVoltages, 1);
    signals['dm201:D1_5A_C'] = bitToSignal(a5 === 1 || b5 === 1 ? 1 : 0);

    // IC6 74LS86 (2-Input XOR)
    const a6 = readLogicBit('dm201:D1_6A_A', netlist, railVoltages, 1);
    const b6 = readLogicBit('dm201:D1_6A_B', netlist, railVoltages, 1);
    signals['dm201:D1_6A_C'] = bitToSignal(a6 !== b6 ? 1 : 0);
  }

  // ========== D1-2: LOGIC GATE CLASSIFICATION ==========
  if (isDigitalPowered('dm201:D2_VCC', netlist, railVoltages, ctx.mainPower)) {
    // DL (Diode Logic AND)
    const dlA = readLogicBit('dm201:D2_DL_A', netlist, railVoltages, 1);
    const dlB = readLogicBit('dm201:D2_DL_B', netlist, railVoltages, 1);
    signals['dm201:D2_DL_C'] = voltSignal(dlA === 1 && dlB === 1 ? 4.8 : 0.7);

    // RTL (NAND)
    const rtlA = readLogicBit('dm201:D2_RTL_A', netlist, railVoltages, 0);
    const rtlB = readLogicBit('dm201:D2_RTL_B', netlist, railVoltages, 0);
    signals['dm201:D2_RTL_C'] = voltSignal(rtlA === 1 && rtlB === 1 ? 0.25 : 4.7);

    // DTL (NAND)
    const dtlA = readLogicBit('dm201:D2_DTL_A', netlist, railVoltages, 1);
    const dtlB = readLogicBit('dm201:D2_DTL_B', netlist, railVoltages, 1);
    signals['dm201:D2_DTL_C'] = voltSignal(dtlA === 1 && dtlB === 1 ? 0.2 : 4.9);

    // TTL (NAND)
    const ttlA = readLogicBit('dm201:D2_TTL_A', netlist, railVoltages, 1);
    const ttlB = readLogicBit('dm201:D2_TTL_B', netlist, railVoltages, 1);
    signals['dm201:D2_TTL_C'] = voltSignal(ttlA === 1 && ttlB === 1 ? 0.25 : 3.7);

    // Open Collector NAND (J1 pull-up)
    const ocA = readLogicBit('dm201:D2_OC_A', netlist, railVoltages, 1);
    const ocB = readLogicBit('dm201:D2_OC_B', netlist, railVoltages, 1);
    const hasOcJ1 = !!j['dm201:D2_J1'];
    signals['dm201:D2_OC_C'] = hasOcJ1
      ? voltSignal(ocA === 1 && ocB === 1 ? 0.2 : 4.9)
      : voltSignal(0);
  }

  // ========== D1-3: CMOS (CD4011, VDD = +12V) ==========
  {
    const vdd = getRailVoltage('dm201:D3_VDD', ctx);
    if (vdd >= 4.5) {
      const a = readLogicBit('dm201:D3_A', netlist, railVoltages, 0);
      const b = readLogicBit('dm201:D3_B', netlist, railVoltages, 0);
      const outHigh = !(a === 1 && b === 1);
      signals['dm201:D3_C'] = voltSignal(outHigh ? vdd : 0.05);
    }
  }

  // ========== D1-4: CMOS/TTL LEVEL CONVERTER ==========
  {
    const vcc = getRailVoltage('dm201:D4_VCC', ctx);
    const vdd = getRailVoltage('dm201:D4_VDD', ctx);
    if (vcc >= 4.5 && vdd >= 4.5) {
      const aBit = readLogicBit('dm201:D4_A', netlist, railVoltages, 0);
      // T1 C828 inverts TTL A -> CMOS B (0V/VDD)
      const vB = aBit === 1 ? 0.12 : vdd;
      // IC1 74LS06 (2 stages, 1B+1C) non-inverting open-collector pulled up to VDD -> CMOS C
      const vC = aBit === 1 ? vdd : 0.12;
      signals['dm201:D4_B'] = voltSignal(vB);
      signals['dm201:D4_C'] = voltSignal(vC);

      // Determine D input (CMOS -> TTL via CD4050)
      let dHigh: boolean | null = null;
      if (netlist.connected('dm201:D4_D', 'dm201:D4_C')) {
        dHigh = vC >= vdd * 0.5;
      } else if (netlist.connected('dm201:D4_D', 'dm201:D4_B')) {
        dHigh = vB >= vdd * 0.5;
      } else {
        const dRail = getRailVoltage('dm201:D4_D', ctx);
        dHigh = dRail >= 2.5;
      }

      // CD4050 (non-inv buffer) -> IC1 1E (74LS06 inv) -> E (TTL); 1E -> 1D (inv) -> F (TTL)
      const vE = dHigh ? 0.2 : vcc;
      const vF = dHigh ? vcc : 0.2;
      signals['dm201:D4_E'] = voltSignal(vE);
      signals['dm201:D4_F'] = voltSignal(vF);
    }
  }

  return signals;
}
