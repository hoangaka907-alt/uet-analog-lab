import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  SvgDipIc,
  SvgGate,
  SvgGnd,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const DM204Board: React.FC<BoardComponentProps> = ({ shortedTerminals }) => {
  return (
    <UetPcbFrame title="DM-204 MODULE">
      {/* Top Row: D4-1 GATED ADDER + GND Bus (matches PDF p.17) */}
      <div className="grid grid-cols-[1fr_auto] gap-1 flex-[0.95] min-h-0">
        <UetSubBlock title="D4-1: GATED ADDER" code="74LS86 • 74LS08 • 74LS27">
          <svg
            viewBox="0 0 820 140"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Center divider between FA1 and FA2 */}
            <line x1="400" y1="6" x2="400" y2="134" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

            {[0, 405].map((ox) => (
              <g key={ox} transform={`translate(${ox},0)`}>
                {/* 3 horizontal DIP-14 sockets across top */}
                <SvgDipIc x={48} y={6} pins={14} orientation="h" label="IC3 74LS86" />
                <SvgDipIc x={160} y={6} pins={14} orientation="h" label="IC1 74LS08" />
                <SvgDipIc x={272} y={6} pins={14} orientation="h" label="IC2 74LS27" />

                {/* Logic gate layout matching D4-1 */}
                <SvgGate x={165} y={42} type="xor" label="3A" />
                <SvgGate x={265} y={54} type="xor" label="3B" />
                <SvgGate x={95} y={76} type="and" label="1A" />
                <SvgGate x={95} y={98} type="and" label="1B" />
                <SvgGate x={168} y={98} type="nor" label="2B" />
                <SvgGate x={95} y={120} type="and" label="1C" />
                <SvgGate x={265} y={114} type="nor" label="2C" />

                {/* Connecting traces */}
                <polyline points="42,50 135,50 135,40 165,40" fill="none" stroke="#0F172A" strokeWidth="1" />
                <polyline points="42,78 145,78 145,46 165,46" fill="none" stroke="#0F172A" strokeWidth="1" />
                <line x1="185" y1="42" x2="265" y2="50" stroke="#0F172A" strokeWidth="1" />
                <line x1="285" y1="54" x2="355" y2="54" stroke="#0F172A" strokeWidth="1" />
                <line x1="190" y1="98" x2="265" y2="112" stroke="#0F172A" strokeWidth="1" />
                <line x1="287" y1="114" x2="355" y2="114" stroke="#0F172A" strokeWidth="1" />
              </g>
            ))}
          </svg>

          <div className="relative z-10 grid grid-cols-[1fr_1fr_auto] gap-3 w-full h-full px-2 py-1 items-center">
            {/* Adder 1 */}
            <div className="flex items-center justify-between h-full pr-2">
              <div className="flex flex-col justify-around h-full pt-4">
                <TerminalJack id="d4_1:X1" label="X1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:X1')} />
                <TerminalJack id="d4_1:Y1" label="Y1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Y1')} />
                <TerminalJack id="d4_1:Cin1" label="Cin1" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Cin1')} />
              </div>
              <div className="flex flex-col justify-around h-full items-end pt-5">
                <TerminalJack id="d4_1:S1" label="S1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:S1')} />
                <TerminalJack id="d4_1:Cout1" label="Cout1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:Cout1')} />
              </div>
            </div>

            {/* Adder 2 */}
            <div className="flex items-center justify-between h-full pr-1">
              <div className="flex flex-col justify-around h-full pt-4">
                <TerminalJack id="d4_1:X2" label="X2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:X2')} />
                <TerminalJack id="d4_1:Y2" label="Y2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Y2')} />
                <TerminalJack id="d4_1:Cin2" label="Cin2" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Cin2')} />
              </div>
              <div className="flex flex-col justify-around h-full items-end pt-5">
                <TerminalJack id="d4_1:S2" label="S2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:S2')} />
                <TerminalJack id="d4_1:Cout2" label="Cout2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:Cout2')} />
              </div>
            </div>

            <div className="flex flex-col justify-between h-full items-end py-1">
              <TerminalJack id="d4_1:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:+5V')} />
              <TerminalJack id="d4_1:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:GND')} />
            </div>
          </div>
        </UetSubBlock>

        <UetGndBus pads={2} />
      </div>

      {/* Bottom Row: D4-2 (Left ~46%) & D4-3 (Right ~54%) */}
      <div className="grid grid-cols-[0.92fr_1.08fr] gap-1 flex-[1.25] min-h-0">
        {/* D4-2: GATED SUBTRACTOR */}
        <UetSubBlock title="D4-2: GATED SUBTRACTOR" code="74LS04 • 86 • 08 • 27">
          <svg
            viewBox="0 0 385 170"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* 4 DIP-14 footprints across top */}
            <SvgDipIc x={22} y={8} pins={14} orientation="h" label="IC1 74LS04" />
            <SvgDipIc x={110} y={8} pins={14} orientation="h" label="IC3 74LS86" />
            <SvgDipIc x={198} y={8} pins={14} orientation="h" label="IC2 74LS08" />
            <SvgDipIc x={286} y={8} pins={14} orientation="h" label="IC4 74LS27" />

            {/* Subtractor Gates */}
            <SvgGate x={58} y={96} type="not" label="1A" />
            <SvgGate x={165} y={56} type="xor" label="3A" />
            <SvgGate x={265} y={70} type="xor" label="3B" />
            <SvgGate x={118} y={96} type="and" label="2A" />
            <SvgGate x={118} y={120} type="and" label="2B" />
            <SvgGate x={118} y={144} type="and" label="2C" />
            <SvgGate x={195} y={120} type="and" label="4B" />
            <SvgGate x={265} y={130} type="nor" label="4C" />

            <line x1="285" y1="70" x2="342" y2="70" stroke="#0F172A" strokeWidth="1.1" />
            <line x1="287" y1="130" x2="342" y2="130" stroke="#0F172A" strokeWidth="1.1" />
          </svg>

          <div className="relative z-10 flex items-center justify-between w-full h-full px-2 py-1">
            <div className="flex flex-col justify-around h-full pt-7">
              <TerminalJack id="d4_2:X1" label="X1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_2:X1')} />
              <TerminalJack id="d4_2:Y1" label="Y1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_2:Y1')} />
              <TerminalJack id="d4_2:Bin" label="Bin" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_2:Bin')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="d4_2:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:+5V')} />
              <TerminalJack id="d4_2:D" label="D" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:D')} />
              <TerminalJack id="d4_2:Bout" label="Bout" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:Bout')} />
              <TerminalJack id="d4_2:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:GND')} />
            </div>
          </div>
        </UetSubBlock>

        {/* D4-3: IC ADDER & SUBTRACTOR (Single vertical column left + 74LS86 + 74LS83 per PDF p.17) */}
        <UetSubBlock title="D4-3: IC ADDER & SUBTRACTOR" code="IC1 74LS86 • IC2 74LS83">
          <svg
            viewBox="0 0 460 175"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Top horizontal DIP ICs */}
            <SvgDipIc x={165} y={6} pins={14} orientation="h" label="IC1 74LS86" />
            <SvgDipIc x={295} y={6} pins={16} orientation="h" label="IC2 74LS83" />

            {/* 4 XOR gates (B0..B3) */}
            <SvgGate x={162} y={88} type="xor" label="1A" />
            <SvgGate x={162} y={108} type="xor" label="1B" />
            <SvgGate x={162} y={128} type="xor" label="1C" />
            <SvgGate x={162} y={148} type="xor" label="1D" />

            {/* 74LS83 Adder Block */}
            <rect x="262" y="36" width="84" height="128" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.3" />
            <text x="304" y="48" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#0F172A" fontFamily="monospace">
              74LS83
            </text>
            {/* A0..A3 lines */}
            {[42, 54, 66, 78].map((y) => (
              <line key={y} x1="48" y1={y} x2="262" y2={y} stroke="#0F172A" strokeWidth="1" />
            ))}
            {/* B0..B3 -> XOR -> 74LS83 */}
            {[88, 108, 128, 148].map((y) => (
              <g key={y}>
                <line x1="48" y1={y} x2="162" y2={y} stroke="#0F172A" strokeWidth="1" />
                <line x1="182" y1={y} x2="262" y2={y} stroke="#0F172A" strokeWidth="1" />
              </g>
            ))}
            {/* Cin -> 74LS83 */}
            <polyline points="48,162 248,162 262,158" fill="none" stroke="#0F172A" strokeWidth="1" />
            {/* Outputs S0..S3, Cout */}
            {[56, 76, 96, 116, 144].map((y) => (
              <line key={y} x1="346" y1={y} x2="418" y2={y} stroke="#0F172A" strokeWidth="1.1" />
            ))}
            <SvgGnd x={295} y={164} />
          </svg>

          <div className="relative z-10 flex items-center justify-between w-full h-full px-2 py-0.5">
            {/* Single vertical input column A0..A3, B0..B3, Cin matching real PCB */}
            <div className="flex flex-col justify-between h-full py-0.5">
              <TerminalJack id="d4_3:A0" label="A0" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A0')} />
              <TerminalJack id="d4_3:A1" label="A1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A1')} />
              <TerminalJack id="d4_3:A2" label="A2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A2')} />
              <TerminalJack id="d4_3:A3" label="A3" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A3')} />
              <TerminalJack id="d4_3:B0" label="B0" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B0')} />
              <TerminalJack id="d4_3:B1" label="B1" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B1')} />
              <TerminalJack id="d4_3:B2" label="B2" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B2')} />
              <TerminalJack id="d4_3:B3" label="B3" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B3')} />
              <TerminalJack id="d4_3:Cin" label="Cin" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:Cin')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="d4_3:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:+5V')} />
              <TerminalJack id="d4_3:S0" label="S0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:S0')} />
              <TerminalJack id="d4_3:S1" label="S1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:S1')} />
              <TerminalJack id="d4_3:S2" label="S2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:S2')} />
              <TerminalJack id="d4_3:S3" label="S3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:S3')} />
              <div className="flex items-center gap-3">
                <TerminalJack id="d4_3:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:GND')} />
                <TerminalJack id="d4_3:Cout" label="Cout" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_3:Cout')} />
              </div>
            </div>
          </div>
        </UetSubBlock>
      </div>
    </UetPcbFrame>
  );
};
