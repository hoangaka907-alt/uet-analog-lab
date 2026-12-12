import React from 'react';
import { BookOpen, Power, RotateCcw, Trash2, Cpu } from 'lucide-react';
import type { WireColor } from '../../types/lab';
import { MODULES_LIST, getModuleById } from '../../modules/registry';
import { useLabStore } from '../state/useLabStore';

const WIRE_COLORS: { id: WireColor; label: string; hex: string }[] = [
  { id: 'red', label: 'Đỏ (+)', hex: '#EF4444' },
  { id: 'blue', label: 'Xanh (-)', hex: '#3B82F6' },
  { id: 'black', label: 'Đen (GND)', hex: '#18181B' },
  { id: 'yellow', label: 'Vàng (TH)', hex: '#EAB308' },
  { id: 'green', label: 'Lá (TH)', hex: '#22C55E' },
];

export const TopBar: React.FC = () => {
  const activeModuleId = useLabStore((s) => s.activeModuleId);
  const activeExperimentId = useLabStore((s) => s.activeExperimentId);
  const mainPower = useLabStore((s) => s.mainPower);
  const selectedWireColor = useLabStore((s) => s.selectedWireColor);
  const drawerOpen = useLabStore((s) => s.drawerOpen);
  const wiresCount = useLabStore((s) => s.wires.length);

  const setActiveModule = useLabStore((s) => s.setActiveModule);
  const setActiveExperiment = useLabStore((s) => s.setActiveExperiment);
  const toggleMainPower = useLabStore((s) => s.toggleMainPower);
  const setSelectedWireColor = useLabStore((s) => s.setSelectedWireColor);
  const clearWires = useLabStore((s) => s.clearWires);
  const resetView = useLabStore((s) => s.resetView);
  const setDrawerOpen = useLabStore((s) => s.setDrawerOpen);

  const activeMod = getModuleById(activeModuleId);

  return (
    <header className="h-[52px] w-full bg-[#0F172A] text-[#F8FAFC] px-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-3 border-b border-slate-800 z-50 relative select-none">
      {/* Left: Brand + Experiment Selector */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center shadow">
            <Cpu className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight hidden md:block">
            <div className="text-xs font-bold tracking-wide text-slate-100">VNU-UET LAB</div>
            <div className="text-[10px] text-slate-400">Analog &amp; Digital Simulator</div>
          </div>
        </div>

        <div className="h-5 w-px bg-slate-700 hidden md:block" />

        {/* Module & Sub-experiment Dropdown */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <select
            value={activeModuleId}
            onChange={(e) => setActiveModule(e.target.value)}
            className="bg-slate-800 text-slate-100 text-[11px] sm:text-xs font-semibold rounded-md px-1.5 sm:px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-sky-500 cursor-pointer max-w-[115px] sm:max-w-[175px] truncate"
          >
            {MODULES_LIST.map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortName}
              </option>
            ))}
          </select>

          <select
            value={activeExperimentId}
            onChange={(e) => setActiveExperiment(e.target.value)}
            className="bg-slate-800 text-slate-100 text-[11px] sm:text-xs rounded-md px-1.5 sm:px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-sky-500 max-w-[125px] sm:max-w-[260px] truncate cursor-pointer"
          >
            {activeMod.experiments.map((exp) => (
              <option key={exp.id} value={exp.id}>
                {exp.code} — {exp.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Center: Wire Color Picker */}
      <div className="hidden lg:flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
        <span className="text-[10px] text-slate-400 font-medium mr-1">Màu dây:</span>
        {WIRE_COLORS.map((wc) => (
          <button
            key={wc.id}
            type="button"
            onClick={() => setSelectedWireColor(wc.id)}
            title={wc.label}
            className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
              selectedWireColor === wc.id
                ? 'border-white scale-125 ring-2 ring-sky-400/60'
                : 'border-slate-500 hover:scale-110'
            }`}
            style={{ backgroundColor: wc.hex }}
          />
        ))}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleMainPower}
          title={mainPower ? 'Nguồn tổng: ĐANG BẬT' : 'Nguồn tổng: ĐANG TẮT'}
          className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
            mainPower
              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/60 hover:bg-emerald-600/30'
              : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{mainPower ? 'Nguồn: BẬT' : 'Nguồn: TẮT'}</span>
        </button>

        <button
          type="button"
          onClick={clearWires}
          disabled={wiresCount === 0}
          className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Xóa tất cả dây nối"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose-400" />
          <span className="hidden md:inline">Xóa dây ({wiresCount})</span>
        </button>

        <button
          type="button"
          onClick={resetView}
          className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 cursor-pointer"
          title="Đưa góc nhìn về mặc định"
        >
          <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden xl:inline">Reset góc nhìn</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(!drawerOpen)}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
            drawerOpen
              ? 'bg-sky-600 text-white border-sky-500'
              : 'bg-slate-800 text-slate-100 border-slate-600 hover:bg-slate-700'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Hướng dẫn &amp; Mẫu</span>
          <span className="sm:hidden">Mẫu</span>
        </button>
      </div>
    </header>
  );
};
