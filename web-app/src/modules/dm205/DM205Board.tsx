import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';

export const DM205Board: React.FC<BoardComponentProps> = ({ shortedTerminals }) => {
  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">DM-205 MODULE</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* Top: D5-1 MULTIPLEXER */}
      <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between flex-1 min-h-0">
        <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
          <span>D5-1: MULTIPLEXER (A: 2:1 | B: 74LS157 | C: 74LS251)</span>
        </div>
        <div className="grid grid-cols-[0.85fr_1.1fr_1.15fr_auto] gap-2 items-center flex-1 px-1.5 pt-1">
          {/* A: 2:1 */}
          <div className="flex items-center justify-between border-r border-dashed border-slate-300 pr-2">
            <div className="flex flex-col gap-2">
              <TerminalJack id="d5_1:A_IN" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:A_IN')} />
              <TerminalJack id="d5_1:B_IN" label="B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:B_IN')} />
              <TerminalJack id="d5_1:S_IN" label="S" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:S_IN')} />
            </div>
            <TerminalJack id="d5_1:Y_21" label="Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:Y_21')} />
          </div>

          {/* B: 74LS157 */}
          <div className="flex items-center justify-between border-r border-dashed border-slate-300 pr-2">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <TerminalJack id="d5_1:G_157" label="Ḡ" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:G_157')} />
              <TerminalJack id="d5_1:S_157" label="S" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:S_157')} />
              <TerminalJack id="d5_1:1A" label="1A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:1A')} />
              <TerminalJack id="d5_1:1B" label="1B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:1B')} />
              <TerminalJack id="d5_1:2A" label="2A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:2A')} />
              <TerminalJack id="d5_1:2B" label="2B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:2B')} />
              <TerminalJack id="d5_1:3A" label="3A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:3A')} />
              <TerminalJack id="d5_1:3B" label="3B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:3B')} />
              <TerminalJack id="d5_1:4A" label="4A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:4A')} />
              <TerminalJack id="d5_1:4B" label="4B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:4B')} />
            </div>
            <div className="flex flex-col gap-1.5">
              <TerminalJack id="d5_1:1Y" label="1Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:1Y')} />
              <TerminalJack id="d5_1:2Y" label="2Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:2Y')} />
              <TerminalJack id="d5_1:3Y" label="3Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:3Y')} />
              <TerminalJack id="d5_1:4Y" label="4Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:4Y')} />
            </div>
          </div>

          {/* C: 74LS251 */}
          <div className="flex items-center justify-between pr-1">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <TerminalJack id="d5_1:EN_251" label="EN̄" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:EN_251')} />
              <TerminalJack id="d5_1:A_251" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:A_251')} />
              <TerminalJack id="d5_1:B_251" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:B_251')} />
              <TerminalJack id="d5_1:C_251" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:C_251')} />
              <TerminalJack id="d5_1:D0" label="D0" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D0')} />
              <TerminalJack id="d5_1:D1" label="D1" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D1')} />
              <TerminalJack id="d5_1:D2" label="D2" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D2')} />
              <TerminalJack id="d5_1:D3" label="D3" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D3')} />
              <TerminalJack id="d5_1:D4" label="D4" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D4')} />
              <TerminalJack id="d5_1:D5" label="D5" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D5')} />
              <TerminalJack id="d5_1:D6" label="D6" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D6')} />
              <TerminalJack id="d5_1:D7" label="D7" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D7')} />
            </div>
            <div className="flex flex-col gap-3">
              <TerminalJack id="d5_1:Y_251" label="Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:Y_251')} />
              <TerminalJack id="d5_1:Yn_251" label="Ȳ" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:Yn_251')} />
            </div>
          </div>

          <div className="flex flex-col gap-4 items-end">
            <TerminalJack id="d5_1:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:+5V')} />
            <TerminalJack id="d5_1:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:GND')} />
          </div>
        </div>
      </div>

      {/* Bottom: D5-2 DEMUX & D5-3 SWITCH ANALOG */}
      <div className="grid grid-cols-[1.35fr_1fr] gap-1.5 flex-1 min-h-0">
        {/* D5-2 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>D5-2: DEMULTIPLEXER (1:2 &amp; 74LS155)</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-1 gap-2">
            {/* A: 1:2 */}
            <div className="flex items-center gap-3 border-r border-dashed border-slate-300 pr-2">
              <div className="flex flex-col gap-3">
                <TerminalJack id="d5_2:A_12" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:A_12')} />
                <TerminalJack id="d5_2:S_12" label="S" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:S_12')} />
              </div>
              <div className="flex flex-col gap-3">
                <TerminalJack id="d5_2:Y1_12" label="Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:Y1_12')} />
                <TerminalJack id="d5_2:Y2_12" label="Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:Y2_12')} />
              </div>
            </div>

            {/* B: 74LS155 */}
            <div className="flex items-center justify-between flex-1">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                <TerminalJack id="d5_2:1G" label="1Ḡ" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:1G')} />
                <TerminalJack id="d5_2:1C" label="1C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:1C')} />
                <TerminalJack id="d5_2:A_155" label="A" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:A_155')} />
                <TerminalJack id="d5_2:B_155" label="B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:B_155')} />
                <TerminalJack id="d5_2:2G" label="2Ḡ" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:2G')} />
                <TerminalJack id="d5_2:2C" label="2C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:2C')} />
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                <TerminalJack id="d5_2:1Y0" label="1Y0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y0')} />
                <TerminalJack id="d5_2:2Y0" label="2Y0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y0')} />
                <TerminalJack id="d5_2:1Y1" label="1Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y1')} />
                <TerminalJack id="d5_2:2Y1" label="2Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y1')} />
                <TerminalJack id="d5_2:1Y2" label="1Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y2')} />
                <TerminalJack id="d5_2:2Y2" label="2Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y2')} />
                <TerminalJack id="d5_2:1Y3" label="1Y3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y3')} />
                <TerminalJack id="d5_2:2Y3" label="2Y3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y3')} />
              </div>

              <div className="flex flex-col gap-4 items-end">
                <TerminalJack id="d5_2:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:+5V')} />
                <TerminalJack id="d5_2:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:GND')} />
              </div>
            </div>
          </div>
        </div>

        {/* D5-3 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>D5-3: SWITCH ANALOG (CD4051)</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-2 pt-1">
            <div className="flex flex-col gap-1.5">
              <TerminalJack id="d5_3:Z" label="Z" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:Z')} />
              <TerminalJack id="d5_3:A0" label="A0" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:A0')} />
              <TerminalJack id="d5_3:A1" label="A1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:A1')} />
              <TerminalJack id="d5_3:A2" label="A2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:A2')} />
              <TerminalJack id="d5_3:E" label="Ē" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:E')} />
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <TerminalJack id="d5_3:Y0" label="Y0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y0')} />
              <TerminalJack id="d5_3:Y4" label="Y4" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y4')} />
              <TerminalJack id="d5_3:Y1" label="Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y1')} />
              <TerminalJack id="d5_3:Y5" label="Y5" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y5')} />
              <TerminalJack id="d5_3:Y2" label="Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y2')} />
              <TerminalJack id="d5_3:Y6" label="Y6" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y6')} />
              <TerminalJack id="d5_3:Y3" label="Y3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y3')} />
              <TerminalJack id="d5_3:Y7" label="Y7" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y7')} />
            </div>

            <div className="flex flex-col gap-3 items-end">
              <TerminalJack id="d5_3:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:+5V')} />
              <TerminalJack id="d5_3:-5V" label="-5V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:-5V')} />
              <TerminalJack id="d5_3:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:GND')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
