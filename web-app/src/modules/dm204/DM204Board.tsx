import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';

export const DM204Board: React.FC<BoardComponentProps> = ({ shortedTerminals }) => {
  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">DM-204 MODULE</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* Top: D4-1 GATED ADDER */}
      <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between flex-1 min-h-0">
        <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
          <span>D4-1: GATED ADDER (2 × 1-BIT FULL ADDER)</span>
          <span>74LS86 • 74LS08 • 74LS27</span>
        </div>
        <div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center flex-1 px-2 pt-1">
          {/* Adder 1 */}
          <div className="flex items-center justify-between border-r border-dashed border-slate-300 pr-3">
            <div className="flex flex-col gap-2">
              <TerminalJack id="d4_1:X1" label="X1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:X1')} />
              <TerminalJack id="d4_1:Y1" label="Y1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Y1')} />
              <TerminalJack id="d4_1:Cin1" label="Cin-1" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Cin1')} />
            </div>
            <div className="px-2 py-1.5 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
              FA 1
              <br />
              (S1, Cout1)
            </div>
            <div className="flex flex-col gap-3">
              <TerminalJack id="d4_1:S1" label="S1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:S1')} />
              <TerminalJack id="d4_1:Cout1" label="Cout-1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:Cout1')} />
            </div>
          </div>

          {/* Adder 2 */}
          <div className="flex items-center justify-between pr-2">
            <div className="flex flex-col gap-2">
              <TerminalJack id="d4_1:X2" label="X2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:X2')} />
              <TerminalJack id="d4_1:Y2" label="Y2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Y2')} />
              <TerminalJack id="d4_1:Cin2" label="Cin-2" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_1:Cin2')} />
            </div>
            <div className="px-2 py-1.5 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
              FA 2
              <br />
              (S2, Cout2)
            </div>
            <div className="flex flex-col gap-3">
              <TerminalJack id="d4_1:S2" label="S2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:S2')} />
              <TerminalJack id="d4_1:Cout2" label="Cout-2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:Cout2')} />
            </div>
          </div>

          <div className="flex flex-col gap-4 items-end">
            <TerminalJack id="d4_1:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:+5V')} />
            <TerminalJack id="d4_1:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_1:GND')} />
          </div>
        </div>
      </div>

      {/* Bottom: D4-2 (Left) & D4-3 (Right) */}
      <div className="grid grid-cols-[1fr_1.45fr] gap-1.5 flex-[1.25] min-h-0">
        {/* D4-2 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>D4-2: GATED SUBTRACTOR</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-2 pt-1">
            <div className="flex flex-col gap-3">
              <TerminalJack id="d4_2:X1" label="X1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_2:X1')} />
              <TerminalJack id="d4_2:Y1" label="Y1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_2:Y1')} />
              <TerminalJack id="d4_2:Bin" label="Bin" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_2:Bin')} />
            </div>
            <div className="px-2 py-2 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
              74LS04
              <br />
              74LS86
              <br />
              74LS08
            </div>
            <div className="flex flex-col items-end justify-between h-full py-1">
              <TerminalJack id="d4_2:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:+5V')} />
              <TerminalJack id="d4_2:D" label="D" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:D')} />
              <TerminalJack id="d4_2:Bout" label="Bout" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:Bout')} />
              <TerminalJack id="d4_2:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d4_2:GND')} />
            </div>
          </div>
        </div>

        {/* D4-3 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>D4-3: IC ADDER &amp; SUBTRACTOR</span>
            <span>74LS86 + 74LS83</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-2 pt-1">
            <div className="grid grid-cols-2 gap-x-5 gap-y-1.5">
              <TerminalJack id="d4_3:A0" label="A0" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A0')} />
              <TerminalJack id="d4_3:B0" label="B0" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B0')} />
              <TerminalJack id="d4_3:A1" label="A1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A1')} />
              <TerminalJack id="d4_3:B1" label="B1" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B1')} />
              <TerminalJack id="d4_3:A2" label="A2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A2')} />
              <TerminalJack id="d4_3:B2" label="B2" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B2')} />
              <TerminalJack id="d4_3:A3" label="A3" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:A3')} />
              <TerminalJack id="d4_3:B3" label="B3" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:B3')} />
              <TerminalJack id="d4_3:Cin" label="Cin" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d4_3:Cin')} />
            </div>

            <div className="px-2 py-3 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
              IC1 74LS86
              <br />
              +
              <br />
              IC2 74LS83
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
        </div>
      </div>
    </div>
  );
};
