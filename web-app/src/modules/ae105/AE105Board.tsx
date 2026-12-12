import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { RotaryKnob } from '../../core/components/RotaryKnob';
import { TerminalJack } from '../../core/components/TerminalJack';

const JumperSwitch: React.FC<{
  label: string;
  closed: boolean;
  onToggle: () => void;
}> = ({ label, closed, onToggle }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onToggle();
    }}
    title={`Jumper ${label}: ${closed ? 'ĐANG ĐÓNG (Click để mở)' : 'ĐANG MỞ (Click để đóng)'}`}
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono-tech font-bold cursor-pointer transition-all ${
      closed
        ? 'bg-emerald-600 text-white border-emerald-800 shadow-xs'
        : 'bg-slate-200 text-slate-600 border-slate-400 hover:bg-slate-100'
    }`}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${closed ? 'bg-lime-300' : 'bg-slate-400'}`} />
    <span>{label}</span>
  </button>
);

export const AE105Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  nodeSignals,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;

  const vA51E = nodeSignals['a5_1:E']?.dc ?? 0;
  const vA51H = nodeSignals['a5_1:H']?.dc ?? 0;
  const vA53P1 = nodeSignals['a5_3:U1']?.dc ?? 0;
  const vA53P2 = nodeSignals['a5_3:U2']?.dc ?? 0;
  const vA53P3 = nodeSignals['a5_3:U3']?.dc ?? 0;

  return (
    <div className="w-full h-full rounded bg-[#F8FAFC] border-2 border-slate-700 p-2 flex flex-col gap-1.5 text-slate-900 shadow-sm">
      {/* PCB Header */}
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-0.5 px-1">
        <span className="text-[11px] font-black tracking-wide text-slate-900">AE-105 MODULE</span>
        <span className="text-[10px] font-bold italic text-slate-600">Designed by UET-FET</span>
      </div>

      {/* Top Half: A5-1 (Left) & A5-2 (Right) */}
      <div className="grid grid-cols-[1.22fr_1fr] gap-1.5 flex-1 min-h-0">
        {/* A5-1: OPAMP CHARACTERISTICS */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between relative">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[9px] font-bold">
            <span>OPAMP CHARACTERISTICS</span>
            <span>A5-1</span>
          </div>

          <div className="flex items-center justify-between gap-1 flex-1 pt-2 px-1">
            {/* Left Pots: P2 & P1 */}
            <div className="flex flex-col items-center justify-around h-full border-r border-dashed border-slate-300 pr-2">
              <RotaryKnob
                size="sm"
                label="P2 (10k)"
                value={p['a5_1:P2'] ?? 0.25}
                min={0}
                max={1}
                step={0.01}
                formatValue={() => `${vA51E.toFixed(2)} V`}
                onChange={(v) => onSetPot('a5_1:P2', v)}
              />
              <div className="my-1">
                <TerminalJack id="a5_1:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:IN_A')} />
              </div>
              <RotaryKnob
                size="sm"
                label="P1 (500)"
                value={p['a5_1:P1'] ?? 0.5}
                min={0}
                max={1}
                step={0.005}
                formatValue={() => `${(vA51H * 1000).toFixed(1)} mV`}
                onChange={(v) => onSetPot('a5_1:P1', v)}
              />
            </div>

            {/* Middle Test Points E, F, G, H & O, I-, I+, K, L */}
            <div className="flex flex-col justify-between h-full py-1 px-1 gap-1.5">
              <div className="grid grid-cols-2 gap-x-5 gap-y-3 items-center">
                <TerminalJack id="a5_1:E" label="E" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:E')} />
                <TerminalJack id="a5_1:O" label="O" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:O')} />
                <TerminalJack id="a5_1:F" label="F" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:F')} />
                <TerminalJack id="a5_1:I-" label="I-" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:I-')} />
                <TerminalJack id="a5_1:G" label="G" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:G')} />
                <TerminalJack id="a5_1:I+" label="I+" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:I+')} />
                <TerminalJack id="a5_1:H" label="H" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:H')} />
                <div className="flex items-center gap-2">
                  <TerminalJack id="a5_1:K" label="K" color="black" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_1:K')} />
                  <TerminalJack id="a5_1:L" label="L" color="black" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_1:L')} />
                </div>
              </div>
              <div className="text-[8px] font-mono-tech text-slate-500 text-center">R3=100K | GND(K,L)</div>
            </div>

            {/* IC1 LM741 + J1 + Power/Out */}
            <div className="flex flex-col items-end justify-between h-full pl-1">
              <TerminalJack id="a5_1:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:+12V')} />
              <div className="flex items-center gap-1.5">
                <div className="px-1.5 py-1 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
                  IC1
                  <br />
                  LM741
                </div>
                <TerminalJack id="a5_1:OUT_C" label="OUT C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('a5_1:OUT_C')} />
              </div>
              <div className="flex items-center gap-1">
                <JumperSwitch label="J1 (560Ω)" closed={!!j['a5_1:J1']} onToggle={() => onToggleJumper('a5_1:J1')} />
              </div>
              <TerminalJack id="a5_1:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:-12V')} />
            </div>
          </div>
        </div>

        {/* A5-2: NON-INVERT & INVERT AMP */}
        <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[9px] font-bold">
            <span>NON-INVERT & INVERT AMP</span>
            <span>A5-2</span>
          </div>

          <div className="flex items-center justify-between flex-1 pt-2 px-1 gap-1">
            {/* Left Inputs */}
            <div className="flex flex-col justify-between h-full py-1">
              <div className="flex flex-col gap-1">
                <JumperSwitch label="J3" closed={!!j['a5_2:J3']} onToggle={() => onToggleJumper('a5_2:J3')} />
                <JumperSwitch label="J2" closed={!!j['a5_2:J2']} onToggle={() => onToggleJumper('a5_2:J2')} />
              </div>
              <TerminalJack id="a5_2:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_2:IN_A')} />
              <div className="flex items-center gap-2">
                <TerminalJack id="a5_2:GND1" label="GND" color="black" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_2:GND1')} />
                <JumperSwitch label="J1" closed={!!j['a5_2:J1']} onToggle={() => onToggleJumper('a5_2:J1')} />
              </div>
            </div>

            {/* Center IC + Feedback Resistors K1..K4 */}
            <div className="flex flex-col items-center justify-center gap-1.5">
              <div className="grid grid-cols-2 gap-1">
                <JumperSwitch label="K1 1K" closed={!!j['a5_2:K1']} onToggle={() => onToggleJumper('a5_2:K1')} />
                <JumperSwitch label="K2 2K" closed={!!j['a5_2:K2']} onToggle={() => onToggleJumper('a5_2:K2')} />
                <JumperSwitch label="K3 5K1" closed={!!j['a5_2:K3']} onToggle={() => onToggleJumper('a5_2:K3')} />
                <JumperSwitch label="K4 10K" closed={!!j['a5_2:K4']} onToggle={() => onToggleJumper('a5_2:K4')} />
              </div>
              <div className="px-2 py-1 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold">
                IC1 LM741 (R1=1K)
              </div>
            </div>

            {/* Right Power & Output */}
            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a5_2:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_2:+12V')} />
              <TerminalJack id="a5_2:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_2:OUT_C')} />
              <TerminalJack id="a5_2:GND2" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_2:GND2')} />
              <TerminalJack id="a5_2:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_2:-12V')} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Half: A5-3 SUMMING & DIFFERENCE AMP */}
      <div className="rounded border-2 border-slate-800 bg-white p-1.5 flex flex-col justify-between flex-1 min-h-0">
        <div className="flex items-center justify-between bg-slate-900 text-white px-1.5 py-0.5 rounded-xs text-[9px] font-bold">
          <span>SUMMING & DIFFERENCE AMP</span>
          <span>A5-3</span>
        </div>

        <div className="flex items-center justify-between flex-1 pt-2 px-1.5 gap-2">
          {/* Pots P1, P2, P3 */}
          <div className="flex items-center gap-3 border-r border-dashed border-slate-300 pr-2.5">
            <div className="flex flex-col items-center gap-2">
              <RotaryKnob
                size="sm"
                label="P1 (5K)"
                value={p['a5_3:P1'] ?? 0.24}
                min={0}
                max={1}
                step={0.01}
                formatValue={() => `+${vA53P1.toFixed(2)} V`}
                onChange={(v) => onSetPot('a5_3:P1', v)}
              />
              <RotaryKnob
                size="sm"
                label="P3 (5K)"
                value={p['a5_3:P3'] ?? 0.08}
                min={0}
                max={1}
                step={0.01}
                formatValue={() => `${vA53P3.toFixed(2)} V`}
                onChange={(v) => onSetPot('a5_3:P3', v)}
              />
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <TerminalJack id="a5_3:U1" label="U1" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a5_3:U1')} />
                <RotaryKnob
                  size="sm"
                  label="P2 (5K)"
                  value={p['a5_3:P2'] ?? 0.16}
                  min={0}
                  max={1}
                  step={0.01}
                  formatValue={() => `${vA53P2.toFixed(2)} V`}
                  onChange={(v) => onSetPot('a5_3:P2', v)}
                />
                <TerminalJack id="a5_3:U2" label="U2" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a5_3:U2')} />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <TerminalJack id="a5_3:U3" label="U3" color="neutral" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_3:U3')} />
                <TerminalJack id="a5_3:IN_A" label="IN A" color="yellow" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_3:IN_A')} />
                <TerminalJack id="a5_3:G" label="G" color="neutral" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_3:G')} />
              </div>
            </div>
          </div>

          {/* Center Matrix E, F & H, I, K + J1 + IC1 */}
          <div className="flex items-center gap-4 flex-1 justify-center">
            <div className="flex flex-col gap-3">
              <TerminalJack id="a5_3:E" label="E" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:E')} />
              <TerminalJack id="a5_3:F" label="F" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:F')} />
            </div>

            <div className="flex flex-col gap-2">
              <TerminalJack id="a5_3:H" label="H (1K)" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_3:H')} />
              <TerminalJack id="a5_3:I" label="I (2K)" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_3:I')} />
              <TerminalJack id="a5_3:K" label="K (5K)" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_3:K')} />
            </div>

            <div className="flex flex-col items-center gap-2 pl-2">
              <div className="px-2 py-1.5 rounded border border-slate-700 bg-slate-100 text-[8px] font-mono-tech font-bold text-center">
                IC1 LM741
                <br />
                R4=1K | R9=5K1
              </div>
              <JumperSwitch label="J1 (P3→+)" closed={!!j['a5_3:J1']} onToggle={() => onToggleJumper('a5_3:J1')} />
            </div>
          </div>

          {/* Right Power & Output */}
          <div className="flex flex-col items-end justify-between h-full py-0.5">
            <div className="flex items-center gap-2">
              <TerminalJack id="a5_3:GND1" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:GND1')} />
              <TerminalJack id="a5_3:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:+12V')} />
            </div>
            <TerminalJack id="a5_3:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:OUT_C')} />
            <div className="flex items-center gap-2">
              <TerminalJack id="a5_3:GND2" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:GND2')} />
              <TerminalJack id="a5_3:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:-12V')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
