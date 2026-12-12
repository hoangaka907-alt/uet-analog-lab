import React from 'react';
import { RotaryKnob } from '../components/RotaryKnob';
import { TerminalJack } from '../components/TerminalJack';
import { useLabStore } from '../state/useLabStore';

interface Props {
  dvm1Display: string;
  dvm2Display: string;
  shortedTerminals: Set<string>;
  children: React.ReactNode;
}

const PanScrew: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute w-2.5 h-2.5 rounded-full bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 border border-slate-600/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_1px_rgba(0,0,0,0.25)] flex items-center justify-center ${className}`}
  >
    <span className="w-1.5 h-[1px] bg-slate-600/80 rotate-12" />
    <span className="absolute w-[1px] h-1.5 bg-slate-600/80 rotate-12" />
  </span>
);

const UetLogoSvg: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 64 64" className="shrink-0">
    {/* Outer white & blue circle */}
    <circle cx="32" cy="32" r="30" fill="#FFFFFF" stroke="#1D5BB8" strokeWidth="2.4" />
    <circle cx="32" cy="32" r="25.5" fill="#1D5BB8" />
    {/* Stylized white top-left horizontal bars forming the UET T-emblem */}
    <rect x="11" y="18" width="23" height="2.6" rx="1" fill="#FFFFFF" />
    <rect x="10" y="23" width="20" height="2.6" rx="1" fill="#FFFFFF" />
    <rect x="10" y="28" width="14" height="2.4" rx="1" fill="#FFFFFF" />
    {/* Vertical white T-stem */}
    <rect x="19" y="28" width="6" height="23" rx="1" fill="#FFFFFF" />
    <rect x="26" y="28" width="5" height="23" rx="1" fill="#FFFFFF" />
    {/* Text inside right half */}
    <text
      x="34"
      y="35"
      fill="#FFFFFF"
      fontSize="6.4"
      fontWeight="800"
      fontFamily="sans-serif"
      letterSpacing="0.2"
    >
      ĐẠI HỌC
    </text>
    <text
      x="31.5"
      y="43"
      fill="#FFFFFF"
      fontSize="6.2"
      fontWeight="800"
      fontFamily="sans-serif"
      letterSpacing="0.1"
    >
      CÔNG NGHỆ
    </text>
  </svg>
);

const RadialDialWrapper: React.FC<{
  value: number;
  formatValue: (v: number) => string;
  onChange: (v: number) => void;
}> = ({ value, formatValue, onChange }) => {
  const ticks = Array.from({ length: 19 }, (_, idx) => {
    const angleDeg = -135 + idx * 15;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const isMajor = idx % 3 === 0;
    const r1 = isMajor ? 22 : 23.5;
    const r2 = 28;
    return {
      x1: 32 + r1 * Math.cos(rad),
      y1: 32 + r1 * Math.sin(rad),
      x2: 32 + r2 * Math.cos(rad),
      y2: 32 + r2 * Math.sin(rad),
      isMajor,
    };
  });

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          className="absolute inset-0 pointer-events-none"
        >
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#1E293B"
              strokeWidth={t.isMajor ? 1.3 : 0.8}
              strokeLinecap="round"
            />
          ))}
        </svg>
        <div className="relative z-10">
          <RotaryKnob
            size="md"
            capColor="#DC2626"
            value={value}
            min={0}
            max={1}
            step={0.01}
            formatValue={formatValue}
            onChange={onChange}
          />
        </div>
      </div>
      <div className="w-16 flex items-center justify-between px-0.5 -mt-1.5 text-[7.5px] font-extrabold tracking-tight text-slate-800">
        <span>MIN</span>
        <span>MAX</span>
      </div>
    </div>
  );
};

export const AnalogTrainingSystem: React.FC<Props> = ({
  dvm1Display,
  dvm2Display,
  shortedTerminals,
  children,
}) => {
  const mainPower = useLabStore((s) => s.mainPower);
  const trainer = useLabStore((s) => s.trainer);
  const setTrainer = useLabStore((s) => s.setTrainer);

  const renderDvm = (display: string, posId: string, negId: string) => (
    <div className="flex flex-col justify-between bg-transparent">
      {/* Header strip */}
      <div className="border-b border-slate-900 py-0.5 text-center text-[10px] font-extrabold tracking-[0.06em] text-slate-800 uppercase">
        DIGITAL VOLTAGE METER
      </div>

      {/* Thick chamfered matte-black LCD panel bezel */}
      <div className="flex-1 flex items-center justify-center px-3 py-1.5">
        <div
          className="w-[152px] h-[54px] rounded-[3px] p-[6px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_2px_4px_rgba(0,0,0,0.45)] border border-slate-950 flex items-center justify-center"
          style={{
            background:
              'linear-gradient(145deg, #33383F 0%, #1E2227 52%, #14171B 100%)',
          }}
        >
          <div
            className={`w-full h-full rounded-[2px] border-2 border-[#101316] shadow-[inset_0_2px_5px_rgba(0,0,0,0.45)] flex items-center justify-end px-2 transition-colors ${
              mainPower ? 'bg-[#94A48D]' : 'bg-[#737F70]'
            }`}
          >
            <span className="font-lcd text-[23px] font-bold text-[#141A15] tracking-wider leading-none">
              {mainPower ? `${display} V` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Input Strip */}
      <div className="border-t border-slate-900 py-1 flex flex-col items-center justify-center gap-0.5">
        <span className="text-[8px] font-extrabold tracking-widest text-slate-800">
          + INPUT -
        </span>
        <div className="flex items-center gap-5">
          <TerminalJack id={posId} color="red" size="md" shorted={shortedTerminals.has(posId)} />
          <TerminalJack id={negId} color="blue" size="md" shorted={shortedTerminals.has(negId)} />
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="relative rounded-[4px] border-2 border-slate-500 p-3.5 shadow-[0_14px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.65)] flex flex-col gap-2.5 select-none"
      style={{
        width: 920,
        height: 590,
        background:
          'linear-gradient(175deg, #D8DCE1 0%, #CFD4DA 45%, #C4C9D0 100%)',
      }}
    >
      {/* Perimeter Pan-Head Screws matching real aluminum plate */}
      <PanScrew className="top-1 left-2" />
      <PanScrew className="top-1 left-1/2 -translate-x-1/2" />
      <PanScrew className="top-1 right-2" />
      <PanScrew className="top-1/2 -translate-y-1/2 left-1" />
      <PanScrew className="top-1/2 -translate-y-1/2 right-1" />
      <PanScrew className="bottom-1 left-2" />
      <PanScrew className="bottom-1 left-1/2 -translate-x-1/2" />
      <PanScrew className="bottom-1 right-2" />

      {/* Top Row: Connected 3-column Silkscreen Frame */}
      <div className="grid grid-cols-[214px_1fr_214px] border border-slate-900 divide-x divide-slate-900 bg-white/10">
        {renderDvm(dvm1Display, 'trainer:DVM1_POS', 'trainer:DVM1_NEG')}

        {/* Center UET Crest & Headings */}
        <div className="flex flex-col items-center justify-center px-4 py-1.5 text-center gap-1">
          <UetLogoSvg />
          <div className="leading-tight mt-0.5">
            <div
              className="text-[12px] font-bold tracking-[0.04em] text-[#1D4FA8]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              ĐẠI HỌC QUỐC GIA HÀ NỘI
            </div>
            <div
              className="text-[13px] font-bold tracking-[0.04em] text-[#1D4FA8] mt-0.5"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              TRƯỜNG ĐẠI HỌC CÔNG NGHỆ
            </div>
          </div>
        </div>

        {renderDvm(dvm2Display, 'trainer:DVM2_POS', 'trainer:DVM2_NEG')}
      </div>

      {/* Main Body: Left Vertical Blue Pill | Center Module Bay | Right 3 Power Blocks */}
      <div className="flex flex-1 gap-2.5 min-h-0">
        {/* Left Vertical Blue-Bordered Info Strip */}
        <div className="w-[62px] rounded-md border-[1.5px] border-[#2E62C4] bg-white/15 flex items-center justify-center px-1 py-2 overflow-hidden">
          <div
            className="flex flex-col items-center justify-center gap-0.5 text-center text-[#1F55BA] whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            <span className="text-[7.5px] font-bold tracking-wide">
              VNU – University of Engineering and Technology
            </span>
            <span className="text-[7px] font-semibold tracking-wide">
              Faculty of Electronics and Telecommunications
            </span>
            <span className="text-[7.5px] font-extrabold tracking-wide uppercase">
              PRACTICAL LABORATORY FOR ELECTRONICS AND TELECOMMUNICATIONS
            </span>
            <span className="text-[9.5px] font-extrabold tracking-wide mt-0.5">
              Analog Training System
            </span>
          </div>
        </div>

        {/* Center Module Bay (Crisp 1px black silkscreen box) */}
        <div className="relative flex-1 border border-slate-900 bg-[#C7CCD2]/60 p-1.5 flex flex-col items-center justify-center shadow-[inset_0_1px_3px_rgba(0,0,0,0.12)]">
          {/* Silkscreen title visible behind/above module slot */}
          <div className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-extrabold tracking-[0.12em] text-slate-800/45 uppercase">
            ANALOG TRAINING SYSTEM
          </div>
          {/* 4 Recessed circular mounting sockets like the real photo */}
          <span className="pointer-events-none absolute top-6 left-8 w-4 h-4 rounded-full bg-slate-400/70 border border-slate-500/80 shadow-inner" />
          <span className="pointer-events-none absolute top-6 right-8 w-4 h-4 rounded-full bg-slate-400/70 border border-slate-500/80 shadow-inner" />
          <span className="pointer-events-none absolute bottom-6 left-8 w-4 h-4 rounded-full bg-slate-400/70 border border-slate-500/80 shadow-inner" />
          <span className="pointer-events-none absolute bottom-6 right-8 w-4 h-4 rounded-full bg-slate-400/70 border border-slate-500/80 shadow-inner" />

          <div className="relative z-10 w-full h-full flex items-center justify-center">
            {children}
          </div>
        </div>

        {/* Right Power Supply Column (3 crisp black-bordered boxes) */}
        <div className="w-[164px] flex flex-col justify-between gap-2.5">
          {/* 1. AC - POWER SUPPLY */}
          <div className="border border-slate-900 bg-white/10 flex flex-col">
            <div className="border-b border-slate-900 py-0.5 text-center text-[9px] font-extrabold tracking-wide text-slate-900 uppercase">
              AC – POWER SUPPLY
            </div>
            <div className="flex items-center justify-around px-2 pt-3 pb-2">
              <TerminalJack id="trainer:AC_9V_1" label="9VAC" color="blue" size="md" shorted={shortedTerminals.has('trainer:AC_9V_1')} />
              <TerminalJack id="trainer:AC_0V" label="0VAC" color="black" size="md" shorted={shortedTerminals.has('trainer:AC_0V')} />
              <TerminalJack id="trainer:AC_9V_2" label="9VAC" color="blue" size="md" shorted={shortedTerminals.has('trainer:AC_9V_2')} />
            </div>
          </div>

          {/* 2. DC - POWER SUPPLY */}
          <div className="border border-slate-900 bg-white/10 flex flex-col">
            <div className="border-b border-slate-900 py-0.5 text-center text-[9px] font-extrabold tracking-wide text-slate-900 uppercase">
              DC – POWER SUPPLY
            </div>
            <div className="px-1.5 pt-3 pb-2 flex flex-col gap-1.5">
              <div className="grid grid-cols-4 gap-1 justify-items-center">
                <TerminalJack id="trainer:+5V" label="+5V" color="red" size="md" shorted={shortedTerminals.has('trainer:+5V')} />
                <TerminalJack id="trainer:-5V" label="-5V" color="blue" size="md" shorted={shortedTerminals.has('trainer:-5V')} />
                <TerminalJack id="trainer:+12V" label="+12V" color="red" size="md" shorted={shortedTerminals.has('trainer:+12V')} />
                <TerminalJack id="trainer:-12V" label="-12V" color="blue" size="md" shorted={shortedTerminals.has('trainer:-12V')} />
              </div>
              <div className="text-center text-[8px] font-extrabold tracking-wider text-slate-900 -my-0.5">
                GND
              </div>
              <div className="grid grid-cols-4 gap-1 justify-items-center">
                <TerminalJack id="trainer:GND1" color="black" size="md" shorted={shortedTerminals.has('trainer:GND1')} />
                <TerminalJack id="trainer:GND2" color="black" size="md" shorted={shortedTerminals.has('trainer:GND2')} />
                <TerminalJack id="trainer:GND3" color="black" size="md" shorted={shortedTerminals.has('trainer:GND3')} />
                <TerminalJack id="trainer:GND4" color="black" size="md" shorted={shortedTerminals.has('trainer:GND4')} />
              </div>
            </div>
          </div>

          {/* 3. DC - ADJ POWER SUPPLY */}
          <div className="border border-slate-900 bg-white/10 flex-1 flex flex-col justify-between">
            <div className="border-b border-slate-900 py-0.5 text-center text-[8.5px] font-extrabold tracking-wide text-slate-900 uppercase">
              DC – ADJ POWER SUPPLY
            </div>
            <div className="flex items-center justify-around px-1.5 pt-3">
              <TerminalJack id="trainer:ADJ_POS" label="0...+15V" color="red" size="md" shorted={shortedTerminals.has('trainer:ADJ_POS')} />
              <TerminalJack id="trainer:ADJ_GND" label="GND" color="black" size="md" shorted={shortedTerminals.has('trainer:ADJ_GND')} />
              <TerminalJack id="trainer:ADJ_NEG" label="0...-15V" color="blue" size="md" shorted={shortedTerminals.has('trainer:ADJ_NEG')} />
            </div>
            <div className="flex items-center justify-around px-1 pb-1.5">
              <RadialDialWrapper
                value={trainer.adjPosPot}
                formatValue={(v) => `+${(v * 15).toFixed(1)} V`}
                onChange={(v) => setTrainer((t) => ({ ...t, adjPosPot: v }))}
              />
              <RadialDialWrapper
                value={trainer.adjNegPot}
                formatValue={(v) => `-${(v * 15).toFixed(1)} V`}
                onChange={(v) => setTrainer((t) => ({ ...t, adjNegPot: v }))}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
