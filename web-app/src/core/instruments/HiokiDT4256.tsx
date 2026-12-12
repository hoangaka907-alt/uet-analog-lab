import React, { useRef } from 'react';
import { Minimize2, Maximize2, Move, Sun } from 'lucide-react';
import type { DMMMode } from '../../types/lab';
import { TerminalJack } from '../components/TerminalJack';
import { useLabStore } from '../state/useLabStore';

interface DialPosition {
  id: DMMMode;
  label: string;
  angleDeg: number; // 0 = 12 o'clock, positive clockwise
  title: string;
}

// Exact 12-position Hioki DT4256 rotary dial layout (matching real photo clockwise from 8 o'clock)
const DIAL_POSITIONS: DialPosition[] = [
  { id: 'OFF', label: 'OFF', angleDeg: -108, title: 'Tắt nguồn (OFF)' },
  { id: 'ACV', label: '~V', angleDeg: -82, title: 'Đo điện áp xoay chiều (AC V)' },
  { id: 'DCV', label: '⎓V', angleDeg: -56, title: 'Đo điện áp một chiều (DC V)' },
  { id: 'AUTOV', label: 'AUTO', angleDeg: -30, title: 'Tự động nhận diện AC/DC V' },
  { id: 'CONT', label: '🔊', angleDeg: -4, title: 'Đo thông mạch (Continuity)' },
  { id: 'OHM', label: 'Ω', angleDeg: 22, title: 'Đo điện trở (Ω)' },
  { id: 'CAP', label: '⊣⊢', angleDeg: 46, title: 'Đo điện dung tụ (Capacitance)' },
  { id: 'DIODE', label: '▸|', angleDeg: 70, title: 'Kiểm tra Diode' },
  { id: 'CLAMP', label: '⏣', angleDeg: 94, title: 'Đo dòng kìm ngoài (~A Clamp)' },
  { id: 'DCA', label: '⎓A', angleDeg: 118, title: 'Đo dòng một chiều (DC A / mA / µA)' },
  { id: 'ACA', label: '~A', angleDeg: 142, title: 'Đo dòng xoay chiều (AC A)' },
  { id: 'NCV', label: 'NCV', angleDeg: 165, title: 'Dò điện áp không tiếp xúc (Voltage Detect)' },
];

interface Props {
  hiokiDisplay: { value: string; unit: string; modeLabel: string };
}

export const HiokiDT4256: React.FC<Props> = ({ hiokiDisplay }) => {
  const dmm = useLabStore((s) => s.dmm);
  const hiokiPos = useLabStore((s) => s.hiokiPos);
  const hiokiMinimized = useLabStore((s) => s.hiokiMinimized);
  const zoom = useLabStore((s) => s.viewTransform.zoom);
  const setDmm = useLabStore((s) => s.setDmm);
  const setDmmMode = useLabStore((s) => s.setDmmMode);
  const setHiokiPos = useLabStore((s) => s.setHiokiPos);
  const setHiokiMinimized = useLabStore((s) => s.setHiokiMinimized);

  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, posX: 0, posY: 0 });

  const handleDragStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      posX: hiokiPos.x,
      posY: hiokiPos.y,
    };

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - dragStartRef.current.mouseX) / zoom;
      const dy = (ev.clientY - dragStartRef.current.mouseY) / zoom;
      setHiokiPos({
        x: dragStartRef.current.posX + dx,
        y: dragStartRef.current.posY + dy,
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const activeIdx = Math.max(
    0,
    DIAL_POSITIONS.findIndex((p) => p.id === dmm.mode)
  );
  const activePos = DIAL_POSITIONS[activeIdx] ?? DIAL_POSITIONS[0];

  const handleDialWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const dir = e.deltaY > 0 ? 1 : -1;
    const nextIdx = Math.max(0, Math.min(DIAL_POSITIONS.length - 1, activeIdx + dir));
    setDmmMode(DIAL_POSITIONS[nextIdx].id);
  };

  const cycleMaxMin = () => {
    setDmm((prev) => ({
      ...prev,
      maxMinMode:
        prev.maxMinMode === 'MAX'
          ? 'MIN'
          : prev.maxMinMode === 'MIN'
            ? 'OFF'
            : 'MAX',
    }));
  };

  const toggleRel = () => {
    const num = Number.parseFloat(hiokiDisplay.value);
    setDmm((prev) => ({
      ...prev,
      relOn: !prev.relOn,
      relOffset: !prev.relOn && Number.isFinite(num) ? num : 0,
    }));
  };

  // Compute bargraph segments (0..20)
  const numericVal = Math.abs(Number.parseFloat(hiokiDisplay.value) || 0);
  const barSegments =
    dmm.mode === 'OFF' ? 0 : Math.min(20, Math.round((numericVal / 15) * 20));

  if (hiokiMinimized) {
    return (
      <div
        style={{ left: hiokiPos.x, top: hiokiPos.y }}
        className="absolute z-40 rounded-xl bg-[#2759C4] border-2 border-[#193B87] p-2 shadow-xl flex items-center gap-2 text-white select-none"
      >
        <div onPointerDown={handleDragStart} className="cursor-move p-1 hover:bg-blue-700 rounded">
          <Move className="w-3.5 h-3.5" />
        </div>
        <span className="text-xs font-extrabold tracking-wide">HIOKI DT4256</span>
        <span className="font-lcd text-sm bg-[#92A18E] text-slate-900 px-1.5 py-0.5 rounded font-bold">
          {dmm.mode === 'OFF' ? 'OFF' : `${hiokiDisplay.value} ${hiokiDisplay.unit}`}
        </span>
        <button
          type="button"
          onClick={() => setHiokiMinimized(false)}
          className="p-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
          title="Mở rộng Hioki DT4256"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const shortTerm = (t: string | null) => {
    if (!t) return '—';
    const parts = t.split(':');
    return parts[parts.length - 1];
  };

  return (
    <div
      style={{ left: hiokiPos.x, top: hiokiPos.y, width: 248 }}
      className="absolute z-40 select-none"
    >
      {/* Sculpted Cobalt-Blue Protective Rubber Holster (matching real Hioki DT4256) */}
      <div
        className="relative rounded-[22px] p-[9px] shadow-[0_18px_36px_rgba(0,0,0,0.55),inset_0_2px_2px_rgba(255,255,255,0.28)] border-2 border-[#1A3F93]"
        style={{
          background:
            'linear-gradient(155deg, #3B73E0 0%, #2758C2 48%, #1C449C 100%)',
        }}
      >
        {/* Top corner rubber holster bumper ears */}
        <span className="pointer-events-none absolute -top-1.5 left-2.5 w-6 h-3 rounded-t-lg bg-[#2E62CE] border-t border-x border-[#1A3F93]" />
        <span className="pointer-events-none absolute -top-1.5 right-2.5 w-6 h-3 rounded-t-lg bg-[#2E62CE] border-t border-x border-[#1A3F93]" />

        {/* Inner Matte Dark-Charcoal Faceplate */}
        <div
          className="rounded-[15px] px-2.5 pt-2 pb-2.5 flex flex-col gap-2 text-slate-100 border border-slate-900 shadow-[inset_0_1px_2px_rgba(255,255,255,0.08)]"
          style={{
            background: 'linear-gradient(180deg, #2C3037 0%, #21242A 60%, #1A1D22 100%)',
          }}
        >
          {/* Glossy Black Display Bezel (Draggable Header + LCD) */}
          <div className="rounded-xl bg-[#0F1115] border border-slate-700/80 px-2 pt-1.5 pb-1 shadow-inner">
            {/* Top Bar: HIOKI Brand + Drag + Minimize */}
            <div
              onPointerDown={handleDragStart}
              className="flex items-center justify-between cursor-move pb-1"
              title="Kéo để di chuyển đồng hồ Hioki DT4256"
            >
              <Move className="w-3 h-3 text-slate-500" />
              <span className="font-black text-[15px] tracking-[0.22em] text-slate-100 leading-none">
                HIOKI
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHiokiMinimized(true);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
                title="Thu gọn"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Dual-Display Monochrome LCD Screen */}
            <div
              className={`rounded-md border-2 border-[#080A0D] px-2 py-1.5 h-[72px] flex flex-col justify-between transition-all shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)] ${
                dmm.mode === 'OFF'
                  ? 'bg-[#6A736A]'
                  : dmm.backlight
                    ? 'bg-[#D3EFE4] shadow-[inset_0_0_12px_rgba(167,243,208,0.85),0_0_10px_rgba(110,231,183,0.45)]'
                    : 'bg-[#94A48E]'
              }`}
            >
              {/* Top LCD Annunciators */}
              <div className="flex items-center justify-between text-[8px] font-extrabold text-[#151D17] leading-none">
                <div className="flex items-center gap-1">
                  {dmm.mode !== 'OFF' && !dmm.manualRange && <span>AUTO</span>}
                  {dmm.hold && (
                    <span className="bg-[#151D17] text-[#B8CBB2] px-1 rounded-[2px]">HOLD</span>
                  )}
                  {dmm.filterOn && dmm.mode !== 'OFF' && (
                    <span className="border border-[#151D17] px-0.5 rounded-[2px]">LPF</span>
                  )}
                  {dmm.relOn && dmm.mode !== 'OFF' && <span>REL Δ</span>}
                  {dmm.maxMinMode && dmm.maxMinMode !== 'OFF' && dmm.mode !== 'OFF' && (
                    <span>{dmm.maxMinMode}</span>
                  )}
                </div>
                <span className="font-mono-tech text-[8px]">
                  {dmm.mode !== 'OFF' ? hiokiDisplay.modeLabel : ''}
                </span>
              </div>

              {/* Main 4-Digit LCD Readout */}
              <div className="flex items-baseline justify-end gap-1 text-[#111913]">
                <span className="font-lcd text-[28px] font-bold leading-none tracking-wider">
                  {hiokiDisplay.value}
                </span>
                <span className="font-mono-tech text-[11px] font-extrabold min-w-[20px]">
                  {hiokiDisplay.unit}
                </span>
              </div>

              {/* Bottom 20-Segment Analog Bargraph */}
              <div className="flex items-end gap-[2px] h-1.5 opacity-80">
                {Array.from({ length: 20 }, (_, i) => (
                  <span
                    key={i}
                    className={`flex-1 rounded-[0.5px] ${
                      i < barSegments
                        ? 'bg-[#141D16] h-full'
                        : dmm.mode !== 'OFF'
                          ? 'bg-[#141D16]/15 h-[2px]'
                          : 'bg-transparent h-[2px]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Bezel bottom secondary labels (matching photo: AUTO | MAX/MIN | REL) */}
            <div className="grid grid-cols-4 text-center pt-1 text-[7.5px] font-bold tracking-wider text-slate-300">
              <span>AUTO</span>
              <span className="text-slate-500">REC</span>
              <button
                type="button"
                onClick={toggleRel}
                className={`cursor-pointer hover:text-white ${dmm.relOn ? 'text-amber-300' : 'text-slate-300'}`}
                title="Bật/tắt chế độ đo tương đối (REL Δ)"
              >
                REL
              </button>
              <span className="text-slate-500">MANU</span>
            </div>
          </div>

          {/* 4 Physical Tactile Function Buttons (HOLD purple, MAX/MIN, FILTER, RANGE) */}
          <div className="grid grid-cols-4 gap-1.5 px-0.5">
            <button
              type="button"
              onClick={() =>
                setDmm((prev) => ({
                  ...prev,
                  hold: !prev.hold,
                  heldDisplay: !prev.hold ? hiokiDisplay.value : null,
                }))
              }
              className={`h-6 rounded-[6px] text-[8.5px] font-extrabold tracking-wide border cursor-pointer shadow-[0_2px_0_rgba(0,0,0,0.55)] active:translate-y-[1px] ${
                dmm.hold
                  ? 'bg-[#A855F7] text-white border-purple-300 ring-1 ring-purple-300'
                  : 'bg-[#8E44AD] hover:bg-[#9B59B6] text-white border-[#5B2C6F]'
              }`}
              title="Giữ giá trị đo (Data HOLD)"
            >
              HOLD
            </button>
            <button
              type="button"
              onClick={cycleMaxMin}
              className={`h-6 rounded-[6px] text-[7.5px] font-extrabold border cursor-pointer shadow-[0_2px_0_rgba(0,0,0,0.55)] active:translate-y-[1px] ${
                dmm.maxMinMode && dmm.maxMinMode !== 'OFF'
                  ? 'bg-slate-600 text-amber-300 border-amber-400'
                  : 'bg-[#3C414A] hover:bg-[#494F5A] text-slate-100 border-slate-900'
              }`}
              title="Chế độ MAX / MIN"
            >
              MAX/MIN
            </button>
            <button
              type="button"
              onClick={() => setDmm((p) => ({ ...p, filterOn: !p.filterOn }))}
              className={`h-6 rounded-[6px] text-[8px] font-extrabold border cursor-pointer shadow-[0_2px_0_rgba(0,0,0,0.55)] active:translate-y-[1px] ${
                dmm.filterOn
                  ? 'bg-slate-600 text-sky-300 border-sky-400'
                  : 'bg-[#3C414A] hover:bg-[#494F5A] text-slate-100 border-slate-900'
              }`}
              title="Bộ lọc thông thấp (Low-Pass Filter)"
            >
              FILTER
            </button>
            <button
              type="button"
              onClick={() => setDmm((p) => ({ ...p, manualRange: !p.manualRange }))}
              className={`h-6 rounded-[6px] text-[8px] font-extrabold border cursor-pointer shadow-[0_2px_0_rgba(0,0,0,0.55)] active:translate-y-[1px] ${
                dmm.manualRange
                  ? 'bg-slate-600 text-emerald-300 border-emerald-400'
                  : 'bg-[#3C414A] hover:bg-[#494F5A] text-slate-100 border-slate-900'
              }`}
              title="Chuyển thang đo AUTO / MANUAL"
            >
              RANGE
            </button>
          </div>

          {/* Authentic 12-Position Rotary Dial + Backlight Button */}
          <div
            onWheel={handleDialWheel}
            className="relative h-[164px] w-full flex items-center justify-center"
          >
            {/* Circular Backlight Button (Top-Right of dial, just like real photo!) */}
            <button
              type="button"
              onClick={() => setDmm((p) => ({ ...p, backlight: !p.backlight }))}
              className={`absolute top-0 right-0.5 w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer shadow-[0_2px_0_rgba(0,0,0,0.6)] active:translate-y-[1px] ${
                dmm.backlight
                  ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
                  : 'bg-[#3A3F47] hover:bg-[#4A505B] text-slate-200 border-slate-900'
              }`}
              title="Bật/tắt đèn nền màn hình LCD"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>

            {/* 12 Clickable Mode Labels arranged circularly around the knob */}
            {DIAL_POSITIONS.map((pos) => {
              const rad = ((pos.angleDeg - 90) * Math.PI) / 180;
              const radius = 69;
              const cx = 104 + radius * Math.cos(rad);
              const cy = 83 + radius * Math.sin(rad);
              const isSelected = dmm.mode === pos.id;
              return (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setDmmMode(pos.id)}
                  title={pos.title}
                  style={{ left: cx, top: cy }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-1 py-0.5 rounded text-[8.5px] font-extrabold leading-none cursor-pointer transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-sky-500 text-white shadow-[0_0_6px_rgba(56,189,248,0.85)]'
                      : pos.id === 'OFF'
                        ? 'text-amber-300 hover:bg-slate-700/80'
                        : 'text-slate-200 hover:bg-slate-700/80'
                  }`}
                >
                  {pos.label}
                </button>
              );
            })}

            {/* Central Matte-Black Rotary Knob with Ridged Thumb Bar */}
            <div
              onClick={() => {
                const next = (activeIdx + 1) % DIAL_POSITIONS.length;
                setDmmMode(DIAL_POSITIONS[next].id);
              }}
              title="Click hoặc cuộn chuột để xoay thang đo"
              className="relative w-[92px] h-[92px] rounded-full bg-[#111318] border-[3px] border-[#090B0E] shadow-[inset_0_3px_8px_rgba(0,0,0,0.85),0_1px_1px_rgba(255,255,255,0.12)] flex items-center justify-center cursor-pointer"
            >
              {/* Rotating Inner Dial Disc */}
              <div
                className="relative w-[78px] h-[78px] rounded-full border border-slate-700/70 transition-transform duration-200 flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
                style={{
                  transform: `rotate(${activePos.angleDeg}deg)`,
                  background:
                    'radial-gradient(circle at 35% 30%, #3A3F49 0%, #242830 58%, #16181D 100%)',
                }}
              >
                {/* Raised Vertical Thumb Bar (aligned with pointer at 12 o'clock) */}
                <div
                  className="w-[20px] h-[72px] rounded-full border border-slate-900 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_2px_4px_rgba(0,0,0,0.7)] flex flex-col items-center justify-between py-1.5"
                  style={{
                    background:
                      'linear-gradient(90deg, #1E2128 0%, #373C46 50%, #1B1E24 100%)',
                  }}
                >
                  {/* White Pointer Arrow Tip */}
                  <span className="w-2 h-3.5 rounded-t-full bg-slate-100 shadow-[0_0_4px_rgba(255,255,255,0.75)]" />
                  {/* Subtle grip rib */}
                  <span className="w-1.5 h-6 rounded-full bg-slate-950/60" />
                  <span className="w-2 h-1.5 rounded-full bg-slate-600/50" />
                </div>
              </div>
            </div>
          </div>

          {/* Lower Silkscreen Branding & CAT IV Safety Ratings (exact photo layout) */}
          <div className="flex items-end justify-between px-1 -mt-1">
            <div className="flex flex-col leading-tight">
              <span className="inline-block w-fit border border-slate-300 px-1 py-[0.5px] text-[7px] font-bold tracking-wide text-slate-100 rounded-[1px]">
                True RMS
              </span>
              <span className="text-[11px] font-black tracking-wide text-white mt-0.5">
                DT4256
              </span>
              <span className="text-[6.5px] font-bold tracking-wider text-slate-300">
                DIGITAL MULTIMETER
              </span>
            </div>
            <div className="text-right leading-tight text-[6.5px] font-bold text-slate-300">
              <div className="text-amber-300/90">Voltage Detect</div>
              <div className="mt-0.5">CAT IV 600V</div>
              <div>CAT III 1000V</div>
            </div>
          </div>

          {/* Bottom 3 Authentic Shrouded Input Jacks: A | COM | V Ω ⊣⊢ ▸| */}
          <div className="grid grid-cols-3 gap-1 pt-1.5 pb-1 border-t border-slate-700/80 items-end justify-items-center">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-black text-slate-200 leading-none">A</span>
              <div className="p-1 rounded-full bg-slate-950 ring-2 ring-red-600/90">
                <TerminalJack id="hioki:A_JACK" color="red" size="sm" labelPos="none" />
              </div>
              <span className="text-[6px] font-bold text-slate-400">10A FUSED</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="px-1.5 py-[0.5px] rounded-[2px] bg-slate-200 text-slate-950 text-[8px] font-black leading-tight">
                COM
              </span>
              <div className="p-1 rounded-full bg-slate-950 ring-2 ring-slate-600">
                <TerminalJack id="hioki:COM_JACK" color="black" size="sm" labelPos="none" />
              </div>
              <span className="text-[6px] font-bold text-slate-400">
                {shortTerm(dmm.probeBlackTerminal)}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="text-[8px] font-extrabold text-slate-200 leading-none">
                V Ω ▸|
              </span>
              <div className="p-1 rounded-full bg-slate-950 ring-2 ring-red-600/90">
                <TerminalJack id="hioki:RED_JACK" color="red" size="sm" labelPos="none" />
              </div>
              <span className="text-[6px] font-bold text-red-300">
                {shortTerm(dmm.probeRedTerminal)}
              </span>
            </div>
          </div>

          {/* Compact 1-Click Probe Touch Controls (Red Probe / Black Probe / Lift) */}
          <div className="grid grid-cols-[1fr_1fr_auto] gap-1 pt-1 border-t border-slate-800">
            <button
              type="button"
              onClick={() =>
                setDmm((p) => ({
                  ...p,
                  placingProbe: p.placingProbe === 'red' ? null : 'red',
                }))
              }
              className={`py-1 rounded text-[8.5px] font-bold cursor-pointer border ${
                dmm.placingProbe === 'red'
                  ? 'bg-red-600 text-white border-white animate-pulse'
                  : 'bg-red-950/80 text-red-200 border-red-700/80 hover:bg-red-900'
              }`}
              title="Bấm rồi click vào một chốt cắm trên mạch để chạm que đỏ (+)"
            >
              {dmm.placingProbe === 'red' ? 'Chạm điểm...' : 'Que Đỏ (+)'}
            </button>
            <button
              type="button"
              onClick={() =>
                setDmm((p) => ({
                  ...p,
                  placingProbe: p.placingProbe === 'black' ? null : 'black',
                }))
              }
              className={`py-1 rounded text-[8.5px] font-bold cursor-pointer border ${
                dmm.placingProbe === 'black'
                  ? 'bg-zinc-600 text-white border-white animate-pulse'
                  : 'bg-zinc-900 text-zinc-200 border-zinc-600 hover:bg-zinc-800'
              }`}
              title="Bấm rồi click vào một chốt cắm trên mạch để chạm que đen (-)"
            >
              {dmm.placingProbe === 'black' ? 'Chạm điểm...' : 'Que Đen (-)'}
            </button>
            <button
              type="button"
              onClick={() =>
                setDmm((p) => ({
                  ...p,
                  probeRedTerminal: null,
                  probeBlackTerminal: null,
                  placingProbe: null,
                }))
              }
              className="px-1.5 py-1 rounded text-[8.5px] font-bold bg-slate-800 text-amber-300 border border-slate-600 hover:bg-slate-700 cursor-pointer"
              title="Nhấc cả 2 que đo khỏi mạch"
            >
              Nhấc
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
