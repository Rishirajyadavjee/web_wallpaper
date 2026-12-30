import React from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { DisplayMode } from '../../types/eyemotion';
import { ToggleControl } from './Controls';

interface FullscreenSettingsProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const DISPLAY_MODES: { id: DisplayMode; label: string; desc: string }[] = [
  { id: 'combined', label: 'Combined', desc: 'Eyes + Clock' },
  { id: 'eyes-only', label: 'Eyes Only', desc: 'Pure face' },
  { id: 'clock-only', label: 'Clock Only', desc: 'Smart clock' },
];

export const FullscreenSettings: React.FC<FullscreenSettingsProps> = ({
  isFullscreen,
  onToggleFullscreen,
}) => {
  const {
    settings,
    setDisplayMode,
    setKeepScreenAwake,
    setShowRotatePrompt,
    resetToDefaults,
  } = useSettings();

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-white">
          Display &amp; Fullscreen
        </h3>
        <p className="text-xs text-slate-400">
          Choose layout mode, fullscreen state &amp; device behavior
        </p>
      </div>

      {/* Display Mode */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300">
          Display Mode
        </span>
        <div className="grid grid-cols-3 gap-2">
          {DISPLAY_MODES.map((m) => {
            const active = settings.displayMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setDisplayMode(m.id)}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-white'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                }`}
              >
                <div className="text-xs font-semibold">{m.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Action */}
      <button
        type="button"
        onClick={onToggleFullscreen}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
      >
        {isFullscreen ? (
          <>
            <Minimize2 className="w-4 h-4 text-cyan-400" />
            Exit Fullscreen (F)
          </>
        ) : (
          <>
            <Maximize2 className="w-4 h-4 text-cyan-400" />
            Enter Fullscreen (F)
          </>
        )}
      </button>

      <div className="space-y-2">
        <ToggleControl
          label="Keep Screen Awake"
          description="Prevent display sleep using Wake Lock API when supported"
          checked={settings.keepScreenAwake}
          onChange={setKeepScreenAwake}
        />
        <ToggleControl
          label="Portrait Rotate Suggestion"
          description="Suggest landscape mode on portrait phones"
          checked={settings.showRotatePromptOnPortrait}
          onChange={setShowRotatePrompt}
        />
      </div>

      {/* Keyboard Shortcuts */}
      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
        <div className="text-xs font-semibold text-slate-200">
          Keyboard Shortcuts
        </div>
        <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
          <span className="text-slate-400">Fullscreen</span>
          <span className="font-mono text-cyan-300 text-right">F</span>
          <span className="text-slate-400">Pause / Resume</span>
          <span className="font-mono text-cyan-300 text-right">Space</span>
          <span className="text-slate-400">Emotion Picker</span>
          <span className="font-mono text-cyan-300 text-right">E</span>
          <span className="text-slate-400">Hand Tracking</span>
          <span className="font-mono text-cyan-300 text-right">H</span>
        </div>
      </div>

      {/* Reset */}
      <button
        type="button"
        onClick={resetToDefaults}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-semibold text-rose-300 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset All Settings to Default
      </button>
    </div>
  );
};
