import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  RefreshCw,
  Search,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext.tsx';

const QUICK_LOCATIONS = ['Guntur', 'Warangal', 'Kolar', 'Nashik', 'Ludhiana', 'Indore'];

export function WeatherPage() {
  const { locationQuery, setLocationQuery, weather, weatherLoading, weatherError, refreshWeather, t } =
    useApp();
  const [searchInput, setSearchInput] = useState(locationQuery);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setLocationQuery(searchInput.trim());
  };

  return (
    <div className="space-y-6">
      {/* Location Search Bar */}
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#142419]">
              Agricultural Weather & Advisories
            </h2>
            <p className="text-xs text-[#4A5D50]">
              Search any Indian village, district, or city for live conditions and 7-day field planning.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex w-full gap-2 lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E70]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search village, district, or city..."
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-9 pr-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-10 rounded-xl bg-[#166534] px-4 text-xs font-semibold text-white hover:bg-[#14532D] whitespace-nowrap"
            >
              Check Weather
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#4A5D50]">Quick hubs:</span>
          {QUICK_LOCATIONS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setSearchInput(city);
                setLocationQuery(city);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                locationQuery.toLowerCase() === city.toLowerCase()
                  ? 'bg-[#166534] text-white'
                  : 'bg-[#F1F5EC] text-[#354B3C] hover:bg-[#E2ECDA]'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {weatherLoading && !weather ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-64 animate-pulse rounded-2xl border border-[#DCE4D5] bg-white lg:col-span-5" />
          <div className="h-64 animate-pulse rounded-2xl border border-[#DCE4D5] bg-white lg:col-span-7" />
        </div>
      ) : weatherError && !weather ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          <p className="font-semibold">Live weather data unavailable</p>
          <p className="mt-1 text-xs">{weatherError}</p>
          <button
            type="button"
            onClick={() => void refreshWeather()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.common.retry}</span>
          </button>
        </div>
      ) : weather ? (
        <>
          {/* Source & Updated Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE4D5] bg-white px-4 py-3 text-xs text-[#4A5D50]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#166534]" />
              <span className="font-semibold text-[#142419]">
                {weather.location.name}
                {weather.location.state ? `, ${weather.location.state}` : ''} ({weather.location.country})
              </span>
              <span aria-hidden="true">·</span>
              <span>Source: {weather.source}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums">
                Updated: {new Date(weather.updatedAt).toLocaleString('en-IN')}
              </span>
              <button
                type="button"
                onClick={() => void refreshWeather()}
                className="inline-flex items-center gap-1 font-semibold text-[#166534] hover:underline"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {weatherError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              Latest refresh failed ({weatherError}). Showing last retrieved observation.
            </div>
          )}

          {/* Current Metrics + Chart */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6 lg:col-span-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-[#4A5D50]">Current Conditions</p>
                  <p className="mt-1 font-mono text-5xl font-bold tabular-nums text-[#142419]">
                    {weather.current.temperatureC}°C
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#354B3C]">
                    {weather.current.condition} · Feels like {weather.current.feelsLikeC}°C
                  </p>
                </div>
                <CloudSun className="h-12 w-12 text-[#CA8A04]" />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#E9EFE3] pt-5">
                <div className="rounded-xl bg-[#F8FAF5] p-3">
                  <Droplets className="h-4 w-4 text-[#166534]" />
                  <p className="mt-1.5 font-mono text-lg font-bold tabular-nums text-[#142419]">
                    {weather.current.humidity}%
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">Humidity</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF5] p-3">
                  <CloudRain className="h-4 w-4 text-[#166534]" />
                  <p className="mt-1.5 font-mono text-lg font-bold tabular-nums text-[#142419]">
                    {weather.current.rainProbability}%
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">Rain Prob.</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF5] p-3">
                  <Wind className="h-4 w-4 text-[#166534]" />
                  <p className="mt-1.5 font-mono text-lg font-bold tabular-nums text-[#142419]">
                    {weather.current.windSpeedKmh}
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">Wind km/h</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#142419]">
                  7-Day Temperature & Rain Probability
                </h3>
                <span className="text-xs text-[#4A5D50]">Max °C / Rain %</span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weather.forecast}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EFE3" />
                    <XAxis dataKey="dayName" tick={{ fontSize: 12, fill: '#4A5D50' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#4A5D50' }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="tempMax"
                      name="Max Temp (°C)"
                      stroke="#166534"
                      fill="#22C55E"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="rainProbability"
                      name="Rain Prob (%)"
                      stroke="#CA8A04"
                      fill="#EAB308"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast Strip */}
          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
            <h3 className="font-display text-base font-bold text-[#142419]">7-Day Daily Outlook</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {weather.forecast.map((day) => (
                <div
                  key={day.date}
                  className="rounded-xl border border-[#E9EFE3] bg-[#F8FAF5] p-3.5 text-center"
                >
                  <p className="font-display text-xs font-bold text-[#142419]">{day.dayName}</p>
                  <p className="text-[11px] text-[#5A6D60]">{day.date.slice(5)}</p>
                  <p className="mt-2 text-xs font-medium text-[#354B3C] truncate">{day.condition}</p>
                  <div className="mt-2 flex items-center justify-center gap-1 font-mono text-sm font-bold tabular-nums text-[#142419]">
                    <Thermometer className="h-3.5 w-3.5 text-[#166534]" />
                    <span>
                      {day.tempMax}°/{day.tempMin}°
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[#4A5D50]">
                    Rain {day.rainProbability}% · {day.precipitationMm}mm
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Agricultural Weather Advisories */}
          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
            <h3 className="font-display text-base font-bold text-[#142419]">
              Agricultural Weather Recommendations
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {weather.advisories.map((adv) => (
                <div key={adv.title} className="rounded-xl bg-[#F8FAF5] p-4">
                  <div className="flex items-center gap-2">
                    {adv.level === 'good' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#166534]" />
                    ) : (
                      <AlertTriangle
                        className={`h-4 w-4 shrink-0 ${
                          adv.level === 'warning' ? 'text-red-600' : 'text-[#CA8A04]'
                        }`}
                      />
                    )}
                    <h4 className="font-display text-sm font-bold text-[#142419]">{adv.title}</h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#354B3C]">{adv.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
