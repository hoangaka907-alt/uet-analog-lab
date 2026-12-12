import type React from 'react';

export type WireColor = 'red' | 'blue' | 'black' | 'yellow' | 'green' | 'bnc';

export interface Wire {
  id: string;
  from: string;
  to: string;
  color: WireColor;
  isBnc?: boolean;
}

export type TerminalKind = 'banana' | 'bnc' | 'testpoint';
export type TerminalColor = 'red' | 'blue' | 'black' | 'yellow' | 'green' | 'neutral';

export interface BoardControlState {
  jumpers: Record<string, boolean>;
  pots: Record<string, number>; // normalized 0..1
  memory?: Record<string, number>; // sequential digital states (FF, Latch, Shift)
}

export interface DTLabState {
  switches: Record<string, 0 | 1>; // LS1..LS12
  ds1: 0 | 1; // Debounce / Pulse A/TTL
  ds2: 0 | 1; // Debounce / Pulse B/TTL
}

export type WaveformType = 'sine' | 'square' | 'ramp' | 'pulse' | 'arb' | 'noise';

export interface AFGChannelState {
  enabled: boolean;
  waveform: WaveformType;
  frequency: number; // Hz
  amplitudeVpp: number; // Vpp
  offsetV: number; // V
  phaseDeg: number; // -180..180 deg
  dutyCyclePct: number; // 1..99 %
  loadImpedance: 'HighZ' | '50Ohm';
  modulation: 'OFF' | 'AM' | 'FM';
}

export interface AFGState {
  powerOn: boolean;
  activeChannel: 1 | 2;
  selectedParam: 'freq' | 'ampl' | 'offset' | 'phase' | 'duty';
  activeMenu: 'MAIN' | 'MOD' | 'UTILITY' | 'HELP';
  ch1: AFGChannelState;
  ch2: AFGChannelState;
}

export interface ScopeChannelState {
  enabled: boolean;
  vPerDiv: number;
  offsetDiv: number; // vertical position in divisions (-4..+4)
  probeAtten: 1 | 10;
  coupling: 'DC' | 'AC' | 'GND';
  invert: boolean;
  bwLimit: boolean;
}

export type ScopeMenuType =
  | 'NONE'
  | 'CH1'
  | 'CH2'
  | 'MATH'
  | 'FFT'
  | 'REF'
  | 'CURSOR'
  | 'MEASURE'
  | 'ACQUIRE'
  | 'TRIGGER'
  | 'UTILITY'
  | 'SAVE'
  | 'HELP';

export interface ScopeState {
  running: boolean;
  timePerDiv: number; // seconds/div
  horizPosDiv: number;
  triggerLevelV: number;
  triggerSource: 'CH1' | 'CH2';
  triggerSlope: 'rising' | 'falling';
  triggerMode: 'Auto' | 'Normal';
  showMeasure: boolean;
  showMath: boolean;
  mathOp: 'ADD' | 'SUB' | 'MUL';
  showFft: boolean;
  showRef: boolean;
  refSamples: number[] | null;
  zoomEnabled: boolean;
  acquireMode: 'Sample' | 'PeakDetect' | 'Average';
  cursorMode: 'OFF' | 'VOLTAGE' | 'TIME';
  cursorSource: 'CH1' | 'CH2';
  activeCursor: 'A' | 'B';
  cursorA: number;
  cursorB: number;
  activeMenu: ScopeMenuType;
  menuVisible: boolean;
  ch1: ScopeChannelState;
  ch2: ScopeChannelState;
}

export type DMMMode =
  | 'OFF'
  | 'ACV'
  | 'DCV'
  | 'AUTOV'
  | 'CONT'
  | 'OHM'
  | 'CAP'
  | 'DIODE'
  | 'CLAMP'
  | 'DCA'
  | 'ACA'
  | 'NCV';

export interface DMMState {
  mode: DMMMode;
  hold: boolean;
  heldDisplay: string | null;
  probeRedTerminal: string | null;
  probeBlackTerminal: string | null;
  placingProbe: 'red' | 'black' | null;
  backlight?: boolean;
  filterOn?: boolean;
  relOn?: boolean;
  relOffset?: number;
  manualRange?: boolean;
  maxMinMode?: 'OFF' | 'MAX' | 'MIN';
}

export interface TrainerState {
  adjPosPot: number; // 0..1 -> 0..+15V
  adjNegPot: number; // 0..1 -> 0..-15V
}

export interface ExperimentPreset {
  id: string;
  wires: Omit<Wire, 'id'>[];
  boardState: BoardControlState;
  mainPower: boolean;
  afg?: {
    powerOn?: boolean;
    activeChannel?: 1 | 2;
    ch1?: Partial<AFGChannelState>;
    ch2?: Partial<AFGChannelState>;
  };
  scope?: {
    running?: boolean;
    timePerDiv?: number;
    horizPosDiv?: number;
    triggerLevelV?: number;
    triggerSource?: 'CH1' | 'CH2';
    showMeasure?: boolean;
    showMath?: boolean;
    ch1?: Partial<ScopeChannelState>;
    ch2?: Partial<ScopeChannelState>;
  };
  dmm?: Partial<DMMState>;
  trainer?: Partial<TrainerState>;
  dtlab?: Partial<DTLabState>;
}

export interface SubExperiment {
  id: string;
  code: string;
  title: string;
  boardSection: string;
  objective: string;
  steps: string[];
  errata?: string[];
  tableTitle?: string;
  tableHeaders?: string[];
  tableRows?: string[][];
  preset: ExperimentPreset;
}

export type WaveformSampleFn = (tSec: number) => number;

export interface NodeSignal {
  dc: number;
  acPeak?: number;
  frequency?: number;
  waveform?: WaveformSampleFn;
  resistanceToGnd?: number;
  currentMa?: number;
  isShorted?: boolean;
}

export interface NetlistResult {
  parent: Record<string, string>;
  find: (id: string) => string;
  connected: (a: string, b: string) => boolean;
  getNetMembers: (id: string) => string[];
  shortCircuit: {
    hasShort: boolean;
    message: string;
    shortedTerminals: string[];
  };
}

export interface SimulationContext {
  mainPower: boolean;
  netlist: NetlistResult;
  boardState: BoardControlState;
  railVoltages: Record<string, number>;
  afgSignals: Record<string, NodeSignal>;
  dtlab: DTLabState;
}

export interface BoardComponentProps {
  boardState: BoardControlState;
  onToggleJumper: (id: string) => void;
  onSetPot: (id: string, val: number) => void;
  onDigitalPulse?: (source: 'ds1' | 'ds2' | 'b1' | 'b2') => void;
  nodeSignals: Record<string, NodeSignal>;
  shortedTerminals: Set<string>;
}

export interface ModuleDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  trainerType: 'analog' | 'digital';
  initialBoardState: BoardControlState;
  internalGroundNodes: string[];
  experiments: SubExperiment[];
  solve: (ctx: SimulationContext) => Record<string, NodeSignal>;
  onDigitalPulse?: (
    source: 'ds1' | 'ds2' | 'b1' | 'b2',
    ctx: SimulationContext
  ) => Record<string, number>;
  BoardComponent: React.FC<BoardComponentProps>;
}
