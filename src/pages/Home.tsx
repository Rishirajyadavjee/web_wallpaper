import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Hand,
  Maximize2,
  Minimize2,
  MousePointer2,
  Pause,
  Play,
  RotateCw,
  ScanFace,
  Settings,
  Smile,
  X,
} from 'lucide-react';
import { AnimatedEyes } from '../components/AnimatedEyes/AnimatedEyes';
import { BackgroundCanvas } from '../components/BackgroundSelector/BackgroundCanvas';
import { DigitalClock } from '../components/DigitalClock/DigitalClock';
import { SettingsPanel } from '../components/SettingsPanel/SettingsPanel';
import { useHandTracking } from '../hooks/useHandTracking';
import { useSettings } from '../store/settingsStore';
import { SettingsTab } from '../types/eyemotion';
import { EMOTION_LIST } from '../utils/constants';
import { WelcomeScreen } from './WelcomeScreen';

export const Home: React.FC = () => {
  const {
    settings,
    setCurrentEmotion,
    updateAnimation,
    updateHandTracking,
    setHasSeenWelcome,
  } = useSettings();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>('eye-customisation');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [dismissedRotate, setDismissedRotate] = useState(false);

  const { videoRef, handStateRef, handUiState } = useHandTracking(
    settings.handTracking
  );

  // Track fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be unsupported or blocked on some mobile browsers
    }
  }, []);

  // Track portrait orientation for mobile rotate suggestion
  useEffect(() => {
    const checkOrientation = () => {
      setIsPortrait(
        window.innerHeight > window.innerWidth && window.innerWidth < 900
      );
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Screen Wake Lock API when enabled
  useEffect(() => {
    if (!settings.keepScreenAwake || !('wakeLock' in navigator)) return;
    let wakeLock: WakeLockSentinel | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
      } catch {
        // Ignore if battery saver or browser denies wake lock
      }
    };

    requestLock();
    const onVisibility = () => {
      if (!cancelled && document.visibilityState === 'visible') {
        requestLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      wakeLock?.release().catch(() => {});
    };
  }, [settings.keepScreenAwake]);

  // Keyboard shortcuts: F = Fullscreen, Space = Pause/Resume, E = Emotions, H = Hand Tracking
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.code === 'Space') {
        e.preventDefault();
        updateAnimation({ paused: !settings.animation.paused });
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        setActiveTab('emotions');
        setSettingsOpen((prev) =>
          prev && activeTab === 'emotions' ? false : true
        );
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        const nextMode = settings.handTracking.mode === 'hand' ? 'off' : 'hand';
        updateHandTracking({
          mode: nextMode,
          enabled: nextMode !== 'off',
        });
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        const nextMode =
          settings.handTracking.mode === 'mouse' ? 'off' : 'mouse';
        updateHandTracking({
          mode: nextMode,
          enabled: nextMode !== 'off',
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    settings.animation.paused,
    settings.handTracking.mode,
    toggleFullscreen,
    updateAnimation,
    updateHandTracking,
  ]);

  const currentEmotionMeta = EMOTION_LIST.find(
    (e) => e.id === settings.emotion.currentEmotion
  );

  const showEyes = settings.displayMode !== 'clock-only';
  const showClock =
    settings.displayMode === 'clock-only' ||
    (settings.displayMode === 'combined' && settings.clock.enabled);

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col items-center justify-center">
      {/* Hidden video element for MediaPipe local hand tracking */}
      <video
        ref={videoRef}
        muted
        playsInline
        className="sr-only pointer-events-none"
        aria-hidden="true"
      />

      {/* Dynamic Background */}
      <BackgroundCanvas
        config={settings.background}
        paused={settings.animation.paused}
      />

      {/* First-Launch Welcome Screen */}
      <AnimatePresence>
        {!settings.hasSeenWelcome && (
          <WelcomeScreen
            onStartDisplay={() => setHasSeenWelcome(true)}
            onOpenCustomise={() => {
              setHasSeenWelcome(true);
              setActiveTab('eye-customisation');
              setSettingsOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Main Uncluttered Display Area */}
      <main className="relative z-10 w-full h-full flex flex-col items-center justify-center px-4 py-6">
        {settings.displayMode === 'clock-only' ? (
          <DigitalClock config={settings.clock} fullscreenClockOnly />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 sm:gap-5">
            {/* Optional Top Clock */}
            {showClock && settings.clock.position === 'top' && (
              <DigitalClock config={settings.clock} className="mb-1" />
            )}

            {/* Animated Eyes Centerpiece */}
            {showEyes && (
              <div className="w-full max-w-4xl flex-1 max-h-[58vh] min-h-[180px] flex items-center justify-center">
                <AnimatedEyes
                  eye={settings.eye}
                  emotion={settings.emotion}
                  animation={settings.animation}
                  handTrackingEnabled={settings.handTracking.mode !== 'off'}
                  handStateRef={handStateRef}
                  onAutoEmotionChange={setCurrentEmotion}
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Combined Bottom Clock */}
            {showClock && settings.clock.position === 'bottom' && (
              <DigitalClock config={settings.clock} className="mt-1" />
            )}

            {/* Compact Corner Clock */}
            {showClock && settings.clock.position === 'compact-corner' && (
              <div className="fixed bottom-4 left-5 z-20">
                <DigitalClock
                  config={{ ...settings.clock, size: settings.clock.size * 0.68 }}
                  className="items-start text-left"
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Portrait Mode Rotate Suggestion (Mobile) */}
      <AnimatePresence>
        {isPortrait && settings.showRotatePromptOnPortrait && !dismissedRotate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900/90 border border-white/15 text-xs text-slate-200 shadow-lg backdrop-blur-md whitespace-nowrap"
          >
            <RotateCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '5s' }} />
            <span>Rotate to landscape for best display</span>
            <button
              type="button"
              onClick={() => setDismissedRotate(true)}
              className="p-0.5 rounded-full hover:bg-white/10 text-slate-400"
              aria-label="Dismiss rotate suggestion"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Floating Action Bar (Top-Right) */}
      <div className="fixed top-3.5 right-3.5 z-30 flex items-center gap-2 opacity-55 hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
        {/* Tracking Quick Pill (cycles Off -> Mouse -> Hand -> Face or opens panel) */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('hand-tracking');
            setSettingsOpen(true);
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-medium backdrop-blur-md transition-all cursor-pointer ${
            settings.handTracking.mode !== 'off'
              ? handUiState.handDetected
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
              : 'bg-black/50 border-white/15 text-slate-300 hover:bg-white/10'
          }`}
          title="Tracking Mode: Mouse / Hand / Face (H for Hand, M for Mouse)"
        >
          {settings.handTracking.mode === 'mouse' ? (
            <MousePointer2 className="w-4 h-4" />
          ) : settings.handTracking.mode === 'face' ? (
            <ScanFace className="w-4 h-4" />
          ) : (
            <Hand className="w-4 h-4" />
          )}
          <span className="hidden sm:inline capitalize">
            {settings.handTracking.mode === 'off'
              ? 'Track'
              : settings.handTracking.mode}
          </span>
        </button>

        {/* Emotion Quick Pill */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('emotions');
            setSettingsOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-black/50 hover:bg-white/10 border border-white/15 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors cursor-pointer"
          title="Choose Emotion (E)"
        >
          {currentEmotionMeta ? (
            <span>{currentEmotionMeta.emoji}</span>
          ) : (
            <Smile className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">{currentEmotionMeta?.label}</span>
        </button>

        {/* Pause / Resume */}
        <button
          type="button"
          onClick={() =>
            updateAnimation({ paused: !settings.animation.paused })
          }
          className="p-2 rounded-xl bg-black/50 hover:bg-white/10 border border-white/15 text-slate-200 backdrop-blur-md transition-colors cursor-pointer"
          title={settings.animation.paused ? 'Resume (Space)' : 'Pause (Space)'}
          aria-label="Toggle animation pause"
        >
          {settings.animation.paused ? (
            <Play className="w-4 h-4 text-cyan-400" />
          ) : (
            <Pause className="w-4 h-4" />
          )}
        </button>

        {/* Fullscreen */}
        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-2 rounded-xl bg-black/50 hover:bg-white/10 border border-white/15 text-slate-200 backdrop-blur-md transition-colors cursor-pointer"
          title="Toggle Fullscreen (F)"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>

        {/* Settings Studio */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="p-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 backdrop-blur-md transition-colors cursor-pointer"
          title="Open EyeMotion Studio"
          aria-label="Open settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Collapsible Settings Drawer */}
      <SettingsPanel
        open={settingsOpen}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onClose={() => setSettingsOpen(false)}
        handState={handUiState}
        sourceVideoRef={videoRef}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
    </div>
  );
};
