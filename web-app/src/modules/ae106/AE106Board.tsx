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
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[8.5px] font-mono-tech font-bold cursor-pointer ${
      closed
        ? 'bg-emerald-600 text-white border-emerald-800 shadow-xs'
        : 'bg-slate-200 text-slate-600 border-slate-400 hover:bg-slate-100'
    }`}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${closed ? 'bg-lime-300' : 'bg-slate-400'}`} />
    <span>{label}</span>
  </button>
);

export const AE106Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  nodeSignals,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;
  const vE3 = nodeSignals['a6_3:E']?.dc ?? 0;
  const vU4 = nodeSignals['a6_4:U']?.dc ?? 0;

  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide">AE-106 MODULE</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      <div className="grid grid-cols-2 grid-rows-2 gap-1.5 flex-1 min-h-0">
        {/* A6-1 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>INTEGRATION &amp; DIFFERENTIAL AMP</span>
            <span>A6-1</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1.5 gap-1">
            <div className="flex flex-col justify-between h-full py-0.5 gap-1">
              <div className="flex flex-col gap-0.5">
                <JumperBtn label="D1 100p" closed={!!j['a6_1:D1']} onToggle={() => onToggleJumper('a6_1:D1')} />
                <JumperBtn label="D2 1nF" closed={!!j['a6_1:D2']} onToggle={() => onToggleJumper('a6_1:D2')} />
                <JumperBtn label="D3 10nF" closed={!!j['a6_1:D3']} onToggle={() => onToggleJumper('a6_1:D3')} />
              </div>
              <TerminalJack id="a6_1:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_1:IN_A')} />
              <div className="flex flex-col gap-0.5">
                <JumperBtn label="I1 1K" closed={!!j['a6_1:I1']} onToggle={() => onToggleJumper('a6_1:I1')} />
                <JumperBtn label="I2 5K1" closed={!!j['a6_1:I2']} onToggle={() => onToggleJumper('a6_1:I2')} />
                <JumperBtn label="I3 10K" closed={!!j['a6_1:I3']} onToggle={() => onToggleJumper('a6_1:I3')} />
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <JumperBtn label="J7 (Vi phân)" closed={!!j['a6_1:J7']} onToggle={() => onToggleJumper('a6_1:J7')} />
              <JumperBtn label="J8 (Tích phân)" closed={!!j['a6_1:J8']} onToggle={() => onToggleJumper('a6_1:J8')} />
              <div className="px-1.5 py-1 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold">
                LM741
              </div>
              <JumperBtn label="J9 (C5 10nF)" closed={!!j['a6_1:J9']} onToggle={() => onToggleJumper('a6_1:J9')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_1:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:+12V')} />
              <TerminalJack id="a6_1:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:OUT_C')} />
              <TerminalJack id="a6_1:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:-12V')} />
              <TerminalJack id="a6_1:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:GND')} />
            </div>
          </div>
        </div>

        {/* A6-2 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>LOGARITHM &amp; EXPONENTIAL AMP</span>
            <span>A6-2</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1 pt-1.5 gap-1">
            <div className="flex flex-col justify-between h-full py-0.5 gap-1">
              <JumperBtn label="E (1N4148)" closed={!!j['a6_2:J1']} onToggle={() => onToggleJumper('a6_2:J1')} />
              <TerminalJack id="a6_2:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_2:IN_A')} />
              <div className="flex flex-col gap-0.5">
                <JumperBtn label="L1 1K" closed={!!j['a6_2:L1']} onToggle={() => onToggleJumper('a6_2:L1')} />
                <JumperBtn label="L2 5K1" closed={!!j['a6_2:L2']} onToggle={() => onToggleJumper('a6_2:L2')} />
                <JumperBtn label="L3 10K" closed={!!j['a6_2:L3']} onToggle={() => onToggleJumper('a6_2:L3')} />
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <JumperBtn label="J1 (Exp)" closed={!!j['a6_2:J1']} onToggle={() => onToggleJumper('a6_2:J1')} />
              <JumperBtn label="J2 (Log)" closed={!!j['a6_2:J2']} onToggle={() => onToggleJumper('a6_2:J2')} />
              <div className="px-1.5 py-1 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
                LM741
                <br />
                R2=2K2
              </div>
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_2:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:+12V')} />
              <TerminalJack id="a6_2:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:OUT_C')} />
              <TerminalJack id="a6_2:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:-12V')} />
              <TerminalJack id="a6_2:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:GND')} />
            </div>
          </div>
        </div>

        {/* A6-3 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>COMPARATOR (LM741 &amp; LM311)</span>
            <span>A6-3</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-2">
            <div className="flex flex-col items-center justify-between h-full py-1">
              <RotaryKnob
                size="sm"
                label="P1 (10K)"
                value={p['a6_3:P1'] ?? 0.5}
                min={0}
                max={1}
                step={0.01}
                formatValue={() => `${vE3.toFixed(2)} V`}
                onChange={(v) => onSetPot('a6_3:P1', v)}
              />
              <TerminalJack id="a6_3:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_3:IN_A')} />
              <TerminalJack id="a6_3:GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_3:GND')} />
            </div>

            <div className="flex flex-col items-center gap-2">
              <TerminalJack id="a6_3:E" label="E (Ngưỡng)" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a6_3:E')} />
              <div className="px-2 py-1 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
                IC2 LM311N
                <br />
                IC1 LM741
              </div>
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_3:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:+12V')} />
              <TerminalJack id="a6_3:OUT_C1" label="OUT C1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:OUT_C1')} />
              <TerminalJack id="a6_3:OUT_C2" label="OUT C2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:OUT_C2')} />
              <TerminalJack id="a6_3:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:-12V')} />
            </div>
          </div>
        </div>

        {/* A6-4 */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[8.5px] font-bold">
            <span>SCHMITT TRIGGER</span>
            <span>A6-4</span>
          </div>
          <div className="flex items-center justify-between flex-1 px-1.5 pt-2">
            <div className="flex flex-col items-center justify-between h-full py-1">
              <RotaryKnob
                size="sm"
                label="P1 (10K)"
                value={p['a6_4:P1'] ?? 0.5}
                min={0}
                max={1}
                step={0.01}
                formatValue={() => `+${vU4.toFixed(2)} V`}
                onChange={(v) => onSetPot('a6_4:P1', v)}
              />
              <TerminalJack id="a6_4:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_4:IN_A')} />
              <TerminalJack id="a6_4:GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_4:GND')} />
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-4">
                <TerminalJack id="a6_4:U" label="U" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a6_4:U')} />
                <TerminalJack id="a6_4:E" label="E" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a6_4:E')} />
              </div>
              <div className="px-2 py-1 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
                LM741 | D1 1N4148
                <br />
                R4=1K | R5=4K7
              </div>
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_4:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_4:+12V')} />
              <TerminalJack id="a6_4:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_4:OUT_C')} />
              <TerminalJack id="a6_4:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_4:-12V')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
