import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';

const JumperBtn: React.FC<{ label: string; closed: boolean; onToggle: () => void }> = ({
  label,
  closed,
  onToggle,
}) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onToggle();
    }}
    className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded border text-[7.5px] font-mono-tech font-bold cursor-pointer ${
      closed
        ? 'bg-emerald-600 text-white border-emerald-800 shadow-xs'
        : 'bg-slate-200 text-slate-600 border-slate-400 hover:bg-slate-100'
    }`}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${closed ? 'bg-lime-300' : 'bg-slate-400'}`} />
    <span>{label}</span>
  </button>
);

export const DM201Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;

  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">DM-201 MODULE — LOGIC GATES (1)</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* Top: D1-1 IC LOGIC GATES (full width) */}
      <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
        <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
          <span>D1-1: IC LOGIC GATES — DEFINITION</span>
          <div className="flex items-center gap-2">
            <span>IC1..IC6</span>
          </div>
        </div>

        <div className="grid grid-cols-[auto_repeat(6,1fr)] gap-1 pt-1.5 items-center">
          {/* Power */}
          <div className="flex flex-col gap-2 pr-1.5 border-r border-slate-300">
            <TerminalJack id="dm201:D1_VCC" label="+5V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D1_VCC')} />
            <TerminalJack id="dm201:D1_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D1_GND')} />
          </div>

          {/* IC1 NOT */}
          <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 px-0.5">
            <span className="text-[7px] font-black text-slate-700">IC1 74LS04 (NOT)</span>
            <div className="flex items-center gap-2 pt-1">
              <TerminalJack id="dm201:D1_1A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_1A_A')} />
              <TerminalJack id="dm201:D1_1A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_1A_C')} />
            </div>
          </div>

          {/* IC2 BUF-OC */}
          <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 px-0.5">
            <span className="text-[7px] font-black text-slate-700">IC2 74LS07 (OC)</span>
            <JumperBtn label="J1 1K" closed={!!j['dm201:D1_J1']} onToggle={() => onToggleJumper('dm201:D1_J1')} />
            <div className="flex items-center gap-2 pt-0.5">
              <TerminalJack id="dm201:D1_2A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_2A_A')} />
              <TerminalJack id="dm201:D1_2A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_2A_C')} />
            </div>
          </div>

          {/* IC3 NAND-OC */}
          <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 px-0.5">
            <span className="text-[7px] font-black text-slate-700">IC3 74LS03 (OC)</span>
            <JumperBtn label="J2 1K" closed={!!j['dm201:D1_J2']} onToggle={() => onToggleJumper('dm201:D1_J2')} />
            <div className="flex items-center gap-1.5 pt-0.5">
              <TerminalJack id="dm201:D1_3A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_3A_A')} />
              <TerminalJack id="dm201:D1_3A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_3A_B')} />
              <TerminalJack id="dm201:D1_3A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_3A_C')} />
            </div>
          </div>

          {/* IC4 NAND */}
          <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 px-0.5">
            <span className="text-[7px] font-black text-slate-700">IC4 74LS00 (NAND)</span>
            <div className="flex items-center gap-1.5 pt-1">
              <TerminalJack id="dm201:D1_4A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_4A_A')} />
              <TerminalJack id="dm201:D1_4A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_4A_B')} />
              <TerminalJack id="dm201:D1_4A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_4A_C')} />
            </div>
          </div>

          {/* IC5 OR */}
          <div className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 px-0.5">
            <span className="text-[7px] font-black text-slate-700">IC5 74LS32 (OR)</span>
            <div className="flex items-center gap-1.5 pt-1">
              <TerminalJack id="dm201:D1_5A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_5A_A')} />
              <TerminalJack id="dm201:D1_5A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_5A_B')} />
              <TerminalJack id="dm201:D1_5A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_5A_C')} />
            </div>
          </div>

          {/* IC6 XOR */}
          <div className="flex flex-col items-center gap-1 px-0.5">
            <span className="text-[7px] font-black text-slate-700">IC6 74LS86 (XOR)</span>
            <div className="flex items-center gap-1.5 pt-1">
              <TerminalJack id="dm201:D1_6A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_6A_A')} />
              <TerminalJack id="dm201:D1_6A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_6A_B')} />
              <TerminalJack id="dm201:D1_6A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_6A_C')} />
            </div>
          </div>
        </div>
      </div>

      {/* Middle: D1-2 LOGIC GATE CLASSIFICATION */}
      <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
        <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
          D1-2: LOGIC GATE CLASSIFICATION (DL AND | RTL | DTL | TTL | OPEN COLLECTOR)
        </div>
        <div className="grid grid-cols-[auto_repeat(5,1fr)] gap-1 pt-1.5 items-center">
          <div className="flex flex-col gap-2 pr-1.5 border-r border-slate-300">
            <TerminalJack id="dm201:D2_VCC" label="+5V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D2_VCC')} />
            <TerminalJack id="dm201:D2_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D2_GND')} />
          </div>

          {[
            { key: 'DL', title: 'DL (AND)' },
            { key: 'RTL', title: 'RTL (NAND)' },
            { key: 'DTL', title: 'DTL (NAND)' },
            { key: 'TTL', title: 'TTL (NAND)' },
          ].map((blk) => (
            <div key={blk.key} className="flex flex-col items-center gap-1 border-r border-dashed border-slate-300 px-0.5">
              <span className="text-[7px] font-black text-slate-700">{blk.title}</span>
              <div className="flex items-center gap-1.5 pt-1">
                <TerminalJack id={`dm201:D2_${blk.key}_A`} label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has(`dm201:D2_${blk.key}_A`)} />
                <TerminalJack id={`dm201:D2_${blk.key}_B`} label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has(`dm201:D2_${blk.key}_B`)} />
                <TerminalJack id={`dm201:D2_${blk.key}_C`} label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has(`dm201:D2_${blk.key}_C`)} />
              </div>
            </div>
          ))}

          {/* Open Collector */}
          <div className="flex flex-col items-center gap-1 px-0.5">
            <div className="flex items-center gap-1">
              <span className="text-[7px] font-black text-slate-700">OC</span>
              <JumperBtn label="J1" closed={!!j['dm201:D2_J1']} onToggle={() => onToggleJumper('dm201:D2_J1')} />
            </div>
            <div className="flex items-center gap-1.5 pt-0.5">
              <TerminalJack id="dm201:D2_OC_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D2_OC_A')} />
              <TerminalJack id="dm201:D2_OC_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D2_OC_B')} />
              <TerminalJack id="dm201:D2_OC_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D2_OC_C')} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: D1-3 CMOS | D1-4 CMOS/TTL */}
      <div className="grid grid-cols-[1fr_1.6fr] gap-1.5 flex-1 min-h-0">
        {/* D1-3 CMOS */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            D1-3: CMOS (CD4011, +12V)
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-1">
            <div className="flex flex-col gap-2">
              <TerminalJack id="dm201:D3_VDD" label="VDD" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D3_VDD')} />
              <TerminalJack id="dm201:D3_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D3_GND')} />
            </div>
            <div className="flex items-center gap-2">
              <TerminalJack id="dm201:D3_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D3_A')} />
              <TerminalJack id="dm201:D3_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D3_B')} />
            </div>
            <TerminalJack id="dm201:D3_C" label="C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm201:D3_C')} />
          </div>
        </div>

        {/* D1-4 CMOS/TTL CONVERTER */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            D1-4: CMOS/TTL LEVEL CONVERTER (74LS06 + CD4050)
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-1">
            <div className="flex flex-col gap-1.5">
              <TerminalJack id="dm201:D4_VCC" label="5V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D4_VCC')} />
              <TerminalJack id="dm201:D4_VDD" label="VDD" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D4_VDD')} />
              <TerminalJack id="dm201:D4_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D4_GND')} />
            </div>
            <div className="flex items-center gap-3">
              <TerminalJack id="dm201:D4_A" label="A(TTL)" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_A')} />
              <TerminalJack id="dm201:D4_B" label="B(CM)" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_B')} />
              <TerminalJack id="dm201:D4_C" label="C(CM)" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_C')} />
              <TerminalJack id="dm201:D4_D" label="D(IN)" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_D')} />
            </div>
            <div className="flex flex-col items-end gap-2">
              <TerminalJack id="dm201:D4_E" label="E(TTL)" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm201:D4_E')} />
              <TerminalJack id="dm201:D4_F" label="F(TTL)" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm201:D4_F')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
