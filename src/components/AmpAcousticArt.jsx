// Parametric 3D wireframe acoustic wave mesh & concentric sonic ripples (Light & Dark aware)

const HERO_MESH_LINES = Array.from({ length: 24 }, (_, i) => {
  const t = i / 23;
  const yStart = 210 + t * 235;
  const c1x = 240 + t * 140;
  const c1y = -40 + t * 340;
  const c2x = 640 + t * 260;
  const c2y = 560 - t * 220;
  const xEnd = 1480;
  const yEnd = 70 + t * 360;
  return {
    id: i,
    d: `M -80 ${yStart.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${xEnd} ${yEnd.toFixed(1)}`,
    opacity: (0.1 + Math.sin(t * Math.PI) * 0.24).toFixed(3)
  };
});

export function HeroWireframeArt() {
  return (
    <div className="amp-hero-art" aria-hidden="true">
      <div className="amp-nebula amp-nebula-rose" />
      <div className="amp-nebula amp-nebula-cobalt" />
      <div className="amp-nebula amp-nebula-deep" />

      <svg
        className="amp-wireframe-svg"
        viewBox="0 0 1440 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="ampMeshGrad" x1="0%" y1="0%" x2="100%" y2="55%">
            <stop offset="0%" stopColor="#D66BA0" stopOpacity="0.82" />
            <stop offset="38%" stopColor="#5B5CE6" stopOpacity="0.72" />
            <stop offset="72%" stopColor="#14286C" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#0E1ADF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="amp-wireframe-group">
          {HERO_MESH_LINES.map((line) => (
            <path
              key={line.id}
              d={line.d}
              stroke="url(#ampMeshGrad)"
              strokeWidth="1.15"
              strokeOpacity={line.opacity}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

export function SonicRippleBandArt() {
  return (
    <div className="amp-ripple-art" aria-hidden="true">
      <div className="amp-ripple-glow-cobalt" />
      <div className="amp-ripple-glow-rose" />
      <svg
        className="amp-ripple-svg"
        viewBox="0 0 1440 620"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="ampRippleStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D66BA0" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#4F63E8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#14286C" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        {[140, 220, 300, 380, 460, 540, 620].map((r, idx) => (
          <circle
            key={r}
            cx="1140"
            cy="310"
            r={r}
            stroke="url(#ampRippleStroke)"
            strokeWidth="1.25"
            strokeOpacity={(0.5 - idx * 0.055).toFixed(2)}
          />
        ))}
      </svg>
    </div>
  );
}
