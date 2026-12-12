import React from 'react';
import type { BoardComponentProps } from '../../types/lab';
import { TerminalJack } from '../../core/components/TerminalJack';
import {
  SvgDipIc,
  SvgGate,
  SvgGnd,
  UetGndBus,
  UetPcbFrame,
  UetSubBlock,
} from '../../core/components/UetPcbPrimitives';

export const DM205Board: React.FC<BoardComponentProps> = ({ shortedTerminals }) => {
  return (
    <UetPcbFrame title="DM-205 MODULE">
      {/* Top Row: D5-1 MULTIPLEXER + GND Bus (matches PDF p.7) */}
      <div className="grid grid-cols-[1fr_auto] gap-1 flex-[1.02] min-h-0">
        <UetSubBlock title="D5-1: MULTIPLEXER" code="A: 2:1 | B: 74LS157 | C: 74LS251">
          <svg
            viewBox="0 0 820 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {/* Section dividers */}
            <line x1="215" y1="6" x2="215" y2="148" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="495" y1="6" x2="495" y2="148" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />

            {/* Section A: SN74LS00 + 4 NAND gates */}
            <circle cx="155" cy="14" r="6" fill="none" stroke="#0F172A" strokeWidth="1.1" />
            <text x="155" y="16.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#0F172A">A</text>
            <SvgDipIc x={68} y={10} pins={14} orientation="h" label="SN74LS00" />
            <SvgGate x={80} y={62} type="nand" label="1A" />
            <SvgGate x={132} y={76} type="nand" label="1B" />
            <SvgGate x={80} y={100} type="nand" label="1C" />
            <SvgGate x={40} y={128} type="nand" label="1D" />

            {/* Section B: SN74LS157 vertical DIP-16 */}
            <circle cx="235" cy="14" r="6" fill="none" stroke="#0F172A" strokeWidth="1.1" />
            <text x="235" y="16.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#0F172A">B</text>
            <SvgDipIc x={352} y={24} pins={16} orientation="v" label="SN74LS157" />
            {[38, 54, 70, 86, 102, 118].map((y) => (
              <line key={y} x1="305" y1={y} x2="352" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
            {[42, 66, 90, 114].map((y) => (
              <line key={y} x1="368" y1={y} x2="438" y2={y} stroke="#0F172A" strokeWidth="1" />
            ))}

            {/* Section C: SN74LS251 vertical DIP-16 */}
            <circle cx="798" cy="14" r="6" fill="none" stroke="#0F172A" strokeWidth="1.1" />
            <text x="798" y="16.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#0F172A">C</text>
            <SvgDipIc x={672} y={26} pins={16} orientation="v" label="SN74LS251" />
            {[34, 48, 62, 76, 90, 104, 118, 132].map((y) => (
              <line key={y} x1="600" y1={y} x2="672" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
            <line x1="688" y1="68" x2="758" y2="68" stroke="#0F172A" strokeWidth="1" />
            <line x1="688" y1="108" x2="758" y2="108" stroke="#0F172A" strokeWidth="1" />
          </svg>

          <div className="relative z-10 grid grid-cols-[0.82fr_1.08fr_1.15fr_auto] gap-1.5 w-full h-full px-1.5 py-1 items-center">
            {/* A: 2:1 */}
            <div className="flex items-center justify-between h-full pr-1">
              <div className="flex flex-col justify-between h-full py-1">
                <TerminalJack id="d5_1:A_IN" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:A_IN')} />
                <TerminalJack id="d5_1:B_IN" label="B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:B_IN')} />
                <TerminalJack id="d5_1:S_IN" label="S" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:S_IN')} />
              </div>
              <TerminalJack id="d5_1:Y_21" label="Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:Y_21')} />
            </div>

            {/* B: 74LS157 */}
            <div className="flex items-center justify-between h-full pr-1">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <TerminalJack id="d5_1:G_157" label="Ḡ" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:G_157')} />
                <TerminalJack id="d5_1:S_157" label="S" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:S_157')} />
                <TerminalJack id="d5_1:1A" label="1A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:1A')} />
                <TerminalJack id="d5_1:1B" label="1B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:1B')} />
                <TerminalJack id="d5_1:2A" label="2A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:2A')} />
                <TerminalJack id="d5_1:2B" label="2B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:2B')} />
                <TerminalJack id="d5_1:3A" label="3A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:3A')} />
                <TerminalJack id="d5_1:3B" label="3B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:3B')} />
                <TerminalJack id="d5_1:4A" label="4A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:4A')} />
                <TerminalJack id="d5_1:4B" label="4B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:4B')} />
              </div>
              <div className="flex flex-col justify-around h-full py-1">
                <TerminalJack id="d5_1:1Y" label="1Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:1Y')} />
                <TerminalJack id="d5_1:2Y" label="2Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:2Y')} />
                <TerminalJack id="d5_1:3Y" label="3Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:3Y')} />
                <TerminalJack id="d5_1:4Y" label="4Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:4Y')} />
              </div>
            </div>

            {/* C: 74LS251 */}
            <div className="flex items-center justify-between h-full pr-1">
              <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                <TerminalJack id="d5_1:EN_251" label="EN̄" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:EN_251')} />
                <TerminalJack id="d5_1:A_251" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:A_251')} />
                <TerminalJack id="d5_1:B_251" label="B" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:B_251')} />
                <TerminalJack id="d5_1:C_251" label="C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:C_251')} />
                <TerminalJack id="d5_1:D0" label="D0" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D0')} />
                <TerminalJack id="d5_1:D1" label="D1" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D1')} />
                <TerminalJack id="d5_1:D2" label="D2" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D2')} />
                <TerminalJack id="d5_1:D3" label="D3" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D3')} />
                <TerminalJack id="d5_1:D4" label="D4" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D4')} />
                <TerminalJack id="d5_1:D5" label="D5" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D5')} />
                <TerminalJack id="d5_1:D6" label="D6" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D6')} />
                <TerminalJack id="d5_1:D7" label="D7" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_1:D7')} />
              </div>
              <div className="flex flex-col justify-around h-full py-4">
                <TerminalJack id="d5_1:Y_251" label="Y" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:Y_251')} />
                <TerminalJack id="d5_1:Yn_251" label="Ȳ" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:Yn_251')} />
              </div>
            </div>

            <div className="flex flex-col justify-between h-full items-end py-1">
              <TerminalJack id="d5_1:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:+5V')} />
              <TerminalJack id="d5_1:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_1:GND')} />
            </div>
          </div>
        </UetSubBlock>

        <UetGndBus pads={3} />
      </div>

      {/* Bottom Row: D5-2 (~65%) & D5-3 (~35%) */}
      <div className="grid grid-cols-[1.78fr_1fr] gap-1 flex-1 min-h-0">
        {/* D5-2: DEMULTIPLEXER */}
        <UetSubBlock title="D5-2: DEMULTIPLEXER" code="A: 1:2 | B: 74LS155">
          <svg
            viewBox="0 0 535 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <line x1="205" y1="6" x2="205" y2="148" stroke="#0F172A" strokeWidth="1" strokeDasharray="3 2" />
            {/* Sub A: SN74LS04 & SN74LS00 */}
            <circle cx="105" cy="14" r="6" fill="none" stroke="#0F172A" strokeWidth="1.1" />
            <text x="105" y="16.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#0F172A">A</text>
            <SvgDipIc x={22} y={12} pins={14} orientation="h" label="SN74LS04" />
            <SvgDipIc x={115} y={12} pins={14} orientation="h" label="SN74LS00" />
            <SvgGate x={100} y={62} type="nand" label="2A" />
            <SvgGate x={100} y={100} type="nand" label="2B" />
            <SvgGate x={45} y={126} type="not" label="1A" />

            {/* Sub B: 74LS155 vertical DIP-16 */}
            <circle cx="468" cy="14" r="6" fill="none" stroke="#0F172A" strokeWidth="1.1" />
            <text x="468" y="16.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#0F172A">B</text>
            <SvgDipIc x={315} y={24} pins={16} orientation="v" label="IC3 74LS155" />
            {[36, 56, 76, 96, 116, 134].map((y) => (
              <line key={y} x1="278" y1={y} x2="315" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
            {[34, 48, 62, 76, 90, 104, 118, 132].map((y) => (
              <line key={y} x1="331" y1={y} x2="395" y2={y} stroke="#0F172A" strokeWidth="0.95" />
            ))}
          </svg>

          <div className="relative z-10 flex items-center justify-between w-full h-full px-1.5 py-1 gap-2">
            {/* A: 1:2 */}
            <div className="flex items-center justify-between w-[38%] h-full pr-2">
              <div className="flex flex-col justify-around h-full pt-5">
                <TerminalJack id="d5_2:A_12" label="A" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:A_12')} />
                <TerminalJack id="d5_2:S_12" label="S" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:S_12')} />
              </div>
              <div className="flex flex-col justify-around h-full pt-4">
                <TerminalJack id="d5_2:Y1_12" label="Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:Y1_12')} />
                <TerminalJack id="d5_2:Y2_12" label="Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:Y2_12')} />
              </div>
            </div>

            {/* B: 74LS155 */}
            <div className="flex items-center justify-between flex-1 h-full pl-1">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <TerminalJack id="d5_2:1G" label="1Ḡ" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:1G')} />
                <TerminalJack id="d5_2:1C" label="1C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:1C')} />
                <TerminalJack id="d5_2:A_155" label="A" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:A_155')} />
                <TerminalJack id="d5_2:B_155" label="B" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:B_155')} />
                <TerminalJack id="d5_2:2G" label="2Ḡ" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:2G')} />
                <TerminalJack id="d5_2:2C" label="2C" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_2:2C')} />
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                <TerminalJack id="d5_2:1Y0" label="1Y0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y0')} />
                <TerminalJack id="d5_2:2Y0" label="2Y0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y0')} />
                <TerminalJack id="d5_2:1Y1" label="1Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y1')} />
                <TerminalJack id="d5_2:2Y1" label="2Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y1')} />
                <TerminalJack id="d5_2:1Y2" label="1Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y2')} />
                <TerminalJack id="d5_2:2Y2" label="2Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y2')} />
                <TerminalJack id="d5_2:1Y3" label="1Y3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:1Y3')} />
                <TerminalJack id="d5_2:2Y3" label="2Y3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:2Y3')} />
              </div>

              <div className="flex flex-col justify-between h-full items-end py-1">
                <TerminalJack id="d5_2:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:+5V')} />
                <TerminalJack id="d5_2:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_2:GND')} />
              </div>
            </div>
          </div>
        </UetSubBlock>

        {/* D5-3: SWITCH ANALOG (CD4051) */}
        <UetSubBlock title="D5-3: SWITCH ANALOG" code="IC5 CD4051">
          <svg
            viewBox="0 0 300 155"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <SvgDipIc x={115} y={24} pins={16} orientation="v" label="IC5 CD4051" />
            {[34, 58, 82, 106, 128].map((y) => (
              <line key={y} x1="42" y1={y} x2="115" y2={y} stroke="#0F172A" strokeWidth="1" />
            ))}
            {[30, 44, 58, 72, 86, 100, 114, 128].map((y) => (
              <line key={y} x1="131" y1={y} x2="195" y2={y} stroke="#0F172A" strokeWidth="1" />
            ))}
            <SvgGnd x={123} y={136} />
          </svg>

          <div className="relative z-10 flex items-center justify-between w-full h-full px-1.5 py-1">
            <div className="flex flex-col justify-between h-full py-0.5">
              <TerminalJack id="d5_3:Z" label="Z" color="blue" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:Z')} />
              <TerminalJack id="d5_3:A0" label="A0" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:A0')} />
              <TerminalJack id="d5_3:A1" label="A1" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:A1')} />
              <TerminalJack id="d5_3:A2" label="A2" color="yellow" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:A2')} />
              <TerminalJack id="d5_3:E" label="Ē" color="neutral" size="sm" labelPos="right" shorted={shortedTerminals.has('d5_3:E')} />
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <TerminalJack id="d5_3:Y0" label="Y0" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y0')} />
              <TerminalJack id="d5_3:Y4" label="Y4" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y4')} />
              <TerminalJack id="d5_3:Y1" label="Y1" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y1')} />
              <TerminalJack id="d5_3:Y5" label="Y5" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y5')} />
              <TerminalJack id="d5_3:Y2" label="Y2" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y2')} />
              <TerminalJack id="d5_3:Y6" label="Y6" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y6')} />
              <TerminalJack id="d5_3:Y3" label="Y3" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y3')} />
              <TerminalJack id="d5_3:Y7" label="Y7" color="green" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:Y7')} />
            </div>

            <div className="flex flex-col justify-between h-full items-end py-0.5">
              <TerminalJack id="d5_3:+5V" label="+5V" color="red" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:+5V')} />
              <TerminalJack id="d5_3:GND" label="GND" color="black" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:GND')} />
              <TerminalJack id="d5_3:-5V" label="-5V" color="blue" size="sm" labelPos="left" shorted={shortedTerminals.has('d5_3:-5V')} />
            </div>
          </div>
        </UetSubBlock>
      </div>
    </UetPcbFrame>
  );
};
