import React from 'react';
import { ProgressionItem } from '../types';
import { exportToChordSheet, exportToJSON, exportToMIDI, downloadFile, downloadText } from '../utils/exportUtils';
import { X, Download, Music, FileText, Globe, Github, Smartphone, Monitor, CheckCircle, ExternalLink, ShieldCheck } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  progression: ProgressionItem[];
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, progression }) => {
  if (!isOpen) return null;

  const handleExportMIDI = () => {
    const blob = exportToMIDI(progression);
    downloadFile(blob, 'guitar-progression.mid');
  };

  const handleExportChordSheet = () => {
    const text = exportToChordSheet(progression);
    downloadText(text, 'guitar-progression.cho');
  };

  const handleExportJSON = () => {
    const json = exportToJSON(progression);
    downloadText(json, 'guitar-progression.json', 'application/json');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
        {/* Close button */}
        <button
          id="close-export-modal-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Export & Deployment Center</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
              Ready to Export
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Download your recorded musical chords, export full project source code, or deploy live online.
          </p>
        </div>

        {/* Section 1: Musical Data Exports */}
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Music className="w-4 h-4 text-cyan-400" />
            <span>1. Export Recorded Chord Data ({progression.length} Chords)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* MIDI */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Music className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-white text-sm">MIDI File (.mid)</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Import chords into FL Studio, Ableton Live, Logic Pro, Reaper, or GarageBand.
                </p>
              </div>
              <button
                onClick={handleExportMIDI}
                disabled={progression.length === 0}
                className="mt-3 w-full py-2 rounded-xl bg-slate-800 hover:bg-amber-600 hover:text-white disabled:opacity-40 text-amber-300 text-xs font-bold border border-slate-700 transition active:scale-95"
              >
                Download .mid
              </button>
            </div>

            {/* ChordPro */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-white text-sm">Chord Sheet (.cho)</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Standard formatted chord chart compatible with OnSong, SongBook, and guitar tab apps.
                </p>
              </div>
              <button
                onClick={handleExportChordSheet}
                disabled={progression.length === 0}
                className="mt-3 w-full py-2 rounded-xl bg-slate-800 hover:bg-cyan-600 hover:text-white disabled:opacity-40 text-cyan-300 text-xs font-bold border border-slate-700 transition active:scale-95"
              >
                Download .cho
              </button>
            </div>

            {/* JSON */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Download className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-white text-sm">Raw JSON (.json)</span>
                </div>
                <p className="text-slate-400 text-xs">
                  Precise timestamps, confidence scores, notes array, and durations for developers.
                </p>
              </div>
              <button
                onClick={handleExportJSON}
                disabled={progression.length === 0}
                className="mt-3 w-full py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 hover:text-white disabled:opacity-40 text-emerald-300 text-xs font-bold border border-slate-700 transition active:scale-95"
              >
                Download .json
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: AI Studio Code Export & Sharing */}
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Github className="w-4 h-4 text-cyan-400" />
            <span>2. Export Full Project Source Code from AI Studio</span>
          </h3>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3 text-xs text-slate-300">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 font-bold font-mono text-xs flex-shrink-0">
                1
              </div>
              <div>
                <strong className="text-white">Download ZIP:</strong> Click on the top-right <span className="text-cyan-300 font-semibold">Settings / Share</span> menu in Google AI Studio and select <span className="text-cyan-300 font-semibold">Export to ZIP</span> to download the entire codebase.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 font-bold font-mono text-xs flex-shrink-0">
                2
              </div>
              <div>
                <strong className="text-white">Push to GitHub:</strong> Connect your GitHub account directly from AI Studio to push this complete Vite + React + TypeScript repository to a new or existing repository.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 font-bold font-mono text-xs flex-shrink-0">
                3
              </div>
              <div>
                <strong className="text-white">Deploy to Cloud Run:</strong> Hit the Deploy button to publish this app live on Google Cloud Run with instant worldwide HTTPS availability!
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Web Hosting & Mobile Installation Options */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>3. Free Web Hosting & Mobile Options</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 font-bold text-white mb-1">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>Vercel / Netlify / GitHub Pages</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Run <code className="text-cyan-300 font-mono">npm run build</code> and upload the <code className="text-cyan-300 font-mono">dist/</code> folder. Browsers will automatically grant microphone access over HTTPS.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 font-bold text-white mb-1">
                <Smartphone className="w-4 h-4 text-amber-400" />
                <span>Desktop & Mobile Native Packaging</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Wrap the built web app in <strong>Capacitor</strong> for iOS/Android or <strong>Electron / Tauri</strong> for Mac, Windows, and Linux standalone desktop binaries.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Done button */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
