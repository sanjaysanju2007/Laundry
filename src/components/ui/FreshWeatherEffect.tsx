import React from 'react';

interface FreshWeatherEffectProps {
  variant?: 'ambient' | 'hero' | 'banner';
  reducedMotion?: boolean;
}

const DROPLETS = [
  { left: '6%', width: 1.5, height: 18, dur: '4.6s', delay: '-0.8s', opacity: 0.34, drift: '8px', desktopOnly: false },
  { left: '14%', width: 2, height: 22, dur: '5.2s', delay: '-2.1s', opacity: 0.38, drift: '10px', desktopOnly: true },
  { left: '22%', width: 1.5, height: 15, dur: '4.2s', delay: '-1.4s', opacity: 0.3, drift: '6px', desktopOnly: false },
  { left: '31%', width: 2, height: 24, dur: '5.8s', delay: '-3.2s', opacity: 0.4, drift: '12px', desktopOnly: false },
  { left: '40%', width: 1.5, height: 16, dur: '4.9s', delay: '-0.4s', opacity: 0.32, drift: '8px', desktopOnly: true },
  { left: '49%', width: 2, height: 20, dur: '5.4s', delay: '-2.7s', opacity: 0.36, drift: '9px', desktopOnly: false },
  { left: '58%', width: 1.5, height: 17, dur: '4.5s', delay: '-1.9s', opacity: 0.32, drift: '7px', desktopOnly: true },
  { left: '67%', width: 2, height: 22, dur: '5.6s', delay: '-3.8s', opacity: 0.38, drift: '11px', desktopOnly: false },
  { left: '76%', width: 1.5, height: 16, dur: '4.7s', delay: '-1.1s', opacity: 0.3, drift: '8px', desktopOnly: false },
  { left: '84%', width: 2, height: 21, dur: '5.3s', delay: '-2.9s', opacity: 0.36, drift: '10px', desktopOnly: true },
  { left: '92%', width: 1.5, height: 18, dur: '4.4s', delay: '-0.6s', opacity: 0.34, drift: '7px', desktopOnly: false },
];

const FROST_SPECKS = [
  { left: '11%', size: 4, dur: '8.4s', delay: '-1.5s', opacity: 0.55, drift: '-14px', desktopOnly: false },
  { left: '28%', size: 5, dur: '9.2s', delay: '-4.2s', opacity: 0.5, drift: '16px', desktopOnly: true },
  { left: '44%', size: 3.5, dur: '7.8s', delay: '-2.4s', opacity: 0.48, drift: '-12px', desktopOnly: false },
  { left: '62%', size: 4.5, dur: '8.9s', delay: '-5.1s', opacity: 0.52, drift: '14px', desktopOnly: false },
  { left: '79%', size: 3.5, dur: '8.1s', delay: '-3.0s', opacity: 0.46, drift: '-16px', desktopOnly: true },
  { left: '90%', size: 4, dur: '9.4s', delay: '-1.1s', opacity: 0.5, drift: '12px', desktopOnly: false },
];

export const FreshWeatherEffect: React.FC<FreshWeatherEffectProps> = ({
  variant = 'ambient',
  reducedMotion = false,
}) => {
  if (reducedMotion) return null;

  const opacityBoost = variant === 'banner' ? 1.25 : variant === 'hero' ? 1.15 : 0.9;

  return (
    <div className="rns-weather-layer" aria-hidden="true">
      <div className="rns-weather-sheen" />
      {DROPLETS.map((d, idx) => (
        <span
          key={`drop-${idx}`}
          className={`rns-weather-drop ${d.desktopOnly ? 'rns-weather-drop--desktop-only' : ''}`}
          style={
            {
              left: d.left,
              width: d.width,
              height: d.height,
              '--drop-dur': d.dur,
              '--drop-delay': d.delay,
              '--drop-opacity': Math.min(0.65, d.opacity * opacityBoost),
              '--drop-drift': d.drift,
            } as React.CSSProperties
          }
        />
      ))}
      {FROST_SPECKS.map((f, idx) => (
        <span
          key={`frost-${idx}`}
          className={`rns-weather-frost ${f.desktopOnly ? 'rns-weather-frost--desktop-only' : ''}`}
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              '--frost-dur': f.dur,
              '--frost-delay': f.delay,
              '--frost-opacity': Math.min(0.75, f.opacity * opacityBoost),
              '--frost-drift': f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
