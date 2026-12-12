import React, { useEffect, useMemo, useRef } from 'react';
import type { NodeSignal, ScopeChannelState, ScopeMenuType } from '../../types/lab';
import { RotaryKnob } from '../components/RotaryKnob';
import { TerminalJack } from '../components/TerminalJack';
import { useLabStore } from '../state/useLabStore';

const V_DIV_STEPS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
const TIME_DIV_STEPS = [
  0.000001, 0.000002, 0.000005,
  0.00001, 0.00002, 0.00005,
  0.0001, 0.0002, 0.0005,
  0.001, 0.002, 0.005,
  0.01, 0.02, 0.05,
];

function formatTimeDiv(s: number): string {
  if (s < 1e-3) return `${+(s * 1e6).toFixed(1)}us`;
  if (s < 1) return `${+(s * 1e3).toFixed(1)}ms`;
  return `${s}s`;
}

function formatFreq(f?: number): string {
  if (!f || f <= 0) return '--';
  if (f >= 1e6) return `${(f / 1e6).toFixed(2)}MHz`;
  if (f >= 1e3) return `${(f / 1e3).toFixed(2)}kHz`;
  return `${f.toFixed(0)}Hz`;
}

function formatVoltage(v: number): string {
  if (Math.abs(v) < 0.5) return `${(v * 1000).toFixed(0)}mV`;
  return `${v.toFixed(2)}V`;
}

interface SoftkeyItem {
  title: string;
  value: string;
  onClick: () => void;
}

interface Props {
  nodeSignals: Record<string, NodeSignal>;
  shortedTerminals: Set<string>;
}

export const TektronixTBS1102C: React.FC<Props> = ({ nodeSignals, shortedTerminals }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scope = useLabStore((s) => s.scope);
  const mainPower = useLabStore((s) => s.mainPower);
  const setScope = useLabStore((s) => s.setScope);

  const ch1Sig = nodeSignals['scope:CH1'] ?? { dc: 0, acPeak: 0, waveform: () => 0 };
  const ch2Sig = nodeSignals['scope:CH2'] ?? { dc: 0, acPeak: 0, waveform: () => 0 };

  const computeStats = (sig: NodeSignal, chCfg: ScopeChannelState) => {
    const rawFn = sig.waveform ?? (() => sig.dc);
    const freq = sig.frequency && sig.frequency > 0 ? sig.frequency : 1000;
    const period = 1 / freq;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    let sumSq = 0;
    const N = 120;
    const vals: number[] = [];
    for (let i = 0; i < N; i++) {
      let v = chCfg.coupling === 'GND' ? 0 : rawFn((i / N) * period);
      if (chCfg.invert) v = -v;
      vals.push(v);
      sum += v;
    }
    const rawAvg = sum / N;
    for (let i = 0; i < N; i++) {
      const v = chCfg.coupling === 'AC' ? vals[i] - rawAvg : vals[i];
      if (v < min) min = v;
      if (v > max) max = v;
      sumSq += v * v;
    }
    const vavg = chCfg.coupling === 'AC' ? 0 : rawAvg;
    const vrms = Math.sqrt(sumSq / N);
    return { vpp: Math.max(0, max - min), vavg, vrms, vmax: max, vmin: min, period, freq };
  };

  const ch1Stats = useMemo(() => computeStats(ch1Sig, scope.ch1), [ch1Sig, scope.ch1]);
  const ch2Stats = useMemo(() => computeStats(ch2Sig, scope.ch2), [ch2Sig, scope.ch2]);

  const evalChannelAt = (
    sig: NodeSignal,
    cfg: ScopeChannelState,
    avgDc: number,
    t: number
  ): number => {
    if (cfg.coupling === 'GND') return 0;
    let v = sig.waveform ? sig.waveform(t) : sig.dc;
    if (cfg.invert) v = -v;
    if (cfg.coupling === 'AC') v -= avgDc;
    return v;
  };

  const openMenu = (menu: ScopeMenuType) => {
    setScope((s) => ({
      ...s,
      activeMenu: menu,
      menuVisible: true,
    }));
  };

  const handleCaptureRef = () => {
    const cols = 10;
    const totalTime = scope.timePerDiv * cols;
    const samples: number[] = [];
    const N = 200;
    const useCh1 = scope.ch1.enabled;
    const sig = useCh1 ? ch1Sig : ch2Sig;
    const cfg = useCh1 ? scope.ch1 : scope.ch2;
    const avg = useCh1 ? ch1Stats.vavg : ch2Stats.vavg;
    for (let i = 0; i <= N; i++) {
      const t = (i / N - 0.5) * totalTime;
      samples.push(evalChannelAt(sig, cfg, avg, t) / cfg.vPerDiv + cfg.offsetDiv);
    }
    setScope((s) => ({ ...s, refSamples: samples, showRef: true }));
  };

  const handleSaveScreenshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `tektronix-tbs1102c-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleSetTrig50 = () => {
    const stats = scope.triggerSource === 'CH1' ? ch1Stats : ch2Stats;
    const mid = (stats.vmax + stats.vmin) / 2;
    setScope((s) => ({ ...s, triggerLevelV: Number(mid.toFixed(2)) }));
  };

  const handleAutoset = () => {
    const pickVDiv = (vpp: number, vmax: number, vmin: number) => {
      const span = Math.max(vpp, Math.abs(vmax) * 1.4, Math.abs(vmin) * 1.4, 0.2);
      const ideal = span / 4.5;
      return V_DIV_STEPS.find((s) => s >= ideal) ?? V_DIV_STEPS[V_DIV_STEPS.length - 1];
    };
    const freq = ch2Sig.frequency || ch1Sig.frequency || 1000;
    const idealTime = 2.5 / (freq * 10);
    const bestTime = TIME_DIV_STEPS.find((t) => t >= idealTime) ?? 0.0005;

    setScope((prev) => ({
      ...prev,
      running: true,
      zoomEnabled: false,
      timePerDiv: bestTime,
      horizPosDiv: 0,
      triggerLevelV: Number((((ch1Stats.vmax + ch1Stats.vmin) / 2) || 0).toFixed(2)),
      ch1: { ...prev.ch1, vPerDiv: pickVDiv(ch1Stats.vpp, ch1Stats.vmax, ch1Stats.vmin), offsetDiv: 0 },
      ch2: { ...prev.ch2, vPerDiv: pickVDiv(ch2Stats.vpp, ch2Stats.vmax, ch2Stats.vmin), offsetDiv: 0 },
    }));
  };

  const handleDefaultSetup = () => {
    setScope((prev) => ({
      ...prev,
      running: true,
      timePerDiv: 0.0005,
      horizPosDiv: 0,
      triggerLevelV: 0,
      triggerSource: 'CH1',
      triggerSlope: 'rising',
      triggerMode: 'Auto',
      showMeasure: true,
      showMath: false,
      showFft: false,
      showRef: false,
      zoomEnabled: false,
      cursorMode: 'OFF',
      activeMenu: 'NONE',
      menuVisible: false,
      ch1: { enabled: true, vPerDiv: 2, offsetDiv: 0, probeAtten: 1, coupling: 'DC', invert: false, bwLimit: false },
      ch2: { enabled: true, vPerDiv: 2, offsetDiv: 0, probeAtten: 1, coupling: 'DC', invert: false, bwLimit: false },
    }));
  };

  // Context-sensitive 5 softkeys (matching real Tektronix TBS1102C UI)
  const softkeys: SoftkeyItem[] = useMemo(() => {
    const cycleCoupling = (c: 'DC' | 'AC' | 'GND'): 'DC' | 'AC' | 'GND' =>
      c === 'DC' ? 'AC' : c === 'AC' ? 'GND' : 'DC';

    if (scope.activeMenu === 'CH1' || scope.activeMenu === 'CH2') {
      const k = scope.activeMenu === 'CH1' ? 'ch1' : 'ch2';
      const ch = scope[k];
      return [
        {
          title: 'Coupling',
          value: ch.coupling,
          onClick: () => setScope((s) => ({ ...s, [k]: { ...s[k], coupling: cycleCoupling(s[k].coupling) } })),
        },
        {
          title: 'BW Limit',
          value: ch.bwLimit ? '20 MHz' : 'Full',
          onClick: () => setScope((s) => ({ ...s, [k]: { ...s[k], bwLimit: !s[k].bwLimit } })),
        },
        {
          title: 'Probe',
          value: `${ch.probeAtten}X`,
          onClick: () => setScope((s) => ({ ...s, [k]: { ...s[k], probeAtten: s[k].probeAtten === 1 ? 10 : 1 } })),
        },
        {
          title: 'Invert',
          value: ch.invert ? 'ON' : 'OFF',
          onClick: () => setScope((s) => ({ ...s, [k]: { ...s[k], invert: !s[k].invert } })),
        },
        {
          title: 'Channel',
          value: ch.enabled ? 'ON' : 'OFF',
          onClick: () => setScope((s) => ({ ...s, [k]: { ...s[k], enabled: !s[k].enabled } })),
        },
      ];
    }

    if (scope.activeMenu === 'CURSOR') {
      return [
        {
          title: 'Type',
          value: scope.cursorMode,
          onClick: () =>
            setScope((s) => ({
              ...s,
              cursorMode: s.cursorMode === 'OFF' ? 'VOLTAGE' : s.cursorMode === 'VOLTAGE' ? 'TIME' : 'OFF',
            })),
        },
        {
          title: 'Source',
          value: scope.cursorSource,
          onClick: () => setScope((s) => ({ ...s, cursorSource: s.cursorSource === 'CH1' ? 'CH2' : 'CH1' })),
        },
        {
          title: 'Select',
          value: `Cursor ${scope.activeCursor}`,
          onClick: () => setScope((s) => ({ ...s, activeCursor: s.activeCursor === 'A' ? 'B' : 'A' })),
        },
        {
          title: 'Reset A/B',
          value: '±1.5 div',
          onClick: () => setScope((s) => ({ ...s, cursorA: 1.5, cursorB: -1.5 })),
        },
        {
          title: 'Close',
          value: 'OFF',
          onClick: () => setScope((s) => ({ ...s, cursorMode: 'OFF', menuVisible: false })),
        },
      ];
    }

    if (scope.activeMenu === 'MATH' || scope.activeMenu === 'FFT') {
      return [
        {
          title: 'Math',
          value: scope.showMath ? 'ON' : 'OFF',
          onClick: () => setScope((s) => ({ ...s, showMath: !s.showMath })),
        },
        {
          title: 'Operator',
          value: scope.mathOp === 'ADD' ? 'CH1+CH2' : scope.mathOp === 'SUB' ? 'CH1-CH2' : 'CH1×CH2',
          onClick: () =>
            setScope((s) => ({
              ...s,
              mathOp: s.mathOp === 'ADD' ? 'SUB' : s.mathOp === 'SUB' ? 'MUL' : 'ADD',
            })),
        },
        {
          title: 'FFT',
          value: scope.showFft ? 'ON' : 'OFF',
          onClick: () => setScope((s) => ({ ...s, showFft: !s.showFft })),
        },
        {
          title: 'FFT Src',
          value: scope.cursorSource,
          onClick: () => setScope((s) => ({ ...s, cursorSource: s.cursorSource === 'CH1' ? 'CH2' : 'CH1' })),
        },
        {
          title: 'Hide Menu',
          value: 'OK',
          onClick: () => setScope((s) => ({ ...s, menuVisible: false })),
        },
      ];
    }

    if (scope.activeMenu === 'TRIGGER') {
      return [
        {
          title: 'Source',
          value: scope.triggerSource,
          onClick: () => setScope((s) => ({ ...s, triggerSource: s.triggerSource === 'CH1' ? 'CH2' : 'CH1' })),
        },
        {
          title: 'Slope',
          value: scope.triggerSlope === 'rising' ? 'Rising ↑' : 'Falling ↓',
          onClick: () =>
            setScope((s) => ({ ...s, triggerSlope: s.triggerSlope === 'rising' ? 'falling' : 'rising' })),
        },
        {
          title: 'Mode',
          value: scope.triggerMode,
          onClick: () => setScope((s) => ({ ...s, triggerMode: s.triggerMode === 'Auto' ? 'Normal' : 'Auto' })),
        },
        {
          title: 'Set 50%',
          value: 'Auto Mid',
          onClick: handleSetTrig50,
        },
        {
          title: 'Force Trig',
          value: 'Trig!',
          onClick: () => setScope((s) => ({ ...s, running: true })),
        },
      ];
    }

    if (scope.activeMenu === 'REF' || scope.activeMenu === 'SAVE') {
      return [
        {
          title: 'Save Ref',
          value: 'Capture',
          onClick: handleCaptureRef,
        },
        {
          title: 'Show Ref',
          value: scope.showRef ? 'ON' : 'OFF',
          onClick: () => setScope((s) => ({ ...s, showRef: !s.showRef })),
        },
        {
          title: 'Clear Ref',
          value: 'Erase',
          onClick: () => setScope((s) => ({ ...s, refSamples: null, showRef: false })),
        },
        {
          title: 'Export',
          value: 'PNG Img',
          onClick: handleSaveScreenshot,
        },
        {
          title: 'Close',
          value: 'OK',
          onClick: () => setScope((s) => ({ ...s, menuVisible: false })),
        },
      ];
    }

    if (scope.activeMenu === 'ACQUIRE') {
      return [
        {
          title: 'Sample',
          value: scope.acquireMode === 'Sample' ? '● Active' : 'Select',
          onClick: () => setScope((s) => ({ ...s, acquireMode: 'Sample' })),
        },
        {
          title: 'Peak Det',
          value: scope.acquireMode === 'PeakDetect' ? '● Active' : 'Select',
          onClick: () => setScope((s) => ({ ...s, acquireMode: 'PeakDetect' })),
        },
        {
          title: 'Average',
          value: scope.acquireMode === 'Average' ? '● Active' : 'Select',
          onClick: () => setScope((s) => ({ ...s, acquireMode: 'Average' })),
        },
        {
          title: 'Zoom 4×',
          value: scope.zoomEnabled ? 'ON' : 'OFF',
          onClick: () => setScope((s) => ({ ...s, zoomEnabled: !s.zoomEnabled })),
        },
        {
          title: 'Close',
          value: 'OK',
          onClick: () => setScope((s) => ({ ...s, menuVisible: false })),
        },
      ];
    }

    // Default / Measure / Utility / Help
    return [
      {
        title: 'Measure',
        value: scope.showMeasure ? 'ON' : 'OFF',
        onClick: () => setScope((s) => ({ ...s, showMeasure: !s.showMeasure })),
      },
      {
        title: 'Cursor',
        value: scope.cursorMode,
        onClick: () => openMenu('CURSOR'),
      },
      {
        title: 'Probe 5V',
        value: '1 kHz',
        onClick: () => openMenu('HELP'),
      },
      {
        title: 'Default',
        value: 'Reset',
        onClick: handleDefaultSetup,
      },
      {
        title: 'Close',
        value: 'OK',
        onClick: () => setScope((s) => ({ ...s, menuVisible: false })),
      },
    ];
  }, [scope, ch1Stats, ch2Stats]);

  // 60fps Canvas Render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#090D16';
      ctx.fillRect(0, 0, w, h);

      const cols = 10;
      const rows = 8;
      const dx = w / cols;
      const dy = h / rows;

      // Grid
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      for (let c = 1; c < cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * dx, 0);
        ctx.lineTo(c * dx, h);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * dy);
        ctx.lineTo(w, r * dy);
        ctx.stroke();
      }

      // Center axes + ticks
      ctx.strokeStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      if (!mainPower) {
        ctx.fillStyle = '#475569';
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('POWER OFF', w / 2, h / 2);
        return;
      }

      const effectiveTimePerDiv = scope.zoomEnabled ? scope.timePerDiv / 4 : scope.timePerDiv;
      const totalTime = effectiveTimePerDiv * cols;

      // Trigger detection (Rising or Falling slope)
      const trigSig = scope.triggerSource === 'CH1' ? ch1Sig : ch2Sig;
      const trigCfg = scope.triggerSource === 'CH1' ? scope.ch1 : scope.ch2;
      const trigAvg = scope.triggerSource === 'CH1' ? ch1Stats.vavg : ch2Stats.vavg;
      const trigFreq = trigSig.frequency && trigSig.frequency > 0 ? trigSig.frequency : 1000;
      const searchWindow = 1 / trigFreq;
      let triggerOffsetSec = 0;
      const steps = 160;
      for (let i = 1; i < steps; i++) {
        const tPrev = ((i - 1) / steps) * searchWindow;
        const tCurr = (i / steps) * searchWindow;
        const vPrev = evalChannelAt(trigSig, trigCfg, trigAvg, tPrev);
        const vCurr = evalChannelAt(trigSig, trigCfg, trigAvg, tCurr);
        const hit =
          scope.triggerSlope === 'rising'
            ? vPrev < scope.triggerLevelV && vCurr >= scope.triggerLevelV
            : vPrev > scope.triggerLevelV && vCurr <= scope.triggerLevelV;
        if (hit) {
          triggerOffsetSec = tCurr;
          break;
        }
      }

      const plotFn = (fn: (t: number) => number, vPerDiv: number, offsetDiv: number, color: string, lineWidth = 2) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        const samples = 320;
        for (let i = 0; i <= samples; i++) {
          const x = (i / samples) * w;
          const t = triggerOffsetSec + ((i / samples - 0.5 - scope.horizPosDiv / cols) * totalTime);
          const v = fn(t);
          const y = h / 2 - (v / vPerDiv + offsetDiv) * dy;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const gndY = h / 2 - offsetDiv * dy;
        ctx.fillStyle = color;
        ctx.fillRect(0, gndY - 3, 6, 6);
      };

      // Ref trace
      if (scope.showRef && scope.refSamples && scope.refSamples.length > 1) {
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        scope.refSamples.forEach((divVal, idx) => {
          const x = (idx / (scope.refSamples!.length - 1)) * w;
          const y = h / 2 - divVal * dy;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (scope.ch1.enabled) {
        plotFn((t) => evalChannelAt(ch1Sig, scope.ch1, ch1Stats.vavg, t), scope.ch1.vPerDiv, scope.ch1.offsetDiv, '#FACC15');
      }
      if (scope.ch2.enabled) {
        plotFn((t) => evalChannelAt(ch2Sig, scope.ch2, ch2Stats.vavg, t), scope.ch2.vPerDiv, scope.ch2.offsetDiv, '#38BDF8');
      }
      if (scope.showMath && scope.ch1.enabled && scope.ch2.enabled) {
        plotFn(
          (t) => {
            const v1 = evalChannelAt(ch1Sig, scope.ch1, ch1Stats.vavg, t);
            const v2 = evalChannelAt(ch2Sig, scope.ch2, ch2Stats.vavg, t);
            if (scope.mathOp === 'ADD') return v1 + v2;
            if (scope.mathOp === 'MUL') return v1 * v2;
            return v1 - v2;
          },
          scope.ch1.vPerDiv,
          0,
          '#F97316',
          1.75
        );
      }

      // FFT Spectrum Overlay (64-pt real DFT)
      if (scope.showFft) {
        const fftSig = scope.cursorSource === 'CH1' ? ch1Sig : ch2Sig;
        const fftCfg = scope.cursorSource === 'CH1' ? scope.ch1 : scope.ch2;
        const fftAvg = scope.cursorSource === 'CH1' ? ch1Stats.vavg : ch2Stats.vavg;
        const N = 64;
        const xArr: number[] = [];
        for (let n = 0; n < N; n++) {
          xArr.push(evalChannelAt(fftSig, fftCfg, fftAvg, (n / N) * totalTime));
        }
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const half = N / 2;
        for (let k = 0; k < half; k++) {
          let re = 0;
          let im = 0;
          for (let n = 0; n < N; n++) {
            const ang = (2 * Math.PI * k * n) / N;
            re += xArr[n] * Math.cos(ang);
            im -= xArr[n] * Math.sin(ang);
          }
          const mag = Math.sqrt(re * re + im * im) / N;
          const db = Math.max(-60, 20 * Math.log10(Math.max(1e-4, mag)));
          const norm = (db + 60) / 70; // 0..1
          const px = (k / (half - 1)) * w;
          const py = h - 18 - norm * (h * 0.55);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Cursors overlay
      if (scope.cursorMode !== 'OFF') {
        ctx.save();
        ctx.setLineDash([4, 3]);
        const drawLine = (valDiv: number, isActive: boolean) => {
          ctx.strokeStyle = isActive ? '#FB7185' : '#FDA4AF';
          ctx.lineWidth = isActive ? 1.6 : 1;
          ctx.beginPath();
          if (scope.cursorMode === 'VOLTAGE') {
            const y = h / 2 - valDiv * dy;
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
          } else {
            const x = w / 2 + valDiv * dx;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
          }
          ctx.stroke();
        };
        drawLine(scope.cursorA, scope.activeCursor === 'A');
        drawLine(scope.cursorB, scope.activeCursor === 'B');
        ctx.restore();
      }

      // Trigger marker on right
      const trigY = h / 2 - (scope.triggerLevelV / trigCfg.vPerDiv + trigCfg.offsetDiv) * dy;
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(w, trigY);
      ctx.lineTo(w - 7, trigY - 4);
      ctx.lineTo(w - 7, trigY + 4);
      ctx.closePath();
      ctx.fill();

      if (scope.running) {
        animId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [scope, mainPower, ch1Sig, ch2Sig, ch1Stats, ch2Stats]);

  // Cursor delta readout
  const cursorReadout = useMemo(() => {
    if (scope.cursorMode === 'OFF') return null;
    if (scope.cursorMode === 'VOLTAGE') {
      const ch = scope.cursorSource === 'CH1' ? scope.ch1 : scope.ch2;
      const vA = (scope.cursorA - ch.offsetDiv) * ch.vPerDiv;
      const vB = (scope.cursorB - ch.offsetDiv) * ch.vPerDiv;
      return `A:${formatVoltage(vA)} B:${formatVoltage(vB)} ΔV:${formatVoltage(Math.abs(vA - vB))}`;
    }
    const effTime = scope.zoomEnabled ? scope.timePerDiv / 4 : scope.timePerDiv;
    const dt = Math.abs(scope.cursorA - scope.cursorB) * effTime;
    const fInv = dt > 1e-9 ? 1 / dt : 0;
    return `Δt:${formatTimeDiv(dt)} 1/Δt:${formatFreq(fInv)}`;
  }, [scope]);

  return (
    <div
      className="rounded-xl border-2 border-[#4B5563] bg-[#E5E7EB] p-2.5 shadow-lg flex flex-col gap-1.5 select-none"
      style={{ width: 620, height: 336 }}
    >
      {/* Top Bezel */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-[15px] tracking-tight text-[#003366]">Tektronix</span>
          <span className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-600">
            TBS 1000C SERIES DIGITAL OSCILLOSCOPE
          </span>
        </div>
        <div className="flex items-center gap-1 text-[8.5px] font-mono-tech">
          <span className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-bold">TBS1102C</span>
          <span className="px-1 py-0.5 rounded bg-slate-300 font-bold text-[#003366]">100 MHz</span>
          <span className="px-1 py-0.5 rounded bg-slate-300 font-bold text-[#003366]">1 GS/s</span>
        </div>
      </div>

      {/* Main Body: Screen + 5 Softkeys (Left) | Hardware Panel (Right) */}
      <div className="flex flex-1 gap-2 min-h-0">
        {/* Screen + Softkey Column */}
        <div className="flex flex-1 min-w-0 gap-1">
          <div className="relative flex-1 rounded-lg bg-[#090D16] border-2 border-slate-700 overflow-hidden">
            <canvas ref={canvasRef} width={310} height={268} className="w-full h-full block" />

            {/* Top HUD */}
            {mainPower && (
              <div className="pointer-events-none absolute top-1 left-1.5 right-1.5 flex items-center justify-between text-[8.5px] font-mono-tech">
                <div className="flex items-center gap-1">
                  <span
                    className={`px-1 rounded font-bold ${
                      scope.running ? 'bg-emerald-600/90 text-white' : 'bg-red-600/90 text-white'
                    }`}
                  >
                    {scope.running ? "Trig'd" : 'STOP'}
                  </span>
                  {scope.zoomEnabled && (
                    <span className="px-1 rounded bg-amber-500 text-slate-950 font-bold">ZOOM 4×</span>
                  )}
                  {scope.showFft && (
                    <span className="px-1 rounded bg-fuchsia-600 text-white font-bold">FFT</span>
                  )}
                </div>
                <span className="text-slate-200 bg-slate-900/80 px-1 rounded">
                  M {formatTimeDiv(scope.zoomEnabled ? scope.timePerDiv / 4 : scope.timePerDiv)} {scope.triggerSource}
                  {scope.triggerSlope === 'rising' ? '↑' : '↓'}
                </span>
              </div>
            )}

            {/* Cursor Readout Box */}
            {mainPower && cursorReadout && (
              <div className="pointer-events-none absolute top-6 left-1.5 rounded bg-rose-950/90 border border-rose-500/60 px-1.5 py-0.5 text-[8.5px] font-mono-tech text-rose-200">
                {cursorReadout}
              </div>
            )}

            {/* On-screen Softkey Sidebar Menu */}
            {mainPower && scope.menuVisible && (
              <div className="absolute top-0 right-0 bottom-0 w-[82px] bg-slate-900/92 border-l border-slate-600 flex flex-col justify-between py-1 px-1">
                <div className="text-[8px] font-bold text-center text-sky-300 uppercase border-b border-slate-700 pb-0.5">
                  {scope.activeMenu}
                </div>
                <div className="flex flex-col justify-between flex-1 py-1 gap-1">
                  {softkeys.map((sk, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={sk.onClick}
                      className="rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 px-1 py-0.5 text-left cursor-pointer"
                    >
                      <div className="text-[7px] text-slate-400 leading-none">{sk.title}</div>
                      <div className="text-[8.5px] font-mono-tech font-bold text-amber-300 leading-tight truncate">
                        {sk.value}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Measurement HUD */}
            {mainPower && (
              <div className="pointer-events-none absolute bottom-1 left-1 right-1 flex flex-wrap items-center justify-between gap-1 text-[8px] font-mono-tech bg-slate-950/85 px-1.5 py-0.5 rounded">
                <span className="text-[#FACC15]">
                  1:{scope.ch1.enabled ? `${scope.ch1.vPerDiv}V ${scope.ch1.coupling}` : 'OFF'}
                  {scope.showMeasure && scope.ch1.enabled
                    ? ` Vpp:${ch1Stats.vpp.toFixed(2)}V Avg:${ch1Stats.vavg.toFixed(2)}V`
                    : ''}
                </span>
                <span className="text-[#38BDF8]">
                  2:{scope.ch2.enabled ? `${scope.ch2.vPerDiv}V ${scope.ch2.coupling}` : 'OFF'}
                  {scope.showMeasure && scope.ch2.enabled
                    ? ` Vpp:${ch2Stats.vpp.toFixed(2)}V f:${formatFreq(ch2Sig.frequency || ch1Sig.frequency)}`
                    : ''}
                </span>
              </div>
            )}
          </div>

          {/* Physical 5 Softkey Buttons + Save + Menu On/Off */}
          <div className="w-7 flex flex-col items-center justify-between py-0.5">
            <button
              type="button"
              onClick={handleSaveScreenshot}
              title="Save PNG Screenshot"
              className="w-6 h-5 rounded-full bg-slate-300 hover:bg-slate-200 border border-slate-500 text-[7px] font-bold text-slate-800 cursor-pointer shadow-xs"
            >
              Save
            </button>
            <div className="flex flex-col gap-2">
              {softkeys.map((sk, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!scope.menuVisible) setScope((s) => ({ ...s, menuVisible: true }));
                    else sk.onClick();
                  }}
                  title={`${sk.title}: ${sk.value}`}
                  className="w-6 h-4 rounded-xs bg-slate-300 hover:bg-sky-200 border border-slate-500 shadow-xs cursor-pointer"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setScope((s) => ({
                  ...s,
                  menuVisible: !s.menuVisible,
                  activeMenu: s.activeMenu === 'NONE' ? 'CH1' : s.activeMenu,
                }))
              }
              title="Menu On/Off"
              className={`w-6 h-5 rounded-full border text-[6.5px] font-bold cursor-pointer shadow-xs ${
                scope.menuVisible
                  ? 'bg-sky-600 text-white border-sky-800'
                  : 'bg-slate-300 text-slate-800 border-slate-500'
              }`}
            >
              Menu
            </button>
          </div>
        </div>

        {/* Right Hardware Control Panel (Exact TBS1102C Photo Layout) */}
        <div className="w-[264px] flex flex-col justify-between bg-[#D1D5DB] rounded-lg p-1.5 border border-slate-400 gap-1">
          {/* Top Row: Multipurpose Knob + 4x3 Function Buttons */}
          <div className="flex items-center gap-1.5 pb-1 border-b border-slate-400">
            <div className="flex flex-col items-center">
              <span className="text-[7px] font-bold text-[#003366]">Multipurpose</span>
              <RotaryKnob
                size="md"
                capColor="#CBD5E1"
                value={scope.activeCursor === 'A' ? scope.cursorA : scope.cursorB}
                min={-4.5}
                max={4.5}
                step={0.1}
                formatValue={(v) => `Cur ${scope.activeCursor}: ${v.toFixed(1)}d`}
                onChange={(v) =>
                  setScope((s) =>
                    s.activeCursor === 'A' ? { ...s, cursorA: v } : { ...s, cursorB: v }
                  )
                }
              />
            </div>

            <div className="grid grid-cols-4 gap-1 flex-1">
              <button
                type="button"
                onClick={() => openMenu('CURSOR')}
                className={`py-0.5 rounded text-[7.5px] font-bold border cursor-pointer ${
                  scope.cursorMode !== 'OFF'
                    ? 'bg-rose-600 text-white border-rose-800'
                    : 'bg-slate-200 text-slate-800 border-slate-400 hover:bg-white'
                }`}
              >
                Cursor
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope((s) => ({ ...s, showMeasure: !s.showMeasure }));
                  openMenu('MEASURE');
                }}
                className={`py-0.5 rounded text-[7.5px] font-bold border cursor-pointer ${
                  scope.showMeasure
                    ? 'bg-sky-700 text-white border-sky-900'
                    : 'bg-slate-200 text-slate-800 border-slate-400'
                }`}
              >
                Measure
              </button>
              <button
                type="button"
                onClick={() => openMenu('HELP')}
                className="py-0.5 rounded text-[7.5px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Help
              </button>
              <button
                type="button"
                onClick={() => setScope((s) => ({ ...s, running: !s.running }))}
                className={`py-0.5 rounded text-[7px] font-bold border cursor-pointer ${
                  scope.running
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-red-600 text-white border-red-800'
                }`}
              >
                Run/Stop
              </button>

              <button
                type="button"
                onClick={() => setScope((s) => ({ ...s, zoomEnabled: !s.zoomEnabled }))}
                className={`py-0.5 rounded text-[7.5px] font-bold border cursor-pointer ${
                  scope.zoomEnabled
                    ? 'bg-amber-500 text-slate-950 border-amber-700'
                    : 'bg-slate-200 text-slate-800 border-slate-400 hover:bg-white'
                }`}
              >
                Zoom
              </button>
              <button
                type="button"
                onClick={() => openMenu('SAVE')}
                className="py-0.5 rounded text-[7px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Save/Rcl
              </button>
              <button
                type="button"
                onClick={handleDefaultSetup}
                className="py-0.5 rounded text-[7px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Default
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope((s) => ({ ...s, running: true }));
                  setTimeout(() => setScope((s) => ({ ...s, running: false })), 80);
                }}
                className="py-0.5 rounded text-[7.5px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-amber-200 cursor-pointer"
              >
                Single
              </button>

              <button
                type="button"
                onClick={() => openMenu('MATH')}
                className="py-0.5 rounded text-[7px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Function
              </button>
              <button
                type="button"
                onClick={() => openMenu('UTILITY')}
                className="py-0.5 rounded text-[7.5px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Utility
              </button>
              <button
                type="button"
                onClick={handleAutoset}
                className="col-span-2 py-0.5 rounded text-[8px] font-extrabold bg-slate-900 hover:bg-slate-700 text-white border border-slate-950 cursor-pointer shadow-xs"
              >
                Autoset
              </button>
            </div>
          </div>

          {/* Middle Section: Vertical | Horizontal | Trigger */}
          <div className="grid grid-cols-[1.55fr_0.8fr_0.8fr] gap-1 items-stretch">
            {/* VERTICAL */}
            <div className="rounded border border-slate-500/80 p-1 flex flex-col justify-between bg-slate-200/40">
              <div className="text-[7.5px] font-extrabold text-center bg-slate-700 text-white rounded-xs mb-1">
                Vertical
              </div>
              <div className="grid grid-cols-3 gap-0.5 items-center justify-items-center">
                {/* M / FFT / R */}
                <div className="flex flex-col gap-1.5 items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setScope((s) => ({ ...s, showMath: !s.showMath }));
                      openMenu('MATH');
                    }}
                    className={`w-6 h-5 rounded-full text-[8px] font-bold border-2 cursor-pointer ${
                      scope.showMath
                        ? 'bg-orange-500 text-white border-orange-700'
                        : 'bg-slate-200 text-slate-800 border-orange-400'
                    }`}
                    title="Math"
                  >
                    M
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScope((s) => ({ ...s, showFft: !s.showFft }));
                      openMenu('FFT');
                    }}
                    className={`w-7 h-5 rounded-full text-[7.5px] font-bold border-2 cursor-pointer ${
                      scope.showFft
                        ? 'bg-fuchsia-600 text-white border-fuchsia-800'
                        : 'bg-slate-200 text-slate-800 border-orange-400'
                    }`}
                    title="FFT Spectrum"
                  >
                    FFT
                  </button>
                  <button
                    type="button"
                    onClick={() => openMenu('REF')}
                    className={`w-6 h-5 rounded-full text-[8px] font-bold border cursor-pointer ${
                      scope.showRef
                        ? 'bg-slate-800 text-white border-slate-950'
                        : 'bg-slate-200 text-slate-800 border-slate-500'
                    }`}
                    title="Ref Trace"
                  >
                    R
                  </button>
                </div>

                {/* CH1 */}
                <div className="flex flex-col items-center gap-1">
                  <RotaryKnob
                    size="xs"
                    value={scope.ch1.offsetDiv}
                    min={-4}
                    max={4}
                    step={0.25}
                    accentColor="#FACC15"
                    formatValue={(v) => `Pos1: ${v.toFixed(1)}d`}
                    onChange={(v) => setScope((s) => ({ ...s, ch1: { ...s.ch1, offsetDiv: v } }))}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (scope.activeMenu === 'CH1' && scope.menuVisible) {
                        setScope((s) => ({ ...s, ch1: { ...s.ch1, enabled: !s.ch1.enabled } }));
                      } else {
                        setScope((s) => ({ ...s, ch1: { ...s.ch1, enabled: true }, activeMenu: 'CH1', menuVisible: true }));
                      }
                    }}
                    className={`w-6 h-4 rounded-full text-[8.5px] font-bold border-2 cursor-pointer ${
                      scope.ch1.enabled
                        ? 'bg-yellow-400 text-slate-950 border-yellow-600'
                        : 'bg-slate-300 text-slate-600 border-yellow-500/60'
                    }`}
                    title="CH1 Menu / Toggle"
                  >
                    1
                  </button>
                  <RotaryKnob
                    size="sm"
                    value={scope.ch1.vPerDiv}
                    min={0.05}
                    max={10}
                    stepsList={V_DIV_STEPS}
                    accentColor="#FACC15"
                    formatValue={(v) => `CH1: ${v} V/div`}
                    onChange={(v) => setScope((s) => ({ ...s, ch1: { ...s.ch1, vPerDiv: v } }))}
                  />
                </div>

                {/* CH2 */}
                <div className="flex flex-col items-center gap-1">
                  <RotaryKnob
                    size="xs"
                    value={scope.ch2.offsetDiv}
                    min={-4}
                    max={4}
                    step={0.25}
                    accentColor="#38BDF8"
                    formatValue={(v) => `Pos2: ${v.toFixed(1)}d`}
                    onChange={(v) => setScope((s) => ({ ...s, ch2: { ...s.ch2, offsetDiv: v } }))}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (scope.activeMenu === 'CH2' && scope.menuVisible) {
                        setScope((s) => ({ ...s, ch2: { ...s.ch2, enabled: !s.ch2.enabled } }));
                      } else {
                        setScope((s) => ({ ...s, ch2: { ...s.ch2, enabled: true }, activeMenu: 'CH2', menuVisible: true }));
                      }
                    }}
                    className={`w-6 h-4 rounded-full text-[8.5px] font-bold border-2 cursor-pointer ${
                      scope.ch2.enabled
                        ? 'bg-sky-400 text-slate-950 border-sky-600'
                        : 'bg-slate-300 text-slate-600 border-sky-500/60'
                    }`}
                    title="CH2 Menu / Toggle"
                  >
                    2
                  </button>
                  <RotaryKnob
                    size="sm"
                    value={scope.ch2.vPerDiv}
                    min={0.05}
                    max={10}
                    stepsList={V_DIV_STEPS}
                    accentColor="#38BDF8"
                    formatValue={(v) => `CH2: ${v} V/div`}
                    onChange={(v) => setScope((s) => ({ ...s, ch2: { ...s.ch2, vPerDiv: v } }))}
                  />
                </div>
              </div>
            </div>

            {/* HORIZONTAL */}
            <div className="rounded border border-slate-500/80 p-1 flex flex-col items-center justify-between bg-slate-200/40">
              <div className="w-full text-[7.5px] font-extrabold text-center bg-slate-700 text-white rounded-xs">
                Horiz
              </div>
              <RotaryKnob
                size="xs"
                value={scope.horizPosDiv}
                min={-5}
                max={5}
                step={0.25}
                formatValue={(v) => `H-Pos: ${v.toFixed(1)}d`}
                onChange={(v) => setScope((s) => ({ ...s, horizPosDiv: v }))}
              />
              <button
                type="button"
                onClick={() => openMenu('ACQUIRE')}
                className="w-full py-0.5 rounded text-[7px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Acquire
              </button>
              <RotaryKnob
                size="sm"
                value={scope.timePerDiv}
                min={0.000001}
                max={0.05}
                stepsList={TIME_DIV_STEPS}
                formatValue={(v) => `${formatTimeDiv(v)}/div`}
                onChange={(v) => setScope((s) => ({ ...s, timePerDiv: v }))}
              />
            </div>

            {/* TRIGGER */}
            <div className="rounded border border-slate-500/80 p-1 flex flex-col items-center justify-between bg-slate-200/40">
              <div className="w-full text-[7.5px] font-extrabold text-center bg-slate-700 text-white rounded-xs">
                Trigger
              </div>
              <button
                type="button"
                onClick={() => openMenu('TRIGGER')}
                className="w-full py-0.5 rounded text-[7.5px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-white cursor-pointer"
              >
                Menu
              </button>
              <RotaryKnob
                size="xs"
                value={scope.triggerLevelV}
                min={-10}
                max={10}
                step={0.2}
                formatValue={(v) => `Trig: ${v.toFixed(1)}V`}
                onChange={(v) => setScope((s) => ({ ...s, triggerLevelV: v }))}
              />
              <button
                type="button"
                onClick={() => {
                  handleSetTrig50();
                  setScope((s) => ({ ...s, running: true }));
                }}
                className="w-full py-0.5 rounded text-[7px] font-bold bg-slate-200 text-slate-800 border border-slate-400 hover:bg-amber-100 cursor-pointer"
                title="Force Trigger / Set 50%"
              >
                Force Trig
              </button>
            </div>
          </div>

          {/* Bottom BNC Row: CH1, CH2, Aux In, Probe Comp */}
          <div className="flex items-center justify-between px-1 pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-extrabold text-slate-800">1</span>
              <TerminalJack id="scope:CH1" kind="bnc" color="yellow" shorted={shortedTerminals.has('scope:CH1')} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-extrabold text-slate-800">2</span>
              <TerminalJack id="scope:CH2" kind="bnc" color="blue" shorted={shortedTerminals.has('scope:CH2')} />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[7.5px] font-bold text-slate-600">Aux</span>
              <TerminalJack id="scope:AUX_IN" kind="bnc" color="neutral" shorted={shortedTerminals.has('scope:AUX_IN')} />
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[6.5px] font-bold text-slate-700 leading-none">Comp ~5V</span>
              <TerminalJack id="scope:PROBE_COMP" size="sm" color="neutral" labelPos="none" shorted={shortedTerminals.has('scope:PROBE_COMP')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
