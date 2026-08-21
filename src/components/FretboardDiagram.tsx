import React from 'react';
import { ChordDefinition } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { Volume2, Music, Sparkles } from 'lucide-react';

interface FretboardDiagramProps {
  chord: ChordDefinition | null;
  confidence?: number;
  showNotes?: boolean;
}

export const FretboardDiagram: React.FC<FretboardDiagramProps> = ({
  chord,
  confidence,
  showNotes = false
}) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [displayMode, setDisplayMode] = React.useState<'fingers' | 'notes' | 'intervals'>('fingers');

  if (!chord) {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-slate-900/60 border border-slate-800 rounded-2xl min-h-[300px] text-center">
        <div className="w-14 h-14 rounded-full bg-slate-800/80 flex items-center justify-center mb-3 text-slate-500">
          <Music className="w-6 h-6" />
        </div>
        <p className="text-slate-400 font-medium text-sm">No chord detected yet</p>
        <p className="text-slate-600 text-xs mt-1">Play an acoustic/electric chord into your mic or strum test below</p>
      </div>
    );
  }

  const handlePlay = async (arpeggio = false) => {
    setIsPlaying(true);
    await audioEngine.playGuitarChord(chord.displayName, arpeggio);
    setTimeout(() => setIsPlaying(false), arpeggio ? 800 : 400);
  };

  const frets = chord.frets; // 6 values for E2, A2, D3, G3, B3, E4
  const fingers = chord.fingers || frets.map(f => (typeof f === 'number' && f > 0 ? f : f));
  const stringNames = ['E', 'A', 'D', 'G', 'B', 'e'];
  const stringGauges = [2.8, 2.4, 2.0, 1.6, 1.2, 0.9]; // Thicker on bass strings

  const width = 260;
  const height = 280;
  const numStrings = 6;
  const numFrets = 5;
  const startX = 35;
  const startY = 55;
  const gridWidth = 190;
  const gridHeight = 190;
  const stringSpacing = gridWidth / (numStrings - 1);
  const fretSpacing = gridHeight / numFrets;

  const baseFret = chord.baseFret || 1;

  return (
    <div className="flex flex-col items-center bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 shadow-xl backdrop-blur-sm relative overflow-hidden">
      {/* Top Bar with Chord Title and Audio Strum buttons */}
      <div className="w-full flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold font-mono text-white tracking-tight">
              {chord.displayName}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-semibold">
              {chord.quality}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{chord.fullName}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id={`play-strum-${chord.displayName}`}
            onClick={() => handlePlay(false)}
            disabled={isPlaying}
            title="Hear Strum"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'text-amber-400 animate-pulse' : 'text-cyan-400'}`} />
            <span>Strum</span>
          </button>
          <button
            id={`play-arpeggio-${chord.displayName}`}
            onClick={() => handlePlay(true)}
            disabled={isPlaying}
            title="Hear Arpeggio"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 text-xs font-semibold border border-slate-700 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </button>
        </div>
      </div>

      {/* SVG Fretboard */}
      <div className="relative my-1">
        <svg width={width} height={height} className="select-none">
          {/* Background wood texture tone */}
          <rect
            x={startX - 10}
            y={startY - 2}
            width={gridWidth + 20}
            height={gridHeight + 8}
            rx="6"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1.5"
          />

          {/* Nut (if baseFret === 1) or Fret Wire 0 */}
          {baseFret === 1 ? (
            <rect
              x={startX - 3}
              y={startY - 4}
              width={gridWidth + 6}
              height={5}
              fill="#e2e8f0"
              rx="1.5"
            />
          ) : (
            <text
              x={startX - 18}
              y={startY + fretSpacing / 2 + 5}
              fill="#94a3b8"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {baseFret}fr
            </text>
          )}

          {/* Frets (Horizontal Lines) */}
          {Array.from({ length: numFrets + 1 }).map((_, fIdx) => {
            const y = startY + fIdx * fretSpacing;
            return (
              <line
                key={`fret-${fIdx}`}
                x1={startX}
                y1={y}
                x2={startX + gridWidth}
                y2={y}
                stroke="#475569"
                strokeWidth={fIdx === 0 && baseFret > 1 ? 2.5 : 1.5}
              />
            );
          })}

          {/* Strings (Vertical Lines with gauge) */}
          {Array.from({ length: numStrings }).map((_, sIdx) => {
            const x = startX + sIdx * stringSpacing;
            return (
              <g key={`string-${sIdx}`}>
                <line
                  x1={x}
                  y1={startY}
                  x2={x}
                  y2={startY + gridHeight}
                  stroke="#94a3b8"
                  strokeWidth={stringGauges[sIdx]}
                  strokeOpacity="0.85"
                />
                {/* String tuning name label at bottom */}
                <text
                  x={x}
                  y={startY + gridHeight + 18}
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="monospace"
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {stringNames[sIdx]}
                </text>
              </g>
            );
          })}

          {/* Markers above nut (X = mute, O = open) */}
          {frets.map((fret, sIdx) => {
            const x = startX + sIdx * stringSpacing;
            if (fret === 'x') {
              return (
                <text
                  key={`mute-${sIdx}`}
                  x={x}
                  y={startY - 12}
                  fill="#f43f5e"
                  fontSize="14"
                  fontFamily="sans-serif"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  ✕
                </text>
              );
            }
            if (fret === 0) {
              return (
                <circle
                  key={`open-${sIdx}`}
                  cx={x}
                  cy={startY - 14}
                  r="4.5"
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2"
                />
              );
            }
            return null;
          })}

          {/* Fretted Notes (Dots on fretboard) */}
          {frets.map((fret, sIdx) => {
            if (typeof fret !== 'number' || fret === 0) return null;
            const fretRelative = fret - (baseFret - 1);
            if (fretRelative < 1 || fretRelative > numFrets) return null;

            const x = startX + sIdx * stringSpacing;
            const y = startY + (fretRelative - 0.5) * fretSpacing;
            const fingerNum = fingers[sIdx];

            return (
              <g key={`dot-${sIdx}`}>
                {/* Outer Glow */}
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill="#f43f5e"
                  fillOpacity="0.25"
                />
                {/* Main Dot */}
                <circle
                  cx={x}
                  cy={y}
                  r="9"
                  fill="#f43f5e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                {/* Finger or Interval label */}
                {typeof fingerNum === 'number' && fingerNum > 0 && (
                  <text
                    x={x}
                    y={y + 3.5}
                    fill="#ffffff"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {fingerNum}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Notes & Intervals breakdown */}
      <div className="w-full mt-2 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">Notes:</span>
          <div className="flex gap-1">
            {chord.notes.map((n, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px]"
              >
                {n}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">Intervals:</span>
          <span className="text-cyan-400 font-mono text-[11px]">
            {chord.intervals.join(' - ')}
          </span>
        </div>
      </div>
    </div>
  );
};
