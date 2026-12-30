import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Hand, Play, Sliders, Sparkles } from 'lucide-react';
import { AnimatedEyes } from '../components/AnimatedEyes/AnimatedEyes';
import { useSettings } from '../store/settingsStore';
import { HandTrackingState } from '../types/eyemotion';

interface WelcomeScreenProps {
  onStartDisplay: () => void;
  onOpenCustomise: () => void;
}

const IDLE_HAND: HandTrackingState = {
  mode: 'off',
  permission: 'idle',
  status: 'off',
  handDetected: false,
  normalizedX: 0,
  normalizedY: 0,
  velocity: 0,
  errorMessage: null,
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartDisplay,
  onOpenCustomise,
}) => {
  const { settings } = useSettings();
  const handRef = useRef<HandTrackingState>(IDLE_HAND);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 flex flex-col items-center justify-center p-6 bg-black/90 backdrop-blur-md text-center"
    >
      <motion.div
        initial={{ scale: 0.92, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="max-w-xl w-full flex flex-col items-center"
      >
        {/* Live Animated Eyes Hero */}
        <div className="w-72 sm:w-80 h-36 sm:h-44 mb-4">
          <AnimatedEyes
            eye={settings.eye}
            emotion={settings.emotion}
            animation={settings.animation}
            handTrackingEnabled={false}
            handStateRef={handRef}
            scale={0.95}
          />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive Animated Face &amp; Smart Clock
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
          Eye<span className="text-cyan-400">Motion</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-md leading-relaxed">
          Turn any screen into a cute, expressive companion with 15 emotions,
          unlimited eye customisation, a sleek digital clock, and real-time
          local hand tracking.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onStartDisplay}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-[0_0_28px_rgba(34,211,238,0.35)] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Eye Display
          </button>

          <button
            type="button"
            onClick={onOpenCustomise}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-all cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-cyan-300" />
            Customise My Eyes
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Hand className="w-3.5 h-3.5 text-slate-400" />
            Private on-device hand tracking
          </span>
          <span>•</span>
          <span>Press F for Fullscreen</span>
          <span>•</span>
          <span>E for Emotions</span>
          <span>•</span>
          <span>H for Hand Tracking</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
