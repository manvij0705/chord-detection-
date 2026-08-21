import { ChordDefinition, NoteName, ChordQuality } from '../types';

export const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const ENHARMONIC_EQUIVALENTS: Record<string, NoteName> = {
  'Db': 'C#',
  'Eb': 'D#',
  'Gb': 'F#',
  'Ab': 'G#',
  'Bb': 'A#',
};

// Standard Guitar Strings (low E to high e)
export const GUITAR_STRINGS = [
  { name: 'E2', note: 'E' as NoteName, freq: 82.41, octave: 2, stringNum: 6 },
  { name: 'A2', note: 'A' as NoteName, freq: 110.00, octave: 2, stringNum: 5 },
  { name: 'D3', note: 'D' as NoteName, freq: 146.83, octave: 3, stringNum: 4 },
  { name: 'G3', note: 'G' as NoteName, freq: 196.00, octave: 3, stringNum: 3 },
  { name: 'B3', note: 'B' as NoteName, freq: 246.94, octave: 3, stringNum: 2 },
  { name: 'E4', note: 'E' as NoteName, freq: 329.63, octave: 4, stringNum: 1 },
];

export const CHORD_DEFINITIONS: Record<string, ChordDefinition> = {
  // --- MAJOR CHORDS ---
  'C': {
    root: 'C',
    quality: 'Major',
    displayName: 'C',
    fullName: 'C Major',
    notes: ['C', 'E', 'G'],
    frets: ['x', 3, 2, 0, 1, 0],
    fingers: ['x', 3, 2, 0, 1, 0],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'C#': {
    root: 'C#',
    quality: 'Major',
    displayName: 'C#',
    fullName: 'C# Major',
    notes: ['C#', 'F', 'G#'],
    frets: ['x', 4, 3, 1, 2, 1],
    fingers: ['x', 4, 3, 1, 2, 1],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'D': {
    root: 'D',
    quality: 'Major',
    displayName: 'D',
    fullName: 'D Major',
    notes: ['D', 'F#', 'A'],
    frets: ['x', 'x', 0, 2, 3, 2],
    fingers: ['x', 'x', 0, 1, 3, 2],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'D#': {
    root: 'D#',
    quality: 'Major',
    displayName: 'D#',
    fullName: 'D# Major',
    notes: ['D#', 'G', 'A#'],
    frets: ['x', 'x', 1, 3, 4, 3],
    fingers: ['x', 'x', 1, 2, 4, 3],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'E': {
    root: 'E',
    quality: 'Major',
    displayName: 'E',
    fullName: 'E Major',
    notes: ['E', 'G#', 'B'],
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'F': {
    root: 'F',
    quality: 'Major',
    displayName: 'F',
    fullName: 'F Major',
    notes: ['F', 'A', 'C'],
    frets: [1, 3, 3, 2, 1, 1],
    fingers: [1, 3, 4, 2, 1, 1],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'F#': {
    root: 'F#',
    quality: 'Major',
    displayName: 'F#',
    fullName: 'F# Major',
    notes: ['F#', 'A#', 'C#'],
    frets: [2, 4, 4, 3, 2, 2],
    fingers: [1, 3, 4, 2, 1, 1],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'G': {
    root: 'G',
    quality: 'Major',
    displayName: 'G',
    fullName: 'G Major',
    notes: ['G', 'B', 'D'],
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, 0, 0, 0, 3],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'G#': {
    root: 'G#',
    quality: 'Major',
    displayName: 'G#',
    fullName: 'G# Major',
    notes: ['G#', 'C', 'D#'],
    frets: [4, 6, 6, 5, 4, 4],
    fingers: [1, 3, 4, 2, 1, 1],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'A': {
    root: 'A',
    quality: 'Major',
    displayName: 'A',
    fullName: 'A Major',
    notes: ['A', 'C#', 'E'],
    frets: ['x', 0, 2, 2, 2, 0],
    fingers: ['x', 0, 1, 2, 3, 0],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'A#': {
    root: 'A#',
    quality: 'Major',
    displayName: 'A#',
    fullName: 'A# Major',
    notes: ['A#', 'D', 'F'],
    frets: ['x', 1, 3, 3, 3, 1],
    fingers: ['x', 1, 2, 3, 4, 1],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },
  'B': {
    root: 'B',
    quality: 'Major',
    displayName: 'B',
    fullName: 'B Major',
    notes: ['B', 'D#', 'F#'],
    frets: ['x', 2, 4, 4, 4, 2],
    fingers: ['x', 1, 2, 3, 4, 1],
    baseFret: 1,
    intervals: ['1', '3', '5']
  },

  // --- MINOR CHORDS ---
  'Cm': {
    root: 'C',
    quality: 'Minor',
    displayName: 'Cm',
    fullName: 'C Minor',
    notes: ['C', 'D#', 'G'],
    frets: ['x', 3, 5, 5, 4, 3],
    fingers: ['x', 1, 3, 4, 2, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'C#m': {
    root: 'C#',
    quality: 'Minor',
    displayName: 'C#m',
    fullName: 'C# Minor',
    notes: ['C#', 'E', 'G#'],
    frets: ['x', 4, 6, 6, 5, 4],
    fingers: ['x', 1, 3, 4, 2, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'Dm': {
    root: 'D',
    quality: 'Minor',
    displayName: 'Dm',
    fullName: 'D Minor',
    notes: ['D', 'F', 'A'],
    frets: ['x', 'x', 0, 2, 3, 1],
    fingers: ['x', 'x', 0, 2, 3, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'D#m': {
    root: 'D#',
    quality: 'Minor',
    displayName: 'D#m',
    fullName: 'D# Minor',
    notes: ['D#', 'F#', 'A#'],
    frets: ['x', 'x', 1, 3, 4, 2],
    fingers: ['x', 'x', 1, 3, 4, 2],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'Em': {
    root: 'E',
    quality: 'Minor',
    displayName: 'Em',
    fullName: 'E Minor',
    notes: ['E', 'G', 'B'],
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'Fm': {
    root: 'F',
    quality: 'Minor',
    displayName: 'Fm',
    fullName: 'F Minor',
    notes: ['F', 'G#', 'C'],
    frets: [1, 3, 3, 1, 1, 1],
    fingers: [1, 3, 4, 1, 1, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'F#m': {
    root: 'F#',
    quality: 'Minor',
    displayName: 'F#m',
    fullName: 'F# Minor',
    notes: ['F#', 'A', 'C#'],
    frets: [2, 4, 4, 2, 2, 2],
    fingers: [1, 3, 4, 1, 1, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'Gm': {
    root: 'G',
    quality: 'Minor',
    displayName: 'Gm',
    fullName: 'G Minor',
    notes: ['G', 'A#', 'D'],
    frets: [3, 5, 5, 3, 3, 3],
    fingers: [1, 3, 4, 1, 1, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'G#m': {
    root: 'G#',
    quality: 'Minor',
    displayName: 'G#m',
    fullName: 'G# Minor',
    notes: ['G#', 'B', 'D#'],
    frets: [4, 6, 6, 4, 4, 4],
    fingers: [1, 3, 4, 1, 1, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'Am': {
    root: 'A',
    quality: 'Minor',
    displayName: 'Am',
    fullName: 'A Minor',
    notes: ['A', 'C', 'E'],
    frets: ['x', 0, 2, 2, 1, 0],
    fingers: ['x', 0, 2, 3, 1, 0],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'A#m': {
    root: 'A#',
    quality: 'Minor',
    displayName: 'A#m',
    fullName: 'A# Minor',
    notes: ['A#', 'C#', 'F'],
    frets: ['x', 1, 3, 3, 2, 1],
    fingers: ['x', 1, 3, 4, 2, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },
  'Bm': {
    root: 'B',
    quality: 'Minor',
    displayName: 'Bm',
    fullName: 'B Minor',
    notes: ['B', 'D', 'F#'],
    frets: ['x', 2, 4, 4, 3, 2],
    fingers: ['x', 1, 3, 4, 2, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5']
  },

  // --- 7TH CHORDS (Dominant 7th) ---
  'C7': {
    root: 'C',
    quality: '7',
    displayName: 'C7',
    fullName: 'C Dominant 7th',
    notes: ['C', 'E', 'G', 'A#'],
    frets: ['x', 3, 2, 3, 1, 0],
    fingers: ['x', 3, 2, 4, 1, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', 'b7']
  },
  'D7': {
    root: 'D',
    quality: '7',
    displayName: 'D7',
    fullName: 'D Dominant 7th',
    notes: ['D', 'F#', 'A', 'C'],
    frets: ['x', 'x', 0, 2, 1, 2],
    fingers: ['x', 'x', 0, 2, 1, 3],
    baseFret: 1,
    intervals: ['1', '3', '5', 'b7']
  },
  'E7': {
    root: 'E',
    quality: '7',
    displayName: 'E7',
    fullName: 'E Dominant 7th',
    notes: ['E', 'G#', 'B', 'D'],
    frets: [0, 2, 0, 1, 0, 0],
    fingers: [0, 2, 0, 1, 0, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', 'b7']
  },
  'G7': {
    root: 'G',
    quality: '7',
    displayName: 'G7',
    fullName: 'G Dominant 7th',
    notes: ['G', 'B', 'D', 'F'],
    frets: [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, 0, 0, 0, 1],
    baseFret: 1,
    intervals: ['1', '3', '5', 'b7']
  },
  'A7': {
    root: 'A',
    quality: '7',
    displayName: 'A7',
    fullName: 'A Dominant 7th',
    notes: ['A', 'C#', 'E', 'G'],
    frets: ['x', 0, 2, 0, 2, 0],
    fingers: ['x', 0, 2, 0, 3, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', 'b7']
  },
  'B7': {
    root: 'B',
    quality: '7',
    displayName: 'B7',
    fullName: 'B Dominant 7th',
    notes: ['B', 'D#', 'F#', 'A'],
    frets: ['x', 2, 1, 2, 0, 2],
    fingers: ['x', 2, 1, 3, 0, 4],
    baseFret: 1,
    intervals: ['1', '3', '5', 'b7']
  },

  // --- MAJOR 7TH ---
  'Cmaj7': {
    root: 'C',
    quality: 'Maj7',
    displayName: 'Cmaj7',
    fullName: 'C Major 7th',
    notes: ['C', 'E', 'G', 'B'],
    frets: ['x', 3, 2, 0, 0, 0],
    fingers: ['x', 3, 2, 0, 0, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', '7']
  },
  'Fmaj7': {
    root: 'F',
    quality: 'Maj7',
    displayName: 'Fmaj7',
    fullName: 'F Major 7th',
    notes: ['F', 'A', 'C', 'E'],
    frets: ['x', 'x', 3, 2, 1, 0],
    fingers: ['x', 'x', 3, 2, 1, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', '7']
  },
  'Gmaj7': {
    root: 'G',
    quality: 'Maj7',
    displayName: 'Gmaj7',
    fullName: 'G Major 7th',
    notes: ['G', 'B', 'D', 'F#'],
    frets: [3, 2, 0, 0, 0, 2],
    fingers: [2, 1, 0, 0, 0, 3],
    baseFret: 1,
    intervals: ['1', '3', '5', '7']
  },
  'Amaj7': {
    root: 'A',
    quality: 'Maj7',
    displayName: 'Amaj7',
    fullName: 'A Major 7th',
    notes: ['A', 'C#', 'E', 'G#'],
    frets: ['x', 0, 2, 1, 2, 0],
    fingers: ['x', 0, 2, 1, 3, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', '7']
  },

  // --- MINOR 7TH ---
  'Am7': {
    root: 'A',
    quality: 'm7',
    displayName: 'Am7',
    fullName: 'A Minor 7th',
    notes: ['A', 'C', 'E', 'G'],
    frets: ['x', 0, 2, 0, 1, 0],
    fingers: ['x', 0, 2, 0, 1, 0],
    baseFret: 1,
    intervals: ['1', 'b3', '5', 'b7']
  },
  'Dm7': {
    root: 'D',
    quality: 'm7',
    displayName: 'Dm7',
    fullName: 'D Minor 7th',
    notes: ['D', 'F', 'A', 'C'],
    frets: ['x', 'x', 0, 2, 1, 1],
    fingers: ['x', 'x', 0, 2, 1, 1],
    baseFret: 1,
    intervals: ['1', 'b3', '5', 'b7']
  },
  'Em7': {
    root: 'E',
    quality: 'm7',
    displayName: 'Em7',
    fullName: 'E Minor 7th',
    notes: ['E', 'G', 'B', 'D'],
    frets: [0, 2, 0, 0, 0, 0],
    fingers: [0, 2, 0, 0, 0, 0],
    baseFret: 1,
    intervals: ['1', 'b3', '5', 'b7']
  },

  // --- SUSPENDED & SPECIAL ---
  'Dsus4': {
    root: 'D',
    quality: 'sus4',
    displayName: 'Dsus4',
    fullName: 'D Suspended 4th',
    notes: ['D', 'G', 'A'],
    frets: ['x', 'x', 0, 2, 3, 3],
    fingers: ['x', 'x', 0, 1, 2, 4],
    baseFret: 1,
    intervals: ['1', '4', '5']
  },
  'Asus4': {
    root: 'A',
    quality: 'sus4',
    displayName: 'Asus4',
    fullName: 'A Suspended 4th',
    notes: ['A', 'D', 'E'],
    frets: ['x', 0, 2, 2, 3, 0],
    fingers: ['x', 0, 1, 2, 4, 0],
    baseFret: 1,
    intervals: ['1', '4', '5']
  },
  'Dsus2': {
    root: 'D',
    quality: 'sus2',
    displayName: 'Dsus2',
    fullName: 'D Suspended 2nd',
    notes: ['D', 'E', 'A'],
    frets: ['x', 'x', 0, 2, 3, 0],
    fingers: ['x', 'x', 0, 1, 3, 0],
    baseFret: 1,
    intervals: ['1', '2', '5']
  },
  'Asus2': {
    root: 'A',
    quality: 'sus2',
    displayName: 'Asus2',
    fullName: 'A Suspended 2nd',
    notes: ['A', 'B', 'E'],
    frets: ['x', 0, 2, 2, 0, 0],
    fingers: ['x', 0, 1, 2, 0, 0],
    baseFret: 1,
    intervals: ['1', '2', '5']
  },
  'Cadd9': {
    root: 'C',
    quality: 'add9',
    displayName: 'Cadd9',
    fullName: 'C Add 9',
    notes: ['C', 'E', 'G', 'D'],
    frets: ['x', 3, 2, 0, 3, 0],
    fingers: ['x', 2, 1, 0, 3, 0],
    baseFret: 1,
    intervals: ['1', '3', '5', '9']
  },
  // Power Chords (5th)
  'E5': {
    root: 'E',
    quality: '5',
    displayName: 'E5',
    fullName: 'E Power Chord',
    notes: ['E', 'B'],
    frets: [0, 2, 2, 'x', 'x', 'x'],
    fingers: [0, 1, 2, 'x', 'x', 'x'],
    baseFret: 1,
    intervals: ['1', '5']
  },
  'A5': {
    root: 'A',
    quality: '5',
    displayName: 'A5',
    fullName: 'A Power Chord',
    notes: ['A', 'E'],
    frets: ['x', 0, 2, 2, 'x', 'x'],
    fingers: ['x', 0, 1, 2, 'x', 'x'],
    baseFret: 1,
    intervals: ['1', '5']
  },
  'D5': {
    root: 'D',
    quality: '5',
    displayName: 'D5',
    fullName: 'D Power Chord',
    notes: ['D', 'A'],
    frets: ['x', 'x', 0, 2, 3, 'x'],
    fingers: ['x', 'x', 0, 1, 2, 'x'],
    baseFret: 1,
    intervals: ['1', '5']
  },
  'G5': {
    root: 'G',
    quality: '5',
    displayName: 'G5',
    fullName: 'G Power Chord',
    notes: ['G', 'D'],
    frets: [3, 5, 5, 'x', 'x', 'x'],
    fingers: [1, 3, 4, 'x', 'x', 'x'],
    baseFret: 1,
    intervals: ['1', '5']
  }
};

// Generate fallback chord definition if not in dictionary
export function getChordDefinition(chordKey: string): ChordDefinition {
  if (CHORD_DEFINITIONS[chordKey]) {
    return CHORD_DEFINITIONS[chordKey];
  }

  // Parse root and quality
  let root: NoteName = 'C';
  let quality: ChordQuality = 'Major';

  if (chordKey.includes('#')) {
    root = chordKey.substring(0, 2) as NoteName;
    const qualStr = chordKey.substring(2);
    quality = (qualStr === 'm' ? 'Minor' : qualStr === '7' ? '7' : qualStr === 'maj7' ? 'Maj7' : 'Major') as ChordQuality;
  } else {
    root = chordKey.substring(0, 1) as NoteName;
    const qualStr = chordKey.substring(1);
    quality = (qualStr === 'm' ? 'Minor' : qualStr === '7' ? '7' : qualStr === 'maj7' ? 'Maj7' : 'Major') as ChordQuality;
  }

  return {
    root,
    quality,
    displayName: chordKey,
    fullName: `${root} ${quality}`,
    notes: [root],
    frets: ['x', 'x', 0, 2, 3, 2],
    intervals: ['1', '3', '5']
  };
}

// Common Practice Progressions
export interface ProgressionPreset {
  id: string;
  name: string;
  genre: string;
  chords: string[];
  description: string;
}

export const PRACTICE_PROGRESSIONS: ProgressionPreset[] = [
  {
    id: 'pop-1',
    name: 'The 4-Chord Pop Wonder (I - V - vi - IV)',
    genre: 'Pop / Rock',
    chords: ['C', 'G', 'Am', 'F'],
    description: 'Used in hundreds of iconic songs (Let It Be, Don\'t Stop Believin\', Someone Like You).'
  },
  {
    id: 'acoustic-folk',
    name: 'Acoustic Folk Classic (G - Em - C - D)',
    genre: 'Folk / Country',
    chords: ['G', 'Em', 'C', 'D'],
    description: 'The golden progression of open-chord acoustic strumming (Stand By Me).'
  },
  {
    id: 'jazz-ii-v-i',
    name: 'Jazz Cadence (ii - V - I)',
    genre: 'Jazz / Soul',
    chords: ['Dm7', 'G7', 'Cmaj7'],
    description: 'The definitive foundation of jazz harmony and smooth voice leading.'
  },
  {
    id: 'blues-12-bar',
    name: '12-Bar Blues in E',
    genre: 'Blues / Rock n Roll',
    chords: ['E7', 'A7', 'E7', 'B7', 'A7', 'E7'],
    description: 'Electric & acoustic blues shuffle progression.'
  },
  {
    id: 'rock-power',
    name: 'Heavy Rock Anthem',
    genre: 'Hard Rock',
    chords: ['E5', 'G5', 'A5', 'D5'],
    description: 'Punchy power chords for high-energy rhythm playing.'
  },
  {
    id: 'indie-sus',
    name: 'Melodic Indie (D - Dsus4 - Dsus2 - A)',
    genre: 'Indie / Ambient',
    chords: ['D', 'Dsus4', 'Dsus2', 'Asus4'],
    description: 'Lush suspended embellishments on open D and A chords.'
  }
];
