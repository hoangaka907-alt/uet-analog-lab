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
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[8px] font-mono-tech font-bold cursor-pointer ${
      closed
        ? 'bg-emerald-600 text-white border-emerald-800 shadow-xs'
        : 'bg-slate-200 text-slate-600 border-slate-400 hover:bg-slate-100'
    }`}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${closed ? 'bg-lime-300' : 'bg-slate-400'}`} />
    <span>{label}</span>
  </button>
);

export const AE102Board: React.FC<BoardComponentProps> = ({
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
        <span className="text-[11px] font-black tracking-wide">AE-102 MODULE — BJT &amp; AMPLIFIERS</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      <div className="grid grid-cols-2 grid-rows-2 gap-1.5 flex-1 min-h-0">
        {/* A2-1: I-V DC CHARACTERISTICS */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            <span>I-V DC CHARACTERISTICS (NPN C1815 | PNP A1015)</span>
            <span>A2-1</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 flex-1 pt-1">
            {/* NPN */}
            <div className="flex flex-col justify-between border-r border-dashed border-slate-300 pr-1">
              <div className="flex items-center justify-between">
                <TerminalJack id="ae102:A1_A" label="A +12" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A1_A')} />
                <span className="text-[7.5px] font-bold text-slate-600">NPN</span>
              </div>
              <div className="flex items-center justify-around">
                <RotaryKnob
                  size="sm"
                  label="P1 Vce"
                  value={p['ae102:A1_P1'] ?? 0.5}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P1', v)}
                />
                <RotaryKnob
                  size="sm"
                  label="P2 Ib"
                  value={p['ae102:A1_P2'] ?? 0.35}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P2', v)}
                />
              </div>
              <div className="flex items-center justify-around pt-1">
                <TerminalJack id="ae102:A1_UA_N" label="µA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_UA_N')} />
                <TerminalJack id="ae102:A1_MA_N" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_MA_N')} />
                <TerminalJack id="ae102:A1_V_N" label="V" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_V_N')} />
                <TerminalJack id="ae102:A1_GND" label="0V" color="black" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_GND')} />
              </div>
            </div>

            {/* PNP */}
            <div className="flex flex-col justify-between pl-0.5">
              <div className="flex items-center justify-between">
                <TerminalJack id="ae102:A1_B" label="B -12" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A1_B')} />
                <span className="text-[7.5px] font-bold text-slate-600">PNP</span>
              </div>
              <div className="flex items-center justify-around">
                <RotaryKnob
                  size="sm"
                  label="P3 Vce"
                  value={p['ae102:A1_P3'] ?? 0.5}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P3', v)}
                />
                <RotaryKnob
                  size="sm"
                  label="P4 Ib"
                  value={p['ae102:A1_P4'] ?? 0.35}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P4', v)}
                />
              </div>
              <div className="flex items-center justify-around pt-1">
                <TerminalJack id="ae102:A1_UA_P" label="µA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_UA_P')} />
                <TerminalJack id="ae102:A1_MA_P" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_MA_P')} />
                <TerminalJack id="ae102:A1_V_P" label="V" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_V_P')} />
              </div>
            </div>
          </div>
        </div>

        {/* A2-2: COMMON-EMITTER AMPLIFIER */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            <span>COMMON-EMITTER AMPLIFIER (C1815)</span>
            <span>A2-2</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1 gap-1">
            <div className="flex flex-col justify-between h-full py-0.5">
              <TerminalJack id="ae102:A2_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A2_IN')} />
              <RotaryKnob
                size="sm"
                label="P1 100K"
                value={p['ae102:A2_P1'] ?? 0.5}
                min={0}
                max={1}
                step={0.01}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae102:A2_P1', v)}
              />
              <TerminalJack id="ae102:A2_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A2_GND')} />
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="grid grid-cols-3 gap-1">
                <JumperBtn label="J1" closed={!!j['ae102:A2_J1']} onToggle={() => onToggleJumper('ae102:A2_J1')} />
                <JumperBtn label="J2 FB2" closed={!!j['ae102:A2_J2']} onToggle={() => onToggleJumper('ae102:A2_J2')} />
                <JumperBtn label="J5" closed={!!j['ae102:A2_J5']} onToggle={() => onToggleJumper('ae102:A2_J5')} />
                <JumperBtn label="J7 C2" closed={!!j['ae102:A2_J7']} onToggle={() => onToggleJumper('ae102:A2_J7')} />
                <JumperBtn label="J8" closed={!!j['ae102:A2_J8']} onToggle={() => onToggleJumper('ae102:A2_J8')} />
                <JumperBtn label="J9 10K" closed={!!j['ae102:A2_J9']} onToggle={() => onToggleJumper('ae102:A2_J9')} />
              </div>
              <RotaryKnob
                size="sm"
                label="P2 Q-pt"
                value={p['ae102:A2_P2'] ?? 0.5}
                min={0}
                max={1}
                step={0.01}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae102:A2_P2', v)}
              />
            </div>

            <div className="flex flex-col items-end justify-around h-full py-1">
              <TerminalJack id="ae102:A2_VCC" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A2_VCC')} />
              <TerminalJack id="ae102:A2_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A2_OUT')} />
            </div>
          </div>
        </div>

        {/* A2-3: COMMON-COLLECTOR (E-F) */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            <span>COMMON-COLLECTOR AMP (E-F)</span>
            <span>A2-3</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-1">
            <div className="flex flex-col justify-between h-full py-0.5">
              <TerminalJack id="ae102:A3_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A3_IN')} />
              <RotaryKnob
                size="sm"
                label="P1 20K"
                value={p['ae102:A3_P1'] ?? 0.5}
                min={0}
                max={1}
                step={0.01}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae102:A3_P1', v)}
              />
              <TerminalJack id="ae102:A3_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A3_GND')} />
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <div className="flex gap-1">
                <JumperBtn label="J1 1K" closed={!!j['ae102:A3_J1']} onToggle={() => onToggleJumper('ae102:A3_J1')} />
                <JumperBtn label="J2 100" closed={!!j['ae102:A3_J2']} onToggle={() => onToggleJumper('ae102:A3_J2')} />
                <JumperBtn label="J3 51Ω" closed={!!j['ae102:A3_J3']} onToggle={() => onToggleJumper('ae102:A3_J3')} />
              </div>
              <div className="flex gap-4 pt-1">
                <TerminalJack id="ae102:A3_UA" label="µA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A3_UA')} />
                <TerminalJack id="ae102:A3_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A3_MA')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-around h-full py-1">
              <TerminalJack id="ae102:A3_VCC" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A3_VCC')} />
              <TerminalJack id="ae102:A3_OUT" label="OUT1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A3_OUT')} />
            </div>
          </div>
        </div>

        {/* A2-4: COMMON-BASE AMPLIFIER */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8px] font-bold">
            <span>COMMON-BASE AMPLIFIER</span>
            <span>A2-4</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1 gap-1">
            <div className="flex flex-col justify-between h-full py-0.5">
              <TerminalJack id="ae102:A4_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A4_IN')} />
              <TerminalJack id="ae102:A4_VEE" label="-12V" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A4_VEE')} />
              <TerminalJack id="ae102:A4_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A4_GND')} />
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-2">
                <RotaryKnob
                  size="sm"
                  label="P1 1K"
                  value={p['ae102:A4_P1'] ?? 0.5}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A4_P1', v)}
                />
                <RotaryKnob
                  size="sm"
                  label="P2 10K"
                  value={p['ae102:A4_P2'] ?? 0.5}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A4_P2', v)}
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <TerminalJack id="ae102:A4_MAE" label="mA(E)" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A4_MAE')} />
                <TerminalJack id="ae102:A4_MAC" label="mA(C)" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A4_MAC')} />
                <TerminalJack id="ae102:A4_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A4_V')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="ae102:A4_VCC" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A4_VCC')} />
              <JumperBtn label="J1 10K" closed={!!j['ae102:A4_J1']} onToggle={() => onToggleJumper('ae102:A4_J1')} />
              <TerminalJack id="ae102:A4_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A4_OUT')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
