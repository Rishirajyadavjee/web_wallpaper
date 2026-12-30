export type EyeShape =
  | 'round'
  | 'oval'
  | 'anime'
  | 'robot'
  | 'cartoon'
  | 'sleepy'
  | 'angry'
  | 'cute'
  | 'square'
  | 'custom';

export type EmotionType =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'sleepy'
  | 'surprised'
  | 'curious'
  | 'excited'
  | 'confused'
  | 'shy'
  | 'love'
  | 'bored'
  | 'scared'
  | 'playful'
  | 'relaxed'
  | 'thinking';

export type DisplayMode = 'combined' | 'eyes-only' | 'clock-only';

export type BackgroundPattern =
  | 'pure-black'
  | 'dark-grey'
  | 'gradient'
  | 'solid'
  | 'stars'
  | 'dots'
  | 'neon-grid'
  | 'particles'
  | 'custom-image';

export type ClockFont =
  | 'JetBrains Mono'
  | 'Orbitron'
  | 'Space Grotesk'
  | 'Fredoka'
  | 'Inter';

export type ClockPosition = 'bottom' | 'top' | 'compact-corner';

export type SettingsTab =
  | 'eye-customisation'
  | 'eye-shapes'
  | 'emotions'
  | 'hand-tracking'
  | 'clock'
  | 'background'
  | 'animation'
  | 'presets'
  | 'fullscreen';

export interface EyeConfig {
  shape: EyeShape;
  eyeWidth: number;
  eyeHeight: number;
  eyeSpacing: number;
  eyeRotation: number;
  pupilSize: number; // 0.15 - 0.75 of iris
  irisSize: number; // 0.35 - 0.92 of eye
  eyeColor: string;
  irisColor: string;
  pupilColor: string;
  eyelidColor: string;
  eyeOutline: string;
  highlightColor: string;
  borderThickness: number;
  glowEffect: number;
  shadowIntensity: number;
  animationSpeed: number;
  // Custom shape parameters
  customCornerRadius: number; // 0 - 50 (%)
  customTopCurve: number; // -1 to 1
  customBottomCurve: number; // -1 to 1
}

export interface EmotionConfig {
  currentEmotion: EmotionType;
  autoSwitch: boolean;
  randomMode: boolean;
  durationSeconds: number;
}

export interface AnimationConfig {
  blinkFrequency: number; // blinks per minute (4 - 30)
  blinkDuration: number; // ms (80 - 400)
  eyeMovementSpeed: number; // 0.2 - 2.5
  idleAnimationFrequency: number; // 0.2 - 2.5
  emotionTransitionSpeed: number; // 0.2 - 2.5
  pupilSensitivity: number; // 0.3 - 2.0
  smoothness: number; // 0.05 - 0.45 (lerp factor)
  randomEyeMovement: boolean;
  automaticEmotions: boolean;
  automaticBlinking: boolean;
  paused: boolean;
}

export type TrackingMode = 'off' | 'mouse' | 'hand' | 'face';

export interface HandTrackingConfig {
  enabled: boolean;
  mode: TrackingMode;
  sensitivity: number; // 0.5 - 3.0
  deadZone: number; // 0.0 - 0.18
  smoothing: number; // 0.08 - 0.6
  mirrorX: boolean;
  showMiniPreviewInSettings: boolean;
}

export interface ClockConfig {
  enabled: boolean;
  format24h: boolean;
  showSeconds: boolean;
  showDate: boolean;
  showAmPm: boolean;
  color: string;
  dateColor: string;
  font: ClockFont;
  size: number; // 0.5 - 1.8 scale
  position: ClockPosition;
  glowIntensity: number; // 0 - 30
}

export interface BackgroundConfig {
  pattern: BackgroundPattern;
  solidColor: string;
  gradientFrom: string;
  gradientTo: string;
  accentColor: string;
  intensity: number; // 0.1 - 1.0
  animationSpeed: number; // 0.2 - 2.5
  customImageDataUrl: string | null;
}

export interface EyePreset {
  id: string;
  name: string;
  createdAt: number;
  isBuiltIn?: boolean;
  eye: EyeConfig;
  emotion?: EmotionType;
}

export interface AppSettings {
  displayMode: DisplayMode;
  hasSeenWelcome: boolean;
  eye: EyeConfig;
  emotion: EmotionConfig;
  animation: AnimationConfig;
  handTracking: HandTrackingConfig;
  clock: ClockConfig;
  background: BackgroundConfig;
  presets: EyePreset[];
  activePresetId: string | null;
  keepScreenAwake: boolean;
  showRotatePromptOnPortrait: boolean;
}

export type CameraPermissionStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unavailable';

export type TrackingStatus =
  | 'off'
  | 'loading-model'
  | 'searching'
  | 'tracking'
  | 'error';

export interface HandTrackingState {
  mode: TrackingMode;
  permission: CameraPermissionStatus;
  status: TrackingStatus;
  handDetected: boolean;
  normalizedX: number; // -1 (left) to +1 (right)
  normalizedY: number; // -1 (up) to +1 (down)
  velocity: number;
  errorMessage: string | null;
}
