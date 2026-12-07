import { motion, useReducedMotion } from 'motion/react';
import { Recycle } from 'lucide-react';

const FLOATING_PARTICLES = [
  { id: 'p1', top: '14%', left: '18%', size: 6, delay: 0 },
  { id: 'p2', top: '22%', left: '84%', size: 5, delay: 0.8 },
  { id: 'p3', top: '76%', left: '14%', size: 7, delay: 1.4 },
  { id: 'p4', top: '80%', left: '82%', size: 5, delay: 0.4 },
  { id: 'p5', top: '48%', left: '7%', size: 4, delay: 1.9 },
  { id: 'p6', top: '46%', left: '92%', size: 6, delay: 1.1 },
];

export function AnimatedRecyclingIllustration() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative flex items-center justify-center w-full max-w-[440px] aspect-square mx-auto select-none"
      aria-label="Animated 3D-style Earth planet with orbiting green recycling symbols and floating organic particles"
    >
      {/* Ambient emerald atmospheric glow */}
      <div
        className="absolute inset-8 rounded-full bg-gradient-to-br from-emerald-400/25 via-mint-300/25 to-teal-300/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Floating ambient organic particles */}
      {FLOATING_PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          aria-hidden="true"
          style={{
            top: particle.top,
            left: particle.left,
            width: particle.size,
            height: particle.size,
          }}
          className="absolute rounded-full bg-emerald-400/70 shadow-[0_0_12px_rgba(34,181,108,0.8)]"
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, -10, 0],
                  opacity: [0.35, 0.9, 0.35],
                  scale: [0.9, 1.2, 0.9],
                }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  duration: 3.8 + particle.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: particle.delay,
                }
          }
        />
      ))}

      {/* Outer Tilted Orbital Rings */}
      <motion.svg
        viewBox="0 0 380 380"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 48, repeat: Infinity, ease: 'linear' }
        }
      >
        <ellipse
          cx="190"
          cy="190"
          rx="164"
          ry="116"
          transform="rotate(-22 190 190)"
          fill="none"
          stroke="#15803d"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <ellipse
          cx="190"
          cy="190"
          rx="164"
          ry="116"
          transform="rotate(28 190 190)"
          fill="none"
          stroke="#10b981"
          strokeOpacity="0.26"
          strokeWidth="1.5"
        />
      </motion.svg>

      {/* 3D-Style Shaded Earth / Planet Core */}
      <motion.div
        className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-full overflow-hidden shadow-[0_24px_60px_-14px_rgba(10,60,35,0.48),inset_-24px_-24px_48px_rgba(5,25,15,0.62),inset_16px_16px_32px_rgba(167,243,208,0.45)] border border-emerald-300/40"
        style={{
          background:
            'radial-gradient(circle at 32% 28%, #34d399 0%, #059669 32%, #065f46 68%, #042f2e 100%)',
        }}
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* Rotating Stylized Continents & Latitude Grid */}
        <motion.svg
          viewBox="0 0 240 240"
          className="absolute inset-0 w-full h-full opacity-85"
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { x: [-28, 0, -28] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 18, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          {/* Latitude/Longitude wireframe arcs */}
          <ellipse
            cx="120"
            cy="120"
            rx="105"
            ry="38"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <ellipse
            cx="120"
            cy="120"
            rx="105"
            ry="74"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
          <ellipse
            cx="120"
            cy="120"
            rx="54"
            ry="112"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.18"
            strokeWidth="1"
          />

          {/* Organic land mass silhouettes */}
          <path
            d="M42 74 C58 58, 92 52, 108 68 C118 78, 104 98, 118 112 C130 124, 114 148, 92 152 C74 156, 62 136, 46 126 C34 118, 30 88, 42 74 Z"
            fill="#6ee7b7"
            fillOpacity="0.34"
          />
          <path
            d="M144 54 C166 44, 198 58, 206 82 C214 104, 192 118, 178 134 C166 148, 174 176, 152 184 C132 190, 126 164, 134 142 C142 120, 128 64, 144 54 Z"
            fill="#a7f3d0"
            fillOpacity="0.32"
          />
          <path
            d="M78 176 C98 168, 124 174, 132 192 C138 206, 116 218, 94 214 C72 210, 62 184, 78 176 Z"
            fill="#6ee7b7"
            fillOpacity="0.28"
          />
        </motion.svg>

        {/* Specular Atmosphere Highlight */}
        <div
          aria-hidden="true"
          className="absolute -top-6 -left-6 w-36 h-36 rounded-full bg-white/25 blur-xl"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full ring-1 ring-inset ring-mint-200/40"
        />
      </motion.div>

      {/* Orbiting Glowing Green Recycling Symbols */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 24, repeat: Infinity, ease: 'linear' }
        }
      >
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-11 h-11 rounded-2xl bg-white/90 backdrop-blur-md border border-emerald-300/70 shadow-[0_0_24px_rgba(34,181,108,0.4)] flex items-center justify-center text-forest-800">
          <Recycle className="w-5 h-5" />
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-white/90 backdrop-blur-md border border-emerald-300/70 shadow-[0_0_20px_rgba(34,181,108,0.35)] flex items-center justify-center text-emerald-700">
          <Recycle className="w-4 h-4" />
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={prefersReducedMotion ? undefined : { rotate: -360 }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 32, repeat: Infinity, ease: 'linear' }
        }
      >
        <div className="absolute top-1/2 -translate-y-1/2 left-2 w-10 h-10 rounded-2xl bg-forest-950/90 backdrop-blur-md border border-emerald-400/50 shadow-[0_0_22px_rgba(52,211,153,0.45)] flex items-center justify-center text-mint-300">
          <Recycle className="w-4 h-4" />
        </div>

        <div className="absolute top-1/2 -translate-y-1/2 right-2 w-10 h-10 rounded-2xl bg-forest-950/90 backdrop-blur-md border border-emerald-400/50 shadow-[0_0_22px_rgba(52,211,153,0.45)] flex items-center justify-center text-mint-300">
          <Recycle className="w-4 h-4" />
        </div>
      </motion.div>
    </div>
  );
}
