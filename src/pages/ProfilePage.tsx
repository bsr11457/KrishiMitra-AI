import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Phone, Save, Trash2, User } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../services/api.ts';
import type { LanguageCode } from '../types/index.ts';
import { LANGUAGE_OPTIONS } from '../utils/i18n.ts';

export function ProfilePage() {
  const {
    user,
    scanHistory,
    recommendationHistory,
    updateUserProfile,
    logoutUser,
    deleteAccount,
    refreshUserRecords,
  } = useApp();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [stateName, setStateName] = useState(user?.state || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [village, setVillage] = useState(user?.village || '');
  const [prefLang, setPrefLang] = useState<LanguageCode>(user?.preferredLanguage || 'en');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setMobile(user.mobile);
      setStateName(user.state);
      setDistrict(user.district);
      setVillage(user.village);
      setPrefLang(user.preferredLanguage);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#DCE4D5] bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5EC] text-[#166534]">
          <User className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-[#142419]">
          Sign In to Manage Your Farmer Profile
        </h2>
        <p className="mt-2 text-sm text-[#4A5D50]">
          Create a free farmer account to save disease scan reports, store crop recommendations,
          and sync your village preferences across sessions.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="rounded-xl bg-[#166534] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            Login / Register Farmer
          </button>
          <button
            type="button"
            onClick={() => navigate('/disease')}
            className="rounded-xl border border-[#DCE4D5] px-5 py-2.5 text-sm font-semibold text-[#142419] hover:bg-[#F8FAF5]"
          >
            Continue Guest Screening
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateUserProfile({
        name,
        mobile,
        state: stateName,
        district,
        village,
        preferredLanguage: prefLang,
      });
      setMessage('Farmer profile updated successfully.');
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    await api.deleteDiseaseScan(scanId).catch(() => {});
    await refreshUserRecords();
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    navigate('/auth');
  };

  return (
    <div className="space-y-6">
      {/* Farmer Header Card */}
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#166534] font-display text-2xl font-bold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#142419]">{user.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A5D50]">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {user.mobile}
                </span>
                <span aria-hidden="true">·</span>
                <span>{user.email}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.village ? `${user.village}, ` : ''}
                  {user.district}, {user.state}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#166534] font-medium">
                Saved Crops: {user.selectedCrops.length ? user.selectedCrops.join(', ') : 'None yet'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded-xl border border-[#DCE4D5] px-4 py-2 text-xs font-semibold text-[#142419] hover:bg-[#F1F5EC]"
            >
              {editing ? 'Cancel Edit' : 'Edit Profile'}
            </button>
            <button
              type="button"
              onClick={() => {
                logoutUser();
                navigate('/auth');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F1F5EC] px-4 py-2 text-xs font-semibold text-[#142419] hover:bg-[#E2ECDA]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-xl bg-[#F1F5EC] px-4 py-2.5 text-xs font-medium text-[#166534]">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid gap-4 border-t border-[#E9EFE3] pt-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Mobile</label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#354B3C]">
                Preferred Language
              </label>
              <select
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 text-sm"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.native})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#354B3C]">State</label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#354B3C]">District</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Village</label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Saved Disease Reports & Crop Recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#142419]">
              Saved Disease Reports ({scanHistory.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('/disease')}
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              New Scan
            </button>
          </div>
          {scanHistory.length === 0 ? (
            <p className="mt-4 text-sm text-[#4A5D50]">
              No saved plant scans yet. Analyze a leaf photo while signed in to build your history.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E9EFE3]">
              {scanHistory.map((scan) => (
                <div key={scan.scanId} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#142419]">{scan.predictedDisease}</p>
                    <p className="text-xs text-[#4A5D50]">
                      {scan.cropName} · {scan.confidence}% conf. ·{' '}
                      {new Date(scan.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteScan(scan.scanId)}
                    aria-label="Delete scan report"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5A6D60] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#DCE4D5] bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#142419]">
              Saved Crop Recommendations ({recommendationHistory.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('/recommendations')}
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              Run Advisor
            </button>
          </div>
          {recommendationHistory.length === 0 ? (
            <p className="mt-4 text-sm text-[#4A5D50]">
              No saved crop recommendations yet. Run the AI Crop Advisor to save plans here.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E9EFE3]">
              {recommendationHistory.map((rec) => (
                <div key={rec.recommendationId} className="py-3">
                  <p className="text-sm font-semibold text-[#142419]">
                    Top Picks: {rec.recommendedCrops.slice(0, 3).map((c) => c.cropName).join(', ')}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5D50]">
                    {rec.input.soilType} (pH {rec.input.soilPH}) · {rec.input.season} ·{' '}
                    {new Date(rec.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Delete Account */}
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-sm font-bold text-red-700">Delete Farmer Account</h3>
            <p className="mt-0.5 text-xs text-[#4A5D50]">
              Permanently remove your profile, saved disease scans, recommendations, and chat history.
            </p>
          </div>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-[#DCE4D5] px-4 py-2 text-xs font-semibold text-[#354B3C]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteAccount()}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Confirm Permanent Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
