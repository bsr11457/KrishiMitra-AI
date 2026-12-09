import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  CloudSun,
  Home,
  IndianRupee,
  Leaf,
  LogIn,
  MessageSquareText,
  Sparkles,
  Sprout,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { LANGUAGE_OPTIONS } from '../utils/i18n.ts';
import { KrishiBotWidget } from '../components/KrishiBotWidget.tsx';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/crops': 'Crops',
  '/disease': 'Disease Scan',
  '/weather': 'Weather',
  '/recommendations': 'Crop Advisor',
  '/market': 'Market Prices',
  '/profile': 'Profile',
  '/auth': 'Sign In',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, language, setLanguage, t, setKrishiBotOpen } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const currentScreenTitle = ROUTE_TITLES[location.pathname] || t.appName;

  const desktopNav = [
    { to: '/', label: t.nav.dashboard, icon: Home },
    { to: '/crops', label: t.nav.crops, icon: Sprout },
    { to: '/disease', label: t.nav.disease, icon: Camera },
    { to: '/weather', label: t.nav.weather, icon: CloudSun },
    { to: '/recommendations', label: t.nav.recommendations, icon: Sparkles },
    { to: '/market', label: t.nav.market, icon: IndianRupee },
    { to: '/profile', label: t.nav.profile, icon: User },
  ];

  const mobileTabs = [
    { to: '/', label: t.nav.dashboard, icon: Home },
    { to: '/crops', label: t.nav.crops, icon: Sprout },
    { to: '/disease', label: language === 'en' ? 'Scan' : t.nav.disease, icon: Camera },
    { to: '/weather', label: t.nav.weather, icon: CloudSun },
    { to: '/profile', label: t.nav.profile, icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF5] text-[#142419] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#E2E8DC] lg:bg-white lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center gap-3 border-b border-[#E2E8DC] px-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-[#142419] whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary Navigation">
          {desktopNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#166534] text-white'
                      : 'text-[#354B3C] hover:bg-[#F1F5EC] hover:text-[#142419]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#E2E8DC] p-4 space-y-3">
          <button
            type="button"
            onClick={() => setKrishiBotOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#166534]/25 bg-[#F1F5EC] px-4 py-2.5 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#E5EEDD] whitespace-nowrap"
          >
            <MessageSquareText className="h-4 w-4 shrink-0" />
            <span>{t.bot.name}</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-[#F8FAF5]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#166534]/12 font-display text-sm font-bold text-[#166534]">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#142419]">{user.name}</p>
                <p className="truncate text-xs text-[#4A5D50]">
                  {user.district}, {user.state}
                </p>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>{t.nav.login}</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-32 lg:pb-0">
        {/* Top Bar (3-Zone Contract) */}
        <header className="sticky top-0 z-30 flex h-[52px] lg:h-16 items-center justify-between gap-2 border-b border-[#E2E8DC] bg-[#F8FAF5]/95 px-3.5 backdrop-blur-md lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#166534] text-white lg:hidden"
              aria-label={t.appName}
            >
              <Leaf className="h-4 w-4" />
            </button>
            <h1 className="truncate font-display text-sm font-bold text-[#142419] sm:text-base lg:text-lg">
              {currentScreenTitle}
            </h1>
          </div>

          {/* Language Segmented Selector */}
          <div
            className="flex items-center gap-0.5 rounded-lg border border-[#DCE4D5] bg-white p-0.5 shrink-0"
            role="group"
            aria-label="Language Selector"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`rounded-md px-1.5 sm:px-2 py-1 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[28px] ${
                  language === opt.code
                    ? 'bg-[#166534] text-white'
                    : 'text-[#4A5D50] hover:text-[#142419]'
                }`}
              >
                {opt.native}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/disease')}
                className="rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
              >
                {t.nav.disease}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
              >
                {t.common.signIn}
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (5 tabs, <= 60px high, >= 44px touch targets) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 grid h-[60px] grid-cols-5 border-t border-[#DCE4D5] bg-white/95 backdrop-blur-md lg:hidden"
        aria-label="Mobile Navigation"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                `flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-[#166534] font-semibold' : 'text-[#5A6D60]'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate max-w-full">{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Floating KrishiBot Assistant */}
      <KrishiBotWidget />
    </div>
  );
}
