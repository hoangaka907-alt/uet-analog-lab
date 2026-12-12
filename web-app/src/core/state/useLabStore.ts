import { create } from 'zustand';
import type {
  AFGState,
  BoardControlState,
  DMMMode,
  DMMState,
  DTLabState,
  ExperimentPreset,
  ScopeState,
  TrainerState,
  Wire,
  WireColor,
} from '../../types/lab';
import {
  DEFAULT_MODULE_ID,
  getInitialBoardState,
  getInitialExperimentId,
} from '../../modules/metadata';

export interface ViewTransform {
  panX: number;
  panY: number;
  zoom: number;
}

const DEFAULT_AFG: AFGState = {
  powerOn: true,
  activeChannel: 1,
  selectedParam: 'freq',
  activeMenu: 'MAIN',
  ch1: {
    enabled: false,
    waveform: 'sine',
    frequency: 1000,
    amplitudeVpp: 2,
    offsetV: 0,
    phaseDeg: 0,
    dutyCyclePct: 50,
    loadImpedance: 'HighZ',
    modulation: 'OFF',
  },
  ch2: {
    enabled: false,
    waveform: 'sine',
    frequency: 1000,
    amplitudeVpp: 2,
    offsetV: 0,
    phaseDeg: 0,
    dutyCyclePct: 50,
    loadImpedance: 'HighZ',
    modulation: 'OFF',
  },
};

const DEFAULT_SCOPE: ScopeState = {
  running: true,
  timePerDiv: 0.0005, // 500 us/div
  horizPosDiv: 0,
  triggerLevelV: 0,
  triggerSource: 'CH1',
  triggerSlope: 'rising',
  triggerMode: 'Auto',
  showMeasure: true,
  showMath: false,
  mathOp: 'SUB',
  showFft: false,
  showRef: false,
  refSamples: null,
  zoomEnabled: false,
  acquireMode: 'Sample',
  cursorMode: 'OFF',
  cursorSource: 'CH1',
  activeCursor: 'A',
  cursorA: 1.5,
  cursorB: -1.5,
  activeMenu: 'NONE',
  menuVisible: false,
  ch1: {
    enabled: true,
    vPerDiv: 2,
    offsetDiv: 0,
    probeAtten: 1,
    coupling: 'DC',
    invert: false,
    bwLimit: false,
  },
  ch2: {
    enabled: true,
    vPerDiv: 2,
    offsetDiv: 0,
    probeAtten: 1,
    coupling: 'DC',
    invert: false,
    bwLimit: false,
  },
};

const DEFAULT_DMM: DMMState = {
  mode: 'DCV',
  hold: false,
  heldDisplay: null,
  probeRedTerminal: null,
  probeBlackTerminal: null,
  placingProbe: null,
  backlight: false,
  filterOn: false,
  relOn: false,
  relOffset: 0,
  manualRange: false,
  maxMinMode: 'OFF',
};

const DEFAULT_TRAINER: TrainerState = {
  adjPosPot: 0.2,
  adjNegPot: 0.2,
};

function createDefaultDtlab(): DTLabState {
  const switches: Record<string, 0 | 1> = {};
  for (let i = 1; i <= 12; i++) switches[`LS${i}`] = 0;
  return { switches, ds1: 0, ds2: 0 };
}

// Non-reactive map for fast wire anchor coordinates in logical bench space
export const terminalPositions: Record<string, { x: number; y: number }> = {};

export interface LabStoreState {
  activeModuleId: string;
  activeExperimentId: string;
  mainPower: boolean;
  wires: Wire[];
  pendingWireFrom: string | null;
  selectedWireColor: WireColor;
  boardState: BoardControlState;
  afg: AFGState;
  scope: ScopeState;
  dmm: DMMState;
  trainer: TrainerState;
  dtlab: DTLabState;
  drawerOpen: boolean;
  viewTransform: ViewTransform;
  hiokiPos: { x: number; y: number };
  hiokiMinimized: boolean;
  layoutVersion: number;

  // Actions
  setActiveModule: (moduleId: string) => void;
  setActiveExperiment: (expId: string) => void;
  toggleMainPower: () => void;
  setSelectedWireColor: (color: WireColor) => void;
  startOrCompleteWire: (terminalId: string, preferredColor?: WireColor) => void;
  cancelPendingWire: () => void;
  removeWire: (wireId: string) => void;
  clearWires: () => void;
  toggleJumper: (id: string) => void;
  setPot: (id: string, value: number) => void;
  setAfg: (updater: (prev: AFGState) => AFGState) => void;
  setScope: (updater: (prev: ScopeState) => ScopeState) => void;
  setDmm: (updater: (prev: DMMState) => DMMState) => void;
  setDmmMode: (mode: DMMMode) => void;
  setTrainer: (updater: (prev: TrainerState) => TrainerState) => void;
  toggleDtlabSwitch: (key: string) => void;
  setDtlabDs: (key: 'ds1' | 'ds2', val: 0 | 1) => void;
  setBoardMemory: (memory: Record<string, number>) => void;
  setDrawerOpen: (open: boolean) => void;
  setViewTransform: (updater: (prev: ViewTransform) => ViewTransform) => void;
  resetView: () => void;
  setHiokiPos: (pos: { x: number; y: number }) => void;
  setHiokiMinimized: (min: boolean) => void;
  bumpLayoutVersion: () => void;
  applyPreset: (preset: ExperimentPreset) => void;
  resetCircuit: () => void;
}

function inferWireColor(fromId: string, toId: string, fallback: WireColor): { color: WireColor; isBnc: boolean } {
  const pair = `${fromId} ${toId}`;
  if (fromId.startsWith('scope:') || toId.startsWith('scope:') || fromId.startsWith('afg:') || toId.startsWith('afg:')) {
    return { color: 'bnc', isBnc: true };
  }
  if (pair.includes('+12V') || pair.includes('+5V') || pair.includes('ADJ_POS')) {
    return { color: 'red', isBnc: false };
  }
  if (pair.includes('-12V') || pair.includes('-5V') || pair.includes('ADJ_NEG')) {
    return { color: 'blue', isBnc: false };
  }
  if (pair.includes('GND') || pair.includes(':K') || pair.includes(':L')) {
    return { color: 'black', isBnc: false };
  }
  return { color: fallback, isBnc: false };
}

export const useLabStore = create<LabStoreState>((set, get) => ({
  activeModuleId: DEFAULT_MODULE_ID,
  activeExperimentId: getInitialExperimentId(DEFAULT_MODULE_ID),
  mainPower: true,
  wires: [],
  pendingWireFrom: null,
  selectedWireColor: 'yellow',
  boardState: structuredClone(getInitialBoardState(DEFAULT_MODULE_ID)),
  afg: structuredClone(DEFAULT_AFG),
  scope: structuredClone(DEFAULT_SCOPE),
  dmm: structuredClone(DEFAULT_DMM),
  trainer: structuredClone(DEFAULT_TRAINER),
  dtlab: createDefaultDtlab(),
  drawerOpen: typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  viewTransform: { panX: 0, panY: 0, zoom: 1 },
  hiokiPos: { x: 1360, y: 500 },
  hiokiMinimized: false,
  layoutVersion: 0,

  setActiveModule: (moduleId) => {
    set({
      activeModuleId: moduleId,
      activeExperimentId: getInitialExperimentId(moduleId),
      wires: [],
      pendingWireFrom: null,
      boardState: structuredClone(getInitialBoardState(moduleId)),
    });
  },

  setActiveExperiment: (expId) => set({ activeExperimentId: expId }),

  toggleMainPower: () => set((s) => ({ mainPower: !s.mainPower })),

  setSelectedWireColor: (color) => set({ selectedWireColor: color }),

  startOrCompleteWire: (terminalId, preferredColor) => {
    const state = get();
    // If user is placing a Hioki probe, intercept click!
    if (state.dmm.placingProbe) {
      const probe = state.dmm.placingProbe;
      set((s) => ({
        dmm: {
          ...s.dmm,
          probeRedTerminal: probe === 'red' ? terminalId : s.dmm.probeRedTerminal,
          probeBlackTerminal: probe === 'black' ? terminalId : s.dmm.probeBlackTerminal,
          placingProbe: null,
        },
      }));
      return;
    }

    if (!state.pendingWireFrom) {
      set({ pendingWireFrom: terminalId });
      return;
    }
    if (state.pendingWireFrom === terminalId) {
      set({ pendingWireFrom: null });
      return;
    }

    const from = state.pendingWireFrom;
    const to = terminalId;
    const exists = state.wires.some(
      (w) => (w.from === from && w.to === to) || (w.from === to && w.to === from)
    );
    if (exists) {
      set({ pendingWireFrom: null });
      return;
    }

    const { color, isBnc } = inferWireColor(from, to, preferredColor ?? state.selectedWireColor);
    const newWire: Wire = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      from,
      to,
      color,
      isBnc,
    };
    set({ wires: [...state.wires, newWire], pendingWireFrom: null });
  },

  cancelPendingWire: () => set({ pendingWireFrom: null }),

  removeWire: (wireId) =>
    set((s) => ({ wires: s.wires.filter((w) => w.id !== wireId) })),

  clearWires: () => set({ wires: [], pendingWireFrom: null }),

  toggleJumper: (id) =>
    set((s) => ({
      boardState: {
        ...s.boardState,
        jumpers: {
          ...s.boardState.jumpers,
          [id]: !s.boardState.jumpers[id],
        },
      },
    })),

  setPot: (id, value) =>
    set((s) => ({
      boardState: {
        ...s.boardState,
        pots: {
          ...s.boardState.pots,
          [id]: Math.max(0, Math.min(1, value)),
        },
      },
    })),

  setAfg: (updater) => set((s) => ({ afg: updater(s.afg) })),
  setScope: (updater) => set((s) => ({ scope: updater(s.scope) })),
  setDmm: (updater) => set((s) => ({ dmm: updater(s.dmm) })),
  setDmmMode: (mode) =>
    set((s) => ({
      dmm: {
        ...s.dmm,
        mode,
        heldDisplay: null,
        hold: false,
        relOn: false,
        relOffset: 0,
        maxMinMode: 'OFF',
      },
    })),
  setTrainer: (updater) => set((s) => ({ trainer: updater(s.trainer) })),
  toggleDtlabSwitch: (key) =>
    set((s) => ({
      dtlab: {
        ...s.dtlab,
        switches: {
          ...s.dtlab.switches,
          [key]: s.dtlab.switches[key] === 1 ? 0 : 1,
        },
      },
    })),
  setDtlabDs: (key, val) =>
    set((s) => ({
      dtlab: {
        ...s.dtlab,
        [key]: val,
      },
    })),
  setBoardMemory: (memory) =>
    set((s) => ({
      boardState: {
        ...s.boardState,
        memory,
      },
    })),
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setViewTransform: (updater) => set((s) => ({ viewTransform: updater(s.viewTransform) })),
  resetView: () => set({ viewTransform: { panX: 0, panY: 0, zoom: 1 } }),
  setHiokiPos: (pos) => set({ hiokiPos: pos }),
  setHiokiMinimized: (min) => set({ hiokiMinimized: min }),
  bumpLayoutVersion: () => set((s) => ({ layoutVersion: s.layoutVersion + 1 })),

  applyPreset: (preset) => {
    const baseBoard = getInitialBoardState(get().activeModuleId);
    const wires: Wire[] = preset.wires.map((w, idx) => ({
      ...w,
      id: `preset-w-${idx}-${Date.now()}`,
    }));

    set({
      mainPower: preset.mainPower,
      wires,
      pendingWireFrom: null,
      boardState: {
        jumpers: { ...baseBoard.jumpers, ...preset.boardState.jumpers },
        pots: { ...baseBoard.pots, ...preset.boardState.pots },
        memory: { ...(baseBoard.memory ?? {}), ...(preset.boardState.memory ?? {}) },
      },
      afg: {
        ...DEFAULT_AFG,
        powerOn: preset.afg?.powerOn ?? true,
        activeChannel: preset.afg?.activeChannel ?? 1,
        ch1: { ...DEFAULT_AFG.ch1, ...(preset.afg?.ch1 ?? {}) },
        ch2: { ...DEFAULT_AFG.ch2, ...(preset.afg?.ch2 ?? {}) },
      },
      scope: {
        ...DEFAULT_SCOPE,
        running: preset.scope?.running ?? true,
        timePerDiv: preset.scope?.timePerDiv ?? DEFAULT_SCOPE.timePerDiv,
        horizPosDiv: preset.scope?.horizPosDiv ?? 0,
        triggerLevelV: preset.scope?.triggerLevelV ?? 0,
        triggerSource: preset.scope?.triggerSource ?? 'CH1',
        showMeasure: preset.scope?.showMeasure ?? true,
        showMath: preset.scope?.showMath ?? false,
        ch1: { ...DEFAULT_SCOPE.ch1, ...(preset.scope?.ch1 ?? {}) },
        ch2: { ...DEFAULT_SCOPE.ch2, ...(preset.scope?.ch2 ?? {}) },
      },
      dmm: {
        ...DEFAULT_DMM,
        ...(preset.dmm ?? {}),
        placingProbe: null,
      },
      trainer: {
        ...DEFAULT_TRAINER,
        ...(preset.trainer ?? {}),
      },
      dtlab: {
        switches: {
          ...createDefaultDtlab().switches,
          ...(preset.dtlab?.switches ?? {}),
        },
        ds1: preset.dtlab?.ds1 ?? 0,
        ds2: preset.dtlab?.ds2 ?? 0,
      },
    });
  },

  resetCircuit: () => {
    const baseBoard = getInitialBoardState(get().activeModuleId);
    set({
      wires: [],
      pendingWireFrom: null,
      boardState: structuredClone(baseBoard),
      afg: structuredClone(DEFAULT_AFG),
      scope: structuredClone(DEFAULT_SCOPE),
      dmm: structuredClone(DEFAULT_DMM),
      trainer: structuredClone(DEFAULT_TRAINER),
      dtlab: createDefaultDtlab(),
    });
  },
}));
