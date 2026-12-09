import type { WeatherAdvisory, WeatherForecastDay, WeatherPayload } from '../../src/types/index.ts';
import { dbRepo } from '../config/db.ts';

function mapWmoCodeToLabel(code: number): { label: string; code: string } {
  if (code === 0) return { label: 'Clear Sky', code: 'clear' };
  if (code <= 3) return { label: 'Partly Cloudy', code: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Fog / Mist', code: 'fog' };
  if (code >= 51 && code <= 67) return { label: 'Rain / Drizzle', code: 'rain' };
  if (code >= 80 && code <= 82) return { label: 'Rain Showers', code: 'rain' };
  if (code >= 95) return { label: 'Thunderstorm', code: 'storm' };
  return { label: 'Overcast', code: 'cloudy' };
}

function buildAgriAdvisories(
  tempC: number,
  humidity: number,
  windKmh: number,
  rainProb: number
): WeatherAdvisory[] {
  const advisories: WeatherAdvisory[] = [];

  if (rainProb >= 60) {
    advisories.push({
      title: 'Pause Irrigation & Foliar Sprays',
      level: 'warning',
      detail: `Rain probability is ${rainProb}%. Delay irrigation and avoid spraying nutrients or crop protection inputs so they do not wash off.`,
    });
  } else if (rainProb <= 25 && humidity < 65) {
    advisories.push({
      title: 'Favorable Irrigation Window',
      level: 'good',
      detail: 'Low rain chance ahead. Early morning or late afternoon irrigation will minimize evaporation loss.',
    });
  } else {
    advisories.push({
      title: 'Moderate Moisture Outlook',
      level: 'caution',
      detail: 'Check topsoil moisture before irrigating to avoid root waterlogging.',
    });
  }

  if (tempC >= 36) {
    advisories.push({
      title: 'Heat Stress Alert',
      level: 'warning',
      detail: `Temperature is ${tempC}°C. Apply light evening irrigation and organic mulching around vegetable crops to protect flowers and soil moisture.`,
    });
  } else if (tempC <= 12) {
    advisories.push({
      title: 'Cool Night Advisory',
      level: 'caution',
      detail: 'Cool temperatures may slow seedling growth; avoid late-night flooding on sensitive vegetable beds.',
    });
  } else {
    advisories.push({
      title: 'Suitable Temperature for Field Work',
      level: 'good',
      detail: `Current ${tempC}°C temperature supports routine weeding, earthing-up, and transplanting.`,
    });
  }

  if (windKmh > 20) {
    advisories.push({
      title: 'High Wind Speed for Spraying',
      level: 'warning',
      detail: `Wind at ${windKmh} km/h increases spray drift risk. Wait for calmer early-morning conditions.`,
    });
  } else if (humidity >= 80) {
    advisories.push({
      title: 'Fungal Disease Watch',
      level: 'caution',
      detail: `High humidity (${humidity}%) favors fungal blights and mildews. Inspect lower crop leaves closely.`,
    });
  } else {
    advisories.push({
      title: 'Calm Field Activity Conditions',
      level: 'good',
      detail: `Wind (${windKmh} km/h) and humidity (${humidity}%) are suitable for routine scouting and field operations.`,
    });
  }

  return advisories;
}

async function fetchFromOpenWeatherMap(query: string, apiKey: string): Promise<WeatherPayload> {
  const geoRes = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)},IN&limit=1&appid=${encodeURIComponent(apiKey)}`
  );
  if (!geoRes.ok) {
    throw new Error(`OpenWeatherMap geocoding error (${geoRes.status})`);
  }
  const geoList = (await geoRes.json()) as Array<{
    name: string;
    state?: string;
    country: string;
    lat: number;
    lon: number;
  }>;
  if (!geoList.length) {
    throw new Error(`No location found for "${query}". Try a nearby Indian district or city.`);
  }
  const loc = geoList[0];

  const [currRes, forecastRes] = await Promise.all([
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${loc.lat}&lon=${loc.lon}&units=metric&appid=${encodeURIComponent(apiKey)}`
    ),
    fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${loc.lat}&lon=${loc.lon}&units=metric&appid=${encodeURIComponent(apiKey)}`
    ),
  ]);

  if (!currRes.ok || !forecastRes.ok) {
    throw new Error('Unable to fetch live weather from OpenWeatherMap.');
  }

  const currData = (await currRes.json()) as {
    main: { temp: number; feels_like: number; humidity: number };
    wind: { speed: number };
    weather: Array<{ main: string; description: string }>;
  };
  const fcData = (await forecastRes.json()) as {
    list: Array<{
      dt_txt: string;
      main: { temp_min: number; temp_max: number; humidity: number };
      wind: { speed: number };
      pop?: number;
      rain?: { '3h'?: number };
      weather: Array<{ main: string }>;
    }>;
  };

  const dailyBuckets = new Map<
    string,
    {
      tempsMin: number[];
      tempsMax: number[];
      hums: number[];
      winds: number[];
      pops: number[];
      rainMm: number;
      cond: string;
    }
  >();

  for (const item of fcData.list) {
    const dateKey = item.dt_txt.split(' ')[0];
    const bucket = dailyBuckets.get(dateKey) ?? {
      tempsMin: [],
      tempsMax: [],
      hums: [],
      winds: [],
      pops: [],
      rainMm: 0,
      cond: item.weather[0]?.main || 'Clear',
    };
    bucket.tempsMin.push(item.main.temp_min);
    bucket.tempsMax.push(item.main.temp_max);
    bucket.hums.push(item.main.humidity);
    bucket.winds.push(item.wind.speed * 3.6);
    bucket.pops.push((item.pop ?? 0) * 100);
    bucket.rainMm += item.rain?.['3h'] ?? 0;
    dailyBuckets.set(dateKey, bucket);
  }

  const forecast: WeatherForecastDay[] = Array.from(dailyBuckets.entries())
    .slice(0, 7)
    .map(([date, b]) => ({
      date,
      dayName: new Date(`${date}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' }),
      tempMin: Math.round(Math.min(...b.tempsMin)),
      tempMax: Math.round(Math.max(...b.tempsMax)),
      humidity: Math.round(b.hums.reduce((s, x) => s + x, 0) / b.hums.length),
      windSpeedKmh: Math.round(Math.max(...b.winds)),
      rainProbability: Math.round(Math.max(...b.pops)),
      precipitationMm: Number(b.rainMm.toFixed(1)),
      condition: b.cond,
      conditionCode: b.cond.toLowerCase().includes('rain') ? 'rain' : 'clear',
    }));

  const currentTemp = Math.round(currData.main.temp);
  const currentHumidity = Math.round(currData.main.humidity);
  const currentWind = Math.round((currData.wind?.speed ?? 0) * 3.6);
  const todayRainProb = forecast[0]?.rainProbability ?? 0;

  const payload: WeatherPayload = {
    location: {
      name: loc.name,
      state: loc.state,
      country: loc.country,
      latitude: loc.lat,
      longitude: loc.lon,
    },
    current: {
      temperatureC: currentTemp,
      feelsLikeC: Math.round(currData.main.feels_like),
      humidity: currentHumidity,
      windSpeedKmh: currentWind,
      rainProbability: todayRainProb,
      condition: currData.weather[0]?.description || 'Clear',
      conditionCode: (currData.weather[0]?.main || 'clear').toLowerCase(),
    },
    forecast,
    advisories: buildAgriAdvisories(currentTemp, currentHumidity, currentWind, todayRainProb),
    source: 'OpenWeatherMap API (Live)',
    isLive: true,
    updatedAt: new Date().toISOString(),
  };

  await dbRepo.saveWeatherHistory(loc.name, payload).catch(() => {});
  return payload;
}

async function fetchFromOpenMeteo(query: string): Promise<WeatherPayload> {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
  );
  if (!geoRes.ok) {
    throw new Error(`Geocoding service unavailable (${geoRes.status}). Please retry.`);
  }
  const geoData = (await geoRes.json()) as {
    results?: Array<{
      name: string;
      admin1?: string;
      country: string;
      country_code?: string;
      latitude: number;
      longitude: number;
    }>;
  };
  const results = geoData.results ?? [];
  if (!results.length) {
    throw new Error(`Location "${query}" was not found. Please search an Indian town, district, or city.`);
  }
  const preferred = results.find((r) => r.country_code === 'IN') ?? results[0];

  const wxUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${preferred.latitude}&longitude=${preferred.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  const wxRes = await fetch(wxUrl);
  if (!wxRes.ok) {
    throw new Error(`Weather API unavailable (${wxRes.status}). Please retry.`);
  }
  const wx = (await wxRes.json()) as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      wind_speed_10m: number;
      weather_code: number;
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      precipitation_sum: number[];
      precipitation_probability_max: number[];
      wind_speed_10m_max: number[];
      relative_humidity_2m_mean?: number[];
    };
  };

  const currentMapped = mapWmoCodeToLabel(wx.current.weather_code);
  const currentTemp = Math.round(wx.current.temperature_2m);
  const currentHumidity = Math.round(wx.current.relative_humidity_2m);
  const currentWind = Math.round(wx.current.wind_speed_10m);
  const todayRainProb = Math.round(wx.daily.precipitation_probability_max[0] ?? 0);

  const forecast: WeatherForecastDay[] = wx.daily.time.map((date, idx) => {
    const cond = mapWmoCodeToLabel(wx.daily.weather_code[idx] ?? 0);
    return {
      date,
      dayName: new Date(`${date}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' }),
      tempMin: Math.round(wx.daily.temperature_2m_min[idx]),
      tempMax: Math.round(wx.daily.temperature_2m_max[idx]),
      humidity: Math.round(wx.daily.relative_humidity_2m_mean?.[idx] ?? currentHumidity),
      windSpeedKmh: Math.round(wx.daily.wind_speed_10m_max[idx] ?? currentWind),
      rainProbability: Math.round(wx.daily.precipitation_probability_max[idx] ?? 0),
      precipitationMm: Number((wx.daily.precipitation_sum[idx] ?? 0).toFixed(1)),
      condition: cond.label,
      conditionCode: cond.code,
    };
  });

  const payload: WeatherPayload = {
    location: {
      name: preferred.name,
      state: preferred.admin1,
      country: preferred.country,
      latitude: preferred.latitude,
      longitude: preferred.longitude,
    },
    current: {
      temperatureC: currentTemp,
      feelsLikeC: Math.round(wx.current.apparent_temperature),
      humidity: currentHumidity,
      windSpeedKmh: currentWind,
      rainProbability: todayRainProb,
      condition: currentMapped.label,
      conditionCode: currentMapped.code,
    },
    forecast,
    advisories: buildAgriAdvisories(currentTemp, currentHumidity, currentWind, todayRainProb),
    source: 'Open-Meteo Live Feed (OpenWeatherMap key not configured)',
    isLive: true,
    updatedAt: new Date().toISOString(),
  };

  await dbRepo.saveWeatherHistory(preferred.name, payload).catch(() => {});
  return payload;
}

export async function getWeatherForLocation(locationQuery: string): Promise<WeatherPayload> {
  const cleanQuery = locationQuery.trim() || 'Guntur';
  const owmKey = process.env.OPENWEATHER_API_KEY?.trim();

  if (owmKey) {
    return fetchFromOpenWeatherMap(cleanQuery, owmKey);
  }
  return fetchFromOpenMeteo(cleanQuery);
}
