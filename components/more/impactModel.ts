/**
 * Impact estimate. Uses only figures from the project brief:
 *  - 18% loss baseline (MoM, 2023)
 *  - one hub routes about 750 t a year at QAR 2,000 a tonne (estimate), serving 30 farms
 *  - Processing grade priced 25% below Grade 1
 * Two inputs are illustrative defaults, not sourced: the Processing share of routed volume
 * (set by the visitor) and the food bank share of rescued volume.
 */

export type CropMix = "mixed" | "tomato" | "cucumber" | "zucchini";

export const LOSS_BASELINE = 0.18;
export const HUB_T_PER_YEAR = 750;
export const HUB_FARMS = 30;
export const PRICE_QAR_PER_KG = 2.0;
export const PROCESSING_DISCOUNT = 0.25;
export const FOOD_BANK_SHARE = 0.1;
export const KG_PER_MEAL = 0.4;

/** MoM 2023 annual loss value, QAR m. Used only to weight volume by crop, relative to the three-crop mean. */
const LOSS_VALUE_M = { tomato: 5.95, cucumber: 6.06, zucchini: 3.89 } as const;
const MEAN = (LOSS_VALUE_M.tomato + LOSS_VALUE_M.cucumber + LOSS_VALUE_M.zucchini) / 3;

export const cropFactor: Record<CropMix, number> = {
  mixed: 1,
  tomato: LOSS_VALUE_M.tomato / MEAN,
  cucumber: LOSS_VALUE_M.cucumber / MEAN,
  zucchini: LOSS_VALUE_M.zucchini / MEAN,
};

export type ImpactInput = { farms: number; crop: CropMix; weeks: number; processingShare: number };

export function weeklyRoutedKg(farms: number, crop: CropMix) {
  const perFarmPerYear = (HUB_T_PER_YEAR * 1000) / HUB_FARMS;
  return (perFarmPerYear * farms * cropFactor[crop]) / 52;
}

export function estimate({ farms, crop, weeks, processingShare }: ImpactInput) {
  const routed = weeklyRoutedKg(farms, crop) * weeks;
  const rescued = routed * LOSS_BASELINE;
  const processing = routed * processingShare;
  const foodBank = rescued * FOOD_BANK_SHARE;
  const blendedPrice = PRICE_QAR_PER_KG * (1 - processingShare * PROCESSING_DISCOUNT);
  const farmerQar = (rescued - foodBank) * blendedPrice;
  const meals = foodBank / KG_PER_MEAL;
  const series = Array.from({ length: weeks + 1 }, (_, w) => ({
    week: w,
    routed: weeklyRoutedKg(farms, crop) * w,
    rescued: weeklyRoutedKg(farms, crop) * w * LOSS_BASELINE,
  }));
  return { routed, rescued, processing, foodBank, farmerQar, meals, series };
}
