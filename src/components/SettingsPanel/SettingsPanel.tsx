import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bookmark,
  Clock,
  Eye,
  Hand,
  Image as ImageIcon,
  Maximize,
  RotateCcw,
  Shapes,
  Smile,
  X,
} from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { HandTrackingState, SettingsTab } from '../../types/eyemotion';
import { BackgroundSelector } from '../BackgroundSelector/BackgroundSelector';
import { ClockSettings } from '../DigitalClock/ClockSettings';
import { EmotionSelector } from '../EmotionSelector/EmotionSelector';
import { EyeEditor } from '../EyeEditor/EyeEditor';
import { EyeShapeSelector } from '../EyeEditor/EyeShapeSelector';
import { PresetsManager } from '../EyeEditor/PresetsManager';
import { HandTrackingPanel } from '../HandTracking/HandTrackingPanel';
import { AnimationSettings } from './AnimationSettings';
import { FullscreenSettings } from './FullscreenSettings';

interface SettingsPanelProps {
  open: boolean;
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  onClose: () => void;
  handState: HandTrackingState;
  sourceVideoRef: React.RefObject<HTMLVideoElement | null>;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const TABS: {
  id: SettingsTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'eye-customisation', label: 'Eyes', icon: Eye },
  { id: 'eye-shapes', label: 'Shapes', icon: Shapes },
  { id: 'emotions', label: 'Emotions', icon: Smile },
  { id: 'hand-tracking', label: 'Hand', icon: Hand },
  { id: 'clock', label: 'Clock', icon: Clock },
  { id: 'background', label: 'Backdrop', icon: ImageIcon },
  { id: 'animation', label: 'Motion', icon: Activity },
  { id: 'presets', label: 'Presets', icon: Bookmark },
  { id: 'fullscreen', label: 'Display', icon: Maximize },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  open,
  activeTab,
  onTabChange,
  onClose,
  handState,
  sourceVideoRef,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const { resetEyeSettings, resetToDefaults } = useSettings();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Subtle click-away backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Settings Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[420px] bg-slate-950/92 backdrop-blur-xl border-l border-white/15 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                <h2 className="text-sm font-bold tracking-tight text-white">
                  EyeMotion Studio
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
                aria-label="Close settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 9-Tab Navigation Grid */}
            <div className="grid grid-cols-5 gap-1 p-2 border-b border-white/10 bg-black/30 shrink-0">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-medium transition-all ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 mb-1" />
                    <span className="truncate max-w-full">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'eye-customisation' && <EyeEditor />}
              {activeTab === 'eye-shapes' && <EyeShapeSelector />}
              {activeTab === 'emotions' && <EmotionSelector />}
              {activeTab === 'hand-tracking' && (
                <HandTrackingPanel
                  handState={handState}
                  sourceVideoRef={sourceVideoRef}
                />
              )}
              {activeTab === 'clock' && <ClockSettings />}
              {activeTab === 'background' && <BackgroundSelector />}
              {activeTab === 'animation' && <AnimationSettings />}
              {activeTab === 'presets' && <PresetsManager />}
              {activeTab === 'fullscreen' && (
                <FullscreenSettings
                  isFullscreen={isFullscreen}
                  onToggleFullscreen={onToggleFullscreen}
                />
              )}
            </div>

            {/* Persistent Default / Reset Footer */}
            <div className="px-4 py-3 border-t border-white/10 bg-black/40 flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={resetEyeSettings}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                title="Reset eye shape, colours, emotion, and motion to default"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                Default Eyes
              </button>
              <button
                type="button"
                onClick={resetToDefaults}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-500/12 hover:bg-rose-500/22 border border-rose-500/25 text-xs font-semibold text-rose-300 transition-colors cursor-pointer"
                title="Reset all app settings to default"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
