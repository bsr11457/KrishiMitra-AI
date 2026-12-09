import { CROPS_CATALOG } from '../data/cropsData.ts';
import type { CropInfo, CropRecommendationInput, RecommendedCropItem } from '../../src/types/index.ts';

function rangeScore(value: number, [min, max]: [number, number], tolerance: number): number {
  if (value >= min && value <= max) return 1;
  const dist = value < min ? min - value : value - max;
  return Math.max(0, 1 - dist / Math.max(1, tolerance));
}

export function scoreCropsAgronomically(input: CropRecommendationInput): RecommendedCropItem[] {
  const scored = CROPS_CATALOG.map((crop: CropInfo) => {
    const soilMatch = crop.soilTypes.some(
      (s) => s.toLowerCase() === input.soilType.toLowerCase()
    )
      ? 1
      : 0.45;

    const phScore = rangeScore(input.soilPH, crop.phRange, 1.8);
    const nScore = rangeScore(input.nitrogen, crop.optimalNPK.n, 60);
    const pScore = rangeScore(input.phosphorus, crop.optimalNPK.p, 40);
    const kScore = rangeScore(input.potassium, crop.optimalNPK.k, 40);
    const npkScore = (nScore + pScore + kScore) / 3;

    const tempScore = rangeScore(input.temperature, crop.tempRangeC, 12);
    const humScore = rangeScore(input.humidity, crop.humidityRange, 28);
    const rainScore = rangeScore(input.rainfall, crop.rainfallMm, 120);

    let waterScore = 0.7;
    if (input.availableWater === crop.waterLevel) waterScore = 1;
    else if (input.availableWater === 'High' && crop.waterLevel === 'Moderate') waterScore = 0.9;
    else if (input.availableWater === 'Low' && crop.waterLevel === 'High') waterScore = 0.2;
    else if (input.availableWater === 'Moderate' && crop.waterLevel === 'High') waterScore = 0.55;

    let seasonScore = 0.75;
    if (input.season === 'All Seasons' || crop.season === 'Annual') seasonScore = 0.9;
    else if (input.season === crop.season) seasonScore = 1;
    else seasonScore = 0.4;

    const weighted =
      soilMatch * 0.16 +
      phScore * 0.14 +
      npkScore * 0.16 +
      tempScore * 0.15 +
      humScore * 0.08 +
      rainScore * 0.11 +
      waterScore * 0.11 +
      seasonScore * 0.09;

    const suitabilityScore = Math.max(25, Math.min(97, Math.round(weighted * 100)));

    const soilReason =
      soilMatch === 1
        ? `${input.soilType} soil aligns well with ${crop.name} root requirements (optimal pH ${crop.phRange[0]}–${crop.phRange[1]}).`
        : `${crop.name} prefers ${crop.soilTypes.join(', ')} soils; careful organic amendment is advised for ${input.soilType} soil.`;

    return {
      cropId: crop.id,
      cropName: crop.name,
      suitabilityScore,
      expectedConditions: `${crop.tempRangeC[0]}–${crop.tempRangeC[1]}°C · ${crop.humidityRange[0]}–${crop.humidityRange[1]}% humidity · ${crop.season} season`,
      waterRequirements: crop.waterRequirements,
      soilSuitability: soilReason,
      growingDuration: crop.durationDays,
      cultivationTips: [
        crop.cultivationTip,
        `Watch closely for ${crop.commonDiseases.slice(0, 2).join(' and ')} during humid periods.`,
      ],
      cautionNote:
        suitabilityScore < 65
          ? 'Moderate match: consult your local Krishi Vigyan Kendra (KVK) before large-scale sowing.'
          : 'Confirm local seed variety suitability and soil moisture before sowing.',
    };
  });

  return scored.sort((a, b) => b.suitabilityScore - a.suitabilityScore).slice(0, 4);
}
