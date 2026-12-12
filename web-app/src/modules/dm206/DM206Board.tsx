import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';

export const DM206Board: React.FC<BoardComponentProps> = ({
  onDigitalPulse,
  shortedTerminals,
}) => {
  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">DM-206 MODULE</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* Top Row: D6-1 (Left) | D6-7 Shift Register (Right) */}
      <div className="grid grid-cols-[1.1fr_1.2fr] gap-1.5 flex-1 min-h-0">
        {/* D6-1 BISTABLE CIRCUIT */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            <span>D6-1: BISTABLE CIRCUIT (A:BJT | B:INV | C:NOR | D:NAND)</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 flex-1 pt-1 items-center text-center">
            {/* A: BJT */}
            <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 pr-1">
              <span className="text-[7.5px] font-bold text-slate-600">A (C828)</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDigitalPulse?.('b1');
                  }}
                  className="px-1 py-0.5 rounded bg-slate-200 hover:bg-amber-300 text-[7.5px] font-bold border border-slate-400 cursor-pointer"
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
                  className="px-1 py-0.5 rounded bg-slate-200 hover:bg-amber-300 text-[7.5px] font-bold border border-slate-400 cursor-pointer"
                  title="Chập đất B2 -> Q=1"
                >
                  B2→0
                </button>
              </div>
              <TerminalJack id="d6_1:A_Q" label="Q" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_1:A_Q')} />
              <TerminalJack id="d6_1:A_Qn" label="Q̄" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_1:A_Qn')} />
            </div>

            {/* B: 74LS04 */}
            <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 pr-1">
              <span className="text-[7.5px] font-bold text-slate-600">B (7404)</span>
              <TerminalJack id="d6_1:B_Q" label="Q" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_1:B_Q')} />
              <TerminalJack id="d6_1:B_Qn" label="Q̄" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_1:B_Qn')} />
            </div>

            {/* C: 74LS02 NOR */}
            <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 pr-1">
              <span className="text-[7.5px] font-bold text-slate-600">C (NOR)</span>
              <div className="flex gap-2">
                <TerminalJack id="d6_1:C_R" label="R" color="yellow" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:C_R')} />
                <TerminalJack id="d6_1:C_S" label="S" color="yellow" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:C_S')} />
              </div>
              <div className="flex gap-2 pt-2">
                <TerminalJack id="d6_1:C_Q" label="Q" color="green" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:C_Q')} />
                <TerminalJack id="d6_1:C_Qn" label="Q̄" color="green" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:C_Qn')} />
              </div>
            </div>

            {/* D: 74LS00 NAND + Power */}
            <div className="flex flex-col items-center gap-1">
              <div className="flex gap-2">
                <TerminalJack id="d6_1:+5V" label="+5" color="red" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:+5V')} />
                <TerminalJack id="d6_1:GND" label="0V" color="black" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_1:GND')} />
              </div>
              <div className="flex gap-2 pt-1">
                <TerminalJack id="d6_1:D_Sbar" label="S̄" color="yellow" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:D_Sbar')} />
                <TerminalJack id="d6_1:D_Rbar" label="R̄" color="yellow" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:D_Rbar')} />
              </div>
              <div className="flex gap-2 pt-2">
                <TerminalJack id="d6_1:D_Q" label="Q" color="green" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:D_Q')} />
                <TerminalJack id="d6_1:D_Qn" label="Q̄" color="green" size="sm" labelPos="bottom" shorted={shortedTerminals.has('d6_1:D_Qn')} />
              </div>
            </div>
          </div>
        </div>

        {/* D6-7 SHIFT REGISTER */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            <span>D6-7: SHIFT REGISTER (4-BIT 7474 &amp; 8-BIT 74LS166)</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-1 gap-2">
            {/* 4-bit Discrete */}
            <div className="flex items-center gap-3 border-r border-dashed border-slate-300 pr-2">
              <div className="flex flex-col gap-1">
                <TerminalJack id="d6_7:SER_IN" label="SER" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:SER_IN')} />
                <TerminalJack id="d6_7:LOAD" label="LD" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:LOAD')} />
                <TerminalJack id="d6_7:CK" label="CK" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CK')} />
              </div>
              <div className="flex flex-col gap-1">
                <TerminalJack id="d6_7:1D" label="1D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:1D')} />
                <TerminalJack id="d6_7:2D" label="2D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:2D')} />
                <TerminalJack id="d6_7:3D" label="3D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:3D')} />
                <TerminalJack id="d6_7:4D" label="4D" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:4D')} />
              </div>
              <div className="flex flex-col gap-1">
                <TerminalJack id="d6_7:1Q" label="1Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:1Q')} />
                <TerminalJack id="d6_7:2Q" label="2Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:2Q')} />
                <TerminalJack id="d6_7:3Q" label="3Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:3Q')} />
                <TerminalJack id="d6_7:4Q" label="4Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:4Q')} />
              </div>
            </div>

            {/* 74LS166 */}
            <div className="flex items-center justify-between flex-1">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <TerminalJack id="d6_7:CLR" label="CLR" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CLR')} />
                <TerminalJack id="d6_7:SH_LD" label="SH" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:SH_LD')} />
                <TerminalJack id="d6_7:CK166" label="CK2" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CK166')} />
                <TerminalJack id="d6_7:CKI" label="CKI" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:CKI')} />
                <TerminalJack id="d6_7:SER_IN166" label="SR" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:SER_IN166')} />
                <TerminalJack id="d6_7:A" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:A')} />
                <TerminalJack id="d6_7:B" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:B')} />
                <TerminalJack id="d6_7:C" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_7:C')} />
              </div>
              <div className="flex flex-col gap-1.5 items-end">
                <TerminalJack id="d6_7:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:+5V')} />
                <TerminalJack id="d6_7:SER_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:SER_OUT')} />
                <TerminalJack id="d6_7:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_7:GND')} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: D6-4 & D6-2 (Left) | D6-6 Latch (Right) */}
      <div className="grid grid-cols-[1fr_1.3fr] gap-1.5 flex-1 min-h-0">
        {/* Left stacked D6-4 & D6-2 */}
        <div className="flex flex-col gap-1.5">
          <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex-1 flex flex-col justify-between">
            <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
              D6-4: D TYPE F-F (74LS74)
            </div>
            <div className="flex items-center justify-between px-2 pt-1">
              <div className="grid grid-cols-2 gap-x-5 gap-y-1.5">
                <TerminalJack id="d6_4:PR" label="PR" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:PR')} />
                <TerminalJack id="d6_4:D" label="D" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:D')} />
                <TerminalJack id="d6_4:CLR" label="CLR" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:CLR')} />
                <TerminalJack id="d6_4:CLK" label="CLK" color="green" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_4:CLK')} />
              </div>
              <div className="flex gap-4">
                <TerminalJack id="d6_4:Q" label="Q" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:Q')} />
                <TerminalJack id="d6_4:Qn" label="Q̄" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:Qn')} />
              </div>
              <div className="flex flex-col gap-2 items-end">
                <TerminalJack id="d6_4:+5V" label="+5" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:+5V')} />
                <TerminalJack id="d6_4:GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_4:GND')} />
              </div>
            </div>
          </div>

          <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex-1 flex flex-col justify-between">
            <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
              D6-2: CLOCKED RS F-F (74LS00)
            </div>
            <div className="flex items-center justify-between px-2 pt-1">
              <div className="flex gap-3">
                <TerminalJack id="d6_2:S" label="S" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:S')} />
                <TerminalJack id="d6_2:C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:C')} />
                <TerminalJack id="d6_2:R" label="R" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:R')} />
              </div>
              <div className="flex gap-3">
                <TerminalJack id="d6_2:Q" label="Q" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:Q')} />
                <TerminalJack id="d6_2:Qn" label="Q̄" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:Qn')} />
              </div>
              <div className="flex gap-3">
                <TerminalJack id="d6_2:+5V" label="+5" color="red" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:+5V')} />
                <TerminalJack id="d6_2:GND" label="0V" color="black" size="sm" labelPos="top" shorted={shortedTerminals.has('d6_2:GND')} />
              </div>
            </div>
          </div>
        </div>

        {/* D6-6 8-BIT LATCH */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            D6-6: 8-BIT LATCH (74LS374)
          </div>
          <div className="flex items-center justify-between flex-1 px-2 pt-1">
            <div className="flex flex-col gap-2">
              <TerminalJack id="d6_6:OC" label="OC̄" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_6:OC')} />
              <TerminalJack id="d6_6:CK" label="CK" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d6_6:CK')} />
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-1">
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
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-1">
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
            </div>

            <div className="flex flex-col gap-4 items-end">
              <TerminalJack id="d6_6:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_6:+5V')} />
              <TerminalJack id="d6_6:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d6_6:GND')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
