import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Upload,
  Camera,
  RefreshCw,
  Trash2,
  ScanLine,
  AlertCircle,
  CheckCircle2,
  SwitchCamera,
  X,
  ImagePlus,
  FlaskConical,
  Sparkles,
  Play,
} from 'lucide-react';
import { SmartResultCard } from './SmartResultCard';
import { DEMO_SAMPLES, type DemoSample } from '../constants/demoSamples';
import { createCompactThumbnail, prepareImageForAnalysis } from '../utils/storage';
import type { FeedbackStatus, ScanRecord, WasteAnalysisResponse } from '../types/waste';

interface ScannerViewProps {
  initialMode?: 'live' | 'demo';
  onScanSaved: (record: ScanRecord) => void;
  onFeedbackUpdated: (recordId: string, feedback: 'correct' | 'incorrect') => void;
}

const ACCEPTED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/avif',
]);

const ACCEPTED_EXTENSIONS = /\.(jpe?g|jfif|png|webp|gif|bmp|avif)$/i;
const HEIC_PATTERN = /\.(heic|heif)$/i;

const ANALYSIS_STAGES = [
  { label: 'Image Received', pct: 25 },
  { label: 'Analysing Visual Features', pct: 55 },
  { label: 'Identifying Waste Category', pct: 80 },
  { label: 'Generating Disposal Recommendation', pct: 100 },
];

const SCAN_PARTICLES = [
  { id: 'sp1', top: '12%', left: '16%', delay: 0 },
  { id: 'sp2', top: '20%', left: '84%', delay: 0.5 },
  { id: 'sp3', top: '76%', left: '15%', delay: 0.9 },
  { id: 'sp4', top: '82%', left: '82%', delay: 0.3 },
];

export function ScannerView({
  initialMode = 'live',
  onScanSaved,
  onFeedbackUpdated,
}: ScannerViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [scannerMode, setScannerMode] = useState<'live' | 'demo'>(initialMode);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<WasteAnalysisResponse | null>(null);
  const [savedRecordId, setSavedRecordId] = useState<string | null>(null);
  const [multiSaved, setMultiSaved] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackStatus>(null);

  useEffect(() => {
    setScannerMode(initialMode);
  }, [initialMode]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, []);

  const startCamera = async (requestedFacing: 'environment' | 'user' = facingMode) => {
    setErrorMessage(null);
    setStatusMessage(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMessage(
        'Camera access is not supported in this browser or context. Please upload an image file instead.',
      );
      return;
    }

    stopCameraStream();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: requestedFacing },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraOpen(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(
          'Camera permission was denied. Allow camera access in your browser settings or upload an image file.',
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMessage(
          'No camera device was detected on this machine. Please upload a waste photo from your device.',
        );
      } else {
        setErrorMessage(
          'Unable to start the camera preview. You can still upload or drag-and-drop an image file.',
        );
      }
    }
  };

  const handleToggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    void startCamera(nextMode);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setErrorMessage('Camera feed is still initializing. Please wait a moment and try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setErrorMessage('Could not capture frame from camera.');
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCameraStream();
    setPreviewUrl(dataUrl);
    setAnalysisResult(null);
    setSavedRecordId(null);
    setMultiSaved(false);
    setFeedback(null);
    setErrorMessage(null);
    setStatusMessage('Photo captured. Review the preview and click Analyze Waste Item.');
  };

  const loadSelectedFile = (file: File) => {
    setErrorMessage(null);
    setStatusMessage(null);

    const lowerType = file.type.toLowerCase();
    const fileName = file.name || '';

    if (
      lowerType === 'image/heic' ||
      lowerType === 'image/heif' ||
      HEIC_PATTERN.test(fileName)
    ) {
      setErrorMessage(
        'HEIC/HEIF photos are not supported directly in this browser. Please select a JPEG, PNG, or WebP image, or use the Live Camera.',
      );
      return;
    }

    const hasValidType = lowerType ? ACCEPTED_TYPES.has(lowerType) : false;
    const hasValidExtension = ACCEPTED_EXTENSIONS.test(fileName);
    if (!hasValidType && !hasValidExtension) {
      setErrorMessage(
        'Unsupported file format. Please choose a JPEG, PNG, WebP, or GIF image.',
      );
      return;
    }

    if (file.size === 0) {
      setErrorMessage('The selected image file is empty. Please choose another photo.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('Please choose an image smaller than 25 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopCameraStream();
        setPreviewUrl(reader.result);
        setAnalysisResult(null);
        setSavedRecordId(null);
        setMultiSaved(false);
        setFeedback(null);
      } else {
        setErrorMessage('Could not read the selected image file.');
      }
    };
    reader.onerror = () => {
      setErrorMessage('Could not read the selected file. Please try another image.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      loadSelectedFile(file);
    }
  };

  const handleClearImage = () => {
    stopCameraStream();
    setPreviewUrl(null);
    setAnalysisResult(null);
    setSavedRecordId(null);
    setMultiSaved(false);
    setFeedback(null);
    setStageIndex(0);
    setErrorMessage(null);
    setStatusMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSwitchMode = (mode: 'live' | 'demo') => {
    handleClearImage();
    setScannerMode(mode);
  };

  const handleAnalyze = async () => {
    if (!previewUrl || isAnalyzing) {
      return;
    }

    setIsAnalyzing(true);
    setStageIndex(0);
    setErrorMessage(null);
    setStatusMessage(null);

    let stageTimer: number | null = null;
    const abortController = new AbortController();
    const requestTimeout = window.setTimeout(() => {
      abortController.abort();
    }, 40_000);

    try {
      // Stage 0 -> 1: Prepare & encode image client-side
      const prepared = await prepareImageForAnalysis(previewUrl);
      setStageIndex(1);

      // Advance to Stage 2 while awaiting backend response
      stageTimer = window.setTimeout(() => {
        setStageIndex((prev) => (prev < 2 ? 2 : prev));
      }, 650);

      const response = await fetch('/api/analyze-waste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({
          imageBase64: prepared.base64,
          mimeType: prepared.mimeType,
        }),
      });

      if (stageTimer !== null) {
        window.clearTimeout(stageTimer);
      }
      window.clearTimeout(requestTimeout);

      const rawResponseText = await response.text();
      let payload: (WasteAnalysisResponse & { error?: string }) | null = null;
      if (rawResponseText) {
        try {
          payload = JSON.parse(rawResponseText) as WasteAnalysisResponse & {
            error?: string;
          };
        } catch {
          payload = null;
        }
      }

      if (!response.ok || !payload) {
        throw new Error(
          payload?.error ||
            (response.status === 503
              ? 'The Gemini Vision service is temporarily busy. Please wait a moment and retry.'
              : response.status === 413
                ? 'The uploaded image was too large for the server. Please try a smaller photo.'
                : `Server returned status ${response.status}. Please try again.`),
        );
      }

      // Stage 3: Final response parsed & recommendation ready
      setStageIndex(3);
      await new Promise((resolve) => setTimeout(resolve, prefersReducedMotion ? 50 : 280));

      setAnalysisResult(payload);
      setMultiSaved(false);

      if (payload.status === 'classified' && payload.wasteCategory !== 'None') {
        const thumbnail = await createCompactThumbnail(prepared.previewDataUrl);
        const newId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        const record: ScanRecord = {
          id: newId,
          timestamp: new Date().toISOString(),
          thumbnailDataUrl: thumbnail,
          identifiedObject: payload.identifiedObject,
          wasteCategory: payload.wasteCategory,
          confidenceEstimate: payload.confidenceEstimate,
          explanation: payload.explanation,
          recommendedBin: payload.recommendedBin,
          disposalTip: payload.disposalTip,
          feedback: null,
        };

        onScanSaved(record);
        setSavedRecordId(newId);
        setFeedback(null);
        setStatusMessage('Classification complete and saved to local scan history.');
      } else {
        setSavedRecordId(null);
        setFeedback(null);
      }
    } catch (err) {
      if (stageTimer !== null) {
        window.clearTimeout(stageTimer);
      }
      window.clearTimeout(requestTimeout);

      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          'Analysis timed out because the server took too long to respond. Please click Retry Analysis.',
        );
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unexpected error while analyzing image.';
        setErrorMessage(msg);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunDemoSample = async (sample: DemoSample) => {
    if (isAnalyzing) {
      return;
    }
    stopCameraStream();
    setErrorMessage(null);
    setStatusMessage(null);
    setAnalysisResult(null);
    setPreviewUrl(sample.imageUrl);
    setIsAnalyzing(true);
    setStageIndex(0);

    const stepDelay = prefersReducedMotion ? 80 : 380;
    await new Promise((r) => setTimeout(r, stepDelay));
    setStageIndex(1);
    await new Promise((r) => setTimeout(r, stepDelay));
    setStageIndex(2);
    await new Promise((r) => setTimeout(r, stepDelay));
    setStageIndex(3);
    await new Promise((r) => setTimeout(r, prefersReducedMotion ? 50 : 240));

    setIsAnalyzing(false);
    setAnalysisResult(sample.predefinedResult);
    setStatusMessage(
      `Showing demonstration example for "${sample.label}" (predefined sample, not saved to analytics).`,
    );
  };

  const handleFeedbackSelect = (choice: 'correct' | 'incorrect') => {
    setFeedback(choice);
    if (savedRecordId) {
      onFeedbackUpdated(savedRecordId, choice);
      setStatusMessage(
        choice === 'correct'
          ? 'Feedback recorded: marked as correct prediction.'
          : 'Feedback recorded: marked as incorrect prediction.',
      );
    }
  };

  const handleSaveMultipleItems = async () => {
    if (
      !analysisResult ||
      !previewUrl ||
      analysisResult.status !== 'multiple_items' ||
      analysisResult.detectedItems.length === 0 ||
      multiSaved ||
      analysisResult.isDemo
    ) {
      return;
    }

    const thumbnail = await createCompactThumbnail(previewUrl);
    const nowIso = new Date().toISOString();

    for (const item of analysisResult.detectedItems) {
      const itemId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      onScanSaved({
        id: itemId,
        timestamp: nowIso,
        thumbnailDataUrl: thumbnail,
        identifiedObject: item.identifiedObject,
        wasteCategory: item.wasteCategory,
        confidenceEstimate: item.confidenceEstimate,
        explanation: item.explanation,
        recommendedBin: item.recommendedBin,
        disposalTip: item.disposalTip,
        feedback: null,
      });
    }

    setMultiSaved(true);
    setStatusMessage(
      `Saved ${analysisResult.detectedItems.length} identified items to local scan history.`,
    );
  };

  const currentStage = ANALYSIS_STAGES[stageIndex] ?? ANALYSIS_STAGES[0];

  return (
    <div className="space-y-8 pb-20">
      {/* Scanner Header + Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-forest-950">
            AI Waste Scanner
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Upload, drag-and-drop, or capture a photo for live Gemini Vision analysis, or test
            walkthrough samples in Demo Mode.
          </p>
        </div>

        {/* Live AI vs Demo Mode Segmented Control */}
        <div
          role="tablist"
          aria-label="Scanner analysis mode"
          className="inline-flex items-center p-1 rounded-xl bg-mint-100/80 border border-emerald-950/10 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scannerMode === 'live'}
            onClick={() => handleSwitchMode('live')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              scannerMode === 'live'
                ? 'bg-white text-forest-950 shadow-sm'
                : 'text-slate-600 hover:text-forest-950'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-forest-700" />
            <span>Live Gemini AI</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scannerMode === 'demo'}
            onClick={() => handleSwitchMode('demo')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              scannerMode === 'demo'
                ? 'bg-white text-forest-950 shadow-sm'
                : 'text-slate-600 hover:text-forest-950'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 text-amber-700" />
            <span>Demo Mode</span>
          </button>
        </div>
      </div>

      {/* Friendly Alert Messages */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <p className="text-sm leading-relaxed">{errorMessage}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {previewUrl && !isAnalyzing && (
              <button
                type="button"
                onClick={() => void handleAnalyze()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Analysis</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSwitchMode('demo')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 bg-white hover:bg-rose-100/60 text-rose-900 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Demo Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss error message"
              className="text-rose-700 hover:text-rose-900 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {statusMessage && !errorMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 flex items-center justify-between gap-3 text-emerald-900"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <p className="text-sm">{statusMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss status message"
            className="text-emerald-700 hover:text-emerald-900 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) {
            setScannerMode('live');
            loadSelectedFile(file);
          }
        }}
      />

      {/* Smart Result Card (when analysis completes) */}
      {analysisResult && previewUrl && !isAnalyzing ? (
        <SmartResultCard
          imagePreviewUrl={previewUrl}
          result={analysisResult}
          feedback={feedback}
          multiSaved={multiSaved}
          onFeedback={handleFeedbackSelect}
          onSaveMultipleItems={() => void handleSaveMultipleItems()}
          onSwitchToLive={() => handleSwitchMode('live')}
          onScanAnother={handleClearImage}
        />
      ) : previewUrl && isAnalyzing ? (
        /* Immersive AI Analysis Workspace with Glowing Circular Frame & Workflow Stages */
        <div className="rounded-3xl border border-emerald-950/15 bg-gradient-to-br from-[#072315] via-[#0c3520] to-[#114b2d] text-white p-6 sm:p-10 shadow-[0_28px_70px_-30px_rgba(7,35,21,0.6)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Glowing Circular Scanning Frame around Uploaded Image */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
                {/* Ambient radial glow */}
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-full bg-emerald-400/20 blur-2xl"
                />

                {/* Floating subtle particles around circular scanner */}
                {SCAN_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    aria-hidden="true"
                    style={{ top: p.top, left: p.left }}
                    className="absolute w-1.5 h-1.5 rounded-full bg-mint-300 shadow-[0_0_10px_rgba(153,219,181,0.9)]"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { y: [0, -8, 0], opacity: [0.3, 1, 0.3] }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : {
                            duration: 2.4 + p.delay,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: p.delay,
                          }
                    }
                  />
                ))}

                {/* Outer Rotating Energy Ring */}
                <motion.svg
                  viewBox="0 0 320 320"
                  className="absolute inset-0 w-full h-full"
                  aria-hidden="true"
                  animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { duration: 4.5, repeat: Infinity, ease: 'linear' }
                  }
                >
                  <circle
                    cx="160"
                    cy="160"
                    r="152"
                    fill="none"
                    stroke="#99dbb5"
                    strokeOpacity="0.25"
                    strokeWidth="2"
                    strokeDasharray="6 10"
                  />
                  <path
                    d="M 160 8 A 152 152 0 0 1 312 160"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </motion.svg>

                {/* Inner Counter-Rotating Reticle */}
                <motion.svg
                  viewBox="0 0 288 288"
                  className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)]"
                  aria-hidden="true"
                  animate={prefersReducedMotion ? undefined : { rotate: -360 }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { duration: 3.2, repeat: Infinity, ease: 'linear' }
                  }
                >
                  <path
                    d="M 144 8 A 136 136 0 0 1 262 212"
                    fill="none"
                    stroke="#a7f3d0"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </motion.svg>

                {/* Circular Clipped Uploaded Image + Vertical Scan Beam */}
                <div className="relative w-52 h-52 sm:w-64 sm:h-64 rounded-full overflow-hidden border-2 border-mint-300/60 shadow-[0_0_40px_rgba(52,211,153,0.35)] bg-forest-950">
                  <img
                    src={previewUrl}
                    alt="Analyzing uploaded waste photo"
                    className="w-full h-full object-cover opacity-90"
                  />
                  {/* Animated scanning laser line */}
                  <motion.div
                    aria-hidden="true"
                    className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-mint-300 to-transparent shadow-[0_0_18px_rgba(153,219,181,1)]"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { y: [-20, 240, -20] }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                  />
                </div>
              </div>
            </div>

            {/* Workflow Stage Stepper & Progress Bar */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-mint-300">
                  {scannerMode === 'demo' ? 'Demo Walkthrough Sequence' : 'Server-Side AI Analysis'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {currentStage.label}...
                </h2>
              </div>

              {/* Animated Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-mint-200 font-mono tabular-nums">
                  <span>Workflow Progress</span>
                  <span>{currentStage.pct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-mint-200"
                    initial={{ width: '10%' }}
                    animate={{ width: `${currentStage.pct}%` }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* 4 Honest Application Workflow Stages */}
              <div className="space-y-2.5">
                {ANALYSIS_STAGES.map((stage, idx) => {
                  const isCompleted = idx < stageIndex;
                  const isCurrent = idx === stageIndex;
                  return (
                    <div
                      key={stage.label}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 border transition-colors ${
                        isCurrent
                          ? 'bg-white/15 border-mint-300/50 text-white'
                          : isCompleted
                            ? 'bg-white/10 border-emerald-400/30 text-mint-100'
                            : 'bg-white/5 border-white/10 text-mint-200/55'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                            isCompleted
                              ? 'bg-emerald-400 text-forest-950'
                              : isCurrent
                                ? 'bg-mint-300 text-forest-950'
                                : 'bg-white/10 text-mint-200/60'
                          }`}
                        >
                          {isCompleted ? '✓' : idx + 1}
                        </span>
                        <span className="text-sm font-medium">{stage.label}</span>
                      </div>
                      <span className="text-xs font-mono tabular-nums">
                        {isCompleted ? 'Done' : isCurrent ? 'Active' : 'Queued'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-mint-200/75 leading-relaxed">
                Stages reflect client request and response milestones while the image is analyzed.
              </p>
            </div>
          </div>
        </div>
      ) : scannerMode === 'demo' ? (
        /* Interactive Demo Mode Section */
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <FlaskConical className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-amber-950">
                  Interactive Demo Mode — Predefined Classroom Samples
                </p>
                <p className="text-xs text-amber-900/90">
                  Click any sample below to preview the scanning animation and result card. These
                  use predefined demonstration results rather than live AI predictions.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleSwitchMode('live')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Use Live AI Analysis</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEMO_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => void handleRunDemoSample(sample)}
                className="group text-left rounded-2xl border border-emerald-950/10 bg-white overflow-hidden shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-forest-700/30 hover:shadow-lg cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                    <img
                      src={sample.imageUrl}
                      alt={sample.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-forest-800">
                      {sample.shortTag} · Demo Sample
                    </p>
                    <h3 className="font-display text-base font-bold text-forest-950">
                      {sample.label}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {sample.description}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-forest-800 group-hover:text-forest-950">
                  <span>Run Demo Scan</span>
                  <Play className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Live AI Scanner Input / Camera / Preview Card */
        <div className="rounded-3xl border border-emerald-950/15 bg-white/90 backdrop-blur-sm p-6 sm:p-8 shadow-sm">
          {cameraOpen ? (
            <div className="space-y-5">
              <div className="relative overflow-hidden rounded-2xl bg-forest-950 border border-emerald-950/20">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-[460px] object-cover mx-auto"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleFacingMode}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <SwitchCamera className="w-4 h-4" />
                    <span>Flip Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel Camera</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Photo</span>
                </button>
              </div>
            </div>
          ) : previewUrl ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex items-center justify-center py-4">
                <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full p-2 bg-gradient-to-br from-mint-200 via-emerald-100 to-white border border-emerald-950/15 shadow-[0_20px_50px_-20px_rgba(10,41,24,0.25)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-50 border border-emerald-950/10">
                    <img
                      src={previewUrl}
                      alt="Selected waste item preview before analysis"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-bold text-forest-950">
                    Ready for AI classification
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Confirm the waste item is well-lit and clearly visible inside the preview. You
                    can replace or remove this photo before sending it for analysis.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 disabled:opacity-60 text-white text-sm font-semibold shadow-[0_12px_28px_-10px_rgba(21,115,66,0.55)] transition-all duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <ScanLine className="w-4 h-4" />
                    <span>{isAnalyzing ? 'Analyzing Image...' : 'Analyze Waste Item'}</span>
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-mint-50 disabled:opacity-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Replace Image</span>
                    </button>

                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={handleClearImage}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-800 hover:border-rose-200 disabled:opacity-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => void startCamera()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-950/15 bg-mint-50 hover:bg-mint-100 disabled:opacity-50 text-forest-900 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Retake Using Camera</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Drag & Drop + Camera Picker State */
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed transition-colors p-8 sm:p-14 text-center space-y-6 ${
                isDragging
                  ? 'border-forest-700 bg-mint-50'
                  : 'border-emerald-900/20 bg-mint-50/40 hover:bg-mint-50/70'
              }`}
            >
              <div className="mx-auto w-14 h-14 rounded-2xl bg-white border border-emerald-950/10 flex items-center justify-center text-forest-800 shadow-sm">
                <ImagePlus className="w-7 h-7" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-forest-950">
                  Drop a classroom waste photo here
                </h2>
                <p className="text-sm text-slate-600">
                  Supports JPEG, PNG, and WebP photos. Single items or multiple items on a desk are
                  both supported.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 hover:-translate-y-0.5 text-white text-sm font-semibold shadow-sm transition-all duration-150 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  <span>Select Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-mint-100 text-forest-900 border border-emerald-950/15 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Camera className="w-4 h-4 text-forest-700" />
                  <span>Use Live Camera</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchMode('demo')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FlaskConical className="w-4 h-4 text-amber-700" />
                  <span>Try Demo Samples</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
