import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  PcbJumper,
  PcbPot,
  SvgBjt,
  SvgCapH,
  SvgCapV,
  SvgGnd,
  SvgMeterCircle,
  SvgResH,
  SvgResV,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const AE102Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  onSetPot,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;
  const p = boardState.pots;

  return (
    <UetPcbFrame title="AE-102 MODULE">
      {/* Top Row: A2-1 (~60%) | A2-2 (~40%) */}
      <div className="grid grid-cols-[1.45fr_1fr] gap-1 flex-[1.06] min-h-0">
        {/* A2-1: I-V DC CHARACTERISTICS (NPN & PNP Side-by-Side) */}
        <UetSubBlock title="I-V DC CHARACTERISTICS" code="A2-1">
          <svg
            viewBox="0 0 490 165"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Center divider */}
            <line x1="245" y1="6" x2="245" y2="158" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

            {/* Left NPN side */}
            <line x1="35" y1="20" x2="225" y2="20" stroke="#0F172A" strokeWidth="1.2" />
            <SvgResV x={135} y={24} h={16} label="100" labelDx={4} />
            <SvgMeterCircle x={102} y={136} text="µA" />
            <SvgMeterCircle x={148} y={136} text="mA" />
            <SvgMeterCircle x={194} y={136} text="V" />
            <line x1="90" y1="90" x2="178" y2="90" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="178" y1="20" x2="178" y2="128" stroke="#0F172A" strokeWidth="1.15" />
            <SvgBjt x={178} y={84} type="npn" label="T1 C1815" />
            <SvgGnd x={222} y={135} />

            {/* Right PNP side */}
            <line x1="265" y1="20" x2="465" y2="20" stroke="#0F172A" strokeWidth="1.2" />
            <SvgResV x={365} y={24} h={16} label="100" labelDx={4} />
            <SvgMeterCircle x={320} y={136} text="µA" />
            <SvgMeterCircle x={372} y={136} text="mA" />
            <SvgMeterCircle x={425} y={136} text="V" />
            <line x1="312" y1="90" x2="405" y2="90" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="405" y1="20" x2="405" y2="128" stroke="#0F172A" strokeWidth="1.15" />
            <SvgBjt x={405} y={84} type="pnp" label="T2 A1015" />
          </svg>

          <div className="relative z-10 grid grid-cols-2 gap-1.5 w-full h-full p-1">
            {/* NPN Half (A) */}
            <div className="flex flex-col justify-between pr-1">
              <div className="flex items-center justify-between">
                <TerminalJack id="ae102:A1_A" label="A +12V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A1_A')} />
                <span className="text-[7px] font-mono-tech font-bold px-1 border border-slate-800 bg-white">NPN</span>
              </div>
              <div className="flex items-center justify-start gap-2 pl-1">
                <PcbPot
                  label="P2 Ib"
                  value={p['ae102:A1_P2'] ?? 0.35}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P2', v)}
                />
                <PcbPot
                  label="P1 Vce"
                  value={p['ae102:A1_P1'] ?? 0.5}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P1', v)}
                />
              </div>
              <div className="flex items-center justify-between px-1">
                <TerminalJack id="ae102:A1_UA_N" label="µA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_UA_N')} />
                <TerminalJack id="ae102:A1_MA_N" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_MA_N')} />
                <TerminalJack id="ae102:A1_V_N" label="V" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_V_N')} />
                <TerminalJack id="ae102:A1_GND" label="0V" color="black" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_GND')} />
              </div>
            </div>

            {/* PNP Half (B) */}
            <div className="flex flex-col justify-between pl-1">
              <div className="flex items-center justify-between">
                <TerminalJack id="ae102:A1_B" label="B -12V" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A1_B')} />
                <span className="text-[7px] font-mono-tech font-bold px-1 border border-slate-800 bg-white">PNP</span>
              </div>
              <div className="flex items-center justify-start gap-2 pl-1">
                <PcbPot
                  label="P4 Ib"
                  value={p['ae102:A1_P4'] ?? 0.35}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P4', v)}
                />
                <PcbPot
                  label="P3 Vce"
                  value={p['ae102:A1_P3'] ?? 0.5}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A1_P3', v)}
                />
              </div>
              <div className="flex items-center justify-around px-1">
                <TerminalJack id="ae102:A1_UA_P" label="µA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_UA_P')} />
                <TerminalJack id="ae102:A1_MA_P" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_MA_P')} />
                <TerminalJack id="ae102:A1_V_P" label="V" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A1_V_P')} />
              </div>
            </div>
          </div>
        </UetSubBlock>

        {/* A2-2: COMMON-EMITTER AMPLIFIER */}
        <UetSubBlock title="COMMON-EMITTER AMPLIFIER" code="A2-2">
          <svg
            viewBox="0 0 340 165"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* +12V top rail */}
            <line x1="90" y1="22" x2="315" y2="22" stroke="#0F172A" strokeWidth="1.2" />
            {/* Collector resistor R4 1K & base resistor */}
            <line x1="210" y1="22" x2="210" y2="142" stroke="#0F172A" strokeWidth="1.15" />
            <SvgResV x={210} y={56} h={16} label="R4 1K" labelDx={5} />
            <SvgBjt x={210} y={96} type="npn" label="C1815" />
            {/* Input signal path */}
            <line x1="30" y1="96" x2="199" y2="96" stroke="#0F172A" strokeWidth="1.2" />
            <SvgCapH x={62} y={96} label="C1 22µ" />
            {/* Output signal path */}
            <line x1="215" y1="84" x2="315" y2="84" stroke="#0F172A" strokeWidth="1.2" />
            <SvgCapH x={265} y={84} label="C3 22µ" />
            {/* GND rail */}
            <line x1="30" y1="142" x2="315" y2="142" stroke="#0F172A" strokeWidth="1.2" />
            <SvgCapV x={252} y={114} label="C2 22µ" labelDx={6} />
          </svg>

          <div className="relative z-10 w-full h-full flex flex-col justify-between p-1">
            {/* Top Row: Two horizontal pots P1, P2 + +12V */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 pl-2">
                <PcbPot
                  label="P1 100K"
                  value={p['ae102:A2_P1'] ?? 0.5}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A2_P1', v)}
                />
                <PcbPot
                  label="P2 10K"
                  value={p['ae102:A2_P2'] ?? 0.5}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => onSetPot('ae102:A2_P2', v)}
                />
              </div>
              <TerminalJack id="ae102:A2_VCC" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A2_VCC')} />
            </div>

            {/* Middle & Bottom: IN/GND left, Jumpers center, OUT right */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex flex-col gap-2">
                <TerminalJack id="ae102:A2_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A2_IN')} />
                <TerminalJack id="ae102:A2_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A2_GND')} />
              </div>

              <div className="grid grid-cols-3 gap-x-2 gap-y-1 bg-white/85 px-1 py-0.5 rounded-[1px]">
                <PcbJumper compact label="J1" closed={!!j['ae102:A2_J1']} onToggle={() => onToggleJumper('ae102:A2_J1')} />
                <PcbJumper compact label="J2" closed={!!j['ae102:A2_J2']} onToggle={() => onToggleJumper('ae102:A2_J2')} />
                <PcbJumper compact label="J5" closed={!!j['ae102:A2_J5']} onToggle={() => onToggleJumper('ae102:A2_J5')} />
                <PcbJumper compact label="J7" closed={!!j['ae102:A2_J7']} onToggle={() => onToggleJumper('ae102:A2_J7')} />
                <PcbJumper compact label="J8" closed={!!j['ae102:A2_J8']} onToggle={() => onToggleJumper('ae102:A2_J8')} />
                <PcbJumper compact label="J9" closed={!!j['ae102:A2_J9']} onToggle={() => onToggleJumper('ae102:A2_J9')} />
              </div>

              <TerminalJack id="ae102:A2_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A2_OUT')} />
            </div>
          </div>
        </UetSubBlock>
      </div>

      {/* Bottom Row: A2-3 | A2-4 | GND Bus */}
      <div className="grid grid-cols-[1fr_1.06fr_auto] gap-1 flex-1 min-h-0">
        {/* A2-3: COMMON-COLLECTOR AMPLIFIER (E-F) */}
        <UetSubBlock title="COMMON-COLLECTOR AMP (E-F)" code="A2-3">
          <svg
            viewBox="0 0 380 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="160" y1="22" x2="350" y2="22" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="35" y1="74" x2="188" y2="74" stroke="#0F172A" strokeWidth="1.2" />
            <SvgCapH x={65} y={74} label="C1 22µ" />
            <SvgMeterCircle x={132} y={74} text="µA" />
            <line x1="198" y1="22" x2="198" y2="108" stroke="#0F172A" strokeWidth="1.2" />
            <SvgBjt x={198} y={74} type="npn" label="T1 C1815" />
            <line x1="198" y1="108" x2="350" y2="108" stroke="#0F172A" strokeWidth="1.2" />
            <SvgMeterCircle x={242} y={108} text="mA" />
            {/* 3 emitter load branches J1..J3 */}
            <line x1="35" y1="138" x2="350" y2="138" stroke="#0F172A" strokeWidth="1.2" />
            {[262, 294, 326].map((bx) => (
              <line key={bx} x1={bx} y1={108} x2={bx} y2={138} stroke="#0F172A" strokeWidth="1.1" />
            ))}
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            <div className="flex flex-col justify-between h-full">
              <TerminalJack id="ae102:A3_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A3_IN')} />
              <PcbPot
                label="P1 20K"
                value={p['ae102:A3_P1'] ?? 0.5}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae102:A3_P1', v)}
              />
              <TerminalJack id="ae102:A3_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A3_GND')} />
            </div>

            <div className="flex flex-col items-center justify-between h-full py-1">
              <div className="flex items-center gap-4 pt-2">
                <TerminalJack id="ae102:A3_UA" label="µA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A3_UA')} />
                <TerminalJack id="ae102:A3_MA" label="mA" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A3_MA')} />
              </div>
              <div className="flex items-center gap-1.5 pb-0.5">
                <PcbJumper orientation="v" compact label="J1 1K" closed={!!j['ae102:A3_J1']} onToggle={() => onToggleJumper('ae102:A3_J1')} />
                <PcbJumper orientation="v" compact label="J2 100" closed={!!j['ae102:A3_J2']} onToggle={() => onToggleJumper('ae102:A3_J2')} />
                <PcbJumper orientation="v" compact label="J3 51Ω" closed={!!j['ae102:A3_J3']} onToggle={() => onToggleJumper('ae102:A3_J3')} />
              </div>
            </div>

            <div className="flex flex-col items-end justify-between h-full py-1">
              <TerminalJack id="ae102:A3_VCC" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A3_VCC')} />
              <TerminalJack id="ae102:A3_OUT" label="OUT1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A3_OUT')} />
            </div>
          </div>
        </UetSubBlock>

        {/* A2-4: COMMON-BASE AMPLIFIER */}
        <UetSubBlock title="COMMON-BASE AMPLIFIER" code="A2-4">
          <svg
            viewBox="0 0 400 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="150" y1="22" x2="365" y2="22" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="230" y1="22" x2="230" y2="136" stroke="#0F172A" strokeWidth="1.15" />
            <SvgMeterCircle x={230} y={48} text="mA" />
            <SvgBjt x={230} y={82} type="npn" label="T1 C1815" />
            <SvgMeterCircle x={230} y={118} text="mA" />
            <SvgMeterCircle x={175} y={118} text="V" />
            <line x1="82" y1="82" x2="219" y2="82" stroke="#0F172A" strokeWidth="1.15" />
            <SvgCapH x={115} y={82} label="C1" />
            <line x1="235" y1="72" x2="365" y2="72" stroke="#0F172A" strokeWidth="1.2" />
            <SvgCapH x={285} y={72} label="C2 22µ" />
            <line x1="80" y1="138" x2="365" y2="138" stroke="#0F172A" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 w-full h-full flex items-center justify-between px-1.5 py-1">
            {/* Left stacked pots P2, P1 */}
            <div className="flex flex-col items-center justify-between h-full">
              <PcbPot
                label="P2 10K"
                value={p['ae102:A4_P2'] ?? 0.5}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae102:A4_P2', v)}
              />
              <PcbPot
                label="P1 1K"
                value={p['ae102:A4_P1'] ?? 0.5}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onSetPot('ae102:A4_P1', v)}
              />
            </div>

            {/* Center signal & meter jacks */}
            <div className="flex flex-col justify-between h-full py-0.5 flex-1 px-1.5">
              <div className="flex items-center justify-between">
                <TerminalJack id="ae102:A4_IN" label="IN" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A4_IN')} />
                <TerminalJack id="ae102:A4_MAC" label="mA(C)" color="yellow" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A4_MAC')} />
              </div>
              <div className="flex items-center justify-around">
                <TerminalJack id="ae102:A4_V" label="V" color="neutral" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A4_V')} />
                <TerminalJack id="ae102:A4_MAE" label="mA(E)" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('ae102:A4_MAE')} />
              </div>
              <div className="flex items-center justify-between">
                <TerminalJack id="ae102:A4_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('ae102:A4_GND')} />
                <TerminalJack id="ae102:A4_VEE" label="-12V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A4_VEE')} />
              </div>
            </div>

            {/* Right Power/Load/Out */}
            <div className="flex flex-col items-end justify-between h-full py-0.5">
              <TerminalJack id="ae102:A4_VCC" label="+12V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A4_VCC')} />
              <PcbJumper compact label="J1 10K" closed={!!j['ae102:A4_J1']} onToggle={() => onToggleJumper('ae102:A4_J1')} />
              <TerminalJack id="ae102:A4_OUT" label="OUT" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('ae102:A4_OUT')} />
            </div>
          </div>
        </UetSubBlock>

        <UetGndBus pads={3} />
      </div>
    </UetPcbFrame>
  );
};
