import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { RotaryKnob } from '../../core/components/RotaryKnob';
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

export const AE104Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;

  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">AE-104 MODULE — FET &amp; APPLICATIONS</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* 2 rows × 3 cols */}
      <div className="grid grid-cols-3 grid-rows-2 gap-1.5 flex-1 min-h-0">
        {/* A4-1: CS JFET AMP */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[7.5px] font-bold">
            <span>CS JFET (K30A)</span>
            <span>A4-1</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col gap-1.5">
              <TerminalJack id="ae104:A1_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A1_IN')} />
              <TerminalJack id="ae104:A1_VEE" label="-12" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A1_VEE')} />
              <TerminalJack id="ae104:A1_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A1_GND')} />
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="flex gap-0.5">
                <JumperBtn label="J1" closed={!!j['ae104:A1_J1']} onToggle={() => onToggleJumper('ae104:A1_J1')} />
                <JumperBtn label="J2" closed={!!j['ae104:A1_J2']} onToggle={() => onToggleJumper('ae104:A1_J2')} />
                <JumperBtn label="J3" closed={!!j['ae104:A1_J3']} onToggle={() => onToggleJumper('ae104:A1_J3')} />
              </div>
              <div className="flex gap-1">
                <RotaryKnob
                  size="sm"
                  label="P1"
                  value={p['ae104:A1_P1'] ?? 0.5}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae104:A1_P1', v)}
                />
                <RotaryKnob
                  size="sm"
                  label="P2"
                  value={p['ae104:A1_P2'] ?? 0.45}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae104:A1_P2', v)}
                />
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <TerminalJack id="ae104:A1_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A1_VCC')} />
              <TerminalJack id="ae104:A1_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A1_OUT')} />
              <div className="flex gap-1.5 pt-1">
                <TerminalJack id="ae104:A1_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A1_MA')} />
                <TerminalJack id="ae104:A1_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A1_V')} />
              </div>
            </div>
          </div>
        </div>

        {/* A4-2: SERIAL JFET SWITCH */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[7.5px] font-bold">
            <span>SERIAL JFET SWITCH</span>
            <span>A4-2</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1">
            <div className="flex flex-col gap-2">
              <TerminalJack id="ae104:A2_IN" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A2_IN')} />
              <TerminalJack id="ae104:A2_CTRL" label="CTRL" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A2_CTRL')} />
              <TerminalJack id="ae104:A2_V" label="V" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A2_V')} />
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <JumperBtn label="J1 (ON)" closed={!!j['ae104:A2_J1']} onToggle={() => onToggleJumper('ae104:A2_J1')} />
              <div className="px-1.5 py-1 rounded border border-slate-700 bg-slate-100 text-[7.5px] font-mono-tech font-bold text-center">
                K30A
                <br />
                Serial
              </div>
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae104:A2_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A2_OUT')} />
              <TerminalJack id="ae104:A2_GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A2_GND')} />
            </div>
          </div>
        </div>

        {/* A4-3: PARALLEL JFET SWITCH */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[7.5px] font-bold">
            <span>PARALLEL JFET SWITCH</span>
            <span>A4-3</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1">
            <div className="flex flex-col gap-3">
              <TerminalJack id="ae104:A3_IN" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A3_IN')} />
              <TerminalJack id="ae104:A3_CTRL" label="CTRL" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A3_CTRL')} />
            </div>
            <div className="px-1.5 py-1 rounded border border-slate-700 bg-slate-100 text-[7.5px] font-mono-tech font-bold text-center">
              K30A
              <br />
              R1=6K8
              <br />
              Shunt
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae104:A3_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A3_OUT')} />
              <TerminalJack id="ae104:A3_GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A3_GND')} />
            </div>
          </div>
        </div>

        {/* A4-4: CS MOS-FET AMP */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[7.5px] font-bold">
            <span>CS MOS-FET (BS170)</span>
            <span>A4-4</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1">
            <div className="flex flex-col gap-3">
              <TerminalJack id="ae104:A4_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A4_IN')} />
              <TerminalJack id="ae104:A4_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A4_GND')} />
            </div>
            <div className="flex flex-col items-center gap-1">
              <RotaryKnob
                size="sm"
                label="P1 10K"
                value={p['ae104:A4_P1'] ?? 0.5}
                min={0}
                max={1}
                step={0.01}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae104:A4_P1', v)}
              />
              <div className="flex gap-2 pt-1">
                <TerminalJack id="ae104:A4_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A4_MA')} />
                <TerminalJack id="ae104:A4_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A4_V')} />
              </div>
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae104:A4_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A4_VCC')} />
              <TerminalJack id="ae104:A4_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A4_OUT')} />
            </div>
          </div>
        </div>

        {/* A4-5: CD MOS-FET AMP */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[7.5px] font-bold">
            <span>CD MOS-FET (BS170)</span>
            <span>A4-5</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1">
            <div className="flex flex-col gap-3">
              <TerminalJack id="ae104:A5_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A5_IN')} />
              <TerminalJack id="ae104:A5_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A5_GND')} />
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-100 text-[7.5px] font-mono-tech font-bold text-center">
                BS170
                <br />
                R6=2K
              </div>
              <div className="flex gap-2 pt-1">
                <TerminalJack id="ae104:A5_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A5_MA')} />
                <TerminalJack id="ae104:A5_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A5_V')} />
              </div>
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae104:A5_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A5_VCC')} />
              <TerminalJack id="ae104:A5_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A5_OUT')} />
            </div>
          </div>
        </div>

        {/* A4-6: CG MOS-FET AMP */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[7.5px] font-bold">
            <span>CG MOS-FET (BS170)</span>
            <span>A4-6</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1">
            <div className="flex flex-col gap-3">
              <TerminalJack id="ae104:A6_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A6_IN')} />
              <TerminalJack id="ae104:A6_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A6_GND')} />
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-100 text-[7.5px] font-mono-tech font-bold text-center">
                BS170
                <br />
                R11=1K2
              </div>
              <div className="flex gap-2 pt-1">
                <TerminalJack id="ae104:A6_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A6_MA')} />
                <TerminalJack id="ae104:A6_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A6_V')} />
              </div>
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae104:A6_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A6_VCC')} />
              <TerminalJack id="ae104:A6_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A6_OUT')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
