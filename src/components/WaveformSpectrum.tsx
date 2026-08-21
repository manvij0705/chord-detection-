import React, { useRef, useEffect } from 'react';

interface WaveformSpectrumProps {
  waveData: Uint8Array;
  freqData: Float32Array;
  mode?: 'waveform' | 'spectrum' | 'both';
}

export const WaveformSpectrum: React.FC<WaveformSpectrumProps> = ({
  waveData,
  freqData,
  mode = 'both'
}) => {
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const freqCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render Waveform
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas || waveData.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Center grid line
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Waveform line
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#06b6d4'; // Cyan
    ctx.beginPath();

    const sliceWidth = (width * 1.0) / waveData.length;
    let x = 0;

    for (let i = 0; i < waveData.length; i++) {
      const v = waveData[i] / 128.0;
      const y = (v * height) / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      x += sliceWidth;
    }

    ctx.lineTo(width, height / 2);
    ctx.stroke();
  }, [waveData]);

  // Render Frequency Spectrum
  useEffect(() => {
    const canvas = freqCanvasRef.current;
    if (!canvas || freqData.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    const barCount = 64;
    const barWidth = width / barCount;

    for (let i = 0; i < barCount; i++) {
      // Focus on lower bins (guitar fundamentals 80Hz - 1500Hz)
      const binIdx = Math.floor((i / barCount) * (freqData.length / 4));
      const db = freqData[binIdx] || -100;
      // Convert db (-100 to 0) to height
      const norm = Math.max(0, (db + 90) / 90);
      const barHeight = norm * (height - 4);

      const x = i * barWidth;
      const y = height - barHeight;

      // Gradient color from blue to purple/amber
      const gradient = ctx.createLinearGradient(0, height, 0, y);
      gradient.addColorStop(0, '#0284c7');
      gradient.addColorStop(1, '#f43f5e');

      ctx.fillStyle = gradient;
      ctx.fillRect(x + 1, y, Math.max(1, barWidth - 2), barHeight);
    }
  }, [freqData]);

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-4 shadow-xl backdrop-blur-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Waveform */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Oscilloscope Waveform
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Time Domain</span>
          </div>
          <canvas
            ref={waveCanvasRef}
            width={340}
            height={80}
            className="w-full h-20 rounded-xl bg-slate-950 border border-slate-800/80"
          />
        </div>

        {/* Frequency Spectrum */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Frequency Spectrum (FFT)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">80Hz - 2kHz</span>
          </div>
          <canvas
            ref={freqCanvasRef}
            width={340}
            height={80}
            className="w-full h-20 rounded-xl bg-slate-950 border border-slate-800/80"
          />
        </div>
      </div>
    </div>
  );
};
