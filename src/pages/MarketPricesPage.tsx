import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api.ts';
import type { MarketPriceRecord, MarketTrendPoint } from '../types/index.ts';

const CROPS = ['', 'Rice', 'Wheat', 'Cotton', 'Maize', 'Tomato', 'Onion', 'Chilli', 'Groundnut'];
const STATES = [
  '',
  'Andhra Pradesh',
  'Telangana',
  'Karnataka',
  'Maharashtra',
  'Punjab',
  'Haryana',
  'Madhya Pradesh',
  'Gujarat',
];

export function MarketPricesPage() {
  const [stateFilter, setStateFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [cropFilter, setCropFilter] = useState('');
  const [mandiFilter, setMandiFilter] = useState('');

  const [records, setRecords] = useState<MarketPriceRecord[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [sourceNotice, setSourceNotice] = useState('');
  const [highestMandi, setHighestMandi] = useState<MarketPriceRecord | null>(null);
  const [lowestMandi, setLowestMandi] = useState<MarketPriceRecord | null>(null);
  const [trendSeries, setTrendSeries] = useState<MarketTrendPoint[]>([]);
  const [trendCrop, setTrendCrop] = useState('Rice');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    void api
      .getMarketPrices({
        state: stateFilter || undefined,
        district: districtFilter || undefined,
        crop: cropFilter || undefined,
        mandi: mandiFilter || undefined,
      })
      .then((res) => {
        setRecords(res.records);
        setIsLive(res.isLive);
        setSourceNotice(res.sourceNotice);
        setHighestMandi(res.highestMandi);
        setLowestMandi(res.lowestMandi);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load mandi prices.'))
      .finally(() => setLoading(false));
  }, [stateFilter, districtFilter, cropFilter, mandiFilter]);

  useEffect(() => {
    const targetCrop = cropFilter || 'Rice';
    setTrendCrop(targetCrop);
    void api
      .getMarketTrends(targetCrop)
      .then((res) => setTrendSeries(res.series))
      .catch(() => {});
  }, [cropFilter]);

  return (
    <div className="space-y-6">
      {/* Honest Data Source Notice */}
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 text-xs leading-relaxed ${
          isLive
            ? 'border-[#166534]/30 bg-[#F1F5EC] text-[#142419]'
            : 'border-amber-200 bg-amber-50 text-amber-900'
        }`}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-bold">
            {isLive ? 'Live AGMARKNET Mandi Data' : 'Demo Reference Data (Not Live Daily Rates)'}
          </p>
          <p className="mt-0.5">{sourceNotice}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Crop</label>
            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            >
              {CROPS.map((c) => (
                <option key={c || 'all'} value={c}>
                  {c || 'All Crops'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">State</label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            >
              {STATES.map((st) => (
                <option key={st || 'all'} value={st}>
                  {st || 'All States'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">District</label>
            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder="e.g. Guntur, Kolar"
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#354B3C]">Mandi Name</label>
            <input
              type="text"
              value={mandiFilter}
              onChange={(e) => setMandiFilter(e.target.value)}
              placeholder="Search mandi..."
              className="h-10 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Highest & Lowest + Trend Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#166534]">
              <span>Highest Modal Mandi</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            {highestMandi ? (
              <div className="mt-3">
                <p className="font-mono text-2xl font-bold tabular-nums text-[#142419]">
                  ₹{highestMandi.modalPrice.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-[#4A5D50]">/ Quintal</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-[#142419]">{highestMandi.mandi}</p>
                <p className="text-xs text-[#4A5D50]">
                  {highestMandi.cropName} ({highestMandi.variety}) · {highestMandi.district},{' '}
                  {highestMandi.state}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#4A5D50]">No matching records.</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#CA8A04]">
              <span>Lowest Modal Mandi</span>
              <ArrowDownRight className="h-4 w-4" />
            </div>
            {lowestMandi ? (
              <div className="mt-3">
                <p className="font-mono text-2xl font-bold tabular-nums text-[#142419]">
                  ₹{lowestMandi.modalPrice.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-[#4A5D50]">/ Quintal</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-[#142419]">{lowestMandi.mandi}</p>
                <p className="text-xs text-[#4A5D50]">
                  {lowestMandi.cropName} ({lowestMandi.variety}) · {lowestMandi.district},{' '}
                  {lowestMandi.state}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#4A5D50]">No matching records.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#142419]">
                Price Trend Overview — {trendCrop}
              </h3>
              <p className="text-xs text-[#4A5D50]">
                {isLive ? 'Recent mandi trend (₹/Quintal)' : 'Illustrative reference trend (Demo)'}
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EFE3" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#4A5D50' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4A5D50' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="modalPrice"
                  name="Modal (₹)"
                  stroke="#166534"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="maxPrice"
                  name="Max (₹)"
                  stroke="#22C55E"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="minPrice"
                  name="Min (₹)"
                  stroke="#CA8A04"
                  strokeDasharray="4 4"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Price Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE4D5] bg-white">
        {error ? (
          <div className="p-6 text-sm text-red-700">{error}</div>
        ) : loading ? (
          <div className="p-6 text-sm text-[#4A5D50]">Loading mandi price table...</div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4A5D50]">
            No market records match your current filters. Try clearing State or Mandi filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8DC] bg-[#F8FAF5] text-xs font-semibold text-[#354B3C]">
                <tr>
                  <th className="px-4 py-3.5">Crop & Variety</th>
                  <th className="px-4 py-3.5">Mandi / District</th>
                  <th className="px-4 py-3.5 text-right">Min (₹/q)</th>
                  <th className="px-4 py-3.5 text-right">Max (₹/q)</th>
                  <th className="px-4 py-3.5 text-right">Modal (₹/q)</th>
                  <th className="px-4 py-3.5">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EFE3]">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAFDF7]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#142419]">{r.cropName}</p>
                      <p className="text-xs text-[#4A5D50]">{r.variety}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#142419]">{r.mandi}</p>
                      <p className="text-xs text-[#4A5D50]">
                        {r.district}, {r.state}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#354B3C]">
                      ₹{r.minPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#354B3C]">
                      ₹{r.maxPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#166534]">
                      ₹{r.modalPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4A5D50]">{r.priceDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
