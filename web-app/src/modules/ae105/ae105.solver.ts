import type { NetlistResult, NodeSignal, SimulationContext } from '../../types/lab';

const VSAT = 11.2;
const LM741_FT = 1_000_000; // 1 MHz gain-bandwidth product
const LM741_A0 = 200_000;
const LM741_VOS = 0.000015; // 15 uV input offset -> ~3.00V open-loop output
const LM741_RIN = 1_800_000; // 1.8 MOhm
const LM741_RO = 75; // 75 Ohm

function clamp(v: number, min = -VSAT, max = VSAT): number {
  return Math.max(min, Math.min(max, v));
}

function getDrivenSignal(
  terminalId: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  afgSignals: Record<string, NodeSignal>,
  localSources: Record<string, NodeSignal>
): NodeSignal {
  const root = netlist.find(terminalId);

  // Check AFG sources on this net
  for (const [id, sig] of Object.entries(afgSignals)) {
    if (netlist.find(id) === root && (Math.abs(sig.dc) > 1e-9 || (sig.acPeak ?? 0) > 1e-9)) {
      return sig;
    }
  }

  // Check local board sources (pots, IN/A, etc.)
  for (const [id, sig] of Object.entries(localSources)) {
    if (netlist.find(id) === root) {
      return sig;
    }
  }

  // Check trainer power rails
  for (const [id, v] of Object.entries(railVoltages)) {
    if (netlist.find(id) === root) {
      return { dc: v, acPeak: 0, waveform: () => v };
    }
  }

  return { dc: 0, acPeak: 0, waveform: () => 0 };
}

function isSectionPowered(
  posPin: string,
  negPin: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  mainPower: boolean
): boolean {
  if (!mainPower || netlist.shortCircuit.hasShort) return false;
  const vPos = getDrivenSignal(posPin, netlist, railVoltages, {}, {}).dc;
  const vNeg = getDrivenSignal(negPin, netlist, railVoltages, {}, {}).dc;
  return vPos > 4 && vNeg < -4;
}

export function solveAE105(ctx: SimulationContext): Record<string, NodeSignal> {
  const { mainPower, netlist, boardState, railVoltages, afgSignals } = ctx;
  const out: Record<string, NodeSignal> = {};
  const pots = boardState.pots;
  const jumpers = boardState.jumpers;

  // =========================================================================
  // 1. A5-1: OPAMP CHARACTERISTICS
  // =========================================================================
  const p1Powered = isSectionPowered('a5_1:+12V', 'a5_1:-12V', netlist, railVoltages, mainPower);
  const vcc1 = p1Powered ? getDrivenSignal('a5_1:+12V', netlist, railVoltages, {}, {}).dc : 0;

  // P2: 0..+12V at E
  const vE = p1Powered ? (pots['a5_1:P2'] ?? 0.5) * vcc1 : 0;
  // P1: -67.4mV .. +67.4mV around 0V at H (R1=22k, P1=500, R2=22k)
  const vH = p1Powered ? ((pots['a5_1:P1'] ?? 0.5) - 0.5) * 2 * 0.0674 : 0;

  const localA51: Record<string, NodeSignal> = {
    'a5_1:E': { dc: vE, acPeak: 0, waveform: () => vE },
    'a5_1:H': { dc: vH, acPeak: 0, waveform: () => vH },
    'a5_1:K': { dc: 0, acPeak: 0, waveform: () => 0 },
    'a5_1:L': { dc: 0, acPeak: 0, waveform: () => 0 },
  };

  // Signal at IN/A -> F (directly tied on A5-1)
  const sigIn1 = getDrivenSignal('a5_1:IN_A', netlist, railVoltages, afgSignals, localA51);
  localA51['a5_1:IN_A'] = sigIn1;
  localA51['a5_1:F'] = sigIn1;

  // G is connected to I+ via R3 (100k)
  const sigAtG = getDrivenSignal('a5_1:G', netlist, railVoltages, afgSignals, localA51);
  const iPlusDirectToF = netlist.connected('a5_1:I+', 'a5_1:F') || netlist.connected('a5_1:I+', 'a5_1:IN_A');
  const iPlusToG = netlist.connected('a5_1:I+', 'a5_1:G');

  let sigIPlus: NodeSignal;
  if (iPlusDirectToF) {
    sigIPlus = sigIn1;
  } else if (netlist.connected('a5_1:F', 'a5_1:G') || iPlusToG) {
    // Signal goes through R3 (100k) into LM741 Rin (1.8M)
    const ratio = LM741_RIN / (100_000 + LM741_RIN);
    const base = netlist.connected('a5_1:F', 'a5_1:G') ? sigIn1 : sigAtG;
    sigIPlus = {
      dc: base.dc * ratio,
      acPeak: (base.acPeak ?? 0) * ratio,
      frequency: base.frequency,
      waveform: (t) => (base.waveform ? base.waveform(t) : base.dc) * ratio,
    };
  } else {
    sigIPlus = getDrivenSignal('a5_1:I+', netlist, railVoltages, afgSignals, localA51);
  }

  const isFollower = netlist.connected('a5_1:I-', 'a5_1:O');
  const j1Closed = !!jumpers['a5_1:J1']; // Load R4 = 560 Ohm
  const loadFactor = j1Closed ? 560 / (560 + LM741_RO) : 1;

  let sigOut1: NodeSignal;
  if (!p1Powered) {
    sigOut1 = { dc: 0, acPeak: 0, waveform: () => 0 };
  } else if (isFollower) {
    const f = sigIPlus.frequency ?? 1000;
    const gainMag = 1 / Math.sqrt(1 + (f / LM741_FT) ** 2);
    const phaseLag = Math.atan(f / LM741_FT);
    const delaySec = phaseLag / (2 * Math.PI * Math.max(1, f));
    const totalGain = gainMag * loadFactor;

    sigOut1 = {
      dc: clamp(sigIPlus.dc * totalGain),
      acPeak: (sigIPlus.acPeak ?? 0) * totalGain,
      frequency: sigIPlus.frequency,
      waveform: (t) => {
        const raw = sigIPlus.waveform ? sigIPlus.waveform(t - delaySec) : sigIPlus.dc;
        return clamp(raw * totalGain);
      },
    };
  } else {
    const sigIMinus = getDrivenSignal('a5_1:I-', netlist, railVoltages, afgSignals, localA51);
    sigOut1 = {
      dc: clamp(LM741_A0 * (sigIPlus.dc - sigIMinus.dc + LM741_VOS) * loadFactor),
      acPeak: Math.min(VSAT, LM741_A0 * Math.abs((sigIPlus.acPeak ?? 0) - (sigIMinus.acPeak ?? 0))),
      frequency: sigIPlus.frequency ?? sigIMinus.frequency,
      waveform: (t) => {
        const vp = sigIPlus.waveform ? sigIPlus.waveform(t) : sigIPlus.dc;
        const vn = sigIMinus.waveform ? sigIMinus.waveform(t) : sigIMinus.dc;
        return clamp(LM741_A0 * (vp - vn + LM741_VOS) * loadFactor);
      },
    };
  }

  out['a5_1:E'] = localA51['a5_1:E'];
  out['a5_1:H'] = localA51['a5_1:H'];
  out['a5_1:F'] = sigIn1;
  out['a5_1:IN_A'] = sigIn1;
  out['a5_1:I+'] = sigIPlus;
  out['a5_1:I-'] = isFollower ? sigOut1 : getDrivenSignal('a5_1:I-', netlist, railVoltages, afgSignals, localA51);
  out['a5_1:O'] = sigOut1;
  out['a5_1:OUT_C'] = sigOut1;

  // =========================================================================
  // 2. A5-2: NON-INVERT & INVERT AMP
  // =========================================================================
  const p2Powered = isSectionPowered('a5_2:+12V', 'a5_2:-12V', netlist, railVoltages, mainPower);
  const sigIn2 = getDrivenSignal('a5_2:IN_A', netlist, railVoltages, afgSignals, {});
  out['a5_2:IN_A'] = sigIn2;

  // Parallel feedback resistance from K1 (1k), K2 (2k), K3 (5.1k), K4 (10k)
  let invRf = 0;
  if (jumpers['a5_2:K1']) invRf += 1 / 1000;
  if (jumpers['a5_2:K2']) invRf += 1 / 2000;
  if (jumpers['a5_2:K3']) invRf += 1 / 5100;
  if (jumpers['a5_2:K4']) invRf += 1 / 10000;
  const Rf = invRf > 0 ? 1 / invRf : 1_000_000; // open feedback -> very high gain
  const R1 = 1000;

  const j1 = !!jumpers['a5_2:J1'];
  const j2 = !!jumpers['a5_2:J2'];
  const j3 = !!jumpers['a5_2:J3'];

  let sigOut2: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };
  if (p2Powered) {
    let gain = 0;
    if (j1 && j3 && !j2) {
      // Non-inverting
      gain = 1 + Rf / R1;
    } else if (j2 && !j1) {
      // Inverting (J3 may be open or closed; R1 is connected to IN/A via J2)
      gain = -(Rf / R1);
    }

    if (gain !== 0) {
      const f = sigIn2.frequency ?? 10000;
      const bw = LM741_FT / Math.max(1, Math.abs(gain));
      const bwFactor = 1 / Math.sqrt(1 + (f / bw) ** 2);
      const effGain = gain * bwFactor;

      sigOut2 = {
        dc: clamp(sigIn2.dc * effGain),
        acPeak: Math.min(VSAT, (sigIn2.acPeak ?? 0) * Math.abs(effGain)),
        frequency: sigIn2.frequency,
        waveform: (t) => {
          const v = sigIn2.waveform ? sigIn2.waveform(t) : sigIn2.dc;
          return clamp(v * effGain);
        },
      };
    }
  }
  out['a5_2:OUT_C'] = sigOut2;

  // =========================================================================
  // 3. A5-3: SUMMING & DIFFERENCE AMP
  // =========================================================================
  const p3Powered = isSectionPowered('a5_3:+12V', 'a5_3:-12V', netlist, railVoltages, mainPower);
  const vcc3Pos = p3Powered ? getDrivenSignal('a5_3:+12V', netlist, railVoltages, {}, {}).dc : 0;
  const vcc3Neg = p3Powered ? getDrivenSignal('a5_3:-12V', netlist, railVoltages, {}, {}).dc : 0;

  // P1: 0 .. +6.2V (U1 / E), P2: -6.2V .. 0 (U2), P3: -6.2V .. 0 (U3 / F)
  const vP1 = p3Powered ? (pots['a5_3:P1'] ?? 0.25) * (vcc3Pos * 0.52) : 0;
  const vP2 = p3Powered ? (pots['a5_3:P2'] ?? 0.25) * (vcc3Neg * 0.52) : 0;
  const vP3 = p3Powered ? (pots['a5_3:P3'] ?? 0.25) * (vcc3Neg * 0.52) : 0;

  const localA53: Record<string, NodeSignal> = {
    'a5_3:U1': { dc: vP1, acPeak: 0, waveform: () => vP1 },
    'a5_3:E': { dc: vP1, acPeak: 0, waveform: () => vP1 },
    'a5_3:U2': { dc: vP2, acPeak: 0, waveform: () => vP2 },
    'a5_3:U3': { dc: vP3, acPeak: 0, waveform: () => vP3 },
    'a5_3:F': { dc: vP3, acPeak: 0, waveform: () => vP3 },
  };

  const sigIn3 = getDrivenSignal('a5_3:IN_A', netlist, railVoltages, afgSignals, localA53);
  localA53['a5_3:IN_A'] = sigIn3;
  localA53['a5_3:G'] = sigIn3;

  const sigH = getDrivenSignal('a5_3:H', netlist, railVoltages, afgSignals, localA53); // R5 = 1k
  const sigI = getDrivenSignal('a5_3:I', netlist, railVoltages, afgSignals, localA53); // R6 = 2k
  const sigK = getDrivenSignal('a5_3:K', netlist, railVoltages, afgSignals, localA53); // R7 = 5k

  const hConnected = netlist.getNetMembers('a5_3:H').length > 1;
  const iConnected = netlist.getNetMembers('a5_3:I').length > 1;
  const kConnected = netlist.getNetMembers('a5_3:K').length > 1;

  const j1_3 = !!jumpers['a5_3:J1']; // connects P3 to + input (R8=5.1k to GND, or direct)
  const R9 = 5100;
  const R4 = 1000;

  let sigOut3: NodeSignal = { dc: 0, acPeak: 0, waveform: () => 0 };
  if (p3Powered) {
    const sampleOut3 = (t: number) => {
      const invTerm =
        (R9 / R4) * vP2 +
        (hConnected ? (R9 / 1000) * (sigH.waveform ? sigH.waveform(t) : sigH.dc) : 0) +
        (iConnected ? (R9 / 2000) * (sigI.waveform ? sigI.waveform(t) : sigI.dc) : 0) +
        (kConnected ? (R9 / 5000) * (sigK.waveform ? sigK.waveform(t) : sigK.dc) : 0);

      const nonInvTerm = j1_3 ? vP3 * (1 + R9 / R4) : 0;
      return clamp(nonInvTerm - invTerm);
    };

    const dcVal = sampleOut3(0);
    const freq = sigI.frequency || sigH.frequency || sigK.frequency || 1000;
    const acPeak =
      (iConnected ? (R9 / 2000) * (sigI.acPeak ?? 0) : 0) +
      (hConnected ? (R9 / 1000) * (sigH.acPeak ?? 0) : 0) +
      (kConnected ? (R9 / 5000) * (sigK.acPeak ?? 0) : 0);

    sigOut3 = {
      dc: dcVal,
      acPeak: Math.min(VSAT, acPeak),
      frequency: freq,
      waveform: sampleOut3,
    };
  }

  out['a5_3:U1'] = localA53['a5_3:U1'];
  out['a5_3:E'] = localA53['a5_3:E'];
  out['a5_3:U2'] = localA53['a5_3:U2'];
  out['a5_3:U3'] = localA53['a5_3:U3'];
  out['a5_3:F'] = localA53['a5_3:F'];
  out['a5_3:G'] = sigIn3;
  out['a5_3:IN_A'] = sigIn3;
  out['a5_3:OUT_C'] = sigOut3;

  return out;
}
