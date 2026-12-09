import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../services/api.ts';
import type {
  CropRecommendationRecord,
  DiseaseScanResult,
  FarmerUser,
  LanguageCode,
  WeatherPayload,
} from '../types/index.ts';
import { TRANSLATIONS } from '../utils/i18n.ts';

interface AppContextValue {
  user: FarmerUser | null;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (typeof TRANSLATIONS)['en'];
  locationQuery: string;
  setLocationQuery: (loc: string) => void;
  weather: WeatherPayload | null;
  weatherLoading: boolean;
  weatherError: string | null;
  refreshWeather: (loc?: string) => Promise<void>;
  scanHistory: DiseaseScanResult[];
  recommendationHistory: CropRecommendationRecord[];
  refreshUserRecords: () => Promise<void>;
  loginUser: (token: string, user: FarmerUser) => void;
  logoutUser: () => void;
  updateUserProfile: (patch: Partial<FarmerUser>) => Promise<FarmerUser>;
  deleteAccount: () => Promise<void>;
  togglePreferredCrop: (cropName: string) => Promise<void>;
  krishiBotOpen: boolean;
  setKrishiBotOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FarmerUser | null>(null);
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [locationQuery, setLocationQuery] = useState<string>('Guntur');
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<DiseaseScanResult[]>([]);
  const [recommendationHistory, setRecommendationHistory] = useState<CropRecommendationRecord[]>([]);
  const [krishiBotOpen, setKrishiBotOpen] = useState<boolean>(false);

  const refreshWeather = useCallback(
    async (loc?: string) => {
      const target = (loc ?? locationQuery).trim() || 'Guntur';
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const data = await api.getWeather(target);
        setWeather(data);
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather data.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [locationQuery]
  );

  useEffect(() => {
    void refreshWeather(locationQuery);
  }, [locationQuery, refreshWeather]);

  const refreshUserRecords = useCallback(async () => {
    if (!user) {
      setScanHistory([]);
      setRecommendationHistory([]);
      return;
    }
    try {
      const [scansRes, recsRes] = await Promise.all([
        api.getDiseaseHistory(),
        api.getRecommendationHistory(),
      ]);
      setScanHistory(scansRes.scans);
      setRecommendationHistory(recsRes.records);
    } catch {
      // ignore background refresh error
    }
  }, [user]);

  useEffect(() => {
    void refreshUserRecords();
  }, [refreshUserRecords]);

  const loginUser = useCallback((token: string, nextUser: FarmerUser) => {
    setAuthToken(token);
    setUser(nextUser);
    setLanguageState(nextUser.preferredLanguage || 'en');
    if (nextUser.district) {
      setLocationQuery(nextUser.district);
    }
  }, []);

  const logoutUser = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setScanHistory([]);
    setRecommendationHistory([]);
  }, []);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      if (user) {
        void api
          .updateProfile({ preferredLanguage: lang })
          .then((res) => setUser(res.user))
          .catch(() => {});
      }
    },
    [user]
  );

  const updateUserProfile = useCallback(async (patch: Partial<FarmerUser>) => {
    const res = await api.updateProfile(patch);
    setUser(res.user);
    if (res.user.preferredLanguage) {
      setLanguageState(res.user.preferredLanguage);
    }
    if (res.user.district) {
      setLocationQuery(res.user.district);
    }
    return res.user;
  }, []);

  const deleteAccount = useCallback(async () => {
    await api.deleteProfile();
    logoutUser();
  }, [logoutUser]);

  const togglePreferredCrop = useCallback(
    async (cropName: string) => {
      if (!user) return;
      const exists = user.selectedCrops.includes(cropName);
      const next = exists
        ? user.selectedCrops.filter((c) => c !== cropName)
        : [...user.selectedCrops, cropName];
      await updateUserProfile({ selectedCrops: next });
    },
    [user, updateUserProfile]
  );

  const t = TRANSLATIONS[language];

  return (
    <AppContext.Provider
      value={{
        user,
        language,
        setLanguage,
        t,
        locationQuery,
        setLocationQuery,
        weather,
        weatherLoading,
        weatherError,
        refreshWeather,
        scanHistory,
        recommendationHistory,
        refreshUserRecords,
        loginUser,
        logoutUser,
        updateUserProfile,
        deleteAccount,
        togglePreferredCrop,
        krishiBotOpen,
        setKrishiBotOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
