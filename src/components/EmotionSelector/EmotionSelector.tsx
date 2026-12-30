import React from 'react';
import { Shuffle, Sparkles } from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { EMOTION_LIST } from '../../utils/constants';
import { SliderControl, ToggleControl } from '../SettingsPanel/Controls';

export const EmotionSelector: React.FC = () => {
  const { settings, setCurrentEmotion, updateEmotion } = useSettings();
  const { currentEmotion, autoSwitch, randomMode, durationSeconds } =
    settings.emotion;

  const pickRandomEmotion = () => {
    const others = EMOTION_LIST.filter((e) => e.id !== currentEmotion);
    const chosen = others[Math.floor(Math.random() * others.length)];
    if (chosen) setCurrentEmotion(chosen.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">15 Expressive Emotions</h3>
          <p className="text-xs text-slate-400">
            Tap any mood to smoothly morph eyes, lids &amp; gaze
          </p>
        </div>
        <button
          type="button"
          onClick={pickRandomEmotion}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 text-xs font-medium transition-colors"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Random
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {EMOTION_LIST.map((emo) => {
          const active = currentEmotion === emo.id;
          return (
            <button
              key={emo.id}
              type="button"
              onClick={() => setCurrentEmotion(emo.id)}
              className={`group flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                active
                  ? 'bg-white/12 border-cyan-400/70 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
              }`}
            >
              <span className="text-xl mb-1 group-hover:scale-110 transition-transform">
                {emo.emoji}
              </span>
              <span className="text-xs font-semibold text-slate-100">
                {emo.label}
              </span>
              <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                {emo.description}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3 pt-2 border-t border-white/10">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Automatic Emotion Cycling
        </div>

        <ToggleControl
          label="Auto-Switch Emotions"
          description="Automatically transition between moods"
          checked={autoSwitch}
          onChange={(v) => updateEmotion({ autoSwitch: v })}
        />

        <ToggleControl
          label="Random Emotion Mode"
          description="Pick random moods instead of sequential order"
          checked={randomMode}
          onChange={(v) => updateEmotion({ randomMode: v })}
        />

        <SliderControl
          label="Emotion Duration"
          value={durationSeconds}
          min={3}
          max={60}
          step={1}
          unit="s"
          onChange={(v) => updateEmotion({ durationSeconds: v })}
        />
      </div>
    </div>
  );
};
