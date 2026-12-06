import { useId } from 'react';

const PARTICLES = [
  { top: '12%', left: '16%', size: 'h-1.5 w-1.5', variant: 'holo-particle-a', delay: '0s', mobile: true },
  { top: '22%', right: '14%', size: 'h-2 w-2', variant: 'holo-particle-b', delay: '0.8s', mobile: true },
  { top: '44%', left: '8%', size: 'h-1.5 w-1.5', variant: 'holo-particle-b', delay: '1.4s', mobile: true },
  { top: '60%', right: '10%', size: 'h-1.5 w-1.5', variant: 'holo-particle-a', delay: '0.4s', mobile: true },
  { bottom: '18%', left: '20%', size: 'h-2 w-2', variant: 'holo-particle-a', delay: '1.9s', mobile: true },
  { bottom: '14%', right: '22%', size: 'h-1.5 w-1.5', variant: 'holo-particle-b', delay: '2.3s', mobile: false },
  { top: '8%', left: '52%', size: 'h-1 w-1', variant: 'holo-particle-a', delay: '1.1s', mobile: false },
  { top: '34%', right: '6%', size: 'h-1 w-1', variant: 'holo-particle-b', delay: '2.7s', mobile: false },
  { top: '74%', left: '12%', size: 'h-1 w-1', variant: 'holo-particle-a', delay: '0.6s', mobile: false },
  { top: '30%', left: '24%', size: 'h-1.5 w-1.5', variant: 'holo-particle-b', delay: '1.7s', mobile: false },
];

const SHIELD_PATH =
  'M160 22 L274 64 C280 66 284 72 284 79 L284 168 C284 242 232 303 160 338 C88 303 36 242 36 168 L36 79 C36 72 40 66 46 64 Z';

const INNER_SHIELD_PATH =
  'M160 40 L260 77 L260 166 C260 229 216 281 160 312 C104 281 60 229 60 166 L60 77 Z';

export default function HoloShield3D({ variant = 'hero' }) {
  const uid = useId().replace(/:/g, '');

  if (variant === 'compact') {
    return (
      <div
        aria-hidden="true"
        className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-electric-500/35 bg-abyss-900/90 shadow-cyber"
      >
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_35%,rgba(59,130,246,0.28),transparent_70%)]" />
        <svg viewBox="0 0 320 360" className="relative h-10 w-10">
          <defs>
            <linearGradient id={`glass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.32)" />
              <stop offset="50%" stopColor="rgba(17, 29, 48, 0.72)" />
              <stop offset="100%" stopColor="rgba(8, 13, 24, 0.9)" />
            </linearGradient>
          </defs>
          <path d={SHIELD_PATH} fill={`url(#glass-${uid})`} stroke="#60A5FA" strokeWidth="8" />
          <path d={INNER_SHIELD_PATH} fill="none" stroke="rgba(59, 130, 246, 0.45)" strokeWidth="3" />
          <path
            d="M160 94 V142 M160 198 V254 M114 148 H140 M180 148 H206"
            stroke="#93C5FD"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="160" cy="170" r="24" fill="rgba(59, 130, 246, 0.2)" stroke="#93C5FD" strokeWidth="5" />
          <circle cx="160" cy="170" r="8" fill="#60A5FA" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="holo-enter relative mx-auto flex w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[430px] items-center justify-center py-4 select-none"
    >
      <div className="holo-glow-pulse pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_46%,rgba(59,130,246,0.28),rgba(6,182,212,0.12)_42%,transparent_72%)] blur-2xl" />

      {PARTICLES.map((particle, idx) => (
        <span
          key={idx}
          style={{
            top: particle.top,
            bottom: particle.bottom,
            left: particle.left,
            right: particle.right,
            animationDelay: particle.delay,
          }}
          className={`${particle.mobile ? 'block' : 'hidden sm:block'} ${particle.size} ${particle.variant} pointer-events-none absolute rounded-full bg-electric-300 shadow-[0_0_10px_rgba(59,130,246,0.95)]`}
        />
      ))}

      <div className="holo-stage relative flex w-full items-center justify-center">
        <div className="holo-glow-pulse pointer-events-none absolute bottom-1 h-7 w-48 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.42),transparent_70%)] blur-md" />

        <div className="holo-float holo-preserve-3d relative flex items-center justify-center">
          <div className="holo-rotate-3d holo-preserve-3d relative h-[320px] w-[285px] sm:h-[370px] sm:w-[330px]">
            <div
              style={{ transform: 'translateZ(-24px) rotateX(72deg)' }}
              className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-electric-400/25 shadow-[0_0_24px_rgba(59,130,246,0.25)] sm:h-72 sm:w-72"
            />

            <svg
              viewBox="0 0 320 360"
              style={{ transform: 'translateZ(-14px)' }}
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            >
              <path
                d={SHIELD_PATH}
                fill="rgba(37, 99, 235, 0.14)"
                stroke="rgba(59, 130, 246, 0.45)"
                strokeWidth="3"
              />
            </svg>

            <svg
              viewBox="0 0 320 360"
              style={{ transform: 'translateZ(0px)' }}
              className="relative h-full w-full drop-shadow-[0_18px_36px_rgba(8,13,24,0.85)]"
            >
              <defs>
                <linearGradient id={`body-${uid}`} x1="15%" y1="5%" x2="88%" y2="95%">
                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0.24)" />
                  <stop offset="35%" stopColor="rgba(17, 29, 48, 0.72)" />
                  <stop offset="75%" stopColor="rgba(13, 21, 37, 0.84)" />
                  <stop offset="100%" stopColor="rgba(59, 130, 246, 0.18)" />
                </linearGradient>
                <linearGradient id={`rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="45%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#60A5FA" />
                </linearGradient>
                <linearGradient id={`sheen-${uid}`} x1="0%" y1="0%" x2="75%" y2="80%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.22)" />
                  <stop offset="40%" stopColor="rgba(147, 197, 253, 0.08)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>
                <clipPath id={`clip-${uid}`}>
                  <path d={INNER_SHIELD_PATH} />
                </clipPath>
                <filter id={`glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path
                d={SHIELD_PATH}
                fill={`url(#body-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="3.2"
                filter={`url(#glow-${uid})`}
              />
              <path d="M160 26 L270 66 L205 225 L48 145 L48 76 Z" fill={`url(#sheen-${uid})`} opacity="0.7" />
              <path d={INNER_SHIELD_PATH} fill="rgba(8, 13, 24, 0.35)" stroke="rgba(96, 165, 250, 0.42)" strokeWidth="1.4" />

              <g clipPath={`url(#clip-${uid})`} opacity="0.88">
                <path d="M60 118 H260 M60 222 H260 M110 58 V300 M210 58 V300" stroke="rgba(59, 130, 246, 0.12)" strokeWidth="1" />
                <path
                  d="M160 54 V120 M160 220 V296 M84 102 H122 L138 122 M236 102 H198 L182 122 M76 170 H116 M204 170 H244 M92 238 H128 L142 214 M228 238 H192 L178 214"
                  fill="none"
                  stroke="rgba(96, 165, 250, 0.55)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M110 82 V102 M210 82 V102 M110 238 V264 M210 238 V264" fill="none" stroke="rgba(147, 197, 253, 0.35)" strokeWidth="1.2" strokeLinecap="round" />
                {[
                  [160, 62],
                  [84, 102],
                  [236, 102],
                  [76, 170],
                  [244, 170],
                  [92, 238],
                  [228, 238],
                  [160, 286],
                ].map(([cx, cy], index) => (
                  <circle key={index} cx={cx} cy={cy} r="3.2" fill="#93C5FD" stroke="#3B82F6" strokeWidth="1.5" />
                ))}
              </g>
            </svg>

            <svg viewBox="0 0 320 360" style={{ transform: 'translateZ(18px)' }} className="pointer-events-none absolute inset-0 h-full w-full">
              <circle cx="160" cy="170" r="46" fill="rgba(13, 21, 37, 0.55)" stroke="rgba(96, 165, 250, 0.65)" strokeWidth="1.8" strokeDasharray="10 6" />
              <circle cx="160" cy="170" r="33" fill="rgba(59, 130, 246, 0.16)" stroke="#93C5FD" strokeWidth="2" />
              <path d="M160 148 L178 156 V171 C178 182 170 190 160 195 C150 190 142 182 142 171 V156 Z" fill="rgba(59, 130, 246, 0.32)" stroke="#BFDBFE" strokeWidth="2" />
              <circle cx="160" cy="171" r="4.5" fill="#FFFFFF" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
