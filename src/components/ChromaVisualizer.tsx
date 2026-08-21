import React from 'react';
import { NOTE_NAMES } from '../utils/chordDatabase';

interface ChromaVisualizerProps {
  chroma: number[];
  activeNotes?: string[];
  rootNote?: string;
}

export const ChromaVisualizer: React.FC<ChromaVisualizerProps> = ({
  chroma,
  activeNotes = [],
  rootNote
}) => {
  const safeChroma = chroma.length === 12 ? chroma : new Array(12).fill(0);

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-4 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Harmonic Chroma (Pitch Class Profile)
        </span>
        <span className="text-[11px] text-slate-500 font-mono">12 Semitones (C - B)</span>
      </div>

      <div className="grid grid-cols-12 gap-1.5 h-28 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 items-end">
        {NOTE_NAMES.map((note, idx) => {
          const intensity = safeChroma[idx] || 0;
          const heightPercent = Math.min(100, Math.max(4, intensity * 100));
          const isActive = activeNotes.includes(note);
          const isRoot = note === rootNote;

          return (
            <div key={note} className="flex flex-col items-center h-full justify-end group relative">
              {/* Tooltip on hover */}
              <div className="absolute -top-7 scale-0 group-hover:scale-100 transition-all px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-200 border border-slate-700 pointer-events-none z-10 font-mono">
                {note}: {Math.round(intensity * 100)}%
              </div>

              {/* Energy bar */}
              <div className="w-full bg-slate-800/40 rounded-t overflow-hidden flex flex-col justify-end h-full">
                <div
                  className={`w-full rounded-t transition-all duration-75 ${
                    isRoot
                      ? 'bg-gradient-to-t from-rose-500 to-amber-400 shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                      : isActive
                      ? 'bg-gradient-to-t from-cyan-600 to-cyan-400'
                      : intensity > 0.4
                      ? 'bg-gradient-to-t from-slate-600 to-slate-400'
                      : 'bg-slate-700/60'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>

              {/* Note Label */}
              <span
                className={`text-[11px] font-mono mt-1.5 font-semibold transition-colors ${
                  isRoot
                    ? 'text-rose-400 scale-110'
                    : isActive
                    ? 'text-cyan-300'
                    : intensity > 0.5
                    ? 'text-slate-200'
                    : 'text-slate-500'
                }`}
              >
                {note}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
