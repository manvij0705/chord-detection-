import React, { useState, useEffect, useRef, useCallback } from 'react';
import { audioEngine } from './utils/audioEngine';
import { CHORD_DEFINITIONS, getChordDefinition } from './utils/chordDatabase';
import { DetectedChord, TunerResult, ProgressionItem, AudioSettings, InputMode, ChordDefinition } from './types';
import { FretboardDiagram } from './components/FretboardDiagram';
import { ChromaVisualizer } from './components/ChromaVisualizer';
import { WaveformSpectrum } from './components/WaveformSpectrum';
import { TunerMode } from './components/TunerMode';
import { ProgressionRecorder } from './components/ProgressionRecorder';
import { ChordLibrary } from './components/ChordLibrary';
import { PracticeMode } from './components/PracticeMode';
import { AudioSettingsBar } from './components/AudioSettingsBar';
import { ExportModal } from './components/ExportModal';
import { 
  Radio, 
  Music, 
  Disc, 
  BookOpen, 
  Target, 
  Download, 
  Sparkles, 
  Volume2, 
  Layers, 
  Share2,
  Sliders,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

type AppTab = 'detector' | 'tuner' | 'practice' | 'library';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<AppTab>('detector');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Audio State
  const [isListening, setIsListening] = useState(false);
  const [inputMode, setInputMode] = useState<InputMode>('microphone');
  const [loadedFileName, setLoadedFileName] = useState<string | undefined>(undefined);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(audioEngine.getSettings());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Live DSP Data
  const [detectedChord, setDetectedChord] = useState<DetectedChord | null>(null);
  const [selectedChordDef, setSelectedChordDef] = useState<ChordDefinition>(CHORD_DEFINITIONS['C']);
  const [tunerData, setTunerData] = useState<TunerResult | null>(null);
  const [waveData, setWaveData] = useState<Uint8Array>(new Uint8Array(256));
  const [freqData, setFreqData] = useState<Float32Array>(new Float32Array(256));
  const [chromaData, setChromaData] = useState<number[]>(new Array(12).fill(0));

  // Progression Recording State
  const [progression, setProgression] = useState<ProgressionItem[]>([]);
  const lastDetectedRef = useRef<{ chord: string; startTime: number; lastSeen: number } | null>(null);

  // Synchronize audio engine callbacks
  useEffect(() => {
    // 1. Chord callback
    audioEngine.onChordDetected(chord => {
      setDetectedChord(chord);
      if (chord) {
        setSelectedChordDef(getChordDefinition(chord.chordKey));

        // Progression recording timeline logic
        const now = Date.now();
        if (!lastDetectedRef.current) {
          lastDetectedRef.current = {
            chord: chord.chordKey,
            startTime: now,
            lastSeen: now
          };
        } else if (lastDetectedRef.current.chord === chord.chordKey) {
          lastDetectedRef.current.lastSeen = now;
        } else {
          // Chord changed - commit previous chord if held > 400ms
          const prev = lastDetectedRef.current;
          const duration = (prev.lastSeen - prev.startTime) / 1000;
          if (duration >= 0.35) {
            setProgression(list => [
              ...list,
              {
                id: `prog-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                chord: prev.chord,
                fullName: CHORD_DEFINITIONS[prev.chord]?.fullName || prev.chord,
                startTime: prev.startTime,
                endTime: prev.lastSeen,
                duration,
                confidence: chord.confidence,
                timestamp: new Date(prev.startTime).toLocaleTimeString()
              }
            ]);
          }

          lastDetectedRef.current = {
            chord: chord.chordKey,
            startTime: now,
            lastSeen: now
          };
        }
      }
    });

    // 2. Tuner callback
    audioEngine.onTunerData(tuner => {
      setTunerData(tuner);
    });

    // 3. Visualizer callback
    audioEngine.onVisualizerData((wave, freq, chroma) => {
      setWaveData(new Uint8Array(wave));
      setFreqData(new Float32Array(freq));
      setChromaData([...chroma]);
    });

    return () => {
      audioEngine.stop();
    };
  }, []);

  // Handle toggling listening
  const handleToggleListening = async () => {
    setErrorMessage(null);
    if (isListening) {
      audioEngine.stop();
      setIsListening(false);
      lastDetectedRef.current = null;
    } else {
      try {
        if (inputMode === 'microphone') {
          await audioEngine.startMicrophone();
        }
        setIsListening(true);
      } catch (err) {
        setIsListening(false);
        setErrorMessage(err instanceof Error ? err.message : 'Microphone access failed');
      }
    }
  };

  // Handle Audio File Upload
  const handleFileUpload = async (file: File) => {
    setErrorMessage(null);
    try {
      setLoadedFileName(file.name);
      await audioEngine.loadAudioFile(file);
      setIsListening(true);
      setInputMode('file');
    } catch (err) {
      setIsListening(false);
      setErrorMessage('Failed to decode audio file: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleUpdateSettings = (newSettings: Partial<AudioSettings>) => {
    audioEngine.updateSettings(newSettings);
    setAudioSettings(audioEngine.getSettings());
  };

  const handleClearProgression = () => {
    setProgression([]);
    lastDetectedRef.current = null;
  };

  const handleRemoveProgressionItem = (id: string) => {
    setProgression(list => list.filter(item => item.id !== id));
  };

  const handleSelectChordFromLib = (chord: ChordDefinition) => {
    setSelectedChordDef(chord);
    setActiveTab('detector');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-400 flex items-center justify-center shadow-[0_0_15px_rgba(244,63,94,0.35)]">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                <span>Guitar Chord Detector</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-mono font-semibold">
                  LIVE DSP
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Harmonic Chromagram • Fretboard Diagrams • Tuner • MIDI Export
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              id="nav-detector-tab"
              onClick={() => setActiveTab('detector')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'detector'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Detector</span>
            </button>

            <button
              id="nav-tuner-tab"
              onClick={() => setActiveTab('tuner')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'tuner'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Tuner</span>
            </button>

            <button
              id="nav-practice-tab"
              onClick={() => setActiveTab('practice')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'practice'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Practice</span>
            </button>

            <button
              id="nav-library-tab"
              onClick={() => setActiveTab('library')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'library'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chord Library</span>
            </button>
          </div>

          {/* Export & Deployment Hub Button */}
          <button
            id="open-export-modal-btn"
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 hover:border-cyan-500/50 transition shadow active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export Center</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Error notification banner if any */}
        {errorMessage && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Audio Control & Input Source Bar */}
        <AudioSettingsBar
          inputMode={inputMode}
          setInputMode={setInputMode}
          settings={audioSettings}
          onUpdateSettings={handleUpdateSettings}
          isListening={isListening}
          onToggleListening={handleToggleListening}
          onFileUpload={handleFileUpload}
          loadedFileName={loadedFileName}
        />

        {/* Tab 1: Real-time Detector View */}
        {activeTab === 'detector' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Identified Chord Card + Live Fretboard */}
            <div className="lg:col-span-5 space-y-6">
              {/* Active Identified Chord Hero Card */}
              <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 shadow-xl backdrop-blur-sm relative overflow-hidden text-center">
                {/* Glow accent */}
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />

                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Real-time Identified Chord
                </span>

                <div className="my-2 min-h-[5rem] flex items-center justify-center">
                  {detectedChord ? (
                    <div className="animate-in zoom-in-90 duration-150">
                      <span className="text-6xl font-extrabold font-mono text-white tracking-tight drop-shadow-[0_0_25px_rgba(244,63,94,0.4)]">
                        {detectedChord.chordKey}
                      </span>
                    </div>
                  ) : (
                    <span className="text-5xl font-mono text-slate-600 font-bold">
                      {isListening ? '...' : '--'}
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-cyan-400 uppercase tracking-wider font-mono">
                  {detectedChord
                    ? detectedChord.fullName
                    : isListening
                    ? 'Listening for Guitar Harmonics...'
                    : 'Click "Start Listening" or Strum Test'}
                </p>

                {/* Confidence Bar */}
                <div className="mt-4 pt-4 border-t border-slate-800/80">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Harmonic Match Confidence</span>
                    <span className="font-mono text-cyan-400">
                      {detectedChord ? `${Math.round(detectedChord.confidence * 100)}%` : '0%'}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-rose-500 transition-all duration-100 rounded-full"
                      style={{
                        width: detectedChord ? `${Math.round(detectedChord.confidence * 100)}%` : '0%'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Fretboard Diagram */}
              <FretboardDiagram
                chord={selectedChordDef}
                confidence={detectedChord?.confidence}
              />
            </div>

            {/* Right Column: Visualizers & Progression Timeline */}
            <div className="lg:col-span-7 space-y-6">
              {/* Harmonic Chroma Wheel / Semitone Equalizer */}
              <ChromaVisualizer
                chroma={chromaData}
                activeNotes={selectedChordDef?.notes || []}
                rootNote={selectedChordDef?.root}
              />

              {/* Waveform & Frequency Spectrum */}
              <WaveformSpectrum
                waveData={waveData}
                freqData={freqData}
              />

              {/* Recorded Progression Timeline */}
              <ProgressionRecorder
                progression={progression}
                onClear={handleClearProgression}
                onRemoveItem={handleRemoveProgressionItem}
                onAddChordManually={chordKey => {
                  setProgression(list => [
                    ...list,
                    {
                      id: `prog-${Date.now()}`,
                      chord: chordKey,
                      fullName: CHORD_DEFINITIONS[chordKey]?.fullName || chordKey,
                      startTime: Date.now(),
                      endTime: Date.now() + 1000,
                      duration: 1.0,
                      confidence: 1.0,
                      timestamp: new Date().toLocaleTimeString()
                    }
                  ]);
                }}
                isRecording={isListening}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Tuner View */}
        {activeTab === 'tuner' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <TunerMode
              tunerData={tunerData}
              isListening={isListening}
            />
            <WaveformSpectrum
              waveData={waveData}
              freqData={freqData}
            />
          </div>
        )}

        {/* Tab 3: Practice Mode */}
        {activeTab === 'practice' && (
          <div className="space-y-6">
            <PracticeMode
              currentDetectedChord={detectedChord}
              onSelectChordForView={chordKey => {
                setSelectedChordDef(getChordDefinition(chordKey));
                setActiveTab('detector');
              }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <FretboardDiagram
                  chord={selectedChordDef}
                  confidence={detectedChord?.confidence}
                />
              </div>
              <div className="lg:col-span-7">
                <ChromaVisualizer
                  chroma={chromaData}
                  activeNotes={selectedChordDef?.notes || []}
                  rootNote={selectedChordDef?.root}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Chord Library */}
        {activeTab === 'library' && (
          <div className="space-y-6">
            <ChordLibrary
              onSelectChord={handleSelectChordFromLib}
            />
            <div className="max-w-md mx-auto">
              <FretboardDiagram
                chord={selectedChordDef}
              />
            </div>
          </div>
        )}
      </main>

      {/* Export & Deployment Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        progression={progression}
      />
    </div>
  );
}
