import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Camera, Menu, X } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { ScannerView } from './components/ScannerView';
import { AnalyticsView } from './components/AnalyticsView';
import { HistoryView } from './components/HistoryView';
import { EcoTipsView } from './components/EcoTipsView';
import { AboutView } from './components/AboutView';
import {
  addScanRecord,
  clearAllScanHistory,
  deleteScanRecord,
  loadScanHistory,
  updateScanFeedback,
} from './utils/storage';
import type { AppView, ScanRecord } from './types/waste';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'scanner', label: 'AI Scanner' },
  { id: 'analytics', label: 'Eco Dashboard' },
  { id: 'history', label: 'Scan History' },
  { id: 'tips', label: 'Eco Tips' },
  { id: 'about', label: 'About Project' },
];

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [activeView, setActiveView] = useState<AppView>('home');
  const [scannerInitialMode, setScannerInitialMode] = useState<'live' | 'demo'>('live');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scanRecords, setScanRecords] = useState<ScanRecord[]>(() => loadScanHistory());

  const handleNavigate = (view: AppView) => {
    if (view === 'scanner') {
      setScannerInitialMode('live');
    }
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDemoScanner = () => {
    setScannerInitialMode('demo');
    setActiveView('scanner');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanSaved = (record: ScanRecord) => {
    const updated = addScanRecord(record);
    setScanRecords(updated);
  };

  const handleFeedbackUpdated = (
    recordId: string,
    feedback: 'correct' | 'incorrect',
  ) => {
    const updated = updateScanFeedback(recordId, feedback);
    setScanRecords(updated);
  };

  const handleDeleteRecord = (id: string) => {
    const updated = deleteScanRecord(id);
    setScanRecords(updated);
  };

  const handleClearAll = () => {
    const updated = clearAllScanHistory();
    setScanRecords(updated);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f3fbf6] via-[#f9fcf9] to-white text-forest-950">
      {/* Sticky Modern Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-emerald-950/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-lg font-bold tracking-tight text-forest-950 whitespace-nowrap shrink-0 cursor-pointer hover:text-forest-800 transition-colors"
          >
            EcoSort AI
          </button>

          {/* Zone 2: 6 Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-forest-900 border-forest-800 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-forest-950 hover:border-emerald-900/20'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Responsive Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('scanner')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Scan Waste</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 rounded-lg text-forest-950 hover:bg-mint-50 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-emerald-950/10 bg-white/95 backdrop-blur-md px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-mint-50 text-forest-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content Container with Smooth Page Transitions */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === 'home' && (
              <HomeView
                totalLocalScans={scanRecords.length}
                onNavigate={handleNavigate}
                onOpenDemoScanner={handleOpenDemoScanner}
              />
            )}
            {activeView === 'scanner' && (
              <ScannerView
                initialMode={scannerInitialMode}
                onScanSaved={handleScanSaved}
                onFeedbackUpdated={handleFeedbackUpdated}
              />
            )}
            {activeView === 'analytics' && (
              <AnalyticsView records={scanRecords} onNavigate={handleNavigate} />
            )}
            {activeView === 'history' && (
              <HistoryView
                records={scanRecords}
                onDeleteRecord={handleDeleteRecord}
                onClearAll={handleClearAll}
                onUpdateFeedback={handleFeedbackUpdated}
                onNavigate={handleNavigate}
              />
            )}
            {activeView === 'tips' && <EcoTipsView onNavigate={handleNavigate} />}
            {activeView === 'about' && (
              <AboutView
                onNavigate={handleNavigate}
                onOpenDemoScanner={handleOpenDemoScanner}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-emerald-950/10 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-forest-950">
              EcoSort AI
            </p>
            <p className="text-xs text-slate-500">
              Smart classroom waste segregation prototype · Scan history and statistics are stored
              locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className="hover:text-forest-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
