import React, { useState } from 'react';
import type { WireColor } from '../../types/lab';
import { terminalPositions, useLabStore } from '../state/useLabStore';

const WIRE_HEX: Record<WireColor, string> = {
  red: '#EF4444',
  blue: '#3B82F6',
  black: '#18181B',
  yellow: '#EAB308',
  green: '#22C55E',
  bnc: '#27272A',
};

interface WireLayerProps {
  cursorStagePos: { x: number; y: number } | null;
}

function buildBezierPath(x1: number, y1: number, x2: number, y2: number) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const sag = Math.min(140, 35 + dist * 0.2);
  const cx1 = x1 + (x2 - x1) * 0.28;
  const cy1 = Math.max(y1, y2) + sag;
  const cx2 = x1 + (x2 - x1) * 0.72;
  const cy2 = Math.max(y1, y2) + sag;
  const d = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  // Approximate midpoint t = 0.5 on cubic Bezier
  const mx = 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2;
  const my = 0.125 * y1 + 0.375 * cy1 + 0.375 * cy2 + 0.125 * y2;
  return { d, mx, my };
}

export const WireLayer: React.FC<WireLayerProps> = ({ cursorStagePos }) => {
  const wires = useLabStore((s) => s.wires);
  const pendingWireFrom = useLabStore((s) => s.pendingWireFrom);
  const selectedWireColor = useLabStore((s) => s.selectedWireColor);
  const removeWire = useLabStore((s) => s.removeWire);
  const probeRed = useLabStore((s) => s.dmm.probeRedTerminal);
  const probeBlack = useLabStore((s) => s.dmm.probeBlackTerminal);
  // Subscribe to layoutVersion so wires re-render after terminals register
  useLabStore((s) => s.layoutVersion);

  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);

  const pendingOrigin = pendingWireFrom ? terminalPositions[pendingWireFrom] : null;
  const hiokiRedOrigin = terminalPositions['hioki:RED_JACK'];
  const hiokiBlackOrigin = terminalPositions['hioki:COM_JACK'];
  const probeRedTarget = probeRed ? terminalPositions[probeRed] : null;
  const probeBlackTarget = probeBlack ? terminalPositions[probeBlack] : null;

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full z-30 overflow-visible"
    >
      <defs>
        <filter id="wire-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#0F172A" floodOpacity="0.28" />
        </filter>
      </defs>

      {wires.map((wire) => {
        const p1 = terminalPositions[wire.from];
        const p2 = terminalPositions[wire.to];
        if (!p1 || !p2) return null;

        const { d, mx, my } = buildBezierPath(p1.x, p1.y, p2.x, p2.y);
        const isHovered = hoveredWireId === wire.id;
        const dimmed = hoveredWireId !== null && !isHovered;
        const strokeColor = WIRE_HEX[wire.color];
        const strokeWidth = wire.isBnc ? 5.2 : 3.4;

        return (
          <g
            key={wire.id}
            style={{ opacity: dimmed ? 0.25 : 1, transition: 'opacity 120ms ease' }}
            className="pointer-events-auto cursor-pointer"
            onMouseEnter={() => setHoveredWireId(wire.id)}
            onMouseLeave={() => setHoveredWireId(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              removeWire(wire.id);
            }}
          >
            {/* Invisible wider hit area */}
            <path d={d} fill="none" stroke="transparent" strokeWidth={14} />

            {/* Outer highlight when hovered */}
            {isHovered && (
              <path d={d} fill="none" stroke="#F8FAFC" strokeWidth={strokeWidth + 3} strokeLinecap="round" />
            )}

            {/* Main wire body */}
            <path
              d={d}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              filter="url(#wire-shadow)"
            />

            {/* BNC metallic collars */}
            {wire.isBnc && (
              <>
                <circle cx={p1.x} cy={p1.y} r={5.5} fill="#94A3B8" stroke="#334155" strokeWidth={1.5} />
                <circle cx={p2.x} cy={p2.y} r={5.5} fill="#94A3B8" stroke="#334155" strokeWidth={1.5} />
              </>
            )}

            {/* Delete button on hover */}
            {isHovered && (
              <g
                transform={`translate(${mx}, ${my})`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeWire(wire.id);
                }}
              >
                <circle r={9} fill="#EF4444" stroke="#FFFFFF" strokeWidth={1.5} />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="700"
                >
                  ×
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Hioki Probe Leads */}
      {hiokiRedOrigin && probeRedTarget && (
        <path
          d={buildBezierPath(hiokiRedOrigin.x, hiokiRedOrigin.y, probeRedTarget.x, probeRedTarget.y).d}
          fill="none"
          stroke="#DC2626"
          strokeWidth={2.5}
          strokeDasharray="6 3"
          opacity={0.85}
        />
      )}
      {hiokiBlackOrigin && probeBlackTarget && (
        <path
          d={buildBezierPath(hiokiBlackOrigin.x, hiokiBlackOrigin.y, probeBlackTarget.x, probeBlackTarget.y).d}
          fill="none"
          stroke="#18181B"
          strokeWidth={2.5}
          strokeDasharray="6 3"
          opacity={0.85}
        />
      )}

      {/* Pending wire preview */}
      {pendingOrigin && cursorStagePos && (
        <path
          d={buildBezierPath(pendingOrigin.x, pendingOrigin.y, cursorStagePos.x, cursorStagePos.y).d}
          fill="none"
          stroke={WIRE_HEX[selectedWireColor]}
          strokeWidth={3}
          strokeDasharray="6 4"
          opacity={0.8}
        />
      )}
    </svg>
  );
};
