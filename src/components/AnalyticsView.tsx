import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import {
  BarChart3,
  Camera,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';
import { WasteCategoryIcon } from './WasteCategoryIcon';
import { CATEGORY_LIST, WASTE_CATEGORIES } from '../constants/wasteCategories';
import { computeLocalStats } from '../utils/storage';
import type { AppView, ScanRecord } from '../types/waste';

interface AnalyticsViewProps {
  records: ScanRecord[];
  onNavigate: (view: AppView) => void;
}

export function AnalyticsView({ records, onNavigate }: AnalyticsViewProps) {
  const stats = computeLocalStats(records);

  const chartData = CATEGORY_LIST.map((category) => {
    const count = stats.categoryCounts[category];
    const percentage =
      stats.totalScans > 0 ? Math.round((count / stats.totalScans) * 100) : 0;
    return {
      category,
      shortName:
        category === 'Organic Waste'
          ? 'Organic'
          : category === 'General Waste'
            ? 'General'
            : category,
      count,
      percentage,
      color: WASTE_CATEGORIES[category].chartColor,
    };
  });

  const nonZeroDonutData = chartData.filter((d) => d.count > 0);
  const ratedCount = stats.feedbackCorrect + stats.feedbackIncorrect;
  const feedbackAccuracyPct =
    ratedCount > 0 ? Math.round((stats.feedbackCorrect / ratedCount) * 100) : null;

  const recentScans = records.slice(0, 5);

  return (
    <div className="space-y-8 pb-20">
      {/* Header + CTA */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-forest-950">
            Eco Impact Dashboard
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Total scans, waste category distribution, daily scanning activity, and user prediction
            feedback calculated strictly from your saved scans.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 text-white text-sm font-semibold shadow-sm transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Camera className="w-4 h-4" />
          <span>Start AI Waste Scan</span>
        </button>
      </div>

      {/* Transparent Local Prototype Data Disclaimer */}
      <div className="rounded-2xl border border-emerald-950/15 bg-mint-50/85 backdrop-blur-sm px-4 py-3.5 flex items-start gap-3">
        <Info className="w-4 h-4 text-forest-800 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-forest-950 leading-relaxed">
          <span className="font-semibold">Local Saved Data Only:</span> All figures and charts
          below are derived directly from scans stored in this browser&apos;s local storage. They
          do not represent campus-wide waste measurements or extrapolated environmental savings.
        </p>
      </div>

      {records.length === 0 ? (
        /* Attractive Empty State */
        <div className="rounded-3xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-10 sm:p-16 text-center space-y-5 shadow-sm">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-mint-100 to-emerald-50 border border-emerald-950/10 flex items-center justify-center text-forest-800 shadow-sm">
            <BarChart3 className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display text-2xl font-bold text-forest-950">
              No saved scans recorded yet
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Run a live AI scan in the scanner to populate your category breakdown, daily
              scanning activity, and user feedback metrics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Scan First Item</span>
          </button>
        </div>
      ) : (
        <>
          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-5 space-y-1.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700/25">
              <p className="text-xs font-medium text-slate-500">Total Scans</p>
              <p className="font-mono text-3xl font-bold text-forest-950 tabular-nums">
                {stats.totalScans}
              </p>
              <p className="text-xs text-slate-500">Saved locally in browser</p>
            </div>

            <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-5 space-y-1.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700/25">
              <p className="text-xs font-medium text-slate-500">Most Frequent Category</p>
              <div className="flex items-center gap-2">
                {stats.mostFrequentCategory && (
                  <WasteCategoryIcon
                    category={stats.mostFrequentCategory}
                    size="sm"
                    className={WASTE_CATEGORIES[stats.mostFrequentCategory].textColor}
                  />
                )}
                <p className="font-display text-2xl font-bold text-forest-950 truncate">
                  {stats.mostFrequentCategory ?? '—'}
                </p>
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                {stats.mostFrequentCategory
                  ? `${stats.categoryCounts[stats.mostFrequentCategory]} items identified`
                  : 'No scans recorded'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-5 space-y-1.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700/25">
              <p className="text-xs font-medium text-slate-500">User-Verified Accuracy</p>
              <p className="font-mono text-3xl font-bold text-forest-950 tabular-nums">
                {feedbackAccuracyPct !== null ? `${feedbackAccuracyPct}%` : '—'}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {ratedCount > 0
                  ? `${stats.feedbackCorrect} correct · ${stats.feedbackIncorrect} incorrect`
                  : 'Rate predictions in AI Scanner or History'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-5 space-y-1.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700/25">
              <p className="text-xs font-medium text-slate-500">Avg. AI Confidence Estimate</p>
              <p className="font-mono text-3xl font-bold text-forest-950 tabular-nums">
                {stats.averageConfidence}%
              </p>
              <p className="text-xs text-slate-500">Unverified model visual estimate</p>
            </div>
          </div>

          {/* Charts Row 1: Category Counts (Bar) & Category Distribution (Donut) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Bar Chart */}
            <div className="lg:col-span-7 rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-4 shadow-sm">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-950">
                  Category-Wise Classification Counts
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Color-coded counts across Paper, Plastic, Metal, Organic, and General Waste
                </p>
              </div>

              <div className="h-76 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 12, right: 12, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2eae4" vertical={false} />
                    <XAxis
                      dataKey="shortName"
                      tick={{ fill: '#475569', fontSize: 12 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#475569', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#f3fbf6' }}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.96)',
                        backdropFilter: 'blur(8px)',
                        borderRadius: '12px',
                        border: '1px solid rgba(10, 41, 24, 0.12)',
                        boxShadow: '0 10px 25px -10px rgba(10, 41, 24, 0.15)',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [`${value} scans`, 'Count']}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={54}>
                      {chartData.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Donut Chart */}
            <div className="lg:col-span-5 rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-4 shadow-sm">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-950">
                  Waste Category Distribution
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Share of each waste category across saved scans
                </p>
              </div>

              <div className="relative h-56 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={nonZeroDonutData}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {nonZeroDonutData.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.96)',
                        backdropFilter: 'blur(8px)',
                        borderRadius: '12px',
                        border: '1px solid rgba(10, 41, 24, 0.12)',
                        boxShadow: '0 10px 25px -10px rgba(10, 41, 24, 0.15)',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [`${value} scans`, String(name)]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Donut Center Readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-2xl font-bold text-forest-950 tabular-nums">
                    {stats.totalScans}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Total Scans
                  </span>
                </div>
              </div>

              {/* Clean Tabular Breakdown with Inline Bar */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                {chartData.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-slate-700 font-medium">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span>{item.category}</span>
                      </div>
                      <div className="font-mono text-slate-600 tabular-nums">
                        {item.count} ({item.percentage}%)
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Daily Scanning Activity Chart */}
          <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="w-5 h-5 text-forest-800 shrink-0" />
                <div>
                  <h2 className="font-display text-lg font-bold text-forest-950">
                    Daily Scanning Activity
                  </h2>
                  <p className="text-xs text-slate-500">
                    Scans recorded per active calendar day in this browser
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {stats.dailyActivity.length} active {stats.dailyActivity.length === 1 ? 'day' : 'days'}
              </span>
            </div>

            <div className="h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart
                  data={stats.dailyActivity}
                  margin={{ top: 10, right: 16, left: -16, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="dailyScanGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#168d4e" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#168d4e" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2eae4" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.96)',
                      backdropFilter: 'blur(8px)',
                      borderRadius: '12px',
                      border: '1px solid rgba(10, 41, 24, 0.12)',
                      boxShadow: '0 10px 25px -10px rgba(10, 41, 24, 0.15)',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`${value} scans`, 'Saved Scans']}
                  />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    stroke="#157342"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#dailyScanGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feedback Summary + Recent Scan Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* User Feedback Summary */}
            <div className="lg:col-span-5 rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-5 shadow-sm">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-950">
                  User Prediction Feedback
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manual verification recorded from Correct / Incorrect prediction buttons
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                  <div className="flex items-center gap-2.5 text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span className="text-sm font-medium">Correct Predictions</span>
                  </div>
                  <span className="font-mono text-base font-bold text-emerald-950 tabular-nums">
                    {stats.feedbackCorrect}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3">
                  <div className="flex items-center gap-2.5 text-rose-900">
                    <XCircle className="w-4 h-4 text-rose-700" />
                    <span className="text-sm font-medium">Incorrect Predictions</span>
                  </div>
                  <span className="font-mono text-base font-bold text-rose-950 tabular-nums">
                    {stats.feedbackIncorrect}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-medium">Not Yet Rated</span>
                  </div>
                  <span className="font-mono text-base font-bold text-slate-800 tabular-nums">
                    {stats.feedbackUnrated}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Scan Activity */}
            <div className="lg:col-span-7 rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-forest-950">
                    Recent Scan Activity
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Latest classified items saved in this session
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-forest-950 cursor-pointer whitespace-nowrap"
                >
                  <span>Full History</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {recentScans.map((scan) => {
                  const meta =
                    WASTE_CATEGORIES[scan.wasteCategory] ??
                    WASTE_CATEGORIES['General Waste'];
                  return (
                    <div
                      key={scan.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={scan.thumbnailDataUrl}
                          alt={scan.identifiedObject}
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-forest-950 truncate">
                            {scan.identifiedObject}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span className={`inline-flex items-center gap-1 font-medium ${meta.textColor}`}>
                              <WasteCategoryIcon category={scan.wasteCategory} size="sm" />
                              {scan.wasteCategory}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {scan.confidenceEstimate}% est.
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(scan.timestamp).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-xs font-medium shrink-0">
                        {scan.feedback === 'correct' ? (
                          <span className="text-emerald-700">Verified</span>
                        ) : scan.feedback === 'incorrect' ? (
                          <span className="text-rose-700">Flagged</span>
                        ) : (
                          <span className="text-slate-400">Unrated</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
