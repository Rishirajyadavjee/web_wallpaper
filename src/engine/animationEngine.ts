import { AnimationConfig, EmotionType } from '../types/eyemotion';
import { EMOTION_PROFILES, EmotionProfile } from './emotionEngine';

export interface EyeRuntimeState {
  gazeX: number; // -1 to 1
  gazeY: number; // -1 to 1
  targetGazeX: number;
  targetGazeY: number;
  blinkLeft: number; // 0 = open, 1 = closed
  blinkRight: number;
  leftScaleX: number;
  leftScaleY: number;
  rightScaleX: number;
  rightScaleY: number;
  pupilScale: number;
  topLidLeft: number;
  topLidRight: number;
  bottomLidLeft: number;
  bottomLidRight: number;
  browTiltLeft: number;
  browTiltRight: number;
  blush: number;
  trembleOffsetX: number;
  trembleOffsetY: number;
  bounceOffsetY: number;
  heartCatchlight: boolean;
  // Internal timers
  nextBlinkTime: number;
  blinkStartTime: number;
  isBlinking: boolean;
  isWinkingRight: boolean;
  nextIdleMoveTime: number;
  idleOffsetX: number;
  idleOffsetY: number;
  lastTimestamp: number;
}

export function createInitialEyeRuntimeState(): EyeRuntimeState {
  const now = performance.now();
  return {
    gazeX: 0,
    gazeY: 0,
    targetGazeX: 0,
    targetGazeY: 0,
    blinkLeft: 0,
    blinkRight: 0,
    leftScaleX: 1,
    leftScaleY: 0.98,
    rightScaleX: 1,
    rightScaleY: 0.98,
    pupilScale: 1,
    topLidLeft: 0.14,
    topLidRight: 0.14,
    bottomLidLeft: 0.08,
    bottomLidRight: 0.08,
    browTiltLeft: -2,
    browTiltRight: 2,
    blush: 0.1,
    trembleOffsetX: 0,
    trembleOffsetY: 0,
    bounceOffsetY: 0,
    heartCatchlight: false,
    nextBlinkTime: now + 2200,
    blinkStartTime: 0,
    isBlinking: false,
    isWinkingRight: false,
    nextIdleMoveTime: now + 1200,
    idleOffsetX: 0,
    idleOffsetY: 0,
    lastTimestamp: now,
  };
}

function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * Math.min(1, Math.max(0.01, factor));
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export interface HandInput {
  active: boolean;
  detected: boolean;
  x: number; // -1..1
  y: number; // -1..1
  velocity: number;
}

export function stepEyeAnimation(
  state: EyeRuntimeState,
  now: number,
  emotion: EmotionType,
  anim: AnimationConfig,
  eyeAnimSpeed: number,
  hand: HandInput
): EyeRuntimeState {
  const dt = Math.min(0.05, Math.max(0.001, (now - state.lastTimestamp) / 1000));
  state.lastTimestamp = now;

  if (anim.paused) {
    return state;
  }

  const profile: EmotionProfile = EMOTION_PROFILES[emotion];
  const speedMul = anim.eyeMovementSpeed * eyeAnimSpeed;
  const emotionLerp = clamp(dt * 5.5 * anim.emotionTransitionSpeed, 0.02, 0.35);

  // 1. Interpolate emotion shape & lids
  state.leftScaleX = lerp(state.leftScaleX, profile.leftScaleX, emotionLerp);
  state.leftScaleY = lerp(state.leftScaleY, profile.leftScaleY, emotionLerp);
  state.rightScaleX = lerp(state.rightScaleX, profile.rightScaleX, emotionLerp);
  state.rightScaleY = lerp(state.rightScaleY, profile.rightScaleY, emotionLerp);
  state.pupilScale = lerp(state.pupilScale, profile.pupilScale, emotionLerp);
  state.topLidLeft = lerp(state.topLidLeft, profile.topLidLeft, emotionLerp);
  state.topLidRight = lerp(state.topLidRight, profile.topLidRight, emotionLerp);
  state.bottomLidLeft = lerp(state.bottomLidLeft, profile.bottomLidLeft, emotionLerp);
  state.bottomLidRight = lerp(state.bottomLidRight, profile.bottomLidRight, emotionLerp);
  state.browTiltLeft = lerp(state.browTiltLeft, profile.browTiltLeft, emotionLerp);
  state.browTiltRight = lerp(state.browTiltRight, profile.browTiltRight, emotionLerp);
  state.blush = lerp(state.blush, profile.blush, emotionLerp);
  state.heartCatchlight = profile.heartCatchlight;

  // 2. Micro-tremble & bounce
  if (profile.tremble > 0.01) {
    const amp = profile.tremble * 0.06;
    state.trembleOffsetX = (Math.random() - 0.5) * amp;
    state.trembleOffsetY = (Math.random() - 0.5) * amp;
  } else {
    state.trembleOffsetX = lerp(state.trembleOffsetX, 0, 0.25);
    state.trembleOffsetY = lerp(state.trembleOffsetY, 0, 0.25);
  }

  if (profile.bounce > 0.01) {
    state.bounceOffsetY =
      Math.sin((now / 1000) * 6.5 * eyeAnimSpeed) * profile.bounce * 0.06;
  } else {
    state.bounceOffsetY = lerp(state.bounceOffsetY, 0, 0.15);
  }

  // 3. Gaze target: Hand tracking vs Idle movement
  if (hand.active && hand.detected) {
    state.targetGazeX = clamp(hand.x * anim.pupilSensitivity, -1, 1);
    state.targetGazeY = clamp(hand.y * anim.pupilSensitivity, -1, 1);
    // React faster when hand moves quickly
    const dynamicSmooth = clamp(
      anim.smoothness + hand.velocity * 0.35,
      0.08,
      0.75
    );
    state.gazeX = lerp(state.gazeX, state.targetGazeX, dynamicSmooth);
    state.gazeY = lerp(state.gazeY, state.targetGazeY, dynamicSmooth);
  } else {
    if (anim.randomEyeMovement && now >= state.nextIdleMoveTime) {
      const intervalBase = 2400 / Math.max(0.2, anim.idleAnimationFrequency);
      const jitter = Math.random() * intervalBase * 0.9;
      state.nextIdleMoveTime = now + intervalBase * 0.55 + jitter;

      switch (profile.idleScanMode) {
        case 'curious': {
          // Curious looks left and right actively
          const side = Math.random() > 0.5 ? 1 : -1;
          state.idleOffsetX = side * (0.35 + Math.random() * 0.45);
          state.idleOffsetY = (Math.random() - 0.5) * 0.35;
          break;
        }
        case 'thinking': {
          state.idleOffsetX = (Math.random() > 0.25 ? 1 : -1) * (0.2 + Math.random() * 0.35);
          state.idleOffsetY = -0.2 - Math.random() * 0.25;
          break;
        }
        case 'bored': {
          state.idleOffsetX = (Math.random() - 0.5) * 0.7;
          state.idleOffsetY = (Math.random() - 0.3) * 0.25;
          break;
        }
        case 'shy': {
          state.idleOffsetX = (Math.random() > 0.5 ? 1 : -1) * (0.15 + Math.random() * 0.25);
          state.idleOffsetY = 0.1 + Math.random() * 0.2;
          break;
        }
        default: {
          // Natural saccade: 30% chance to return near center, 70% gentle glance
          if (Math.random() < 0.32) {
            state.idleOffsetX = (Math.random() - 0.5) * 0.12;
            state.idleOffsetY = (Math.random() - 0.5) * 0.1;
          } else {
            state.idleOffsetX = (Math.random() - 0.5) * 0.85;
            state.idleOffsetY = (Math.random() - 0.5) * 0.55;
          }
          break;
        }
      }
    } else if (!anim.randomEyeMovement) {
      state.idleOffsetX = lerp(state.idleOffsetX, 0, 0.1);
      state.idleOffsetY = lerp(state.idleOffsetY, 0, 0.1);
    }

    state.targetGazeX = clamp(
      (profile.gazeBiasX + state.idleOffsetX) * anim.pupilSensitivity,
      -1,
      1
    );
    state.targetGazeY = clamp(
      (profile.gazeBiasY + state.idleOffsetY) * anim.pupilSensitivity,
      -1,
      1
    );

    const idleLerp = clamp(anim.smoothness * speedMul, 0.04, 0.5);
    state.gazeX = lerp(state.gazeX, state.targetGazeX, idleLerp);
    state.gazeY = lerp(state.gazeY, state.targetGazeY, idleLerp);
  }

  // 4. Natural blinking & occasional winks
  if (anim.automaticBlinking) {
    if (!state.isBlinking && now >= state.nextBlinkTime) {
      state.isBlinking = true;
      state.blinkStartTime = now;
      state.isWinkingRight = Math.random() < profile.winkProbability;
    }

    if (state.isBlinking) {
      const dur = Math.max(
        60,
        anim.blinkDuration / Math.max(0.3, profile.blinkSpeedMultiplier * eyeAnimSpeed)
      );
      const elapsed = now - state.blinkStartTime;
      const half = dur * 0.45;
      if (elapsed < half) {
        const t = elapsed / half;
        // Ease in-out close
        const val = t * t * (3 - 2 * t);
        state.blinkLeft = state.isWinkingRight ? 0 : val;
        state.blinkRight = val;
      } else if (elapsed < dur) {
        const t = (elapsed - half) / (dur - half);
        const val = 1 - t * t * (3 - 2 * t);
        state.blinkLeft = state.isWinkingRight ? 0 : val;
        state.blinkRight = val;
      } else {
        state.blinkLeft = 0;
        state.blinkRight = 0;
        state.isBlinking = false;
        state.isWinkingRight = false;
        const avgIntervalMs =
          (60000 / Math.max(2, anim.blinkFrequency)) /
          Math.max(0.3, profile.blinkRateMultiplier);
        // 15% chance of quick double blink
        const isDouble = Math.random() < 0.15;
        state.nextBlinkTime = isDouble
          ? now + 180
          : now + avgIntervalMs * (0.55 + Math.random() * 0.9);
      }
    }
  } else {
    state.blinkLeft = lerp(state.blinkLeft, 0, 0.25);
    state.blinkRight = lerp(state.blinkRight, 0, 0.25);
    state.isBlinking = false;
  }

  return state;
}
