import React, { useRef } from 'react';
import { AudioSettings, InputMode } from '../types';
import { Mic, Upload, Sliders, Volume2, Music, Check, Radio } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface AudioSettingsBarProps {
  inputMode: InputMode;
  setInputMode: (mode: InputMode) => void;
  settings: AudioSettings;
  onUpdateSettings: (newSettings: Partial<AudioSettings>) => void;
  isListening: boolean;
  onToggleListening: () => void;
  onFileUpload: (file: File) => void;
  loadedFileName?: string;
}

export const AudioSettingsBar: React.FC<AudioSettingsBarProps> = ({
  inputMode,
  setInputMode,
  settings,
  onUpdateSettings,
  isListening,
  onToggleListening,
  onFileUpload,
  loadedFileName
}) => {
  const [showDspSettings, setShowDspSettings] = React.useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onFileUpload(file);
    }
  };

  const testChords = ['C', 'G', 'Am', 'F', 'Em', 'D', 'A', 'E'];

  return (
    <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 shadow-xl backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Input Switcher (Mic / Audio File / Test Strum) */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800">
          <button
            id="mode-mic-btn"
            onClick={() => setInputMode('microphone')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              inputMode === 'microphone'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Microphone</span>
          </button>

          <button
            id="mode-file-btn"
            onClick={() => {
              setInputMode('file');
              fileInputRef.current?.click();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              inputMode === 'file'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Audio File</span>
          </button>

          <button
            id="mode-synth-btn"
            onClick={() => setInputMode('synth')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              inputMode === 'synth'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Test Strummer</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Action button: Start / Stop listening */}
        <div className="flex items-center gap-2">
          {inputMode === 'microphone' && (
            <button
              id="main-toggle-listen-btn"
              onClick={onToggleListening}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition shadow-lg active:scale-95 ${
                isListening
                  ? 'bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-500/30'
                  : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)]'
              }`}
            >
              <Radio className={`w-4 h-4 ${isListening ? 'animate-pulse text-rose-500' : ''}`} />
              <span>{isListening ? 'Stop Listening' : 'Start Listening'}</span>
            </button>
          )}

          {inputMode === 'file' && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{loadedFileName ? `Loaded: ${loadedFileName.substring(0, 15)}...` : 'Upload Song / Audio'}</span>
            </button>
          )}

          {/* Toggle DSP Audio Settings Button */}
          <button
            id="toggle-dsp-settings-btn"
            onClick={() => setShowDspSettings(!showDspSettings)}
            title="Audio Sensitivity & Noise Gate settings"
            className={`p-2 rounded-xl border transition ${
              showDspSettings
                ? 'bg-slate-800 border-cyan-500 text-cyan-400'
                : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Synthetic Strummer Bar if in Test Mode */}
      {inputMode === 'synth' && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold mr-1">Virtual Test Strums:</span>
          {testChords.map(chord => (
            <button
              key={chord}
              onClick={() => audioEngine.playGuitarChord(chord, false)}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-amber-600 hover:text-white border border-slate-700 text-amber-300 text-xs font-mono font-bold transition active:scale-95"
            >
              {chord}
            </button>
          ))}
        </div>
      )}

      {/* Expandable DSP / Noise Gate Settings */}
      {showDspSettings && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Sensitivity */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Chord Sensitivity</span>
              <span className="font-mono text-cyan-400">{Math.round(settings.sensitivity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="0.95"
              step="0.05"
              value={settings.sensitivity}
              onChange={e => onUpdateSettings({ sensitivity: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Noise Gate */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Noise Gate Floor</span>
              <span className="font-mono text-cyan-400">{settings.noiseGate} dB</span>
            </div>
            <input
              type="range"
              min="-85"
              max="-45"
              step="5"
              value={settings.noiseGate}
              onChange={e => onUpdateSettings({ noiseGate: parseInt(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Smoothing */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>FFT Smoothing</span>
              <span className="font-mono text-cyan-400">{Math.round(settings.smoothing * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="0.95"
              step="0.05"
              value={settings.smoothing}
              onChange={e => onUpdateSettings({ smoothing: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};
