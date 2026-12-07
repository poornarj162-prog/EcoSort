import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getCliFlag(name: string): string | undefined {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === name && args[i + 1]) {
      return args[i + 1];
    }
    if (args[i].startsWith(`${name}=`)) {
      return args[i].slice(name.length + 1);
    }
  }
  return undefined;
}

const cliPort = Number(getCliFlag('--port'));
const PORT =
  Number.isFinite(cliPort) && cliPort > 0
    ? cliPort
    : Number(process.env.PORT) || 3000;
const HOST = getCliFlag('--host') || process.env.HOST || '0.0.0.0';
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_BASE64_LENGTH = 10_500_000; // ~7.8 MB decoded binary limit
const MIN_CLASSIFICATION_CONFIDENCE = 45;

// Simple in-memory rate limit bucket per client IP to protect upstream quota
const rateWindowMs = 60_000;
const maxRequestsPerWindow = 30;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = ipBuckets.get(clientIp);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(clientIp, { count: 1, resetAt: now + rateWindowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= maxRequestsPerWindow) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `You are EcoSort AI, a careful vision-based classroom waste segregation assistant for college campuses.
Your job is to inspect the uploaded image and return accurate, structured JSON classifying visible waste items into these 5 campus waste streams:
1. "Paper": Clean dry notebooks, lecture handouts, paper bags, flyers, newspapers, cardboard sleeves, clean corrugated cardboard. (NOT food-soaked paper or plastic-lined disposable coffee cups.)
2. "Plastic": Empty PET water/soda bottles, HDPE jugs, clean rigid plastic tubs/cups, disposable plastic cutlery, clean bubble wrap or rigid plastic packaging.
3. "Metal": Aluminum soda/energy cans, tin/steel food cans, clean aluminum foil, metal bottle caps/lids.
4. "Organic Waste": Fruit peels, apple cores, vegetable scraps, coffee grounds, paper tea bags, uneaten food leftovers, yard leaves, uncoated food-soiled napkins.
5. "General Waste": Foil-lined snack/chip bags, candy wrappers, plastic-lined coffee cups, used tissues, styrofoam, broken pens, ceramic shards, mixed non-recyclable classroom trash.

CRITICAL CLASSIFICATION & SAFETY RULES:
1. Single Main Waste Item ("classified"):
   - When one main waste item (or multiple identical items of the exact same waste item, e.g., a stack of notebook sheets) is clearly visible, set status to "classified".
   - Identify the main object accurately in identifiedObject (e.g., "Clear PET Plastic Water Bottle", "Crushed Aluminum Soda Can", "Lined Paper Coffee Cup").
   - Populate wasteCategory, confidenceEstimate (integer 45–99), explanation, recommendedBin, disposalTip, and include that item as the single entry in detectedItems.

2. Multiple Distinct Waste Objects ("multiple_items"):
   - When 2 or more distinct waste objects are clearly visible in the same photo (e.g., a plastic bottle beside an apple core and a crumpled paper sheet, or a desk/tray with several separate trash items):
   - Set status to "multiple_items".
   - Set identifiedObject to a concise summary naming the main waste object or item count (e.g., "3 Classroom Waste Items (Bottle, Can, Apple Core)").
   - Set top-level wasteCategory to "None" and top-level confidenceEstimate to 0 (because multiple bins apply), UNLESS every visible waste object belongs to the exact same category, in which case you may still list each visible item separately in detectedItems.
   - CRITICAL: Identify EACH clearly visible waste item separately inside the detectedItems array (up to 6 distinct items), providing each item's own identifiedObject, wasteCategory (one of the 5 valid categories), confidenceEstimate (45–99), concise explanation, recommendedBin, and practical disposalTip.
   - Set multiItemNote to a short comma-separated summary of the spotted items, and set disposalTip to practical guidance for separating those streams before binning.

3. Unrelated / Non-Waste Images ("not_waste"):
   - If the photo shows portraits/selfies, pets, landscapes, clean intact laptops/phones/backpacks actively in use, empty classroom furniture, software screenshots, or anything that is NOT disposable waste:
   - Set status to "not_waste", wasteCategory to "None", confidenceEstimate to 0, detectedItems to [] (empty array), recommendedBin to "No waste bin required".
   - Politely inform the user in explanation what is visible and that no disposable waste item was identified.

4. Unclear / Ambiguous Images ("unclear"):
   - NEVER invent or guess a classification if the image is blurry, pitch-dark, motion-smeared, heavily cropped, obscured, or if the material cannot be determined reliably (below ~45% certainty).
   - Set status to "unclear", wasteCategory to "None", confidenceEstimate to 0, detectedItems to [] (empty array), recommendedBin to "No bin assigned — retake photo".
   - Explain honestly what makes the image unclear and advise taking a well-lit, closer photo of a single item.

5. Safe & Practical Disposal Guidance:
   - Always give safe, practical handling guidance in disposalTip and safetyNote.
   - Flag hazards when visible or relevant: sharp metal pull-tabs/tin edges, broken glass or ceramics (advise wrapping in thick paper/cardboard before disposal, never bare-handed), batteries/vapes/electronics/lab chemicals (warn NEVER to place in classroom bins — route to campus hazardous/e-waste collection), or leftover liquids (empty liquids before recycling).
   - Remind users that confidenceEstimate is an estimated visual certainty score, not verified accuracy.`;

const CONFIDENCE_NOTE =
  'AI visual confidence estimate (0–100%), not verified accuracy or a calibrated probability.';

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    status: {
      type: Type.STRING,
      description:
        'Must be one of: classified, multiple_items, not_waste, unclear',
    },
    identifiedObject: {
      type: Type.STRING,
      description:
        'Name of the main waste object, summary for multiple items, or brief description of unrelated/unclear scene.',
    },
    wasteCategory: {
      type: Type.STRING,
      description:
        'Must be one of: Paper, Plastic, Metal, Organic Waste, General Waste, or None (when status is not_waste, unclear, or mixed multiple_items).',
    },
    confidenceEstimate: {
      type: Type.INTEGER,
      description:
        'Estimated AI visual certainty from 0 to 100 (0 when not_waste, unclear, or mixed multiple_items).',
    },
    explanation: {
      type: Type.STRING,
      description:
        '1 to 2 plain-language sentences explaining the visual cues, or politely explaining why no waste was classified.',
    },
    recommendedBin: {
      type: Type.STRING,
      description:
        'Suggested campus disposal bin (e.g., "Blue Recycling Bin — Paper & Cardboard", "Yellow Recycling Bin — Clean Plastics", "Grey Recycling Bin — Metal & Aluminum", "Green Compost Bin — Organics & Food Scraps", "Neutral Grey Landfill Bin — General Waste", or "Separate by item below" / "No bin assigned").',
    },
    disposalTip: {
      type: Type.STRING,
      description:
        'Practical, safe recycling or disposal tip for preparing and binning the item.',
    },
    safetyNote: {
      type: Type.STRING,
      description:
        'Short practical safety note (e.g. sharp edges, leftover liquids, e-waste/battery warning, or general safe handling). Empty string if none needed.',
    },
    multiItemNote: {
      type: Type.STRING,
      description:
        'Short summary list of detected items when status is multiple_items; empty string otherwise.',
    },
    detectedItems: {
      type: Type.ARRAY,
      description:
        'Array of each distinct waste item identified in the image (1 item when classified, 2-6 items when multiple_items, empty array when not_waste or unclear).',
      items: {
        type: Type.OBJECT,
        properties: {
          identifiedObject: {
            type: Type.STRING,
            description: 'Specific name of this individual waste item.',
          },
          wasteCategory: {
            type: Type.STRING,
            description:
              'Must be one of: Paper, Plastic, Metal, Organic Waste, General Waste.',
          },
          confidenceEstimate: {
            type: Type.INTEGER,
            description:
              'Estimated AI visual certainty (45 to 100) for this specific item.',
          },
          explanation: {
            type: Type.STRING,
            description: 'Brief 1-sentence reason for this item classification.',
          },
          recommendedBin: {
            type: Type.STRING,
            description: 'Suggested disposal bin for this specific item.',
          },
          disposalTip: {
            type: Type.STRING,
            description: 'Safe, practical recycling or disposal tip for this item.',
          },
        },
        required: [
          'identifiedObject',
          'wasteCategory',
          'confidenceEstimate',
          'explanation',
          'recommendedBin',
          'disposalTip',
        ],
      },
    },
  },
  required: [
    'status',
    'identifiedObject',
    'wasteCategory',
    'confidenceEstimate',
    'explanation',
    'recommendedBin',
    'disposalTip',
    'safetyNote',
    'multiItemNote',
    'detectedItems',
  ],
};

function isNonRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('400') ||
    msg.includes('401') ||
    msg.includes('403') ||
    msg.includes('404') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED')
  );
}

function isTransientHighDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  return (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('DEADLINE_EXCEEDED')
  );
}

function stripJsonCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

async function callGeminiWithRetry(ai: GoogleGenAI, base64Data: string, mimeType: string) {
  const imagePart = {
    inlineData: {
      mimeType,
      data: base64Data,
    },
  };
  const textPart = {
    text: 'Inspect this image carefully for classroom waste segregation. Identify the main waste object or each distinct visible waste item separately, detect unrelated or unclear images honestly, and return structured JSON matching the schema.',
  };

  const candidates: Array<{ model: string; thinkingLevel?: ThinkingLevel; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 700 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 1600 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 900 },
    { model: 'gemini-3.1-flash-lite', delayMs: 0 },
  ];

  let lastError: unknown = null;
  for (let i = 0; i < candidates.length; i += 1) {
    const attemptCfg = candidates[i];
    try {
      const response = await ai.models.generateContent({
        model: attemptCfg.model,
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          ...(attemptCfg.thinkingLevel
            ? { thinkingConfig: { thinkingLevel: attemptCfg.thinkingLevel } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });
      const text = stripJsonCodeFences(response.text ?? '');
      if (!text) {
        throw new Error('EMPTY_MODEL_RESPONSE');
      }
      // Verify JSON parses cleanly before returning
      JSON.parse(text);
      return { text };
    } catch (err) {
      lastError = err;
      if (isNonRetryableGeminiError(err)) {
        throw err;
      }
      if (i < candidates.length - 1 && attemptCfg.delayMs > 0) {
        const jitter = Math.floor(Math.random() * 250);
        await new Promise((resolve) => setTimeout(resolve, attemptCfg.delayMs + jitter));
      }
    }
  }
  throw lastError;
}

interface RawDetectedItem {
  identifiedObject?: unknown;
  wasteCategory?: unknown;
  confidenceEstimate?: unknown;
  explanation?: unknown;
  recommendedBin?: unknown;
  disposalTip?: unknown;
}

const VALID_ITEM_CATEGORIES = new Set([
  'Paper',
  'Plastic',
  'Metal',
  'Organic Waste',
  'General Waste',
]);

const DEFAULT_BINS: Record<string, string> = {
  Paper: 'Blue Recycling Bin — Paper & Cardboard',
  Plastic: 'Yellow Recycling Bin — Clean Plastics',
  Metal: 'Grey Recycling Bin — Metal & Aluminum',
  'Organic Waste': 'Green Compost Bin — Organics & Food Scraps',
  'General Waste': 'Neutral Grey Landfill Bin — General Waste',
};

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() &&
        process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY',
    );
    res.json({ ok: true, geminiConfigured: hasKey });
  });

  app.post('/api/analyze-waste', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const limitResult = checkRateLimit(clientIp);
    if (!limitResult.allowed) {
      res.status(429).json({
        error: `Too many scan requests from this session. Please wait ${limitResult.retryAfterSec} seconds and try again.`,
        code: 'RATE_LIMITED',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable live image recognition.',
        code: 'API_KEY_MISSING',
      });
      return;
    }

    const body = req.body as { imageBase64?: unknown; mimeType?: unknown } | undefined;
    if (!body || typeof body.imageBase64 !== 'string' || typeof body.mimeType !== 'string') {
      res.status(400).json({
        error: 'Request must include imageBase64 and mimeType strings.',
        code: 'INVALID_PAYLOAD',
      });
      return;
    }

    const rawMime = body.mimeType.trim().toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(rawMime)) {
      res.status(400).json({
        error: 'Unsupported image format. Please upload a JPEG, PNG, WebP, or GIF image.',
        code: 'UNSUPPORTED_MIME_TYPE',
      });
      return;
    }
    const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

    const cleanedBase64 = body.imageBase64
      .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
      .trim();
    if (!cleanedBase64 || cleanedBase64.length > MAX_BASE64_LENGTH) {
      res.status(400).json({
        error: 'Image is empty or exceeds the maximum 7.5 MB upload limit.',
        code: 'INVALID_IMAGE_SIZE',
      });
      return;
    }

    if (!/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
      res.status(400).json({
        error: 'Malformed base64 image payload.',
        code: 'INVALID_BASE64',
      });
      return;
    }

    try {
      const response = await callGeminiWithRetry(ai, cleanedBase64, mimeType);
      const rawText = response.text;

      const parsed = JSON.parse(rawText) as {
        status?: unknown;
        identifiedObject?: unknown;
        wasteCategory?: unknown;
        confidenceEstimate?: unknown;
        explanation?: unknown;
        recommendedBin?: unknown;
        disposalTip?: unknown;
        safetyNote?: unknown;
        multiItemNote?: unknown;
        detectedItems?: unknown;
      };

      const validStatuses = new Set(['classified', 'multiple_items', 'not_waste', 'unclear']);
      let status =
        typeof parsed.status === 'string' && validStatuses.has(parsed.status)
          ? parsed.status
          : 'unclear';

      let wasteCategory =
        typeof parsed.wasteCategory === 'string' &&
        (VALID_ITEM_CATEGORIES.has(parsed.wasteCategory) || parsed.wasteCategory === 'None')
          ? parsed.wasteCategory
          : 'None';

      const rawConf =
        typeof parsed.confidenceEstimate === 'number' && Number.isFinite(parsed.confidenceEstimate)
          ? Math.round(parsed.confidenceEstimate)
          : 0;

      // Sanitize per-item detections
      const rawItems = Array.isArray(parsed.detectedItems) ? parsed.detectedItems : [];
      const sanitizedItems = rawItems
        .slice(0, 6)
        .map((item: RawDetectedItem) => {
          const cat =
            typeof item?.wasteCategory === 'string' && VALID_ITEM_CATEGORIES.has(item.wasteCategory)
              ? item.wasteCategory
              : null;
          if (!cat) {
            return null;
          }
          const itemConf =
            typeof item.confidenceEstimate === 'number' && Number.isFinite(item.confidenceEstimate)
              ? Math.max(0, Math.min(100, Math.round(item.confidenceEstimate)))
              : 0;
          if (itemConf < MIN_CLASSIFICATION_CONFIDENCE) {
            return null;
          }
          return {
            identifiedObject:
              typeof item.identifiedObject === 'string' && item.identifiedObject.trim()
                ? item.identifiedObject.trim()
                : `${cat} Item`,
            wasteCategory: cat,
            confidenceEstimate: itemConf,
            explanation:
              typeof item.explanation === 'string' && item.explanation.trim()
                ? item.explanation.trim()
                : `Identified as ${cat.toLowerCase()} waste based on visible material cues.`,
            recommendedBin:
              typeof item.recommendedBin === 'string' && item.recommendedBin.trim()
                ? item.recommendedBin.trim()
                : DEFAULT_BINS[cat],
            disposalTip:
              typeof item.disposalTip === 'string' && item.disposalTip.trim()
                ? item.disposalTip.trim()
                : 'Ensure the item is empty and free of liquid residue before placing it in the bin.',
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      // Anti-hallucination safeguard: never return a low-certainty guessed classification
      if (status === 'classified' && rawConf < MIN_CLASSIFICATION_CONFIDENCE) {
        status = 'unclear';
        wasteCategory = 'None';
      }

      if (status === 'not_waste' || status === 'unclear') {
        res.json({
          status,
          identifiedObject:
            typeof parsed.identifiedObject === 'string' && parsed.identifiedObject.trim()
              ? parsed.identifiedObject.trim()
              : status === 'not_waste'
                ? 'No waste item detected'
                : 'Image too unclear to classify',
          wasteCategory: 'None',
          confidenceEstimate: 0,
          isEstimatedConfidence: true,
          confidenceNote: CONFIDENCE_NOTE,
          explanation:
            typeof parsed.explanation === 'string' && parsed.explanation.trim()
              ? parsed.explanation.trim()
              : status === 'not_waste'
                ? 'No disposable waste item was identified in this image. Please capture or upload a photo of a waste item.'
                : 'The image is too blurry, dark, or ambiguous to classify safely without guessing.',
          recommendedBin:
            status === 'not_waste' ? 'No waste bin required' : 'No bin assigned — retake photo',
          disposalTip:
            typeof parsed.disposalTip === 'string' && parsed.disposalTip.trim()
              ? parsed.disposalTip.trim()
              : 'Center a single waste item in bright, even lighting and retake the photo.',
          safetyNote:
            typeof parsed.safetyNote === 'string' ? parsed.safetyNote.trim() : '',
          multiItemNote: '',
          detectedItems: [],
        });
        return;
      }

      if (status === 'multiple_items') {
        if (sanitizedItems.length === 0) {
          res.json({
            status: 'unclear',
            identifiedObject: 'Multiple items too unclear to identify',
            wasteCategory: 'None',
            confidenceEstimate: 0,
            isEstimatedConfidence: true,
            confidenceNote: CONFIDENCE_NOTE,
            explanation:
              'Multiple objects were detected in the frame, but individual items were too unclear to classify reliably.',
            recommendedBin: 'No bin assigned — scan one item at a time',
            disposalTip:
              'Place one item on a clear surface in good lighting for an accurate bin recommendation.',
            safetyNote: '',
            multiItemNote: '',
            detectedItems: [],
          });
          return;
        }

        const uniqueCategories = new Set(sanitizedItems.map((i) => i.wasteCategory));
        const sharedCategory =
          uniqueCategories.size === 1 ? sanitizedItems[0].wasteCategory : 'None';
        const avgConf = Math.round(
          sanitizedItems.reduce((acc, item) => acc + item.confidenceEstimate, 0) /
            sanitizedItems.length,
        );

        res.json({
          status: 'multiple_items',
          identifiedObject:
            typeof parsed.identifiedObject === 'string' && parsed.identifiedObject.trim()
              ? parsed.identifiedObject.trim()
              : `${sanitizedItems.length} Waste Items Detected`,
          wasteCategory: sharedCategory,
          confidenceEstimate: sharedCategory !== 'None' ? avgConf : 0,
          isEstimatedConfidence: true,
          confidenceNote: CONFIDENCE_NOTE,
          explanation:
            typeof parsed.explanation === 'string' && parsed.explanation.trim()
              ? parsed.explanation.trim()
              : `Identified ${sanitizedItems.length} distinct waste items in this photo. Review each item's recommended bin below.`,
          recommendedBin:
            sharedCategory !== 'None'
              ? DEFAULT_BINS[sharedCategory]
              : 'Separate by item — see individual bin assignments below',
          disposalTip:
            typeof parsed.disposalTip === 'string' && parsed.disposalTip.trim()
              ? parsed.disposalTip.trim()
              : 'Separate wet organic scraps and liquids from dry paper and recyclables before placing items into campus bins.',
          safetyNote:
            typeof parsed.safetyNote === 'string' ? parsed.safetyNote.trim() : '',
          multiItemNote:
            typeof parsed.multiItemNote === 'string' && parsed.multiItemNote.trim()
              ? parsed.multiItemNote.trim()
              : sanitizedItems.map((i) => i.identifiedObject).join(', '),
          detectedItems: sanitizedItems,
        });
        return;
      }

      // Single classified item
      if (!VALID_ITEM_CATEGORIES.has(wasteCategory)) {
        wasteCategory = sanitizedItems[0]?.wasteCategory ?? 'General Waste';
      }

      const finalObject =
        typeof parsed.identifiedObject === 'string' && parsed.identifiedObject.trim()
          ? parsed.identifiedObject.trim()
          : sanitizedItems[0]?.identifiedObject ?? `${wasteCategory} Item`;
      const finalConfidence = Math.max(
        MIN_CLASSIFICATION_CONFIDENCE,
        Math.min(100, rawConf),
      );
      const finalExplanation =
        typeof parsed.explanation === 'string' && parsed.explanation.trim()
          ? parsed.explanation.trim()
          : `Classified as ${wasteCategory} based on visible material characteristics.`;
      const finalBin =
        typeof parsed.recommendedBin === 'string' && parsed.recommendedBin.trim()
          ? parsed.recommendedBin.trim()
          : DEFAULT_BINS[wasteCategory];
      const finalTip =
        typeof parsed.disposalTip === 'string' && parsed.disposalTip.trim()
          ? parsed.disposalTip.trim()
          : 'Ensure the item is empty and dry before placing it in the recommended bin.';

      const finalItems =
        sanitizedItems.length > 0
          ? sanitizedItems
          : [
              {
                identifiedObject: finalObject,
                wasteCategory,
                confidenceEstimate: finalConfidence,
                explanation: finalExplanation,
                recommendedBin: finalBin,
                disposalTip: finalTip,
              },
            ];

      res.json({
        status: 'classified',
        identifiedObject: finalObject,
        wasteCategory,
        confidenceEstimate: finalConfidence,
        isEstimatedConfidence: true,
        confidenceNote: CONFIDENCE_NOTE,
        explanation: finalExplanation,
        recommendedBin: finalBin,
        disposalTip: finalTip,
        safetyNote:
          typeof parsed.safetyNote === 'string' ? parsed.safetyNote.trim() : '',
        multiItemNote: '',
        detectedItems: finalItems,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Gemini waste analysis error:', message);

      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'AI service rate limit reached. Please wait a moment and try again, or check API quota in Settings > Secrets.',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }

      if (
        message.includes('403') ||
        message.includes('401') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('API_KEY_INVALID')
      ) {
        res.status(403).json({
          error:
            'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
        return;
      }

      if (isTransientHighDemandError(err)) {
        res.status(503).json({
          error:
            'The Gemini Vision service is temporarily busy due to high demand. Please click Retry in a few seconds, or explore Demo Mode.',
          code: 'SERVICE_BUSY',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to analyze the image right now. Please try again in a few moments.',
        code: 'ANALYSIS_FAILED',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    type MiddlewareFn = (
      req: Request,
      res: Response,
      next: (err?: unknown) => void,
    ) => void;
    let viteMiddleware: MiddlewareFn | null = null;
    const disableHmr = process.env.DISABLE_HMR === 'true';

    const viteReady = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            ...(disableHmr ? { hmr: false, ws: false } : {}),
          },
          appType: 'spa',
        }),
      )
      .then((vite) => {
        viteMiddleware = vite.middlewares as unknown as MiddlewareFn;
        return vite;
      });

    viteReady.catch((err) => {
      console.error('Vite middleware initialization failed:', err);
    });

    app.use(async (req: Request, res: Response, next: (err?: unknown) => void) => {
      try {
        if (!viteMiddleware) {
          await viteReady;
        }
        if (viteMiddleware) {
          viteMiddleware(req, res, next);
        } else {
          next();
        }
      } catch (err) {
        next(err);
      }
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`EcoSort AI server listening on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('HTTP server error:', err);
    process.exit(1);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
