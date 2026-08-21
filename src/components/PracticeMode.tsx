import React, { useState, useEffect } from 'react';
import { PRACTICE_PROGRESSIONS, ProgressionPreset, CHORD_DEFINITIONS } from '../utils/chordDatabase';
import { DetectedChord } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { CheckCircle2, RotateCcw, Award, ArrowRight, Play, Trophy } from 'lucide-react';

interface PracticeModeProps {
  currentDetectedChord: DetectedChord | null;
  onSelectChordForView: (chordKey: string) => void;
}

export const PracticeMode: React.FC<PracticeModeProps> = ({
  currentDetectedChord,
  onSelectChordForView
}) => {
  const [selectedPreset, setSelectedPreset] = useState<ProgressionPreset>(PRACTICE_PROGRESSIONS[0]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedLoops, setCompletedLoops] = useState(0);
  const [successAnimation, setSuccessAnimation] = useState(false);
  const [lastMatchTime, setLastMatchTime] = useState(0);

  const targetChordKey = selectedPreset.chords[currentIndex];
  const targetChordDef = CHORD_DEFINITIONS[targetChordKey];

  // Check if detected chord matches target
  useEffect(() => {
    if (!currentDetectedChord) return;

    const now = Date.now();
    if (now - lastMatchTime < 1200) return; // Debounce fast repeat triggers

    if (currentDetectedChord.chordKey === targetChordKey && currentDetectedChord.confidence >= 0.5) {
      setSuccessAnimation(true);
      setLastMatchTime(now);

      // Play positive audio chime
      audioEngine.playGuitarChord(targetChordKey, true);

      setTimeout(() => {
        setSuccessAnimation(false);
        if (currentIndex + 1 >= selectedPreset.chords.length) {
          setCurrentIndex(0);
          setCompletedLoops(prev => prev + 1);
        } else {
          setCurrentIndex(prev => prev + 1);
        }
      }, 700);
    }
  }, [currentDetectedChord, targetChordKey, currentIndex, selectedPreset, lastMatchTime]);

  const handleReset = () => {
    setCurrentIndex(0);
    setCompletedLoops(0);
  };

  const handleSelectPreset = (preset: ProgressionPreset) => {
    setSelectedPreset(preset);
    setCurrentIndex(0);
    setCompletedLoops(0);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white tracking-tight">Interactive Practice Mode</h3>
            {completedLoops > 0 && (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Trophy className="w-3 h-3 text-amber-400" />
                {completedLoops} Loop{completedLoops === 1 ? '' : 's'} Done
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Play each target chord on your guitar — the detector will advance automatically when verified!
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Preset selector pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-thin scrollbar-thumb-slate-700">
        {PRACTICE_PROGRESSIONS.map(preset => (
          <button
            key={preset.id}
            onClick={() => handleSelectPreset(preset)}
            className={`px-3 py-2 rounded-xl border text-left transition whitespace-nowrap flex-shrink-0 ${
              selectedPreset.id === preset.id
                ? 'bg-cyan-500/10 border-cyan-500/80 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
            }`}
          >
            <div className="text-xs font-semibold text-white">{preset.name}</div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">{preset.chords.join(' → ')}</div>
          </button>
        ))}
      </div>

      {/* Active Progression Tracker Bar */}
      <div className="flex items-center justify-center gap-3 py-6 bg-slate-950/70 rounded-xl border border-slate-800 mb-5 relative overflow-hidden">
        {selectedPreset.chords.map((chordKey, idx) => {
          const isCurrent = idx === currentIndex;
          const isPast = idx < currentIndex;

          return (
            <React.Fragment key={idx}>
              <div
                onClick={() => {
                  setCurrentIndex(idx);
                  onSelectChordForView(chordKey);
                }}
                className={`cursor-pointer flex flex-col items-center justify-center w-16 h-16 rounded-2xl border transition-all ${
                  isCurrent
                    ? successAnimation
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 scale-110 shadow-[0_0_18px_rgba(52,211,153,0.5)]'
                      : 'bg-rose-500/20 border-rose-500 text-white scale-110 shadow-[0_0_18px_rgba(244,63,94,0.4)] animate-pulse'
                    : isPast
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-400'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                <span className="text-xl font-bold font-mono">{chordKey}</span>
                <span className="text-[9px] font-mono text-slate-400">
                  {isPast ? '✓ Done' : isCurrent ? 'Play Now' : `#${idx + 1}`}
                </span>
              </div>

              {idx < selectedPreset.chords.length - 1 && (
                <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Target Chord Guide & Quick Hint */}
      <div className="flex flex-wrap items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-white text-lg">
            {targetChordKey}
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Currently Target Chord</span>
            <span className="text-sm font-semibold text-white">
              {targetChordDef?.fullName || targetChordKey}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <button
            onClick={() => audioEngine.playGuitarChord(targetChordKey, false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
            <span>Hear Chord</span>
          </button>
          <button
            onClick={() => onSelectChordForView(targetChordKey)}
            className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 text-xs font-semibold border border-cyan-500/30 transition"
          >
            View Fretboard
          </button>
        </div>
      </div>
    </div>
  );
};
