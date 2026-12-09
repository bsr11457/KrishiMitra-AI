import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ChatMessageItem,
  CropRecommendationInput,
  DiseaseScanResult,
  LanguageCode,
  RecommendedCropItem,
} from '../../src/types/index.ts';

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  te: 'Telugu (తెలుగు)',
  kn: 'Kannada (ಕನ್ನಡ)',
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientHighDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

export function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.toLowerCase().includes('quota')) {
    return 'AI rate/quota limit reached temporarily. Please wait ~30 seconds and try again, or select a billing-enabled Gemini API key in Settings > Secrets.';
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return 'The AI service is temporarily experiencing high demand. Please wait a few seconds and try again.';
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return 'Gemini API key is missing or invalid in Settings > Secrets.';
  }
  return raw;
}

async function callWithAbortTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  ms: number
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('503 Request timed out due to high demand'));
    }, ms);
  });
  try {
    return await Promise.race([fn(controller.signal), timeoutPromise]);
  } finally {
    clearTimeout(timer!);
  }
}

let hydrogenCooldownUntil = 0;

async function generateWithFallback(
  ai: GoogleGenAI,
  buildRequest: (model: string) => Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const now = Date.now();
  const modelSequence =
    now < hydrogenCooldownUntil
      ? ['gemini-3.1-flash-lite', 'gemini-3.1-flash-lite']
      : ['gemini-3.1-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen'];

  const deadlineAt = Date.now() + 26000;
  let lastError: unknown;
  let primaryQuotaError = false;

  for (let i = 0; i < modelSequence.length; i++) {
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs < 3500) {
      break;
    }

    const model = modelSequence[i];
    const baseReq = buildRequest(model);
    const desiredTimeout = i === 0 ? 11000 : model === 'gemini-3.1-flash-lite' ? 14000 : 10000;
    const timeoutMs = Math.min(desiredTimeout, remainingMs);

    try {
      return await callWithAbortTimeout((signal) => {
        const reqWithConfig = {
          ...baseReq,
          config: {
            ...(baseReq.config ?? {}),
            abortSignal: signal,
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        };
        return ai.models.generateContent(reqWithConfig);
      }, timeoutMs);
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const isQuota =
        errMsg.includes('429') ||
        errMsg.includes('RESOURCE_EXHAUSTED') ||
        errMsg.toLowerCase().includes('quota');
      if (isQuota) {
        if (model === 'gemini-4-hydrogen') {
          hydrogenCooldownUntil = Date.now() + 60 * 60 * 1000;
        } else {
          primaryQuotaError = true;
        }
      }
      if (!isTransientHighDemandError(err) || i === modelSequence.length - 1) {
        if (primaryQuotaError) {
          throw new Error(
            'Free-tier Gemini API quota limit reached temporarily. Please wait ~60 seconds and try again, or select a billing-enabled API key in Settings > Secrets.'
          );
        }
        throw new Error(formatGeminiError(err));
      }
      await sleep(isQuota ? 1000 : 350);
    }
  }

  if (primaryQuotaError) {
    throw new Error(
      'Free-tier Gemini API quota limit reached temporarily. Please wait ~60 seconds and try again, or select a billing-enabled API key in Settings > Secrets.'
    );
  }
  throw new Error(formatGeminiError(lastError));
}

async function runPlantVillageClassifierIfConfigured(
  imageBuffer: Buffer,
  mimeType: string
): Promise<Array<{ label: string; score: number }> | null> {
  const hfKey = process.env.HUGGINGFACE_API_KEY?.trim();
  if (!hfKey) return null;

  try {
    const resp = await fetch(
      'https://router.huggingface.co/hf-inference/models/linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${hfKey}`,
          'Content-Type': mimeType,
        },
        body: new Uint8Array(imageBuffer),
      }
    );
    if (!resp.ok) {
      console.warn('[ML Classifier] HuggingFace status:', resp.status);
      return null;
    }
    const data = (await resp.json()) as Array<{ label: string; score: number }>;
    if (Array.isArray(data) && data.length > 0) {
      return data
        .slice(0, 3)
        .map((item) => ({ label: item.label, score: Math.round(item.score * 100) }));
    }
    return null;
  } catch (err) {
    console.warn('[ML Classifier] Optional HuggingFace call failed:', err);
    return null;
  }
}

export async function analyzePlantDisease(params: {
  imageBuffer: Buffer;
  mimeType: string;
  cropName: string;
  language: LanguageCode;
}): Promise<Omit<DiseaseScanResult, 'scanId' | 'createdAt' | 'userId' | 'imagePreview'>> {
  const ai = getGeminiClient();
  const targetLang = LANGUAGE_LABELS[params.language] || 'English';

  const mlPredictions = await runPlantVillageClassifierIfConfigured(
    params.imageBuffer,
    params.mimeType
  );

  const mlContext = mlPredictions
    ? `A pretrained PlantVillage MobileNetV2 classifier produced these top scores: ${mlPredictions
        .map((p) => `${p.label} (${p.score}%)`)
        .join(', ')}. Explain these ML predictions carefully and verify whether the image actually shows a clear ${params.cropName} leaf/plant.`
    : `No external MobileNetV2 classifier key is configured, so you are performing preliminary AI visual screening ONLY. Do NOT pretend this is a laboratory diagnosis or a validated classifier certainty; clearly express visual screening uncertainty.`;

  const prompt = `You are KrishiMitra AI's plant health screening assistant for Indian farmers.
Crop: ${params.cropName}. Language: ${targetLang}.
${mlContext}
Rules:
1. If image is blurry, dark, or NOT a plant/leaf, set isClearPlantImage=false, unableToIdentify=true, predictedDisease="Unable to identify", confidence=0, diseaseCategory="Unclear".
2. Never claim 100% lab confirmation from a photo (cap confidence <= 92%).
3. Never invent pesticide dosages or chemical brand names; give safe field hygiene and KVK expert advice.
4. Keep every field concise (2-3 short bullet items per list, 1 sentence for notes).`;

  const base64Image = params.imageBuffer.toString('base64');

  const response = await generateWithFallback(ai, (model) => ({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: params.mimeType,
            data: base64Image,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isClearPlantImage: { type: Type.BOOLEAN },
          unableToIdentify: { type: Type.BOOLEAN },
          predictedDisease: { type: Type.STRING },
          confidence: {
            type: Type.INTEGER,
            description: 'Integer confidence percentage from 0 to 100 (for example 84 means 84%).',
          },
          uncertaintyNote: { type: Type.STRING },
          diseaseCategory: {
            type: Type.STRING,
            enum: ['Fungal', 'Bacterial', 'Viral', 'Pest / Nutrient', 'Healthy', 'Unclear'],
          },
          symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
          possibleCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
          preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
          treatmentOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
          whenToConsultExpert: { type: Type.STRING },
        },
        required: [
          'isClearPlantImage',
          'unableToIdentify',
          'predictedDisease',
          'confidence',
          'uncertaintyNote',
          'diseaseCategory',
          'symptoms',
          'possibleCauses',
          'preventiveMeasures',
          'treatmentOptions',
          'whenToConsultExpert',
        ],
      },
    },
  }));

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Empty response received from Gemini AI image analysis.');
  }
  const parsed = JSON.parse(rawText) as {
    isClearPlantImage: boolean;
    unableToIdentify: boolean;
    predictedDisease: string;
    confidence: number;
    uncertaintyNote: string;
    diseaseCategory: DiseaseScanResult['diseaseCategory'];
    symptoms: string[];
    possibleCauses: string[];
    preventiveMeasures: string[];
    treatmentOptions: string[];
    whenToConsultExpert: string;
  };

  const rawConfidence = Number(parsed.confidence || 0);
  const normalizedConfidence =
    rawConfidence > 0 && rawConfidence <= 1 ? rawConfidence * 100 : rawConfidence;
  const clampedConfidence = parsed.unableToIdentify
    ? Math.min(35, Math.max(0, Math.round(normalizedConfidence)))
    : Math.min(92, Math.max(40, Math.round(normalizedConfidence || 68)));

  return {
    cropName: params.cropName,
    isClearPlantImage: parsed.isClearPlantImage,
    unableToIdentify: parsed.unableToIdentify,
    predictedDisease: parsed.unableToIdentify ? 'Unable to identify' : parsed.predictedDisease,
    confidence: clampedConfidence,
    uncertaintyNote: parsed.uncertaintyNote,
    analysisSource: mlPredictions ? 'plantvillage-ml-and-gemini' : 'gemini-visual-screening',
    mlTopPredictions: mlPredictions ?? undefined,
    diseaseCategory: parsed.diseaseCategory,
    symptoms: parsed.symptoms?.slice(0, 5) ?? [],
    possibleCauses: parsed.possibleCauses?.slice(0, 4) ?? [],
    preventiveMeasures: parsed.preventiveMeasures?.slice(0, 5) ?? [],
    treatmentOptions: parsed.treatmentOptions?.slice(0, 4) ?? [],
    whenToConsultExpert: parsed.whenToConsultExpert,
    disclaimer: mlPredictions
      ? 'Combined pretrained PlantVillage ML classification + AI explanation. Field symptoms can overlap; confirm with a local agricultural officer before applying chemical treatments.'
      : 'Preliminary AI visual screening only — not a validated lab test or confirmed diagnosis. Please consult a local Krishi Vigyan Kendra (KVK) or agronomist before selecting chemical treatments.',
    language: params.language,
  };
}

export async function generateCropRecommendationSummary(params: {
  input: CropRecommendationInput;
  scoredCrops: RecommendedCropItem[];
  language: LanguageCode;
}): Promise<{ explanationSummary: string; tipsByCrop: Record<string, string[]> }> {
  const ai = getGeminiClient();
  const targetLang = LANGUAGE_LABELS[params.language] || 'English';

  const prompt = `You are an Indian agronomy advisor explaining crop suitability results in simple, farmer-friendly ${targetLang}.
Farmer-provided parameters:
- Location: ${params.input.location || 'India'}
- Season: ${params.input.season}
- Soil Type: ${params.input.soilType}, pH: ${params.input.soilPH}
- NPK (user-entered): N=${params.input.nitrogen}, P=${params.input.phosphorus}, K=${params.input.potassium}
- Weather/Water: Temp=${params.input.temperature}°C, Humidity=${params.input.humidity}%, Rainfall=${params.input.rainfall}mm, Water=${params.input.availableWater}

Agronomic suitability model top candidates:
${params.scoredCrops.map((c) => `- ${c.cropName} (Score: ${c.suitabilityScore}%): ${c.soilSuitability}`).join('\n')}

RULES:
- Respond in ${targetLang}.
- Do NOT invent soil test results or guarantee yields or financial profits.
- Keep explanationSummary concise (2-3 sentences) and provide 2 practical tips per crop name.`;

  const response = await generateWithFallback(ai, (model) => ({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanationSummary: { type: Type.STRING },
          cropTips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                cropName: { type: Type.STRING },
                tips: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['cropName', 'tips'],
            },
          },
        },
        required: ['explanationSummary', 'cropTips'],
      },
    },
  }));

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    explanationSummary?: string;
    cropTips?: Array<{ cropName: string; tips: string[] }>;
  };

  const tipsByCrop: Record<string, string[]> = {};
  for (const item of parsed.cropTips ?? []) {
    tipsByCrop[item.cropName.toLowerCase()] = item.tips;
  }

  return {
    explanationSummary:
      parsed.explanationSummary ||
      'These crops scored highest against your stated soil type, water availability, and seasonal climate profile.',
    tipsByCrop,
  };
}

export async function chatWithKrishiBot(params: {
  message: string;
  history: ChatMessageItem[];
  language: LanguageCode;
  farmerContext?: {
    name?: string;
    state?: string;
    district?: string;
    village?: string;
    selectedCrops?: string[];
  };
}): Promise<string> {
  const ai = getGeminiClient();
  const targetLang = LANGUAGE_LABELS[params.language] || 'English';

  const contextLines = params.farmerContext
    ? `Farmer profile context: Location=${params.farmerContext.village || ''} ${
        params.farmerContext.district || ''
      }, ${params.farmerContext.state || 'India'}; Crops=${
        params.farmerContext.selectedCrops?.join(', ') || 'General Indian crops'
      }.`
    : 'Farmer is browsing as a guest in India.';

  const systemInstruction = `You are KrishiBot, a friendly, trustworthy AI agricultural assistant inside KrishiMitra AI for Indian farmers.
${contextLines}
Respond clearly and simply in ${targetLang} (unless the user explicitly writes and asks in another language among English, Hindi, Telugu, or Kannada, in which case match cleanly).
RULES:
1. Use simple, practical, farmer-friendly language. Keep answers well-structured and concise.
2. Never make unsupported yield or profit guarantees.
3. Never prescribe hazardous chemical pesticide dosages or banned chemicals.
4. For severe crop outbreaks, soil toxicity, or chemical spray decisions, always advise consulting a local Krishi Vigyan Kendra (KVK) or agricultural extension officer.`;

  const recentTurns = params.history.slice(-10).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const response = await generateWithFallback(ai, (model) => ({
    model,
    contents: [...recentTurns, { role: 'user', parts: [{ text: params.message }] }],
    config: {
      systemInstruction,
    },
  }));

  const reply = (response.text ?? '').trim();
  if (!reply) {
    throw new Error('KrishiBot received an empty response from Gemini AI.');
  }
  return reply;
}
