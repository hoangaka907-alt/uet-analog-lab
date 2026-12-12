import type { NodeSignal, SimulationContext } from '../../types/lab';

function findNodeSignal(
  terminalId: string,
  ctx: SimulationContext
): NodeSignal | null {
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

function findDcVoltage(terminalId: string, ctx: SimulationContext): number {
  const root = ctx.netlist.find(terminalId);
  for (const [id, v] of Object.entries(ctx.railVoltages)) {
    if (ctx.netlist.find(id) === root) return v;
  }
  return 0;
}

function isGrounded(terminalId: string, ctx: SimulationContext): boolean {
  return ctx.netlist.connected(terminalId, 'trainer:GND1') || ctx.netlist.connected(terminalId, 'trainer:ADJ_GND');
}

export function solveAE101(ctx: SimulationContext): Record<string, NodeSignal> {
  const signals: Record<string, NodeSignal> = {};
  if (!ctx.mainPower || ctx.netlist.shortCircuit.hasShort) return signals;

  const j = ctx.boardState.jumpers;
  const p = ctx.boardState.pots;

  // ========== A1-1: DIODE CHARACTERISTICS ==========
  {
    const vSupply = findDcVoltage('ae101:A1_A', ctx);
    const gndOk = isGrounded('ae101:A1_GND', ctx);
    const potPos = Math.max(0, Math.min(1, p['ae101:A1_P1'] ?? 0.65));
    // P1 acts as voltage divider / series resistance control
    const vDrive = vSupply * potPos;
    const rSeries = 680 + (1 - potPos) * 1500; // R1=680 ohm + pot source impedance

    // Determine active diode (J1..J7)
    const diodeDefs = [
      { key: 'ae101:A1_J1', vOn: 0.65, rDyn: 18, vZ: 50, type: 'si' },
      { key: 'ae101:A1_J2', vOn: 0.25, rDyn: 22, vZ: 40, type: 'ge' },
      { key: 'ae101:A1_J3', vOn: 0.70, rDyn: 15, vZ: 8.2, type: 'zener' },
      { key: 'ae101:A1_J4', vOn: 1.80, rDyn: 25, vZ: 5.5, type: 'led_red' },
      { key: 'ae101:A1_J5', vOn: 2.10, rDyn: 28, vZ: 5.5, type: 'led_green' },
      { key: 'ae101:A1_J6', vOn: 2.00, rDyn: 26, vZ: 5.5, type: 'led_yellow' },
      { key: 'ae101:A1_J7', vOn: 1.90, rDyn: 26, vZ: 5.5, type: 'led_orange' },
    ];

    const activeDiodes = diodeDefs.filter((d) => !!j[d.key]);
    let vDiode = 0;
    let iMa = 0;

    if (gndOk && activeDiodes.length > 0) {
      // Pick the diode with lowest turn-on voltage in forward, or lowest Vz in reverse
      if (vDrive >= 0) {
        const d = activeDiodes.reduce((a, b) => (a.vOn < b.vOn ? a : b));
        if (vDrive > d.vOn) {
          iMa = ((vDrive - d.vOn) / (rSeries + d.rDyn)) * 1000;
          vDiode = d.vOn + (iMa / 1000) * d.rDyn + 0.03 * Math.log(1 + iMa);
          vDiode = Math.min(vDrive, vDiode);
        } else {
          vDiode = vDrive;
          iMa = 0.001 * Math.exp((vDrive - d.vOn) * 12);
        }
      } else {
        // Reverse bias
        const absV = Math.abs(vDrive);
        const d = activeDiodes.reduce((a, b) => (a.vZ < b.vZ ? a : b));
        if (d.type === 'zener' && absV > d.vZ) {
          const iRevMa = ((absV - d.vZ) / (rSeries + 12)) * 1000;
          iMa = -iRevMa;
          vDiode = -(d.vZ + (iRevMa / 1000) * 12);
        } else {
          vDiode = vDrive;
          iMa = -0.0005 * absV; // tiny reverse leakage
        }
      }
    } else if (gndOk) {
      vDiode = vDrive;
      iMa = 0;
    }

    signals['ae101:A1_V'] = {
      dc: vDiode,
      acPeak: 0,
      currentMa: iMa,
      waveform: () => vDiode,
    };
    signals['ae101:A1_MA'] = {
      dc: vDiode,
      acPeak: 0,
      currentMa: iMa,
      waveform: () => vDiode,
    };
  }

  // ========== A1-2: RECTIFIERS & FILTERS ==========
  {
    const sigA = findNodeSignal('ae101:A2_A', ctx);
    const sigB = findNodeSignal('ae101:A2_B', ctx);
    const gndOk = isGrounded('ae101:A2_GND', ctx) || isGrounded('ae101:A2_C', ctx);

    const hasA = !!(sigA && (sigA.acPeak ?? 0) > 0.5);
    const hasB = !!(sigB && (sigB.acPeak ?? 0) > 0.5);

    if (gndOk && (hasA || hasB)) {
      const freq = sigA?.frequency ?? sigB?.frequency ?? 50;
      const vPeakIn = Math.max(sigA?.acPeak ?? 0, sigB?.acPeak ?? 0);
      const vPeakRect = Math.max(0, vPeakIn - 0.7);
      const fullWave = hasA && hasB;

      // Effective load resistance R
      const r1 = j['ae101:A2_J1'] ? 3300 : Infinity;
      const r2 = j['ae101:A2_J2'] ? 100 : Infinity;
      const rLoad =
        r1 === Infinity && r2 === Infinity ? 100000 : 1 / (1 / r1 + 1 / r2);

      // Filter capacitance C
      const cF = (j['ae101:A2_J3'] ? 22e-6 : 0) + (j['ae101:A2_J4'] ? 100e-6 : 0);
      const periodRipple = 1 / (fullWave ? 2 * freq : freq);

      const sampleRect = (t: number): number => {
        const va = sigA?.waveform ? sigA.waveform(t) : 0;
        const vb = sigB?.waveform ? sigB.waveform(t) : 0;
        const raw = Math.max(0, hasA ? va - 0.7 : 0, hasB ? vb - 0.7 : 0);
        if (cF <= 0) return raw;

        // RC peak-hold decay model between peaks
        const tau = rLoad * cF;
        // Time elapsed since last peak of sin(2*pi*f*t) (peaks at phase 0.25, and 0.75 if full-wave)
        const phase = ((t * freq) % 1 + 1) % 1;
        let dtSincePeak: number;
        if (fullWave) {
          const p2 = ((phase - 0.25) % 0.5 + 0.5) % 0.5;
          dtSincePeak = p2 / freq;
        } else {
          const p1 = ((phase - 0.25) % 1 + 1) % 1;
          dtSincePeak = p1 / freq;
        }
        const vCap = vPeakRect * Math.exp(-dtSincePeak / Math.max(1e-5, tau));
        return Math.max(raw, vCap);
      };

      // Estimate DC average & ripple
      let dcEst: number;
      let acEst: number;
      if (cF <= 0) {
        dcEst = fullWave ? (2 * vPeakRect) / Math.PI : vPeakRect / Math.PI;
        acEst = vPeakRect / 2;
      } else {
        const tau = rLoad * cF;
        const vMin = vPeakRect * Math.exp(-periodRipple / Math.max(1e-5, tau));
        dcEst = (vPeakRect + vMin) / 2;
        acEst = (vPeakRect - vMin) / 2;
      }

      signals['ae101:A2_OUT'] = {
        dc: dcEst,
        acPeak: acEst,
        frequency: fullWave ? freq * 2 : freq,
        waveform: sampleRect,
      };
    }

    // Bottom Bridge Rectifier (D-E -> OUT2)
    const sigD = findNodeSignal('ae101:A2_D', ctx);
    const sigE = findNodeSignal('ae101:A2_E', ctx);
    const hasD = !!(sigD && (sigD.acPeak ?? 0) > 0.5);
    const hasE = !!(sigE && (sigE.acPeak ?? 0) > 0.5);
    const bridgeGndOk = isGrounded('ae101:A2_GND2', ctx) || isGrounded('ae101:A2_GND', ctx);

    if (bridgeGndOk && (hasD || hasE)) {
      const freq = sigD?.frequency ?? sigE?.frequency ?? 50;
      const vPeakDiff =
        hasD && hasE
          ? Math.max(sigD!.acPeak ?? 0, sigE!.acPeak ?? 0) * 2
          : Math.max(sigD?.acPeak ?? 0, sigE?.acPeak ?? 0);
      const vPeakBridge = Math.max(0, vPeakDiff - 1.4);
      const rLoad = j['ae101:A2_K1'] ? 3300 : 100000;
      const cF = j['ae101:A2_K2'] ? 22e-6 : 0;

      const sampleBridge = (t: number): number => {
        const vd = sigD?.waveform ? sigD.waveform(t) : 0;
        const ve = sigE?.waveform ? sigE.waveform(t) : 0;
        const raw = Math.max(0, Math.abs(vd - ve) - 1.4);
        if (cF <= 0) return raw;
        const tau = rLoad * cF;
        const phase = ((t * freq) % 1 + 1) % 1;
        const p2 = ((phase - 0.25) % 0.5 + 0.5) % 0.5;
        const vCap = vPeakBridge * Math.exp(-(p2 / freq) / Math.max(1e-5, tau));
        return Math.max(raw, vCap);
      };

      const tau = rLoad * Math.max(1e-9, cF);
      const vMin = cF > 0 ? vPeakBridge * Math.exp(-(0.5 / freq) / tau) : 0;
      signals['ae101:A2_OUT2'] = {
        dc: cF > 0 ? (vPeakBridge + vMin) / 2 : (2 * vPeakBridge) / Math.PI,
        acPeak: cF > 0 ? (vPeakBridge - vMin) / 2 : vPeakBridge / 2,
        frequency: freq * 2,
        waveform: sampleBridge,
      };
    }
  }

  // ========== A1-3: TRANSIENT PROCESS (1N4001 slow vs 1N4148 fast) ==========
  {
    const sigSlow = findNodeSignal('ae101:A3_A1', ctx);
    const sigFast = findNodeSignal('ae101:A3_A2', ctx);
    const gndOk = isGrounded('ae101:A3_GND', ctx);

    const activeSig = sigSlow ?? sigFast;
    const isSlow = !!sigSlow;

    if (gndOk && activeSig && activeSig.waveform) {
      const freq = activeSig.frequency ?? 1000;
      const trr = isSlow ? 2.2e-6 : 4e-9; // 1N4001 (~2.2us) vs 1N4148 (~4ns)
      const period = 1 / Math.max(1, freq);
      const srcFn = activeSig.waveform;

      const sampleTransient = (t: number): number => {
        const vin = srcFn(t);
        if (vin > 0.7) {
          return vin - 0.7;
        }
        // Negative half-cycle: compute time since falling edge (approx phase = 0.5)
        const phase = ((t * freq) % 1 + 1) % 1;
        if (phase >= 0.5) {
          const dt = (phase - 0.5) * period;
          if (dt < trr * 2.2) {
            // Storage phase (flat negative) + exponential recovery tail
            if (dt < trr * 0.65) {
              return vin * 0.72;
            }
            const decay = Math.exp(-(dt - trr * 0.65) / (trr * 0.45));
            return vin * 0.72 * decay;
          }
        }
        return 0;
      };

      signals['ae101:A3_OUT'] = {
        dc: Math.max(0, ((activeSig.acPeak ?? 0) - 0.7) * 0.45),
        acPeak: activeSig.acPeak ?? 0,
        frequency: freq,
        waveform: sampleTransient,
      };
    }
  }

  // ========== A1-4: BIASED CLIPPER & CLAMPER ==========
  {
    const sigA = findNodeSignal('ae101:A4_A', ctx); // Clipper input
    const sigB = findNodeSignal('ae101:A4_B', ctx); // Clamper input
    const vBias = findDcVoltage('ae101:A4_VC', ctx);
    const gndOk = isGrounded('ae101:A4_GND', ctx);
    const hasJ1 = !!j['ae101:A4_J1']; // D1 cathode to Vc -> clips > Vc+0.7 / clamps top to Vc+0.7
    const hasJ2 = !!j['ae101:A4_J2']; // D2 anode to Vc -> clips < Vc-0.7 / clamps bottom to Vc-0.7

    if (gndOk && sigA && sigA.waveform) {
      const srcFn = sigA.waveform;
      const sampleClip = (t: number): number => {
        let v = srcFn(t);
        if (hasJ1) v = Math.min(v, vBias + 0.7);
        if (hasJ2) v = Math.max(v, vBias - 0.7);
        return v;
      };
      signals['ae101:A4_OUT'] = {
        dc: sigA.dc,
        acPeak: sigA.acPeak ?? 0,
        frequency: sigA.frequency ?? 1000,
        waveform: sampleClip,
      };
    } else if (gndOk && sigB && sigB.waveform) {
      const srcFn = sigB.waveform;
      const peak = sigB.acPeak ?? 0;
      // Clamper shifts DC offset so peak sits at Vc ± 0.7V
      let shift = 0;
      if (hasJ1 && !hasJ2) {
        // Negative clamper: top clamped at Vc + 0.7
        shift = vBias + 0.7 - (sigB.dc + peak);
      } else if (hasJ2 && !hasJ1) {
        // Positive clamper: bottom clamped at Vc - 0.7
        shift = vBias - 0.7 - (sigB.dc - peak);
      }
      const sampleClamp = (t: number): number => srcFn(t) + shift;
      signals['ae101:A4_OUT'] = {
        dc: sigB.dc + shift,
        acPeak: peak,
        frequency: sigB.frequency ?? 1000,
        waveform: sampleClamp,
      };
    }
  }

  return signals;
}
