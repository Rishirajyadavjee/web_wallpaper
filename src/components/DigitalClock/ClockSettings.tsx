import React from 'react';
import { useSettings } from '../../store/settingsStore';
import { ClockFont, ClockPosition } from '../../types/eyemotion';
import {
  ColorControl,
  SliderControl,
  ToggleControl,
} from '../SettingsPanel/Controls';

const CLOCK_FONTS: ClockFont[] = [
  'Space Grotesk',
  'JetBrains Mono',
  'Orbitron',
  'Fredoka',
  'Inter',
];

const CLOCK_POSITIONS: { id: ClockPosition; label: string }[] = [
  { id: 'bottom', label: 'Bottom' },
  { id: 'top', label: 'Top' },
  { id: 'compact-corner', label: 'Corner' },
];

export const ClockSettings: React.FC = () => {
  const { settings, updateClock } = useSettings();
  const { clock } = settings;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-white">Digital Clock</h3>
        <p className="text-xs text-slate-400">
          Automatic local device time with smooth digit transitions
        </p>
      </div>

      <ToggleControl
        label="Show Clock in Combined Mode"
        checked={clock.enabled}
        onChange={(v) => updateClock({ enabled: v })}
      />

      <div className="grid grid-cols-2 gap-2">
        <ToggleControl
          label="24-Hour"
          checked={clock.format24h}
          onChange={(v) => updateClock({ format24h: v })}
        />
        <ToggleControl
          label="Seconds"
          checked={clock.showSeconds}
          onChange={(v) => updateClock({ showSeconds: v })}
        />
        <ToggleControl
          label="Show Date"
          checked={clock.showDate}
          onChange={(v) => updateClock({ showDate: v })}
        />
        <ToggleControl
          label="AM / PM"
          checked={clock.showAmPm}
          onChange={(v) => updateClock({ showAmPm: v })}
        />
      </div>

      {/* Position */}
      <div className="space-y-2 pt-2 border-t border-white/10">
        <span className="text-xs font-semibold text-slate-300">Position</span>
        <div className="grid grid-cols-3 gap-2">
          {CLOCK_POSITIONS.map((pos) => (
            <button
              key={pos.id}
              type="button"
              onClick={() => updateClock({ position: pos.id })}
              className={`py-2 rounded-xl border text-xs font-medium transition-colors ${
                clock.position === pos.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              {pos.label}
            </button>
          ))}
        </div>
      </div>

      {/* Font */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300">Clock Font</span>
        <div className="grid grid-cols-1 gap-1.5">
          {CLOCK_FONTS.map((font) => (
            <button
              key={font}
              type="button"
              onClick={() => updateClock({ font })}
              style={{ fontFamily: `'${font}', sans-serif` }}
              className={`px-3 py-2 rounded-xl border text-left text-xs transition-colors flex items-center justify-between ${
                clock.font === font
                  ? 'bg-cyan-500/15 border-cyan-400 text-white'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              <span>{font}</span>
              <span className="opacity-70">12:45:09</span>
            </button>
          ))}
        </div>
      </div>

      {/* Size & Glow */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <SliderControl
          label="Clock Size"
          value={clock.size}
          min={0.5}
          max={1.8}
          step={0.05}
          unit="x"
          onChange={(v) => updateClock({ size: v })}
        />
        <SliderControl
          label="Clock Glow"
          value={clock.glowIntensity}
          min={0}
          max={30}
          step={1}
          unit="px"
          onChange={(v) => updateClock({ glowIntensity: v })}
        />
      </div>

      {/* Colors */}
      <div className="space-y-2 pt-2 border-t border-white/10">
        <ColorControl
          label="Time Colour"
          value={clock.color}
          onChange={(v) => updateClock({ color: v })}
        />
        <ColorControl
          label="Date Colour"
          value={clock.dateColor}
          onChange={(v) => updateClock({ dateColor: v })}
        />
      </div>
    </div>
  );
};
