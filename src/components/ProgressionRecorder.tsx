import React from 'react';
import { ProgressionItem } from '../types';
import { exportToChordSheet, exportToJSON, exportToMIDI, downloadText, downloadFile } from '../utils/exportUtils';
import { audioEngine } from '../utils/audioEngine';
import { Play, Trash2, Download, FileText, Music, Sparkles, Plus, Clock } from 'lucide-react';

interface ProgressionRecorderProps {
  progression: ProgressionItem[];
  onClear: () => void;
  onRemoveItem: (id: string) => void;
  onAddChordManually: (chordKey: string) => void;
  isRecording: boolean;
}

export const ProgressionRecorder: React.FC<ProgressionRecorderProps> = ({
  progression,
  onClear,
  onRemoveItem,
  onAddChordManually,
  isRecording
}) => {
  const [isPlayingBack, setIsPlayingBack] = React.useState(false);
  const [activePlayingIndex, setActivePlayingIndex] = React.useState<number | null>(null);

  const handlePlayProgression = async () => {
    if (progression.length === 0 || isPlayingBack) return;
    setIsPlayingBack(true);

    for (let i = 0; i < progression.length; i++) {
      setActivePlayingIndex(i);
      const item = progression[i];
      await audioEngine.playGuitarChord(item.chord, false);
      const waitTime = Math.max(300, Math.min(1500, item.duration * 1000));
      await new Promise(res => setTimeout(res, waitTime));
    }

    setActivePlayingIndex(null);
    setIsPlayingBack(false);
  };

  const handleExportChordSheet = () => {
    const text = exportToChordSheet(progression);
    downloadText(text, 'guitar-progression.cho');
  };

  const handleExportJSON = () => {
    const json = exportToJSON(progression);
    downloadText(json, 'guitar-progression.json', 'application/json');
  };

  const handleExportMIDI = () => {
    const blob = exportToMIDI(progression);
    downloadFile(blob, 'guitar-progression.mid');
  };

  const totalDuration = progression.reduce((acc, curr) => acc + curr.duration, 0);

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight">Chord Progression Timeline</h3>
            {isRecording && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-semibold animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                RECORDING
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {progression.length} chord{progression.length === 1 ? '' : 's'} recorded • {totalDuration.toFixed(1)}s total
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            id="play-progression-btn"
            onClick={handlePlayProgression}
            disabled={progression.length === 0 || isPlayingBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-semibold shadow transition active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isPlayingBack ? 'Playing...' : 'Play'}</span>
          </button>

          {/* Export Dropdown / Buttons */}
          <div className="flex items-center gap-1">
            <button
              id="export-midi-btn"
              onClick={handleExportMIDI}
              disabled={progression.length === 0}
              title="Export MIDI (.mid)"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold border border-slate-700 transition"
            >
              <Music className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">MIDI</span>
            </button>
            <button
              id="export-chordsheet-btn"
              onClick={handleExportChordSheet}
              disabled={progression.length === 0}
              title="Export Chord Sheet (.cho)"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold border border-slate-700 transition"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Sheet</span>
            </button>
            <button
              id="export-json-btn"
              onClick={handleExportJSON}
              disabled={progression.length === 0}
              title="Export JSON data"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold border border-slate-700 transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">JSON</span>
            </button>
          </div>

          <button
            id="clear-progression-btn"
            onClick={onClear}
            disabled={progression.length === 0}
            title="Clear timeline"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 disabled:opacity-30 border border-slate-700 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progression Ribbon / Cards */}
      {progression.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-slate-950/50 rounded-xl border border-slate-800/80 text-center">
          <Clock className="w-8 h-8 text-slate-600 mb-2" />
          <p className="text-slate-400 text-xs font-medium">No chords in the timeline</p>
          <p className="text-slate-600 text-[11px] mt-0.5">Start listening and play chords to record your chord sequence in real time</p>
        </div>
      ) : (
        <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700">
          {progression.map((item, idx) => {
            const isPlayingThis = activePlayingIndex === idx;

            return (
              <div
                key={item.id}
                className={`flex-shrink-0 flex flex-col justify-between p-3 rounded-xl border min-w-[100px] transition-all relative group ${
                  isPlayingThis
                    ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)] scale-105'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Delete cross */}
                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow"
                  title="Remove chord"
                >
                  ✕
                </button>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500">#{idx + 1}</span>
                  <span className="text-[10px] text-cyan-400 font-mono">{item.duration.toFixed(1)}s</span>
                </div>

                <div className="my-1 text-center">
                  <span className="text-xl font-bold font-mono text-white block">
                    {item.chord}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate block max-w-[85px] mx-auto">
                    {item.fullName}
                  </span>
                </div>

                <div className="mt-1 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>{Math.round(item.confidence * 100)}%</span>
                  <button
                    onClick={() => audioEngine.playGuitarChord(item.chord, false)}
                    className="hover:text-cyan-300"
                    title="Preview strum"
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
