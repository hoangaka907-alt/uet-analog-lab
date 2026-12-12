import React from 'react';
import { RotaryKnob } from './RotaryKnob';

/** Outer UET-FET white silkscreen PCB frame with header, 2x10 header footprint, and 4 edge notches. */
export const UetPcbFrame: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  return (
    <div className="relative w-full h-full rounded-[2px] bg-[#FCFCFA] border-2 border-slate-900 p-1.5 flex flex-col gap-1 text-slate-900 shadow-[inset_0_0_0_1px_rgba(15,23,42,0.12)] overflow-hidden select-none">
      {/* 4 outer mounting screw notches matching real UET PCBs */}
      <span className="pointer-events-none absolute -top-[1px] left-1/2 -translate-x-1/2 w-3.5 h-1.5 rounded-b-full bg-slate-400/70 border border-t-0 border-slate-900 z-20" />
      <span className="pointer-events-none absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-3.5 h-1.5 rounded-t-full bg-slate-400/70 border border-b-0 border-slate-900 z-20" />
      <span className="pointer-events-none absolute top-1/2 -left-[1px] -translate-y-1/2 w-1.5 h-3.5 rounded-r-full bg-slate-400/70 border border-l-0 border-slate-900 z-20" />
      <span className="pointer-events-none absolute top-1/2 -right-[1px] -translate-y-1/2 w-1.5 h-3.5 rounded-l-full bg-slate-400/70 border border-r-0 border-slate-900 z-20" />

      {/* Top PCB Silkscreen Header */}
      <div className="flex items-center justify-between border-b-[1.5px] border-slate-900 pb-0.5 px-1 shrink-0">
        <span className="text-[11px] font-black tracking-wide text-slate-950 font-mono-tech">
          {title}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[9.5px] font-bold italic text-slate-700">
            Designed by UET-FET
          </span>
          {/* 2x10 Pin Header Footprint */}
          <div
            className="hidden sm:grid grid-cols-10 gap-[2px] px-1 py-[2px] border border-slate-900 rounded-[1px] bg-white"
            title="UET Module Bus Header (2x10)"
          >
            {Array.from({ length: 20 }).map((_, idx) => (
              <span
                key={idx}
                className="w-[3px] h-[3px] rounded-full border border-slate-900 bg-slate-200"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Board Content */}
      <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
};

/** Sub-circuit silkscreen block with black title strip matching real UET boards. */
export const UetSubBlock: React.FC<{
  title: string;
  code?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}> = ({ title, code, className = '', bodyClassName = '', children }) => (
  <div
    className={`rounded-[1px] border-[1.5px] border-slate-900 bg-white flex flex-col min-h-0 overflow-hidden ${className}`}
  >
    <div className="flex items-center justify-between bg-slate-950 text-white px-1.5 py-[1px] text-[7.5px] font-mono-tech font-bold tracking-wide shrink-0">
      <span className="truncate">{title}</span>
      {code && <span className="shrink-0 ml-1">{code}</span>}
    </div>
    <div className={`relative flex-1 min-h-0 overflow-hidden ${bodyClassName}`}>
      {children}
    </div>
  </div>
);

/** Decorative vertical GND bus strip on the far right edge of UET modules. */
export const UetGndBus: React.FC<{
  className?: string;
  pads?: number;
}> = ({ className = '', pads = 2 }) => (
  <div
    className={`w-[30px] shrink-0 rounded-[1px] border-[1.5px] border-slate-900 bg-white flex flex-col min-h-0 overflow-hidden ${className}`}
    title="GND Bus"
  >
    <div className="bg-slate-950 text-white text-[7px] font-mono-tech font-bold text-center py-[1px] shrink-0">
      GND
    </div>
    <div className="flex-1 flex flex-col items-center justify-around py-1">
      {Array.from({ length: pads }).map((_, idx) => (
        <div key={idx} className="flex flex-col items-center gap-0.5">
          <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-900 bg-slate-100 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
          </div>
          <svg width="14" height="10" viewBox="0 0 14 10" className="pointer-events-none">
            <line x1="7" y1="0" x2="7" y2="4" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="2" y1="4" x2="12" y2="4" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="4" y1="6.5" x2="10" y2="6.5" stroke="#0F172A" strokeWidth="1.1" />
            <line x1="6" y1="9" x2="8" y2="9" stroke="#0F172A" strokeWidth="1.1" />
          </svg>
        </div>
      ))}
    </div>
  </div>
);

/** 2-pin silkscreen jumper header button with realistic shunt bar when closed. */
export const PcbJumper: React.FC<{
  label: string;
  closed: boolean;
  onToggle: () => void;
  orientation?: 'h' | 'v';
  compact?: boolean;
}> = ({ label, closed, onToggle, orientation = 'h', compact = false }) => {
  const isV = orientation === 'v';
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      title={`Jumper ${label}: ${closed ? 'ĐANG ĐÓNG (Click để mở)' : 'ĐANG MỞ (Click để đóng)'}`}
      className={`group relative z-10 inline-flex ${
        isV ? 'flex-col' : 'flex-row'
      } items-center gap-1 cursor-pointer focus:outline-none`}
    >
      <span
        className={`relative inline-flex ${
          isV ? 'flex-col w-3.5 h-6 py-0.5' : 'flex-row h-3.5 w-6 px-0.5'
        } items-center justify-between rounded-[1px] border-[1.5px] transition-colors ${
          closed
            ? 'border-emerald-800 bg-emerald-50 shadow-[0_0_0_1px_rgba(16,185,129,0.35)]'
            : 'border-slate-900 bg-white group-hover:bg-slate-100'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full border border-slate-900 bg-amber-300 z-10" />
        <span className="w-1.5 h-1.5 rounded-full border border-slate-900 bg-amber-300 z-10" />
        {closed && (
          <span
            className={`absolute rounded-[1px] bg-emerald-600/90 ${
              isV ? 'inset-x-[1px] top-0.5 bottom-0.5' : 'inset-y-[1px] left-0.5 right-0.5'
            }`}
          />
        )}
      </span>
      <span
        className={`${
          compact ? 'text-[7px]' : 'text-[7.5px]'
        } font-mono-tech font-bold leading-none whitespace-nowrap px-0.5 rounded-[1px] ${
          closed ? 'bg-emerald-600 text-white' : 'text-slate-800 bg-white/90'
        }`}
      >
        {label}
      </span>
    </button>
  );
};

/** Compact UET potentiometer dial with 11 radial silkscreen ticks and MIN/MAX labels. */
export const PcbPot: React.FC<{
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
  size?: 'xs' | 'sm';
}> = ({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  formatValue,
  onChange,
  size = 'xs',
}) => {
  const ticks = Array.from({ length: 11 }).map((_, idx) => {
    const deg = -225 + (idx / 10) * 270;
    const rad = (deg * Math.PI) / 180;
    const r1 = 17;
    const r2 = idx % 2 === 0 ? 22 : 20;
    return {
      x1: 24 + r1 * Math.cos(rad),
      y1: 24 + r1 * Math.sin(rad),
      x2: 24 + r2 * Math.cos(rad),
      y2: 24 + r2 * Math.sin(rad),
      major: idx % 2 === 0,
    };
  });

  return (
    <div className="relative z-10 inline-flex flex-col items-center select-none">
      <div className="relative w-12 h-11 flex items-center justify-center">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          className="pointer-events-none absolute inset-0"
        >
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#0F172A"
              strokeWidth={t.major ? 1.1 : 0.75}
              strokeLinecap="round"
            />
          ))}
        </svg>
        <div className="relative z-10">
          <RotaryKnob
            size={size}
            value={value}
            min={min}
            max={max}
            step={step}
            formatValue={formatValue}
            onChange={onChange}
          />
        </div>
      </div>
      <div className="w-11 flex items-center justify-between -mt-1.5 text-[6px] font-extrabold text-slate-700 leading-none">
        <span>MIN</span>
        <span>MAX</span>
      </div>
      <span className="text-[7px] font-mono-tech font-bold text-slate-900 leading-tight whitespace-nowrap mt-0.5">
        {label}
      </span>
    </div>
  );
};

/* ==================== SVG SCHEMATIC PRIMITIVES ==================== */

export const SvgResH: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  labelDy?: number;
}> = ({ x, y, w = 18, h = 6, label, labelDy = -3 }) => (
  <g>
    <rect
      x={x}
      y={y - h / 2}
      width={w}
      height={h}
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth={1.15}
    />
    {label && (
      <text
        x={x + w / 2}
        y={y - h / 2 + labelDy}
        textAnchor="middle"
        fontSize="6.2"
        fontWeight="700"
        fill="#0F172A"
        fontFamily="monospace"
      >
        {label}
      </text>
    )}
  </g>
);

export const SvgResV: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  labelDx?: number;
}> = ({ x, y, w = 6, h = 16, label, labelDx = 5 }) => (
  <g>
    <rect
      x={x - w / 2}
      y={y}
      width={w}
      height={h}
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth={1.15}
    />
    {label && (
      <text
        x={x + labelDx}
        y={y + h / 2 + 2}
        textAnchor={labelDx >= 0 ? 'start' : 'end'}
        fontSize="6"
        fontWeight="700"
        fill="#0F172A"
        fontFamily="monospace"
      >
        {label}
      </text>
    )}
  </g>
);

export const SvgCapH: React.FC<{
  x: number;
  y: number;
  label?: string;
}> = ({ x, y, label }) => (
  <g>
    <line x1={x} y1={y - 5} x2={x} y2={y + 5} stroke="#0F172A" strokeWidth={1.35} />
    <line x1={x + 4} y1={y - 5} x2={x + 4} y2={y + 5} stroke="#0F172A" strokeWidth={1.35} />
    {label && (
      <text
        x={x + 2}
        y={y - 7}
        textAnchor="middle"
        fontSize="6"
        fontWeight="700"
        fill="#0F172A"
        fontFamily="monospace"
      >
        {label}
      </text>
    )}
  </g>
);

export const SvgCapV: React.FC<{
  x: number;
  y: number;
  label?: string;
  labelDx?: number;
}> = ({ x, y, label, labelDx = 7 }) => (
  <g>
    <line x1={x - 5} y1={y} x2={x + 5} y2={y} stroke="#0F172A" strokeWidth={1.35} />
    <line x1={x - 5} y1={y + 4} x2={x + 5} y2={y + 4} stroke="#0F172A" strokeWidth={1.35} />
    {label && (
      <text
        x={x + labelDx}
        y={y + 3.5}
        textAnchor={labelDx >= 0 ? 'start' : 'end'}
        fontSize="6"
        fontWeight="700"
        fill="#0F172A"
        fontFamily="monospace"
      >
        {label}
      </text>
    )}
  </g>
);

export const SvgDiode: React.FC<{
  x: number;
  y: number;
  dir?: 'right' | 'down' | 'up' | 'left';
  kind?: 'std' | 'zener' | 'led';
  glowColor?: string;
  label?: string;
}> = ({ x, y, dir = 'right', kind = 'std', glowColor, label }) => {
  const rot =
    dir === 'down' ? 90 : dir === 'left' ? 180 : dir === 'up' ? -90 : 0;
  return (
    <g>
      <g transform={`translate(${x},${y}) rotate(${rot})`}>
        {glowColor && (
          <circle cx={0} cy={0} r={7} fill={glowColor} opacity={0.35} />
        )}
        <polygon
          points="-4,-4.5 4,0 -4,4.5"
          fill={glowColor || '#FFFFFF'}
          stroke="#0F172A"
          strokeWidth={1.2}
        />
        <line x1={4} y1={-4.5} x2={4} y2={4.5} stroke="#0F172A" strokeWidth={1.35} />
        {kind === 'zener' && (
          <>
            <line x1={4} y1={-4.5} x2={2} y2={-6} stroke="#0F172A" strokeWidth={1.1} />
            <line x1={4} y1={4.5} x2={6} y2={6} stroke="#0F172A" strokeWidth={1.1} />
          </>
        )}
        {kind === 'led' && (
          <>
            <line x1={0} y1={-6} x2={4} y2={-10} stroke="#0F172A" strokeWidth={0.9} />
            <line x1={3.5} y1={-5.5} x2={7.5} y2={-9.5} stroke="#0F172A" strokeWidth={0.9} />
          </>
        )}
      </g>
      {label && (
        <text
          x={x}
          y={y + (dir === 'down' || dir === 'up' ? 12 : -7)}
          textAnchor="middle"
          fontSize="5.8"
          fontWeight="700"
          fill="#0F172A"
          fontFamily="monospace"
        >
          {label}
        </text>
      )}
    </g>
  );
};

export const SvgBjt: React.FC<{
  x: number;
  y: number;
  type?: 'npn' | 'pnp';
  label?: string;
}> = ({ x, y, type = 'npn', label }) => (
  <g>
    <circle cx={x} cy={y} r={11} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.15} />
    <line x1={x - 11} y1={y} x2={x - 4} y2={y} stroke="#0F172A" strokeWidth={1.2} />
    <line x1={x - 4} y1={y - 6} x2={x - 4} y2={y + 6} stroke="#0F172A" strokeWidth={1.7} />
    <line x1={x - 4} y1={y - 2.5} x2={x + 5} y2={y - 9} stroke="#0F172A" strokeWidth={1.2} />
    <line x1={x - 4} y1={y + 2.5} x2={x + 5} y2={y + 9} stroke="#0F172A" strokeWidth={1.2} />
    {type === 'npn' ? (
      <polygon points={`${x + 4},${y + 8} ${x + 1},${y + 4} ${x - 1},${y + 7.5}`} fill="#0F172A" />
    ) : (
      <polygon points={`${x - 3.5},${y - 2.5} ${x + 0.5},${y - 6} ${x + 1.5},${y - 3}`} fill="#0F172A" />
    )}
    {label && (
      <text
        x={x + 13}
        y={y + 2}
        fontSize="6"
        fontWeight="700"
        fill="#0F172A"
        fontFamily="monospace"
      >
        {label}
      </text>
    )}
  </g>
);

export const SvgFet: React.FC<{
  x: number;
  y: number;
  type?: 'jfet' | 'mosfet';
  label?: string;
}> = ({ x, y, type = 'jfet', label }) => (
  <g>
    <circle cx={x} cy={y} r={11} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.15} />
    <line x1={x - 11} y1={y + 2} x2={x - 4} y2={y + 2} stroke="#0F172A" strokeWidth={1.2} />
    {type === 'jfet' ? (
      <line x1={x - 4} y1={y - 6} x2={x - 4} y2={y + 6} stroke="#0F172A" strokeWidth={1.6} />
    ) : (
      <>
        <line x1={x - 4} y1={y - 5} x2={x - 4} y2={y + 5} stroke="#0F172A" strokeWidth={1.3} />
        <line x1={x - 1.5} y1={y - 6} x2={x - 1.5} y2={y + 6} stroke="#0F172A" strokeWidth={1.3} strokeDasharray="3 1.5" />
      </>
    )}
    <polyline
      points={`${x - 2},${y - 5} ${x + 5},${y - 5} ${x + 5},${y - 10}`}
      fill="none"
      stroke="#0F172A"
      strokeWidth={1.2}
    />
    <polyline
      points={`${x - 2},${y + 5} ${x + 5},${y + 5} ${x + 5},${y + 10}`}
      fill="none"
      stroke="#0F172A"
      strokeWidth={1.2}
    />
    {label && (
      <text
        x={x + 13}
        y={y + 2}
        fontSize="6"
        fontWeight="700"
        fill="#0F172A"
        fontFamily="monospace"
      >
        {label}
      </text>
    )}
  </g>
);

export const SvgOpAmp: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  name?: string;
  dipInside?: boolean;
}> = ({ x, y, w = 48, h = 44, name = 'LM741', dipInside = true }) => (
  <g>
    <polygon
      points={`${x},${y} ${x + w},${y + h / 2} ${x},${y + h}`}
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth={1.4}
    />
    <text x={x + 3} y={y + h * 0.34} fontSize="8" fontWeight="900" fill="#0F172A">
      −
    </text>
    <text x={x + 3} y={y + h * 0.78} fontSize="8" fontWeight="900" fill="#0F172A">
      +
    </text>
    {dipInside && (
      <g transform={`translate(${x + w * 0.24}, ${y + h / 2 - 7})`}>
        {[0, 1, 2, 3].map((i) => (
          <React.Fragment key={i}>
            <circle cx={i * 5.2} cy={3} r={1.6} fill="#FFFFFF" stroke="#0F172A" strokeWidth={0.9} />
            <circle cx={i * 5.2} cy={11} r={1.6} fill="#FFFFFF" stroke="#0F172A" strokeWidth={0.9} />
          </React.Fragment>
        ))}
      </g>
    )}
    <text
      x={x + w * 0.32}
      y={y + h + 8}
      textAnchor="middle"
      fontSize="6.5"
      fontWeight="700"
      fill="#0F172A"
      fontFamily="monospace"
    >
      {name}
    </text>
  </g>
);

export const SvgDipIc: React.FC<{
  x: number;
  y: number;
  pins?: 8 | 14 | 16 | 20;
  orientation?: 'h' | 'v';
  label?: string;
}> = ({ x, y, pins = 14, orientation = 'h', label }) => {
  const half = pins / 2;
  const step = 5.2;
  const length = (half - 1) * step + 10;
  const width = 16;

  return (
    <g>
      {orientation === 'h' ? (
        <>
          <rect
            x={x}
            y={y}
            width={length}
            height={width}
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth={1.1}
            rx={1}
          />
          <path
            d={`M ${x} ${y + width / 2 - 3} A 3 3 0 0 1 ${x} ${y + width / 2 + 3}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth={1}
          />
          {Array.from({ length: half }).map((_, i) => (
            <React.Fragment key={i}>
              <circle
                cx={x + 5 + i * step}
                cy={y + 3}
                r={1.4}
                fill={i === 0 ? '#0F172A' : '#FFFFFF'}
                stroke="#0F172A"
                strokeWidth={0.85}
              />
              <circle
                cx={x + 5 + i * step}
                cy={y + width - 3}
                r={1.4}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={0.85}
              />
            </React.Fragment>
          ))}
          {label && (
            <text
              x={x + length / 2}
              y={y + width + 7}
              textAnchor="middle"
              fontSize="6"
              fontWeight="700"
              fill="#0F172A"
              fontFamily="monospace"
            >
              {label}
            </text>
          )}
        </>
      ) : (
        <>
          <rect
            x={x}
            y={y}
            width={width}
            height={length}
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth={1.1}
            rx={1}
          />
          <path
            d={`M ${x + width / 2 - 3} ${y} A 3 3 0 0 0 ${x + width / 2 + 3} ${y}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth={1}
          />
          {Array.from({ length: half }).map((_, i) => (
            <React.Fragment key={i}>
              <circle
                cx={x + 3}
                cy={y + 5 + i * step}
                r={1.4}
                fill={i === 0 ? '#0F172A' : '#FFFFFF'}
                stroke="#0F172A"
                strokeWidth={0.85}
              />
              <circle
                cx={x + width - 3}
                cy={y + 5 + i * step}
                r={1.4}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={0.85}
              />
            </React.Fragment>
          ))}
          {label && (
            <text
              x={x + width / 2}
              y={y + length + 7}
              textAnchor="middle"
              fontSize="6"
              fontWeight="700"
              fill="#0F172A"
              fontFamily="monospace"
            >
              {label}
            </text>
          )}
        </>
      )}
    </g>
  );
};

export const SvgGate: React.FC<{
  x: number;
  y: number;
  type: 'not' | 'and' | 'nand' | 'or' | 'nor' | 'xor';
  label?: string;
}> = ({ x, y, type, label }) => {
  const bubble = type === 'not' || type === 'nand' || type === 'nor';
  return (
    <g transform={`translate(${x},${y})`}>
      {type === 'not' && (
        <polygon points="0,-7 14,0 0,7" fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.2} />
      )}
      {(type === 'and' || type === 'nand') && (
        <path
          d="M 0 -8 L 10 -8 A 8 8 0 0 1 10 8 L 0 8 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth={1.2}
        />
      )}
      {(type === 'or' || type === 'nor' || type === 'xor') && (
        <>
          {type === 'xor' && (
            <path d="M -3 -8 Q 1 0 -3 8" fill="none" stroke="#0F172A" strokeWidth={1.2} />
          )}
          <path
            d="M 0 -8 Q 5 0 0 8 L 9 8 Q 16 6 20 0 Q 16 -6 9 -8 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth={1.2}
          />
        </>
      )}
      {bubble && (
        <circle
          cx={type === 'not' ? 16 : type === 'nand' ? 20 : 22}
          cy={0}
          r={2}
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth={1.1}
        />
      )}
      {label && (
        <text
          x={type === 'not' ? 5 : 8}
          y={2}
          textAnchor="middle"
          fontSize="5.5"
          fontWeight="800"
          fill="#0F172A"
          fontFamily="monospace"
        >
          {label}
        </text>
      )}
    </g>
  );
};

export const SvgMeterCircle: React.FC<{
  x: number;
  y: number;
  text: 'V' | 'mA' | 'µA';
}> = ({ x, y, text }) => (
  <g>
    <circle cx={x} cy={y} r={8.5} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.2} />
    <text
      x={x}
      y={y + 2.5}
      textAnchor="middle"
      fontSize="7"
      fontWeight="800"
      fill="#0F172A"
      fontFamily="monospace"
    >
      {text}
    </text>
  </g>
);

export const SvgGnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y + 4} stroke="#0F172A" strokeWidth={1.15} />
    <line x1={x - 5} y1={y + 4} x2={x + 5} y2={y + 4} stroke="#0F172A" strokeWidth={1.15} />
    <line x1={x - 3} y1={y + 6.5} x2={x + 3} y2={y + 6.5} stroke="#0F172A" strokeWidth={1.1} />
    <line x1={x - 1.2} y1={y + 9} x2={x + 1.2} y2={y + 9} stroke="#0F172A" strokeWidth={1} />
  </g>
);
