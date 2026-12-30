import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AnimationConfig,
  AppSettings,
  BackgroundConfig,
  ClockConfig,
  DisplayMode,
  EmotionConfig,
  EmotionType,
  EyeConfig,
  EyePreset,
  HandTrackingConfig,
} from '../types/eyemotion';
import { DEFAULT_APP_SETTINGS } from '../utils/constants';
import { BUILT_IN_PRESETS } from '../utils/presets';

const STORAGE_KEY = 'eyemotion_settings_v1';

function mergeSettings(raw: Partial<AppSettings> | null): AppSettings {
  if (!raw) {
    return {
      ...DEFAULT_APP_SETTINGS,
      presets: BUILT_IN_PRESETS,
    };
  }

  const savedPresets = Array.isArray(raw.presets) ? raw.presets : [];
  // Ensure built-in presets are always present if user hasn't deleted them,
  // or if presets array is empty on first load.
  const presets = savedPresets.length > 0 ? savedPresets : BUILT_IN_PRESETS;

  return {
    ...DEFAULT_APP_SETTINGS,
    ...raw,
    eye: { ...DEFAULT_APP_SETTINGS.eye, ...(raw.eye ?? {}) },
    emotion: { ...DEFAULT_APP_SETTINGS.emotion, ...(raw.emotion ?? {}) },
    animation: { ...DEFAULT_APP_SETTINGS.animation, ...(raw.animation ?? {}) },
    handTracking: {
      ...DEFAULT_APP_SETTINGS.handTracking,
      ...(raw.handTracking ?? {}),
      // Always start with camera disabled on fresh page load; preserve mouse mode if selected
      enabled: raw.handTracking?.mode === 'mouse',
      mode: raw.handTracking?.mode === 'mouse' ? 'mouse' : 'off',
    },
    clock: { ...DEFAULT_APP_SETTINGS.clock, ...(raw.clock ?? {}) },
    background: { ...DEFAULT_APP_SETTINGS.background, ...(raw.background ?? {}) },
    presets,
  };
}

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return mergeSettings(null);
    return mergeSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return mergeSettings(null);
  }
}

interface SettingsContextValue {
  settings: AppSettings;
  updateEye: (patch: Partial<EyeConfig>) => void;
  updateEmotion: (patch: Partial<EmotionConfig>) => void;
  setCurrentEmotion: (emotion: EmotionType) => void;
  updateAnimation: (patch: Partial<AnimationConfig>) => void;
  updateHandTracking: (patch: Partial<HandTrackingConfig>) => void;
  updateClock: (patch: Partial<ClockConfig>) => void;
  updateBackground: (patch: Partial<BackgroundConfig>) => void;
  setDisplayMode: (mode: DisplayMode) => void;
  setHasSeenWelcome: (seen: boolean) => void;
  setKeepScreenAwake: (keep: boolean) => void;
  setShowRotatePrompt: (show: boolean) => void;
  // Preset operations
  saveNewPreset: (name: string) => EyePreset;
  updatePreset: (id: string, updates: Partial<EyePreset>) => void;
  renamePreset: (id: string, newName: string) => void;
  duplicatePreset: (id: string) => EyePreset | null;
  deletePreset: (id: string) => void;
  applyPreset: (id: string) => void;
  resetEyeSettings: () => void;
  resetToDefaults: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);

  useEffect(() => {
    try {
      const toPersist: AppSettings = {
        ...settings,
        handTracking: {
          ...settings.handTracking,
          enabled: settings.handTracking.mode === 'mouse',
          mode: settings.handTracking.mode === 'mouse' ? 'mouse' : 'off',
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch {
      // Ignore quota exceeded errors gracefully
    }
  }, [settings]);

  const updateEye = useCallback((patch: Partial<EyeConfig>) => {
    setSettings((prev) => ({
      ...prev,
      eye: { ...prev.eye, ...patch },
    }));
  }, []);

  const updateEmotion = useCallback((patch: Partial<EmotionConfig>) => {
    setSettings((prev) => ({
      ...prev,
      emotion: { ...prev.emotion, ...patch },
    }));
  }, []);

  const setCurrentEmotion = useCallback((emotion: EmotionType) => {
    setSettings((prev) => ({
      ...prev,
      emotion: { ...prev.emotion, currentEmotion: emotion },
    }));
  }, []);

  const updateAnimation = useCallback((patch: Partial<AnimationConfig>) => {
    setSettings((prev) => ({
      ...prev,
      animation: { ...prev.animation, ...patch },
    }));
  }, []);

  const updateHandTracking = useCallback((patch: Partial<HandTrackingConfig>) => {
    setSettings((prev) => ({
      ...prev,
      handTracking: { ...prev.handTracking, ...patch },
    }));
  }, []);

  const updateClock = useCallback((patch: Partial<ClockConfig>) => {
    setSettings((prev) => ({
      ...prev,
      clock: { ...prev.clock, ...patch },
    }));
  }, []);

  const updateBackground = useCallback((patch: Partial<BackgroundConfig>) => {
    setSettings((prev) => ({
      ...prev,
      background: { ...prev.background, ...patch },
    }));
  }, []);

  const setDisplayMode = useCallback((displayMode: DisplayMode) => {
    setSettings((prev) => ({ ...prev, displayMode }));
  }, []);

  const setHasSeenWelcome = useCallback((hasSeenWelcome: boolean) => {
    setSettings((prev) => ({ ...prev, hasSeenWelcome }));
  }, []);

  const setKeepScreenAwake = useCallback((keepScreenAwake: boolean) => {
    setSettings((prev) => ({ ...prev, keepScreenAwake }));
  }, []);

  const setShowRotatePrompt = useCallback((showRotatePromptOnPortrait: boolean) => {
    setSettings((prev) => ({ ...prev, showRotatePromptOnPortrait }));
  }, []);

  const saveNewPreset = useCallback(
    (name: string): EyePreset => {
      const trimmed = name.trim() || `Custom Preset ${settings.presets.length + 1}`;
      const newPreset: EyePreset = {
        id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: trimmed,
        createdAt: Date.now(),
        isBuiltIn: false,
        eye: { ...settings.eye },
        emotion: settings.emotion.currentEmotion,
      };
      setSettings((prev) => ({
        ...prev,
        presets: [newPreset, ...prev.presets],
        activePresetId: newPreset.id,
      }));
      return newPreset;
    },
    [settings.eye, settings.emotion.currentEmotion, settings.presets.length]
  );

  const updatePreset = useCallback((id: string, updates: Partial<EyePreset>) => {
    setSettings((prev) => ({
      ...prev,
      presets: prev.presets.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  }, []);

  const renamePreset = useCallback((id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSettings((prev) => ({
      ...prev,
      presets: prev.presets.map((p) => (p.id === id ? { ...p, name: trimmed } : p)),
    }));
  }, []);

  const duplicatePreset = useCallback((id: string): EyePreset | null => {
    let created: EyePreset | null = null;
    setSettings((prev) => {
      const source = prev.presets.find((p) => p.id === id);
      if (!source) return prev;
      created = {
        ...source,
        id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: `${source.name} (Copy)`,
        createdAt: Date.now(),
        isBuiltIn: false,
        eye: { ...source.eye },
      };
      return {
        ...prev,
        presets: [created, ...prev.presets],
        activePresetId: created.id,
      };
    });
    return created;
  }, []);

  const deletePreset = useCallback((id: string) => {
    setSettings((prev) => ({
      ...prev,
      presets: prev.presets.filter((p) => p.id !== id),
      activePresetId: prev.activePresetId === id ? null : prev.activePresetId,
    }));
  }, []);

  const applyPreset = useCallback((id: string) => {
    setSettings((prev) => {
      const preset = prev.presets.find((p) => p.id === id);
      if (!preset) return prev;
      return {
        ...prev,
        eye: { ...preset.eye },
        emotion: preset.emotion
          ? { ...prev.emotion, currentEmotion: preset.emotion }
          : prev.emotion,
        activePresetId: preset.id,
      };
    });
  }, []);

  const resetEyeSettings = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      eye: { ...DEFAULT_APP_SETTINGS.eye },
      emotion: { ...DEFAULT_APP_SETTINGS.emotion },
      animation: { ...DEFAULT_APP_SETTINGS.animation },
      activePresetId: DEFAULT_APP_SETTINGS.activePresetId,
    }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setSettings({
      ...DEFAULT_APP_SETTINGS,
      hasSeenWelcome: true,
      presets: BUILT_IN_PRESETS,
    });
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      updateEye,
      updateEmotion,
      setCurrentEmotion,
      updateAnimation,
      updateHandTracking,
      updateClock,
      updateBackground,
      setDisplayMode,
      setHasSeenWelcome,
      setKeepScreenAwake,
      setShowRotatePrompt,
      saveNewPreset,
      updatePreset,
      renamePreset,
      duplicatePreset,
      deletePreset,
      applyPreset,
      resetEyeSettings,
      resetToDefaults,
    }),
    [
      settings,
      updateEye,
      updateEmotion,
      setCurrentEmotion,
      updateAnimation,
      updateHandTracking,
      updateClock,
      updateBackground,
      setDisplayMode,
      setHasSeenWelcome,
      setKeepScreenAwake,
      setShowRotatePrompt,
      saveNewPreset,
      updatePreset,
      renamePreset,
      duplicatePreset,
      deletePreset,
      applyPreset,
      resetEyeSettings,
      resetToDefaults,
    ]
  );

  return React.createElement(
    SettingsContext.Provider,
    { value },
    children
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
