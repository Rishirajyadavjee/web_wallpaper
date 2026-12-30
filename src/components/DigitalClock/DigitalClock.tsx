import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useClock } from '../../hooks/useClock';
import { ClockConfig } from '../../types/eyemotion';

interface DigitalClockProps {
  config: ClockConfig;
  fullscreenClockOnly?: boolean;
  className?: string;
}

const Digit: React.FC<{ value: string }> = ({ value }) => (
  <span className="inline-block relative overflow-hidden align-bottom">
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        initial={{ y: '35%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        exit={{ y: '-35%', opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="inline-block"
      >
        {value}
      </motion.span>
    </AnimatePresence>
  </span>
);

export const DigitalClock: React.FC<DigitalClockProps> = ({
  config,
  fullscreenClockOnly = false,
  className = '',
}) => {
  const clock = useClock();

  if (!config.enabled && !fullscreenClockOnly) return null;

  const hours = config.format24h ? clock.hours24 : clock.hours12;
  const baseFontSize = fullscreenClockOnly
    ? `clamp(3.2rem, ${8.5 * config.size}vw, ${8.5 * config.size}rem)`
    : `clamp(1.75rem, ${4.4 * config.size}vw, ${4.4 * config.size}rem)`;

  const dateFontSize = fullscreenClockOnly
    ? `clamp(0.95rem, ${1.6 * config.size}vw, ${1.5 * config.size}rem)`
    : `clamp(0.75rem, ${1.15 * config.size}vw, ${1.1 * config.size}rem)`;

  return (
    <div
      className={`flex flex-col items-center justify-center select-none text-center ${className}`}
      style={{ fontFamily: `'${config.font}', monospace, sans-serif` }}
    >
      <div
        className="flex items-baseline justify-center font-bold tracking-tight tabular-nums leading-none"
        style={{
          color: config.color,
          fontSize: baseFontSize,
          textShadow:
            config.glowIntensity > 0
              ? `0 0 ${config.glowIntensity}px ${config.color}66`
              : undefined,
        }}
      >
        <Digit value={hours[0]} />
        <Digit value={hours[1]} />
        <span className="mx-[0.06em] opacity-75 animate-pulse">:</span>
        <Digit value={clock.minutes[0]} />
        <Digit value={clock.minutes[1]} />

        {config.showSeconds && (
          <>
            <span className="mx-[0.06em] opacity-55 text-[0.68em]">:</span>
            <span className="text-[0.68em] opacity-85">
              <Digit value={clock.seconds[0]} />
              <Digit value={clock.seconds[1]} />
            </span>
          </>
        )}

        {!config.format24h && config.showAmPm && (
          <span className="ml-2 text-[0.32em] font-semibold tracking-widest uppercase opacity-75">
            {clock.ampm}
          </span>
        )}
      </div>

      {config.showDate && (
        <div
          className="mt-2 font-medium tracking-wide opacity-85"
          style={{
            color: config.dateColor,
            fontSize: dateFontSize,
          }}
        >
          <span>{clock.dayOfWeek}</span>
          <span className="mx-2 opacity-40">•</span>
          <span>{clock.dateFormatted}</span>
        </div>
      )}
    </div>
  );
};
