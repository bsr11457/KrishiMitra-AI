import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  CloudSun,
  Droplets,
  IndianRupee,
  MapPin,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Wind,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function DashboardPage() {
  const {
    user,
    t,
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    scanHistory,
    setKrishiBotOpen,
  } = useApp();
  const navigate = useNavigate();

  const quickActions = [
    {
      title: t.dashboard.detectDisease,
      desc: t.dashboard.detectDiseaseDesc,
      icon: Camera,
      action: () => navigate('/disease'),
      accent: 'bg-[#166534] text-white',
    },
    {
      title: t.dashboard.cropAdvisor,
      desc: t.dashboard.cropAdvisorDesc,
      icon: Sparkles,
      action: () => navigate('/recommendations'),
      accent: 'bg-[#F1F5EC] text-[#166534]',
    },
    {
      title: t.dashboard.weatherForecast,
      desc: t.dashboard.weatherForecastDesc,
      icon: CloudSun,
      action: () => navigate('/weather'),
      accent: 'bg-[#F1F5EC] text-[#166534]',
    },
    {
      title: t.dashboard.marketPrices,
      desc: t.dashboard.marketPricesDesc,
      icon: IndianRupee,
      action: () => navigate('/market'),
      accent: 'bg-[#F1F5EC] text-[#166534]',
    },
    {
      title: t.dashboard.askAssistant,
      desc: t.dashboard.askAssistantDesc,
      icon: MessageSquareText,
      action: () => setKrishiBotOpen(true),
      accent: 'bg-[#FEF9C3] text-[#854D0E]',
    },
  ];

  const seasonalTips = [
    {
      season: 'Morning Field Check',
      tip: 'Inspect the undersides of lower leaves in vegetable plots early in the morning before dew evaporates.',
    },
    {
      season: 'Irrigation Timing',
      tip: 'Irrigate early morning or late afternoon to lower evaporation and avoid wet foliage overnight.',
    },
    {
      season: 'Soil Health',
      tip: 'Base fertilizer applications on a recent Soil Health Card report from your nearest agricultural center.',
    },
  ];

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Main Column */}
      <div className="space-y-7 xl:col-span-8">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[#DCE4D5] bg-[#142419]">
          <img
            src="/src/assets/images/hero_indian_farmland_1796812832339.jpg"
            alt="Lush Indian agricultural fields in morning sunlight"
            referrerPolicy="no-referrer"
            className="h-[250px] w-full object-cover sm:h-[280px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
          <div className="absolute inset-0 flex flex-col justify-between p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/90">
              <MapPin className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>
                {user
                  ? `${user.village ? `${user.village}, ` : ''}${user.district}, ${user.state}`
                  : weather
                  ? `${weather.location.name}${weather.location.state ? `, ${weather.location.state}` : ''}`
                  : 'India'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.tagline}</span>
            </div>

            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                {user ? `${t.dashboard.welcomeFarmer}, ${user.name}` : t.dashboard.welcomeGuest}
              </h2>
              <p className="mt-2 text-sm text-white/85">{t.dashboard.subtitle}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/disease')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-5 py-2.5 text-sm font-bold text-[#0F2415] transition-colors hover:bg-[#16A34A] hover:text-white whitespace-nowrap"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>{t.dashboard.detectDisease}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/market')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 whitespace-nowrap"
                >
                  <span>{t.dashboard.marketPrices}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#142419]">
              {t.dashboard.quickActionsTitle}
            </h3>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.action}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DCE4D5] bg-white p-5 text-left transition-colors hover:border-[#166534]/50 hover:bg-[#FAFDF7]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#6B7E70] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <div className="mt-4">
                    <h4 className="font-display text-sm font-bold text-[#142419]">{item.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A5D50]">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Disease Scans */}
        <section className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-bold text-[#142419]">
              {t.dashboard.recentScans}
            </h3>
            <button
              type="button"
              onClick={() => navigate('/disease')}
              className="text-xs font-semibold text-[#166534] hover:underline whitespace-nowrap"
            >
              {t.dashboard.scanFirstLeaf}
            </button>
          </div>

          {scanHistory.length === 0 ? (
            <div className="mt-4 rounded-xl bg-[#F8FAF5] p-5 text-sm text-[#4A5D50]">
              <p>{t.dashboard.noScansYet}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/disease')}
                  className="rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]"
                >
                  {t.dashboard.scanFirstLeaf}
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => navigate('/auth')}
                    className="rounded-xl border border-[#DCE4D5] bg-white px-4 py-2 text-xs font-semibold text-[#142419] hover:bg-[#F1F5EC]"
                  >
                    {t.common.signIn}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#E9EFE3]">
              {scanHistory.slice(0, 4).map((scan) => (
                <div
                  key={scan.scanId}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[#142419]">
                      {scan.predictedDisease}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4A5D50]">
                      {scan.cropName} · {scan.diseaseCategory} ·{' '}
                      {new Date(scan.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-[#166534]">
                    {scan.confidence}% conf.
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Seasonal Tips */}
        <section className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
          <h3 className="font-display text-base font-bold text-[#142419]">
            {t.dashboard.seasonalTips}
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {seasonalTips.map((item) => (
              <div key={item.season} className="rounded-xl bg-[#F8FAF5] p-4">
                <p className="text-xs font-bold text-[#166534]">{item.season}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#354B3C]">{item.tip}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Right Rail: Live Weather & Alerts */}
      <aside className="space-y-5 xl:col-span-4">
        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#142419]">
              {t.dashboard.weatherSnapshot}
            </h3>
            <button
              type="button"
              onClick={() => void refreshWeather()}
              aria-label="Refresh Weather"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE4D5] text-[#4A5D50] hover:bg-[#F1F5EC]"
            >
              <RefreshCw className={`h-4 w-4 ${weatherLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {weatherLoading && !weather ? (
            <div className="mt-5 space-y-3">
              <div className="h-12 w-32 animate-pulse rounded-xl bg-[#EEF3E8]" />
              <div className="h-20 w-full animate-pulse rounded-xl bg-[#EEF3E8]" />
            </div>
          ) : weatherError && !weather ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
              <p>{weatherError}</p>
              <button
                type="button"
                onClick={() => void refreshWeather()}
                className="mt-2 font-semibold underline"
              >
                {t.common.retry}
              </button>
            </div>
          ) : weather ? (
            <div className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-mono text-4xl font-semibold tabular-nums text-[#142419]">
                    {weather.current.temperatureC}°C
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#354B3C]">
                    {weather.current.condition} · {weather.location.name}
                  </p>
                </div>
                <CloudSun className="h-10 w-10 text-[#CA8A04]" />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#E9EFE3] pt-4 text-center">
                <div>
                  <Droplets className="mx-auto h-4 w-4 text-[#166534]" />
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#142419]">
                    {weather.current.humidity}%
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">{t.dashboard.humidity}</p>
                </div>
                <div>
                  <CloudSun className="mx-auto h-4 w-4 text-[#166534]" />
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#142419]">
                    {weather.current.rainProbability}%
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">{t.dashboard.rainChance}</p>
                </div>
                <div>
                  <Wind className="mx-auto h-4 w-4 text-[#166534]" />
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#142419]">
                    {weather.current.windSpeedKmh} km/h
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">{t.dashboard.wind}</p>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-[#5A6D60]">
                Source: {weather.source} · Updated{' '}
                {new Date(weather.updatedAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>

              <button
                type="button"
                onClick={() => navigate('/weather')}
                className="mt-4 w-full rounded-xl border border-[#DCE4D5] py-2.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#F1F5EC]"
              >
                View 7-Day Forecast
              </button>
            </div>
          ) : null}
        </div>

        {/* Field & Weather Alerts */}
        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
          <h3 className="font-display text-base font-bold text-[#142419]">
            {t.dashboard.alertsTitle}
          </h3>
          <div className="mt-4 space-y-3">
            {(weather?.advisories ?? []).map((adv) => (
              <div key={adv.title} className="rounded-xl bg-[#F8FAF5] p-3.5">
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
                  <p className="text-xs font-bold text-[#142419]">{adv.title}</p>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A5D50]">{adv.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
