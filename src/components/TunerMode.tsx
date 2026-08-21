import React from 'react';
import { TunerResult } from '../types';
import { GUITAR_STRINGS } from '../utils/chordDatabase';
import { audioEngine } from '../utils/audioEngine';
import { Volume2, CheckCircle2 } from 'lucide-react';

interface TunerModeProps {
  tunerData: TunerResult | null;
  isListening: boolean;
}

export const TunerMode: React.FC<TunerModeProps> = ({ tunerData, isListening }) => {
  const [targetString, setTargetString] = React.useState<number | null>(null);

  const playReferenceTone = async (freq: number) => {
    const ctx = await audioEngine.initAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  };

  const cents = tunerData ? Math.max(-50, Math.min(50, tunerData.centsOff)) : 0;
  const inTune = tunerData?.inTune || false;

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Chromatic Guitar Tuner</h3>
          <p className="text-xs text-slate-400">Pluck a single guitar string to check pitch</p>
        </div>

        {inTune && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold animate-pulse">
            <CheckCircle2 className="w-4 h-4" />
            <span>IN TUNE</span>
          </div>
        )}
      </div>

      {/* Main Tuner Gauge */}
      <div className="flex flex-col items-center justify-center py-6 bg-slate-950/60 rounded-xl border border-slate-800 relative overflow-hidden">
        {/* Pitch Display */}
        <div className="flex flex-col items-center mb-6">
          <div className="text-5xl font-mono font-bold tracking-tight text-white flex items-baseline">
            <span>{tunerData ? tunerData.closestNote : '--'}</span>
            <span className="text-xl text-slate-400 ml-1">{tunerData ? tunerData.octave : ''}</span>
          </div>

          <div className="flex items-center gap-3 mt-2 font-mono text-xs text-slate-400">
            <span>{tunerData ? `${tunerData.frequency} Hz` : 'Awaiting Note'}</span>
            <span>•</span>
            <span className={inTune ? 'text-emerald-400 font-semibold' : cents < 0 ? 'text-amber-400' : 'text-rose-400'}>
              {tunerData ? `${cents > 0 ? `+${cents}` : cents} cents` : '0¢'}
            </span>
          </div>
        </div>

        {/* Needle Meter */}
        <div className="w-full max-w-sm px-6">
          {/* Tick marks */}
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1 px-1">
            <span>-50¢ (Flat)</span>
            <span className="text-slate-400 font-bold">0¢</span>
            <span>+50¢ (Sharp)</span>
          </div>

          <div className="relative h-4 bg-slate-800/80 rounded-full border border-slate-700/80 overflow-hidden flex items-center">
            {/* Center target zone */}
            <div className="absolute left-1/2 -translate-x-1/2 w-4 h-full bg-emerald-500/30 border-x border-emerald-500/50" />

            {/* Needle indicator */}
            <div
              className={`absolute top-0 bottom-0 w-3 rounded-full transition-all duration-75 shadow-md ${
                inTune
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]'
                  : Math.abs(cents) < 15
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              }`}
              style={{
                left: `calc(${((cents + 50) / 100) * 100}% - 6px)`
              }}
            />
          </div>
        </div>
      </div>

      {/* 6 Guitar Strings Reference Bar */}
      <div className="mt-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-2">
          Standard Tuning Reference (E A D G B E)
        </span>
        <div className="grid grid-cols-6 gap-2">
          {GUITAR_STRINGS.map(s => {
            const isClosest = tunerData?.closestGuitarString?.name === s.name;

            return (
              <button
                key={s.name}
                id={`tuner-ref-${s.name}`}
                onClick={() => playReferenceTone(s.freq)}
                title={`String ${s.stringNum} - ${s.name} (${s.freq} Hz)`}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all ${
                  isClosest
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-800/60 border-slate-700/70 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <span className="text-xs font-mono font-bold">{s.name}</span>
                <span className="text-[10px] text-slate-500 font-mono mt-0.5">{s.freq.toFixed(1)}Hz</span>
                <Volume2 className="w-3 h-3 text-slate-500 mt-1" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
