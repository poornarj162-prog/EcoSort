export type WasteCategory =
  | 'Paper'
  | 'Plastic'
  | 'Metal'
  | 'Organic Waste'
  | 'General Waste';

export type ClassificationStatus =
  | 'classified'
  | 'not_waste'
  | 'unclear'
  | 'multiple_items';

export type FeedbackStatus = 'correct' | 'incorrect' | null;

export interface DetectedWasteItem {
  identifiedObject: string;
  wasteCategory: WasteCategory;
  confidenceEstimate: number;
  explanation: string;
  recommendedBin: string;
  disposalTip: string;
}

export interface WasteAnalysisResponse {
  status: ClassificationStatus;
  identifiedObject: string;
  wasteCategory: WasteCategory | 'None';
  confidenceEstimate: number;
  isEstimatedConfidence: boolean;
  confidenceNote: string;
  explanation: string;
  recommendedBin: string;
  disposalTip: string;
  safetyNote: string;
  multiItemNote?: string;
  detectedItems: DetectedWasteItem[];
  isDemo?: boolean;
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  thumbnailDataUrl: string;
  identifiedObject: string;
  wasteCategory: WasteCategory;
  confidenceEstimate: number;
  explanation: string;
  recommendedBin: string;
  disposalTip: string;
  feedback: FeedbackStatus;
}

export type AppView = 'home' | 'scanner' | 'analytics' | 'history' | 'tips' | 'about';
