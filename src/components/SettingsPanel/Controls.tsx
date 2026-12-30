import React from 'react';

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className="text-cyan-300 font-mono tabular-nums">
          {Number.isInteger(step) ? value : value.toFixed(2)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400 touch-pan-y"
      />
    </div>
  );
};

interface ColorControlProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export const ColorControl: React.FC<ColorControlProps> = ({
  label,
  value,
  onChange,
}) => {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/20 transition-colors cursor-pointer">
      <span className="text-xs text-slate-200 font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-mono text-slate-400 uppercase">
          {value}
        </span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-7 rounded-lg border border-white/20 bg-transparent cursor-pointer p-0"
        />
      </div>
    </label>
  );
};

interface ToggleControlProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const ToggleControl: React.FC<ToggleControlProps> = ({
  label,
  description,
  checked,
  onChange,
}) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/20 transition-colors text-left"
    >
      <div>
        <div className="text-xs font-semibold text-slate-100">{label}</div>
        {description && (
          <div className="text-[11px] text-slate-400 mt-0.5">{description}</div>
        )}
      </div>
      <div
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-cyan-500' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </button>
  );
};
