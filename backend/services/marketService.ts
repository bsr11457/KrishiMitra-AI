import { DEMO_MARKET_PRICES, buildDemoTrendSeries } from '../data/marketDemoData.ts';
import type { MarketPriceRecord, MarketTrendPoint } from '../../src/types/index.ts';

export interface MarketPricesResponse {
  records: MarketPriceRecord[];
  isLive: boolean;
  sourceNotice: string;
  highestMandi: MarketPriceRecord | null;
  lowestMandi: MarketPriceRecord | null;
  updatedAt: string;
}

export async function getMarketPrices(filters: {
  state?: string;
  district?: string;
  crop?: string;
  mandi?: string;
}): Promise<MarketPricesResponse> {
  const apiKey = process.env.DATA_GOV_API_KEY?.trim();

  if (apiKey) {
    try {
      const url = new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
      url.searchParams.set('api-key', apiKey);
      url.searchParams.set('format', 'json');
      url.searchParams.set('limit', '40');
      if (filters.state) url.searchParams.set('filters[state]', filters.state);
      if (filters.district) url.searchParams.set('filters[district]', filters.district);
      if (filters.crop) url.searchParams.set('filters[commodity]', filters.crop);

      const resp = await fetch(url.toString());
      if (resp.ok) {
        const json = (await resp.json()) as {
          records?: Array<{
            state: string;
            district: string;
            market: string;
            commodity: string;
            variety: string;
            arrival_date: string;
            min_price: string;
            max_price: string;
            modal_price: string;
          }>;
        };
        const liveRecords: MarketPriceRecord[] = (json.records ?? [])
          .filter((r) => !filters.mandi || r.market.toLowerCase().includes(filters.mandi.toLowerCase()))
          .map((r, i) => ({
            id: `agmarknet-${i}-${r.market}`,
            cropName: r.commodity,
            variety: r.variety || 'FAQ',
            state: r.state,
            district: r.district,
            mandi: r.market,
            minPrice: Number(r.min_price) || 0,
            maxPrice: Number(r.max_price) || 0,
            modalPrice: Number(r.modal_price) || 0,
            unit: '₹ / Quintal',
            priceDate: r.arrival_date,
            source: 'data.gov.in AGMARKNET (Live)',
            isLive: true,
          }));

        if (liveRecords.length > 0) {
          const sorted = [...liveRecords].sort((a, b) => b.modalPrice - a.modalPrice);
          return {
            records: liveRecords,
            isLive: true,
            sourceNotice: 'Live mandi data fetched from Government of India data.gov.in AGMARKNET feed.',
            highestMandi: sorted[0] ?? null,
            lowestMandi: sorted[sorted.length - 1] ?? null,
            updatedAt: new Date().toISOString(),
          };
        }
      }
    } catch (err) {
      console.warn('[MarketService] Live AGMARKNET fetch failed, falling back to demo reference:', err);
    }
  }

  let filtered = [...DEMO_MARKET_PRICES];
  if (filters.state) {
    filtered = filtered.filter((r) => r.state.toLowerCase() === filters.state!.toLowerCase());
  }
  if (filters.district) {
    filtered = filtered.filter((r) => r.district.toLowerCase() === filters.district!.toLowerCase());
  }
  if (filters.crop) {
    filtered = filtered.filter((r) => r.cropName.toLowerCase() === filters.crop!.toLowerCase());
  }
  if (filters.mandi) {
    filtered = filtered.filter((r) => r.mandi.toLowerCase().includes(filters.mandi!.toLowerCase()));
  }

  const sorted = [...filtered].sort((a, b) => b.modalPrice - a.modalPrice);
  return {
    records: filtered,
    isLive: false,
    sourceNotice:
      'Demo Reference Data — These are illustrative reference figures, not live today’s mandi rates. Add DATA_GOV_API_KEY in server secrets for live AGMARKNET feeds.',
    highestMandi: sorted[0] ?? null,
    lowestMandi: sorted[sorted.length - 1] ?? null,
    updatedAt: new Date().toISOString(),
  };
}

export async function getMarketTrends(cropName: string): Promise<{
  cropName: string;
  isLive: boolean;
  series: MarketTrendPoint[];
}> {
  const cleanCrop = cropName.trim() || 'Rice';
  const match = DEMO_MARKET_PRICES.find(
    (r) => r.cropName.toLowerCase() === cleanCrop.toLowerCase()
  );
  const baseModal = match?.modalPrice ?? 2500;
  return {
    cropName: match?.cropName ?? cleanCrop,
    isLive: false,
    series: buildDemoTrendSeries(cleanCrop, baseModal),
  };
}
