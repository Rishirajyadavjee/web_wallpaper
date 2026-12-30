import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { BackgroundPattern } from '../../types/eyemotion';
import { ColorControl, SliderControl } from '../SettingsPanel/Controls';

const PATTERNS: { id: BackgroundPattern; label: string }[] = [
  { id: 'pure-black', label: 'Pure Black' },
  { id: 'dark-grey', label: 'Dark Grey' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'solid', label: 'Solid Colour' },
  { id: 'stars', label: 'Starfield' },
  { id: 'dots', label: 'Minimal Dots' },
  { id: 'neon-grid', label: 'Neon Grid' },
  { id: 'particles', label: 'Particles' },
  { id: 'custom-image', label: 'Custom Image' },
];

export const BackgroundSelector: React.FC = () => {
  const { settings, updateBackground } = useSettings();
  const { background } = settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      setUploadError('Image too large (max 3.5 MB for local storage).');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateBackground({
          pattern: 'custom-image',
          customImageDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-white">
          Background &amp; Patterns
        </h3>
        <p className="text-xs text-slate-400">
          Keep pure black for OLED or add subtle ambient patterns
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {PATTERNS.map((p) => {
          const active = background.pattern === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => updateBackground({ pattern: p.id })}
              className={`px-2.5 py-2.5 rounded-xl border text-xs font-medium transition-all text-center ${
                active
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {background.pattern === 'solid' && (
        <ColorControl
          label="Background Colour"
          value={background.solidColor}
          onChange={(v) => updateBackground({ solidColor: v })}
        />
      )}

      {background.pattern === 'gradient' && (
        <div className="space-y-2">
          <ColorControl
            label="Outer Gradient Colour"
            value={background.gradientFrom}
            onChange={(v) => updateBackground({ gradientFrom: v })}
          />
          <ColorControl
            label="Center Glow Colour"
            value={background.gradientTo}
            onChange={(v) => updateBackground({ gradientTo: v })}
          />
        </div>
      )}

      {(background.pattern === 'stars' ||
        background.pattern === 'dots' ||
        background.pattern === 'neon-grid' ||
        background.pattern === 'particles') && (
        <ColorControl
          label="Pattern Accent Colour"
          value={background.accentColor}
          onChange={(v) => updateBackground({ accentColor: v })}
        />
      )}

      {background.pattern === 'custom-image' && (
        <div className="space-y-2 p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-medium transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              {background.customImageDataUrl ? 'Change Image' : 'Upload Image'}
            </button>
            {background.customImageDataUrl && (
              <button
                type="button"
                onClick={() =>
                  updateBackground({
                    customImageDataUrl: null,
                    pattern: 'pure-black',
                  })
                }
                className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                title="Remove custom image"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {uploadError && (
            <p className="text-[11px] text-rose-400">{uploadError}</p>
          )}
        </div>
      )}

      <div className="space-y-3 pt-2 border-t border-white/10">
        <SliderControl
          label="Pattern Intensity"
          value={background.intensity}
          min={0.1}
          max={1.0}
          step={0.05}
          onChange={(v) => updateBackground({ intensity: v })}
        />
        <SliderControl
          label="Pattern Animation Speed"
          value={background.animationSpeed}
          min={0.2}
          max={2.5}
          step={0.05}
          unit="x"
          onChange={(v) => updateBackground({ animationSpeed: v })}
        />
      </div>
    </div>
  );
};
