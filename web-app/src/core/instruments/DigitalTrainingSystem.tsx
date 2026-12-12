import React from 'react';
import { TerminalJack } from '../components/TerminalJack';
import { useLabStore } from '../state/useLabStore';

interface Props {
  dtlabLeds: Record<string, boolean>;
  shortedTerminals: Set<string>;
  onClockPulse: (source: 'ds1' | 'ds2') => void;
  children: React.ReactNode;
}

export const DigitalTrainingSystem: React.FC<Props> = ({
  dtlabLeds,
  shortedTerminals,
  onClockPulse,
  children,
}) => {
  const mainPower = useLabStore((s) => s.mainPower);
  const dtlab = useLabStore((s) => s.dtlab);
  const toggleDtlabSwitch = useLabStore((s) => s.toggleDtlabSwitch);
  const setDtlabDs = useLabStore((s) => s.setDtlabDs);

  return (
    <div
      className="rounded-xl border-2 border-slate-500 bg-[#CBD5E1] p-2.5 shadow-xl flex flex-col gap-2 select-none"
      style={{ width: 920, height: 590 }}
    >
      {/* Top Row: UET Header + 9 LOGIC INDICATORS (LED0..LED8) */}
      <div className="grid grid-cols-[240px_1fr] gap-2 items-stretch">
        <div className="flex flex-col items-center justify-center border border-slate-400 bg-slate-200/50 rounded px-2.5 py-1 text-center">
          <div className="text-[10px] font-extrabold tracking-wide text-[#1E3A8A]">
            ĐẠI HỌC QUỐC GIA HÀ NỘI — UET
          </div>
          <div className="text-[11px] font-black tracking-wide text-[#1E3A8A]">
            DIGITAL TRAINING SYSTEM
          </div>
          <span className="mt-0.5 px-2 py-0.5 rounded bg-[#1E3A8A] text-white text-[9px] font-mono-tech font-bold">
            DTLAB-201N
          </span>
        </div>

        {/* LOGIC INDICATORS */}
        <div className="border border-slate-500/70 bg-slate-200/70 rounded px-3 py-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-slate-800 uppercase">
              LOGIC INDICATORS (LED 0 – 8)
            </span>
            <span className="text-[9px] font-mono-tech text-slate-600">
              Sáng = 1 (H) | Tắt = 0 (L)
            </span>
          </div>
          <div className="grid grid-cols-9 gap-1.5 pt-2 pb-0.5 justify-items-center">
            {Array.from({ length: 9 }, (_, i) => {
              const ledId = `LED${i}`;
              const isOn = mainPower && !!dtlabLeds[ledId];
              return (
                <div key={ledId} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-4 h-4 rounded-full border-2 transition-all ${
                      isOn
                        ? 'bg-emerald-400 border-emerald-700 shadow-[0_0_10px_rgba(16,185,129,0.95)]'
                        : 'bg-slate-700 border-slate-900'
                    }`}
                    title={`${ledId}: ${isOn ? '1 (HIGH)' : '0 (LOW)'}`}
                  />
                  <TerminalJack
                    id={`dtlab:${ledId}`}
                    label={`${i}`}
                    color="green"
                    size="sm"
                    labelPos="bottom"
                    shorted={shortedTerminals.has(`dtlab:${ledId}`)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Body: Module Slot (Left/Center) + Switches & Power (Right) */}
      <div className="flex flex-1 gap-2 min-h-0">
        {/* Center Module Slot */}
        <div className="relative flex-1 rounded-lg border-2 border-slate-600 bg-slate-300/70 p-2 flex items-center justify-center shadow-inner">
          <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-600" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-600" />
          <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-600" />
          <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-600" />
          {children}
        </div>

        {/* Right Control Column: Power + LS1..LS12 + DS1/DS2 */}
        <div className="w-[238px] flex flex-col justify-between gap-1.5">
          {/* DC Power */}
          <div className="rounded border border-slate-600 bg-slate-200/70 px-2 py-1.5 flex flex-col gap-1.5">
            <div className="text-[9px] font-extrabold text-slate-800 border-b border-slate-400 text-center pb-0.5">
              DC POWER SUPPLY
            </div>
            <div className="flex items-center justify-around pt-2 pb-0.5">
              <TerminalJack id="dtlab:+5V" label="+5V" color="red" size="sm" shorted={shortedTerminals.has('dtlab:+5V')} />
              <TerminalJack id="dtlab:+12V" label="+12V" color="red" size="sm" shorted={shortedTerminals.has('dtlab:+12V')} />
              <TerminalJack id="dtlab:-5V" label="-5V" color="blue" size="sm" shorted={shortedTerminals.has('dtlab:-5V')} />
              <TerminalJack id="dtlab:GND1" label="GND" color="black" size="sm" shorted={shortedTerminals.has('dtlab:GND1')} />
              <TerminalJack id="dtlab:GND2" label="GND" color="black" size="sm" shorted={shortedTerminals.has('dtlab:GND2')} />
            </div>
          </div>

          {/* DATA & SWITCHES LS1..LS12 */}
          <div className="rounded border border-slate-600 bg-slate-200/70 px-2 py-1.5 flex-1 flex flex-col justify-between">
            <div className="text-[9px] font-extrabold text-slate-800 border-b border-slate-400 text-center pb-0.5">
              DATA &amp; SWITCHES (LS1 – LS12)
            </div>
            <div className="grid grid-cols-4 gap-x-1.5 gap-y-2 py-1 justify-items-center">
              {Array.from({ length: 12 }, (_, idx) => {
                const key = `LS${idx + 1}`;
                const val = dtlab.switches[key] ?? 0;
                return (
                  <div key={key} className="flex flex-col items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDtlabSwitch(key);
                      }}
                      className={`w-11 py-0.5 rounded border text-[9px] font-mono-tech font-bold cursor-pointer transition-colors ${
                        val === 1
                          ? 'bg-emerald-600 text-white border-emerald-800 shadow-xs'
                          : 'bg-slate-100 text-slate-700 border-slate-400 hover:bg-white'
                      }`}
                    >
                      {key}:{val}
                    </button>
                    <TerminalJack
                      id={`dtlab:${key}`}
                      color={val === 1 ? 'red' : 'neutral'}
                      size="sm"
                      labelPos="none"
                      shorted={shortedTerminals.has(`dtlab:${key}`)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* DEBOUNCE / PULSE SWITCHES DS1 & DS2 */}
          <div className="rounded border border-slate-600 bg-slate-200/70 px-2 py-1.5 flex flex-col gap-1.5">
            <div className="text-[9px] font-extrabold text-slate-800 border-b border-slate-400 text-center pb-0.5">
              DEBOUNCE / PULSE SWITCHES
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['ds1', 'ds2'] as const).map((k) => {
                const label = k.toUpperCase();
                const val = dtlab[k];
                return (
                  <div key={k} className="flex flex-col items-center gap-1 bg-slate-300/60 p-1 rounded border border-slate-400">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDtlabDs(k, val === 1 ? 0 : 1);
                        }}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono-tech font-bold border cursor-pointer ${
                          val === 1
                            ? 'bg-amber-500 text-slate-950 border-amber-700'
                            : 'bg-white text-slate-800 border-slate-400'
                        }`}
                      >
                        {label}:{val}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClockPulse(k);
                        }}
                        title={`Phát 1 xung nhịp ${label} (↑)`}
                        className="px-1.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[9px] font-bold cursor-pointer"
                      >
                        Xung ↑
                      </button>
                    </div>
                    <TerminalJack
                      id={`dtlab:${label}`}
                      color="yellow"
                      size="sm"
                      labelPos="none"
                      shorted={shortedTerminals.has(`dtlab:${label}`)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
