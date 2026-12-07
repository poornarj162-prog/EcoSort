import { CATEGORY_LIST } from '../constants/wasteCategories';
import type { FeedbackStatus, ScanRecord, WasteCategory } from '../types/waste';

const STORAGE_KEY = 'ecosort_scan_history_v1';
const MAX_RECORDS = 100;

export function loadScanHistory(): ScanRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is ScanRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.identifiedObject === 'string' &&
        typeof item.wasteCategory === 'string',
    );
  } catch {
    return [];
  }
}

function persistRecords(records: ScanRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)));
  } catch {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 25)));
    } catch {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 10)));
      } catch {
        // Ignore storage write failure silently if private mode blocks localStorage
      }
    }
  }
}

export function addScanRecord(record: ScanRecord): ScanRecord[] {
  const current = loadScanHistory();
  const updated = [record, ...current].slice(0, MAX_RECORDS);
  persistRecords(updated);
  return updated;
}

export function updateScanFeedback(id: string, feedback: FeedbackStatus): ScanRecord[] {
  const current = loadScanHistory();
  const updated = current.map((item) =>
    item.id === id ? { ...item, feedback } : item,
  );
  persistRecords(updated);
  return updated;
}

export function deleteScanRecord(id: string): ScanRecord[] {
  const current = loadScanHistory();
  const updated = current.filter((item) => item.id !== id);
  persistRecords(updated);
  return updated;
}

export function clearAllScanHistory(): ScanRecord[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}

export interface DailyScanBucket {
  dateKey: string;
  label: string;
  scans: number;
}

export interface LocalPrototypeStats {
  totalScans: number;
  categoryCounts: Record<WasteCategory, number>;
  mostFrequentCategory: WasteCategory | null;
  averageConfidence: number;
  feedbackCorrect: number;
  feedbackIncorrect: number;
  feedbackUnrated: number;
  dailyActivity: DailyScanBucket[];
}

export function computeLocalStats(records: ScanRecord[]): LocalPrototypeStats {
  const categoryCounts: Record<WasteCategory, number> = {
    Paper: 0,
    Plastic: 0,
    Metal: 0,
    'Organic Waste': 0,
    'General Waste': 0,
  };

  let confidenceSum = 0;
  let feedbackCorrect = 0;
  let feedbackIncorrect = 0;
  let feedbackUnrated = 0;

  const dailyCounts = new Map<string, number>();

  for (const record of records) {
    if (record.wasteCategory in categoryCounts) {
      categoryCounts[record.wasteCategory] += 1;
    }
    confidenceSum += record.confidenceEstimate;
    if (record.feedback === 'correct') {
      feedbackCorrect += 1;
    } else if (record.feedback === 'incorrect') {
      feedbackIncorrect += 1;
    } else {
      feedbackUnrated += 1;
    }

    const parsedDate = new Date(record.timestamp);
    if (!Number.isNaN(parsedDate.getTime())) {
      const year = parsedDate.getFullYear();
      const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
      const day = String(parsedDate.getDate()).padStart(2, '0');
      const dateKey = `${year}-${month}-${day}`;
      dailyCounts.set(dateKey, (dailyCounts.get(dateKey) ?? 0) + 1);
    }
  }

  let mostFrequentCategory: WasteCategory | null = null;
  let maxCount = 0;
  for (const category of CATEGORY_LIST) {
    if (categoryCounts[category] > maxCount) {
      maxCount = categoryCounts[category];
      mostFrequentCategory = category;
    }
  }

  // Build chronological daily activity derived strictly from saved scan dates
  const sortedDates = Array.from(dailyCounts.keys()).sort();
  const dailyActivity: DailyScanBucket[] = sortedDates.slice(-10).map((dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const label = new Date(y, m - 1, d).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    return {
      dateKey,
      label,
      scans: dailyCounts.get(dateKey) ?? 0,
    };
  });

  return {
    totalScans: records.length,
    categoryCounts,
    mostFrequentCategory,
    averageConfidence:
      records.length > 0 ? Math.round(confidenceSum / records.length) : 0,
    feedbackCorrect,
    feedbackIncorrect,
    feedbackUnrated,
    dailyActivity,
  };
}

export async function prepareImageForAnalysis(
  sourceDataUrl: string,
  maxDimension = 1024,
  quality = 0.82,
): Promise<{ base64: string; mimeType: string; previewDataUrl: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) {
        reject(new Error('Selected image has invalid dimensions. Please try another photo.'));
        return;
      }

      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas image processing is unavailable in this browser.'));
        return;
      }

      // Fill white background so transparent PNG/WebP images convert cleanly to JPEG
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64 = jpegDataUrl.split(',')[1] ?? '';
      if (!base64) {
        reject(new Error('Could not encode the uploaded image. Please try a different photo.'));
        return;
      }

      resolve({
        base64,
        mimeType: 'image/jpeg',
        previewDataUrl: jpegDataUrl,
      });
    };
    img.onerror = () =>
      reject(
        new Error(
          'Could not decode this image file. Please try a standard JPEG, PNG, or WebP photo.',
        ),
      );
    img.src = sourceDataUrl;
  });
}

export async function createCompactThumbnail(
  sourceDataUrl: string,
  maxDimension = 280,
): Promise<string> {
  try {
    const result = await prepareImageForAnalysis(sourceDataUrl, maxDimension, 0.7);
    return result.previewDataUrl;
  } catch {
    return sourceDataUrl;
  }
}
