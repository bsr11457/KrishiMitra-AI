import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Check, Droplets, Search, Sprout, X } from 'lucide-react';
import { CropVisual } from '../components/CropIllustration.tsx';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../services/api.ts';
import type { CropInfo } from '../types/index.ts';

const CATEGORIES = ['All', 'Cereals', 'Vegetables', 'Cash Crops', 'Oilseeds', 'Spices'];
const SEASONS = ['All', 'Kharif', 'Rabi', 'Annual'];

export function CropsPage() {
  const { user, language, togglePreferredCrop } = useApp();
  const navigate = useNavigate();

  const [crops, setCrops] = useState<CropInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [season, setSeason] = useState('All');
  const [activeCrop, setActiveCrop] = useState<CropInfo | null>(null);
  const [savingCrop, setSavingCrop] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    void api
      .getCrops()
      .then((res) => {
        setCrops(res.crops);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load crops.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = crops.filter((crop) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      crop.name.toLowerCase().includes(q) ||
      Object.values(crop.localNames).some((ln) => ln.toLowerCase().includes(q)) ||
      crop.commonDiseases.some((d) => d.toLowerCase().includes(q));
    const matchesCat = category === 'All' || crop.category === category;
    const matchesSeason = season === 'All' || crop.season === season;
    return matchesQuery && matchesCat && matchesSeason;
  });

  const handleToggleSave = async (cropName: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setSavingCrop(cropName);
    try {
      await togglePreferredCrop(cropName);
    } finally {
      setSavingCrop(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#142419]">Indian Crop Library</h2>
            <p className="text-xs text-[#4A5D50]">
              Explore soil, water, season profiles, and common diseases. Save preferred crops to your farmer profile.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E70]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search crops or diseases..."
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] pl-9 pr-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F1F5EC] p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  category === cat ? 'bg-white text-[#142419] shadow-xs' : 'text-[#4A5D50]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F1F5EC] p-1">
            {SEASONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  season === s ? 'bg-[#166534] text-white' : 'text-[#4A5D50]'
                }`}
              >
                {s === 'All' ? 'All Seasons' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl border border-[#DCE4D5] bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-10 text-center">
          <Sprout className="mx-auto h-9 w-9 text-[#4A5D50]" />
          <p className="mt-3 font-display text-base font-bold text-[#142419]">No matching crops</p>
          <p className="mt-1 text-sm text-[#4A5D50]">Try clearing the search query or season filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setSeason('All');
            }}
            className="mt-4 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((crop) => {
            const isSelected = user?.selectedCrops.includes(crop.name) ?? false;
            return (
              <article
                key={crop.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE4D5] bg-white transition-colors hover:border-[#166534]/50"
              >
                <button
                  type="button"
                  onClick={() => setActiveCrop(crop)}
                  className="text-left focus:outline-none"
                >
                  <CropVisual
                    name={crop.name}
                    imageUrl={crop.imageUrl}
                    accentColor={crop.accentColor}
                    season={crop.season}
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#142419]">
                          {crop.localNames[language] || crop.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#4A5D50]">
                          {crop.category} · {crop.season} · {crop.durationDays}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#354B3C] line-clamp-2">
                      {crop.soilRequirements}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#E9EFE3] pt-3.5">
                    <button
                      type="button"
                      onClick={() => setActiveCrop(crop)}
                      className="flex-1 rounded-xl border border-[#DCE4D5] py-2 text-xs font-semibold text-[#142419] hover:bg-[#F1F5EC]"
                    >
                      Crop Guide
                    </button>
                    <button
                      type="button"
                      disabled={savingCrop === crop.name}
                      onClick={() => void handleToggleSave(crop.name)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#166534] text-white'
                          : 'bg-[#F1F5EC] text-[#166534] hover:bg-[#E2ECDA]'
                      }`}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      <span>{isSelected ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Crop Detail Modal */}
      {activeCrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-label={`${activeCrop.name} Details`}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DCE4D5] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#142419]">
                  {activeCrop.localNames[language] || activeCrop.name}
                </h3>
                <p className="mt-1 text-xs text-[#4A5D50]">
                  {activeCrop.category} · {activeCrop.season} Season · {activeCrop.durationDays}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCrop(null)}
                aria-label="Close details"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4D5] text-[#4A5D50] hover:bg-[#F1F5EC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="rounded-xl bg-[#F8FAF5] p-4">
                <p className="text-xs font-bold text-[#166534]">Soil Requirements</p>
                <p className="mt-1 text-[#142419]">{activeCrop.soilRequirements}</p>
                <p className="mt-1 font-mono text-xs tabular-nums text-[#4A5D50]">
                  Optimal pH: {activeCrop.phRange[0]} – {activeCrop.phRange[1]}
                </p>
              </div>

              <div className="rounded-xl bg-[#F8FAF5] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#166534]">
                  <Droplets className="h-3.5 w-3.5" />
                  <span>Water Requirements ({activeCrop.waterLevel})</span>
                </div>
                <p className="mt-1 text-[#142419]">{activeCrop.waterRequirements}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#354B3C]">Common Diseases to Watch</p>
                <p className="mt-1.5 text-sm text-[#142419]">
                  {activeCrop.commonDiseases.join(' · ')}
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE4D5] p-4">
                <p className="text-xs font-bold text-[#166534]">Field Cultivation Tip</p>
                <p className="mt-1 text-sm text-[#354B3C]">{activeCrop.cultivationTip}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const name = activeCrop.name;
                  setActiveCrop(null);
                  navigate(`/disease?crop=${encodeURIComponent(name)}`);
                }}
                className="rounded-xl border border-[#DCE4D5] px-4 py-2.5 text-xs font-semibold text-[#142419] hover:bg-[#F1F5EC]"
              >
                Scan {activeCrop.name} Leaf
              </button>
              <button
                type="button"
                onClick={() => void handleToggleSave(activeCrop.name)}
                className="rounded-xl bg-[#166534] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                {user?.selectedCrops.includes(activeCrop.name)
                  ? 'Remove from My Crops'
                  : user
                  ? 'Save to My Crops'
                  : 'Sign In to Save Crop'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
