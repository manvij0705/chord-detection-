import React, { useState } from 'react';
import { CHORD_DEFINITIONS, NOTE_NAMES } from '../utils/chordDatabase';
import { ChordDefinition, ChordQuality, NoteName } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { Search, Volume2, Sparkles, Filter } from 'lucide-react';

interface ChordLibraryProps {
  onSelectChord: (chord: ChordDefinition) => void;
}

export const ChordLibrary: React.FC<ChordLibraryProps> = ({ onSelectChord }) => {
  const [selectedRoot, setSelectedRoot] = useState<string>('All');
  const [selectedQuality, setSelectedQuality] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const allChords = Object.values(CHORD_DEFINITIONS);

  const filteredChords = allChords.filter(chord => {
    if (selectedRoot !== 'All' && chord.root !== selectedRoot) return false;
    if (selectedQuality !== 'All' && chord.quality !== selectedQuality) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        chord.displayName.toLowerCase().includes(q) ||
        chord.fullName.toLowerCase().includes(q) ||
        chord.notes.some(n => n.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const qualities: ChordQuality[] = ['Major', 'Minor', '7', 'Maj7', 'm7', 'sus4', 'sus2', '5', 'add9'];

  const playChord = async (e: React.MouseEvent, chordKey: string) => {
    e.stopPropagation();
    await audioEngine.playGuitarChord(chordKey, false);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight">Interactive Chord Library</h3>
          <p className="text-xs text-slate-400">Explore fingering charts, notes & listen to voicings</p>
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-48">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search chord (e.g. Dm, G7)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-700/80 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
          />
        </div>
      </div>

      {/* Filter by Root */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 scrollbar-none">
        <button
          onClick={() => setSelectedRoot('All')}
          className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition ${
            selectedRoot === 'All'
              ? 'bg-cyan-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          All Roots
        </button>
        {NOTE_NAMES.map(root => (
          <button
            key={root}
            onClick={() => setSelectedRoot(root)}
            className={`px-2 py-1 rounded-md text-xs font-mono font-semibold transition ${
              selectedRoot === root
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {root}
          </button>
        ))}
      </div>

      {/* Filter by Quality */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 scrollbar-none">
        <button
          onClick={() => setSelectedQuality('All')}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition ${
            selectedQuality === 'All'
              ? 'bg-slate-200 text-slate-900'
              : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          All Types
        </button>
        {qualities.map(qual => (
          <button
            key={qual}
            onClick={() => setSelectedQuality(qual)}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
              selectedQuality === qual
                ? 'bg-slate-200 text-slate-900'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            {qual}
          </button>
        ))}
      </div>

      {/* Chords Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-64 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700">
        {filteredChords.map(chord => (
          <div
            key={chord.displayName}
            onClick={() => onSelectChord(chord)}
            className="flex flex-col justify-between p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/50 cursor-pointer transition group shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold font-mono text-white group-hover:text-cyan-300 transition">
                {chord.displayName}
              </span>
              <button
                onClick={e => playChord(e, chord.displayName)}
                title="Strum preview"
                className="p-1 rounded-md bg-slate-800 hover:bg-cyan-600 text-slate-400 hover:text-white transition"
              >
                <Volume2 className="w-3 h-3" />
              </button>
            </div>

            <span className="text-[10px] text-slate-400 truncate mt-1">
              {chord.fullName}
            </span>

            <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>{chord.notes.join(' ')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
