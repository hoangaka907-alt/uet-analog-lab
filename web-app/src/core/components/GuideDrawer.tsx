import React from 'react';
import { X, Zap, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getModuleById } from '../../modules/registry';
import { useLabStore } from '../state/useLabStore';

export const GuideDrawer: React.FC = () => {
  const drawerOpen = useLabStore((s) => s.drawerOpen);
  const activeModuleId = useLabStore((s) => s.activeModuleId);
  const activeExperimentId = useLabStore((s) => s.activeExperimentId);
  const setDrawerOpen = useLabStore((s) => s.setDrawerOpen);
  const setActiveExperiment = useLabStore((s) => s.setActiveExperiment);
  const applyPreset = useLabStore((s) => s.applyPreset);
  const resetCircuit = useLabStore((s) => s.resetCircuit);

  if (!drawerOpen) return null;

  const moduleDef = getModuleById(activeModuleId);
  const activeExp =
    moduleDef.experiments.find((e) => e.id === activeExperimentId) ?? moduleDef.experiments[0];

  return (
    <aside className="fixed bottom-0 left-0 right-0 h-[72dvh] rounded-t-2xl md:rounded-none md:top-[52px] md:left-auto md:h-auto md:w-[420px] bg-white border-t md:border-t-0 md:border-l border-slate-200 shadow-2xl z-40 flex flex-col overflow-hidden">
      {/* Mobile drag bar */}
      <div className="md:hidden w-full bg-slate-900 pt-1.5 pb-0.5 flex justify-center">
        <span className="w-10 h-1 rounded-full bg-slate-600" />
      </div>
      {/* Drawer Header */}
      <div className="px-4 py-3 bg-slate-900 text-slate-50 flex items-center justify-between border-b border-slate-800">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
            {moduleDef.name}
          </div>
          <div className="text-sm font-bold">Hướng dẫn Thực hành & Cấu hình Mẫu</div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
          title="Đóng bảng hướng dẫn"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sub-experiment Pills */}
      <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex gap-1.5 overflow-x-auto shrink-0">
        {moduleDef.experiments.map((exp) => (
          <button
            key={exp.id}
            type="button"
            onClick={() => setActiveExperiment(exp.id)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap border cursor-pointer transition-colors ${
              exp.id === activeExp.id
                ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {exp.code}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Title & Board Section */}
        <div>
          <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold mb-1">
            Mảng mạch: {activeExp.boardSection}
          </span>
          <h2 className="text-base font-bold text-slate-900 leading-snug">
            {activeExp.code}. {activeExp.title}
          </h2>
          <p className="text-xs text-slate-600 mt-1">{activeExp.objective}</p>
        </div>

        {/* Required 2 Action Buttons */}
        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => applyPreset(activeExp.preset)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>⚡ Tự động cấu hình chuẩn</span>
          </button>

          <button
            type="button"
            onClick={resetCircuit}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs border border-slate-300 shadow-xs cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>🔄 Reset mạch</span>
          </button>
        </div>

        {/* Errata Notice (if any) */}
        {activeExp.errata && activeExp.errata.length > 0 && (
          <div className="rounded-lg bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Đính chính giáo trình gốc</span>
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
              {activeExp.errata.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Steps */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Các bước thực hiện
          </h3>
          <ol className="space-y-2">
            {activeExp.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-800 leading-relaxed">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Reference Table */}
        {activeExp.tableHeaders && activeExp.tableRows && (
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {activeExp.tableTitle ?? 'Bảng ghi số liệu'}
            </h3>
            <div className="overflow-x-auto rounded border border-slate-300">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-800">
                    {activeExp.tableHeaders.map((h, i) => (
                      <th key={i} className="border-b border-r last:border-r-0 border-slate-300 px-2 py-1 text-left font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeExp.tableRows.map((row, rIdx) => (
                    <tr key={rIdx} className="even:bg-slate-50">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="border-b last:border-b-0 border-r last:border-r-0 border-slate-200 px-2 py-1 font-mono-tech text-slate-700">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
