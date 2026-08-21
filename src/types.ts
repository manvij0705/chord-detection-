export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type ChordQuality = 
  | 'Major' 
  | 'Minor' 
  | '7' 
  | 'Maj7' 
  | 'm7' 
  | 'sus2' 
  | 'sus4' 
  | 'dim' 
  | 'aug' 
  | '5' 
  | 'add9';

export interface ChordDefinition {
  root: NoteName;
  quality: ChordQuality;
  displayName: string;
  fullName: string;
  notes: NoteName[];
  frets: (number | 'x' | 0)[]; // 6 strings from low E (string 6) to high E (string 1): [E2, A2, D3, G3, B3, E4]
  fingers?: (number | 0 | 'x')[]; // 1: Index, 2: Middle, 3: Ring, 4: Pinky, 'x': mute, 0: open
  baseFret?: number; // Starting fret if higher up the neck (1 = open nut)
  intervals: string[];
}

export interface DetectedChord {
  chordKey: string;
  displayName: string;
  fullName: string;
  root: NoteName;
  quality: ChordQuality;
  confidence: number;
  chroma: number[];
  bassNote?: NoteName;
  timestamp: number;
}

export interface ProgressionItem {
  id: string;
  chord: string;
  fullName: string;
  startTime: number;
  endTime: number;
  duration: number; // in seconds
  confidence: number;
  timestamp: string;
}

export interface TunerResult {
  frequency: number;
  closestNote: NoteName;
  targetFrequency: number;
  centsOff: number;
  octave: number;
  inTune: boolean;
  closestGuitarString?: {
    name: string;
    freq: number;
    octave: number;
  };
}

export type InputMode = 'microphone' | 'file' | 'synth';

export interface AudioSettings {
  sensitivity: number; // 0.1 to 1.0
  noiseGate: number; // -90 dB to -30 dB
  fftSize: number; // 2048, 4096, 8192
  smoothing: number; // 0.1 to 0.95
}
