import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
} from '@mediapipe/tasks-vision';
import { HandTrackingConfig, HandTrackingState } from '../types/eyemotion';

const WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// Run MediaPipe inference at ~24 FPS while the eye renderer interpolates at 60 FPS
const INFERENCE_INTERVAL_MS = 42;

const INITIAL_HAND_STATE: HandTrackingState = {
  mode: 'off',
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
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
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
    const activeMode = config.mode;

    if (activeMode === 'off') {
      stopCamera();
      updateState({ mode: 'off', status: 'off', errorMessage: null });
      return;
    }

    // 1. Mouse / Touch Cursor Tracking (zero-allocation, no React re-renders per move)
    if (activeMode === 'mouse') {
      stopCamera();
      updateState({
        mode: 'mouse',
        status: 'searching',
        handDetected: false,
        errorMessage: null,
      });

      let prevX = 0;
      let prevY = 0;

      const handlePointer = (clientX: number, clientY: number) => {
        const cfg = configRef.current;
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;

        let nx = (clientX / w - 0.5) * 2 * cfg.sensitivity;
        let ny = (clientY / h - 0.5) * 2 * cfg.sensitivity;

        if (Math.abs(nx) < cfg.deadZone) nx = 0;
        if (Math.abs(ny) < cfg.deadZone) ny = 0;

        nx = clamp(nx, -1, 1);
        ny = clamp(ny, -1, 1);

        const smooth = clamp(cfg.smoothing, 0.08, 0.85);
        const sx = prevX + (nx - prevX) * smooth;
        const sy = prevY + (ny - prevY) * smooth;
        const vel = clamp(Math.hypot(sx - prevX, sy - prevY) * 6, 0, 1);

        prevX = sx;
        prevY = sy;

        const wasDetected = stateRef.current.handDetected;
        stateRef.current.mode = 'mouse';
        stateRef.current.status = 'tracking';
        stateRef.current.handDetected = true;
        stateRef.current.normalizedX = sx;
        stateRef.current.normalizedY = sy;
        stateRef.current.velocity = vel;

        // Only trigger React state update when transitioning into detected state
        if (!wasDetected) {
          setUiState({ ...stateRef.current });
        }
      };

      const onMouseMove = (e: MouseEvent) => handlePointer(e.clientX, e.clientY);
      const onTouchMove = (e: TouchEvent) => {
        if (e.touches[0]) {
          handlePointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      };
      const onMouseLeave = () => {
        if (stateRef.current.handDetected) {
          updateState({
            status: 'searching',
            handDetected: false,
            velocity: 0,
          });
        }
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onMouseLeave);

      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('touchmove', onTouchMove);
        document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      };
    }

    // 2. Camera-based MediaPipe Tracking ('hand' or 'face')
    let cancelled = false;
    let rafId = 0;
    let lastVideoTime = -1;
    let lastInferTime = 0;
    let lastLostTime = 0;
    let prevSmoothX = 0;
    let prevSmoothY = 0;

    const startCameraTracking = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        updateState({
          mode: activeMode,
          permission: 'unavailable',
          status: 'error',
          errorMessage:
            'Camera API is unavailable in this browser or requires HTTPS.',
        });
        return;
      }

      try {
        updateState({
          mode: activeMode,
          permission: 'requesting',
          status: 'loading-model',
          errorMessage: null,
        });

        // Use 320x240 for fast low-latency MediaPipe inference
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 320 },
            height: { ideal: 240 },
            frameRate: { ideal: 30 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        updateState({ permission: 'granted', status: 'loading-model' });

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        const vision = await FilesetResolver.forVisionTasks(WASM_CDN);

        if (activeMode === 'hand' && !handLandmarkerRef.current) {
          try {
            handLandmarkerRef.current = await HandLandmarker.createFromOptions(
              vision,
              {
                baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
                runningMode: 'VIDEO',
                numHands: 1,
                minHandDetectionConfidence: 0.45,
                minHandPresenceConfidence: 0.45,
                minTrackingConfidence: 0.45,
              }
            );
          } catch {
            handLandmarkerRef.current = await HandLandmarker.createFromOptions(
              vision,
              {
                baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'CPU' },
                runningMode: 'VIDEO',
                numHands: 1,
              }
            );
          }
        } else if (activeMode === 'face' && !faceLandmarkerRef.current) {
          try {
            faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(
              vision,
              {
                baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
                runningMode: 'VIDEO',
                numFaces: 1,
                minFaceDetectionConfidence: 0.45,
                minFacePresenceConfidence: 0.45,
                minTrackingConfidence: 0.45,
              }
            );
          } catch {
            faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(
              vision,
              {
                baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
                runningMode: 'VIDEO',
                numFaces: 1,
              }
            );
          }
        }

        if (cancelled) return;
        updateState({ status: 'searching' });

        const detectLoop = (now: number) => {
          if (cancelled) return;
          const vid = videoRef.current;

          if (
            vid &&
            vid.readyState >= 2 &&
            vid.currentTime !== lastVideoTime &&
            now - lastInferTime >= INFERENCE_INTERVAL_MS
          ) {
            lastVideoTime = vid.currentTime;
            lastInferTime = now;
            const cfg = configRef.current;
            let rawX: number | null = null;
            let rawY: number | null = null;

            if (activeMode === 'hand' && handLandmarkerRef.current) {
              const res = handLandmarkerRef.current.detectForVideo(vid, now);
              if (res.landmarks && res.landmarks.length > 0) {
                const lm = res.landmarks[0];
                const indices = [0, 5, 9, 13, 17];
                let sumX = 0;
                let sumY = 0;
                for (let i = 0; i < indices.length; i++) {
                  const pt = lm[indices[i]];
                  sumX += pt.x;
                  sumY += pt.y;
                }
                rawX = sumX / indices.length;
                rawY = sumY / indices.length;
              }
            } else if (activeMode === 'face' && faceLandmarkerRef.current) {
              const res = faceLandmarkerRef.current.detectForVideo(vid, now);
              if (res.faceLandmarks && res.faceLandmarks.length > 0) {
                const lm = res.faceLandmarks[0];
                const p1 = lm[1];
                const p2 = lm[33];
                const p3 = lm[263];
                rawX = (p1.x + p2.x + p3.x) / 3;
                rawY = (p1.y + p2.y + p3.y) / 3;
              }
            }

            if (rawX !== null && rawY !== null) {
              const orientedX = cfg.mirrorX ? 1 - rawX : rawX;
              let nx = (orientedX - 0.5) * 2 * cfg.sensitivity;
              let ny = (rawY - 0.5) * 2 * cfg.sensitivity;

              if (Math.abs(nx) < cfg.deadZone) nx = 0;
              if (Math.abs(ny) < cfg.deadZone) ny = 0;

              nx = clamp(nx, -1, 1);
              ny = clamp(ny, -1, 1);

              const smooth = clamp(cfg.smoothing, 0.08, 0.85);
              const sx = prevSmoothX + (nx - prevSmoothX) * smooth;
              const sy = prevSmoothY + (ny - prevSmoothY) * smooth;
              const vel = clamp(
                Math.hypot(sx - prevSmoothX, sy - prevSmoothY) * 6,
                0,
                1
              );

              prevSmoothX = sx;
              prevSmoothY = sy;
              lastLostTime = 0;

              const wasDetected = stateRef.current.handDetected;
              stateRef.current.mode = activeMode;
              stateRef.current.status = 'tracking';
              stateRef.current.handDetected = true;
              stateRef.current.normalizedX = sx;
              stateRef.current.normalizedY = sy;
              stateRef.current.velocity = vel;

              // Only re-render React UI when detection status flips
              if (!wasDetected) {
                setUiState({ ...stateRef.current });
              }
            } else {
              if (lastLostTime === 0) lastLostTime = now;
              if (now - lastLostTime > 180 && stateRef.current.handDetected) {
                updateState({
                  mode: activeMode,
                  status: 'searching',
                  handDetected: false,
                  velocity: 0,
                });
              }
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
                : 'Failed to start camera tracking.',
          });
        }
      }
    };

    startCameraTracking();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [config.mode, stopCamera, updateState]);

  return {
    videoRef,
    handStateRef: stateRef,
    handUiState: uiState,
  };
}
