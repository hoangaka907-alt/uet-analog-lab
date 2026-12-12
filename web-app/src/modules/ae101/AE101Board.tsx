import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  PcbJumper,
  PcbPot,
  SvgCapV,
  SvgDiode,
  SvgGnd,
  SvgMeterCircle,
  SvgResH,
  SvgResV,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const AE101Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  nodeSignals,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;
  const iA1Ma = nodeSignals['ae101:A1_MA']?.currentMa ?? 0;
  const ledGlowing = iA1Ma > 0.4;

  const branches = [
    { key: 'ae101:A1_J1', jName: 'J1', dLabel: 'D1 Si', kind: 'std' as const, glow: undefined },
    { key: 'ae101:A1_J2', jName: 'J2', dLabel: 'D2 Ge', kind: 'std' as const, glow: undefined },
    { key: 'ae101:A1_J3', jName: 'J3', dLabel: 'D11 Z8V2', kind: 'zener' as const, glow: undefined },
    { key: 'ae101:A1_J4', jName: 'J4', dLabel: 'D4 RED', kind: 'led' as const, glow: ledGlowing && !!j['ae101:A1_J4'] ? '#EF4444' : undefined },
    { key: 'ae101:A1_J5', jName: 'J5', dLabel: 'D5 GRN', kind: 'led' as const, glow: ledGlowing && !!j['ae101:A1_J5'] ? '#22C55E' : undefined },
    { key: 'ae101:A1_J6', jName: 'J6', dLabel: 'D6 YEL', kind: 'led' as const, glow: ledGlowing && !!j['ae101:A1_J6'] ? '#FACC15' : undefined },
    { key: 'ae101:A1_J7', jName: 'J7', dLabel: 'D7 ORG', kind: 'led' as const, glow: ledGlowing && !!j['ae101:A1_J7'] ? '#FB923C' : undefined },
  ];

  return (
    <UetPcbFrame title="AE-101 MODULE">
      {/* Real UET AE-101 Layout: Left column (A1-1 top, A1-4 bottom) | Right column (A1-2 top, A1-3 + GND bottom) */}
      <div className="grid grid-cols-[1.18fr_1fr] gap-1 flex-1 min-h-0">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-1 min-h-0">
          {/* A1-1: DIODE CHARACTERISTICS */}
          <UetSubBlock title="DIODE CHARACTERISTICS" code="A1-1" className="flex-[1.32]">
            <svg
              viewBox="0 0 460 195"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Top rail from A -> R1 -> mA meter -> 7 diode branches */}
              <polyline points="28,30 85,30" fill="none" stroke="#0F172A" strokeWidth="1.2" />
              <SvgResH x={44} y={30} w={22} h={6} label="R1 680" />
              <line x1="85" y1="30" x2="128" y2="30" stroke="#0F172A" strokeWidth="1.2" />
              <SvgMeterCircle x={144} y={30} text="mA" />
              <line x1="154" y1="30" x2="432" y2="30" stroke="#0F172A" strokeWidth="1.2" />

              {/* Left vertical divider: R1/P1 + V meter */}
              <line x1="28" y1="30" x2="28" y2="115" stroke="#0F172A" strokeWidth="1.2" />
              <line x1="90" y1="30" x2="90" y2="165" stroke="#0F172A" strokeWidth="1.2" />
              <SvgMeterCircle x={90} y={102} text="V" />
              <line x1="28" y1="165" x2="432" y2="165" stroke="#0F172A" strokeWidth="1.2" />
              <SvgGnd x={60} y={165} />

              {/* 7 vertical diode / LED branches */}
              {branches.map((b, i) => {
                const cx = 175 + i * 42;
                return (
                  <g key={b.key}>
                    <line x1={cx} y1={30} x2={cx} y2={165} stroke="#0F172A" strokeWidth="1.15" />
                    <SvgDiode
                      x={cx}
                      y={128}
                      dir="down"
                      kind={b.kind}
                      glowColor={b.glow}
                    />
                    <text
                      x={cx}
                      y={154}
                      textAnchor="middle"
                      fontSize="5.6"
                      fontWeight="700"
                      fill="#0F172A"
                      fontFamily="monospace"
                    >
                      {b.dLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="relative z-10 w-full h-full flex flex-col justify-between p-1.5">
              {/* Top Jacks */}
              <div className="flex items-center justify-between pr-2">
                <div className="flex items-center gap-6">
                  <TerminalJack id="ae101:A1_A" label="A" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A1_A')} />
                  <TerminalJack id="ae101:A1_MA" label="mA" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A1_MA')} />
                </div>
                <TerminalJack id="ae101:A1_V" label="V" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A1_V')} />
              </div>

              {/* Middle: Left Pot + 7 Vertical Jumpers */}
              <div className="flex items-center justify-between gap-2 pl-0.5 pr-1 flex-1 min-h-0">
                <div className="flex flex-col items-center justify-end h-full pb-1">
                  <PcbPot
                    label="P1 100K"
                    value={p['ae101:A1_P1'] ?? 0.65}
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                    onChange={(v) => onSetPot('ae101:A1_P1', v)}
                  />
                </div>

                <div className="flex items-start justify-around flex-1 pt-1 h-full">
                  {branches.map((b) => (
                    <div key={b.key} className="flex flex-col items-center">
                      <PcbJumper
                        orientation="v"
                        compact
                        label={b.jName}
                        closed={!!j[b.key]}
                        onToggle={() => onToggleJumper(b.key)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom GND */}
              <div className="flex items-center justify-between pl-1">
                <TerminalJack id="ae101:A1_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A1_GND')} />
                <span className="text-[7px] font-mono-tech font-bold text-slate-600 pr-1">
                  D1..D11 | LED D4..D7
                </span>
              </div>
            </div>
          </UetSubBlock>

          {/* A1-4: BIASED CLIPPER & CLAMPER (Bottom-left per real UET PCB) */}
          <UetSubBlock title="BIASED CLIPPER & CLAMPER" code="A1-4" className="flex-1">
            <svg
              viewBox="0 0 460 130"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Top Vc -> R3 220 -> top rail */}
              <line x1="90" y1="22" x2="360" y2="22" stroke="#0F172A" strokeWidth="1.2" />
              <SvgResH x={150} y={22} w={22} h={6} label="R3 220" />

              {/* Input A -> R1 1K & B -> C1 1uF */}
              <line x1="40" y1="54" x2="210" y2="54" stroke="#0F172A" strokeWidth="1.2" />
              <SvgResH x={105} y={54} w={22} h={6} label="R1 1K" />
              <line x1="40" y1="84" x2="210" y2="84" stroke="#0F172A" strokeWidth="1.2" />
              <SvgCapHWithWire />

              {/* Two vertical diode branches D1/J1 and D2/J2 + R2 100K */}
              <line x1="210" y1="54" x2="410" y2="54" stroke="#0F172A" strokeWidth="1.2" />
              <line x1="210" y1="54" x2="210" y2="108" stroke="#0F172A" strokeWidth="1.15" />
              <line x1="265" y1="22" x2="265" y2="108" stroke="#0F172A" strokeWidth="1.15" />
              <SvgDiode x={265} y={88} dir="down" label="D1 1N4007" />
              <line x1="335" y1="22" x2="335" y2="108" stroke="#0F172A" strokeWidth="1.15" />
              <SvgDiode x={335} y={88} dir="up" label="D2 1N4007" />
              <line x1="388" y1="54" x2="388" y2="108" stroke="#0F172A" strokeWidth="1.15" />
              <SvgResV x={388} y={66} h={18} label="R2 100K" labelDx={5} />
              <line x1="160" y1="108" x2="420" y2="108" stroke="#0F172A" strokeWidth="1.2" />
              <SvgGnd x={295} y={108} />
            </svg>

            <div className="relative z-10 w-full h-full flex items-center justify-between px-2 py-1">
              <div className="flex flex-col justify-between h-full py-0.5">
                <TerminalJack id="ae101:A4_VC" label="Vc" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A4_VC')} />
                <TerminalJack id="ae101:A4_A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A4_A')} />
                <TerminalJack id="ae101:A4_B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A4_B')} />
              </div>

              <div className="flex items-center gap-5 pt-2">
                <PcbJumper
                  orientation="v"
                  compact
                  label="J1 D1"
                  closed={!!j['ae101:A4_J1']}
                  onToggle={() => onToggleJumper('ae101:A4_J1')}
                />
                <PcbJumper
                  orientation="v"
                  compact
                  label="J2 D2"
                  closed={!!j['ae101:A4_J2']}
                  onToggle={() => onToggleJumper('ae101:A4_J2')}
                />
              </div>

              <div className="flex flex-col items-end justify-between h-full py-1">
                <TerminalJack id="ae101:A4_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A4_OUT')} />
                <TerminalJack id="ae101:A4_GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A4_GND')} />
              </div>
            </div>
          </UetSubBlock>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-1 min-h-0">
          {/* A1-2: RECTIFIERS & FILTERS */}
          <UetSubBlock title="RECTIFIERS & FILTERS" code="A1-2" className="flex-[1.32]">
            <svg
              viewBox="0 0 390 195"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Top Half: A/C/B -> D1, D2 -> 4 parallel filter/load branches -> OUT/GND */}
              <line x1="38" y1="24" x2="122" y2="24" stroke="#0F172A" strokeWidth="1.2" />
              <SvgDiode x={80} y={24} dir="right" label="D1" />
              <line x1="38" y1="74" x2="122" y2="74" stroke="#0F172A" strokeWidth="1.2" />
              <SvgDiode x={80} y={74} dir="right" label="D2" />
              <line x1="122" y1="24" x2="122" y2="74" stroke="#0F172A" strokeWidth="1.2" />
              <line x1="122" y1="24" x2="352" y2="24" stroke="#0F172A" strokeWidth="1.2" />

              {/* Center tap C return bus */}
              <line x1="38" y1="49" x2="96" y2="49" stroke="#0F172A" strokeWidth="1.1" />
              <line x1="96" y1="49" x2="96" y2="94" stroke="#0F172A" strokeWidth="1.1" />
              <line x1="96" y1="94" x2="352" y2="94" stroke="#0F172A" strokeWidth="1.2" />

              {/* 4 vertical jumper branches J1..J4 */}
              {[
                { x: 162, comp: 'res', lbl: '3K3' },
                { x: 204, comp: 'res', lbl: '100' },
                { x: 246, comp: 'cap', lbl: '22µ' },
                { x: 288, comp: 'cap', lbl: '100µ' },
              ].map((b) => (
                <g key={b.lbl}>
                  <line x1={b.x} y1={24} x2={b.x} y2={94} stroke="#0F172A" strokeWidth="1.1" />
                  {b.comp === 'res' ? (
                    <SvgResV x={b.x} y={66} h={16} label={b.lbl} labelDx={4} />
                  ) : (
                    <SvgCapV x={b.x} y={70} label={b.lbl} labelDx={6} />
                  )}
                </g>
              ))}

              {/* Divider */}
              <line x1="10" y1="108" x2="380" y2="108" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

              {/* Bottom Half: D, E -> Diamond Bridge D3-D6 -> K1, K2 -> OUT2, GND2 */}
              <polygon
                points="115,120 155,150 115,180 75,150"
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.2"
              />
              <line x1="40" y1="132" x2="75" y2="150" stroke="#0F172A" strokeWidth="1.15" />
              <line x1="40" y1="168" x2="115" y2="180" stroke="#0F172A" strokeWidth="1.15" />
              <text x="115" y="153" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0F172A" fontFamily="monospace">
                D3-D6
              </text>
              <line x1="155" y1="150" x2="352" y2="150" stroke="#0F172A" strokeWidth="1.2" />
              <line x1="115" y1="180" x2="352" y2="180" stroke="#0F172A" strokeWidth="1.2" />
              <line x1="210" y1="150" x2="210" y2="180" stroke="#0F172A" strokeWidth="1.1" />
              <line x1="268" y1="150" x2="268" y2="180" stroke="#0F172A" strokeWidth="1.1" />
            </svg>

            <div className="relative z-10 w-full h-full flex flex-col justify-between p-1.5">
              {/* Top Half */}
              <div className="flex items-center justify-between flex-1 min-h-0 gap-1">
                <div className="flex flex-col justify-between h-full py-0.5">
                  <TerminalJack id="ae101:A2_A" label="A 9V" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_A')} />
                  <TerminalJack id="ae101:A2_C" label="C 0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_C')} />
                  <TerminalJack id="ae101:A2_B" label="B 9V" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_B')} />
                </div>

                <div className="flex items-start gap-2 pt-0.5 pl-6">
                  <PcbJumper orientation="v" compact label="J1" closed={!!j['ae101:A2_J1']} onToggle={() => onToggleJumper('ae101:A2_J1')} />
                  <PcbJumper orientation="v" compact label="J2" closed={!!j['ae101:A2_J2']} onToggle={() => onToggleJumper('ae101:A2_J2')} />
                  <PcbJumper orientation="v" compact label="J3" closed={!!j['ae101:A2_J3']} onToggle={() => onToggleJumper('ae101:A2_J3')} />
                  <PcbJumper orientation="v" compact label="J4" closed={!!j['ae101:A2_J4']} onToggle={() => onToggleJumper('ae101:A2_J4')} />
                </div>

                <div className="flex flex-col items-end justify-between h-full py-1">
                  <TerminalJack id="ae101:A2_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_OUT')} />
                  <TerminalJack id="ae101:A2_GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_GND')} />
                </div>
              </div>

              {/* Bottom Half: Bridge */}
              <div className="flex items-center justify-between pt-2 pb-0.5 gap-1">
                <div className="flex flex-col gap-1.5">
                  <TerminalJack id="ae101:A2_D" label="D" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_D')} />
                  <TerminalJack id="ae101:A2_E" label="E" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_E')} />
                </div>

                <div className="flex items-center gap-3 pl-10">
                  <PcbJumper orientation="v" compact label="K1 3K3" closed={!!j['ae101:A2_K1']} onToggle={() => onToggleJumper('ae101:A2_K1')} />
                  <PcbJumper orientation="v" compact label="K2 22µ" closed={!!j['ae101:A2_K2']} onToggle={() => onToggleJumper('ae101:A2_K2')} />
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <TerminalJack id="ae101:A2_OUT2" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_OUT2')} />
                  <TerminalJack id="ae101:A2_GND2" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_GND2')} />
                </div>
              </div>
            </div>
          </UetSubBlock>

          {/* Bottom-right: A1-3 + GND Strip (per real UET PCB) */}
          <div className="flex gap-1 flex-1 min-h-0">
            <UetSubBlock title="TRANSIENT PROCESS" code="A1-3" className="flex-1">
              <svg
                viewBox="0 0 340 130"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full"
              >
                <line x1="42" y1="36" x2="215" y2="36" stroke="#0F172A" strokeWidth="1.2" />
                <SvgDiode x={135} y={36} dir="right" label="D1 1N4001" />
                <line x1="42" y1="84" x2="215" y2="84" stroke="#0F172A" strokeWidth="1.2" />
                <SvgDiode x={135} y={84} dir="right" label="D2 1N4148" />
                <line x1="215" y1="36" x2="215" y2="84" stroke="#0F172A" strokeWidth="1.2" />
                <line x1="215" y1="54" x2="305" y2="54" stroke="#0F172A" strokeWidth="1.2" />
                <line x1="248" y1="54" x2="248" y2="108" stroke="#0F172A" strokeWidth="1.2" />
                <SvgResV x={248} y={66} h={20} label="R1 1K" labelDx={6} />
                <line x1="150" y1="108" x2="305" y2="108" stroke="#0F172A" strokeWidth="1.2" />
                <SvgGnd x={200} y={108} />
              </svg>

              <div className="relative z-10 w-full h-full flex items-center justify-between px-2 py-1.5">
                <div className="flex flex-col justify-around h-full">
                  <TerminalJack id="ae101:A3_A1" label="A1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A3_A1')} />
                  <TerminalJack id="ae101:A3_A2" label="A2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A3_A2')} />
                </div>

                <div className="flex flex-col items-end justify-around h-full">
                  <TerminalJack id="ae101:A3_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A3_OUT')} />
                  <TerminalJack id="ae101:A3_GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A3_GND')} />
                </div>
              </div>
            </UetSubBlock>

            <UetGndBus pads={2} />
          </div>
        </div>
      </div>
    </UetPcbFrame>
  );
};

const SvgCapHWithWire: React.FC = () => (
  <g>
    <line x1="106" y1="79" x2="106" y2="89" stroke="#0F172A" strokeWidth="1.4" />
    <line x1="111" y1="79" x2="111" y2="89" stroke="#0F172A" strokeWidth="1.4" />
    <text x="108" y="76" textAnchor="middle" fontSize="6" fontWeight="700" fill="#0F172A" fontFamily="monospace">
      C1 1µF
    </text>
  </g>
);
