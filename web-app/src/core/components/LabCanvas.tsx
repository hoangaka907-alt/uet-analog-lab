import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { getModuleById } from '../../modules/registry';
import { buildSimContext, runSimulation } from '../engine/simulator';
import { useLabStore } from '../state/useLabStore';
import { AnalogTrainingSystem } from '../instruments/AnalogTrainingSystem';
import { DigitalTrainingSystem } from '../instruments/DigitalTrainingSystem';
import { TektronixTBS1102C } from '../instruments/TektronixTBS1102C';
import { TektronixAFG1022 } from '../instruments/TektronixAFG1022';
import { HiokiDT4256 } from '../instruments/HiokiDT4256';
import { WireLayer } from './WireLayer';

export const LabCanvas: React.FC = () => {
  const activeModuleId = useLabStore((s) => s.activeModuleId);
  const mainPower = useLabStore((s) => s.mainPower);
  const wires = useLabStore((s) => s.wires);
  const pendingWireFrom = useLabStore((s) => s.pendingWireFrom);
  const boardState = useLabStore((s) => s.boardState);
  const afg = useLabStore((s) => s.afg);
  const trainer = useLabStore((s) => s.trainer);
  const dmm = useLabStore((s) => s.dmm);
  const dtlab = useLabStore((s) => s.dtlab);
  const hiokiPos = useLabStore((s) => s.hiokiPos);
  const viewTransform = useLabStore((s) => s.viewTransform);

  const cancelPendingWire = useLabStore((s) => s.cancelPendingWire);
  const setViewTransform = useLabStore((s) => s.setViewTransform);
  const setBoardMemory = useLabStore((s) => s.setBoardMemory);
  const bumpLayoutVersion = useLabStore((s) => s.bumpLayoutVersion);

  const containerRef = useRef<HTMLDivElement>(null);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number; midX: number; midY: number; panX: number; panY: number } | null>(null);
  const [cursorStagePos, setCursorStagePos] = useState<{ x: number; y: number } | null>(null);

  const moduleDef = getModuleById(activeModuleId);

  const fitBenchToScreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fitZoom = Math.min(
      0.95,
      Math.max(0.24, Math.min((rect.width - 24) / 1600, (rect.height - 60) / 620))
    );
    setViewTransform(() => ({
      zoom: Number(fitZoom.toFixed(2)),
      panX: Math.max(8, (rect.width - 1580 * fitZoom) / 2),
      panY: Math.max(12, (rect.height - 600 * fitZoom) / 2),
    }));
    setTimeout(bumpLayoutVersion, 80);
  }, [setViewTransform, bumpLayoutVersion]);

  const focusArea = useCallback(
    (targetX: number, targetY: number, targetW: number, targetH: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const z = Math.min(1.15, Math.max(0.35, Math.min((rect.width - 24) / targetW, (rect.height - 80) / targetH)));
      setViewTransform(() => ({
        zoom: Number(z.toFixed(2)),
        panX: rect.width / 2 - (targetX + targetW / 2) * z,
        panY: (rect.height - 40) / 2 - (targetY + targetH / 2) * z,
      }));
    },
    [setViewTransform]
  );

  useEffect(() => {
    fitBenchToScreen();
  }, [fitBenchToScreen, activeModuleId]);

  const simOutput = useMemo(
    () =>
      runSimulation({
        moduleDef,
        mainPower,
        wires,
        boardState,
        afg,
        trainer,
        dmm,
        dtlab,
      }),
    [moduleDef, mainPower, wires, boardState, afg, trainer, dmm, dtlab]
  );

  const handleDigitalPulse = useCallback(
    (source: 'ds1' | 'ds2' | 'b1' | 'b2') => {
      if (!mainPower || !moduleDef.onDigitalPulse) return;
      const ctx = buildSimContext({
        moduleDef,
        mainPower,
        wires,
        boardState,
        afg,
        trainer,
        dtlab,
      });
      const nextMemory = moduleDef.onDigitalPulse(source, ctx);
      setBoardMemory(nextMemory);
    },
    [mainPower, moduleDef, wires, boardState, afg, trainer, dtlab, setBoardMemory]
  );

  const shortedSet = useMemo(
    () => new Set(simOutput.shortCircuit.shortedTerminals),
    [simOutput.shortCircuit.shortedTerminals]
  );

  const toggleJumper = useLabStore((s) => s.toggleJumper);
  const setPot = useLabStore((s) => s.setPot);
  const BoardComponent = moduleDef.BoardComponent;

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    setViewTransform((prev) => {
      const nextZoom = Math.max(0.22, Math.min(1.8, prev.zoom * factor));
      const scaleChange = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        panX: mx - (mx - prev.panX) * scaleChange,
        panY: my - (my - prev.panY) * scaleChange,
      };
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = containerRef.current?.getBoundingClientRect();
      const midX = ((pts[0].x + pts[1].x) / 2) - (rect?.left ?? 0);
      const midY = ((pts[0].y + pts[1].y) / 2) - (rect?.top ?? 0);
      pinchStartRef.current = {
        dist,
        zoom: viewTransform.zoom,
        midX,
        midY,
        panX: viewTransform.panX,
        panY: viewTransform.panY,
      };
      panStartRef.current = null;
      return;
    }

    if (e.button === 2 && pendingWireFrom) {
      cancelPendingWire();
      return;
    }
    if (e.target !== e.currentTarget && e.button !== 1) return;
    if (pendingWireFrom && e.button === 0) {
      cancelPendingWire();
      return;
    }
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: viewTransform.panX,
      panY: viewTransform.panY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // 2-finger pinch-to-zoom on mobile
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const start = pinchStartRef.current;
      const nextZoom = Math.max(0.22, Math.min(1.8, start.zoom * (dist / Math.max(10, start.dist))));
      const scaleChange = nextZoom / start.zoom;
      setViewTransform(() => ({
        zoom: nextZoom,
        panX: start.midX - (start.midX - start.panX) * scaleChange,
        panY: start.midY - (start.midY - start.panY) * scaleChange,
      }));
      return;
    }

    if (pendingWireFrom) {
      const stage = document.getElementById('bench-stage');
      if (stage) {
        const sr = stage.getBoundingClientRect();
        setCursorStagePos({
          x: (e.clientX - sr.left) / viewTransform.zoom,
          y: (e.clientY - sr.top) / viewTransform.zoom,
        });
      }
    } else if (cursorStagePos) {
      setCursorStagePos(null);
    }

    if (!panStartRef.current) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setViewTransform((prev) => ({
      ...prev,
      panX: panStartRef.current!.panX + dx,
      panY: panStartRef.current!.panY + dy,
    }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    panStartRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => {
        if (pendingWireFrom) {
          e.preventDefault();
          cancelPendingWire();
        }
      }}
      className="relative w-full h-[calc(100dvh-52px)] bench-grid overflow-hidden touch-none cursor-grab active:cursor-grabbing"
    >
      {/* Short-circuit Toast */}
      {simOutput.shortCircuit.hasShort && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-lg bg-red-600 text-white px-4 py-2.5 shadow-xl border border-red-300 animate-bounce max-w-[92vw]">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-semibold">{simOutput.shortCircuit.message}</span>
        </div>
      )}

      {/* Pending wire hint */}
      {pendingWireFrom && (
        <div className="absolute top-3 left-3 z-40 rounded-md bg-slate-900/90 text-amber-300 px-3 py-1.5 text-[11px] font-medium shadow border border-amber-500/40 max-w-[90vw]">
          Đang kéo dây từ <span className="font-mono-tech font-bold">{pendingWireFrom}</span> — Chạm chốt đích để nối
        </div>
      )}

      {/* Probe placement hint */}
      {dmm.placingProbe && (
        <div className="absolute top-3 left-3 z-40 rounded-md bg-purple-900/95 text-white px-3 py-1.5 text-[11px] font-medium shadow border border-purple-400 max-w-[90vw]">
          Chọn điểm chạm cho <b>{dmm.placingProbe === 'red' ? 'Que Đỏ (+)' : 'Que Đen (COM)'}</b>
        </div>
      )}

      {/* Transformed Logical Bench Stage */}
      <div
        id="bench-stage"
        style={{
          transform: `translate(${viewTransform.panX}px, ${viewTransform.panY}px) scale(${viewTransform.zoom})`,
          transformOrigin: '0 0',
          width: 1600,
          height: 640,
        }}
        className="relative"
      >
        <div className="flex items-start gap-5">
          {/* Left Column: Stacked TBS1102C + AFG1022 */}
          <div className="flex flex-col gap-4 shrink-0">
            <TektronixTBS1102C nodeSignals={simOutput.nodeSignals} shortedTerminals={shortedSet} />
            <TektronixAFG1022 shortedTerminals={shortedSet} />
          </div>

          {/* Center/Right: Analog or Digital Training System */}
          <div className="shrink-0">
            {moduleDef.trainerType === 'digital' ? (
              <DigitalTrainingSystem
                dtlabLeds={simOutput.dtlabLeds}
                shortedTerminals={shortedSet}
                onClockPulse={(src) => handleDigitalPulse(src)}
              >
                <BoardComponent
                  boardState={boardState}
                  onToggleJumper={toggleJumper}
                  onSetPot={setPot}
                  onDigitalPulse={handleDigitalPulse}
                  nodeSignals={simOutput.nodeSignals}
                  shortedTerminals={shortedSet}
                />
              </DigitalTrainingSystem>
            ) : (
              <AnalogTrainingSystem
                dvm1Display={simOutput.dvm1Display}
                dvm2Display={simOutput.dvm2Display}
                shortedTerminals={shortedSet}
              >
                <BoardComponent
                  boardState={boardState}
                  onToggleJumper={toggleJumper}
                  onSetPot={setPot}
                  nodeSignals={simOutput.nodeSignals}
                  shortedTerminals={shortedSet}
                />
              </AnalogTrainingSystem>
            )}
          </div>
        </div>

        {/* Draggable Hioki DT4256 */}
        <HiokiDT4256 hiokiDisplay={simOutput.hiokiDisplay} />

        {/* Wire SVG Overlay */}
        <WireLayer cursorStagePos={cursorStagePos} />
      </div>

      {/* Desktop Zoom Controls */}
      <div className="hidden lg:flex absolute bottom-3 left-3 z-40 items-center gap-1 rounded-lg bg-slate-900/90 text-slate-100 p-1 shadow-lg border border-slate-700">
        <button
          type="button"
          onClick={() =>
            setViewTransform((v) => ({ ...v, zoom: Math.max(0.22, +(v.zoom - 0.1).toFixed(2)) }))
          }
          className="p-1.5 rounded hover:bg-slate-700 cursor-pointer"
          title="Thu nhỏ"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="px-1.5 text-[11px] font-mono-tech">{Math.round(viewTransform.zoom * 100)}%</span>
        <button
          type="button"
          onClick={() =>
            setViewTransform((v) => ({ ...v, zoom: Math.min(1.8, +(v.zoom + 0.1).toFixed(2)) }))
          }
          className="p-1.5 rounded hover:bg-slate-700 cursor-pointer"
          title="Phóng to"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={fitBenchToScreen}
          className="p-1.5 rounded hover:bg-slate-700 cursor-pointer"
          title="Vừa màn hình"
        >
          <Maximize className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile / Tablet Quick-Focus Bar */}
      <div className="lg:hidden absolute bottom-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-full bg-slate-900/92 text-slate-100 px-2 py-1 shadow-xl border border-slate-700 max-w-[96vw] overflow-x-auto">
        <button
          type="button"
          onClick={() => focusArea(640, 0, 920, 590)}
          className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-600 text-white whitespace-nowrap cursor-pointer"
        >
          Bản mạch
        </button>
        <button
          type="button"
          onClick={() => focusArea(0, 0, 620, 336)}
          className="px-2.5 py-1 rounded-full text-[11px] font-medium hover:bg-slate-700 whitespace-nowrap cursor-pointer"
        >
          Oscilloscope
        </button>
        <button
          type="button"
          onClick={() => focusArea(0, 352, 620, 244)}
          className="px-2.5 py-1 rounded-full text-[11px] font-medium hover:bg-slate-700 whitespace-nowrap cursor-pointer"
        >
          Máy phát
        </button>
        <button
          type="button"
          onClick={() => focusArea(hiokiPos.x, hiokiPos.y, 215, 290)}
          className="px-2.5 py-1 rounded-full text-[11px] font-medium hover:bg-slate-700 whitespace-nowrap cursor-pointer"
        >
          Hioki
        </button>
        <button
          type="button"
          onClick={fitBenchToScreen}
          className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-800 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
        >
          Toàn cảnh
        </button>
      </div>
    </div>
  );
};
