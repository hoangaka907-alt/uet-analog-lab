import React, { useEffect, useRef } from 'react';
import type { TerminalColor, TerminalKind } from '../../types/lab';
import { terminalPositions, useLabStore } from '../state/useLabStore';

interface TerminalJackProps {
  id: string;
  label?: string;
  kind?: TerminalKind;
  color?: TerminalColor;
  size?: 'sm' | 'md' | 'lg';
  labelPos?: 'top' | 'bottom' | 'left' | 'right' | 'none';
  shorted?: boolean;
  className?: string;
}

const COLOR_MAP: Record<TerminalColor, { ring: string; inner: string }> = {
  red: { ring: '#EF4444', inner: '#7F1D1D' },
  blue: { ring: '#3B82F6', inner: '#1E3A8A' },
  black: { ring: '#18181B', inner: '#09090B' },
  yellow: { ring: '#EAB308', inner: '#713F12' },
  green: { ring: '#22C55E', inner: '#14532D' },
  neutral: { ring: '#64748B', inner: '#1E293B' },
};

export const TerminalJack: React.FC<TerminalJackProps> = ({
  id,
  label,
  kind = 'banana',
  color = 'neutral',
  size = 'md',
  labelPos = 'top',
  shorted = false,
  className = '',
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const pendingWireFrom = useLabStore((s) => s.pendingWireFrom);
  const startOrCompleteWire = useLabStore((s) => s.startOrCompleteWire);
  const placingProbe = useLabStore((s) => s.dmm.placingProbe);
  const probeRed = useLabStore((s) => s.dmm.probeRedTerminal);
  const probeBlack = useLabStore((s) => s.dmm.probeBlackTerminal);
  const zoom = useLabStore((s) => s.viewTransform.zoom);
  const panX = useLabStore((s) => s.viewTransform.panX);
  const panY = useLabStore((s) => s.viewTransform.panY);
  const hiokiPos = useLabStore((s) => s.hiokiPos);
  const hiokiMinimized = useLabStore((s) => s.hiokiMinimized);
  const activeModuleId = useLabStore((s) => s.activeModuleId);

  useEffect(() => {
    const updatePos = () => {
      const el = ref.current;
      const stage = document.getElementById('bench-stage');
      if (!el || !stage) return;
      const rect = el.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const x = (rect.left + rect.width / 2 - stageRect.left) / zoom;
      const y = (rect.top + rect.height / 2 - stageRect.top) / zoom;
      terminalPositions[id] = { x, y };
    };
    updatePos();
    const raf = requestAnimationFrame(updatePos);
    return () => cancelAnimationFrame(raf);
  }, [id, zoom, panX, panY, hiokiPos.x, hiokiPos.y, hiokiMinimized, activeModuleId]);

  const isSource = pendingWireFrom === id;
  const isRedProbe = probeRed === id;
  const isBlackProbe = probeBlack === id;

  const sizePx =
    kind === 'bnc'
      ? 'w-7 h-7'
      : size === 'lg'
        ? 'w-5 h-5'
        : size === 'sm'
          ? 'w-3.5 h-3.5'
          : 'w-4 h-4';

  const palette = COLOR_MAP[color];

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const preferred =
      color === 'red' || color === 'blue' || color === 'black' || color === 'yellow' || color === 'green'
        ? color
        : undefined;
    startOrCompleteWire(id, preferred);
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {label && labelPos !== 'none' && (
        <span
          className={`pointer-events-none absolute whitespace-nowrap text-[9px] font-bold tracking-tight text-slate-800 ${
            labelPos === 'top'
              ? '-top-3.5 left-1/2 -translate-x-1/2'
              : labelPos === 'bottom'
                ? '-bottom-3.5 left-1/2 -translate-x-1/2'
                : labelPos === 'left'
                  ? 'right-full mr-1 top-1/2 -translate-y-1/2'
                  : 'left-full ml-1 top-1/2 -translate-y-1/2'
          }`}
        >
          {label}
        </span>
      )}

      <button
        ref={ref}
        type="button"
        onClick={handleClick}
        title={`${label ?? id} — Click để nối dây hoặc chạm que đo`}
        className={`relative flex items-center justify-center rounded-full transition-transform cursor-pointer focus:outline-none ${sizePx} ${
          isSource
            ? 'ring-2 ring-amber-400 scale-125 z-20'
            : pendingWireFrom
              ? 'hover:ring-2 hover:ring-sky-400 hover:scale-125'
              : placingProbe
                ? 'hover:ring-2 hover:ring-purple-500 hover:scale-125'
                : 'hover:scale-115'
        } ${shorted ? 'short-pulse ring-2 ring-red-500' : ''}`}
        style={
          kind === 'bnc'
            ? {
                background: 'radial-gradient(circle at 35% 35%, #E2E8F0, #94A3B8 60%, #475569)',
                border: `2.5px solid ${palette.ring}`,
                boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.7), 0 1px 3px rgba(0,0,0,0.4)',
              }
            : {
                backgroundColor: palette.ring,
                border: '1.5px solid rgba(15,23,42,0.45)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.4), 0 1px 2px rgba(0,0,0,0.25)',
              }
        }
      >
        <span
          className={`rounded-full ${kind === 'bnc' ? 'w-2.5 h-2.5' : size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}
          style={{ backgroundColor: kind === 'bnc' ? '#0F172A' : palette.inner }}
        />

        {isRedProbe && (
          <span
            title="Que đo Đỏ (+) Hioki"
            className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-red-500 border border-white shadow text-[7px] font-bold text-white flex items-center justify-center"
          >
            +
          </span>
        )}
        {isBlackProbe && (
          <span
            title="Que đo Đen (COM) Hioki"
            className="absolute -bottom-2 -right-2 w-3 h-3 rounded-full bg-zinc-900 border border-white shadow text-[7px] font-bold text-white flex items-center justify-center"
          >
            -
          </span>
        )}
      </button>
    </div>
  );
};
