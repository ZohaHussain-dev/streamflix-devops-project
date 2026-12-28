import { memo, useId } from 'react';

// Original poster art, drawn by code: each genre has its own scene and each movie its own colours.
const PALETTES = [
  { sky: '#2b1a4f', glow: '#ff8a5c', light: '#ffe2b8', mid: '#7a3b78', dark: '#1a0f33' },
  { sky: '#0f3d3e', glow: '#d7f25a', light: '#f1fbd0', mid: '#1f6f68', dark: '#07211f' },
  { sky: '#1d2b64', glow: '#8fd3ff', light: '#e8f6ff', mid: '#3f55a8', dark: '#0d1533' },
  { sky: '#5a1f3d', glow: '#ffc3d8', light: '#fff0f5', mid: '#a13d68', dark: '#2a0c1c' },
  { sky: '#3a2a12', glow: '#ffc145', light: '#fff1cc', mid: '#8a5a1e', dark: '#1e1407' },
  { sky: '#173b2a', glow: '#7ee0a1', light: '#e3ffe9', mid: '#2f7a52', dark: '#0a2015' },
  { sky: '#3b2470', glow: '#b9a7ff', light: '#f0ebff', mid: '#6a4cc0', dark: '#190e38' },
];

// The same movie id always gives the same picture
function sequence(seed) {
  let n = seed * 7919 + 17;
  return (min, max) => {
    n = (n * 16807) % 2147483647;
    return min + (n / 2147483647) * (max - min);
  };
}

const range = (count) => Array.from({ length: count }, (_, n) => n);

function hills(next, base, height) {
  const points = range(5).map((n) => `${n * 75 + 37},${base - next(0, height)} ${n * 75 + 75},${base - next(0, height / 2)}`);
  return `M0,${base} Q${points.join(' Q')} L375,440 L0,440 Z`;
}

function ridge(next, base, height) {
  const points = range(9).map((n) => `${n * 40},${base - (n % 2 ? next(height * 0.5, height) : next(0, height * 0.35))}`);
  return `M0,440 L${points.join(' L')} L320,440 Z`;
}

function Action({ seed, c }) {
  const next = sequence(seed);
  return (
    <>
      <circle cx={next(90, 210)} cy="190" r={next(62, 92)} fill={c.glow} />
      {range(5).map((n) => (
        <rect key={n} x="0" y={176 + n * 17} width="300" height={2 + n * 1.6} fill={c.sky} />
      ))}
      <path d={ridge(next, 330, 120)} fill={c.mid} />
      <path d={ridge(next, 390, 110)} fill={c.dark} />
    </>
  );
}

function SciFi({ seed, c }) {
  const next = sequence(seed);
  const x = next(110, 200);
  const y = next(150, 200);
  const r = next(52, 78);
  return (
    <>
      {range(34).map((n) => (
        <circle key={n} cx={next(0, 300)} cy={next(0, 330)} r={next(0.6, 2)} fill={c.light} />
      ))}
      <circle cx={x} cy={y} r={r} fill={c.glow} />
      <circle cx={x + r * 0.3} cy={y + r * 0.2} r={r * 0.92} fill={c.mid} opacity="0.55" />
      <ellipse cx={x} cy={y} rx={r * 1.75} ry={r * 0.36} fill="none" stroke={c.light} strokeWidth="5" transform={`rotate(${next(-28, 28)} ${x} ${y})`} />
      <path d={hills(next, 370, 50)} fill={c.dark} />
    </>
  );
}

function Drama({ seed, c }) {
  const next = sequence(seed);
  return (
    <>
      <circle cx={next(70, 230)} cy={next(90, 140)} r="36" fill={c.light} />
      <path d={hills(next, 240, 60)} fill={c.mid} opacity="0.55" />
      <path d={hills(next, 290, 60)} fill={c.mid} />
      <path d={hills(next, 340, 60)} fill={c.glow} opacity="0.75" />
      <path d={hills(next, 390, 50)} fill={c.dark} />
    </>
  );
}

function Comedy({ seed, c }) {
  const next = sequence(seed);
  const colours = [c.glow, c.light, c.mid];
  return range(12).map((n) => {
    const x = (n % 3) * 100;
    const y = Math.floor(n / 3) * 100;
    const turn = Math.floor(next(0, 4)) * 90;
    return (
      <g key={n} transform={`rotate(${turn} ${x + 50} ${y + 50})`}>
        <path d={`M${x},${y} h100 a100,100 0 0 1 -100,100 Z`} fill={colours[Math.floor(next(0, 3))]} />
        <circle cx={x + 34} cy={y + 34} r="13" fill={c.dark} />
      </g>
    );
  });
}

function Thriller({ seed, c }) {
  const next = sequence(seed);
  const lit = Math.floor(next(8, 22));
  return (
    <>
      <circle cx="238" cy="70" r="30" fill={c.light} opacity="0.85" />
      <rect x="48" y="110" width="204" height="330" fill={c.dark} />
      {range(24).map((n) => (
        <rect key={n} x={68 + (n % 4) * 44} y={132 + Math.floor(n / 4) * 46} width="28" height="30" fill={n === lit ? c.glow : c.sky} />
      ))}
    </>
  );
}

function Animation({ seed, c }) {
  const next = sequence(seed);
  return (
    <>
      <circle cx={next(60, 240)} cy="100" r="42" fill={c.glow} />
      {range(3).map((n) => (
        <g key={n} fill={c.light} opacity="0.9" transform={`translate(${next(0, 210)} ${60 + n * 55})`}>
          <circle cx="22" cy="20" r="14" />
          <circle cx="44" cy="14" r="19" />
          <circle cx="66" cy="21" r="13" />
          <rect x="20" y="18" width="48" height="16" rx="8" />
        </g>
      ))}
      <ellipse cx="70" cy="420" rx="190" ry="130" fill={c.mid} />
      <ellipse cx="260" cy="440" rx="180" ry="120" fill={c.dark} />
      <circle cx={next(60, 130)} cy="302" r="13" fill={c.light} />
    </>
  );
}

const SCENES = { Action, 'Sci-Fi': SciFi, Drama, Comedy, Thriller, Animation };

function Poster({ movie }) {
  const gradient = `sky${useId().replaceAll(':', '')}`;
  const c = PALETTES[movie.id % PALETTES.length];
  const Scene = SCENES[movie.genre] || Drama;
  return (
    <svg className="poster" viewBox="0 0 300 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky} />
          <stop offset="1" stopColor={c.mid} />
        </linearGradient>
      </defs>
      <rect width="300" height="440" fill={`url(#${gradient})`} />
      <Scene seed={movie.id} c={c} />
    </svg>
  );
}

export default memo(Poster);
