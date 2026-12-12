import type { NetlistResult, NodeSignal, SimulationContext } from '../../types/lab';

const VSAT = 11.2;

function clamp(v: number, min = -VSAT, max = VSAT): number {
  return Math.max(min, Math.min(max, v));
}

function getDrivenSignal(
  terminalId: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  afgSignals: Record<string, NodeSignal>
): NodeSignal {
  const root = netlist.find(terminalId);

  for (const [id, sig] of Object.entries(afgSignals)) {
    if (netlist.find(id) === root && (Math.abs(sig.dc) > 1e-9 || (sig.acPeak ?? 0) > 1e-9)) {
      return sig;
    }
  }

  for (const [id, v] of Object.entries(railVoltages)) {
    if (netlist.find(id) === root) {
      return { dc: v, acPeak: 0, waveform: () => v };
    }
  }

  return { dc: 0, acPeak: 0, waveform: () => 0 };
}

function isPowered(
  posPin: string,
  negPin: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  mainPower: boolean
): boolean {
  if (!mainPower || netlist.shortCircuit.hasShort) return false;
  const vp = getDrivenSignal(posPin, netlist, railVoltages, {}).dc;
  const vn = getDrivenSignal(negPin, netlist, railVoltages, {}).dc;
  return vp > 4 && vn < -4;
}

export function solveAE106(ctx: SimulationContext): Record<string, NodeSignal> {
  const { mainPower, netlist, boardState, railVoltages, afgSignals } = ctx;
  const out: Record<string, NodeSignal> = {};
  const j = boardState.jumpers;
  const p = boardState.pots;

  // =========================================================================
  // 1. A6-1: INTEGRATION & DIFFERENTIAL AMP
  // =========================================================================
  const p1 = isPowered('a6_1:+12V', 'a6_1:-12V', netlist, railVoltages, mainPower);
  const sigIn1 = getDrivenSignal('a6_1:IN_A', netlist, railVoltages, afgSignals);
  out['a6_1:IN_A'] = sigIn1;

  let sigOut1: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };
  if (p1 && (Math.abs(sigIn1.dc) > 1e-6 || (sigIn1.acPeak ?? 0) > 1e-6)) {
    const f = Math.max(10, sigIn1.frequency ?? 1000);
    const T = 1 / f;
    const vinPeak = sigIn1.acPeak ?? Math.abs(sigIn1.dc);

    if (j['a6_1:J8'] && !j['a6_1:J7']) {
      // Integrator mode
      let R = 10_000;
      if (j['a6_1:I1']) R = 1000;
      else if (j['a6_1:I2']) R = 5100;
      else if (j['a6_1:I3']) R = 10_000;

      const C = j['a6_1:J9'] ? 11e-9 : 1e-9; // C4 = 1nF, C5 = 10nF
      const slope = vinPeak / (R * C); // V/s
      const halfT = T / 2;
      const swing = Math.min(VSAT, (slope * halfT) / 2);

      const sampleInt = (t: number) => {
        const ph = ((t * f) % 1 + 1) % 1;
        // Input square: +vinPeak for ph in [0, 0.5), -vinPeak for [0.5, 1)
        // Inverting integrator: ramps down during +Vin, ramps up during -Vin
        if (ph < 0.5) {
          const dt = ph * T;
          return clamp(swing - slope * dt, -swing, swing);
        }
        const dt = (ph - 0.5) * T;
        return clamp(-swing + slope * dt, -swing, swing);
      };

      sigOut1 = {
        dc: 0,
        acPeak: swing,
        frequency: f,
        waveform: sampleInt,
      };
    } else if (j['a6_1:J7'] && !j['a6_1:J8']) {
      // Differentiator mode
      let C = 1e-9;
      if (j['a6_1:D1']) C = 100e-12;
      else if (j['a6_1:D2']) C = 1e-9;
      else if (j['a6_1:D3']) C = 10e-9;
      const R = 10_000; // R4 = 10k
      const tau = Math.max(1e-7, R * C);
      const spikePeak = clamp(vinPeak * 2.4, 0, VSAT);

      const sampleDiff = (t: number) => {
        const ph = ((t * f) % 1 + 1) % 1;
        if (ph < 0.5) {
          const dt = ph * T;
          return -spikePeak * Math.exp(-dt / tau);
        }
        const dt = (ph - 0.5) * T;
        return spikePeak * Math.exp(-dt / tau);
      };

      sigOut1 = {
        dc: 0,
        acPeak: spikePeak,
        frequency: f,
        waveform: sampleDiff,
      };
    }
  }
  out['a6_1:OUT_C'] = sigOut1;

  // =========================================================================
  // 2. A6-2: LOGARITHM & EXPONENTIAL AMP
  // =========================================================================
  const p2 = isPowered('a6_2:+12V', 'a6_2:-12V', netlist, railVoltages, mainPower);
  const sigIn2 = getDrivenSignal('a6_2:IN_A', netlist, railVoltages, afgSignals);
  out['a6_2:IN_A'] = sigIn2;

  let sigOut2: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };
  if (p2) {
    const nVT = 1.8 * 0.026; // ~46.8 mV
    const Is = 2.5e-9;
    if (j['a6_2:J2'] && !j['a6_2:J1']) {
      // Log mode (D1 in feedback)
      let R = 1000;
      if (j['a6_2:L1']) R = 1000;
      else if (j['a6_2:L2']) R = 5100;
      else if (j['a6_2:L3']) R = 10_000;

      const calcLog = (vin: number) => {
        if (vin <= 0.01) return 0;
        const iD = vin / R;
        return clamp(-nVT * Math.log(Math.max(1, iD / Is)));
      };

      sigOut2 = {
        dc: calcLog(sigIn2.dc),
        acPeak: 0,
        frequency: sigIn2.frequency,
        waveform: (t) => calcLog(sigIn2.waveform ? sigIn2.waveform(t) : sigIn2.dc),
      };
    } else if (j['a6_2:J1'] && !j['a6_2:J2']) {
      // Exp mode (D1 at input, R2 = 2.2k in feedback)
      const R2 = 2200;
      const calcExp = (vin: number) => {
        if (vin <= 0) return 0;
        // Scaled so 0.1V..0.8V maps smoothly, higher Vin saturates at -11.2V
        const vOut = -R2 * Is * Math.exp(Math.min(25, vin / nVT));
        return clamp(vOut);
      };

      sigOut2 = {
        dc: calcExp(sigIn2.dc),
        acPeak: 0,
        frequency: sigIn2.frequency,
        waveform: (t) => calcExp(sigIn2.waveform ? sigIn2.waveform(t) : sigIn2.dc),
      };
    }
  }
  out['a6_2:OUT_C'] = sigOut2;

  // =========================================================================
  // 3. A6-3: COMPARATOR (LM741 & LM311)
  // =========================================================================
  const p3 = isPowered('a6_3:+12V', 'a6_3:-12V', netlist, railVoltages, mainPower);
  const sigIn3 = getDrivenSignal('a6_3:IN_A', netlist, railVoltages, afgSignals);
  out['a6_3:IN_A'] = sigIn3;

  const vE3 = p3 ? ((p['a6_3:P1'] ?? 0.5) - 0.5) * 20 : 0; // -10V..+10V threshold
  out['a6_3:E'] = { dc: vE3, acPeak: 0, waveform: () => vE3 };

  let sigC1: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };
  let sigC2: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };

  if (p3) {
    const f = sigIn3.frequency ?? 1000;
    // LM311 (OUT_C1): fast open-collector pullup -> 0V..+11.5V
    sigC1 = {
      dc: sigIn3.dc >= vE3 ? 11.5 : 0,
      acPeak: 5.75,
      frequency: f,
      waveform: (t) => {
        const vin = sigIn3.waveform ? sigIn3.waveform(t) : sigIn3.dc;
        return vin >= vE3 ? 11.5 : 0;
      },
    };
    // LM741 (OUT_C2): ±11.2V with finite slew rate
    sigC2 = {
      dc: sigIn3.dc >= vE3 ? VSAT : -VSAT,
      acPeak: VSAT,
      frequency: f,
      waveform: (t) => {
        const vin = sigIn3.waveform ? sigIn3.waveform(t) : sigIn3.dc;
        const diff = vin - vE3;
        return VSAT * Math.tanh(diff * 25);
      },
    };
  }
  out['a6_3:OUT_C1'] = sigC1;
  out['a6_3:OUT_C2'] = sigC2;

  // =========================================================================
  // 4. A6-4: SCHMITT TRIGGER
  // =========================================================================
  const p4 = isPowered('a6_4:+12V', 'a6_4:-12V', netlist, railVoltages, mainPower);
  const sigIn4 = getDrivenSignal('a6_4:IN_A', netlist, railVoltages, afgSignals);
  out['a6_4:IN_A'] = sigIn4;

  const vP1_4 = p4 ? (p['a6_4:P1'] ?? 0.5) * 6 : 0; // 0..+6V (e.g. +3V at 0.5)
  const ratio = 1000 / (1000 + 4700); // R4/(R4+R5)
  const vUT = 11.0 * ratio; // ~ +1.93V
  const vLT = -11.0 * ratio + vP1_4 - 0.65; // ~ -1.93 + Vp1 - 0.65

  out['a6_4:U'] = { dc: vP1_4, acPeak: 0, waveform: () => vP1_4 };
  out['a6_4:E'] = { dc: vUT, acPeak: 0, waveform: () => vUT };

  let sigOut4: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };
  if (p4) {
    const f = Math.max(10, sigIn4.frequency ?? 1000);
    const T = 1 / f;

    const sampleSchmitt = (t: number) => {
      const fn = sigIn4.waveform ?? (() => sigIn4.dc);
      // Trace 1 period to resolve hysteresis state cleanly
      let state = 11.0;
      const steps = 64;
      const tStart = t - T;
      for (let i = 0; i <= steps; i++) {
        const ti = tStart + (i / steps) * T;
        const v = fn(ti);
        if (state > 0 && v >= vUT) state = -11.0;
        else if (state < 0 && v <= vLT) state = 11.0;
      }
      return state;
    };

    sigOut4 = {
      dc: sampleSchmitt(0),
      acPeak: 11.0,
      frequency: f,
      waveform: sampleSchmitt,
    };
  }
  out['a6_4:OUT_C'] = sigOut4;

  return out;
}
