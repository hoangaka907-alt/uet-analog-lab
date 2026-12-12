import type {
  AFGChannelState,
  AFGState,
  BoardControlState,
  DMMState,
  DTLabState,
  ModuleDefinition,
  NodeSignal,
  SimulationContext,
  TrainerState,
  Wire,
} from '../../types/lab';
import { buildNetlist } from './netlist';

export function sampleAFGChannel(ch: AFGChannelState, tSec: number): number {
  if (!ch.enabled) return 0;
  const loadScale = ch.loadImpedance === '50Ohm' ? 0.5 : 1;
  let amp = (ch.amplitudeVpp / 2) * loadScale;
  const freq = Math.max(0.1, ch.frequency);
  const modFreq = Math.max(1, freq / 10);

  let phase = tSec * freq + (ch.phaseDeg ?? 0) / 360;
  if (ch.modulation === 'FM') {
    phase += 0.35 * Math.sin(2 * Math.PI * modFreq * tSec);
  }
  const normPhase = ((phase % 1) + 1) % 1;
  const duty = Math.max(0.02, Math.min(0.98, (ch.dutyCyclePct ?? 50) / 100));

  let ac = 0;
  switch (ch.waveform) {
    case 'sine':
      ac = amp * Math.sin(2 * Math.PI * normPhase);
      break;
    case 'square':
      ac = normPhase < duty ? amp : -amp;
      break;
    case 'ramp':
      ac = amp * (2 * normPhase - 1);
      break;
    case 'pulse':
      ac = normPhase < Math.min(duty, 0.25) ? amp : -amp;
      break;
    case 'arb': {
      // Damped multi-harmonic arbitrary waveform (sinc / cardiac-like pulse)
      const x = (normPhase - 0.5) * 14;
      ac = amp * (Math.abs(x) < 1e-4 ? 1 : Math.sin(x) / x) * 1.15;
      break;
    }
    case 'noise':
      ac = amp * (Math.sin(tSec * 12345.67) * 0.5 + Math.cos(tSec * 45678.9) * 0.5);
      break;
  }

  if (ch.modulation === 'AM') {
    const env = 0.65 + 0.35 * Math.sin(2 * Math.PI * modFreq * tSec);
    ac *= env;
  }

  return ch.offsetV * loadScale + ac;
}

export interface SimulationOutput {
  nodeSignals: Record<string, NodeSignal>;
  shortCircuit: {
    hasShort: boolean;
    message: string;
    shortedTerminals: string[];
  };
  dvm1Display: string;
  dvm2Display: string;
  dtlabLeds: Record<string, boolean>;
  hiokiDisplay: { value: string; unit: string; modeLabel: string };
}

export function buildSimContext(params: {
  moduleDef: ModuleDefinition;
  mainPower: boolean;
  wires: Wire[];
  boardState: BoardControlState;
  afg: AFGState;
  trainer: TrainerState;
  dtlab: DTLabState;
}): SimulationContext {
  const { moduleDef, mainPower, wires, boardState, afg, trainer, dtlab } = params;
  const netlist = buildNetlist(wires, moduleDef.internalGroundNodes, mainPower, []);

  const adjPosV = +(trainer.adjPosPot * 15).toFixed(2);
  const adjNegV = +(-trainer.adjNegPot * 15).toFixed(2);

  const railVoltages: Record<string, number> = mainPower
    ? {
        'trainer:+12V': 12,
        'trainer:-12V': -12,
        'trainer:+5V': 5,
        'trainer:-5V': -5,
        'trainer:ADJ_POS': adjPosV,
        'trainer:ADJ_NEG': adjNegV,
        'trainer:GND1': 0,
        'trainer:GND2': 0,
        'trainer:GND3': 0,
        'trainer:GND4': 0,
        'trainer:ADJ_GND': 0,
        'dtlab:+5V': 5,
        'dtlab:+12V': 12,
        'dtlab:-5V': -5,
        'dtlab:GND1': 0,
        'dtlab:GND2': 0,
        'dtlab:GND3': 0,
        'dtlab:GND4': 0,
        'dtlab:DS1': dtlab.ds1 * 5,
        'dtlab:DS2': dtlab.ds2 * 5,
      }
    : {
        'trainer:+12V': 0,
        'trainer:-12V': 0,
        'trainer:+5V': 0,
        'trainer:-5V': 0,
        'trainer:ADJ_POS': 0,
        'trainer:ADJ_NEG': 0,
        'trainer:GND1': 0,
        'trainer:GND2': 0,
        'trainer:GND3': 0,
        'trainer:GND4': 0,
        'trainer:ADJ_GND': 0,
        'dtlab:+5V': 0,
        'dtlab:+12V': 0,
        'dtlab:-5V': 0,
        'dtlab:GND1': 0,
        'dtlab:GND2': 0,
        'dtlab:GND3': 0,
        'dtlab:GND4': 0,
        'dtlab:DS1': 0,
        'dtlab:DS2': 0,
      };

  for (let i = 1; i <= 12; i++) {
    const key = `LS${i}`;
    railVoltages[`dtlab:${key}`] = mainPower ? (dtlab.switches[key] ?? 0) * 5 : 0;
  }

  const afgSignals: Record<string, NodeSignal> = {};
  if (mainPower && afg.powerOn) {
    if (afg.ch1.enabled) {
      afgSignals['afg:OUT1'] = {
        dc: afg.ch1.offsetV,
        acPeak: afg.ch1.amplitudeVpp / 2,
        frequency: afg.ch1.frequency,
        waveform: (t) => sampleAFGChannel(afg.ch1, t),
      };
    } else {
      afgSignals['afg:OUT1'] = { dc: 0, acPeak: 0, frequency: afg.ch1.frequency, waveform: () => 0 };
    }

    if (afg.ch2.enabled) {
      afgSignals['afg:OUT2'] = {
        dc: afg.ch2.offsetV,
        acPeak: afg.ch2.amplitudeVpp / 2,
        frequency: afg.ch2.frequency,
        waveform: (t) => sampleAFGChannel(afg.ch2, t),
      };
    } else {
      afgSignals['afg:OUT2'] = { dc: 0, acPeak: 0, frequency: afg.ch2.frequency, waveform: () => 0 };
    }
  } else {
    afgSignals['afg:OUT1'] = { dc: 0, acPeak: 0, waveform: () => 0 };
    afgSignals['afg:OUT2'] = { dc: 0, acPeak: 0, waveform: () => 0 };
  }

  // Tektronix TBS1102C Probe Comp calibration signal (~5V, 1kHz square wave)
  afgSignals['scope:PROBE_COMP'] = mainPower
    ? {
        dc: 2.5,
        acPeak: 2.5,
        frequency: 1000,
        waveform: (t) => ((((t * 1000) % 1) + 1) % 1 < 0.5 ? 5 : 0),
      }
    : { dc: 0, acPeak: 0, waveform: () => 0 };

  // Analog Trainer 50Hz 9Vrms AC Power Supply (center-tapped, 180 deg opposite phase)
  const ac9vPeak = 9 * Math.SQRT2; // ~12.73V
  afgSignals['trainer:AC_9V_1'] = mainPower
    ? {
        dc: 0,
        acPeak: ac9vPeak,
        frequency: 50,
        waveform: (t) => ac9vPeak * Math.sin(2 * Math.PI * 50 * t),
      }
    : { dc: 0, acPeak: 0, frequency: 50, waveform: () => 0 };
  afgSignals['trainer:AC_9V_2'] = mainPower
    ? {
        dc: 0,
        acPeak: ac9vPeak,
        frequency: 50,
        waveform: (t) => -ac9vPeak * Math.sin(2 * Math.PI * 50 * t),
      }
    : { dc: 0, acPeak: 0, frequency: 50, waveform: () => 0 };

  return {
    mainPower,
    netlist,
    boardState,
    railVoltages,
    afgSignals,
    dtlab,
  };
}

export function runSimulation(params: {
  moduleDef: ModuleDefinition;
  mainPower: boolean;
  wires: Wire[];
  boardState: BoardControlState;
  afg: AFGState;
  trainer: TrainerState;
  dmm: DMMState;
  dtlab: DTLabState;
}): SimulationOutput {
  const { moduleDef, mainPower, wires, dmm } = params;
  const ctx = buildSimContext(params);
  const { netlist, railVoltages, afgSignals } = ctx;

  const moduleSignals = moduleDef.solve(ctx);

  // Merge all signals by net root so any terminal on the same wire gets the signal
  const combinedSignals: Record<string, NodeSignal> = {
    ...afgSignals,
    ...moduleSignals,
  };

  for (const [railId, v] of Object.entries(railVoltages)) {
    combinedSignals[railId] = { dc: v, acPeak: 0, waveform: () => v };
  }

  const rootSignals: Record<string, NodeSignal> = {};
  for (const [termId, sig] of Object.entries(combinedSignals)) {
    const root = netlist.find(termId);
    const existing = rootSignals[root];
    // Prefer active/driven signal over pure 0V passive ground if not shorted
    if (!existing || Math.abs(sig.dc) > 1e-6 || (sig.acPeak ?? 0) > 1e-6 || sig.currentMa !== undefined) {
      rootSignals[root] = {
        ...(existing ?? {}),
        ...sig,
        currentMa: sig.currentMa ?? existing?.currentMa,
      };
    }
  }

  const getSignalAt = (termId: string): NodeSignal => {
    if (combinedSignals[termId]) return combinedSignals[termId];
    const root = netlist.find(termId);
    return rootSignals[root] ?? { dc: 0, acPeak: 0, waveform: () => 0 };
  };

  // Resolve DVM1 and DVM2
  const formatDvm = (posId: string, negId: string): string => {
    if (!mainPower) return '';
    const posRoot = netlist.find(posId);
    const negRoot = netlist.find(negId);
    const posHasWire = wires.some((w) => w.from === posId || w.to === posId);
    const negHasWire = wires.some((w) => w.from === negId || w.to === negId);
    if (!posHasWire && !negHasWire) return '0.00';
    if (posRoot === negRoot) return '0.00';
    const vPos = getSignalAt(posId).dc;
    const vNeg = getSignalAt(negId).dc;
    const diff = vPos - vNeg;
    return diff.toFixed(2);
  };

  const dvm1Display = formatDvm('trainer:DVM1_POS', 'trainer:DVM1_NEG');
  const dvm2Display = formatDvm('trainer:DVM2_POS', 'trainer:DVM2_NEG');

  // Resolve Hioki DT4256
  const hiokiDisplay = computeHiokiDisplay(dmm, getSignalAt);

  // Resolve DTLAB-201N LEDs (LED0..LED8)
  const dtlabLeds: Record<string, boolean> = {};
  for (let i = 0; i <= 8; i++) {
    const key = `LED${i}`;
    const sig = getSignalAt(`dtlab:${key}`);
    dtlabLeds[key] = mainPower && (sig.dc >= 2.2 || (sig.acPeak ?? 0) >= 2.2);
  }

  // Propagate resolved signals to scope CH1/CH2
  const resolvedSignals: Record<string, NodeSignal> = { ...combinedSignals };
  resolvedSignals['scope:CH1'] = getSignalAt('scope:CH1');
  resolvedSignals['scope:CH2'] = getSignalAt('scope:CH2');

  return {
    nodeSignals: resolvedSignals,
    shortCircuit: netlist.shortCircuit,
    dvm1Display,
    dvm2Display,
    dtlabLeds,
    hiokiDisplay,
  };
}

function computeHiokiDisplay(
  dmm: DMMState,
  getSignalAt: (id: string) => NodeSignal
): { value: string; unit: string; modeLabel: string } {
  if (dmm.mode === 'OFF') {
    return { value: '', unit: '', modeLabel: 'OFF' };
  }
  if (dmm.hold && dmm.heldDisplay !== null) {
    return {
      value: dmm.heldDisplay,
      unit:
        dmm.mode === 'OHM' || dmm.mode === 'CONT'
          ? 'Ω'
          : dmm.mode === 'CAP'
            ? 'µF'
            : dmm.mode === 'DCA' || dmm.mode === 'ACA' || dmm.mode === 'CLAMP'
              ? 'mA'
              : dmm.mode === 'NCV'
                ? ''
                : 'V',
      modeLabel: dmm.mode,
    };
  }

  const red = dmm.probeRedTerminal;
  const black = dmm.probeBlackTerminal;
  const relSub = dmm.relOn ? (dmm.relOffset ?? 0) : 0;

  if (dmm.mode === 'NCV') {
    if (!red) return { value: 'EF', unit: '', modeLabel: 'NCV' };
    const sigR = getSignalAt(red);
    const level = Math.max(Math.abs(sigR.dc), sigR.acPeak ?? 0);
    if (level >= 6) return { value: 'Hi ----', unit: 'V!', modeLabel: 'NCV' };
    if (level >= 2) return { value: 'Lo --', unit: 'V', modeLabel: 'NCV' };
    return { value: 'EF', unit: '', modeLabel: 'NCV' };
  }

  if (dmm.mode === 'CLAMP') {
    return { value: (0 - relSub).toFixed(2), unit: 'A', modeLabel: 'CLAMP ~A' };
  }

  if (!red || !black) {
    if (dmm.mode === 'OHM' || dmm.mode === 'CONT') return { value: '0.L', unit: 'MΩ', modeLabel: dmm.mode === 'CONT' ? 'CONT' : 'Ω' };
    if (dmm.mode === 'CAP') return { value: '0.00', unit: 'nF', modeLabel: 'CAP' };
    if (dmm.mode === 'DIODE') return { value: '0.L', unit: 'V', modeLabel: 'DIODE' };
    return {
      value: '0.000',
      unit: dmm.mode === 'DCA' || dmm.mode === 'ACA' ? 'mA' : 'V',
      modeLabel: dmm.mode === 'AUTOV' ? 'AUTO V' : dmm.mode,
    };
  }

  const sigR = getSignalAt(red);
  const sigB = getSignalAt(black);

  if (dmm.mode === 'AUTOV') {
    const peak = Math.abs((sigR.acPeak ?? 0) - (sigB.acPeak ?? 0));
    if (peak > 0.25) {
      const rms = peak / Math.SQRT2 - relSub;
      return { value: rms.toFixed(3), unit: 'V', modeLabel: 'AUTO ACV' };
    }
    const diff = sigR.dc - sigB.dc - relSub;
    return { value: diff.toFixed(3), unit: 'V', modeLabel: 'AUTO DCV' };
  }

  if (dmm.mode === 'DCV') {
    const diff = sigR.dc - sigB.dc - relSub;
    if (Math.abs(diff) < 0.6 && !dmm.manualRange) {
      return { value: (diff * 1000).toFixed(1), unit: 'mV', modeLabel: 'DC V' };
    }
    return { value: diff.toFixed(3), unit: 'V', modeLabel: 'DC V' };
  }

  if (dmm.mode === 'ACV') {
    const peak = Math.abs((sigR.acPeak ?? 0) - (sigB.acPeak ?? 0));
    const rms = peak / Math.SQRT2 - relSub;
    return { value: rms.toFixed(3), unit: 'V', modeLabel: 'AC V' };
  }

  if (dmm.mode === 'CONT') {
    if (red === black) return { value: '0.0', unit: 'Ω ♪', modeLabel: 'CONT' };
    const diff = Math.abs(sigR.dc - sigB.dc);
    if (diff < 0.01 && (sigR.acPeak ?? 0) < 0.01 && (sigB.acPeak ?? 0) < 0.01) {
      return { value: '0.4', unit: 'Ω ♪', modeLabel: 'CONT' };
    }
    return { value: '0.L', unit: 'Ω', modeLabel: 'CONT' };
  }

  if (dmm.mode === 'OHM') {
    if (red === black) return { value: '0.0', unit: 'Ω', modeLabel: 'Ω' };
    return { value: (10.0 - relSub).toFixed(2), unit: 'kΩ', modeLabel: 'Ω' };
  }

  if (dmm.mode === 'CAP') {
    return { value: (22.0 - relSub).toFixed(2), unit: 'µF', modeLabel: 'CAP' };
  }

  if (dmm.mode === 'DIODE') {
    const diff = sigR.dc - sigB.dc;
    if (Math.abs(diff) > 0.05 && Math.abs(diff) < 3.5) {
      return { value: Math.abs(diff).toFixed(3), unit: 'V', modeLabel: 'DIODE' };
    }
    return { value: '0.652', unit: 'V', modeLabel: 'DIODE' };
  }

  if (dmm.mode === 'DCA') {
    const iMa =
      (sigR.currentMa !== undefined
        ? sigR.currentMa
        : sigB.currentMa !== undefined
          ? -sigB.currentMa
          : 0) - relSub;
    if (Math.abs(iMa) < 1) {
      return { value: (iMa * 1000).toFixed(1), unit: 'µA', modeLabel: 'DC A' };
    }
    return { value: iMa.toFixed(2), unit: 'mA', modeLabel: 'DC A' };
  }

  if (dmm.mode === 'ACA') {
    const iMa =
      Math.abs(
        sigR.currentMa !== undefined
          ? sigR.currentMa
          : sigB.currentMa !== undefined
            ? sigB.currentMa
            : ((sigR.acPeak ?? 0) / 1000)
      ) / Math.SQRT2;
    return { value: iMa.toFixed(2), unit: 'mA', modeLabel: 'AC A' };
  }

  return { value: '0.00', unit: 'mA', modeLabel: dmm.mode };
}
