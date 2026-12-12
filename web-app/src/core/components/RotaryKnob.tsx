import React, { useRef, useState } from 'react';

interface RotaryKnobProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
  label?: string;
  formatValue?: (val: number) => string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  accentColor?: string;
  capColor?: string;
  stepsList?: number[];
}

export const RotaryKnob: React.FC<RotaryKnobProps> = ({
  value,
  min,
  max,
  step = 0.01,
  onChange,
  label,
  formatValue,
  size = 'md',
  accentColor,
  capColor = '#CBD5E1',
  stepsList,
}) => {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const startYRef = useRef(0);
  const startValRef = useRef(value);
  const startIdxRef = useRef(0);

  const normalized = stepsList
    ? stepsList.indexOf(value) >= 0
      ? stepsList.indexOf(value) / Math.max(1, stepsList.length - 1)
      : 0.5
    : (value - min) / Math.max(1e-9, max - min);

  const angleDeg = -135 + Math.max(0, Math.min(1, normalized)) * 270;

  const sizeCls =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'sm'
        ? 'w-9 h-9'
        : size === 'lg'
          ? 'w-12 h-12'
          : 'w-10 h-10';

  const applyDeltaSteps = (deltaIdx: number, baseIdx: number) => {
    if (stepsList && stepsList.length > 0) {
      const nextIdx = Math.max(0, Math.min(stepsList.length - 1, baseIdx + deltaIdx));
      onChange(stepsList[nextIdx]);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setDragging(true);
    startYRef.current = e.clientY;
    startValRef.current = value;
    if (stepsList) {
      const idx = stepsList.indexOf(value);
      startIdxRef.current = idx >= 0 ? idx : 0;
    }

    const onMove = (ev: PointerEvent) => {
      const dy = startYRef.current - ev.clientY;
      if (stepsList && stepsList.length > 0) {
        const deltaIdx = Math.round(dy / 14);
        applyDeltaSteps(deltaIdx, startIdxRef.current);
      } else {
        const range = max - min;
        const nextRaw = startValRef.current + (dy / 120) * range;
        const snapped = Math.round(nextRaw / step) * step;
        onChange(Math.max(min, Math.min(max, Number(snapped.toFixed(6)))));
      }
    };

    const onUp = () => {
      setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const dir = e.deltaY < 0 ? 1 : -1;
    if (stepsList && stepsList.length > 0) {
      const idx = Math.max(0, stepsList.indexOf(value));
      applyDeltaSteps(dir, idx);
    } else {
      const range = max - min;
      const delta = dir * Math.max(step, range / 40);
      const next = Math.round((value + delta) / step) * step;
      onChange(Math.max(min, Math.min(max, Number(next.toFixed(6)))));
    }
  };

  const displayStr = formatValue ? formatValue(value) : value.toFixed(2);

  return (
    <div
      className="relative inline-flex flex-col items-center gap-0.5 select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {(dragging || hovered) && (
        <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 z-40 rounded bg-slate-900/95 px-1.5 py-0.5 text-[10px] font-mono-tech text-slate-50 shadow-md whitespace-nowrap">
          {displayStr}
        </div>
      )}

      <div
        onPointerDown={handlePointerDown}
        onWheel={handleWheel}
        title={`${label ?? 'Núm xoay'}: ${displayStr} (Kéo lên/xuống hoặc cuộn chuột)`}
        className={`relative rounded-full cursor-ns-resize touch-none flex items-center justify-center transition-shadow ${sizeCls}`}
        style={{
          background: 'radial-gradient(circle at 35% 30%, #F8FAFC, #94A3B8 70%, #475569)',
          boxShadow: accentColor
            ? `0 0 0 2px ${accentColor}, 0 2px 4px rgba(0,0,0,0.35)`
            : '0 2px 4px rgba(0,0,0,0.35)',
        }}
      >
        <div
          className="w-[78%] h-[78%] rounded-full flex items-start justify-center pt-1 shadow-inner border border-slate-500/40"
          style={{
            backgroundColor: capColor,
            transform: `rotate(${angleDeg}deg)`,
          }}
        >
          <div className="w-0.5 h-2.5 rounded-full bg-slate-900" />
        </div>
      </div>

      {label && (
        <span className="text-[9px] font-semibold uppercase tracking-tight text-slate-700 leading-none">
          {label}
        </span>
      )}
    </div>
  );
};
