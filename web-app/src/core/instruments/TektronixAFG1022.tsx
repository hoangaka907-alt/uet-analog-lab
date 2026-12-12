import React, { useMemo, useState } from 'react';
import type { WaveformType } from '../../types/lab';
import { RotaryKnob } from '../components/RotaryKnob';
import { TerminalJack } from '../components/TerminalJack';
import { useLabStore } from '../state/useLabStore';

const WAVEFORMS: { id: WaveformType; label: string; path: string }[] = [
  { id: 'sine', label: 'Sine', path: 'M2 8 Q5.5 1 9 8 T16 8' },
  { id: 'square', label: 'Square', path: 'M2 11 V4 H9 V11 H16 V4' },
  { id: 'ramp', label: 'Ramp', path: 'M2 11 L9 4 L9 11 L16 4' },
  { id: 'pulse', label: 'Pulse', path: 'M2 11 H5 V4 H8 V11 H16' },
  { id: 'arb', label: 'Arb', path: 'M2 8 L5 8 L7 3 L10 12 L12 6 L16 8' },
  { id: 'noise', label: 'Noise', path: 'M2 8 L4 4 L6 11 L8 5 L10 10 L12 3 L14 11 L16 7' },
];

function formatFreqHz(hz: number): string {
  if (hz >= 1e6) return `${(hz / 1e6).toFixed(3)} MHz`;
  if (hz >= 1e3) return `${(hz / 1e3).toFixed(3)} kHz`;
  return `${hz.toFixed(1)} Hz`;
}

export const TektronixAFG1022: React.FC<{ shortedTerminals: Set<string> }> = ({ shortedTerminals }) => {
  const afg = useLabStore((s) => s.afg);
  const mainPower = useLabStore((s) => s.mainPower);
  const setAfg = useLabStore((s) => s.setAfg);

  const [entryBuffer, setEntryBuffer] = useState<string>('');

  const activeChKey = afg.activeChannel === 1 ? 'ch1' : 'ch2';
  const ch = afg[activeChKey];
  const isPowered = mainPower && afg.powerOn;

  const updateActiveCh = (patch: Partial<typeof ch>) => {
    setAfg((prev) => ({
      ...prev,
      [activeChKey]: { ...prev[activeChKey], ...patch },
    }));
  };

  const commitEntry = (multiplier: number) => {
    const num = parseFloat(entryBuffer);
    setEntryBuffer('');
    if (Number.isNaN(num)) return;
    const val = num * multiplier;
    if (afg.selectedParam === 'freq') {
      updateActiveCh({ frequency: Math.max(0.1, Math.min(25_000_000, Math.abs(val))) });
    } else if (afg.selectedParam === 'ampl') {
      updateActiveCh({ amplitudeVpp: Math.max(0.01, Math.min(20, Math.abs(val))) });
    } else if (afg.selectedParam === 'offset') {
      updateActiveCh({ offsetV: Math.max(-10, Math.min(10, val)) });
    } else if (afg.selectedParam === 'phase') {
      updateActiveCh({ phaseDeg: Math.max(-180, Math.min(180, val)) });
    } else if (afg.selectedParam === 'duty') {
      updateActiveCh({ dutyCyclePct: Math.max(5, Math.min(95, Math.abs(val))) });
    }
  };

  const handleKeyPress = (key: string) => {
    if (!isPowered) return;
    if (key === '+/-') {
      setEntryBuffer((prev) => (prev.startsWith('-') ? prev.slice(1) : prev ? `-${prev}` : '-'));
      return;
    }
    if (key === '.' && entryBuffer.includes('.')) return;
    setEntryBuffer((prev) => (prev.length < 10 ? prev + key : prev));
  };

  const handleBackspace = () => {
    setEntryBuffer((prev) => prev.slice(0, -1));
  };

  const softkeys = useMemo(() => {
    if (entryBuffer.length > 0) {
      if (afg.selectedParam === 'freq') {
        return [
          { label: 'MHz', action: () => commitEntry(1e6) },
          { label: 'kHz', action: () => commitEntry(1e3) },
          { label: 'Hz', action: () => commitEntry(1) },
          { label: 'mHz', action: () => commitEntry(1e-3) },
          { label: 'Cancel', action: () => setEntryBuffer('') },
        ];
      }
      if (afg.selectedParam === 'ampl' || afg.selectedParam === 'offset') {
        return [
          { label: afg.selectedParam === 'ampl' ? 'Vpp' : 'V', action: () => commitEntry(1) },
          { label: afg.selectedParam === 'ampl' ? 'mVpp' : 'mV', action: () => commitEntry(1e-3) },
          { label: 'Vrms', action: () => commitEntry(2 * Math.SQRT2) },
          { label: 'Apply', action: () => commitEntry(1) },
          { label: 'Cancel', action: () => setEntryBuffer('') },
        ];
      }
      return [
        { label: afg.selectedParam === 'phase' ? 'Deg (°)' : 'Duty (%)', action: () => commitEntry(1) },
        { label: 'Apply', action: () => commitEntry(1) },
        { label: '0', action: () => { setEntryBuffer(''); updateActiveCh(afg.selectedParam === 'phase' ? { phaseDeg: 0 } : { dutyCyclePct: 50 }); } },
        { label: 'BKSP', action: handleBackspace },
        { label: 'Cancel', action: () => setEntryBuffer('') },
      ];
    }

    return [
      {
        label: 'Freq',
        active: afg.selectedParam === 'freq',
        action: () => setAfg((p) => ({ ...p, selectedParam: 'freq' })),
      },
      {
        label: 'Ampl',
        active: afg.selectedParam === 'ampl',
        action: () => setAfg((p) => ({ ...p, selectedParam: 'ampl' })),
      },
      {
        label: 'Offset',
        active: afg.selectedParam === 'offset',
        action: () => setAfg((p) => ({ ...p, selectedParam: 'offset' })),
      },
      {
        label: ch.waveform === 'square' || ch.waveform === 'pulse' ? 'Duty' : 'Phase',
        active: afg.selectedParam === 'phase' || afg.selectedParam === 'duty',
        action: () =>
          setAfg((p) => ({
            ...p,
            selectedParam: ch.waveform === 'square' || ch.waveform === 'pulse' ? 'duty' : 'phase',
          })),
      },
      {
        label: ch.loadImpedance === 'HighZ' ? 'High-Z' : '50 Ω',
        active: false,
        action: () =>
          updateActiveCh({ loadImpedance: ch.loadImpedance === 'HighZ' ? '50Ohm' : 'HighZ' }),
      },
    ];
  }, [entryBuffer, afg.selectedParam, ch.waveform, ch.loadImpedance]);

  const currentParamVal =
    afg.selectedParam === 'freq'
      ? ch.frequency
      : afg.selectedParam === 'ampl'
        ? ch.amplitudeVpp
        : afg.selectedParam === 'offset'
          ? ch.offsetV
          : afg.selectedParam === 'phase'
            ? ch.phaseDeg
            : ch.dutyCyclePct;

  const activeWfObj = WAVEFORMS.find((w) => w.id === ch.waveform) ?? WAVEFORMS[0];

  return (
    <div
      className="rounded-xl border-2 border-[#4B5563] bg-[#E5E7EB] p-2.5 shadow-lg flex flex-col gap-1.5 select-none"
      style={{ width: 620, height: 244 }}
    >
      {/* Top Bezel */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-[15px] tracking-tight text-[#003366]">Tektronix</span>
          <span className="text-[11px] font-bold text-slate-700">AFG1022</span>
          <span className="text-[9px] uppercase text-slate-500">Arbitrary Function Generator</span>
        </div>
        <span className="px-1.5 py-0.5 rounded bg-[#003366] text-white text-[8.5px] font-mono-tech font-bold">
          25MHz | 125MS/s
        </span>
      </div>

      {/* Main Body */}
      <div className="flex flex-1 gap-2 min-h-0">
        {/* Left: Screen + 5 Softkeys + Bottom Waveform Buttons */}
        <div className="flex flex-col flex-1 gap-1.5 min-w-0">
          <div className="flex flex-1 gap-1 min-h-0">
            {/* Screen */}
            <div className="flex-1 rounded-lg bg-[#090D16] border-2 border-slate-700 p-1.5 flex flex-col justify-between text-slate-100 relative overflow-hidden">
              {isPowered ? (
                <>
                  {/* Screen Header */}
                  <div className="flex items-center justify-between text-[8.5px] font-mono-tech border-b border-slate-800 pb-0.5">
                    <span
                      className={`px-1.5 rounded font-bold ${
                        afg.activeChannel === 1
                          ? 'bg-yellow-400 text-slate-950'
                          : 'bg-sky-400 text-slate-950'
                      }`}
                    >
                      CH{afg.activeChannel} {ch.waveform.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="px-1 rounded bg-slate-800 text-slate-300">
                        {ch.loadImpedance === 'HighZ' ? 'HighZ' : '50Ω'}
                      </span>
                      {ch.modulation !== 'OFF' && (
                        <span className="px-1 rounded bg-purple-600 text-white font-bold">
                          {ch.modulation}
                        </span>
                      )}
                      <span
                        className={`px-1 rounded font-bold ${
                          ch.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {ch.enabled ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  </div>

                  {/* Screen Center: Params + Mini Waveform Preview + On-screen Softkey labels */}
                  <div className="flex flex-1 gap-1.5 pt-1 min-h-0">
                    <div className="flex-1 flex flex-col justify-between font-mono-tech">
                      {entryBuffer.length > 0 ? (
                        <div className="rounded bg-sky-950 border border-sky-400 p-1.5 my-auto">
                          <div className="text-[8px] text-sky-300 uppercase">
                            Nhập {afg.selectedParam} (chọn đơn vị bên phải):
                          </div>
                          <div className="text-base font-bold text-white tracking-wider">
                            {entryBuffer}_
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1 text-[9px]">
                          <div
                            className={`rounded px-1.5 py-0.5 border ${
                              afg.selectedParam === 'freq'
                                ? 'bg-sky-900/70 border-sky-400'
                                : 'bg-slate-800/60 border-slate-700'
                            }`}
                          >
                            <div className="text-[7px] text-slate-400">FREQ</div>
                            <div className="font-bold text-sky-300 truncate">{formatFreqHz(ch.frequency)}</div>
                          </div>
                          <div
                            className={`rounded px-1.5 py-0.5 border ${
                              afg.selectedParam === 'ampl'
                                ? 'bg-sky-900/70 border-sky-400'
                                : 'bg-slate-800/60 border-slate-700'
                            }`}
                          >
                            <div className="text-[7px] text-slate-400">AMPL</div>
                            <div className="font-bold text-amber-300">{ch.amplitudeVpp.toFixed(2)} Vpp</div>
                          </div>
                          <div
                            className={`rounded px-1.5 py-0.5 border ${
                              afg.selectedParam === 'offset'
                                ? 'bg-sky-900/70 border-sky-400'
                                : 'bg-slate-800/60 border-slate-700'
                            }`}
                          >
                            <div className="text-[7px] text-slate-400">OFFSET</div>
                            <div className="font-bold text-emerald-300">{ch.offsetV.toFixed(2)} V</div>
                          </div>
                          <div
                            className={`rounded px-1.5 py-0.5 border ${
                              afg.selectedParam === 'phase' || afg.selectedParam === 'duty'
                                ? 'bg-sky-900/70 border-sky-400'
                                : 'bg-slate-800/60 border-slate-700'
                            }`}
                          >
                            <div className="text-[7px] text-slate-400">
                              {ch.waveform === 'square' || ch.waveform === 'pulse' ? 'DUTY' : 'PHASE'}
                            </div>
                            <div className="font-bold text-pink-300">
                              {ch.waveform === 'square' || ch.waveform === 'pulse'
                                ? `${ch.dutyCyclePct.toFixed(0)}%`
                                : `${ch.phaseDeg.toFixed(0)}°`}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Mini Waveform SVG Preview */}
                      <div className="flex items-center justify-between px-1 pt-0.5 text-[7.5px] text-slate-400">
                        <span>Hi:{(ch.offsetV + ch.amplitudeVpp / 2).toFixed(2)}V</span>
                        <svg viewBox="0 0 18 14" className="w-8 h-3.5 stroke-yellow-400 fill-none" strokeWidth="1.5">
                          <path d={activeWfObj.path} />
                        </svg>
                        <span>Lo:{(ch.offsetV - ch.amplitudeVpp / 2).toFixed(2)}V</span>
                      </div>
                    </div>

                    {/* Right On-Screen Softkey Labels */}
                    <div className="w-[46px] flex flex-col justify-between gap-0.5 border-l border-slate-700 pl-1">
                      {softkeys.map((sk, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={sk.action}
                          className={`rounded px-1 py-0.5 text-[7.5px] font-mono-tech font-bold text-center cursor-pointer truncate ${
                            entryBuffer.length > 0
                              ? 'bg-amber-500/90 text-slate-950 hover:bg-amber-400'
                              : 'active' in sk && sk.active
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {sk.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="m-auto text-xs font-mono-tech text-slate-500">STANDBY</div>
              )}
            </div>

            {/* 5 Physical Softkeys beside Screen */}
            <div className="w-5 flex flex-col justify-between py-2">
              {softkeys.map((sk, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={sk.action}
                  title={sk.label}
                  className="w-5 h-4 rounded-xs bg-slate-200 hover:bg-sky-200 border border-slate-500 shadow-xs cursor-pointer"
                />
              ))}
            </div>
          </div>

          {/* Bottom Row: Green Power + 6 Waveform Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAfg((p) => ({ ...p, powerOn: !p.powerOn }))}
              title="Công tắc nguồn AFG1022"
              className={`w-9 h-7 rounded-md border text-[8.5px] font-extrabold cursor-pointer transition-colors ${
                afg.powerOn
                  ? 'bg-emerald-400 border-emerald-600 text-emerald-950 shadow-xs'
                  : 'bg-slate-300 border-slate-500 text-slate-700'
              }`}
            >
              PWR
            </button>
            <div className="grid grid-cols-6 gap-1 flex-1">
              {WAVEFORMS.map((wf) => (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => updateActiveCh({ waveform: wf.id })}
                  className={`flex flex-col items-center justify-center py-0.5 rounded border cursor-pointer transition-colors ${
                    ch.waveform === wf.id
                      ? 'bg-[#003366] text-white border-[#002244]'
                      : 'bg-slate-200 text-slate-800 border-slate-400 hover:bg-white'
                  }`}
                >
                  <span className="text-[7px] font-bold leading-none">{wf.label}</span>
                  <svg
                    viewBox="0 0 18 14"
                    className={`w-4 h-3 fill-none ${ch.waveform === wf.id ? 'stroke-yellow-300' : 'stroke-slate-700'}`}
                    strokeWidth="1.5"
                  >
                    <path d={wf.path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Numeric Keypad + White Rotary Knob + Channel/Output Controls */}
        <div className="w-[264px] flex flex-col justify-between bg-[#D1D5DB] rounded-lg p-1.5 border border-slate-400 gap-1">
          {/* Top Half: Numeric Keypad (Left) + Rotary Knob & Arrows (Center) + Utility Col (Right) */}
          <div className="grid grid-cols-[1.15fr_0.95fr_0.65fr] gap-1.5 items-center">
            {/* Numeric Keypad 0-9 . +/- */}
            <div className="grid grid-cols-3 gap-1">
              {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '+/-'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeyPress(k)}
                  className="py-0.5 rounded-sm bg-slate-800 hover:bg-slate-700 text-white text-[9px] font-mono-tech font-bold border border-slate-950 shadow-xs cursor-pointer"
                >
                  {k}
                </button>
              ))}
            </div>

            {/* White Rotary Knob + Arrows / BKSP */}
            <div className="flex flex-col items-center justify-between gap-1">
              <RotaryKnob
                size="lg"
                capColor="#FFFFFF"
                value={currentParamVal}
                min={
                  afg.selectedParam === 'freq'
                    ? 10
                    : afg.selectedParam === 'ampl'
                      ? 0.05
                      : afg.selectedParam === 'offset'
                        ? -10
                        : afg.selectedParam === 'phase'
                          ? -180
                          : 5
                }
                max={
                  afg.selectedParam === 'freq'
                    ? 2000000
                    : afg.selectedParam === 'ampl'
                      ? 20
                      : afg.selectedParam === 'offset'
                        ? 10
                        : afg.selectedParam === 'phase'
                          ? 180
                          : 95
                }
                step={afg.selectedParam === 'freq' ? 100 : afg.selectedParam === 'ampl' || afg.selectedParam === 'offset' ? 0.1 : 5}
                formatValue={(v) =>
                  afg.selectedParam === 'freq'
                    ? formatFreqHz(v)
                    : afg.selectedParam === 'ampl'
                      ? `${v.toFixed(2)}Vpp`
                      : afg.selectedParam === 'offset'
                        ? `${v.toFixed(2)}V`
                        : afg.selectedParam === 'phase'
                          ? `${v.toFixed(0)}°`
                          : `${v.toFixed(0)}%`
                }
                onChange={(v) => {
                  if (afg.selectedParam === 'freq') updateActiveCh({ frequency: v });
                  else if (afg.selectedParam === 'ampl') updateActiveCh({ amplitudeVpp: v });
                  else if (afg.selectedParam === 'offset') updateActiveCh({ offsetV: v });
                  else if (afg.selectedParam === 'phase') updateActiveCh({ phaseDeg: v });
                  else updateActiveCh({ dutyCyclePct: v });
                }}
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleBackspace}
                  title="Xóa lùi (BKSP)"
                  className="px-1.5 py-0.5 rounded bg-slate-200 hover:bg-white border border-slate-500 text-[8px] font-bold text-slate-800 cursor-pointer"
                >
                  ◀ BKSP
                </button>
                <button
                  type="button"
                  onClick={() => entryBuffer && commitEntry(1)}
                  title="Xác nhận giá trị"
                  className="px-1.5 py-0.5 rounded bg-slate-200 hover:bg-white border border-slate-500 text-[8px] font-bold text-slate-800 cursor-pointer"
                >
                  ▶
                </button>
              </div>
            </div>

            {/* Right Column: Inter CH, Utility, Help */}
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() =>
                  setAfg((p) => ({
                    ...p,
                    ch2: { ...p.ch1, enabled: p.ch2.enabled },
                  }))
                }
                title="Sao chép thông số CH1 sang CH2"
                className="py-1 rounded bg-slate-200 hover:bg-white border border-slate-400 text-[7.5px] font-bold text-slate-800 cursor-pointer"
              >
                Inter CH
              </button>
              <button
                type="button"
                onClick={() =>
                  updateActiveCh({ loadImpedance: ch.loadImpedance === 'HighZ' ? '50Ohm' : 'HighZ' })
                }
                title="Đổi trở kháng tải High-Z / 50Ω"
                className="py-1 rounded bg-slate-200 hover:bg-white border border-slate-400 text-[7.5px] font-bold text-slate-800 cursor-pointer"
              >
                Utility
              </button>
              <button
                type="button"
                onClick={() =>
                  updateActiveCh({ frequency: 1000, amplitudeVpp: 2, offsetV: 0, phaseDeg: 0, dutyCyclePct: 50, modulation: 'OFF' })
                }
                title="Đặt lại kênh về 1kHz, 2Vpp"
                className="py-1 rounded bg-slate-200 hover:bg-white border border-slate-400 text-[7.5px] font-bold text-slate-800 cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Bottom Half: Ch1/2, Both, Mod (Left) + Out1 & Out2 BNCs (Right) */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-400">
            <div className="grid grid-cols-3 gap-1 w-[112px]">
              <button
                type="button"
                onClick={() => setAfg((p) => ({ ...p, activeChannel: p.activeChannel === 1 ? 2 : 1 }))}
                className="py-1 rounded bg-slate-200 hover:bg-white border border-slate-500 text-[8px] font-bold text-slate-800 cursor-pointer"
              >
                Ch1/2
              </button>
              <button
                type="button"
                onClick={() =>
                  setAfg((p) => {
                    const next = !(p.ch1.enabled && p.ch2.enabled);
                    return {
                      ...p,
                      ch1: { ...p.ch1, enabled: next },
                      ch2: { ...p.ch2, enabled: next },
                    };
                  })
                }
                className={`py-1 rounded border text-[8px] font-bold cursor-pointer ${
                  afg.ch1.enabled && afg.ch2.enabled
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-slate-200 text-slate-800 border-slate-500 hover:bg-white'
                }`}
              >
                Both
              </button>
              <button
                type="button"
                onClick={() =>
                  updateActiveCh({
                    modulation: ch.modulation === 'OFF' ? 'AM' : ch.modulation === 'AM' ? 'FM' : 'OFF',
                  })
                }
                className={`py-1 rounded border text-[8px] font-bold cursor-pointer ${
                  ch.modulation !== 'OFF'
                    ? 'bg-purple-600 text-white border-purple-800'
                    : 'bg-slate-200 text-slate-800 border-slate-500 hover:bg-white'
                }`}
              >
                Mod
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setAfg((p) => ({ ...p, ch1: { ...p.ch1, enabled: !p.ch1.enabled } }))}
                  className={`px-2 py-0.5 rounded text-[8px] font-bold border cursor-pointer transition-all ${
                    afg.ch1.enabled && isPowered
                      ? 'bg-yellow-400 text-slate-950 border-yellow-600 shadow-[0_0_8px_rgba(250,204,21,0.85)]'
                      : 'bg-slate-200 text-slate-600 border-slate-400'
                  }`}
                >
                  On/Off Out1
                </button>
                <TerminalJack id="afg:OUT1" kind="bnc" color="yellow" shorted={shortedTerminals.has('afg:OUT1')} />
              </div>

              <div className="flex flex-col items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setAfg((p) => ({ ...p, ch2: { ...p.ch2, enabled: !p.ch2.enabled } }))}
                  className={`px-2 py-0.5 rounded text-[8px] font-bold border cursor-pointer transition-all ${
                    afg.ch2.enabled && isPowered
                      ? 'bg-sky-400 text-slate-950 border-sky-600 shadow-[0_0_8px_rgba(56,189,248,0.85)]'
                      : 'bg-slate-200 text-slate-600 border-slate-400'
                  }`}
                >
                  On/Off Out2
                </button>
                <TerminalJack id="afg:OUT2" kind="bnc" color="blue" shorted={shortedTerminals.has('afg:OUT2')} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
