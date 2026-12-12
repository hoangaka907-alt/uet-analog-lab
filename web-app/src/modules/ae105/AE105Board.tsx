import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  PcbJumper,
  PcbPot,
  SvgCapH,
  SvgGnd,
  SvgOpAmp,
  SvgResH,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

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
    <UetPcbFrame title="AE-105 MODULE">
      {/* Top Half: A5-1 (54%) & A5-2 (46%) */}
      <div className="grid grid-cols-[1.18fr_1fr] gap-1 flex-[1.06] min-h-0">
        {/* A5-1: OPAMP CHARACTERISTICS */}
        <UetSubBlock title="OPAMP CHARACTERISTICS" code="A5-1">
          <svg
            viewBox="0 0 430 165"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Left Pots bus to E, F, G, H */}
            <line x1="72" y1="32" x2="122" y2="32" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="72" y1="132" x2="122" y2="132" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="122" y1="54" x2="215" y2="54" stroke="#0F172A" strokeWidth="1.1" />
            <line x1="122" y1="86" x2="255" y2="86" stroke="#0F172A" strokeWidth="1.1" />
            <line x1="122" y1="114" x2="255" y2="114" stroke="#0F172A" strokeWidth="1.1" />
            <SvgResH x={158} y={54} w={18} h={5} label="R3 100K" />

            {/* Op-Amp LM741 with DIP-8 inside */}
            <SvgOpAmp x={255} y={66} w={58} h={56} name="IC1 LM741" dipInside />
            {/* Power rails pin 7 (+12V) and pin 4 (-12V) */}
            <line x1="285" y1="22" x2="285" y2="80" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="285" y1="22" x2="395" y2="22" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="285" y1="108" x2="285" y2="148" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="285" y1="148" x2="395" y2="148" stroke="#0F172A" strokeWidth="1.15" />

            {/* Output pin 6 + J1 R4 560 */}
            <line x1="313" y1="94" x2="395" y2="94" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="335" y1="94" x2="335" y2="126" stroke="#0F172A" strokeWidth="1.1" />
            <SvgResH x={342} y={126} w={18} h={5} label="R4 560" />
            <SvgGnd x={208} y={142} />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            {/* Left stacked pots P2 & P1 + IN_A */}
            <div className="flex flex-col items-center justify-between h-full pr-1">
              <PcbPot
                label="P2 10K"
                value={p['a5_1:P2'] ?? 0.25}
                formatValue={() => `${vA51E.toFixed(2)} V`}
                onChange={(v) => onSetPot('a5_1:P2', v)}
              />
              <TerminalJack id="a5_1:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:IN_A')} />
              <PcbPot
                label="P1 500"
                value={p['a5_1:P1'] ?? 0.5}
                step={0.005}
                formatValue={() => `${(vA51H * 1000).toFixed(1)} mV`}
                onChange={(v) => onSetPot('a5_1:P1', v)}
              />
            </div>

            {/* Vertical Test Points E, F, G, H & O, I-, I+, K, L */}
            <div className="flex items-center gap-4 h-full py-1">
              <div className="flex flex-col justify-between h-full">
                <TerminalJack id="a5_1:E" label="E" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:E')} />
                <TerminalJack id="a5_1:F" label="F" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:F')} />
                <TerminalJack id="a5_1:G" label="G" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:G')} />
                <TerminalJack id="a5_1:H" label="H" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:H')} />
              </div>
              <div className="flex flex-col justify-between h-full">
                <TerminalJack id="a5_1:O" label="O" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:O')} />
                <TerminalJack id="a5_1:I-" label="I-" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:I-')} />
                <TerminalJack id="a5_1:I+" label="I+" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_1:I+')} />
                <div className="flex items-center gap-2">
                  <TerminalJack id="a5_1:K" label="K" color="black" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_1:K')} />
                  <TerminalJack id="a5_1:L" label="L" color="black" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_1:L')} />
                </div>
              </div>
            </div>

            {/* Right: J1 + Power + OUT C */}
            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a5_1:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:+12V')} />
              <TerminalJack id="a5_1:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:OUT_C')} />
              <PcbJumper compact label="J1 560" closed={!!j['a5_1:J1']} onToggle={() => onToggleJumper('a5_1:J1')} />
              <TerminalJack id="a5_1:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_1:-12V')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A5-2: NON-INVERT & INVERT AMP */}
        <UetSubBlock title="NON-INVERT & INVERT AMP" code="A5-2">
          <svg
            viewBox="0 0 365 165"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* 4 feedback parallel lines above Op-Amp */}
            <line x1="125" y1="22" x2="285" y2="22" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="125" y1="38" x2="285" y2="38" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="125" y1="54" x2="285" y2="54" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="125" y1="70" x2="285" y2="70" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="125" y1="22" x2="125" y2="96" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="285" y1="22" x2="285" y2="112" stroke="#0F172A" strokeWidth="1.15" />

            <SvgResH x={210} y={22} w={16} h={4.5} label="R3 1K" labelDy={-2} />
            <SvgResH x={210} y={38} w={16} h={4.5} label="R4 2K" labelDy={-2} />
            <SvgResH x={210} y={54} w={16} h={4.5} label="R5 5K1" labelDy={-2} />
            <SvgResH x={210} y={70} w={16} h={4.5} label="R6 10K" labelDy={-2} />
            <SvgCapH x={246} y={70} label="C1 4p7" />

            {/* Op-Amp */}
            <SvgOpAmp x={176} y={84} w={54} h={52} name="IC1 LM741" dipInside />
            <line x1="35" y1="98" x2="176" y2="98" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResH x={82} y={98} w={16} h={5} label="R1 1K" />
            <line x1="35" y1="122" x2="176" y2="122" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="230" y1="110" x2="335" y2="110" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="203" y1="84" x2="335" y2="84" stroke="#0F172A" strokeWidth="1.05" opacity={0.4} />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            {/* Left jumpers J3, J2, IN_A, GND1, J1 */}
            <div className="flex flex-col justify-between h-full py-0.5">
              <div className="flex flex-col gap-1">
                <PcbJumper compact label="J3" closed={!!j['a5_2:J3']} onToggle={() => onToggleJumper('a5_2:J3')} />
                <PcbJumper compact label="J2" closed={!!j['a5_2:J2']} onToggle={() => onToggleJumper('a5_2:J2')} />
              </div>
              <TerminalJack id="a5_2:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_2:IN_A')} />
              <div className="flex items-center gap-1.5">
                <TerminalJack id="a5_2:GND1" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_2:GND1')} />
                <PcbJumper compact label="J1" closed={!!j['a5_2:J1']} onToggle={() => onToggleJumper('a5_2:J1')} />
              </div>
            </div>

            {/* Center top feedback jumpers K1..K4 */}
            <div className="flex flex-col items-center justify-start h-full pt-0.5">
              <div className="flex flex-col gap-1 items-start">
                <PcbJumper compact label="K1 1K" closed={!!j['a5_2:K1']} onToggle={() => onToggleJumper('a5_2:K1')} />
                <PcbJumper compact label="K2 2K" closed={!!j['a5_2:K2']} onToggle={() => onToggleJumper('a5_2:K2')} />
                <PcbJumper compact label="K3 5K1" closed={!!j['a5_2:K3']} onToggle={() => onToggleJumper('a5_2:K3')} />
                <PcbJumper compact label="K4 10K" closed={!!j['a5_2:K4']} onToggle={() => onToggleJumper('a5_2:K4')} />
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
        </UetSubBlock>
      </div>

      {/* Bottom Half: A5-3 SUMMING & DIFFERENCE AMP + GND Bus */}
      <div className="grid grid-cols-[1fr_auto] gap-1 flex-1 min-h-0">
        <UetSubBlock title="SUMMING & DIFFERENCE AMP" code="A5-3">
          <svg
            viewBox="0 0 820 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Pots -> U1, U2, U3 bus */}
            <line x1="65" y1="34" x2="180" y2="34" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="65" y1="118" x2="290" y2="118" stroke="#0F172A" strokeWidth="1.15" />
            {/* Summing resistor network into Op-Amp */}
            <line x1="340" y1="42" x2="540" y2="42" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="340" y1="74" x2="540" y2="74" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="340" y1="106" x2="540" y2="106" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResH x={435} y={42} w={22} h={5} label="R6 1K" />
            <SvgResH x={435} y={74} w={22} h={5} label="R7 2K" />
            <SvgResH x={435} y={106} w={22} h={5} label="R8 5K" />
            <line x1="540" y1="42" x2="540" y2="106" stroke="#0F172A" strokeWidth="1.2" />

            {/* Feedback R9 5K1 */}
            <polyline points="540,74 540,22 695,22 695,78" fill="none" stroke="#0F172A" strokeWidth="1.2" />
            <SvgResH x={605} y={22} w={24} h={5} label="R9 5K1" />

            {/* Op-Amp */}
            <line x1="540" y1="68" x2="585" y2="68" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="490" y1="98" x2="585" y2="98" stroke="#0F172A" strokeWidth="1.2" />
            <SvgOpAmp x={585} y={52} w={58} h={56} name="IC1 LM741" dipInside />
            <line x1="643" y1="80" x2="775" y2="80" stroke="#0F172A" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-2 py-1 gap-2">
            {/* Left Stacked Pots P1 & P3 + Middle P2 + U1/U2/U3/IN_A/G */}
            <div className="flex items-center gap-3 h-full">
              <div className="flex flex-col items-center justify-between h-full">
                <PcbPot
                  label="P1 5K"
                  value={p['a5_3:P1'] ?? 0.24}
                  formatValue={() => `+${vA53P1.toFixed(2)} V`}
                  onChange={(v) => onSetPot('a5_3:P1', v)}
                />
                <PcbPot
                  label="P3 5K"
                  value={p['a5_3:P3'] ?? 0.08}
                  formatValue={() => `${vA53P3.toFixed(2)} V`}
                  onChange={(v) => onSetPot('a5_3:P3', v)}
                />
              </div>

              <div className="flex flex-col items-center justify-between h-full py-0.5">
                <div className="flex items-center gap-2">
                  <TerminalJack id="a5_3:U1" label="U1" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a5_3:U1')} />
                  <PcbPot
                    label="P2 5K"
                    value={p['a5_3:P2'] ?? 0.16}
                    formatValue={() => `${vA53P2.toFixed(2)} V`}
                    onChange={(v) => onSetPot('a5_3:P2', v)}
                  />
                  <TerminalJack id="a5_3:U2" label="U2" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a5_3:U2')} />
                </div>
                <div className="flex items-center gap-4">
                  <TerminalJack id="a5_3:U3" label="U3" color="neutral" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_3:U3')} />
                  <TerminalJack id="a5_3:IN_A" label="IN A" color="yellow" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_3:IN_A')} />
                  <TerminalJack id="a5_3:G" label="G" color="neutral" size="sm" labelPos="bottom" shorted={shortedTerminals.has('a5_3:G')} />
                </div>
              </div>
            </div>

            {/* Middle Matrix E, F & H, I, K + J1 */}
            <div className="flex items-center gap-5 h-full py-1">
              <div className="flex flex-col justify-around h-full">
                <TerminalJack id="a5_3:E" label="E" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:E')} />
                <TerminalJack id="a5_3:F" label="F" color="neutral" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:F')} />
              </div>

              <div className="flex flex-col justify-between h-full">
                <TerminalJack id="a5_3:H" label="H (1K)" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_3:H')} />
                <TerminalJack id="a5_3:I" label="I (2K)" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_3:I')} />
                <TerminalJack id="a5_3:K" label="K (5K)" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('a5_3:K')} />
              </div>

              <div className="flex flex-col justify-end h-full pb-1 pl-6">
                <PcbJumper compact label="J1 P3→+" closed={!!j['a5_3:J1']} onToggle={() => onToggleJumper('a5_3:J1')} />
              </div>
            </div>

            {/* Right Power & Output */}
            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <div className="flex items-center gap-3">
                <TerminalJack id="a5_3:GND1" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:GND1')} />
                <TerminalJack id="a5_3:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:+12V')} />
              </div>
              <TerminalJack id="a5_3:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:OUT_C')} />
              <div className="flex items-center gap-3">
                <TerminalJack id="a5_3:GND2" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:GND2')} />
                <TerminalJack id="a5_3:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a5_3:-12V')} />
              </div>
            </div>
          </div>
        </UetSubBlock>

        <UetGndBus pads={3} />
      </div>
    </UetPcbFrame>
  );
};
