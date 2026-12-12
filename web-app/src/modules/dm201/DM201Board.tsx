import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  PcbJumper,
  SvgBjt,
  SvgDipIc,
  SvgDiode,
  SvgGate,
  SvgGnd,
  SvgResH,
  SvgResV,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const DM201Board: React.FC<BoardComponentProps> = ({
  boardState,
  onToggleJumper,
  shortedTerminals,
}) => {
  const j = boardState.jumpers;

  return (
    <UetPcbFrame title="DM-201 MODULE">
      {/* Top: D1-1 IC LOGIC GATES */}
      <UetSubBlock title="D1-1: IC LOGIC GATES — DEFINITION" code="IC1..IC6" className="flex-[1.08]">
        <svg
          viewBox="0 0 860 110"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* 6 DIP-14 footprints across top + gate symbols below */}
          {[
            { x: 96, name: 'IC1 74LS04', gate: 'not' as const },
            { x: 224, name: 'IC2 74LS06', gate: 'not' as const },
            { x: 352, name: 'IC3 74LS03', gate: 'nand' as const },
            { x: 480, name: 'IC4 74LS00', gate: 'nand' as const },
            { x: 608, name: 'IC5 74LS32', gate: 'or' as const },
            { x: 736, name: 'IC6 74LS86', gate: 'xor' as const },
          ].map((col, idx) => (
            <g key={col.name}>
              {idx > 0 && (
                <line x1={col.x - 16} y1={4} x2={col.x - 16} y2={106} stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
              )}
              <SvgDipIc x={col.x + 12} y={8} pins={14} orientation="h" label={col.name} />
              <line x1={col.x + 12} y1={72} x2={col.x + 34} y2={72} stroke="#0F172A" strokeWidth="1.15" />
              <line x1={col.x + 12} y1={84} x2={col.x + 34} y2={84} stroke="#0F172A" strokeWidth="1.15" />
              <SvgGate x={col.x + 34} y={78} type={col.gate} />
              <line x1={col.x + 56} y1={78} x2={col.x + 86} y2={78} stroke="#0F172A" strokeWidth="1.15" />
            </g>
          ))}
        </svg>

        <div className="relative z-10 grid grid-cols-[auto_repeat(6,1fr)] gap-1 w-full h-full px-1.5 py-1 items-end">
          {/* Power */}
          <div className="flex flex-col justify-around h-full pr-1.5 border-r border-slate-900">
            <TerminalJack id="dm201:D1_VCC" label="+5V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D1_VCC')} />
            <TerminalJack id="dm201:D1_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D1_GND')} />
          </div>

          {/* IC1 NOT */}
          <div className="flex flex-col items-center justify-end h-full pb-1">
            <div className="flex items-center gap-3">
              <TerminalJack id="dm201:D1_1A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_1A_A')} />
              <TerminalJack id="dm201:D1_1A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_1A_C')} />
            </div>
          </div>

          {/* IC2 BUF-OC */}
          <div className="flex flex-col items-center justify-between h-full pt-5 pb-1">
            <PcbJumper compact label="J1 1K" closed={!!j['dm201:D1_J1']} onToggle={() => onToggleJumper('dm201:D1_J1')} />
            <div className="flex items-center gap-3">
              <TerminalJack id="dm201:D1_2A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_2A_A')} />
              <TerminalJack id="dm201:D1_2A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_2A_C')} />
            </div>
          </div>

          {/* IC3 NAND-OC */}
          <div className="flex flex-col items-center justify-between h-full pt-5 pb-1">
            <PcbJumper compact label="J2 1K" closed={!!j['dm201:D1_J2']} onToggle={() => onToggleJumper('dm201:D1_J2')} />
            <div className="flex items-center gap-2">
              <TerminalJack id="dm201:D1_3A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_3A_A')} />
              <TerminalJack id="dm201:D1_3A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_3A_B')} />
              <TerminalJack id="dm201:D1_3A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_3A_C')} />
            </div>
          </div>

          {/* IC4 NAND */}
          <div className="flex flex-col items-center justify-end h-full pb-1">
            <div className="flex items-center gap-2">
              <TerminalJack id="dm201:D1_4A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_4A_A')} />
              <TerminalJack id="dm201:D1_4A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_4A_B')} />
              <TerminalJack id="dm201:D1_4A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_4A_C')} />
            </div>
          </div>

          {/* IC5 OR */}
          <div className="flex flex-col items-center justify-end h-full pb-1">
            <div className="flex items-center gap-2">
              <TerminalJack id="dm201:D1_5A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_5A_A')} />
              <TerminalJack id="dm201:D1_5A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_5A_B')} />
              <TerminalJack id="dm201:D1_5A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_5A_C')} />
            </div>
          </div>

          {/* IC6 XOR */}
          <div className="flex flex-col items-center justify-end h-full pb-1">
            <div className="flex items-center gap-2">
              <TerminalJack id="dm201:D1_6A_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_6A_A')} />
              <TerminalJack id="dm201:D1_6A_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_6A_B')} />
              <TerminalJack id="dm201:D1_6A_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D1_6A_C')} />
            </div>
          </div>
        </div>
      </UetSubBlock>

      {/* Middle: D1-2 LOGIC GATE CLASSIFICATION */}
      <UetSubBlock title="D1-2: LOGIC GATE CLASSIFICATION" code="DL | RTL | DTL | TTL | OC" className="flex-[1.08]">
        <svg
          viewBox="0 0 860 110"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* 5 Discrete Gate Circuits */}
          {/* 1: DL */}
          <g transform="translate(88,0)">
            <line x1="15" y1="20" x2="115" y2="20" stroke="#0F172A" strokeWidth="1.1" />
            <SvgResV x={72} y={22} h={14} label="R1" labelDx={5} />
            <SvgDiode x={46} y={48} dir="left" label="D1" />
            <SvgDiode x={46} y={66} dir="left" label="D2" />
            <line x1="72" y1="36" x2="72" y2="66" stroke="#0F172A" strokeWidth="1.1" />
          </g>
          {/* 2: RTL */}
          <g transform="translate(238,0)">
            <line x1="0" y1="4" x2="0" y2="106" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
            <SvgResV x={82} y={14} h={14} label="R4" labelDx={5} />
            <SvgResH x={22} y={46} w={16} h={4.5} label="R2" />
            <SvgBjt x={66} y={50} type="npn" label="T1" />
          </g>
          {/* 3: DTL */}
          <g transform="translate(390,0)">
            <line x1="0" y1="4" x2="0" y2="106" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
            <SvgDiode x={36} y={44} dir="left" label="D3/D4" />
            <SvgDiode x={58} y={44} dir="right" />
            <SvgBjt x={92} y={52} type="npn" label="T2" />
          </g>
          {/* 4: TTL */}
          <g transform="translate(542,0)">
            <line x1="0" y1="4" x2="0" y2="106" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
            <SvgBjt x={42} y={44} type="npn" label="T3" />
            <SvgBjt x={84} y={40} type="npn" label="T4/T5" />
          </g>
          {/* 5: OC */}
          <g transform="translate(698,0)">
            <line x1="0" y1="4" x2="0" y2="106" stroke="#0F172A" strokeWidth="0.9" strokeDasharray="3 2" />
            <SvgBjt x={44} y={44} type="npn" label="T7" />
            <SvgBjt x={88} y={54} type="npn" label="T9" />
          </g>
        </svg>

        <div className="relative z-10 grid grid-cols-[auto_repeat(5,1fr)] gap-1 w-full h-full px-1.5 py-1 items-end">
          <div className="flex flex-col justify-around h-full pr-1.5 border-r border-slate-900">
            <TerminalJack id="dm201:D2_VCC" label="+5V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D2_VCC')} />
            <TerminalJack id="dm201:D2_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D2_GND')} />
          </div>

          {[
            { key: 'DL', title: 'DL (AND)' },
            { key: 'RTL', title: 'RTL (NAND)' },
            { key: 'DTL', title: 'DTL (NAND)' },
            { key: 'TTL', title: 'TTL (NAND)' },
          ].map((blk) => (
            <div key={blk.key} className="flex flex-col items-center justify-between h-full px-0.5 pb-1">
              <span className="text-[7px] font-mono-tech font-bold text-slate-900 bg-white/90 px-1 rounded-[1px]">
                {blk.title}
              </span>
              <div className="flex items-center gap-2">
                <TerminalJack id={`dm201:D2_${blk.key}_A`} label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has(`dm201:D2_${blk.key}_A`)} />
                <TerminalJack id={`dm201:D2_${blk.key}_B`} label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has(`dm201:D2_${blk.key}_B`)} />
                <TerminalJack id={`dm201:D2_${blk.key}_C`} label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has(`dm201:D2_${blk.key}_C`)} />
              </div>
            </div>
          ))}

          {/* Open Collector */}
          <div className="flex flex-col items-center justify-between h-full px-0.5 pb-1">
            <div className="flex items-center gap-1.5 bg-white/90 px-1">
              <span className="text-[7px] font-mono-tech font-bold text-slate-900">OC</span>
              <PcbJumper compact label="J1" closed={!!j['dm201:D2_J1']} onToggle={() => onToggleJumper('dm201:D2_J1')} />
            </div>
            <div className="flex items-center gap-2">
              <TerminalJack id="dm201:D2_OC_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D2_OC_A')} />
              <TerminalJack id="dm201:D2_OC_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D2_OC_B')} />
              <TerminalJack id="dm201:D2_OC_C" label="C" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D2_OC_C')} />
            </div>
          </div>
        </div>
      </UetSubBlock>

      {/* Bottom Row: D1-3 CMOS | D1-4 CMOS/TTL CONVERTER */}
      <div className="grid grid-cols-[1fr_1.65fr] gap-1 flex-1 min-h-0">
        <UetSubBlock title="D1-3: CMOS LOGIC" code="IC1 CD4011">
          <svg
            viewBox="0 0 320 96"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <SvgDipIc x={110} y={10} pins={14} orientation="h" label="IC1 CD4011" />
            <line x1="90" y1="54" x2="152" y2="54" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="90" y1="68" x2="152" y2="68" stroke="#0F172A" strokeWidth="1.15" />
            <SvgGate x={152} y={61} type="nand" label="1A" />
            <line x1="174" y1="61" x2="275" y2="61" stroke="#0F172A" strokeWidth="1.15" />
            <SvgGnd x={65} y={76} />
          </svg>

          <div className="relative z-10 flex items-center justify-between w-full h-full px-2 py-1">
            <div className="flex flex-col justify-around h-full">
              <TerminalJack id="dm201:D3_VDD" label="VDD" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D3_VDD')} />
              <TerminalJack id="dm201:D3_GND" label="GND" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D3_GND')} />
            </div>
            <div className="flex flex-col justify-end h-full pb-1 gap-2">
              <div className="flex items-center gap-3">
                <TerminalJack id="dm201:D3_A" label="A" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D3_A')} />
                <TerminalJack id="dm201:D3_B" label="B" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D3_B')} />
              </div>
            </div>
            <TerminalJack id="dm201:D3_C" label="C" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm201:D3_C')} />
          </div>
        </UetSubBlock>

        <UetSubBlock title="D1-4: CMOS/TTL LEVEL CONVERTER" code="74LS06 • CD4050 • C828">
          <svg
            viewBox="0 0 530 96"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <SvgDipIc x={115} y={8} pins={14} orientation="h" label="IC1 74LS06" />
            <SvgDipIc x={275} y={8} pins={16} orientation="h" label="IC2 CD4050" />
            <SvgGate x={135} y={64} type="not" />
            <SvgGate x={260} y={64} type="not" />
            <SvgBjt x={395} y={62} type="npn" label="T1 C828" />
            <line x1="95" y1="64" x2="135" y2="64" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="153" y1="64" x2="260" y2="64" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="278" y1="64" x2="384" y2="64" stroke="#0F172A" strokeWidth="1.15" />
            <line x1="400" y1="54" x2="465" y2="54" stroke="#0F172A" strokeWidth="1.15" />
          </svg>

          <div className="relative z-10 flex items-center justify-between w-full h-full px-2 py-1">
            <div className="flex flex-col justify-between h-full">
              <TerminalJack id="dm201:D4_VCC" label="5V" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D4_VCC')} />
              <TerminalJack id="dm201:D4_VDD" label="VDD" color="red" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D4_VDD')} />
              <TerminalJack id="dm201:D4_GND" label="0V" color="black" size="sm" labelPos="right" shorted={shortedTerminals.has('dm201:D4_GND')} />
            </div>

            <div className="flex items-end gap-5 h-full pb-1">
              <TerminalJack id="dm201:D4_A" label="A(TTL)" color="yellow" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_A')} />
              <TerminalJack id="dm201:D4_B" label="B(CM)" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_B')} />
              <TerminalJack id="dm201:D4_C" label="C(CM)" color="green" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_C')} />
              <TerminalJack id="dm201:D4_D" label="D(IN)" color="blue" size="sm" labelPos="top" shorted={shortedTerminals.has('dm201:D4_D')} />
            </div>

            <div className="flex flex-col items-end justify-around h-full">
              <TerminalJack id="dm201:D4_E" label="E(TTL)" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm201:D4_E')} />
              <TerminalJack id="dm201:D4_F" label="F(TTL)" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('dm201:D4_F')} />
            </div>
          </div>
        </UetSubBlock>
      </div>
    </UetPcbFrame>
  );
};
