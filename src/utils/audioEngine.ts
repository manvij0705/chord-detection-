import { NoteName, DetectedChord, TunerResult, AudioSettings } from '../types';
import { NOTE_NAMES, GUITAR_STRINGS, CHORD_DEFINITIONS } from './chordDatabase';

// Template dictionary for chroma matching
interface ChordTemplate {
  name: string;
  fullName: string;
  root: NoteName;
  quality: any;
  vector: number[];
}

function buildAllChordTemplates(): ChordTemplate[] {
  const templates: ChordTemplate[] = [];

  for (let rootIdx = 0; rootIdx < 12; rootIdx++) {
    const rootName = NOTE_NAMES[rootIdx];

    // Helper to build normalized chroma vector
    const makeVector = (intervals: number[], weights: number[]): number[] => {
      const vec = new Array(12).fill(0);
      for (let i = 0; i < intervals.length; i++) {
        const pitchClass = (rootIdx + intervals[i]) % 12;
        vec[pitchClass] = weights[i];
      }
      return vec;
    };

    // 1. Major Triad (1, 3, 5) -> [0, 4, 7]
    templates.push({
      name: rootName,
      fullName: `${rootName} Major`,
      root: rootName,
      quality: 'Major',
      vector: makeVector([0, 4, 7], [1.0, 0.85, 0.8])
    });

    // 2. Minor Triad (1, b3, 5) -> [0, 3, 7]
    templates.push({
      name: `${rootName}m`,
      fullName: `${rootName} Minor`,
      root: rootName,
      quality: 'Minor',
      vector: makeVector([0, 3, 7], [1.0, 0.85, 0.8])
    });

    // 3. Dominant 7th (1, 3, 5, b7) -> [0, 4, 7, 10]
    templates.push({
      name: `${rootName}7`,
      fullName: `${rootName} Dominant 7th`,
      root: rootName,
      quality: '7',
      vector: makeVector([0, 4, 7, 10], [1.0, 0.8, 0.75, 0.7])
    });

    // 4. Major 7th (1, 3, 5, 7) -> [0, 4, 7, 11]
    templates.push({
      name: `${rootName}maj7`,
      fullName: `${rootName} Major 7th`,
      root: rootName,
      quality: 'Maj7',
      vector: makeVector([0, 4, 7, 11], [1.0, 0.8, 0.75, 0.7])
    });

    // 5. Minor 7th (1, b3, 5, b7) -> [0, 3, 7, 10]
    templates.push({
      name: `${rootName}m7`,
      fullName: `${rootName} Minor 7th`,
      root: rootName,
      quality: 'm7',
      vector: makeVector([0, 3, 7, 10], [1.0, 0.8, 0.75, 0.7])
    });

    // 6. Suspended 4th (1, 4, 5) -> [0, 5, 7]
    templates.push({
      name: `${rootName}sus4`,
      fullName: `${rootName} Sus4`,
      root: rootName,
      quality: 'sus4',
      vector: makeVector([0, 5, 7], [1.0, 0.85, 0.8])
    });

    // 7. Suspended 2nd (1, 2, 5) -> [0, 2, 7]
    templates.push({
      name: `${rootName}sus2`,
      fullName: `${rootName} Sus2`,
      root: rootName,
      quality: 'sus2',
      vector: makeVector([0, 2, 7], [1.0, 0.85, 0.8])
    });

    // 8. Power Chord 5th (1, 5) -> [0, 7]
    templates.push({
      name: `${rootName}5`,
      fullName: `${rootName} 5th (Power)`,
      root: rootName,
      quality: '5',
      vector: makeVector([0, 7], [1.0, 0.9])
    });
  }

  return templates;
}

const ALL_TEMPLATES = buildAllChordTemplates();

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | AudioBufferSourceNode | null = null;
  private isRunning = false;
  private animFrameId: number | null = null;
  private fileBuffer: AudioBuffer | null = null;
  private fileSourceNode: AudioBufferSourceNode | null = null;
  private fileGainNode: GainNode | null = null;
  
  // Settings
  private settings: AudioSettings = {
    sensitivity: 0.6,
    noiseGate: -70, // dB
    fftSize: 4096,
    smoothing: 0.8
  };

  // Callbacks
  private onChordDetectedCallback: ((chord: DetectedChord | null) => void) | null = null;
  private onTunerDataCallback: ((tuner: TunerResult | null) => void) | null = null;
  private onVisualizerDataCallback: ((waveData: Uint8Array, freqData: Float32Array, chroma: number[]) => void) | null = null;

  public async initAudioContext(): Promise<AudioContext> {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  public updateSettings(newSettings: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    if (this.analyser) {
      if (newSettings.fftSize && (newSettings.fftSize === 2048 || newSettings.fftSize === 4096 || newSettings.fftSize === 8192)) {
        this.analyser.fftSize = newSettings.fftSize;
      }
      if (newSettings.smoothing !== undefined) {
        this.analyser.smoothingTimeConstant = newSettings.smoothing;
      }
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  // --- Start Microphone ---
  public async startMicrophone(): Promise<void> {
    this.stop();
    const ctx = await this.initAudioContext();

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
          channelCount: 1
        },
        video: false
      });

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = this.settings.fftSize;
      this.analyser.smoothingTimeConstant = this.settings.smoothing;

      const micSource = ctx.createMediaStreamSource(this.micStream);
      micSource.connect(this.analyser);
      this.sourceNode = micSource;

      this.isRunning = true;
      this.startAnalysisLoop();
    } catch (err) {
      this.stop();
      throw new Error(`Microphone access error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // --- Load and Play Audio File ---
  public async loadAudioFile(file: File): Promise<void> {
    this.stop();
    const ctx = await this.initAudioContext();

    const arrayBuffer = await file.arrayBuffer();
    this.fileBuffer = await ctx.decodeAudioData(arrayBuffer);

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = this.settings.fftSize;
    this.analyser.smoothingTimeConstant = this.settings.smoothing;

    this.fileSourceNode = ctx.createBufferSource();
    this.fileSourceNode.buffer = this.fileBuffer;
    this.fileSourceNode.loop = true;

    this.fileGainNode = ctx.createGain();
    this.fileGainNode.gain.value = 0.8;

    this.fileSourceNode.connect(this.analyser);
    this.analyser.connect(this.fileGainNode);
    this.fileGainNode.connect(ctx.destination);

    this.fileSourceNode.start(0);
    this.isRunning = true;
    this.startAnalysisLoop();
  }

  // --- Synthesize Acoustic Guitar Strum (Karplus-Strong / Resonance Filter) ---
  public async playGuitarChord(chordKey: string, arpeggio: boolean = false): Promise<void> {
    const ctx = await this.initAudioContext();
    const chord = CHORD_DEFINITIONS[chordKey];
    if (!chord) return;

    // String base frequencies in Standard Tuning: E2=82.41, A2=110, D3=146.83, G3=196, B3=246.94, E4=329.63
    const stringBaseFreqs = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];

    const now = ctx.currentTime;
    const frets = chord.frets;

    frets.forEach((fret, stringIdx) => {
      if (fret === 'x') return;
      const fretNum = typeof fret === 'number' ? fret : 0;
      // Freq = baseFreq * 2^(fret/12)
      const freq = stringBaseFreqs[stringIdx] * Math.pow(2, fretNum / 12);
      const stringStartTime = now + (arpeggio ? stringIdx * 0.08 : stringIdx * 0.025);

      this.playSyntheticPluck(ctx, freq, stringStartTime, 2.5);
    });
  }

  private playSyntheticPluck(ctx: AudioContext, frequency: number, startTime: number, duration: number) {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Warm guitar tone mixture: triangle + sawtooth with lowpass envelope
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(frequency * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(frequency * 6, startTime);
    filter.frequency.exponentialRampToValueAtTime(frequency * 1.5, startTime + duration * 0.6);

    // Pluck amplitude ADSR
    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.linearRampToValueAtTime(0.25, startTime + 0.008);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);

    // Also route to analyzer if listening so app visualizer detects synthetic strum
    if (this.analyser) {
      gainNode.connect(this.analyser);
    }
    gainNode.connect(ctx.destination);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration);
    osc2.stop(startTime + duration);
  }

  // --- Analysis Loop ---
  private startAnalysisLoop() {
    if (!this.analyser || !this.ctx) return;

    const bufferLength = this.analyser.frequencyBinCount;
    const freqData = new Float32Array(bufferLength);
    const timeData = new Uint8Array(bufferLength);
    const floatTimeData = new Float32Array(bufferLength);

    const loop = () => {
      if (!this.isRunning || !this.analyser || !this.ctx) return;

      this.analyser.getFloatFrequencyData(freqData);
      this.analyser.getByteTimeDomainData(timeData);
      this.analyser.getFloatTimeDomainData(floatTimeData);

      // Check overall RMS energy
      let sumSquares = 0;
      for (let i = 0; i < floatTimeData.length; i++) {
        sumSquares += floatTimeData[i] * floatTimeData[i];
      }
      const rms = Math.sqrt(sumSquares / floatTimeData.length);
      const rmsDb = 20 * Math.log10(Math.max(rms, 1e-6));

      // 1. Chromagram Computation
      const chroma = this.computeChromagram(freqData, this.ctx.sampleRate, bufferLength);

      // Notify Visualizer
      if (this.onVisualizerDataCallback) {
        this.onVisualizerDataCallback(timeData, freqData, chroma);
      }

      // 2. Chord Detection (if energy is above noise gate)
      if (rmsDb > this.settings.noiseGate && rms > 0.005) {
        const detected = this.matchChord(chroma);
        if (detected && detected.confidence >= (1 - this.settings.sensitivity) * 0.7) {
          if (this.onChordDetectedCallback) {
            this.onChordDetectedCallback(detected);
          }
        } else {
          if (this.onChordDetectedCallback) {
            this.onChordDetectedCallback(null);
          }
        }
      } else {
        if (this.onChordDetectedCallback) {
          this.onChordDetectedCallback(null);
        }
      }

      // 3. Tuner Pitch Detection (Autocorrelation)
      if (rmsDb > this.settings.noiseGate && rms > 0.008) {
        const pitch = this.detectPitchAutocorrelation(floatTimeData, this.ctx.sampleRate);
        if (pitch && pitch > 65 && pitch < 1200) {
          const tunerResult = this.computeTunerResult(pitch);
          if (this.onTunerDataCallback) {
            this.onTunerDataCallback(tunerResult);
          }
        } else {
          if (this.onTunerDataCallback) {
            this.onTunerDataCallback(null);
          }
        }
      } else {
        if (this.onTunerDataCallback) {
          this.onTunerDataCallback(null);
        }
      }

      this.animFrameId = requestAnimationFrame(loop);
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  // --- Chromagram Calculation ---
  private computeChromagram(spectrumDb: Float32Array, sampleRate: number, binCount: number): number[] {
    const chroma = new Array(12).fill(0);
    const nyquist = sampleRate / 2;
    const binWidth = nyquist / binCount;

    // Guitar standard frequency range: 75Hz to ~1400Hz covers fundamentals and first 3 harmonics
    const minFreq = 75;
    const maxFreq = 1400;

    for (let bin = 0; bin < binCount; bin++) {
      const freq = bin * binWidth;
      if (freq >= minFreq && freq <= maxFreq) {
        const db = spectrumDb[bin];
        if (db > -80) {
          // Convert dB to linear amplitude
          const amp = Math.pow(10, (db + 80) / 40);

          // Frequency to exact MIDI note: 69 + 12 * log2(freq / 440)
          const midi = 69 + 12 * Math.log2(freq / 440);
          const noteIndex = Math.round(midi) % 12;
          const pitchClass = (noteIndex + 12) % 12;

          // Bass harmonics boost weighting
          const bassWeight = freq < 300 ? 1.4 : 1.0;
          chroma[pitchClass] += amp * bassWeight;
        }
      }
    }

    // Normalize chroma vector to max 1.0
    let max = 0;
    for (let i = 0; i < 12; i++) {
      if (chroma[i] > max) max = chroma[i];
    }
    if (max > 0) {
      for (let i = 0; i < 12; i++) {
        chroma[i] = chroma[i] / max;
      }
    }

    return chroma;
  }

  // --- Chord Matching via Cosine Similarity ---
  private matchChord(chroma: number[]): DetectedChord | null {
    let bestMatch: ChordTemplate | null = null;
    let highestScore = -1;

    for (const t of ALL_TEMPLATES) {
      let dot = 0;
      let magA = 0;
      let magB = 0;

      for (let i = 0; i < 12; i++) {
        dot += chroma[i] * t.vector[i];
        magA += chroma[i] * chroma[i];
        magB += t.vector[i] * t.vector[i];
      }

      if (magA === 0 || magB === 0) continue;
      const cosineSim = dot / (Math.sqrt(magA) * Math.sqrt(magB));

      // Extra bonus if root note has strong energy in the chromagram
      const rootIndex = NOTE_NAMES.indexOf(t.root);
      const rootBonus = chroma[rootIndex] * 0.1;
      const score = cosineSim + rootBonus;

      if (score > highestScore) {
        highestScore = score;
        bestMatch = t;
      }
    }

    if (!bestMatch || highestScore < 0.45) return null;

    // Normalizing confidence score between 0 and 1
    const confidence = Math.min(1, Math.max(0, (highestScore - 0.35) / 0.65));

    return {
      chordKey: bestMatch.name,
      displayName: bestMatch.name,
      fullName: bestMatch.fullName,
      root: bestMatch.root,
      quality: bestMatch.quality,
      confidence,
      chroma: [...chroma],
      timestamp: Date.now()
    };
  }

  // --- Autocorrelation Pitch Detector for Tuner ---
  private detectPitchAutocorrelation(buffer: Float32Array, sampleRate: number): number | null {
    const SIZE = buffer.length;
    let sum = 0;
    for (let i = 0; i < SIZE; i++) {
      sum += buffer[i] * buffer[i];
    }
    const rms = Math.sqrt(sum / SIZE);
    if (rms < 0.01) return null; // Signal too weak

    // Trim edges to find active wave
    let r1 = 0;
    let r2 = SIZE - 1;
    const thres = 0.2;
    for (let i = 0; i < SIZE / 2; i++) {
      if (Math.abs(buffer[i]) < thres) {
        r1 = i;
        break;
      }
    }
    for (let i = 1; i < SIZE / 2; i++) {
      if (Math.abs(buffer[SIZE - i]) < thres) {
        r2 = SIZE - i;
        break;
      }
    }

    const trimmed = buffer.slice(r1, r2);
    const c = new Array(trimmed.length).fill(0);

    for (let i = 0; i < trimmed.length; i++) {
      for (let j = 0; j < trimmed.length - i; j++) {
        c[i] = c[i] + trimmed[j] * trimmed[j + i];
      }
    }

    let d = 0;
    while (c[d] > c[d + 1]) d++;
    let maxval = -1;
    let maxpos = -1;
    for (let i = d; i < trimmed.length; i++) {
      if (c[i] > maxval) {
        maxval = c[i];
        maxpos = i;
      }
    }

    let T0 = maxpos;
    if (T0 === -1 || T0 === 0) return null;

    // Parabolic interpolation for sub-sample accuracy
    const x1 = c[T0 - 1];
    const x2 = c[T0];
    const x3 = c[T0 + 1];
    const a = (x1 + x3 - 2 * x2) / 2;
    const b = (x3 - x1) / 2;
    if (a) {
      T0 = T0 - b / (2 * a);
    }

    return sampleRate / T0;
  }

  // --- Compute Cents & Closest Note for Tuner ---
  private computeTunerResult(frequency: number): TunerResult {
    // 69 is A4 (440Hz)
    const midiNumber = 69 + 12 * Math.log2(frequency / 440);
    const roundedMidi = Math.round(midiNumber);
    const centsOff = Math.round((midiNumber - roundedMidi) * 100);
    const noteIndex = (roundedMidi % 12 + 12) % 12;
    const noteName = NOTE_NAMES[noteIndex];
    const octave = Math.floor(roundedMidi / 12) - 1;
    const targetFrequency = 440 * Math.pow(2, (roundedMidi - 69) / 12);

    // Check closest standard guitar string
    let closestGuitarString = GUITAR_STRINGS[0];
    let minFreqDiff = Math.abs(frequency - GUITAR_STRINGS[0].freq);
    for (const gString of GUITAR_STRINGS) {
      const diff = Math.abs(frequency - gString.freq);
      if (diff < minFreqDiff) {
        minFreqDiff = diff;
        closestGuitarString = gString;
      }
    }

    return {
      frequency: Math.round(frequency * 10) / 10,
      closestNote: noteName,
      targetFrequency: Math.round(targetFrequency * 10) / 10,
      centsOff,
      octave,
      inTune: Math.abs(centsOff) <= 3,
      closestGuitarString
    };
  }

  // --- Listener Subscriptions ---
  public onChordDetected(cb: (chord: DetectedChord | null) => void) {
    this.onChordDetectedCallback = cb;
  }

  public onTunerData(cb: (tuner: TunerResult | null) => void) {
    this.onTunerDataCallback = cb;
  }

  public onVisualizerData(cb: (waveData: Uint8Array, freqData: Float32Array, chroma: number[]) => void) {
    this.onVisualizerDataCallback = cb;
  }

  // --- Stop Engine ---
  public stop() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.fileSourceNode) {
      try {
        this.fileSourceNode.stop();
        this.fileSourceNode.disconnect();
      } catch {
        // ignore already stopped
      }
      this.fileSourceNode = null;
    }

    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // ignore
      }
      this.sourceNode = null;
    }

    this.isRunning = false;

    if (this.onChordDetectedCallback) this.onChordDetectedCallback(null);
    if (this.onTunerDataCallback) this.onTunerDataCallback(null);
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }
}

export const audioEngine = new AudioEngine();
