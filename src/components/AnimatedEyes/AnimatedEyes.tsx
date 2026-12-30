import React, { useCallback, useId, useMemo, useRef } from 'react';
import { EyeRuntimeState } from '../../engine/animationEngine';
import { buildEyeOutlinePath } from '../../engine/eyeRenderer';
import { useEyeAnimation } from '../../hooks/useEyeAnimation';
import {
  AnimationConfig,
  EmotionConfig,
  EmotionType,
  EyeConfig,
  HandTrackingState,
} from '../../types/eyemotion';

interface AnimatedEyesProps {
  eye: EyeConfig;
  emotion: EmotionConfig;
  animation: AnimationConfig;
  handTrackingEnabled: boolean;
  handStateRef: React.MutableRefObject<HandTrackingState>;
  onAutoEmotionChange?: (next: EmotionType) => void;
  scale?: number;
  className?: string;
}

export const AnimatedEyes: React.FC<AnimatedEyesProps> = ({
  eye,
  emotion,
  animation,
  handTrackingEnabled,
  handStateRef,
  onAutoEmotionChange,
  scale = 1,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const leftClipId = `eye-clip-l-${uid}`;
  const rightClipId = `eye-clip-r-${uid}`;
  const glowFilterId = `eye-glow-${uid}`;
  const innerShadowId = `eye-shadow-${uid}`;

  // Refs for 60fps zero-re-render DOM updates
  const leftEyeGroupRef = useRef<SVGGElement>(null);
  const rightEyeGroupRef = useRef<SVGGElement>(null);
  const leftIrisGroupRef = useRef<SVGGElement>(null);
  const rightIrisGroupRef = useRef<SVGGElement>(null);
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);
  const leftTopLidRef = useRef<SVGRectElement>(null);
  const rightTopLidRef = useRef<SVGRectElement>(null);
  const leftBotLidRef = useRef<SVGRectElement>(null);
  const rightBotLidRef = useRef<SVGRectElement>(null);
  const leftHeartRef = useRef<SVGPathElement>(null);
  const rightHeartRef = useRef<SVGPathElement>(null);
  const leftSparkleRef = useRef<SVGGElement>(null);
  const rightSparkleRef = useRef<SVGGElement>(null);
  const leftBlushRef = useRef<SVGEllipseElement>(null);
  const rightBlushRef = useRef<SVGEllipseElement>(null);

  const w = eye.eyeWidth;
  const h = eye.eyeHeight;
  const halfSpacing = eye.eyeSpacing / 2;
  const leftCenterX = -(w / 2 + halfSpacing);
  const rightCenterX = w / 2 + halfSpacing;

  const leftPath = useMemo(
    () => buildEyeOutlinePath(eye.shape, w, h, eye, false),
    [eye, w, h]
  );
  const rightPath = useMemo(
    () => buildEyeOutlinePath(eye.shape, w, h, eye, true),
    [eye, w, h]
  );

  const minDim = Math.min(w, h);
  const irisRadius = (minDim / 2) * eye.irisSize;
  const pupilRadius = irisRadius * eye.pupilSize;
  const maxTravelX = Math.max(8, w * 0.25);
  const maxTravelY = Math.max(8, h * 0.22);

  const handleFrame = useCallback(
    (s: EyeRuntimeState) => {
      const gx = (s.gazeX + s.trembleOffsetX) * maxTravelX;
      const gy = (s.gazeY + s.trembleOffsetY) * maxTravelY;
      const bouncePx = s.bounceOffsetY * h;

      // Update eye container transforms (scale, rotation, bounce)
      if (leftEyeGroupRef.current) {
        leftEyeGroupRef.current.setAttribute(
          'transform',
          `translate(${leftCenterX}, ${bouncePx}) rotate(${
            -eye.eyeRotation + s.browTiltLeft * 0.22
          }) scale(${s.leftScaleX}, ${s.leftScaleY})`
        );
      }
      if (rightEyeGroupRef.current) {
        rightEyeGroupRef.current.setAttribute(
          'transform',
          `translate(${rightCenterX}, ${bouncePx}) rotate(${
            eye.eyeRotation + s.browTiltRight * 0.22
          }) scale(${s.rightScaleX}, ${s.rightScaleY})`
        );
      }

      // Update iris/pupil gaze positions
      if (leftIrisGroupRef.current) {
        leftIrisGroupRef.current.setAttribute(
          'transform',
          `translate(${gx.toFixed(2)}, ${gy.toFixed(2)})`
        );
      }
      if (rightIrisGroupRef.current) {
        rightIrisGroupRef.current.setAttribute(
          'transform',
          `translate(${gx.toFixed(2)}, ${gy.toFixed(2)})`
        );
      }

      // Update pupil dilation
      const pr = (pupilRadius * s.pupilScale).toFixed(2);
      if (leftPupilRef.current) leftPupilRef.current.setAttribute('r', pr);
      if (rightPupilRef.current) rightPupilRef.current.setAttribute('r', pr);

      // Update eyelids (combine emotion lid + blink)
      const totalTopL = Math.min(1, s.topLidLeft + s.blinkLeft * (1 - s.topLidLeft));
      const totalTopR = Math.min(1, s.topLidRight + s.blinkRight * (1 - s.topLidRight));
      const totalBotL = Math.min(0.6, s.bottomLidLeft + s.blinkLeft * 0.35);
      const totalBotR = Math.min(0.6, s.bottomLidRight + s.blinkRight * 0.35);

      const lidPad = 14;
      const fullH = h + lidPad * 2;
      if (leftTopLidRef.current) {
        leftTopLidRef.current.setAttribute(
          'height',
          (fullH * totalTopL).toFixed(2)
        );
      }
      if (rightTopLidRef.current) {
        rightTopLidRef.current.setAttribute(
          'height',
          (fullH * totalTopR).toFixed(2)
        );
      }
      if (leftBotLidRef.current) {
        const bh = fullH * totalBotL;
        leftBotLidRef.current.setAttribute('height', bh.toFixed(2));
        leftBotLidRef.current.setAttribute(
          'y',
          (h / 2 + lidPad - bh).toFixed(2)
        );
      }
      if (rightBotLidRef.current) {
        const bh = fullH * totalBotR;
        rightBotLidRef.current.setAttribute('height', bh.toFixed(2));
        rightBotLidRef.current.setAttribute(
          'y',
          (h / 2 + lidPad - bh).toFixed(2)
        );
      }

      // Heart catchlight vs normal sparkle
      if (leftHeartRef.current && leftSparkleRef.current) {
        leftHeartRef.current.style.opacity = s.heartCatchlight ? '1' : '0';
        leftSparkleRef.current.style.opacity = s.heartCatchlight ? '0' : '1';
      }
      if (rightHeartRef.current && rightSparkleRef.current) {
        rightHeartRef.current.style.opacity = s.heartCatchlight ? '1' : '0';
        rightSparkleRef.current.style.opacity = s.heartCatchlight ? '0' : '1';
      }

      // Blush cheeks
      const blushOp = (s.blush * 0.48).toFixed(3);
      if (leftBlushRef.current) leftBlushRef.current.style.opacity = blushOp;
      if (rightBlushRef.current) rightBlushRef.current.style.opacity = blushOp;
    },
    [
      eye.eyeRotation,
      h,
      leftCenterX,
      maxTravelX,
      maxTravelY,
      pupilRadius,
      rightCenterX,
    ]
  );

  const { triggerManualBlink } = useEyeAnimation({
    emotionConfig: emotion,
    animationConfig: animation,
    eyeAnimationSpeed: eye.animationSpeed,
    handTrackingEnabled,
    handStateRef,
    onAutoEmotionChange,
    onFrame: handleFrame,
  });

  const viewWidth = Math.max(520, w * 2 + eye.eyeSpacing + 180);
  const viewHeight = Math.max(340, h + 160);

  const renderSingleEye = (
    isRight: boolean,
    clipId: string,
    path: string,
    eyeGroupRef: React.RefObject<SVGGElement | null>,
    irisGroupRef: React.RefObject<SVGGElement | null>,
    pupilRef: React.RefObject<SVGCircleElement | null>,
    topLidRef: React.RefObject<SVGRectElement | null>,
    botLidRef: React.RefObject<SVGRectElement | null>,
    heartRef: React.RefObject<SVGPathElement | null>,
    sparkleRef: React.RefObject<SVGGElement | null>,
    blushRef: React.RefObject<SVGEllipseElement | null>
  ) => {
    const cx = isRight ? rightCenterX : leftCenterX;
    const lidPad = 14;
    const highlightOffset = irisRadius * 0.36;

    return (
      <g key={isRight ? 'right' : 'left'}>
        {/* Soft blush cheek beneath eye */}
        <ellipse
          ref={blushRef}
          cx={cx + (isRight ? w * 0.12 : -w * 0.12)}
          cy={h * 0.56}
          rx={w * 0.28}
          ry={h * 0.11}
          fill="#fb7185"
          style={{
            opacity: 0,
            filter: 'blur(14px)',
            transition: 'opacity 0.3s ease',
          }}
        />

        <g
          ref={eyeGroupRef}
          transform={`translate(${cx}, 0)`}
          filter={eye.glowEffect > 0 ? `url(#${glowFilterId})` : undefined}
        >
          {/* Sclera / Eye base */}
          <path d={path} fill={eye.eyeColor} />

          {/* Clipped interior (iris, pupil, shadows, highlights, eyelids) */}
          <g clipPath={`url(#${clipId})`}>
            {/* Subtle inner depth shadow */}
            {eye.shadowIntensity > 0 && (
              <path
                d={path}
                fill="none"
                stroke="#000000"
                strokeOpacity={eye.shadowIntensity * 0.55}
                strokeWidth={Math.max(8, minDim * 0.14)}
                filter={`url(#${innerShadowId})`}
              />
            )}

            {/* Moving Iris + Pupil + Catchlights */}
            <g ref={irisGroupRef}>
              {/* Outer Iris */}
              <circle
                cx={0}
                cy={0}
                r={irisRadius}
                fill={eye.irisColor}
              />
              {/* Subtle iris radial depth ring */}
              <circle
                cx={0}
                cy={0}
                r={irisRadius * 0.86}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.14}
                strokeWidth={Math.max(2, irisRadius * 0.08)}
              />

              {/* Pupil */}
              <circle
                ref={pupilRef}
                cx={0}
                cy={0}
                r={pupilRadius}
                fill={eye.pupilColor}
              />

              {/* Standard Specular Highlights */}
              <g ref={sparkleRef}>
                <circle
                  cx={-highlightOffset}
                  cy={-highlightOffset}
                  r={Math.max(4, irisRadius * 0.22)}
                  fill={eye.highlightColor}
                  fillOpacity={0.94}
                />
                <circle
                  cx={highlightOffset * 0.72}
                  cy={highlightOffset * 0.68}
                  r={Math.max(2, irisRadius * 0.1)}
                  fill={eye.highlightColor}
                  fillOpacity={0.75}
                />
              </g>

              {/* Heart Catchlight for Love emotion */}
              <path
                ref={heartRef}
                d={`M 0 ${irisRadius * 0.26} C ${-irisRadius * 0.45} ${
                  -irisRadius * 0.05
                }, ${-irisRadius * 0.42} ${-irisRadius * 0.46}, 0 ${
                  -irisRadius * 0.18
                } C ${irisRadius * 0.42} ${-irisRadius * 0.46}, ${
                  irisRadius * 0.45
                } ${-irisRadius * 0.05}, 0 ${irisRadius * 0.26} Z`}
                fill="#fb7185"
                style={{ opacity: 0, transition: 'opacity 0.25s ease' }}
              />
            </g>

            {/* Top Eyelid */}
            <rect
              ref={topLidRef}
              x={-w / 2 - lidPad}
              y={-h / 2 - lidPad}
              width={w + lidPad * 2}
              height={0}
              fill={eye.eyelidColor}
            />

            {/* Bottom Eyelid */}
            <rect
              ref={botLidRef}
              x={-w / 2 - lidPad}
              y={h / 2 + lidPad}
              width={w + lidPad * 2}
              height={0}
              fill={eye.eyelidColor}
            />
          </g>

          {/* Eye Outline / Border */}
          {eye.borderThickness > 0 && (
            <path
              d={path}
              fill="none"
              stroke={eye.eyeOutline}
              strokeWidth={eye.borderThickness}
              strokeLinejoin="round"
            />
          )}
        </g>
      </g>
    );
  };

  return (
    <div
      className={`flex items-center justify-center select-none cursor-pointer ${className}`}
      onClick={triggerManualBlink}
      title="Tap to blink"
    >
      <svg
        viewBox={`${-viewWidth / 2} ${-viewHeight / 2} ${viewWidth} ${viewHeight}`}
        className="w-full h-full max-w-full max-h-full overflow-visible"
        style={{
          transform: scale !== 1 ? `scale(${scale})` : undefined,
        }}
        role="img"
        aria-label="EyeMotion animated eyes"
      >
        <defs>
          <clipPath id={leftClipId}>
            <path d={leftPath} />
          </clipPath>
          <clipPath id={rightClipId}>
            <path d={rightPath} />
          </clipPath>

          {eye.glowEffect > 0 && (
            <filter
              id={glowFilterId}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation={eye.glowEffect * 0.55}
                floodColor={eye.eyeOutline}
                floodOpacity="0.65"
              />
            </filter>
          )}

          <filter id={innerShadowId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {renderSingleEye(
          false,
          leftClipId,
          leftPath,
          leftEyeGroupRef,
          leftIrisGroupRef,
          leftPupilRef,
          leftTopLidRef,
          leftBotLidRef,
          leftHeartRef,
          leftSparkleRef,
          leftBlushRef
        )}

        {renderSingleEye(
          true,
          rightClipId,
          rightPath,
          rightEyeGroupRef,
          rightIrisGroupRef,
          rightPupilRef,
          rightTopLidRef,
          rightBotLidRef,
          rightHeartRef,
          rightSparkleRef,
          rightBlushRef
        )}
      </svg>
    </div>
  );
};
