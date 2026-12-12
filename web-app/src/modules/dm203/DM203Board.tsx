import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  SvgDipIc,
  SvgGate,
  SvgResH,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

const SevenSegDisplay: React.FC<{ mask: number; label: string }> = ({ mask, label }) => {
  const on = (bit: number) => (mask & (1 << bit)) !== 0;
  const activeColor = '#EF4444';
  const dimColor = '#27272A';

  return (
    <div className="relative z-10 flex flex-col items-center gap-0.5">
      <div className="bg-slate-950 border-[1.5px] border-slate-900 rounded-[2px] p-1 shadow-inner">
        <svg width="24" height="36" viewBox="0 0 32 50">
          <polygon points="6,3 26,3 23,7 9,7" fill={on(0) ? activeColor : dimColor} />
          <polygon points="27,4 27,23 23,20 23,8" fill={on(1) ? activeColor : dimColor} />
          <polygon points="27,27 27,46 23,42 23,30" fill={on(2) ? activeColor : dimColor} />
          <polygon points="6,47 26,47 23,43 9,43" fill={on(3) ? activeColor : dimColor} />
          <polygon points="5,27 9,30 9,42 5,46" fill={on(4) ? activeColor : dimColor} />
          <polygon points="5,4 9,8 9,20 5,23" fill={on(5) ? activeColor : dimColor} />
          <polygon points="6,25 9,23 23,23 26,25 23,27 9,27" fill={on(6) ? activeColor : dimColor} />
        </svg>
      </div>
      <span className="text-[7px] font-mono-tech font-bold text-slate-800 bg-white/90 px-0.5">
        {label}
      </span>
    </div>
  );
};

export const DM203Board: React.FC<BoardComponentProps> = ({
  nodeSignals,
  shortedTerminals,
}) => {
  const segD1 = Math.round(nodeSignals['dm203:D1_SEG_MASK']?.dc ?? 0);
  const segUnits = Math.round(nodeSignals['dm203:D2_SEG1_MASK']?.dc ?? 0);
  const segTens = Math.round(nodeSignals['dm203:D2_SEG2_MASK']?.dc ?? 0);

  return (
    <UetPcbFrame title="DM-203 MODULE">
      {/* Main Layout matching PDF p.14: Left (~70%) stacks D3-1 & D3-2 | Right (~30%) full-height D3-3 */}
      <div className="grid grid-cols-[2.25fr_1fr] gap-1 flex-1 min-h-0">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-1 min-h-0">
          {/* D3-1: DECODER */}
          <UetSubBlock title="D3-1: DECODER" code="2→4 • 74LS138 • 74LS47" className="flex-[1.12]">
            <svg
              viewBox="0 0 580 165"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Section dividers */}
              <line x1="168" y1="6" x2="168" y2="158" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="382" y1="6" x2="382" y2="158" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

              {/* 2->4 Decoder DIP-14 footprints + gates */}
              <SvgDipIc x={62} y={8} pins={14} orientation="h" label="74LS04/11" />
              <SvgGate x={80} y={62} type="not" />
              <SvgGate x={82} y={96} type="and" />
              <SvgGate x={82} y={124} type="and" />

              {/* 3->8 74LS138 DIP-16 vertical */}
              <SvgDipIc x={242} y={40} pins={16} orientation="v" label="IC3 74LS138" />
              <line x1="205" y1="62" x2="242" y2="62" stroke="#0F172A" strokeWidth="1" />
              <line x1="205" y1="90" x2="242" y2="90" stroke="#0F172A" strokeWidth="1" />
              <line x1="205" y1="118" x2="242" y2="118" stroke="#0F172A" strokeWidth="1" />
              <line x1="258" y1="54" x2="296" y2="54" stroke="#0F172A" strokeWidth="1" />
              <line x1="258" y1="86" x2="296" y2="86" stroke="#0F172A" strokeWidth="1" />
              <line x1="258" y1="118" x2="296" y2="118" stroke="#0F172A" strokeWidth="1" />

              {/* 74LS47 + R0..R6 -> DS1 */}
              <SvgDipIc x={448} y={36} pins={16} orientation="v" label="IC4 74LS47" />
              {[42, 54, 66, 78, 90, 102, 114].map((ry) => (
                <g key={ry}>
                  <line x1="464" y1={ry} x2="520" y2={ry} stroke="#0F172A" strokeWidth="0.95" />
                  <SvgResH x={486} y={ry} w={14} h={3.5} />
                </g>
              ))}
              <text x="493" y="34" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="#0F172A" fontFamily="monospace">
                R0..R6
              </text>
            </svg>

            <div className="relative z-10 grid grid-cols-[0.88fr_1.22fr_1.15fr] gap-1.5 w-full h-full px-1.5 py-1 items-center">
              {/* 2-to-4 */}
              <div className="flex items-center justify-between h-full pr-1">
                <div className="flex flex-col justify-between h-full">
                  <TerminalJack id="dm203:D1_VCC" label="+5" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_VCC')} />
                  <TerminalJack id="dm203:D1_2_A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_2_A')} />
                  <TerminalJack id="dm203:D1_2_B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_2_B')} />
                  <TerminalJack id="dm203:D1_2_E" label="Ē" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_2_E')} />
                  <TerminalJack id="dm203:D1_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_GND')} />
                </div>
                <div className="flex flex-col justify-around h-full items-end pt-6">
                  {[0, 1, 2, 3].map((i) => (
                    <TerminalJack
                      key={`y2-${i}`}
                      id={`dm203:D1_2_Y${i}`}
                      label={`Y${i}`}
                      color="green"
                      size="sm"
                      labelPos="left"
                      shorted={shortedTerminals.has(`dm203:D1_2_Y${i}`)}
                    />
                  ))}
                </div>
              </div>

              {/* 3-to-8 74LS138 */}
              <div className="flex items-center justify-between h-full px-1">
                <div className="flex flex-col justify-between h-full py-0.5">
                  <TerminalJack id="dm203:D1_138_A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_A')} />
                  <TerminalJack id="dm203:D1_138_B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_B')} />
                  <TerminalJack id="dm203:D1_138_C" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_C')} />
                  <TerminalJack id="dm203:D1_138_G2A" label="2A" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_G2A')} />
                  <TerminalJack id="dm203:D1_138_G2B" label="2B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_G2B')} />
                  <TerminalJack id="dm203:D1_138_G1" label="G1" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_G1')} />
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <TerminalJack
                      key={`138-y-${i}`}
                      id={`dm203:D1_138_Y${i}`}
                      label={`Y${i}`}
                      color="green"
                      size="sm"
                      labelPos="left"
                      shorted={shortedTerminals.has(`dm203:D1_138_Y${i}`)}
                    />
                  ))}
                </div>
              </div>

              {/* 74LS47 + DS1 */}
              <div className="flex items-center justify-between h-full pl-1">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  <TerminalJack id="dm203:D1_47_A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_A')} />
                  <TerminalJack id="dm203:D1_47_LT" label="LT" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_LT')} />
                  <TerminalJack id="dm203:D1_47_B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_B')} />
                  <TerminalJack id="dm203:D1_47_RBI" label="BI" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_RBI')} />
                  <TerminalJack id="dm203:D1_47_C" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_C')} />
                  <TerminalJack id="dm203:D1_47_RBO" label="BO" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_RBO')} />
                  <TerminalJack id="dm203:D1_47_D" label="D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_47_D')} />
                </div>
                <SevenSegDisplay mask={segD1} label="DS1" />
              </div>
            </div>
          </UetSubBlock>

          {/* D3-2: 2-DIGIT BCD COUNTER (74LS90 -> 74LS47 -> DS1/DS2) */}
          <UetSubBlock title="D3-2: COUNTER WITH BCD TO 7-SEGMENT DECODER" code="74LS90 + 74LS47" className="flex-1">
            <svg
              viewBox="0 0 580 145"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {/* Horizontal signal flow: 74LS90 (x2) -> 74LS47 (x2) -> R0..R6 -> DS */}
              <SvgDipIc x={148} y={22} pins={14} orientation="v" label="IC1 74LS90" />
              <SvgDipIc x={148} y={82} pins={14} orientation="v" label="IC2 74LS90" />
              <SvgDipIc x={335} y={18} pins={16} orientation="v" label="IC3 74LS47" />
              <SvgDipIc x={335} y={80} pins={16} orientation="v" label="IC4 74LS47" />

              {/* Flow lines */}
              {[32, 46, 88, 102].map((y) => (
                <line key={y} x1="164" y1={y} x2="335" y2={y} stroke="#0F172A" strokeWidth="1" />
              ))}
              {[24, 34, 44, 54, 86, 96, 106, 116].map((y) => (
                <g key={y}>
                  <line x1="351" y1={y} x2="490" y2={y} stroke="#0F172A" strokeWidth="0.95" />
                  <SvgResH x={410} y={y} w={16} h={3.5} />
                </g>
              ))}
            </svg>

            <div className="relative z-10 flex items-center justify-between w-full h-full px-2 py-1 gap-2">
              <div className="grid grid-cols-2 gap-x-5 gap-y-1.5">
                <TerminalJack id="dm203:D2_VCC" label="+5" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_VCC')} />
                <TerminalJack id="dm203:D2_CLK" label="CLK" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_CLK')} />
                <TerminalJack id="dm203:D2_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_GND')} />
                <TerminalJack id="dm203:D2_CLR" label="CLR" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_CLR')} />
                <TerminalJack id="dm203:D2_LT" label="LT" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_LT')} />
                <TerminalJack id="dm203:D2_RBI" label="RBI" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_RBI')} />
                <TerminalJack id="dm203:D2_RBO" label="RBO" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_RBO')} />
              </div>

              {/* BCD tap jacks */}
              <div className="flex flex-col justify-around h-full py-1">
                <div className="flex items-center gap-3">
                  <TerminalJack id="dm203:D2_A1" label="A1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_A1')} />
                  <TerminalJack id="dm203:D2_B1" label="B1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_B1')} />
                  <TerminalJack id="dm203:D2_C1" label="C1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_C1')} />
                  <TerminalJack id="dm203:D2_D1" label="D1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_D1')} />
                </div>
                <div className="flex items-center gap-3">
                  <TerminalJack id="dm203:D2_A2" label="A2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_A2')} />
                  <TerminalJack id="dm203:D2_B2" label="B2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_B2')} />
                  <TerminalJack id="dm203:D2_C2" label="C2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_C2')} />
                  <TerminalJack id="dm203:D2_D2" label="D2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_D2')} />
                </div>
              </div>

              {/* Live 7-Segment Displays */}
              <div className="flex items-center gap-2 pr-1">
                <SevenSegDisplay mask={segTens} label="DS1 ×10" />
                <SevenSegDisplay mask={segUnits} label="DS2 ×1" />
              </div>
            </div>
          </UetSubBlock>
        </div>

        {/* RIGHT COLUMN: D3-3 ENCODER (Full height) */}
        <UetSubBlock title="D3-3: ENCODER" code="74LS27 • 74LS148">
          <svg
            viewBox="0 0 250 315"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Top half: 4->2 74LS27 */}
            <SvgDipIc x={95} y={10} pins={14} orientation="h" label="IC1 74LS27" />
            <SvgGate x={102} y={56} type="nor" label="1A" />
            <SvgGate x={102} y={84} type="nor" label="1B" />
            <line x1="45" y1="54" x2="102" y2="54" stroke="#0F172A" strokeWidth="1" />
            <line x1="45" y1="84" x2="102" y2="84" stroke="#0F172A" strokeWidth="1" />
            <line x1="124" y1="56" x2="198" y2="56" stroke="#0F172A" strokeWidth="1" />
            <line x1="124" y1="84" x2="198" y2="84" stroke="#0F172A" strokeWidth="1" />

            {/* Divider */}
            <line x1="8" y1="122" x2="242" y2="122" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

            {/* Bottom half: 8->3 Priority 74LS148 */}
            <SvgDipIc x={115} y={175} pins={16} orientation="v" label="IC2 74LS148" />
            {[160, 180, 200, 220, 240, 260, 280].map((y) => (
              <line key={y} x1="78" y1={y} x2="115" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
            {[170, 195, 220, 245, 270].map((y) => (
              <line key={y} x1="131" y1={y} x2="198" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
          </svg>

          <div className="relative z-10 flex flex-col justify-between w-full h-full px-1.5 py-1">
            {/* Top 4->2 */}
            <div className="flex items-center justify-between h-[37%]">
              <div className="flex flex-col justify-between h-full py-0.5">
                <TerminalJack id="dm203:D3_4_Y0" label="Y0" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y0')} />
                <TerminalJack id="dm203:D3_4_Y1" label="Y1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y1')} />
                <TerminalJack id="dm203:D3_4_Y2" label="Y2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y2')} />
                <TerminalJack id="dm203:D3_4_Y3" label="Y3" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y3')} />
              </div>
              <div className="flex flex-col items-end justify-between h-full py-0.5">
                <TerminalJack id="dm203:D3_VCC" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_VCC')} />
                <TerminalJack id="dm203:D3_4_A" label="A" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_4_A')} />
                <TerminalJack id="dm203:D3_4_B" label="B" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_4_B')} />
                <TerminalJack id="dm203:D3_GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_GND')} />
              </div>
            </div>

            {/* Bottom 8->3 */}
            <div className="flex items-center justify-between flex-1 pt-2">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((i) => (
                  <TerminalJack
                    key={`148-i-${i}`}
                    id={`dm203:D3_148_I${i}`}
                    label={`I${i}`}
                    color="yellow"
                    size="sm"
                    labelPos="right"
                    shorted={shortedTerminals.has(`dm203:D3_148_I${i}`)}
                  />
                ))}
                <TerminalJack id="dm203:D3_148_EI" label="EĪ" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_148_EI')} />
              </div>
              <div className="flex flex-col items-end justify-around h-full py-1">
                <TerminalJack id="dm203:D3_148_A2" label="A2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_A2')} />
                <TerminalJack id="dm203:D3_148_A1" label="A1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_A1')} />
                <TerminalJack id="dm203:D3_148_A0" label="A0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_A0')} />
                <TerminalJack id="dm203:D3_148_GS" label="GS" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_GS')} />
                <TerminalJack id="dm203:D3_148_EO" label="EO" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_EO')} />
              </div>
            </div>
          </div>
        </UetSubBlock>
      </div>
    </UetPcbFrame>
  );
};
