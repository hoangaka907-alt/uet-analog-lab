import React from 'react';
import { TopBar } from './core/components/TopBar';
import { LabCanvas } from './core/components/LabCanvas';
import { GuideDrawer } from './core/components/GuideDrawer';

export const App: React.FC = () => {
  return (
    <div className="w-screen h-[100dvh] overflow-hidden flex flex-col bg-[#F1F5F9]">
      <TopBar />
      <main className="relative flex-1 min-h-0">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-2 left-2.5 sm:top-2.5 sm:left-3 z-30 font-mono-tech text-[9.5px] sm:text-[11px] font-medium tracking-wide text-slate-600/65 bg-slate-100/55 backdrop-blur-[2px] border border-slate-300/45 px-2 py-0.5 rounded-full max-w-[calc(100vw-24px)] truncate"
        >
          Created by HMQ K70G-AT (vibecode)
        </div>
        <LabCanvas />
        <GuideDrawer />
      </main>
    </div>
  );
};

export default App;
