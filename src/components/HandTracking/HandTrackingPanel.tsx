import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CameraOff,
  CheckCircle2,
  Hand,
  Loader2,
  MousePointer2,
  ScanFace,
  ShieldCheck,
} from 'lucide-react';
import { useSettings } from '../../store/settingsStore';
import { HandTrackingState, TrackingMode } from '../../types/eyemotion';
import { SliderControl, ToggleControl } from '../SettingsPanel/Controls';

interface HandTrackingPanelProps {
  handState: HandTrackingState;
  sourceVideoRef: React.RefObject<HTMLVideoElement | null>;
}

const MODES: {
  id: TrackingMode;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'off', label: 'Off', desc: 'Idle gaze', icon: CameraOff },
  { id: 'mouse', label: 'Mouse', desc: 'Cursor follow', icon: MousePointer2 },
  { id: 'hand', label: 'Hand', desc: 'Webcam hand', icon: Hand },
  { id: 'face', label: 'Face', desc: 'Webcam face', icon: ScanFace },
];

export const HandTrackingPanel: React.FC<HandTrackingPanelProps> = ({
  handState,
  sourceVideoRef,
}) => {
  const { settings, updateHandTracking } = useSettings();
  const { handTracking } = settings;
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const isCameraMode =
    handTracking.mode === 'hand' || handTracking.mode === 'face';

  useEffect(() => {
    const preview = previewVideoRef.current;
    const src = sourceVideoRef.current;
    if (
      isCameraMode &&
      handTracking.showMiniPreviewInSettings &&
      preview &&
      src?.srcObject
    ) {
      preview.srcObject = src.srcObject;
      preview.play().catch(() => {});
    }
  }, [
    isCameraMode,
    handTracking.showMiniPreviewInSettings,
    handState.status,
    sourceVideoRef,
  ]);

  const selectMode = (mode: TrackingMode) => {
    updateHandTracking({
      mode,
      enabled: mode !== 'off',
    });
  };

  const statusBadge = () => {
    if (handTracking.mode === 'mouse') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-semibold">
          <MousePointer2 className="w-3.5 h-3.5" />
          Mouse Active
        </span>
      );
    }

    switch (handState.status) {
      case 'tracking':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {handTracking.mode === 'face' ? 'Tracking Face' : 'Tracking Hand'}
          </span>
        );
      case 'searching':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
            {handTracking.mode === 'face' ? (
              <ScanFace className="w-3.5 h-3.5" />
            ) : (
              <Hand className="w-3.5 h-3.5" />
            )}
            {handTracking.mode === 'face'
              ? 'Look at Camera'
              : 'Show Hand to Camera'}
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
            Eye Tracking Mode
          </h3>
          <p className="text-xs text-slate-400">
            Follow your mouse cursor, hand, or face in real time
          </p>
        </div>
        {statusBadge()}
      </div>

      {/* 4-Way Tracking Mode Selector */}
      <div className="grid grid-cols-2 gap-2">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = handTracking.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => selectMode(m.id)}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  active ? 'bg-cyan-500 text-slate-950' : 'bg-white/10 text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">{m.label}</div>
                <div className="text-[10px] text-slate-400">{m.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Status & Coordinates */}
      <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
        {isCameraMode && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Camera Permission</span>
            <span className="font-mono text-slate-200 capitalize">
              {handState.permission}
            </span>
          </div>
        )}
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
      {isCameraMode && handTracking.showMiniPreviewInSettings && (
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
        {isCameraMode && (
          <>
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
          </>
        )}
      </div>

      <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-emerald-200/80">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          100% private: Mouse, Hand, and Face tracking run locally in your
          browser and never upload any data.
        </span>
      </div>
    </div>
  );
};
