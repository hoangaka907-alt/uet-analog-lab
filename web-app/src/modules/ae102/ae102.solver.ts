import type { NodeSignal, SimulationContext } from '../../types/lab';

function findAfgOrDc(terminalId: string, ctx: SimulationContext): NodeSignal | null {
  const root = ctx.netlist.find(terminalId);
  for (const [id, sig] of Object.entries(ctx.afgSignals)) {
    if (ctx.netlist.find(id) === root && (Math.abs(sig.dc) > 1e-6 || (sig.acPeak ?? 0) > 1e-6)) {
      return sig;
    }
  }
  for (const [id, v] of Object.entries(ctx.railVoltages)) {
    if (ctx.netlist.find(id) === root && Math.abs(v) > 1e-6) {
      return { dc: v, acPeak: 0, waveform: () => v };
    }
  }
  return null;
}

function getRailV(terminalId: string, ctx: SimulationContext): number {
  const root = ctx.netlist.find(terminalId);
  for (const [id, v] of Object.entries(ctx.railVoltages)) {
    if (ctx.netlist.find(id) === root) return v;
  }
  return 0;
}

function isGrounded(terminalId: string, ctx: SimulationContext): boolean {
  return ctx.netlist.connected(terminalId, 'trainer:GND1') || ctx.netlist.connected(terminalId, 'trainer:ADJ_GND');
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function solveAE102(ctx: SimulationContext): Record<string, NodeSignal> {
  const signals: Record<string, NodeSignal> = {};
  if (!ctx.mainPower || ctx.netlist.shortCircuit.hasShort) return signals;

  const j = ctx.boardState.jumpers;
  const p = ctx.boardState.pots;

  // ========== A2-1: BJT I-V DC CHARACTERISTICS ==========
  {
    const gndOk = isGrounded('ae102:A1_GND', ctx);
    // NPN C1815 (Left)
    const vccN = getRailV('ae102:A1_A', ctx);
    if (gndOk && vccN > 0.7) {
      const p1 = clamp(p['ae102:A1_P1'] ?? 0.5, 0, 1); // Collector sweep
      const p2 = clamp(p['ae102:A1_P2'] ?? 0.35, 0, 1); // Base current adjust
      const ibMa = Math.max(0, ((vccN * p2 - 0.65) / 140000) * 1000); // 0..~80 uA -> 0..0.08 mA
      const beta = 155;
      const vSupplyC = vccN * p1;
      const rC = 680;
      const icActive = beta * ibMa;
      const icMaxSat = (vSupplyC / rC) * 1000;
      // Smooth saturation transition
      const vceGuess = Math.max(0.12, vSupplyC - (icActive / 1000) * rC);
      const satFactor = Math.tanh(vceGuess / 0.25);
      const icMa = Math.min(icMaxSat, icActive * satFactor * (1 + vceGuess / 85));
      const vce = Math.max(0.08, vSupplyC - (icMa / 1000) * rC);

      signals['ae102:A1_UA_N'] = { dc: 0.68, currentMa: ibMa, waveform: () => 0.68 };
      signals['ae102:A1_MA_N'] = { dc: vce, currentMa: icMa, waveform: () => vce };
      signals['ae102:A1_V_N'] = { dc: vce, currentMa: icMa, waveform: () => vce };
    }

    // PNP A1015 (Right)
    const veeP = getRailV('ae102:A1_B', ctx);
    if (gndOk && veeP < -0.7) {
      const absV = Math.abs(veeP);
      const p3 = clamp(p['ae102:A1_P3'] ?? 0.5, 0, 1);
      const p4 = clamp(p['ae102:A1_P4'] ?? 0.35, 0, 1);
      const ibMa = Math.max(0, ((absV * p4 - 0.65) / 140000) * 1000);
      const beta = 145;
      const vSupplyC = absV * p3;
      const rC = 680;
      const icActive = beta * ibMa;
      const icMaxSat = (vSupplyC / rC) * 1000;
      const vceGuess = Math.max(0.12, vSupplyC - (icActive / 1000) * rC);
      const satFactor = Math.tanh(vceGuess / 0.25);
      const icMa = Math.min(icMaxSat, icActive * satFactor * (1 + vceGuess / 80));
      const vce = -Math.max(0.08, vSupplyC - (icMa / 1000) * rC);

      signals['ae102:A1_UA_P'] = { dc: -0.68, currentMa: -ibMa, waveform: () => -0.68 };
      signals['ae102:A1_MA_P'] = { dc: vce, currentMa: -icMa, waveform: () => vce };
      signals['ae102:A1_V_P'] = { dc: vce, currentMa: -icMa, waveform: () => vce };
    }
  }

  // ========== A2-2: COMMON-EMITTER AMPLIFIER ==========
  {
    const vcc = getRailV('ae102:A2_VCC', ctx);
    const gndOk = isGrounded('ae102:A2_GND', ctx);
    const sigIn = findAfgOrDc('ae102:A2_IN', ctx);

    if (gndOk && vcc >= 5 && j['ae102:A2_J1'] && j['ae102:A2_J5'] && j['ae102:A2_J8']) {
      const p1 = clamp(p['ae102:A2_P1'] ?? 0.5, 0.05, 1); // input divider / bias
      const p2 = clamp(p['ae102:A2_P2'] ?? 0.5, 0.02, 0.98); // Q-point control
      // Quiescent Vc moves from ~11.2V (near cutoff, p2->0) to ~1.0V (near sat, p2->1)
      const vcQ = clamp(vcc * (1 - 0.88 * p2), 0.6, vcc - 0.4);
      const hasBypassC2 = !!j['ae102:A2_J7'];
      const hasFb2 = !!j['ae102:A2_J2'];
      const hasLoad = !!j['ae102:A2_J9'];

      // Base voltage gain (inverting)
      let midGain = hasBypassC2 ? -20 : -6.2;
      if (hasFb2) midGain = -4.2;
      if (!hasLoad) midGain *= 1.18;
      // Gain reduces slightly near extreme Q points
      const qFactor = Math.sin(Math.PI * clamp(p2, 0.06, 0.94));
      midGain *= 0.35 + 0.65 * qFactor;
      midGain *= 0.7 + 0.3 * p1;

      const freq = sigIn?.frequency ?? 1000;
      // Bandpass frequency response (wider bandwidth with negative feedback)
      const fLow = hasBypassC2 ? 85 : 35;
      const fHigh = hasFb2 ? 4.5e6 : hasBypassC2 ? 1.4e6 : 2.8e6;
      const lowResp = 1 / Math.sqrt(1 + Math.pow(fLow / Math.max(1, freq), 2));
      const highResp = 1 / Math.sqrt(1 + Math.pow(freq / fHigh, 2));
      const effGain = midGain * lowResp * highResp;

      const headroomPos = Math.max(0.2, vcc - vcQ - 0.3);
      const headroomNeg = Math.max(0.2, vcQ - 0.5);

      if (sigIn && sigIn.waveform) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        const sampleCe = (t: number): number => {
          const vinAc = srcFn(t) - dcIn;
          const vRaw = effGain * vinAc;
          // AC-coupled output clips asymmetrically when Q-point shifts
          return clamp(vRaw, -headroomNeg, headroomPos);
        };
        const outPeak = Math.min(Math.abs(effGain) * (sigIn.acPeak ?? 0), Math.max(headroomPos, headroomNeg));
        signals['ae102:A2_OUT'] = {
          dc: 0, // AC coupled via C3
          acPeak: outPeak,
          frequency: freq,
          waveform: sampleCe,
        };
      } else {
        signals['ae102:A2_OUT'] = { dc: 0, acPeak: 0, waveform: () => 0 };
      }
    }
  }

  // ========== A2-3: COMMON-COLLECTOR (EMITTER FOLLOWER) ==========
  {
    const vcc = getRailV('ae102:A3_VCC', ctx);
    const gndOk = isGrounded('ae102:A3_GND', ctx);
    const sigIn = findAfgOrDc('ae102:A3_IN', ctx);

    if (gndOk && vcc >= 5) {
      const p1 = clamp(p['ae102:A3_P1'] ?? 0.5, 0.05, 0.95);
      const r1 = j['ae102:A3_J1'] ? 1000 : Infinity;
      const r2 = j['ae102:A3_J2'] ? 100 : Infinity;
      const r3 = j['ae102:A3_J3'] ? 51 : Infinity;
      const invR = (r1 < Infinity ? 1 / r1 : 0) + (r2 < Infinity ? 1 / r2 : 0) + (r3 < Infinity ? 1 / r3 : 0);
      const rE = invR > 0 ? 1 / invR : 10000;

      const veQ = clamp(vcc * p1 - 0.7, 0.3, vcc - 0.7);
      const ieMa = (veQ / Math.max(50, rE)) * 1000;
      const ibMa = ieMa / 150;
      const rSmallE = 26 / Math.max(0.2, ieMa); // ~26mV / IE(mA)
      const av = rE / (rE + rSmallE + 2.5);

      signals['ae102:A3_UA'] = { dc: veQ + 0.7, currentMa: ibMa, waveform: () => veQ + 0.7 };
      signals['ae102:A3_MA'] = { dc: veQ, currentMa: ieMa, waveform: () => veQ };

      if (sigIn && sigIn.waveform) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        const sampleCc = (t: number): number => {
          const vinAc = srcFn(t) - dcIn;
          return clamp(av * vinAc, -veQ + 0.2, vcc - veQ - 0.4);
        };
        signals['ae102:A3_OUT'] = {
          dc: 0,
          acPeak: av * (sigIn.acPeak ?? 0),
          frequency: sigIn.frequency ?? 1000,
          waveform: sampleCc,
        };
      }
    }
  }

  // ========== A2-4: COMMON-BASE AMPLIFIER ==========
  {
    const vcc = getRailV('ae102:A4_VCC', ctx);
    const vee = getRailV('ae102:A4_VEE', ctx);
    const gndOk = isGrounded('ae102:A4_GND', ctx);
    const sigIn = findAfgOrDc('ae102:A4_IN', ctx);

    if (gndOk && vcc >= 5 && vee <= -5) {
      const p1 = clamp(p['ae102:A4_P1'] ?? 0.5, 0.1, 0.95);
      const p2 = clamp(p['ae102:A4_P2'] ?? 0.5, 0.1, 0.95);
      const ieMa = clamp(1.2 + 4.5 * p1, 0.4, 8);
      const alpha = 0.992;
      const icMa = ieMa * alpha;
      const vcQ = clamp(vcc - icMa * 1.1 * p2, 1.2, vcc - 0.8);
      const hasLoad = !!j['ae102:A4_J1'];
      const freq = sigIn?.frequency ?? 1000;
      const highResp = 1 / Math.sqrt(1 + Math.pow(freq / 6e6, 2)); // CB has wide high-freq bandwidth
      const lowResp = 1 / Math.sqrt(1 + Math.pow(60 / Math.max(1, freq), 2));
      const av = (hasLoad ? 15.2 : 18.5) * highResp * lowResp; // Non-inverting!

      signals['ae102:A4_MAC'] = { dc: vcQ, currentMa: icMa, waveform: () => vcQ };
      signals['ae102:A4_MAE'] = { dc: -0.7, currentMa: ieMa, waveform: () => -0.7 };
      signals['ae102:A4_V'] = { dc: vcQ, waveform: () => vcQ };

      if (sigIn && sigIn.waveform) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        const sampleCb = (t: number): number => {
          const vinAc = srcFn(t) - dcIn;
          return clamp(av * vinAc, -(vcQ - 0.4), vcc - vcQ - 0.4);
        };
        signals['ae102:A4_OUT'] = {
          dc: 0,
          acPeak: Math.min(av * (sigIn.acPeak ?? 0), vcc - vcQ - 0.4),
          frequency: freq,
          waveform: sampleCb,
        };
      }
    }
  }

  return signals;
}
