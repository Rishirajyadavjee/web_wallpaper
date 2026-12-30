import React from 'react';
import { useSettings } from '../../store/settingsStore';
import { SliderControl, ToggleControl } from './Controls';

export const AnimationSettings: React.FC = () => {
  const { settings, updateAnimation } = useSettings();
  const { animation } = settings;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-white">Animation Engine</h3>
        <p className="text-xs text-slate-400">
          Fine-tune 60 FPS blinking, saccades, and motion smoothness
        </p>
      </div>

      <div className="space-y-2">
        <ToggleControl
          label="Automatic Blinking"
          description="Natural random blink intervals"
          checked={animation.automaticBlinking}
          onChange={(v) => updateAnimation({ automaticBlinking: v })}
        />
        <ToggleControl
          label="Random Eye Movement"
          description="Organic idle glances when no hand is tracked"
          checked={animation.randomEyeMovement}
          onChange={(v) => updateAnimation({ randomEyeMovement: v })}
        />
        <ToggleControl
          label="Automatic Emotions"
          description="Cycle through moods automatically"
          checked={animation.automaticEmotions}
          onChange={(v) => updateAnimation({ automaticEmotions: v })}
        />
        <ToggleControl
          label="Pause All Animations"
          description="Shortcut: Spacebar"
          checked={animation.paused}
          onChange={(v) => updateAnimation({ paused: v })}
        />
      </div>

      <div className="space-y-3 pt-2 border-t border-white/10">
        <SliderControl
          label="Blink Frequency"
          value={animation.blinkFrequency}
          min={4}
          max={30}
          step={1}
          unit="/min"
          onChange={(v) => updateAnimation({ blinkFrequency: v })}
        />
        <SliderControl
          label="Blink Duration"
          value={animation.blinkDuration}
          min={80}
          max={400}
          step={10}
          unit="ms"
          onChange={(v) => updateAnimation({ blinkDuration: v })}
        />
        <SliderControl
          label="Eye Movement Speed"
          value={animation.eyeMovementSpeed}
          min={0.2}
          max={2.5}
          step={0.05}
          unit="x"
          onChange={(v) => updateAnimation({ eyeMovementSpeed: v })}
        />
        <SliderControl
          label="Idle Animation Frequency"
          value={animation.idleAnimationFrequency}
          min={0.2}
          max={2.5}
          step={0.05}
          unit="x"
          onChange={(v) => updateAnimation({ idleAnimationFrequency: v })}
        />
        <SliderControl
          label="Emotion Transition Speed"
          value={animation.emotionTransitionSpeed}
          min={0.2}
          max={2.5}
          step={0.05}
          unit="x"
          onChange={(v) => updateAnimation({ emotionTransitionSpeed: v })}
        />
        <SliderControl
          label="Pupil Movement Sensitivity"
          value={animation.pupilSensitivity}
          min={0.3}
          max={2.0}
          step={0.05}
          unit="x"
          onChange={(v) => updateAnimation({ pupilSensitivity: v })}
        />
        <SliderControl
          label="Animation Smoothness"
          value={animation.smoothness}
          min={0.05}
          max={0.45}
          step={0.01}
          onChange={(v) => updateAnimation({ smoothness: v })}
        />
      </div>
    </div>
  );
};
