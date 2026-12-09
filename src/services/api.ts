import type {
  ChatMessageItem,
  CropInfo,
  CropRecommendationInput,
  CropRecommendationRecord,
  DiseaseScanResult,
  FarmerUser,
  LanguageCode,
  MarketPriceRecord,
  MarketTrendPoint,
  WeatherPayload,
} from '../types/index.ts';

let memoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

async function checkServerReachable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('/api/health', {
      method: 'GET',
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function apiFetch<T>(url: string, init: RequestInit = {}, timeoutMs = 35000): Promise<T> {
  const headers = new Headers(init.headers);
  if (memoryAuthToken) {
    headers.set('Authorization', `Bearer ${memoryAuthToken}`);
  }
  if (!(init.body instanceof FormData) && !headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  let resp: Response | null = null;
  let lastNetErr: unknown = null;
  const maxAttempts = 3;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      resp = await fetch(url, {
        ...init,
        headers,
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal,
      });
      clearTimeout(timer);
      break;
    } catch (err) {
      clearTimeout(timer);
      lastNetErr = err;
      if (attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, attempt === 0 ? 600 : 1400));
      }
    }
  }

  if (!resp) {
    const errName = lastNetErr instanceof Error ? lastNetErr.name : '';
    const msg = lastNetErr instanceof Error ? lastNetErr.message : '';
    if (errName === 'AbortError') {
      throw new Error(
        'The request timed out while waiting for the server. Please check your connection and try again.'
      );
    }
    const serverUp = await checkServerReachable();
    if (serverUp) {
      throw new Error(
        'The upload or AI analysis connection was interrupted mid-request. Please tap Analyze Leaf Image again.'
      );
    }
    throw new Error(
      msg && msg !== 'Failed to fetch'
        ? msg
        : 'Unable to reach the KrishiMitra server. Please refresh the page or check your internet connection and try again.'
    );
  }

  const data = (await resp.json().catch(() => ({}))) as { error?: string } & T;
  if (!resp.ok) {
    throw new Error(data.error || `Request failed (${resp.status})`);
  }
  return data;
}

export const api = {
  getLocations: () => apiFetch<{ states: Record<string, string[]> }>('/api/locations'),

  register: (payload: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    state: string;
    district: string;
    village: string;
    preferredLanguage: LanguageCode;
  }) => apiFetch<{ token: string; user: FarmerUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (identifier: string, password: string) =>
    apiFetch<{ token: string; user: FarmerUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),

  forgotPassword: (identifier: string) =>
    apiFetch<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),

  getProfile: () => apiFetch<{ user: FarmerUser }>('/api/auth/profile'),

  updateProfile: (patch: Partial<FarmerUser>) =>
    apiFetch<{ user: FarmerUser }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),

  deleteProfile: () => apiFetch<{ message: string }>('/api/profile', { method: 'DELETE' }),

  getCrops: (params?: { q?: string; category?: string; season?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.category) qs.set('category', params.category);
    if (params?.season) qs.set('season', params.season);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{ crops: CropInfo[] }>(`/api/crops${suffix}`);
  },

  predictDiseaseFile: (formData: FormData) =>
    apiFetch<{ result: DiseaseScanResult; savedToHistory: boolean }>(
      '/api/disease/predict',
      {
        method: 'POST',
        body: formData,
      },
      40000
    ),

  predictDiseaseBase64: (payload: { cropName: string; imageBase64: string; language: LanguageCode }) =>
    apiFetch<{ result: DiseaseScanResult; savedToHistory: boolean }>(
      '/api/disease/predict',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      40000
    ),

  predictDiseaseSample: (payload: { cropName: string; sampleImageName: string; language: LanguageCode }) =>
    apiFetch<{ result: DiseaseScanResult; savedToHistory: boolean }>(
      '/api/disease/predict',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      40000
    ),

  getDiseaseHistory: () => apiFetch<{ scans: DiseaseScanResult[] }>('/api/disease/history'),

  deleteDiseaseScan: (scanId: string) =>
    apiFetch<{ deleted: boolean }>(`/api/disease/history/${encodeURIComponent(scanId)}`, {
      method: 'DELETE',
    }),

  getWeather: (location: string) =>
    apiFetch<WeatherPayload>(`/api/weather/current?location=${encodeURIComponent(location)}`),

  getCropRecommendations: (input: CropRecommendationInput & { language: LanguageCode }) =>
    apiFetch<{ record: CropRecommendationRecord; savedToHistory: boolean }>('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  getRecommendationHistory: () =>
    apiFetch<{ records: CropRecommendationRecord[] }>('/api/recommendations/history'),

  getMarketPrices: (filters: { state?: string; district?: string; crop?: string; mandi?: string }) => {
    const qs = new URLSearchParams();
    if (filters.state) qs.set('state', filters.state);
    if (filters.district) qs.set('district', filters.district);
    if (filters.crop) qs.set('crop', filters.crop);
    if (filters.mandi) qs.set('mandi', filters.mandi);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{
      records: MarketPriceRecord[];
      isLive: boolean;
      sourceNotice: string;
      highestMandi: MarketPriceRecord | null;
      lowestMandi: MarketPriceRecord | null;
      updatedAt: string;
    }>(`/api/market/prices${suffix}`);
  },

  getMarketTrends: (crop: string) =>
    apiFetch<{ cropName: string; isLive: boolean; series: MarketTrendPoint[] }>(
      `/api/market/trends?crop=${encodeURIComponent(crop)}`
    ),

  sendChat: (payload: { message: string; language: LanguageCode; guestHistory?: ChatMessageItem[] }) =>
    apiFetch<{ userMessage: ChatMessageItem; assistantMessage: ChatMessageItem; persisted: boolean }>(
      '/api/chat',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  getChatHistory: () => apiFetch<{ messages: ChatMessageItem[] }>('/api/chat/history'),

  clearChatHistory: () => apiFetch<{ cleared: boolean }>('/api/chat/history', { method: 'DELETE' }),
};
