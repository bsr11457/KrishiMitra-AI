import React, { useState } from 'react';
import { CloudSun, Droplets, Loader2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../services/api.ts';
import type { CropRecommendationInput, CropRecommendationRecord } from '../types/index.ts';

const SOIL_TYPES = ['Loamy', 'Clay Loam', 'Sandy Loam', 'Black', 'Red', 'Alluvial', 'Clay'];
const SEASONS: CropRecommendationInput['season'][] = ['Kharif', 'Rabi', 'Zaid', 'All Seasons'];
const WATER_LEVELS: CropRecommendationInput['availableWater'][] = ['Low', 'Moderate', 'High'];

export function RecommendationsPage() {
  const { user, language, weather, locationQuery, refreshUserRecords } = useApp();

  const [form, setForm] = useState<CropRecommendationInput>({
    soilType: 'Loamy',
    soilPH: 6.5,
    nitrogen: 85,
    phosphorus: 45,
    potassium: 45,
    temperature: weather?.current.temperatureC ?? 28,
    humidity: weather?.current.humidity ?? 68,
    rainfall: 120,
    availableWater: 'Moderate',
    location: user ? `${user.district}, ${user.state}` : locationQuery,
    season: 'Kharif',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CropRecommendationRecord | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const syncWeatherToForm = () => {
    if (!weather) return;
    setForm((prev) => ({
      ...prev,
      temperature: weather.current.temperatureC,
      humidity: weather.current.humidity,
      location: `${weather.location.name}${weather.location.state ? `, ${weather.location.state}` : ''}`,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = await api.getCropRecommendations({ ...form, language });
      setResult(res.record);
      setSavedNotice(res.savedToHistory);
      if (res.savedToHistory) {
        void refreshUserRecords();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DCE4D5] bg-white p-6 space-y-4 lg:col-span-5"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#142419]">AI Crop Advisor</h2>
            <p className="mt-1 text-xs text-[#4A5D50]">
              Enter your Soil Health Card values and local conditions for suitability scoring.
            </p>
          </div>
          {weather && (
            <button
              type="button"
              onClick={syncWeatherToForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F1F5EC] px-3 py-2 text-[11px] font-semibold text-[#166534] hover:bg-[#E2ECDA] shrink-0"
            >
              <CloudSun className="h-3.5 w-3.5" />
              <span>Use Live Weather</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="District, State"
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Soil Type</label>
            <select
              value={form.soilType}
              onChange={(e) => setForm({ ...form, soilType: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Growing Season</label>
            <select
              value={form.season}
              onChange={(e) =>
                setForm({ ...form, season: e.target.value as CropRecommendationInput['season'] })
              }
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            >
              {SEASONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Soil pH (3.5–9.5)</label>
            <input
              type="number"
              step="0.1"
              min={3.5}
              max={9.5}
              value={form.soilPH}
              onChange={(e) => setForm({ ...form, soilPH: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Available Water</label>
            <select
              value={form.availableWater}
              onChange={(e) =>
                setForm({
                  ...form,
                  availableWater: e.target.value as CropRecommendationInput['availableWater'],
                })
              }
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            >
              {WATER_LEVELS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Nitrogen (kg/ha)</label>
            <input
              type="number"
              min={0}
              max={300}
              value={form.nitrogen}
              onChange={(e) => setForm({ ...form, nitrogen: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">
              Phosphorus (kg/ha)
            </label>
            <input
              type="number"
              min={0}
              max={200}
              value={form.phosphorus}
              onChange={(e) => setForm({ ...form, phosphorus: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Potassium (kg/ha)</label>
            <input
              type="number"
              min={0}
              max={250}
              value={form.potassium}
              onChange={(e) => setForm({ ...form, potassium: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Temp (°C)</label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Humidity (%)</label>
            <input
              type="number"
              min={5}
              max={100}
              value={form.humidity}
              onChange={(e) => setForm({ ...form, humidity: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">
              Seasonal Rain (mm)
            </label>
            <input
              type="number"
              min={0}
              max={600}
              value={form.rainfall}
              onChange={(e) => setForm({ ...form, rainfall: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 font-mono text-sm tabular-nums focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#166534] text-sm font-bold text-white transition-colors hover:bg-[#14532D] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Evaluating Crop Suitability...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Get Crop Recommendations</span>
            </>
          )}
        </button>
      </form>

      {/* Recommendations Output */}
      <div className="lg:col-span-7 space-y-5">
        {!result && !loading ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#DCE4D5] bg-white p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5EC] text-[#166534]">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#142419]">
              Agronomic Crop Suitability Engine
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4A5D50]">
              Submit your soil type, pH, NPK figures, and seasonal water profile to receive at least
              three ranked Indian crop options with localized cultivation guidance.
            </p>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-40 animate-pulse rounded-2xl border border-[#DCE4D5] bg-white" />
            ))}
          </div>
        ) : result ? (
          <>
            <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#142419]">
                  Top Matched Crops for {result.input.location || 'Your Farm'}
                </h3>
                {savedNotice && (
                  <span className="text-xs font-semibold text-[#166534]">Saved to Profile</span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#354B3C]">
                {result.explanationSummary}
              </p>
              <p className="mt-3 rounded-xl bg-[#F8FAF5] px-3.5 py-2.5 text-xs text-[#4A5D50]">
                {result.disclaimer}
              </p>
            </div>

            <div className="space-y-4">
              {result.recommendedCrops.map((crop, index) => (
                <article
                  key={crop.cropId}
                  className="rounded-2xl border border-[#DCE4D5] bg-white p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#4A5D50]">
                        Rank 0{index + 1} · {crop.growingDuration}
                      </p>
                      <h4 className="mt-0.5 font-display text-xl font-bold text-[#142419]">
                        {crop.cropName}
                      </h4>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] font-medium text-[#4A5D50]">Suitability Score</p>
                      <p className="font-mono text-2xl font-bold tabular-nums text-[#166534]">
                        {crop.suitabilityScore}%
                      </p>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF3E8]">
                    <div
                      className="h-full rounded-full bg-[#166534]"
                      style={{ width: `${crop.suitabilityScore}%` }}
                    />
                  </div>

                  <div className="grid gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-xl bg-[#F8FAF5] p-3.5">
                      <p className="font-bold text-[#166534]">Soil & Expected Conditions</p>
                      <p className="mt-1 text-[#354B3C]">{crop.soilSuitability}</p>
                      <p className="mt-1 text-[#4A5D50]">{crop.expectedConditions}</p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAF5] p-3.5">
                      <div className="flex items-center gap-1.5 font-bold text-[#166534]">
                        <Droplets className="h-3.5 w-3.5" />
                        <span>Water Requirements</span>
                      </div>
                      <p className="mt-1 text-[#354B3C]">{crop.waterRequirements}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#142419]">Important Cultivation Tips</p>
                    <ul className="mt-1.5 space-y-1 text-xs text-[#354B3C]">
                      {crop.cultivationTips.map((tip) => (
                        <li key={tip}>• {tip}</li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[11px] text-[#5A6D60]">{crop.cautionNote}</p>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
