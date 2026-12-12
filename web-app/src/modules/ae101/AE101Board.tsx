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

export const AE101Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  nodeSignals,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;
  const iA1Ma = nodeSignals['ae101:A1_MA']?.currentMa ?? 0;
  const ledGlowing = iA1Ma > 0.4;

  const leds = [
    { key: 'ae101:A1_J4', name: 'D4', activeBg: 'bg-red-500 shadow-[0_0_8px_#ef4444]', idleBg: 'bg-red-950/60' },
    { key: 'ae101:A1_J5', name: 'D5', activeBg: 'bg-emerald-400 shadow-[0_0_8px_#34d399]', idleBg: 'bg-emerald-950/60' },
    { key: 'ae101:A1_J6', name: 'D6', activeBg: 'bg-yellow-400 shadow-[0_0_8px_#facc15]', idleBg: 'bg-yellow-950/60' },
    { key: 'ae101:A1_J7', name: 'D7', activeBg: 'bg-orange-400 shadow-[0_0_8px_#fb923c]', idleBg: 'bg-orange-950/60' },
  ];

  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">AE-101 MODULE — DIODE &amp; APPLICATIONS</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      <div className="grid grid-cols-2 grid-rows-2 gap-1.5 flex-1 min-h-0">
        {/* A1-1: DIODE CHARACTERISTICS */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>DIODE CHARACTERISTICS</span>
            <span>A1-1</span>
          </div>

          <div className="flex items-center justify-between flex-1 px-1 pt-1 gap-1">
            <div className="flex flex-col items-center justify-between h-full py-0.5">
              <TerminalJack id="ae101:A1_A" label="A (IN)" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A1_A')} />
              <RotaryKnob
                size="sm"
                label="P1 100K"
                value={p['ae101:A1_P1'] ?? 0.65}
                min={0}
                max={1}
                step={0.01}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae101:A1_P1', v)}
              />
              <TerminalJack id="ae101:A1_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A1_GND')} />
            </div>

            <div className="flex flex-col gap-1 items-center">
              <div className="flex gap-1">
                <JumperBtn label="J1 Si" closed={!!j['ae101:A1_J1']} onToggle={() => onToggleJumper('ae101:A1_J1')} />
                <JumperBtn label="J2 Ge" closed={!!j['ae101:A1_J2']} onToggle={() => onToggleJumper('ae101:A1_J2')} />
                <JumperBtn label="J3 Z8V2" closed={!!j['ae101:A1_J3']} onToggle={() => onToggleJumper('ae101:A1_J3')} />
              </div>
              <div className="grid grid-cols-2 gap-1">
                {leds.map((led, i) => {
                  const isOn = !!j[led.key] && ledGlowing;
                  return (
                    <div key={led.key} className="flex items-center gap-1">
                      <span className={`w-2.5 h-2.5 rounded-full border border-slate-700 ${isOn ? led.activeBg : led.idleBg}`} />
                      <JumperBtn label={`J${i + 4} ${led.name}`} closed={!!j[led.key]} onToggle={() => onToggleJumper(led.key)} />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col items-end justify-around h-full py-1">
              <TerminalJack id="ae101:A1_MA" label="mA" color="yellow" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A1_MA')} />
              <TerminalJack id="ae101:A1_V" label="V" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A1_V')} />
            </div>
          </div>
        </div>

        {/* A1-2: RECTIFIERS & FILTERS */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>RECTIFIERS &amp; FILTERS</span>
            <span>A1-2</span>
          </div>

          {/* Top: Half/Full Center-tap */}
          <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-1 pt-1 px-0.5 gap-1">
            <div className="flex flex-col gap-1">
              <TerminalJack id="ae101:A2_A" label="A 9V" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_A')} />
              <TerminalJack id="ae101:A2_C" label="C 0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_C')} />
              <TerminalJack id="ae101:A2_B" label="B 9V" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_B')} />
            </div>
            <div className="grid grid-cols-2 gap-1">
              <JumperBtn label="J1 3K3" closed={!!j['ae101:A2_J1']} onToggle={() => onToggleJumper('ae101:A2_J1')} />
              <JumperBtn label="J2 100Ω" closed={!!j['ae101:A2_J2']} onToggle={() => onToggleJumper('ae101:A2_J2')} />
              <JumperBtn label="J3 22µ" closed={!!j['ae101:A2_J3']} onToggle={() => onToggleJumper('ae101:A2_J3')} />
              <JumperBtn label="J4 100µ" closed={!!j['ae101:A2_J4']} onToggle={() => onToggleJumper('ae101:A2_J4')} />
            </div>
            <div className="flex flex-col items-end gap-2">
              <TerminalJack id="ae101:A2_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_OUT')} />
              <TerminalJack id="ae101:A2_GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_GND')} />
            </div>
          </div>

          {/* Bottom: Bridge */}
          <div className="flex items-center justify-between pt-1 px-0.5 gap-1">
            <div className="flex gap-2">
              <TerminalJack id="ae101:A2_D" label="D" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_D')} />
              <TerminalJack id="ae101:A2_E" label="E" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A2_E')} />
            </div>
            <div className="flex gap-1">
              <JumperBtn label="K1 3K3" closed={!!j['ae101:A2_K1']} onToggle={() => onToggleJumper('ae101:A2_K1')} />
              <JumperBtn label="K2 22µ" closed={!!j['ae101:A2_K2']} onToggle={() => onToggleJumper('ae101:A2_K2')} />
            </div>
            <div className="flex gap-2 items-center">
              <TerminalJack id="ae101:A2_OUT2" label="OUT2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_OUT2')} />
              <TerminalJack id="ae101:A2_GND2" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A2_GND2')} />
            </div>
          </div>
        </div>

        {/* A1-3: TRANSIENT PROCESS */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>TRANSIENT PROCESS</span>
            <span>A1-3</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-2 py-1">
            <div className="flex flex-col gap-3">
              <TerminalJack id="ae101:A3_A1" label="A1 (1N4001)" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A3_A1')} />
              <TerminalJack id="ae101:A3_A2" label="A2 (1N4148)" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A3_A2')} />
            </div>
            <div className="px-2 py-1.5 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
              D1: 1N4001 (Chậm)
              <br />
              D2: 1N4148 (Nhanh)
              <br />
              R1 = 1KΩ
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae101:A3_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A3_OUT')} />
              <TerminalJack id="ae101:A3_GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A3_GND')} />
            </div>
          </div>
        </div>

        {/* A1-4: BIASED CLIPPER & CLAMPER */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>BIASED CLIPPER &amp; CLAMPER</span>
            <span>A1-4</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 py-1">
            <div className="flex flex-col gap-2">
              <TerminalJack id="ae101:A4_A" label="A (Clip)" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A4_A')} />
              <TerminalJack id="ae101:A4_B" label="B (Clamp)" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A4_B')} />
              <TerminalJack id="ae101:A4_VC" label="Vc (Bias)" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('ae101:A4_VC')} />
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <JumperBtn label="J1 (D1 → Vc)" closed={!!j['ae101:A4_J1']} onToggle={() => onToggleJumper('ae101:A4_J1')} />
              <JumperBtn label="J2 (D2 ← Vc)" closed={!!j['ae101:A4_J2']} onToggle={() => onToggleJumper('ae101:A4_J2')} />
              <span className="text-[7.5px] font-mono-tech text-slate-600">R1=1K | C1=1µF | 1N4007</span>
            </div>
            <div className="flex flex-col items-end gap-3">
              <TerminalJack id="ae101:A4_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A4_OUT')} />
              <TerminalJack id="ae101:A4_GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae101:A4_GND')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
