import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';

const SevenSegDisplay: React.FC<{ mask: number; label: string }> = ({ mask, label }) => {
  const on = (bit: number) => (mask & (1 << bit)) !== 0;
  const activeColor = '#EF4444';
  const dimColor = '#27272A';

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="bg-slate-950 border border-slate-700 rounded p-1 shadow-inner">
        <svg width="26" height="40" viewBox="0 0 32 50">
          {/* a (bit 0) */}
          <polygon points="6,3 26,3 23,7 9,7" fill={on(0) ? activeColor : dimColor} />
          {/* b (bit 1) */}
          <polygon points="27,4 27,23 23,20 23,8" fill={on(1) ? activeColor : dimColor} />
          {/* c (bit 2) */}
          <polygon points="27,27 27,46 23,42 23,30" fill={on(2) ? activeColor : dimColor} />
          {/* d (bit 3) */}
          <polygon points="6,47 26,47 23,43 9,43" fill={on(3) ? activeColor : dimColor} />
          {/* e (bit 4) */}
          <polygon points="5,27 9,30 9,42 5,46" fill={on(4) ? activeColor : dimColor} />
          {/* f (bit 5) */}
          <polygon points="5,4 9,8 9,20 5,23" fill={on(5) ? activeColor : dimColor} />
          {/* g (bit 6) */}
          <polygon points="6,25 9,23 23,23 26,25 23,27 9,27" fill={on(6) ? activeColor : dimColor} />
        </svg>
      </div>
      <span className="text-[7px] font-mono-tech font-bold text-slate-600">{label}</span>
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
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">DM-203 MODULE — DECODER, COUNTER &amp; ENCODER</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* Main Layout matching PDF: Left (D3-1 Top, D3-2 Bottom) | Right (D3-3 full height) */}
      <div className="grid grid-cols-[2.15fr_1fr] gap-1.5 flex-1 min-h-0">
        {/* Left Column */}
        <div className="flex flex-col gap-1.5 min-h-0">
          {/* D3-1: DECODER */}
          <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
              <span>D3-1: DECODER (2→4 | 3→8 74LS138 | BCD→7-SEG 74LS47)</span>
            </div>

            <div className="grid grid-cols-[0.85fr_1.35fr_1.15fr] gap-1.5 flex-1 pt-1 items-center">
              {/* 2-to-4 */}
              <div className="flex items-center justify-between border-r border-dashed border-slate-300 pr-1 h-full">
                <div className="flex flex-col gap-1">
                  <TerminalJack id="dm203:D1_VCC" label="+5" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_VCC')} />
                  <TerminalJack id="dm203:D1_2_A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_2_A')} />
                  <TerminalJack id="dm203:D1_2_B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_2_B')} />
                  <TerminalJack id="dm203:D1_2_E" label="Ē" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_2_E')} />
                  <TerminalJack id="dm203:D1_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_GND')} />
                </div>
                <div className="flex flex-col gap-1 items-end">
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
              <div className="flex items-center justify-between border-r border-dashed border-slate-300 pr-1 h-full">
                <div className="flex flex-col gap-0.5">
                  <TerminalJack id="dm203:D1_138_A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_A')} />
                  <TerminalJack id="dm203:D1_138_B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_B')} />
                  <TerminalJack id="dm203:D1_138_C" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_C')} />
                  <TerminalJack id="dm203:D1_138_G2A" label="2A" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_G2A')} />
                  <TerminalJack id="dm203:D1_138_G2B" label="2B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_G2B')} />
                  <TerminalJack id="dm203:D1_138_G1" label="G1" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D1_138_G1')} />
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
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
              <div className="flex items-center justify-between h-full pl-0.5">
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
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
          </div>

          {/* D3-2: 2-DIGIT BCD COUNTER */}
          <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex-1 flex flex-col justify-between">
            <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
              D3-2: COUNTER WITH BCD TO 7-SEGMENT DECODER &amp; DISPLAY (74LS90 + 74LS47)
            </div>

            <div className="flex items-center justify-between flex-1 px-1 pt-1 gap-2">
              {/* Inputs */}
              <div className="grid grid-cols-2 gap-x-5 gap-y-1">
                <TerminalJack id="dm203:D2_VCC" label="+5" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_VCC')} />
                <TerminalJack id="dm203:D2_CLK" label="CLK" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_CLK')} />
                <TerminalJack id="dm203:D2_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_GND')} />
                <TerminalJack id="dm203:D2_CLR" label="CLR" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_CLR')} />
                <TerminalJack id="dm203:D2_LT" label="LT" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_LT')} />
                <TerminalJack id="dm203:D2_RBI" label="RBI" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_RBI')} />
                <TerminalJack id="dm203:D2_RBO" label="RBO" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D2_RBO')} />
              </div>

              {/* BCD Outputs */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <TerminalJack id="dm203:D2_A1" label="A1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_A1')} />
                  <TerminalJack id="dm203:D2_B1" label="B1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_B1')} />
                  <TerminalJack id="dm203:D2_C1" label="C1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_C1')} />
                  <TerminalJack id="dm203:D2_D1" label="D1" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_D1')} />
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <TerminalJack id="dm203:D2_A2" label="A2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_A2')} />
                  <TerminalJack id="dm203:D2_B2" label="B2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_B2')} />
                  <TerminalJack id="dm203:D2_C2" label="C2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_C2')} />
                  <TerminalJack id="dm203:D2_D2" label="D2" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm203:D2_D2')} />
                </div>
              </div>

              {/* Two Live 7-Segment Displays (Tens ×10 | Units ×1) */}
              <div className="flex items-center gap-1.5 pr-1">
                <SevenSegDisplay mask={segTens} label="×10" />
                <SevenSegDisplay mask={segUnits} label="×1" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: D3-3 ENCODER */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            D3-3: ENCODER (4→2 | 8→3 74LS148)
          </div>

          {/* Top: 4-to-2 74LS27 */}
          <div className="border-b border-dashed border-slate-300 pb-1.5 pt-1 flex items-center justify-between px-1">
            <div className="flex flex-col gap-1">
              <TerminalJack id="dm203:D3_4_Y0" label="Y0" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y0')} />
              <TerminalJack id="dm203:D3_4_Y1" label="Y1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y1')} />
              <TerminalJack id="dm203:D3_4_Y2" label="Y2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y2')} />
              <TerminalJack id="dm203:D3_4_Y3" label="Y3" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('dm203:D3_4_Y3')} />
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <TerminalJack id="dm203:D3_VCC" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_VCC')} />
              <TerminalJack id="dm203:D3_4_A" label="A" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_4_A')} />
              <TerminalJack id="dm203:D3_4_B" label="B" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_4_B')} />
              <TerminalJack id="dm203:D3_GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_GND')} />
            </div>
          </div>

          {/* Bottom: 8-to-3 Priority 74LS148 */}
          <div className="flex items-center justify-between flex-1 px-1 pt-1">
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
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
            <div className="flex flex-col items-end gap-1.5">
              <TerminalJack id="dm203:D3_148_A2" label="A2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_A2')} />
              <TerminalJack id="dm203:D3_148_A1" label="A1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_A1')} />
              <TerminalJack id="dm203:D3_148_A0" label="A0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_A0')} />
              <TerminalJack id="dm203:D3_148_GS" label="GS" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_GS')} />
              <TerminalJack id="dm203:D3_148_EO" label="EO" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm203:D3_148_EO')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
