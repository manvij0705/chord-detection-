import { ProgressionItem } from '../types';
import { CHORD_DEFINITIONS, NOTE_NAMES } from './chordDatabase';

// --- Export to ChordSheet / ChordPro Text ---
export function exportToChordSheet(progression: ProgressionItem[], title = 'My Guitar Progression'): string {
  const lines: string[] = [];
  lines.push(`{title: ${title}}`);
  lines.push(`{subtitle: Recorded with AI Guitar Chord Detector}`);
  lines.push(`{date: ${new Date().toLocaleDateString()}}`);
  lines.push('');
  lines.push('[Verse / Progression]');

  // Group chords in measures of 4 or line chunks
  let currentLine = '';
  progression.forEach((item, idx) => {
    const chordStr = `[${item.chord}]`;
    const space = '   ';
    currentLine += `${chordStr}${space}`;
    if ((idx + 1) % 4 === 0 || idx === progression.length - 1) {
      lines.push(currentLine.trimEnd());
      currentLine = '';
    }
  });

  lines.push('');
  lines.push('--- Detailed Timeline ---');
  progression.forEach(item => {
    const start = (item.startTime / 1000).toFixed(1);
    const dur = item.duration.toFixed(1);
    lines.push(`${start}s - ${item.chord} (${item.fullName}) [${dur}s duration, ${Math.round(item.confidence * 100)}% conf]`);
  });

  return lines.join('\n');
}

// --- Export to JSON ---
export function exportToJSON(progression: ProgressionItem[], title = 'Guitar Chord Session'): string {
  const data = {
    title,
    exportDate: new Date().toISOString(),
    itemCount: progression.length,
    totalDurationSec: progression.length > 0 
      ? ((progression[progression.length - 1].endTime - progression[0].startTime) / 1000).toFixed(2)
      : '0',
    progression: progression.map(item => ({
      chord: item.chord,
      fullName: item.fullName,
      startTimeSec: +(item.startTime / 1000).toFixed(2),
      endTimeSec: +(item.endTime / 1000).toFixed(2),
      durationSec: +item.duration.toFixed(2),
      confidence: +item.confidence.toFixed(2),
      notes: CHORD_DEFINITIONS[item.chord]?.notes || []
    }))
  };

  return JSON.stringify(data, null, 2);
}

// --- Export to Standard MIDI (.mid) Binary Format ---
// Creates a Type 0 MIDI file with Track chunks, Tempo 120 BPM, and chord note events
export function exportToMIDI(progression: ProgressionItem[], title = 'Guitar Chords'): Blob {
  // Helper to convert chord to MIDI note numbers
  const chordToMidiNotes = (chordKey: string): number[] => {
    const chord = CHORD_DEFINITIONS[chordKey];
    if (!chord) return [60, 64, 67]; // fallback C4 E4 G4

    const frets = chord.frets;
    // Standard guitar string base MIDI numbers: E2=40, A2=45, D3=50, G3=55, B3=59, E4=64
    const stringBaseMidi = [40, 45, 50, 55, 59, 64];
    const midiNotes: number[] = [];

    frets.forEach((fret, stringIdx) => {
      if (fret !== 'x') {
        const fretNum = typeof fret === 'number' ? fret : 0;
        midiNotes.push(stringBaseMidi[stringIdx] + fretNum);
      }
    });

    return midiNotes.length > 0 ? midiNotes : [60, 64, 67];
  };

  // Variable-length quantity encoder for MIDI delta-times
  const writeVarLength = (value: number): number[] => {
    const buffer: number[] = [];
    let v = value;
    buffer.push(v & 0x7f);
    while ((v >>= 7) > 0) {
      buffer.unshift((v & 0x7f) | 0x80);
    }
    return buffer;
  };

  const ticksPerQuarterNote = 480;
  const bpm = 120;
  const msPerTick = (60000 / (bpm * ticksPerQuarterNote));

  // Build Track Events
  const trackEvents: number[] = [];

  // Track Name meta event
  const titleBytes = Array.from(new TextEncoder().encode(title));
  trackEvents.push(0x00, 0xff, 0x03, titleBytes.length, ...titleBytes);

  // Set Tempo (120 bpm = 500,000 microseconds per quarter note)
  trackEvents.push(0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20);

  // Program Change to Acoustic Nylon Guitar (Program 24/0x18 or Acoustic Steel 25/0x19)
  trackEvents.push(0x00, 0xc0, 0x19);

  let lastTimestampMs = 0;

  progression.forEach(item => {
    const startMs = item.startTime;
    const durMs = Math.max(250, item.duration * 1000);
    const notes = chordToMidiNotes(item.chord);

    // Delta time before chord starts
    const deltaMs = Math.max(0, startMs - lastTimestampMs);
    const deltaTicks = Math.round(deltaMs / msPerTick);

    // Note On for all chord notes
    notes.forEach((note, nIdx) => {
      const dt = nIdx === 0 ? deltaTicks : 0;
      trackEvents.push(...writeVarLength(dt));
      trackEvents.push(0x90, note, 0x5a); // Note On channel 0, velocity 90
    });

    // Note Off for all chord notes
    const durTicks = Math.round(durMs / msPerTick);
    notes.forEach((note, nIdx) => {
      const dt = nIdx === 0 ? durTicks : 0;
      trackEvents.push(...writeVarLength(dt));
      trackEvents.push(0x80, note, 0x00); // Note Off
    });

    lastTimestampMs = startMs + durMs;
  });

  // End of Track meta event
  trackEvents.push(0x00, 0xff, 0x2f, 0x00);

  // Header Chunk: "MThd" (4 bytes), length (4 bytes = 6), format 0, 1 track, ticks
  const header = [
    0x4d, 0x54, 0x68, 0x64, // "MThd"
    0x00, 0x00, 0x00, 0x06, // length 6
    0x00, 0x00,             // format 0
    0x00, 0x01,             // 1 track
    (ticksPerQuarterNote >> 8) & 0xff, ticksPerQuarterNote & 0xff // ticks
  ];

  // Track Chunk: "MTrk" (4 bytes), length (4 bytes), track data
  const trackLen = trackEvents.length;
  const trackHeader = [
    0x4d, 0x54, 0x72, 0x6b, // "MTrk"
    (trackLen >> 24) & 0xff,
    (trackLen >> 16) & 0xff,
    (trackLen >> 8) & 0xff,
    trackLen & 0xff
  ];

  const fullMidi = new Uint8Array([...header, ...trackHeader, ...trackEvents]);
  return new Blob([fullMidi], { type: 'audio/midi' });
}

// Download file utility
export function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Download string as text file
export function downloadText(content: string, filename: string, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  downloadFile(blob, filename);
}
