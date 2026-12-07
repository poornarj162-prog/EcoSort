import { motion, useReducedMotion } from 'motion/react';
import {
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  AlertTriangle,
  HelpCircle,
  Layers,
  Recycle,
  Lightbulb,
  Info,
  ShieldAlert,
  BookmarkPlus,
  CheckCircle2,
  FlaskConical,
  Camera,
} from 'lucide-react';
import { WasteCategoryBadgeBox } from './WasteCategoryIcon';
import { WASTE_CATEGORIES } from '../constants/wasteCategories';
import type { FeedbackStatus, WasteAnalysisResponse } from '../types/waste';

interface SmartResultCardProps {
  imagePreviewUrl: string;
  result: WasteAnalysisResponse;
  feedback: FeedbackStatus;
  multiSaved: boolean;
  onFeedback: (feedback: 'correct' | 'incorrect') => void;
  onSaveMultipleItems: () => void;
  onSwitchToLive?: () => void;
  onScanAnother: () => void;
}

export function SmartResultCard({
  imagePreviewUrl,
  result,
  feedback,
  multiSaved,
  onFeedback,
  onSaveMultipleItems,
  onSwitchToLive,
  onScanAnother,
}: SmartResultCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const demoBanner = result.isDemo ? (
    <div className="px-6 py-3 bg-amber-50/90 border-b border-amber-200 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs text-amber-950">
        <FlaskConical className="w-4 h-4 text-amber-800 shrink-0" />
        <span>
          <span className="font-semibold">Demonstration Example:</span> Predefined sample result
          for walkthrough only — not a live Gemini AI prediction or counted in analytics.
        </span>
      </div>
      {onSwitchToLive && (
        <button
          type="button"
          onClick={onSwitchToLive}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Switch to Live AI Analysis</span>
        </button>
      )}
    </div>
  ) : null;

  // Multi-item view: identifies each visible waste item separately
  if (result.status === 'multiple_items' && result.detectedItems.length > 0) {
    return (
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-emerald-950/15 bg-white/85 backdrop-blur-xl overflow-hidden shadow-[0_24px_60px_-24px_rgba(10,41,24,0.22)]"
      >
        {demoBanner}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 bg-mint-50/50 border-b lg:border-b-0 lg:border-r border-emerald-950/10 flex flex-col justify-between">
            <img
              src={imagePreviewUrl}
              alt="Scanned multi-item classroom waste preview"
              className="w-full h-64 lg:h-full max-h-[420px] object-cover"
            />
          </div>

          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-gradient-to-br from-white/75 via-white/65 to-mint-50/50">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-forest-800">
                  <Layers className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-semibold">
                    Multiple Waste Items Identified ({result.detectedItems.length})
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {result.isDemo ? 'Predefined sample scores' : 'AI confidence values are visual estimates'}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-forest-950">
                  {result.identifiedObject}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {result.explanation}
                </p>
              </div>

              {/* Per-Item Breakdown */}
              <div className="space-y-3">
                {result.detectedItems.map((item, idx) => {
                  const meta =
                    WASTE_CATEGORIES[item.wasteCategory] ??
                    WASTE_CATEGORIES['General Waste'];
                  return (
                    <div
                      key={`${item.identifiedObject}-${idx}`}
                      className="rounded-2xl border border-emerald-950/10 bg-white/85 backdrop-blur-md p-4 space-y-2.5 transition-all duration-150 hover:border-forest-700/25"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <WasteCategoryBadgeBox category={item.wasteCategory} size="sm" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-forest-950 truncate">
                              {item.identifiedObject}
                            </p>
                            <p className={`text-xs font-semibold ${meta.textColor}`}>
                              {item.wasteCategory} · {item.recommendedBin}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold text-forest-900 tabular-nums shrink-0">
                          {item.confidenceEstimate}% est.
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.explanation}
                      </p>

                      <p className="text-xs text-forest-900/90 bg-mint-50/70 rounded-xl px-3 py-2 border border-emerald-950/10">
                        <span className="font-semibold">Tip:</span> {item.disposalTip}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Practical & Safety Guidance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-emerald-950/10 bg-mint-50/70 backdrop-blur-md p-4 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-forest-800 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-forest-950">
                      Combined Sorting Tip
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {result.disposalTip}
                    </p>
                  </div>
                </div>

                {result.safetyNote && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/75 backdrop-blur-md p-4 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-amber-950">
                        Safe Handling Note
                      </p>
                      <p className="text-xs text-amber-900/90 mt-0.5 leading-relaxed">
                        {result.safetyNote}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <p className="flex items-start gap-1.5 text-xs text-slate-500">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span>
                  {result.confidenceNote ||
                    'Confidence percentages are model visual estimates, not verified accuracy.'}
                </span>
              </p>
            </div>

            <div className="pt-4 border-t border-emerald-950/10 flex flex-wrap items-center justify-between gap-3">
              {result.isDemo ? (
                <p className="text-xs text-slate-500">
                  Demo examples are not saved to your real scan analytics.
                </p>
              ) : multiSaved ? (
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>
                    Saved all {result.detectedItems.length} items to local scan history
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSaveMultipleItems}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-950/15 bg-mint-50 hover:bg-mint-100 text-forest-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BookmarkPlus className="w-4 h-4 text-forest-800" />
                  <span>Save All {result.detectedItems.length} Items to History</span>
                </button>
              )}

              <button
                type="button"
                onClick={onScanAnother}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 text-white text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{result.isDemo ? 'Try Another Demo' : 'Scan Another Item'}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Unrelated or unclear image view: never invents classification
  if (result.status !== 'classified' || result.wasteCategory === 'None') {
    const statusLabel =
      result.status === 'not_waste'
        ? 'No Waste Item Identified'
        : 'Image Too Unclear to Classify';

    const StatusIcon = result.status === 'not_waste' ? AlertTriangle : HelpCircle;

    return (
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-amber-300/80 bg-white/85 backdrop-blur-xl overflow-hidden shadow-[0_20px_50px_-24px_rgba(120,53,15,0.2)]"
      >
        {demoBanner}
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-slate-100/80 relative">
            <img
              src={imagePreviewUrl}
              alt="Scanned item preview"
              className="w-full h-64 md:h-full object-cover"
            />
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-gradient-to-br from-white/75 to-amber-50/40">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-amber-800">
                <StatusIcon className="w-5 h-5 shrink-0" />
                <span className="text-sm font-semibold">{statusLabel}</span>
              </div>

              <h3 className="font-display text-2xl font-bold text-forest-950">
                {result.identifiedObject || 'No disposable waste detected'}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed">
                {result.explanation}
              </p>

              <div className="rounded-2xl bg-mint-50/75 backdrop-blur-md border border-emerald-950/10 p-4 flex items-start gap-3">
                <Lightbulb className="w-4 h-4 text-forest-800 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-forest-950">
                    Next Step
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {result.disposalTip}
                  </p>
                </div>
              </div>

              {result.safetyNote && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/75 backdrop-blur-md p-4 flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-amber-950">
                      Safety Note
                    </p>
                    <p className="text-xs text-amber-900/90 mt-0.5 leading-relaxed">
                      {result.safetyNote}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-emerald-950/10 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Unclassified images are not saved or counted in your analytics.
              </p>
              <button
                type="button"
                onClick={onScanAnother}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 text-white text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Scan Another Item</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Single classified item view
  const categoryMeta =
    WASTE_CATEGORIES[result.wasteCategory as keyof typeof WASTE_CATEGORIES] ??
    WASTE_CATEGORIES['General Waste'];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="relative rounded-3xl border border-emerald-950/15 bg-white/85 backdrop-blur-xl overflow-hidden shadow-[0_24px_60px_-24px_rgba(10,41,24,0.22)]"
    >
      {demoBanner}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Scanned Image Preview */}
        <div className="lg:col-span-5 bg-mint-50/50 relative border-b lg:border-b-0 lg:border-r border-emerald-950/10">
          <img
            src={imagePreviewUrl}
            alt={`Scanned waste item: ${result.identifiedObject}`}
            className="w-full h-64 sm:h-80 lg:h-full object-cover"
          />
        </div>

        {/* Right: Futuristic Frosted Glass Classification Result Details */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-gradient-to-br from-white/75 via-white/65 to-mint-50/50">
          <div className="space-y-5">
            {/* Success Completion Micro-Highlight */}
            {!result.isDemo && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Classification Complete</span>
              </motion.div>
            )}

            {/* Category Header (color-coded icon + explicit text label) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <WasteCategoryBadgeBox category={result.wasteCategory} size="lg" />
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Predicted Waste Category
                  </p>
                  <p className={`text-lg font-bold ${categoryMeta.textColor}`}>
                    {result.wasteCategory}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium text-slate-500">
                  {result.isDemo ? 'Sample Score' : 'AI Confidence Estimate'}
                </p>
                <p className="font-mono text-2xl font-bold text-forest-950 tabular-nums">
                  {result.confidenceEstimate}%
                </p>
              </div>
            </div>

            {/* Detected Item Title & Explanation */}
            <div className="space-y-2">
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-forest-950">
                {result.identifiedObject}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {result.explanation}
              </p>
            </div>

            {/* Confidence Bar + Explicit AI Estimate Disclaimer */}
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-emerald-950/10 overflow-hidden">
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  animate={{ width: `${result.confidenceEstimate}%` }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: categoryMeta.chartColor,
                  }}
                />
              </div>
              <p className="flex items-start gap-1.5 text-xs text-slate-500">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span>
                  {result.confidenceNote ||
                    'Model confidence estimate based on visual appearance — not verified accuracy or a calibrated probability.'}
                </span>
              </p>
            </div>

            {/* Frosted Glass Sub-Panels: Recommended Bin & Eco-Friendly Disposal Tip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="rounded-2xl border border-emerald-950/10 bg-mint-50/65 backdrop-blur-md p-4 space-y-1.5 transition-colors hover:bg-mint-50/90">
                <div className="flex items-center gap-2 text-forest-900">
                  <Recycle className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-semibold">Suggested Disposal Bin</span>
                </div>
                <p className="text-sm font-semibold text-forest-950">
                  {result.recommendedBin}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-950/10 bg-white/75 backdrop-blur-md p-4 space-y-1.5 transition-colors hover:bg-white/95">
                <div className="flex items-center gap-2 text-forest-900">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-semibold">Recycling &amp; Disposal Tip</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {result.disposalTip}
                </p>
              </div>
            </div>

            {result.safetyNote && (
              <div className="rounded-2xl border border-amber-200/90 bg-amber-50/75 backdrop-blur-md p-4 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-amber-950">
                    Safe Handling Guidance
                  </p>
                  <p className="text-xs text-amber-900/90 mt-0.5 leading-relaxed">
                    {result.safetyNote}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* User Feedback + Scan Another Item */}
          <div className="pt-5 border-t border-emerald-950/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {result.isDemo ? (
              <p className="text-xs text-slate-500">
                Demo examples are excluded from verified feedback &amp; dashboard counts.
              </p>
            ) : (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-600">
                  Verify accuracy (user feedback):
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onFeedback('correct')}
                    aria-pressed={feedback === 'correct'}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 cursor-pointer whitespace-nowrap ${
                      feedback === 'correct'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-white/80 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Correct Prediction</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onFeedback('incorrect')}
                    aria-pressed={feedback === 'incorrect'}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 cursor-pointer whitespace-nowrap ${
                      feedback === 'incorrect'
                        ? 'bg-rose-700 text-white border-rose-700 shadow-sm'
                        : 'bg-white/80 text-slate-700 border-slate-200 hover:bg-rose-50 hover:border-rose-300'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>Incorrect Prediction</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onScanAnother}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 text-white text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{result.isDemo ? 'Try Another Demo' : 'Scan Another Item'}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
