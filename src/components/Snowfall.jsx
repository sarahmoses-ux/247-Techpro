import { useState } from 'react';
import { Snowflake, Pause, Play } from 'lucide-react';
import './Snowfall.css';

// Fixed decorative particles keep the animation lightweight across route changes.
const flakes = Array.from({ length: 32 }, (_, i) => ({
  left: `${(i * 37 + 3) % 100}%`,
  size: `${9 + (i * 7) % 12}px`,
  duration: `${12 + (i * 11) % 14}s`,
  delay: `${-((i * 13) % 26)}s`,
  drift: `${((i * 17) % 100) - 50}px`,
  opacity: 0.35 + ((i * 3) % 5) / 10,
}));

export default function Snowfall() {
  const [paused, setPaused] = useState(false);
  return <>
    <div className={`snowfall${paused ? ' snowfall-paused' : ''}`} aria-hidden="true">
      {flakes.map((flake, i) => <span className="snowfall-flake" key={i} style={{ left: flake.left, fontSize: flake.size, animationDuration: flake.duration, animationDelay: flake.delay, '--snow-drift': flake.drift, '--snow-opacity': flake.opacity }}>{'\u2744'}</span>)}
    </div>
    <button className="snow-toggle" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Resume snowfall' : 'Pause snowfall'}>
      <Snowflake size={16} aria-hidden="true"/><span>{paused ? 'Resume snow' : 'Pause snow'}</span>{paused ? <Play size={12} aria-hidden="true"/> : <Pause size={12} aria-hidden="true"/>}
    </button>
  </>;
}
