import { useEffect, useRef } from 'react';
import {
  createInitialEyeRuntimeState,
  EyeRuntimeState,
  HandInput,
  stepEyeAnimation,
} from '../engine/animationEngine';
import {
  AnimationConfig,
  EmotionConfig,
  EmotionType,
  HandTrackingState,
} from '../types/eyemotion';
import { EMOTION_LIST } from '../utils/constants';

interface UseEyeAnimationOptions {
  emotionConfig: EmotionConfig;
  animationConfig: AnimationConfig;
  eyeAnimationSpeed: number;
  handTrackingEnabled: boolean;
  handStateRef: React.MutableRefObject<HandTrackingState>;
  onAutoEmotionChange?: (nextEmotion: EmotionType) => void;
  onFrame: (state: EyeRuntimeState) => void;
}

export function useEyeAnimation({
  emotionConfig,
  animationConfig,
  eyeAnimationSpeed,
  handTrackingEnabled,
  handStateRef,
  onAutoEmotionChange,
  onFrame,
}: UseEyeAnimationOptions) {
  const runtimeRef = useRef<EyeRuntimeState>(createInitialEyeRuntimeState());
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const emotionRef = useRef(emotionConfig);
  emotionRef.current = emotionConfig;

  const animRef = useRef(animationConfig);
  animRef.current = animationConfig;

  const eyeSpeedRef = useRef(eyeAnimationSpeed);
  eyeSpeedRef.current = eyeAnimationSpeed;

  const handEnabledRef = useRef(handTrackingEnabled);
  handEnabledRef.current = handTrackingEnabled;

  const onAutoEmotionRef = useRef(onAutoEmotionChange);
  onAutoEmotionRef.current = onAutoEmotionChange;

  // Automatic emotion switching timer
  useEffect(() => {
    const isAuto =
      emotionConfig.autoSwitch || animationConfig.automaticEmotions;
    if (!isAuto || animationConfig.paused) return;

    const durationMs = Math.max(3, emotionConfig.durationSeconds) * 1000;
    const timer = window.setInterval(() => {
      const current = emotionRef.current.currentEmotion;
      if (emotionRef.current.randomMode) {
        const candidates = EMOTION_LIST.filter((e) => e.id !== current);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        if (pick) onAutoEmotionRef.current?.(pick.id);
      } else {
        const idx = EMOTION_LIST.findIndex((e) => e.id === current);
        const next = EMOTION_LIST[(idx + 1) % EMOTION_LIST.length];
        if (next) onAutoEmotionRef.current?.(next.id);
      }
    }, durationMs);

    return () => window.clearInterval(timer);
  }, [
    emotionConfig.autoSwitch,
    emotionConfig.randomMode,
    emotionConfig.durationSeconds,
    animationConfig.automaticEmotions,
    animationConfig.paused,
  ]);

  // 60 FPS animation loop
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      const hand = handStateRef.current;
      const handInput: HandInput = {
        active: handEnabledRef.current,
        detected: hand.handDetected,
        x: hand.normalizedX,
        y: hand.normalizedY,
        velocity: hand.velocity,
      };

      const nextState = stepEyeAnimation(
        runtimeRef.current,
        now,
        emotionRef.current.currentEmotion,
        animRef.current,
        eyeSpeedRef.current,
        handInput
      );

      onFrameRef.current(nextState);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [handStateRef]);

  const triggerManualBlink = () => {
    const s = runtimeRef.current;
    if (!s.isBlinking) {
      s.isBlinking = true;
      s.blinkStartTime = performance.now();
      s.isWinkingRight = false;
    }
  };

  return { runtimeRef, triggerManualBlink };
}
