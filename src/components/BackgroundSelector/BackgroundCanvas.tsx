import React, { useEffect, useRef } from 'react';
import { BackgroundConfig } from '../../types/eyemotion';

interface BackgroundCanvasProps {
  config: BackgroundConfig;
  paused?: boolean;
}

export const BackgroundCanvas: React.FC<BackgroundCanvasProps> = ({
  config,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const usesCanvas =
    config.pattern === 'stars' || config.pattern === 'particles';

  useEffect(() => {
    if (!usesCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = config.pattern === 'stars' ? 110 : 42;
    const items = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r:
        config.pattern === 'stars'
          ? 0.7 + Math.random() * 1.8
          : 2 + Math.random() * 5,
      vx: (Math.random() - 0.5) * (config.pattern === 'stars' ? 0.15 : 0.45),
      vy:
        config.pattern === 'stars'
          ? (Math.random() - 0.5) * 0.15
          : -0.15 - Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001 * config.animationSpeed;

      for (const p of items) {
        if (!paused) {
          p.x += p.vx * config.animationSpeed;
          p.y += p.vy * config.animationSpeed;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const twinkle =
          config.pattern === 'stars'
            ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + p.phase))
            : 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t + p.phase));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = config.accentColor;
        ctx.globalAlpha = Math.min(1, twinkle * config.intensity);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [
    usesCanvas,
    config.pattern,
    config.accentColor,
    config.intensity,
    config.animationSpeed,
    paused,
  ]);

  const getBaseStyle = (): React.CSSProperties => {
    switch (config.pattern) {
      case 'pure-black':
        return { backgroundColor: '#000000' };
      case 'dark-grey':
        return { backgroundColor: '#12151c' };
      case 'solid':
        return { backgroundColor: config.solidColor };
      case 'gradient':
        return {
          background: `radial-gradient(circle at 50% 42%, ${config.gradientTo}, ${config.gradientFrom})`,
        };
      case 'dots':
        return {
          backgroundColor: '#000000',
          backgroundImage: `radial-gradient(${config.accentColor}${Math.round(
            config.intensity * 90
          )
            .toString(16)
            .padStart(2, '0')} 1.25px, transparent 1.25px)`,
          backgroundSize: '26px 26px',
        };
      case 'neon-grid':
        return {
          backgroundColor: '#02040a',
          backgroundImage: `linear-gradient(${config.accentColor}${Math.round(
            config.intensity * 55
          )
            .toString(16)
            .padStart(2, '0')} 1px, transparent 1px), linear-gradient(90deg, ${
            config.accentColor
          }${Math.round(config.intensity * 55)
            .toString(16)
            .padStart(2, '0')} 1px, transparent 1px)`,
          backgroundSize: '44px 44px',
        };
      case 'custom-image':
        return {
          backgroundColor: '#000000',
          backgroundImage: config.customImageDataUrl
            ? `url(${config.customImageDataUrl})`
            : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      default:
        return { backgroundColor: '#000000' };
    }
  };

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none transition-colors duration-500"
      style={getBaseStyle()}
    >
      {config.pattern === 'custom-image' && (
        <div
          className="absolute inset-0 bg-black"
          style={{ opacity: Math.max(0.15, 1 - config.intensity * 0.85) }}
        />
      )}

      {usesCanvas && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}
    </div>
  );
};
