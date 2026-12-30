import React from 'react';
import { useSettings } from '../../store/settingsStore';
import { EYE_SHAPES } from '../../utils/constants';
import { SliderControl } from '../SettingsPanel/Controls';

export const EyeShapeSelector: React.FC = () => {
  const { settings, updateEye } = useSettings();
  const { eye } = settings;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-white">Eye Shapes</h3>
        <p className="text-xs text-slate-400">
          Choose a base silhouette or craft your own custom geometry
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {EYE_SHAPES.map((s) => {
          const active = eye.shape === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => updateEye({ shape: s.id })}
              className={`p-3 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-cyan-500/15 border-cyan-400/70 shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  {s.label}
                </span>
                {active && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                {s.description}
              </p>
            </button>
          );
        })}
      </div>

      {eye.shape === 'custom' && (
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-cyan-500/30 space-y-3">
          <div className="text-xs font-semibold text-cyan-300">
            Custom Shape Geometry
          </div>
          <SliderControl
            label="Corner Radius"
            value={eye.customCornerRadius}
            min={0}
            max={50}
            step={1}
            unit="%"
            onChange={(v) => updateEye({ customCornerRadius: v })}
          />
          <SliderControl
            label="Top Arch Curve"
            value={eye.customTopCurve}
            min={-1}
            max={1}
            step={0.05}
            onChange={(v) => updateEye({ customTopCurve: v })}
          />
          <SliderControl
            label="Bottom Arch Curve"
            value={eye.customBottomCurve}
            min={-1}
            max={1}
            step={0.05}
            onChange={(v) => updateEye({ customBottomCurve: v })}
          />
        </div>
      )}
    </div>
  );
};
