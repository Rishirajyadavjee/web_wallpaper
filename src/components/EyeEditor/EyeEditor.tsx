import React, { useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { HandTrackingState } from '../../types/eyemotion';
import { DEFAULT_EYE_CONFIG } from '../../utils/constants';
import { AnimatedEyes } from '../AnimatedEyes/AnimatedEyes';
import { ColorControl, SliderControl } from '../SettingsPanel/Controls';

const IDLE_HAND_REF: HandTrackingState = {
  mode: 'off',
  permission: 'idle',
  status: 'off',
  handDetected: false,
  normalizedX: 0,
  normalizedY: 0,
  velocity: 0,
  errorMessage: null,
};

export const EyeEditor: React.FC = () => {
  const { settings, updateEye } = useSettings();
  const { eye, emotion, animation } = settings;
  const previewHandRef = useRef<HandTrackingState>(IDLE_HAND_REF);

  return (
    <div className="space-y-5">
      {/* Live Real-Time Preview */}
      <div className="relative rounded-2xl bg-black border border-white/15 p-3 h-36 flex items-center justify-center overflow-hidden">
        <span className="absolute top-2 left-3 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
          Live Preview
        </span>
        <button
          type="button"
          onClick={() => updateEye({ ...DEFAULT_EYE_CONFIG })}
          className="absolute top-2 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 transition-colors"
          title="Reset eye style"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
        <div className="w-full h-28">
          <AnimatedEyes
            eye={eye}
            emotion={emotion}
            animation={{ ...animation, automaticEmotions: false }}
            handTrackingEnabled={false}
            handStateRef={previewHandRef}
            scale={0.85}
          />
        </div>
      </div>

      {/* Dimensions & Geometry */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Dimensions &amp; Proportions
        </h4>
        <SliderControl
          label="Eye Width"
          value={eye.eyeWidth}
          min={100}
          max={340}
          step={2}
          unit="px"
          onChange={(v) => updateEye({ eyeWidth: v })}
        />
        <SliderControl
          label="Eye Height"
          value={eye.eyeHeight}
          min={100}
          max={340}
          step={2}
          unit="px"
          onChange={(v) => updateEye({ eyeHeight: v })}
        />
        <SliderControl
          label="Eye Spacing"
          value={eye.eyeSpacing}
          min={20}
          max={240}
          step={2}
          unit="px"
          onChange={(v) => updateEye({ eyeSpacing: v })}
        />
        <SliderControl
          label="Eye Rotation"
          value={eye.eyeRotation}
          min={-45}
          max={45}
          step={1}
          unit="°"
          onChange={(v) => updateEye({ eyeRotation: v })}
        />
        <SliderControl
          label="Iris Size"
          value={eye.irisSize}
          min={0.35}
          max={0.92}
          step={0.02}
          onChange={(v) => updateEye({ irisSize: v })}
        />
        <SliderControl
          label="Pupil Size"
          value={eye.pupilSize}
          min={0.15}
          max={0.75}
          step={0.02}
          onChange={(v) => updateEye({ pupilSize: v })}
        />
      </div>

      {/* Colours */}
      <div className="space-y-2.5 pt-2 border-t border-white/10">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Colours
        </h4>
        <div className="grid grid-cols-1 gap-2">
          <ColorControl
            label="Eye Colour (Sclera)"
            value={eye.eyeColor}
            onChange={(v) => updateEye({ eyeColor: v })}
          />
          <ColorControl
            label="Iris Colour"
            value={eye.irisColor}
            onChange={(v) => updateEye({ irisColor: v })}
          />
          <ColorControl
            label="Pupil Colour"
            value={eye.pupilColor}
            onChange={(v) => updateEye({ pupilColor: v })}
          />
          <ColorControl
            label="Eyelid Colour"
            value={eye.eyelidColor}
            onChange={(v) => updateEye({ eyelidColor: v })}
          />
          <ColorControl
            label="Eye Outline"
            value={eye.eyeOutline}
            onChange={(v) => updateEye({ eyeOutline: v })}
          />
          <ColorControl
            label="Highlight Colour"
            value={eye.highlightColor}
            onChange={(v) => updateEye({ highlightColor: v })}
          />
        </div>
      </div>

      {/* Effects & Speed */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Styling &amp; Effects
        </h4>
        <SliderControl
          label="Border Thickness"
          value={eye.borderThickness}
          min={0}
          max={16}
          step={0.5}
          unit="px"
          onChange={(v) => updateEye({ borderThickness: v })}
        />
        <SliderControl
          label="Glow Effect"
          value={eye.glowEffect}
          min={0}
          max={40}
          step={1}
          unit="px"
          onChange={(v) => updateEye({ glowEffect: v })}
        />
        <SliderControl
          label="Shadow Intensity"
          value={eye.shadowIntensity}
          min={0}
          max={1}
          step={0.05}
          onChange={(v) => updateEye({ shadowIntensity: v })}
        />
        <SliderControl
          label="Animation Speed"
          value={eye.animationSpeed}
          min={0.3}
          max={2.5}
          step={0.05}
          unit="x"
          onChange={(v) => updateEye({ animationSpeed: v })}
        />
      </div>
    </div>
  );
};
