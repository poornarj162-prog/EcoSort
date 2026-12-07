import { useState } from 'react';
import {
  Search,
  Trash2,
  Camera,
  ThumbsUp,
  ThumbsDown,
  History,
  X,
} from 'lucide-react';
import { WasteCategoryIcon } from './WasteCategoryIcon';
import { CATEGORY_LIST, WASTE_CATEGORIES } from '../constants/wasteCategories';
import type { AppView, ScanRecord, WasteCategory } from '../types/waste';

interface HistoryViewProps {
  records: ScanRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onUpdateFeedback: (id: string, feedback: 'correct' | 'incorrect') => void;
  onNavigate: (view: AppView) => void;
}

export function HistoryView({
  records,
  onDeleteRecord,
  onClearAll,
  onUpdateFeedback,
  onNavigate,
}: HistoryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | WasteCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [inspectedRecord, setInspectedRecord] = useState<ScanRecord | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRecords = records.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.wasteCategory === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      item.identifiedObject.toLowerCase().includes(normalizedQuery) ||
      item.wasteCategory.toLowerCase().includes(normalizedQuery) ||
      item.recommendedBin.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-forest-950">
            Scan History
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Saved locally in your browser. Inspect past items, verify predictions, or remove
            records at any time.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClearAll ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearAll(false);
                    setInspectedRecord(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All History</span>
              </button>
            )}
          </div>
        )}
      </div>

      {records.length === 0 ? (
        <div className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm p-10 sm:p-16 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-mint-50 border border-emerald-950/10 flex items-center justify-center text-forest-800">
            <History className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display text-2xl font-bold text-forest-950">
              Your scan history is empty
            </h2>
            <p className="text-sm text-slate-600">
              Every classified classroom waste scan is stored privately in your browser so you can
              review bin recommendations later.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Open AI Scanner</span>
          </button>
        </div>
      ) : (
        <>
          {/* Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-mint-50 border border-emerald-950/10">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'All'
                    ? 'bg-white text-forest-950 shadow-sm'
                    : 'text-slate-600 hover:text-forest-950'
                }`}
              >
                All ({records.length})
              </button>
              {CATEGORY_LIST.map((cat) => {
                const count = records.filter((r) => r.wasteCategory === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-white text-forest-950 shadow-sm'
                        : 'text-slate-600 hover:text-forest-950'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scanned items..."
                aria-label="Search scanned items"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-950/15 bg-white text-sm text-forest-950 placeholder:text-slate-400 focus:outline-none focus:border-forest-700"
              />
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center space-y-2">
              <p className="font-display text-lg font-semibold text-forest-950">
                No matching scans found
              </p>
              <p className="text-sm text-slate-500">
                Try clearing your search filter or selecting All categories.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRecords.map((record) => {
                const meta =
                  WASTE_CATEGORIES[record.wasteCategory] ??
                  WASTE_CATEGORIES['General Waste'];
                return (
                  <article
                    key={record.id}
                    className="rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-sm overflow-hidden flex flex-col justify-between shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-700/25 hover:shadow-md"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setInspectedRecord(record)}
                        className="block w-full text-left cursor-pointer group"
                      >
                        <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                          <img
                            src={record.thumbnailDataUrl}
                            alt={record.identifiedObject}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          />
                        </div>
                      </button>

                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className={`inline-flex items-center gap-1.5 font-semibold ${meta.textColor}`}>
                            <WasteCategoryIcon category={record.wasteCategory} size="sm" />
                            {record.wasteCategory}
                          </span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {record.confidenceEstimate}% est.
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-bold text-forest-950 truncate">
                          {record.identifiedObject}
                        </h3>

                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {record.recommendedBin}
                        </p>

                        <p className="text-xs text-slate-400 tabular-nums">
                          {new Date(record.timestamp).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateFeedback(record.id, 'correct')}
                          aria-label={`Mark ${record.identifiedObject} as correct prediction`}
                          aria-pressed={record.feedback === 'correct'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            record.feedback === 'correct'
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Correct</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateFeedback(record.id, 'incorrect')}
                          aria-label={`Mark ${record.identifiedObject} as incorrect prediction`}
                          aria-pressed={record.feedback === 'incorrect'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            record.feedback === 'incorrect'
                              ? 'bg-rose-700 text-white border-rose-700'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50'
                          }`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                          <span>Incorrect</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onDeleteRecord(record.id);
                          if (inspectedRecord?.id === record.id) {
                            setInspectedRecord(null);
                          }
                        }}
                        aria-label={`Delete scan record for ${record.identifiedObject}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Glass Detail Inspection Modal */}
      {inspectedRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-modal-title"
          className="fixed inset-0 z-50 bg-forest-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectedRecord(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-white/95 backdrop-blur-xl border border-emerald-950/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2
                id="inspect-modal-title"
                className="font-display text-lg font-bold text-forest-950 truncate"
              >
                {inspectedRecord.identifiedObject}
              </h2>
              <button
                type="button"
                onClick={() => setInspectedRecord(null)}
                aria-label="Close detail dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <img
                src={inspectedRecord.thumbnailDataUrl}
                alt={inspectedRecord.identifiedObject}
                className="w-full max-h-64 object-contain rounded-2xl bg-slate-50 border border-slate-200"
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className={`inline-flex items-center gap-1 font-semibold ${(WASTE_CATEGORIES[inspectedRecord.wasteCategory] ?? WASTE_CATEGORIES['General Waste']).textColor}`}>
                  <WasteCategoryIcon category={inspectedRecord.wasteCategory} size="sm" />
                  {inspectedRecord.wasteCategory}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {inspectedRecord.confidenceEstimate}% AI estimate
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {new Date(inspectedRecord.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {inspectedRecord.explanation}
              </p>
              <div className="rounded-2xl bg-mint-50/80 border border-emerald-950/10 p-4 space-y-1">
                <p className="text-xs font-semibold text-forest-950">
                  Recommended Bin: {inspectedRecord.recommendedBin}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {inspectedRecord.disposalTip}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
