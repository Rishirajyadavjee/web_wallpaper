import {
  AppSettings,
  EmotionType,
  EyeConfig,
  EyeShape,
} from '../types/eyemotion';

export const EYE_SHAPES: { id: EyeShape; label: string; description: string }[] = [
  { id: 'round', label: 'Round', description: 'Classic expressive circular eyes' },
  { id: 'oval', label: 'Oval', description: 'Tall friendly cartoon ovals' },
  { id: 'anime', label: 'Anime', description: 'Large luminous anime-style eyes' },
  { id: 'robot', label: 'Robot', description: 'Sleek futuristic visor lenses' },
  { id: 'cartoon', label: 'Cartoon', description: 'Playful bouncy character eyes' },
  { id: 'sleepy', label: 'Sleepy', description: 'Relaxed heavy-lidded gaze' },
  { id: 'angry', label: 'Angry', description: 'Sharp angled intense brow' },
  { id: 'cute', label: 'Cute', description: 'Soft kawaii sparkling eyes' },
  { id: 'square', label: 'Square', description: 'Modern geometric rounded-square' },
  { id: 'custom', label: 'Custom', description: 'Fine-tune curves & corners' },
];

export const EMOTION_LIST: {
  id: EmotionType;
  label: string;
  emoji: string;
  description: string;
  accent: string;
}[] = [
  { id: 'happy', label: 'Happy', emoji: '😊', description: 'Warm curved smile eyes', accent: '#fbbf24' },
  { id: 'sad', label: 'Sad', emoji: '😢', description: 'Drooping lids & gentle shimmer', accent: '#60a5fa' },
  { id: 'angry', label: 'Angry', emoji: '😠', description: 'Sharp angled brow & focused gaze', accent: '#ef4444' },
  { id: 'sleepy', label: 'Sleepy', emoji: '😴', description: 'Heavy lids & slow dreamy blinks', accent: '#a78bfa' },
  { id: 'surprised', label: 'Surprised', emoji: '😲', description: 'Wide open eyes & dilated pupils', accent: '#38bdf8' },
  { id: 'curious', label: 'Curious', emoji: '🧐', description: 'Asymmetric look & scanning gaze', accent: '#34d399' },
  { id: 'excited', label: 'Excited', emoji: '🤩', description: 'Bouncy pupils & bright sparkle', accent: '#f472b6' },
  { id: 'confused', label: 'Confused', emoji: '😕', description: 'Uneven squint & tilted search', accent: '#fb923c' },
  { id: 'shy', label: 'Shy', emoji: '😳', description: 'Glancing aside with soft blush', accent: '#fda4af' },
  { id: 'love', label: 'Love', emoji: '😍', description: 'Glowing heart catchlights', accent: '#fb7185' },
  { id: 'bored', label: 'Bored', emoji: '😒', description: 'Half-lidded slow side drift', accent: '#94a3b8' },
  { id: 'scared', label: 'Scared', emoji: '😨', description: 'Wide trembling eyes & tiny pupils', accent: '#67e8f9' },
  { id: 'playful', label: 'Playful', emoji: '😜', description: 'Cheeky winks & lively bounce', accent: '#c084fc' },
  { id: 'relaxed', label: 'Relaxed', emoji: '😌', description: 'Calm soft lids & steady breathing', accent: '#4ade80' },
  { id: 'thinking', label: 'Thinking', emoji: '🤔', description: 'Upward contemplative glance', accent: '#facc15' },
];

export const DEFAULT_EYE_CONFIG: EyeConfig = {
  shape: 'cute',
  eyeWidth: 210,
  eyeHeight: 225,
  eyeSpacing: 95,
  eyeRotation: 0,
  pupilSize: 0.46,
  irisSize: 0.72,
  eyeColor: '#f8fafc',
  irisColor: '#06b6d4',
  pupilColor: '#050811',
  eyelidColor: '#000000',
  eyeOutline: '#22d3ee',
  highlightColor: '#ffffff',
  borderThickness: 3,
  glowEffect: 14,
  shadowIntensity: 0.45,
  animationSpeed: 1.0,
  customCornerRadius: 36,
  customTopCurve: 0.15,
  customBottomCurve: 0.15,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  displayMode: 'combined',
  hasSeenWelcome: false,
  eye: DEFAULT_EYE_CONFIG,
  emotion: {
    currentEmotion: 'relaxed',
    autoSwitch: false,
    randomMode: false,
    durationSeconds: 12,
  },
  animation: {
    blinkFrequency: 14,
    blinkDuration: 150,
    eyeMovementSpeed: 1.0,
    idleAnimationFrequency: 1.0,
    emotionTransitionSpeed: 1.0,
    pupilSensitivity: 1.0,
    smoothness: 0.18,
    randomEyeMovement: true,
    automaticEmotions: false,
    automaticBlinking: true,
    paused: false,
  },
  handTracking: {
    enabled: false,
    mode: 'off',
    sensitivity: 1.35,
    deadZone: 0.04,
    smoothing: 0.24,
    mirrorX: true,
    showMiniPreviewInSettings: false,
  },
  clock: {
    enabled: true,
    format24h: false,
    showSeconds: true,
    showDate: true,
    showAmPm: true,
    color: '#f8fafc',
    dateColor: '#94a3b8',
    font: 'Space Grotesk',
    size: 1.0,
    position: 'bottom',
    glowIntensity: 8,
  },
  background: {
    pattern: 'pure-black',
    solidColor: '#090d16',
    gradientFrom: '#030712',
    gradientTo: '#0f172a',
    accentColor: '#22d3ee',
    intensity: 0.65,
    animationSpeed: 1.0,
    customImageDataUrl: null,
  },
  presets: [],
  activePresetId: 'preset-kawaii-cyan',
  keepScreenAwake: true,
  showRotatePromptOnPortrait: true,
};
