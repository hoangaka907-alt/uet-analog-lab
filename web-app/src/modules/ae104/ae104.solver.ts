import type { NodeSignal, SimulationContext } from '../../types/lab';

function findSig(terminalId: string, ctx: SimulationContext): NodeSignal | null {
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

export function solveAE104(ctx: SimulationContext): Record<string, NodeSignal> {
  const signals: Record<string, NodeSignal> = {};
  if (!ctx.mainPower || ctx.netlist.shortCircuit.hasShort) return signals;

  const j = ctx.boardState.jumpers;
  const p = ctx.boardState.pots;

  // ========== A4-1: COMMON SOURCE JFET AMP (K30A) ==========
  {
    const vcc = getRailV('ae104:A1_VCC', ctx);
    const vee = getRailV('ae104:A1_VEE', ctx);
    const gndOk = isGrounded('ae104:A1_GND', ctx);
    const sigIn = findSig('ae104:A1_IN', ctx);

    if (gndOk && vcc >= 5) {
      const p1 = clamp(p['ae104:A1_P1'] ?? 0.5, 0.05, 1);
      const p2 = clamp(p['ae104:A1_P2'] ?? 0.45, 0, 1);
      // K30A: Idss = 6mA, Vp = -2.5V
      const vgs = vee < -1 ? -p2 * 3.0 : -0.6;
      const ratio = clamp(1 - vgs / -2.5, 0, 1);
      const idMa = 6.0 * ratio * ratio;
      const gmMs = (2 * 6.0 / 2.5) * ratio; // mS
      const rdK = 1.8 * (0.5 + 0.5 * p1);
      const vds = clamp(vcc - idMa * rdK, 0.4, vcc);
      const av = j['ae104:A1_J1'] && j['ae104:A1_J2'] ? -(gmMs * rdK * (j['ae104:A1_J3'] ? 1 : 0.6)) : 0;

      signals['ae104:A1_MA'] = { dc: vds, currentMa: idMa, waveform: () => vds };
      signals['ae104:A1_V'] = { dc: vds, currentMa: idMa, waveform: () => vds };

      if (sigIn && sigIn.waveform && Math.abs(av) > 0.01) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        const headP = Math.max(0.3, vcc - vds - 0.3);
        const headN = Math.max(0.3, vds - 0.4);
        const sampleCs = (t: number) => clamp(av * (srcFn(t) - dcIn), -headN, headP);
        signals['ae104:A1_OUT'] = {
          dc: 0,
          acPeak: Math.min(Math.abs(av) * (sigIn.acPeak ?? 0), Math.max(headP, headN)),
          frequency: sigIn.frequency ?? 1000,
          waveform: sampleCs,
        };
      }
    }
  }

  // ========== A4-2: SERIAL JFET SWITCH ==========
  {
    const gndOk = isGrounded('ae104:A2_GND', ctx);
    const sigIn = findSig('ae104:A2_IN', ctx);
    const sigCtrl = findSig('ae104:A2_CTRL', ctx);
    const vPin = getRailV('ae104:A2_V', ctx);
    const hasJ1 = !!j['ae104:A2_J1'];

    if (gndOk && sigIn && sigIn.waveform) {
      const inFn = sigIn.waveform;
      const ctrlFn = sigCtrl?.waveform;
      const sampleSerial = (t: number): number => {
        if (!hasJ1 || vPin <= -4) return 0; // pinched off
        if (ctrlFn) {
          const vc = ctrlFn(t);
          return vc > -1.5 ? inFn(t) * 0.92 : 0;
        }
        return inFn(t) * 0.92;
      };
      signals['ae104:A2_OUT'] = {
        dc: 0,
        acPeak: sigIn.acPeak ?? 0,
        frequency: sigIn.frequency ?? 1000,
        waveform: sampleSerial,
      };
    }
  }

  // ========== A4-3: PARALLEL JFET SWITCH ==========
  {
    const gndOk = isGrounded('ae104:A3_GND', ctx);
    const sigIn = findSig('ae104:A3_IN', ctx);
    const sigCtrl = findSig('ae104:A3_CTRL', ctx);

    if (gndOk && sigIn && sigIn.waveform) {
      const inFn = sigIn.waveform;
      const ctrlFn = sigCtrl?.waveform;
      const sampleParallel = (t: number): number => {
        if (ctrlFn) {
          const vc = ctrlFn(t);
          // High CTRL -> JFET ON -> shunts output to GND; Low CTRL -> JFET OFF -> passes input
          return vc > -1.5 ? inFn(t) * 0.04 : inFn(t) * 0.94;
        }
        return inFn(t) * 0.04;
      };
      signals['ae104:A3_OUT'] = {
        dc: 0,
        acPeak: sigIn.acPeak ?? 0,
        frequency: sigIn.frequency ?? 1000,
        waveform: sampleParallel,
      };
    }
  }

  // ========== A4-4: CS MOS-FET AMP (BS170) ==========
  {
    const vcc = getRailV('ae104:A4_VCC', ctx);
    const gndOk = isGrounded('ae104:A4_GND', ctx);
    const sigIn = findSig('ae104:A4_IN', ctx);

    if (gndOk && vcc >= 5) {
      const p1 = clamp(p['ae104:A4_P1'] ?? 0.5, 0.05, 0.98);
      const idMa = clamp(1.2 + 5.5 * p1, 0.4, 8);
      const vds = clamp(vcc - idMa * 1.0, 0.8, vcc - 0.5);
      const av = -(4.5 + 7.0 * Math.sin(Math.PI * p1)); // ~ -8 at mid

      signals['ae104:A4_MA'] = { dc: vds, currentMa: idMa, waveform: () => vds };
      signals['ae104:A4_V'] = { dc: vds, currentMa: idMa, waveform: () => vds };

      if (sigIn && sigIn.waveform) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        const headP = Math.max(0.3, vcc - vds - 0.3);
        const headN = Math.max(0.3, vds - 0.4);
        signals['ae104:A4_OUT'] = {
          dc: 0,
          acPeak: Math.min(Math.abs(av) * (sigIn.acPeak ?? 0), Math.max(headP, headN)),
          frequency: sigIn.frequency ?? 1000,
          waveform: (t) => clamp(av * (srcFn(t) - dcIn), -headN, headP),
        };
      }
    }
  }

  // ========== A4-5: CD MOS-FET AMP (BS170) ==========
  {
    const vcc = getRailV('ae104:A5_VCC', ctx);
    const gndOk = isGrounded('ae104:A5_GND', ctx);
    const sigIn = findSig('ae104:A5_IN', ctx);

    if (gndOk && vcc >= 5) {
      const idMa = 2.4;
      const vds = vcc - idMa * 2.0;
      const av = 0.90; // Non-inverting source follower

      signals['ae104:A5_MA'] = { dc: vds, currentMa: idMa, waveform: () => vds };
      signals['ae104:A5_V'] = { dc: vds, currentMa: idMa, waveform: () => vds };

      if (sigIn && sigIn.waveform) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        signals['ae104:A5_OUT'] = {
          dc: 0,
          acPeak: av * (sigIn.acPeak ?? 0),
          frequency: sigIn.frequency ?? 1000,
          waveform: (t) => clamp(av * (srcFn(t) - dcIn), -4.2, 4.2),
        };
      }
    }
  }

  // ========== A4-6: CG MOS-FET AMP (BS170) ==========
  {
    const vcc = getRailV('ae104:A6_VCC', ctx);
    const gndOk = isGrounded('ae104:A6_GND', ctx);
    const sigIn = findSig('ae104:A6_IN', ctx);

    if (gndOk && vcc >= 5) {
      const idMa = 3.1;
      const vds = vcc - idMa * 1.2;
      const av = 5.5; // Non-inverting common-gate amp

      signals['ae104:A6_MA'] = { dc: vds, currentMa: idMa, waveform: () => vds };
      signals['ae104:A6_V'] = { dc: vds, currentMa: idMa, waveform: () => vds };

      if (sigIn && sigIn.waveform) {
        const srcFn = sigIn.waveform;
        const dcIn = sigIn.dc;
        signals['ae104:A6_OUT'] = {
          dc: 0,
          acPeak: Math.min(av * (sigIn.acPeak ?? 0), 4.5),
          frequency: sigIn.frequency ?? 1000,
          waveform: (t) => clamp(av * (srcFn(t) - dcIn), -4.5, 4.5),
        };
      }
    }
  }

  return signals;
}
