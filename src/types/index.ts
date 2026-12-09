export type LanguageCode = 'en' | 'hi' | 'te' | 'kn';

export interface FarmerUser {
  userId: string;
  name: string;
  email: string;
  mobile: string;
  state: string;
  district: string;
  village: string;
  preferredLanguage: LanguageCode;
  selectedCrops: string[];
  createdAt?: string;
}

export interface CropInfo {
  id: string;
  name: string;
  localNames: Record<LanguageCode, string>;
  category: 'Cereals' | 'Vegetables' | 'Cash Crops' | 'Oilseeds' | 'Spices';
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Annual';
  durationDays: string;
  soilRequirements: string;
  soilTypes: string[];
  phRange: [number, number];
  waterRequirements: string;
  waterLevel: 'Low' | 'Moderate' | 'High';
  tempRangeC: [number, number];
  humidityRange: [number, number];
  rainfallMm: [number, number];
  optimalNPK: { n: [number, number]; p: [number, number]; k: [number, number] };
  commonDiseases: string[];
  cultivationTip: string;
  imageUrl?: string;
  accentColor: string;
}

export interface DiseaseScanResult {
  scanId: string;
  userId?: string;
  cropName: string;
  imagePreview?: string;
  isClearPlantImage: boolean;
  unableToIdentify: boolean;
  predictedDisease: string;
  confidence: number;
  uncertaintyNote: string;
  analysisSource: 'plantvillage-ml-and-gemini' | 'gemini-visual-screening';
  mlTopPredictions?: Array<{ label: string; score: number }>;
  diseaseCategory: 'Fungal' | 'Bacterial' | 'Viral' | 'Pest / Nutrient' | 'Healthy' | 'Unclear';
  symptoms: string[];
  possibleCauses: string[];
  preventiveMeasures: string[];
  treatmentOptions: string[];
  whenToConsultExpert: string;
  disclaimer: string;
  language: LanguageCode;
  createdAt: string;
}

export interface WeatherForecastDay {
  date: string;
  dayName: string;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeedKmh: number;
  rainProbability: number;
  precipitationMm: number;
  condition: string;
  conditionCode: string;
}

export interface WeatherAdvisory {
  title: string;
  level: 'good' | 'caution' | 'warning';
  detail: string;
}

export interface WeatherPayload {
  location: {
    name: string;
    state?: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  current: {
    temperatureC: number;
    feelsLikeC: number;
    humidity: number;
    windSpeedKmh: number;
    rainProbability: number;
    condition: string;
    conditionCode: string;
  };
  forecast: WeatherForecastDay[];
  advisories: WeatherAdvisory[];
  source: string;
  isLive: boolean;
  updatedAt: string;
}

export interface CropRecommendationInput {
  soilType: string;
  soilPH: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  availableWater: 'Low' | 'Moderate' | 'High';
  location: string;
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'All Seasons';
}

export interface RecommendedCropItem {
  cropId: string;
  cropName: string;
  suitabilityScore: number;
  expectedConditions: string;
  waterRequirements: string;
  soilSuitability: string;
  growingDuration: string;
  cultivationTips: string[];
  cautionNote: string;
}

export interface CropRecommendationRecord {
  recommendationId: string;
  userId?: string;
  input: CropRecommendationInput;
  recommendedCrops: RecommendedCropItem[];
  explanationSummary: string;
  disclaimer: string;
  createdAt: string;
}

export interface MarketPriceRecord {
  id: string;
  cropName: string;
  variety: string;
  state: string;
  district: string;
  mandi: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  priceDate: string;
  source: string;
  isLive: boolean;
}

export interface MarketTrendPoint {
  date: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: LanguageCode;
  createdAt: string;
}
