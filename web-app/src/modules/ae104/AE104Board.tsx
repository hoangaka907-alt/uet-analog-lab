import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  PcbJumper,
  PcbPot,
  SvgCapH,
  SvgDiode,
  SvgFet,
  SvgGnd,
  SvgMeterCircle,
  SvgResH,
  SvgResV,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const AE104Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;

  return (
    <UetPcbFrame title="AE-104 MODULE">
      {/* Top Row: weighted columns matching PDF p.6: A4-1 (48%) | A4-2 (26%) | A4-3 (26%) */}
      <div className="grid grid-cols-[1.85fr_1fr_1fr] gap-1 flex-1 min-h-0">
        {/* A4-1: CS JFET AMP (K30A) */}
        <UetSubBlock title="COMMON SOURCE JFET AMP" code="A4-1">
          <svg
            viewBox="0 0 380 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="120" y1="24" x2="345" y2="24" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="35" y1="78" x2="215" y2="78" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={68} y={78} label="C1 0.22µ" />
            <SvgResV x={105} y={84} h={16} label="R3 1M" labelDx={4} />
            <line x1="226" y1="24" x2="226" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgMeterCircle x={226} y={44} text="mA" />
            <SvgFet x={226} y={82} type="jfet" label="T1 K30A" />
            <SvgMeterCircle x={226} y={118} text="V" />
            <line x1="231" y1="70" x2="345" y2="70" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={286} y={70} label="C2" />
            <line x1="35" y1="138" x2="345" y2="138" stroke="#0F172A" strokeWidth="1.2" />
            <SvgGnd x={165} y={138} />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-center gap-1">
                <PcbJumper orientation="v" compact label="J1" closed={!!j['ae104:A1_J1']} onToggle={() => onToggleJumper('ae104:A1_J1')} />
                <PcbJumper orientation="v" compact label="J2" closed={!!j['ae104:A1_J2']} onToggle={() => onToggleJumper('ae104:A1_J2')} />
                <PcbJumper orientation="v" compact label="J3" closed={!!j['ae104:A1_J3']} onToggle={() => onToggleJumper('ae104:A1_J3')} />
              </div>
              <TerminalJack id="ae104:A1_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A1_IN')} />
              <div className="flex items-center gap-2">
                <TerminalJack id="ae104:A1_VEE" label="-12" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A1_VEE')} />
                <TerminalJack id="ae104:A1_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A1_GND')} />
              </div>
            </div>

            <div className="flex flex-col items-center justify-between h-full">
              <div className="flex items-center gap-2">
                <PcbPot
                  label="P1"
                  value={p['ae104:A1_P1'] ?? 0.5}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae104:A1_P1', v)}
                />
                <PcbPot
                  label="P2"
                  value={p['ae104:A1_P2'] ?? 0.45}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae104:A1_P2', v)}
                />
              </div>
              <div className="flex items-center gap-3 pb-0.5">
                <TerminalJack id="ae104:A1_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A1_MA')} />
                <TerminalJack id="ae104:A1_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A1_V')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="ae104:A1_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A1_VCC')} />
              <TerminalJack id="ae104:A1_OUT" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A1_OUT')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A4-2: SERIAL JFET SWITCH */}
        <UetSubBlock title="SERIAL JFET SWITCH" code="A4-2">
          <svg
            viewBox="0 0 210 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Top signal line IN -> R1 2K2 -> K30A -> OUT */}
            <line x1="30" y1="36" x2="180" y2="36" stroke="#0F172A" strokeWidth="1.2" />
            <SvgResH x={54} y={36} w={18} h={5} label="R1 2K2" />
            <SvgFet x={115} y={36} type="jfet" label="K30A" />
            {/* Gate clamp CTRL -> D1/C1/D2 */}
            <line x1="30" y1="98" x2="115" y2="98" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="115" y1="48" x2="115" y2="98" stroke="#0F172A" strokeWidth="1.15" />
            <SvgDiode x={72} y={98} dir="right" label="D1/C1/D2" />
            <line x1="30" y1="136" x2="180" y2="136" stroke="#0F172A" strokeWidth="1.2" />
            <SvgGnd x={105} y={136} />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-between h-full">
              <TerminalJack id="ae104:A2_IN" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A2_IN')} />
              <TerminalJack id="ae104:A2_CTRL" label="CTRL" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A2_CTRL')} />
              <TerminalJack id="ae104:A2_V" label="V" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A2_V')} />
            </div>

            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="ae104:A2_OUT" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A2_OUT')} />
              <PcbJumper compact label="J1" closed={!!j['ae104:A2_J1']} onToggle={() => onToggleJumper('ae104:A2_J1')} />
              <TerminalJack id="ae104:A2_GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A2_GND')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A4-3: PARALLEL JFET SWITCH */}
        <UetSubBlock title="PARALLEL JFET SWITCH" code="A4-3">
          <svg
            viewBox="0 0 210 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="30" y1="36" x2="180" y2="36" stroke="#0F172A" strokeWidth="1.2" />
            <SvgResH x={62} y={36} w={18} h={5} label="R1 6K8" />
            <line x1="120" y1="36" x2="120" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgFet x={120} y={84} type="jfet" label="K30A" />
            <line x1="30" y1="86" x2="109" y2="86" stroke="#0F172A" strokeWidth="1.15" />
            <SvgDiode x={72} y={86} dir="right" label="D1/C1/D2" />
            <line x1="30" y1="136" x2="180" y2="136" stroke="#0F172A" strokeWidth="1.2" />
            <SvgGnd x={105} y={136} />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-around h-full">
              <TerminalJack id="ae104:A3_IN" label="IN A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A3_IN')} />
              <TerminalJack id="ae104:A3_CTRL" label="CTRL" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A3_CTRL')} />
            </div>
            <div className="flex flex-col items-end justify-around h-full">
              <TerminalJack id="ae104:A3_OUT" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A3_OUT')} />
              <TerminalJack id="ae104:A3_GND" label="0V" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A3_GND')} />
            </div>
          </div>
        </UetSubBlock>
      </div>

      {/* Bottom Row: A4-4 (36%) | A4-5 (28%) | A4-6 (28%) | GND Bus */}
      <div className="grid grid-cols-[1.35fr_1fr_1fr_auto] gap-1 flex-1 min-h-0">
        {/* A4-4: CS MOS-FET AMP */}
        <UetSubBlock title="CS MOS-FET AMP" code="A4-4">
          <svg
            viewBox="0 0 290 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="95" y1="24" x2="260" y2="24" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="32" y1="78" x2="155" y2="78" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={58} y={78} label="C1 1µ" />
            <line x1="166" y1="24" x2="166" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgMeterCircle x={166} y={44} text="mA" />
            <SvgFet x={166} y={82} type="mosfet" label="BS170" />
            <SvgMeterCircle x={166} y={118} text="V" />
            <line x1="171" y1="70" x2="260" y2="70" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={212} y={70} label="C2" />
            <line x1="32" y1="138" x2="260" y2="138" stroke="#0F172A" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-around h-full">
              <TerminalJack id="ae104:A4_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A4_IN')} />
              <TerminalJack id="ae104:A4_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A4_GND')} />
            </div>

            <div className="flex flex-col items-center justify-between h-full">
              <PcbPot
                label="P1 10K"
                value={p['ae104:A4_P1'] ?? 0.5}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae104:A4_P1', v)}
              />
              <div className="flex items-center gap-2.5 pb-0.5">
                <TerminalJack id="ae104:A4_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A4_MA')} />
                <TerminalJack id="ae104:A4_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A4_V')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-around h-full">
              <TerminalJack id="ae104:A4_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A4_VCC')} />
              <TerminalJack id="ae104:A4_OUT" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A4_OUT')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A4-5: CD MOS-FET AMP */}
        <UetSubBlock title="CD MOS-FET AMP" code="A4-5">
          <svg
            viewBox="0 0 215 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="65" y1="24" x2="185" y2="24" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="30" y1="78" x2="96" y2="78" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={54} y={78} label="C1" />
            <line x1="107" y1="24" x2="107" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgMeterCircle x={107} y={44} text="mA" />
            <SvgFet x={107} y={80} type="mosfet" label="BS170" />
            <SvgResV x={107} y={100} h={16} label="R6 2K" labelDx={5} />
            <SvgMeterCircle x={107} y={125} text="V" />
            <line x1="30" y1="138" x2="185" y2="138" stroke="#0F172A" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-around h-full">
              <TerminalJack id="ae104:A5_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A5_IN')} />
              <TerminalJack id="ae104:A5_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A5_GND')} />
            </div>

            <div className="flex flex-col items-center justify-end h-full gap-1 pb-0.5">
              <div className="flex items-center gap-2">
                <TerminalJack id="ae104:A5_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A5_MA')} />
                <TerminalJack id="ae104:A5_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A5_V')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-around h-full">
              <TerminalJack id="ae104:A5_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A5_VCC')} />
              <TerminalJack id="ae104:A5_OUT" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A5_OUT')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A4-6: CG MOS-FET AMP */}
        <UetSubBlock title="CG MOS-FET AMP" code="A4-6">
          <svg
            viewBox="0 0 215 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="65" y1="24" x2="185" y2="24" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="107" y1="24" x2="107" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResV x={107} y={32} h={16} label="R11 1K2" labelDx={5} />
            <SvgMeterCircle x={107} y={56} text="mA" />
            <SvgFet x={107} y={84} type="mosfet" label="BS170" />
            <SvgMeterCircle x={107} y={120} text="V" />
            <line x1="30" y1="100" x2="107" y2="100" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="30" y1="138" x2="185" y2="138" stroke="#0F172A" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-around h-full">
              <TerminalJack id="ae104:A6_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A6_IN')} />
              <TerminalJack id="ae104:A6_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae104:A6_GND')} />
            </div>

            <div className="flex flex-col items-center justify-end h-full pb-0.5">
              <div className="flex items-center gap-2">
                <TerminalJack id="ae104:A6_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A6_MA')} />
                <TerminalJack id="ae104:A6_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae104:A6_V')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-around h-full">
              <TerminalJack id="ae104:A6_VCC" label="+12" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A6_VCC')} />
              <TerminalJack id="ae104:A6_OUT" label="OUT C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae104:A6_OUT')} />
            </div>
          </div>
        </UetSubBlock>

        <UetGndBus pads={3} />
      </div>
    </UetPcbFrame>
  );
};
