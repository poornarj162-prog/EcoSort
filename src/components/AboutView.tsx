import {
  Camera,
  Play,
  Cpu,
  ShieldCheck,
  Database,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import type { AppView } from '../types/waste';

interface AboutViewProps {
  onNavigate: (view: AppView) => void;
  onOpenDemoScanner: () => void;
}

export function AboutView({ onNavigate, onOpenDemoScanner }: AboutViewProps) {
  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <section className="rounded-3xl border border-emerald-950/15 bg-gradient-to-br from-[#072315] via-[#0d3b23] to-[#145333] text-white p-8 sm:p-12 space-y-6 shadow-sm">
        <p className="text-xs font-semibold text-mint-300">
          About Project · College Campus Sustainability Prototype
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl [text-wrap:balance]">
          Solving classroom waste contamination with practical AI vision.
        </h1>
        <p className="text-sm sm:text-base text-mint-100/90 leading-relaxed max-w-3xl">
          Across college campuses, single-stream recycling bins frequently fail because food
          scraps, leftover liquids, and multi-layer snack wrappers end up mixed with clean paper
          and bottles. EcoSort AI gives students instant point-of-disposal guidance using standard
          smartphone or laptop cameras—no specialized bin hardware required.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-mint-300 hover:bg-mint-200 text-forest-950 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Camera className="w-4 h-4" />
            <span>Start AI Waste Scan</span>
          </button>
          <button
            type="button"
            onClick={onOpenDemoScanner}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 text-mint-300" />
            <span>Open Demo Mode</span>
          </button>
        </div>
      </section>

      {/* Architecture Cards */}
      <section className="space-y-5">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest-950">
            System Architecture
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Built with a responsive React client, an authenticated Express API proxy, and structured
            Gemini Vision reasoning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-mint-50 border border-emerald-950/10 flex items-center justify-center text-forest-800">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-forest-950">
              Server-Side Gemini Vision Pipeline
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Images are sent to <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">POST /api/analyze-waste</code> on the
              Express server, which calls the <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">@google/genai</code> SDK
              with a strict JSON schema. API keys stay strictly on the server and are never exposed
              to the browser.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-mint-50 border border-emerald-950/10 flex items-center justify-center text-forest-800">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-forest-950">
              Multi-Object &amp; Clarity Safeguards
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              The classifier separates multiple visible items in one frame into individual bin
              assignments, rejects unrelated scenes (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">not_waste</code>),
              and refuses to invent guesses on blurry or low-certainty images (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">unclear</code>).
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-mint-50 border border-emerald-950/10 flex items-center justify-center text-forest-800">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-forest-950">
              Local Prototype Persistence
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Classified scans, compressed thumbnails, and user feedback flags are stored locally in
              browser <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>. All
              charts in the Eco Dashboard reflect real saved browser entries without simulated
              numbers.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-mint-50 border border-emerald-950/10 flex items-center justify-center text-forest-800">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-forest-950">
              Confidence Estimates vs. Verified Accuracy
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              AI confidence percentages are explicitly labeled as visual estimates rather than
              calibrated probabilities. True accuracy is tracked separately via manual{' '}
              <strong>Correct / Incorrect Prediction</strong> user verification.
            </p>
          </div>
        </div>
      </section>

      {/* Honest Limitations */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-2.5 text-amber-950">
          <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0" />
          <h2 className="font-display text-lg font-bold">
            Prototype Scope &amp; Limitations
          </h2>
        </div>
        <ul className="space-y-2 text-xs sm:text-sm text-amber-950/90 leading-relaxed list-disc pl-5">
          <li>
            Dashboard statistics represent local browser prototype scans only—they are not verified
            campus-wide facility waste audits.
          </li>
          <li>
            Bin color conventions vary across campuses and municipalities; always verify against
            physical labels on your local classroom bins.
          </li>
          <li>
            Demo Mode displays predefined sample classifications for fast walkthroughs and is kept
            strictly separate from live Gemini AI predictions.
          </li>
        </ul>
      </section>
    </div>
  );
}
