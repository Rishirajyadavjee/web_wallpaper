import React, { useEffect, useRef } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Hand,
  Loader2,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { HandTrackingState } from '../../types/eyemotion';
import { SliderControl, ToggleControl } from '../SettingsPanel/Controls';

interface HandTrackingPanelProps {
  handState: HandTrackingState;
  sourceVideoRef: React.RefObject<HTMLVideoElement | null>;
}

export const HandTrackingPanel: React.FC<HandTrackingPanelProps> = ({
  handState,
  sourceVideoRef,
}) => {
  const { settings, updateHandTracking } = useSettings();
  const { handTracking } = settings;
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const preview = previewVideoRef.current;
    const src = sourceVideoRef.current;
    if (
      handTracking.enabled &&
      handTracking.showMiniPreviewInSettings &&
      preview &&
      src?.srcObject
    ) {
      preview.srcObject = src.srcObject;
      preview.play().catch(() => {});
    }
  }, [
    handTracking.enabled,
    handTracking.showMiniPreviewInSettings,
    handState.status,
    sourceVideoRef,
  ]);

  const statusBadge = () => {
    switch (handState.status) {
      case 'tracking':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Tracking Hand
          </span>
        );
      case 'searching':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
            <Hand className="w-3.5 h-3.5" />
            Show Hand to Camera
          </span>
        );
      case 'loading-model':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-semibold">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Loading MediaPipe...
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-semibold">
            <AlertTriangle className="w-3.5 h-3.5" />
            Camera Error
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-slate-300 text-[11px] font-semibold">
            <CameraOff className="w-3.5 h-3.5" />
            Off
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Real-Time Hand Tracking
          </h3>
          <p className="text-xs text-slate-400">
            Eyes follow your hand locally via MediaPipe Hand Landmarker
          </p>
        </div>
        {statusBadge()}
      </div>

      {/* Main Camera Toggle */}
      <button
        type="button"
        onClick={() => updateHandTracking({ enabled: !handTracking.enabled })}
        className={`w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-semibold text-xs transition-all ${
          handTracking.enabled
            ? 'bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200'
            : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.3)]'
        }`}
      >
        {handTracking.enabled ? (
          <>
            <CameraOff className="w-4 h-4" />
            Turn Camera Tracking Off
          </>
        ) : (
          <>
            <Camera className="w-4 h-4" />
            Enable Hand Tracking
          </>
        )}
      </button>

      {/* Permission & Live Coordinates */}
      <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Permission Status</span>
          <span className="font-mono text-slate-200 capitalize">
            {handState.permission}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Tracked Gaze (X, Y)</span>
          <span className="font-mono text-cyan-300">
            {handState.handDetected
              ? `${handState.normalizedX.toFixed(2)}, ${handState.normalizedY.toFixed(2)}`
              : 'Idle Mode'}
          </span>
        </div>
        {handState.errorMessage && (
          <p className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2">
            {handState.errorMessage}
          </p>
        )}
      </div>

      {/* Optional mini diagnostic preview inside settings only */}
      {handTracking.enabled && handTracking.showMiniPreviewInSettings && (
        <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black aspect-video">
          <video
            ref={previewVideoRef}
            muted
            playsInline
            className={`w-full h-full object-cover ${
              handTracking.mirrorX ? '-scale-x-100' : ''
            }`}
          />
          {handState.handDetected && (
            <div
              className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_12px_#22d3ee]"
              style={{
                left: `${((handState.normalizedX / handTracking.sensitivity + 1) / 2) * 100}%`,
                top: `${((handState.normalizedY / handTracking.sensitivity + 1) / 2) * 100}%`,
              }}
            />
          )}
        </div>
      )}

      {/* Tracking Controls */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <SliderControl
          label="Tracking Sensitivity"
          value={handTracking.sensitivity}
          min={0.5}
          max={3.0}
          step={0.05}
          unit="x"
          onChange={(v) => updateHandTracking({ sensitivity: v })}
        />
        <SliderControl
          label="Jitter Dead Zone"
          value={handTracking.deadZone}
          min={0}
          max={0.18}
          step={0.01}
          onChange={(v) => updateHandTracking({ deadZone: v })}
        />
        <SliderControl
          label="Follow Smoothing"
          value={handTracking.smoothing}
          min={0.08}
          max={0.65}
          step={0.02}
          onChange={(v) => updateHandTracking({ smoothing: v })}
        />
        <ToggleControl
          label="Mirror Front Camera"
          description="Match natural left/right movement"
          checked={handTracking.mirrorX}
          onChange={(v) => updateHandTracking({ mirrorX: v })}
        />
        <ToggleControl
          label="Settings Mini Preview"
          description="Show camera check inside this panel only"
          checked={handTracking.showMiniPreviewInSettings}
          onChange={(v) =>
            updateHandTracking({ showMiniPreviewInSettings: v })
          }
        />
      </div>

      <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-emerald-200/80">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          100% private: all camera frames are processed locally in your browser
          and never leave your device.
        </span>
      </div>
    </div>
  );
};
