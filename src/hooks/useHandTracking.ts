import { useCallback, useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandTrackingConfig, HandTrackingState } from '../types/eyemotion';

const WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const INITIAL_HAND_STATE: HandTrackingState = {
  permission: 'idle',
  status: 'off',
  handDetected: false,
  normalizedX: 0,
  normalizedY: 0,
  velocity: 0,
  errorMessage: null,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function useHandTracking(config: HandTrackingConfig) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stateRef = useRef<HandTrackingState>({ ...INITIAL_HAND_STATE });
  const [uiState, setUiState] = useState<HandTrackingState>(INITIAL_HAND_STATE);

  const configRef = useRef(config);
  configRef.current = config;

  const updateState = useCallback((patch: Partial<HandTrackingState>) => {
    stateRef.current = { ...stateRef.current, ...patch };
    setUiState(stateRef.current);
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    stateRef.current = {
      ...stateRef.current,
      status: 'off',
      handDetected: false,
      normalizedX: 0,
      normalizedY: 0,
      velocity: 0,
    };
    setUiState(stateRef.current);
  }, []);

  useEffect(() => {
    if (!config.enabled) {
      stopCamera();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastVideoTime = -1;
    let lastLostTime = 0;
    let prevSmoothX = 0;
    let prevSmoothY = 0;
    let lastUiSync = 0;

    const startTracking = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        updateState({
          permission: 'unavailable',
          status: 'error',
          errorMessage:
            'Camera API is unavailable in this browser or requires HTTPS.',
        });
        return;
      }

      try {
        updateState({
          permission: 'requesting',
          status: 'loading-model',
          errorMessage: null,
        });

        // 1. Request webcam stream only after user enabled tracking
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        updateState({ permission: 'granted', status: 'loading-model' });

        // Attach stream to hidden video element
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        // 2. Initialize MediaPipe HandLandmarker lazily
        if (!landmarkerRef.current) {
          const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
          try {
            landmarkerRef.current = await HandLandmarker.createFromOptions(
              vision,
              {
                baseOptions: {
                  modelAssetPath: MODEL_URL,
                  delegate: 'GPU',
                },
                runningMode: 'VIDEO',
                numHands: 1,
                minHandDetectionConfidence: 0.5,
                minHandPresenceConfidence: 0.5,
                minTrackingConfidence: 0.5,
              }
            );
          } catch {
            // Fallback to CPU delegate if WebGL/GPU delegate is unavailable
            landmarkerRef.current = await HandLandmarker.createFromOptions(
              vision,
              {
                baseOptions: {
                  modelAssetPath: MODEL_URL,
                  delegate: 'CPU',
                },
                runningMode: 'VIDEO',
                numHands: 1,
              }
            );
          }
        }

        if (cancelled) return;
        updateState({ status: 'searching' });

        const detectLoop = (now: number) => {
          if (cancelled) return;
          const vid = videoRef.current;
          const landmarker = landmarkerRef.current;

          if (
            vid &&
            landmarker &&
            vid.readyState >= 2 &&
            vid.currentTime !== lastVideoTime
          ) {
            lastVideoTime = vid.currentTime;
            const result = landmarker.detectForVideo(vid, now);
            const cfg = configRef.current;

            if (result.landmarks && result.landmarks.length > 0) {
              const lm = result.landmarks[0];
              // Palm anchor average (wrist + MCP knuckles) for stable tracking
              const indices = [0, 5, 9, 13, 17];
              let sumX = 0;
              let sumY = 0;
              for (const idx of indices) {
                sumX += lm[idx].x;
                sumY += lm[idx].y;
              }
              const rawX = sumX / indices.length;
              const rawY = sumY / indices.length;

              const orientedX = cfg.mirrorX ? 1 - rawX : rawX;
              // Map [0..1] -> [-1..1] with sensitivity
              let nx = (orientedX - 0.5) * 2 * cfg.sensitivity;
              let ny = (rawY - 0.5) * 2 * cfg.sensitivity;

              // Dead zone around center to prevent jitter
              if (Math.abs(nx) < cfg.deadZone) nx = 0;
              if (Math.abs(ny) < cfg.deadZone) ny = 0;

              nx = clamp(nx, -1, 1);
              ny = clamp(ny, -1, 1);

              // Smooth interpolation
              const smooth = clamp(cfg.smoothing, 0.05, 0.8);
              const sx = prevSmoothX + (nx - prevSmoothX) * smooth;
              const sy = prevSmoothY + (ny - prevSmoothY) * smooth;

              const dx = sx - prevSmoothX;
              const dy = sy - prevSmoothY;
              const vel = clamp(Math.hypot(dx, dy) * 6, 0, 1);

              prevSmoothX = sx;
              prevSmoothY = sy;
              lastLostTime = 0;

              stateRef.current = {
                ...stateRef.current,
                status: 'tracking',
                handDetected: true,
                normalizedX: sx,
                normalizedY: sy,
                velocity: vel,
              };
            } else {
              if (lastLostTime === 0) lastLostTime = now;
              if (now - lastLostTime > 180) {
                stateRef.current = {
                  ...stateRef.current,
                  status: 'searching',
                  handDetected: false,
                  velocity: 0,
                };
              }
            }

            // Sync React UI state at ~10Hz so settings badges stay responsive without hurting 60fps
            if (now - lastUiSync > 100) {
              lastUiSync = now;
              setUiState({ ...stateRef.current });
            }
          }

          rafId = window.requestAnimationFrame(detectLoop);
        };

        rafId = window.requestAnimationFrame(detectLoop);
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          updateState({
            permission: 'denied',
            status: 'error',
            errorMessage:
              'Camera permission was denied. Please allow camera access in your browser settings.',
          });
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          updateState({
            permission: 'unavailable',
            status: 'error',
            errorMessage: 'No camera device was found on this device.',
          });
        } else {
          updateState({
            permission: 'unavailable',
            status: 'error',
            errorMessage:
              err instanceof Error
                ? err.message
                : 'Failed to start hand tracking.',
          });
        }
      }
    };

    startTracking();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [config.enabled, stopCamera, updateState]);

  return {
    videoRef,
    handStateRef: stateRef,
    handUiState: uiState,
  };
}
