import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Sprout,
  Recycle,
  Sparkles,
  Play,
} from 'lucide-react';
import { AnimatedRecyclingIllustration } from './AnimatedRecyclingIllustration';
import { WasteCategoryBadgeBox } from './WasteCategoryIcon';
import { CATEGORY_LIST, WASTE_CATEGORIES, getDailyEcoTip } from '../constants/wasteCategories';
import type { AppView, WasteCategory } from '../types/waste';

interface HomeViewProps {
  totalLocalScans: number;
  onNavigate: (view: AppView) => void;
  onOpenDemoScanner: () => void;
}

export function HomeView({
  totalLocalScans,
  onNavigate,
  onOpenDemoScanner,
}: HomeViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [samplesImgFailed, setSamplesImgFailed] = useState(false);
  const [activeCategory, setActiveCategory] = useState<WasteCategory>('Paper');
  const dailyTip = getDailyEcoTip();
  const selectedMeta = WASTE_CATEGORIES[activeCategory];

  return (
    <div className="space-y-20 pb-20">
      {/* Interactive Futuristic Eco Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-950/15 bg-gradient-to-br from-[#072315] via-[#0c3520] to-[#114b2d] text-white px-6 py-12 sm:px-10 lg:px-14 lg:py-16 shadow-[0_28px_70px_-30px_rgba(7,35,21,0.55)]">
        {/* Ambient Mint & Emerald Radiance */}
        <div
          className="pointer-events-none absolute -top-28 -right-20 w-[28rem] h-[28rem] rounded-full bg-emerald-400/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 w-96 h-96 rounded-full bg-mint-300/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            {/* Animated Hero Badge */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-mint-300/30 text-xs font-semibold text-mint-200 shadow-[0_0_20px_rgba(52,211,153,0.18)]"
            >
              <Sparkles className="w-3.5 h-3.5 text-mint-300" />
              <span>AI-Powered Waste Intelligence</span>
            </motion.div>

            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.05] text-white [text-wrap:balance]">
                EcoSort AI
              </h1>
              <p className="font-display text-xl sm:text-2xl font-semibold text-mint-200 tracking-tight [text-wrap:balance]">
                See Waste Differently. Build a Greener Tomorrow.
              </p>
            </div>

            <p className="text-sm sm:text-base text-mint-100/85 leading-relaxed max-w-2xl">
              Smart classroom waste segregation powered by vision intelligence. Snap or upload an
              item to identify its material stream, get safe bin recommendations, and explore
              interactive sorting analytics.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-mint-300 hover:bg-mint-200 hover:-translate-y-0.5 text-forest-950 font-bold text-sm shadow-[0_12px_30px_-8px_rgba(153,219,181,0.6)] hover:shadow-[0_16px_36px_-6px_rgba(153,219,181,0.75)] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-200"
              >
                <Camera className="w-4 h-4" />
                <span>Start AI Waste Scan</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenDemoScanner}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 hover:-translate-y-0.5 text-white border border-white/20 font-semibold text-sm backdrop-blur-sm transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 text-mint-300" />
                <span>Try Demo Mode</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-mint-200 hover:text-white hover:bg-white/10 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Eco Dashboard ({totalLocalScans})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-mint-200/80">
              <span>5 campus waste categories</span>
              <span aria-hidden="true">·</span>
              <span>Multi-object detection</span>
              <span aria-hidden="true">·</span>
              <span>Live camera &amp; demo mode</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <AnimatedRecyclingIllustration />
          </div>
        </div>
      </section>

      {/* Interactive Waste Classification Visualization */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-forest-950">
              Interactive Waste Classification Guide
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Select any campus waste stream below to inspect its disposal method and recycling tip.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tips')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>Full contamination rules</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CATEGORY_LIST.map((categoryName) => {
            const meta = WASTE_CATEGORIES[categoryName];
            const isSelected = activeCategory === categoryName;
            return (
              <button
                key={categoryName}
                type="button"
                onClick={() => setActiveCategory(categoryName)}
                aria-pressed={isSelected}
                className={`text-left flex flex-col justify-between rounded-2xl border p-5 space-y-4 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                  isSelected
                    ? `bg-white shadow-[0_16px_38px_-18px_rgba(10,41,24,0.22)] ring-2 ring-offset-1 ring-forest-700/40 ${meta.borderColor}`
                    : 'border-emerald-950/10 bg-white/90 hover:border-forest-700/25 hover:shadow-md'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <WasteCategoryBadgeBox category={categoryName} size="md" />
                    <span className={`text-xs font-semibold ${meta.textColor}`}>
                      {meta.colorLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-forest-950">
                    {meta.category}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {meta.shortDesc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5 w-full">
                  <p className="text-[11px] font-semibold text-forest-900">
                    Disposal: <span className="font-normal text-slate-600">{meta.disposalMethod}</span>
                  </p>
                  <p className="text-[11px] font-semibold text-forest-900">
                    Tip: <span className="font-normal text-slate-600">{meta.recyclingTip}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Category Glass Spotlight Bar */}
        <div className="rounded-2xl border border-emerald-950/10 bg-white/85 backdrop-blur-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start gap-4">
            <WasteCategoryBadgeBox category={selectedMeta.category} size="lg" />
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${selectedMeta.textColor}`}>
                {selectedMeta.category} · {selectedMeta.binName}
              </p>
              <p className="text-sm font-semibold text-forest-950">
                {selectedMeta.disposalMethod}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Recycling tip: {selectedMeta.recyclingTip}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Scan {selectedMeta.category} Item</span>
          </button>
        </div>
      </section>

      {/* Campus Context Split Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-sm">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_campus_recycling_1796571016996.jpg"
              alt="Sunlit university atrium equipped with color-coded classroom waste segregation bins"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-72 sm:h-96 lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-72 sm:h-96 lg:h-full bg-gradient-to-br from-mint-100 to-emerald-50 flex flex-col items-center justify-center p-8 text-center">
              <Sprout className="w-10 h-10 text-forest-800 mb-3" />
              <p className="font-display font-semibold text-forest-950">
                Campus Recycling Station Visual
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-7 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-forest-950 [text-wrap:balance]">
              Why classroom waste sorting matters
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Between back-to-back lectures, students frequently discard half-empty bottles,
              coffee cups, foil wrappers, and clean handouts into the nearest bin. One greasy
              wrapper or liquid spill can send an entire bag of recyclable classroom paper to
              landfill.
            </p>
          </div>

          <div className="space-y-4 pt-2 border-t border-emerald-950/10">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-forest-950">
                  01. Capture, upload, or test in Demo Mode
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Use your smartphone camera, laptop webcam, drag-and-drop upload, or sample cards.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-forest-950">
                  02. Multi-object &amp; clarity safeguards
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Detects multiple distinct items separately and refuses to guess on unclear photos.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-forest-950">
                  03. Bin recommendation &amp; local dashboard
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Get instant bin guidance and review real charts derived from saved scans.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Examples + Daily Eco-Tip Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-sm">
          {!samplesImgFailed ? (
            <img
              src="/src/assets/images/classroom_waste_examples_1796571015007.jpg"
              alt="Examples of sortable classroom waste: paper notebook, plastic water bottle, aluminum can, and apple core"
              referrerPolicy="no-referrer"
              onError={() => setSamplesImgFailed(true)}
              className="w-full h-64 lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-64 lg:h-full bg-mint-50 flex flex-col items-center justify-center p-6 text-center">
              <Recycle className="w-8 h-8 text-forest-700 mb-2" />
              <p className="text-sm font-medium text-forest-900">
                Paper · Plastic · Metal · Organic
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-emerald-950/10 bg-gradient-to-br from-forest-950 to-forest-900 text-white p-7 sm:p-10 space-y-6 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-mint-200 font-medium">
              <span>Daily Classroom Eco-Tip</span>
              <span aria-hidden="true">·</span>
              <span>{dailyTip.category}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              {dailyTip.title}
            </h2>
            <p className="text-sm sm:text-base text-mint-100/90 leading-relaxed max-w-2xl">
              {dailyTip.summary}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/15">
            <p className="text-xs text-mint-200">
              Impact: {dailyTip.impactNote}
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('tips')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore All Tips
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="px-4 py-2.5 rounded-xl bg-mint-300 hover:bg-mint-200 text-forest-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Start AI Waste Scan
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
