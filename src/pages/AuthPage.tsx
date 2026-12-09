import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Camera, Leaf, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../services/api.ts';
import type { LanguageCode } from '../types/index.ts';
import { LANGUAGE_OPTIONS } from '../utils/i18n.ts';

export function AuthPage() {
  const { loginUser, language, t } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [statesMap, setStatesMap] = useState<Record<string, string[]>>({
    'Andhra Pradesh': ['Guntur', 'Krishna', 'Kurnool'],
    Telangana: ['Warangal', 'Nizamabad', 'Karimnagar'],
    Karnataka: ['Kolar', 'Davangere', 'Haveri'],
    Maharashtra: ['Nashik', 'Pune', 'Nagpur'],
  });

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('Guntur');
  const [village, setVillage] = useState('');
  const [prefLang, setPrefLang] = useState<LanguageCode>(language);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    void api
      .getLocations()
      .then((res) => {
        setStatesMap(res.states);
        const firstState = Object.keys(res.states)[0];
        if (firstState) {
          setStateName(firstState);
          setDistrict(res.states[firstState]?.[0] || '');
        }
      })
      .catch(() => {});
  }, []);

  const districts = statesMap[stateName] || [];

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const nextDistricts = statesMap[nextState] || [];
    setDistrict(nextDistricts[0] || '');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      const res = await api.login(identifier, password);
      loginUser(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      const res = await api.register({
        name,
        email,
        mobile,
        password: regPassword,
        state: stateName,
        district,
        village,
        preferredLanguage: prefLang,
      });
      loginUser(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      const res = await api.forgotPassword(identifier);
      setInfoMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recovery request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-8 py-4 lg:grid-cols-12 lg:items-stretch">
      {/* Left Brand Story Panel */}
      <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE4D5] bg-[#166534] p-7 text-white lg:col-span-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Leaf className="h-5 w-5 text-[#EAB308]" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">{t.appName}</span>
          </div>

          <h2 className="mt-7 font-display text-2xl font-bold leading-snug sm:text-3xl">
            Smart Farming, Better Harvests.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/85">
            Create your farmer account to save plant disease reports, track field recommendations,
            and receive local weather alerts in English, Hindi, Telugu, or Kannada.
          </p>
        </div>

        <div className="mt-8 space-y-4 border-t border-white/15 pt-6">
          <p className="text-xs font-medium text-white/80">
            Need quick leaf screening without signing in?
          </p>
          <button
            type="button"
            onClick={() => navigate('/disease')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EAB308] px-4 py-3 text-sm font-bold text-[#142419] transition-colors hover:bg-[#CA8A04] hover:text-white"
          >
            <Camera className="h-4 w-4 shrink-0" />
            <span>Try Plant Disease Screening</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6 sm:p-8 lg:col-span-7">
        <div className="flex items-center gap-1 rounded-xl bg-[#F1F5EC] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
              setInfoMessage(null);
            }}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              mode === 'login' ? 'bg-white text-[#142419] shadow-xs' : 'text-[#4A5D50]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
              setInfoMessage(null);
            }}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              mode === 'register' ? 'bg-white text-[#142419] shadow-xs' : 'text-[#4A5D50]'
            }`}
          >
            Register Farmer
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {infoMessage && (
          <div className="mt-4 rounded-xl border border-[#166534]/25 bg-[#F1F5EC] px-4 py-3 text-sm text-[#166534]">
            {infoMessage}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">
                Email or Mobile Number
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6B7E70]" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="farmer@example.com or 9876543210"
                  className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-10 pr-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6B7E70]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-10 pr-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError(null);
                  setInfoMessage(null);
                }}
                className="text-xs font-semibold text-[#166534] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-[#166534] text-sm font-semibold text-white transition-colors hover:bg-[#14532D] disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Login to KrishiMitra AI'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <p className="text-sm text-[#4A5D50]">
              Enter your registered email or mobile number to recover access.
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">
                Email or Mobile Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Registered email or mobile"
                className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="h-11 flex-1 rounded-xl bg-[#166534] text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-50"
              >
                {submitting ? 'Checking...' : 'Request Recovery'}
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="h-11 rounded-xl border border-[#DCE4D5] px-4 text-sm font-semibold text-[#354B3C] hover:bg-[#F1F5EC]"
              >
                Back
              </button>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">Full Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6B7E70]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ramesh Reddy"
                  className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-10 pr-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">Mobile Number</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6B7E70]" />
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-10 pr-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6B7E70]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ramesh@example.com"
                  className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-10 pr-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">State</label>
              <select
                value={stateName}
                onChange={(e) => handleStateChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                {Object.keys(statesMap).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">Village</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6B7E70]" />
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="Pedakakani"
                  className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-10 pr-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">
                Preferred Language
              </label>
              <select
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.native})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">
                Password (min. 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create a secure password"
                className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-4 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-xl bg-[#166534] text-sm font-semibold text-white transition-colors hover:bg-[#14532D] disabled:opacity-50"
              >
                {submitting ? 'Creating Account...' : 'Create Farmer Account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
