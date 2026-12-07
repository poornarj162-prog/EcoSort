import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Leaf,
  Camera,
} from 'lucide-react';
import { WasteCategoryBadgeBox } from './WasteCategoryIcon';
import {
  CATEGORY_LIST,
  ECO_TIPS,
  WASTE_CATEGORIES,
  getDailyEcoTip,
} from '../constants/wasteCategories';
import type { AppView } from '../types/waste';

interface EcoTipsViewProps {
  onNavigate: (view: AppView) => void;
}

export function EcoTipsView({ onNavigate }: EcoTipsViewProps) {
  const todayTip = getDailyEcoTip();
  const initialIndex = Math.max(
    0,
    ECO_TIPS.findIndex((t) => t.id === todayTip.id),
  );
  const [tipIndex, setTipIndex] = useState(initialIndex);
  const activeTip = ECO_TIPS[tipIndex];
  const isTodaysTip = activeTip.id === todayTip.id;

  const handlePrev = () => {
    setTipIndex((prev) => (prev - 1 + ECO_TIPS.length) % ECO_TIPS.length);
  };

  const handleNext = () => {
    setTipIndex((prev) => (prev + 1) % ECO_TIPS.length);
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-forest-950">
          Eco Tips &amp; Campus Recycling Guide
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Practical rules to stop cross-contamination in college classroom bins and recover more
          paper, plastic, metal, and compostable material.
        </p>
      </div>

      {/* Daily Eco-Tip Card */}
      <section className="rounded-3xl border border-emerald-950/15 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 text-white p-7 sm:p-10 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-mint-200 font-medium">
            <Leaf className="w-4 h-4 text-mint-300" />
            <span>{isTodaysTip ? "Today's Featured Eco-Tip" : 'Campus Eco-Tip'}</span>
            <span aria-hidden="true">·</span>
            <span>{activeTip.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {tipIndex + 1} / {ECO_TIPS.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous eco tip"
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next eco tip"
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3 max-w-3xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
            {activeTip.title}
          </h2>
          <p className="text-sm sm:text-base text-mint-100/90 leading-relaxed">
            {activeTip.summary}
          </p>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-mint-200">
            Why it helps: {activeTip.impactNote}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-mint-300 hover:bg-mint-200 text-forest-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Scan an Item</span>
          </button>
        </div>
      </section>

      {/* 5-Stream Classroom Segregation Reference */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-forest-950">
            Classroom Bin Reference
          </h2>
          <p className="text-sm text-slate-600">
            What belongs in each stream and common contamination traps to avoid.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CATEGORY_LIST.map((catName) => {
            const meta = WASTE_CATEGORIES[catName];
            return (
              <div
                key={catName}
                className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700/25 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <WasteCategoryBadgeBox category={catName} size="md" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-forest-950">
                        {meta.category}
                      </h3>
                      <p className="text-xs text-slate-500">{meta.binName}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-emerald-800">
                      Accepted items
                    </p>
                    <ul className="space-y-1.5">
                      {meta.acceptedExamples.map((example) => (
                        <li
                          key={example}
                          className="flex items-start gap-2 text-xs text-slate-600"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{example}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-rose-800">
                      Keep out
                    </p>
                    <ul className="space-y-1.5">
                      {meta.avoidExamples.map((avoid) => (
                        <li
                          key={avoid}
                          className="flex items-start gap-2 text-xs text-slate-600"
                        >
                          <X className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                          <span>{avoid}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recycling Awareness Section */}
      <section className="rounded-2xl border border-emerald-950/10 bg-mint-50/70 p-7 sm:p-9 space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-bold text-forest-950">
            Three habits that cut campus contamination
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Small actions before tossing an item keep entire classroom recycling bags usable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold text-forest-800">01</p>
            <h3 className="font-display text-lg font-bold text-forest-950">
              Empty liquids first
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Pour leftover water, tea, or soda into a sink or drain before binning bottles and
              cans. Wet paper loses fiber strength and cannot be pulped.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold text-forest-800">02</p>
            <h3 className="font-display text-lg font-bold text-forest-950">
              Watch out for mixed materials
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Foil-lined chip packets, thermal receipts, and plastic-lined paper coffee cups look
              like paper or metal, yet belong in General Waste unless locally specialized.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold text-forest-800">03</p>
            <h3 className="font-display text-lg font-bold text-forest-950">
              When unsure, scan or bin in General
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              &ldquo;Wish-cycling&rdquo; unverified items into recycling bins often causes whole
              loads to be rejected. Run a quick scan first to confirm the right bin.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
