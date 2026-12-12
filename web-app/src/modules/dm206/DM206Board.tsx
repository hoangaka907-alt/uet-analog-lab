import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  SvgBjt,
  SvgDipIc,
  SvgGate,
  SvgGnd,
  SvgResV,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const DM206Board: React.FC<BoardComponentProps> = ({
  onDigitalPulse,
  shortedTerminals,
}) => {
  return (
    <UetPcbFrame title="DM-206 MODULE">
      {/* Real UET DM-206 Layout (PDF p.27): Left (D6-1 top; [D6-4/D6-2] | [D6-6] bottom) | Right full height (D6-7) */}
      <div className="grid grid-cols-[1.24fr_1fr] gap-1 flex-1 min-h-0">
        {/* LEFT HALF */}
        <div className="flex flex-col gap-1 min-h-0">
          {/* D6-1: BISTABLE CIRCUIT (A, B, C, D) */}
          <UetSubBlock title="D6-1: BISTABLE CIRCUIT" code="A:C828 | B:7404 | C:7402 | D:7400" className="flex-[0.88]">
            <svg
              viewBox="0 0 475 135"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Dividers */}
              <line x1="138" y1="4" x2="138" y2="130" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
              <line x1="255" y1="4" x2="255" y2="130" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
              <line x1="365" y1="4" x2="365" y2="130" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />

              {/* A: Cross-coupled BJT C828 */}
              <SvgResV x={42} y={14} h={14} label="R1 1K" labelDx={4} />
              <SvgResV x={92} y={14} h={14} label="R4 1K" labelDx={4} />
              <SvgBjt x={42} y={84} type="npn" label="T1" />
              <SvgBjt x={96} y={84} type="npn" label="T2" />
              <line x1="48" y1="50" x2="90" y2="76" stroke="#0F172A" strokeWidth="0.95" />
              <line x1="90" y1="50" x2="48" y2="76" stroke="#0F172A" strokeWidth="0.95" />

              {/* B: 74LS04 cross-coupled NOTs */}
              <SvgDipIc x={162} y={6} pins={14} orientation="h" label="IC1 74LS04" />
              <SvgGate x={182} y={56} type="not" label="1A" />
              <SvgGate x={182} y={92} type="not" label="1B" />
              <line x1="176" y1="74" x2="208" y2="56" stroke="#0F172A" strokeWidth="0.95" />
              <line x1="176" y1="56" x2="208" y2="92" stroke="#0F172A" strokeWidth="0.95" />

              {/* C: 74LS02 NOR */}
              <SvgDipIc x={274} y={6} pins={14} orientation="h" label="IC2 74LS02" />
              <SvgGate x={294} y={56} type="nor" label="2A" />
              <SvgGate x={294} y={92} type="nor" label="2B" />

              {/* D: 74LS00 NAND */}
              <SvgDipIc x={384} y={6} pins={14} orientation="h" label="IC3 74LS00" />
              <SvgGate x={402} y={56} type="nand" label="3A" />
              <SvgGate x={402} y={92} type="nand" label="3B" />
            </svg>

            <div className="relative z-10 grid grid-cols-[1.15fr_0.95fr_0.95fr_0.95fr] gap-1 w-full h-full px-1 py-1 text-center">
              {/* A (C828) */}
              <div className="flex flex-col justify-between items-center h-full">
                <div className="flex items-center gap-1 pt-0.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDigitalPulse?.('b1');
                    }}
                    className="px-1 py-0.5 rounded-[1px] bg-slate-100 hover:bg-amber-300 text-[7px] font-mono-tech font-bold border border-slate-900 cursor-pointer"
                    title="Chập đất B1 -> Q=0"
                  >
                    B1→0
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDigitalPulse?.('b2');
                    }}
                    className="px-1 py-0.5 rounded-[1px] bg-slate-100 hover:bg-amber-300 text-[7px] font-mono-tech font-bold border border-slate-900 cursor-pointer"
                    title="Chập đất B2 -> Q=1"
                  >
                    B2→0
                  </button>
                </div>
                <div className="flex items-center justify-between w-full px-1 pb-0.5">
                  <TerminalJack id="d6_1:A_Q" label="Q" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:A_Q')} />
                  <TerminalJack id="d6_1:A_Qn" label="Q̄" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:A_Qn')} />
                </div>
              </div>

              {/* B (74LS04) */}
              <div className="flex flex-col justify-end items-center h-full pb-0.5">
                <div className="flex items-center gap-4">
                  <TerminalJack id="d6_1:B_Q" label="Q" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:B_Q')} />
                  <TerminalJack id="d6_1:B_Qn" label="Q̄" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:B_Qn')} />
                </div>
              </div>

              {/* C (74LS02 NOR) */}
              <div className="flex flex-col justify-end items-center gap-2 h-full pb-0.5">
                <div className="flex items-center gap-3">
                  <TerminalJack id="d6_1:C_R" label="R" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:C_R')} />
                  <TerminalJack id="d6_1:C_S" label="S" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:C_S')} />
                </div>
                <div className="flex items-center gap-3">
                  <TerminalJack id="d6_1:C_Q" label="Q" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:C_Q')} />
                  <TerminalJack id="d6_1:C_Qn" label="Q̄" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:C_Qn')} />
                </div>
              </div>

              {/* D (74LS00 NAND + Power) */}
              <div className="flex flex-col justify-between items-center h-full pb-0.5">
                <div className="flex items-center gap-3">
                  <TerminalJack id="d6_1:+5V" label="+5" color="red" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:+5V')} />
                  <TerminalJack id="d6_1:GND" label="0V" color="black" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:GND')} />
                </div>
                <div className="flex items-center gap-3">
                  <TerminalJack id="d6_1:D_Sbar" label="S̄" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:D_Sbar')} />
                  <TerminalJack id="d6_1:D_Rbar" label="R̄" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:D_Rbar')} />
                </div>
                <div className="flex items-center gap-3">
                  <TerminalJack id="d6_1:D_Q" label="Q" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:D_Q')} />
                  <TerminalJack id="d6_1:D_Qn" label="Q̄" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:D_Qn')} />
                </div>
              </div>
            </div>
          </UetSubBlock>

          {/* BOTTOM LEFT: [D6-4 above D6-2] | [D6-6 LATCH tall] (matches PDF p.27!) */}
          <div className="grid grid-cols-[0.95fr_1.05fr] gap-1 flex-[1.12] min-h-0">
            {/* Stacked D6-4 & D6-2 */}
            <div className="flex flex-col gap-1 min-h-0">
              <UetSubBlock title="D6-4: D TYPE F-F" code="74LS74" className="flex-[1.1]">
                <svg
                  viewBox="0 0 225 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <SvgDipIc x={68} y={6} pins={14} orientation="h" label="IC1 74LS74" />
                  <rect x="75" y="42" width="38" height="44" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.1" />
                  <text x="94" y="66" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#0F172A" fontFamily="monospace">
                    1A
                  </text>
                  <rect x="135" y="42" width="38" height="44" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.1" />
                  <text x="154" y="66" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#0F172A" fontFamily="monospace">
                    1B
                  </text>
                </svg>

                <div className="relative z-10 flex items-center justify-between w-full h-full px-1.5 py-0.5">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3">
                    <TerminalJack id="d6_4:PR" label="PR" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:PR')} />
                    <TerminalJack id="d6_4:D" label="D" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:D')} />
                    <TerminalJack id="d6_4:CLR" label="CLR" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:CLR')} />
                    <TerminalJack id="d6_4:CLK" label="CLK" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:CLK')} />
                  </div>
                  <div className="flex flex-col justify-around h-full pt-4">
                    <TerminalJack id="d6_4:Q" label="Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:Q')} />
                    <TerminalJack id="d6_4:Qn" label="Q̄" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:Qn')} />
                  </div>
                  <div className="flex flex-col items-end justify-between h-full py-1">
                    <TerminalJack id="d6_4:+5V" label="+5" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:+5V')} />
                    <TerminalJack id="d6_4:GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:GND')} />
                  </div>
                </div>
              </UetSubBlock>

              <UetSubBlock title="D6-2: CLOCKED F-F" code="IC1 74LS00" className="flex-1">
                <svg
                  viewBox="0 0 225 85"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <SvgGate x={46} y={24} type="nand" label="1A" />
                  <SvgGate x={102} y={24} type="nand" label="1B" />
                  <SvgGate x={46} y={62} type="nand" label="1D" />
                  <SvgGate x={102} y={62} type="nand" label="1C" />
                  <SvgDipIc x={152} y={14} pins={14} orientation="v" label="7400" />
                </svg>

                <div className="relative z-10 flex items-center justify-between w-full h-full px-1.5 py-0.5">
                  <div className="flex flex-col justify-between h-full py-0.5">
                    <TerminalJack id="d6_2:S" label="S" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_2:S')} />
                    <TerminalJack id="d6_2:C" label="C" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_2:C')} />
                    <TerminalJack id="d6_2:R" label="R" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_2:R')} />
                  </div>
                  <div className="flex flex-col justify-around h-full py-1">
                    <TerminalJack id="d6_2:Q" label="Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_2:Q')} />
                    <TerminalJack id="d6_2:Qn" label="Q̄" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_2:Qn')} />
                  </div>
                  <div className="flex flex-col items-end justify-between h-full py-1">
                    <TerminalJack id="d6_2:+5V" label="+5" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_2:+5V')} />
                    <TerminalJack id="d6_2:GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_2:GND')} />
                  </div>
                </div>
              </UetSubBlock>
            </div>

            {/* Tall D6-6 LATCH (DIP-20 vertical 74LS374 center) */}
            <UetSubBlock title="D6-6: LATCH" code="IC1 74LS374">
              <svg
                viewBox="0 0 245 190"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full"
              >
                <SvgDipIc x={102} y={40} pins={20} orientation="v" label="74LS374" />
                {[30, 48, 66, 84, 102, 120, 138, 156].map((y) => (
                  <line key={y} x1="65" y1={y} x2="102" y2={y} stroke="#0F172A" strokeWidth="0.9" />
                ))}
                {[34, 52, 70, 88, 106, 124, 142, 160].map((y) => (
                  <line key={y} x1="118" y1={y} x2="195" y2={y} stroke="#0F172A" strokeWidth="0.9" />
                ))}
                <SvgGnd x={125} y={168} />
              </svg>

              <div className="relative z-10 flex items-center justify-between w-full h-full px-1.5 py-0.5">
                <div className="flex flex-col justify-between h-full py-0.5">
                  <TerminalJack id="d6_6:OC" label="OC̄" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_6:OC')} />
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <TerminalJack
                      key={`d-${i}`}
                      id={`d6_6:${i}D`}
                      label={`${i}D`}
                      color="yellow"
                      size="sm"
                      labelPos="right"
                      shorted={shortedTerminals.has(`d6_6:${i}D`)}
                    />
                  ))}
                  <TerminalJack id="d6_6:CK" label="CK" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_6:CK')} />
                </div>

                <div className="flex flex-col items-end justify-between h-full py-0.5">
                  <TerminalJack id="d6_6:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_6:+5V')} />
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <TerminalJack
                      key={`q-${i}`}
                      id={`d6_6:${i}Q`}
                      label={`${i}Q`}
                      color="green"
                      size="sm"
                      labelPos="left"
                      shorted={shortedTerminals.has(`d6_6:${i}Q`)}
                    />
                  ))}
                  <TerminalJack id="d6_6:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_6:GND')} />
                </div>
              </div>
            </UetSubBlock>
          </div>
        </div>

        {/* RIGHT HALF (Full Height): D6-7 SHIFT REGISTER (matches PDF p.27!) */}
        <UetSubBlock title="D6-7: SHIFT REGISTER" code="4-BIT 7474 • 8-BIT 74LS166">
          <svg
            viewBox="0 0 385 335"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Top strip: 6 vertical DIP-14 sockets IC1..IC6 */}
            {[
              { x: 24, name: '74LS04' },
              { x: 78, name: '74LS08' },
              { x: 132, name: '74LS08' },
              { x: 186, name: '74LS32' },
              { x: 240, name: '74LS74' },
              { x: 294, name: '74LS74' },
            ].map((ic) => (
              <SvgDipIc key={ic.x} x={ic.x} y={10} pins={14} orientation="v" label={ic.name} />
            ))}
            <line x1="8" y1="68" x2="378" y2="68" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

            {/* Lower-left: 4-bit discrete shift register schematic */}
            {[86, 134, 182, 230].map((y, idx) => (
              <g key={y}>
                <SvgGate x={46} y={y} type="and" />
                <SvgGate x={46} y={y + 18} type="and" />
                <SvgGate x={86} y={y + 9} type="or" />
                <rect x="128" y={y - 4} width="32" height="28" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
                <text x="144" y={y + 12} textAnchor="middle" fontSize="6" fontWeight="800" fill="#0F172A" fontFamily="monospace">
                  FF{idx + 1}
                </text>
                <line x1="160" y1={y + 9} x2="188" y2={y + 9} stroke="#0F172A" strokeWidth="1" />
              </g>
            ))}

            {/* Lower-right: IC7 74LS166 */}
            <line x1="224" y1="74" x2="224" y2="328" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />
            <SvgDipIc x={295} y={185} pins={16} orientation="v" label="IC7 74LS166" />
            {[155, 175, 195, 215, 235, 255, 275].map((y) => (
              <line key={y} x1="262" y1={y} x2="295" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
            <line x1="311" y1="262" x2="352" y2="262" stroke="#0F172A" strokeWidth="1.1" />
          </svg>

          <div className="relative z-10 flex flex-col justify-between w-full h-full px-1.5 py-1">
            {/* Top strip power */}
            <div className="flex justify-end gap-4 h-[20%] items-center pr-1">
              <TerminalJack id="d6_7:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:+5V')} />
              <TerminalJack id="d6_7:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:GND')} />
            </div>

            {/* Bottom half split: 4-bit Discrete Left | 74LS166 Right */}
            <div className="grid grid-cols-[1.18fr_1fr] gap-2 flex-1 pt-2">
              {/* Left 4-bit */}
              <div className="flex items-center justify-between h-full pr-1">
                <div className="flex flex-col justify-between h-full py-0.5">
                  <TerminalJack id="d6_7:SER_IN" label="SER" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:SER_IN')} />
                  <TerminalJack id="d6_7:1D" label="1D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:1D')} />
                  <TerminalJack id="d6_7:2D" label="2D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:2D')} />
                  <TerminalJack id="d6_7:LOAD" label="LD" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:LOAD')} />
                  <TerminalJack id="d6_7:3D" label="3D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:3D')} />
                  <TerminalJack id="d6_7:4D" label="4D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:4D')} />
                  <TerminalJack id="d6_7:CK" label="CK" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CK')} />
                </div>

                <div className="flex flex-col items-end justify-around h-full py-2">
                  <TerminalJack id="d6_7:1Q" label="1Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:1Q')} />
                  <TerminalJack id="d6_7:2Q" label="2Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:2Q')} />
                  <TerminalJack id="d6_7:3Q" label="3Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:3Q')} />
                  <TerminalJack id="d6_7:4Q" label="4Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:4Q')} />
                </div>
              </div>

              {/* Right 74LS166 */}
              <div className="flex items-center justify-between h-full pl-1">
                <div className="flex flex-col justify-between h-full py-0.5">
                  <TerminalJack id="d6_7:CLR" label="CLR" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CLR')} />
                  <TerminalJack id="d6_7:SH_LD" label="SH" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:SH_LD')} />
                  <TerminalJack id="d6_7:CK166" label="CK2" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CK166')} />
                  <TerminalJack id="d6_7:SER_IN166" label="SR" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:SER_IN166')} />
                  <TerminalJack id="d6_7:A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:A')} />
                  <TerminalJack id="d6_7:B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:B')} />
                  <TerminalJack id="d6_7:C" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:C')} />
                  <TerminalJack id="d6_7:CKI" label="CKI" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CKI')} />
                </div>

                <div className="flex flex-col items-end justify-end h-full pb-4">
                  <TerminalJack id="d6_7:SER_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:SER_OUT')} />
                </div>
              </div>
            </div>
          </div>
        </UetSubBlock>
      </div>
    </UetPcbFrame>
  );
};
