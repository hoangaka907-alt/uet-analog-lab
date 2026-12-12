import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  PcbJumper,
  PcbPot,
  SvgCapH,
  SvgDiode,
  SvgGnd,
  SvgOpAmp,
  SvgResH,
  SvgResV,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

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
    <UetPcbFrame title="AE-106 MODULE">
      {/* Top Row: A6-1 | A6-2 */}
      <div className="grid grid-cols-2 gap-1 flex-1 min-h-0">
        {/* A6-1: INTEGRATION & DIFFERENTIAL AMP */}
        <UetSubBlock title="INTERGRATION & DIFFERENTIAL AMP" code="A6-1">
          <svg
            viewBox="0 0 410 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Top Diff branches D1..D3 + R4 10K */}
            <line x1="35" y1="20" x2="185" y2="20" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="35" y1="38" x2="185" y2="38" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="35" y1="56" x2="185" y2="56" stroke="#0F172A" strokeWidth="1.05" />
            <SvgCapH x={120} y={20} label="C1 100p" />
            <SvgCapH x={120} y={38} label="C2 1nF" />
            <SvgCapH x={120} y={56} label="C3 10nF" />

            {/* Bottom Int branches I1..I3 */}
            <line x1="35" y1="100" x2="185" y2="100" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="35" y1="118" x2="185" y2="118" stroke="#0F172A" strokeWidth="1.05" />
            <line x1="35" y1="136" x2="185" y2="136" stroke="#0F172A" strokeWidth="1.05" />
            <SvgResH x={112} y={100} w={18} h={4.5} label="R1 1K" />
            <SvgResH x={112} y={118} w={18} h={4.5} label="R2 5K1" />
            <SvgResH x={112} y={136} w={18} h={4.5} label="R3 10K" />

            {/* Center feedback loop & R5 1K, C4 1nF, C5 10nF */}
            <polyline points="185,20 335,20 335,84" fill="none" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResH x={245} y={20} w={18} h={5} label="R5 1K" />
            <line x1="210" y1="74" x2="265" y2="74" stroke="#0F172A" strokeWidth="1.15" />
            <SvgOpAmp x={265} y={56} w={50} h={48} name="LM741" dipInside />
            <line x1="315" y1="80" x2="375" y2="80" stroke="#0F172A" strokeWidth="1.2" />
            <polyline points="210,128 335,128 335,80" fill="none" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={275} y={128} label="C4 1n / C5 10n" />
            <SvgGnd x={248} y={100} />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            {/* Left input & bank jumpers */}
            <div className="flex flex-col justify-between h-full">
              <div className="flex flex-col gap-0.5">
                <PcbJumper compact label="D1 100p" closed={!!j['a6_1:D1']} onToggle={() => onToggleJumper('a6_1:D1')} />
                <PcbJumper compact label="D2 1nF" closed={!!j['a6_1:D2']} onToggle={() => onToggleJumper('a6_1:D2')} />
                <PcbJumper compact label="D3 10nF" closed={!!j['a6_1:D3']} onToggle={() => onToggleJumper('a6_1:D3')} />
              </div>
              <TerminalJack id="a6_1:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_1:IN_A')} />
              <div className="flex flex-col gap-0.5">
                <PcbJumper compact label="I1 1K" closed={!!j['a6_1:I1']} onToggle={() => onToggleJumper('a6_1:I1')} />
                <PcbJumper compact label="I2 5K1" closed={!!j['a6_1:I2']} onToggle={() => onToggleJumper('a6_1:I2')} />
                <PcbJumper compact label="I3 10K" closed={!!j['a6_1:I3']} onToggle={() => onToggleJumper('a6_1:I3')} />
              </div>
            </div>

            {/* Center Vertical Jumpers J7, J8, J9 */}
            <div className="flex flex-col items-center justify-between h-full py-2 pr-8">
              <PcbJumper orientation="v" compact label="J7 Diff" closed={!!j['a6_1:J7']} onToggle={() => onToggleJumper('a6_1:J7')} />
              <PcbJumper orientation="v" compact label="J8 Int" closed={!!j['a6_1:J8']} onToggle={() => onToggleJumper('a6_1:J8')} />
              <PcbJumper orientation="v" compact label="J9 C5" closed={!!j['a6_1:J9']} onToggle={() => onToggleJumper('a6_1:J9')} />
            </div>

            {/* Right Power & Out */}
            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_1:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:+12V')} />
              <TerminalJack id="a6_1:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:OUT_C')} />
              <TerminalJack id="a6_1:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:-12V')} />
              <TerminalJack id="a6_1:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_1:GND')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A6-2: LOGARITHM & EXPONENTIAL AMP */}
        <UetSubBlock title="LOGARITHM & EXPONENTIAL AMP" code="A6-2">
          <svg
            viewBox="0 0 410 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Top Exp diode D1 1N4148 + R1 1K */}
            <line x1="70" y1="22" x2="325" y2="22" stroke="#0F172A" strokeWidth="1.15" />
            <SvgDiode x={135} y={22} dir="right" label="D1 1N4148" />
            <SvgResH x={175} y={22} w={18} h={5} label="R1 1K" />
            <SvgResH x={285} y={22} w={18} h={5} label="R2 2K2" />
            {/* L1, L2, L3 + D2 1N4148 + R6 10K */}
            <line x1="35" y1="82" x2="215" y2="82" stroke="#0F172A" strokeWidth="1.1" />
            <SvgResH x={115} y={82} w={18} h={5} label="R3 1K" />
            <line x1="85" y1="104" x2="165" y2="104" stroke="#0F172A" strokeWidth="1.05" />
            <SvgResH x={115} y={104} w={18} h={4.5} label="R4 5K1" />
            <line x1="85" y1="136" x2="325" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResH x={115} y={136} w={18} h={4.5} label="R5 10K" />
            <SvgDiode x={205} y={136} dir="right" label="D2 1N4148" />
            <SvgResH x={265} y={136} w={18} h={4.5} label="R6 10K" />

            <SvgOpAmp x={260} y={56} w={50} h={48} name="LM741" dipInside />
            <line x1="310" y1="80" x2="375" y2="80" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="325" y1="22" x2="325" y2="136" stroke="#0F172A" strokeWidth="1.1" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-between h-full">
              <PcbJumper compact label="E (Exp)" closed={!!j['a6_2:J1']} onToggle={() => onToggleJumper('a6_2:J1')} />
              <TerminalJack id="a6_2:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_2:IN_A')} />
              <div className="flex flex-col gap-0.5">
                <PcbJumper compact label="L1 1K" closed={!!j['a6_2:L1']} onToggle={() => onToggleJumper('a6_2:L1')} />
                <PcbJumper compact label="L2 5K1" closed={!!j['a6_2:L2']} onToggle={() => onToggleJumper('a6_2:L2')} />
                <PcbJumper compact label="L3 10K" closed={!!j['a6_2:L3']} onToggle={() => onToggleJumper('a6_2:L3')} />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 pr-10 pb-3">
              <PcbJumper orientation="v" compact label="J1" closed={!!j['a6_2:J1']} onToggle={() => onToggleJumper('a6_2:J1')} />
              <PcbJumper compact label="J2 (Log)" closed={!!j['a6_2:J2']} onToggle={() => onToggleJumper('a6_2:J2')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_2:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:+12V')} />
              <TerminalJack id="a6_2:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:OUT_C')} />
              <TerminalJack id="a6_2:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:-12V')} />
              <TerminalJack id="a6_2:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_2:GND')} />
            </div>
          </div>
        </UetSubBlock>
      </div>

      {/* Bottom Row: A6-3 | A6-4 | GND Bus */}
      <div className="grid grid-cols-[1fr_1fr_auto] gap-1 flex-1 min-h-0">
        {/* A6-3: COMPARATOR (Dual stacked LM311N & LM741) */}
        <UetSubBlock title="COMPARATOR" code="A6-3">
          <svg
            viewBox="0 0 390 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Divider P1 + R1 1K + R2 1K -> E */}
            <line x1="125" y1="16" x2="355" y2="16" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResV x={125} y={24} h={16} label="R1 1K" labelDx={4} />
            <SvgResV x={125} y={108} h={16} label="R2 1K" labelDx={4} />
            <SvgResH x={265} y={16} w={18} h={5} label="R3 2K2" />

            {/* Top Op-Amp IC2 LM311N -> OUT C1 */}
            <SvgOpAmp x={210} y={26} w={42} h={38} name="IC2 LM311N" dipInside={false} />
            <line x1="252" y1="45" x2="355" y2="45" stroke="#0F172A" strokeWidth="1.15" />
            {/* Bottom Op-Amp IC1 LM741 -> OUT C2 */}
            <SvgOpAmp x={210} y={88} w={42} h={38} name="IC1 LM741" dipInside={false} />
            <line x1="252" y1="107" x2="355" y2="107" stroke="#0F172A" strokeWidth="1.15" />

            {/* IN_A & E input routing */}
            <line x1="35" y1="102" x2="210" y2="102" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="175" y1="40" x2="210" y2="40" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="175" y1="40" x2="175" y2="102" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="125" y1="142" x2="355" y2="142" stroke="#0F172A" strokeWidth="1.15" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-2 py-1">
            <div className="flex flex-col items-center justify-between h-full">
              <PcbPot
                label="P1 10K"
                value={p['a6_3:P1'] ?? 0.5}
                formatValue={() => `${vE3.toFixed(2)} V`}
                onChange={(v) => onSetPot('a6_3:P1', v)}
              />
              <TerminalJack id="a6_3:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_3:IN_A')} />
              <TerminalJack id="a6_3:GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_3:GND')} />
            </div>

            <div className="flex flex-col items-center justify-center h-full pr-14">
              <TerminalJack id="a6_3:E" label="E" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a6_3:E')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_3:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:+12V')} />
              <TerminalJack id="a6_3:OUT_C1" label="OUT C1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:OUT_C1')} />
              <TerminalJack id="a6_3:OUT_C2" label="OUT C2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:OUT_C2')} />
              <TerminalJack id="a6_3:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_3:-12V')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A6-4: SCHMITT TRIGGER */}
        <UetSubBlock title="SCHMITT TRIGGER" code="A6-4">
          <svg
            viewBox="0 0 390 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Divider R2 5K6 / P1 / R3 5K6 */}
            <line x1="125" y1="18" x2="355" y2="18" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResV x={125} y={24} h={16} label="R2 5K6" labelDx={4} />
            <SvgResV x={125} y={108} h={16} label="R3 5K6" labelDx={4} />

            {/* U -> D1 1N4148 -> E -> LM741 pin 3 */}
            <line x1="145" y1="76" x2="255" y2="76" stroke="#0F172A" strokeWidth="1.15" />
            <SvgDiode x={182} y={76} dir="right" label="D1 1N4148" />
            <SvgOpAmp x={255} y={48} w={50} h={48} name="IC1 LM741" dipInside />
            <line x1="305" y1="72" x2="355" y2="72" stroke="#0F172A" strokeWidth="1.2" />

            {/* Positive feedback R5 4K7 + R4 1K */}
            <polyline points="222,76 222,126 320,126 320,72" fill="none" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResH x={275} y={126} w={18} h={5} label="R5 4K7" />
            <SvgResV x={222} y={100} h={14} label="R4 1K" labelDx={4} />
            <line x1="35" y1="62" x2="255" y2="62" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="125" y1="142" x2="355" y2="142" stroke="#0F172A" strokeWidth="1.15" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-2 py-1">
            <div className="flex flex-col items-center justify-between h-full">
              <PcbPot
                label="P1 10K"
                value={p['a6_4:P1'] ?? 0.5}
                formatValue={() => `+${vU4.toFixed(2)} V`}
                onChange={(v) => onSetPot('a6_4:P1', v)}
              />
              <TerminalJack id="a6_4:IN_A" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_4:IN_A')} />
              <TerminalJack id="a6_4:GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('a6_4:GND')} />
            </div>

            <div className="flex items-center gap-8 pr-10 pt-2">
              <TerminalJack id="a6_4:U" label="U" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a6_4:U')} />
              <TerminalJack id="a6_4:E" label="E" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('a6_4:E')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="a6_4:+12V" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_4:+12V')} />
              <TerminalJack id="a6_4:OUT_C" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_4:OUT_C')} />
              <TerminalJack id="a6_4:-12V" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('a6_4:-12V')} />
            </div>
          </div>
        </UetSubBlock>

        <UetGndBus pads={3} />
      </div>
    </UetPcbFrame>
  );
};
