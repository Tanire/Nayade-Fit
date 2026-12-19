import { ACTIVITY_LEVELS, getTodayIso } from '../config.js';

/**
 * Calculates exact age in years and months between birthDate and refDate.
 */
export function calculateExactAge(birthDateIso, refDateIso = getTodayIso()) {
  if (!birthDateIso) {
    return { years: 0, months: 0, decimalYears: 0, label: 'Sin fecha' };
  }

  const [by, bm, bd] = birthDateIso.split('-').map(Number);
  const [ry, rm, rd] = refDateIso.split('-').map(Number);

  let years = ry - by;
  let months = rm - bm;

  if (rd < bd) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  years = Math.max(0, years);
  months = Math.max(0, months);

  const decimalYears = Number((years + months / 12).toFixed(2));
  const yearTxt = years === 1 ? '1 año' : `${years} años`;
  const monthTxt = months === 1 ? '1 mes' : `${months} meses`;
  const label = months > 0 ? `${yearTxt} y ${monthTxt}` : yearTxt;

  return { years, months, decimalYears, label };
}

/**
 * BMI = weight (kg) / height (m)^2
 */
export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

/**
 * Pediatric BMR (Schofield weight + height equation, WHO/FAO/UNU) and estimated Daily Energy Expenditure.
 * Strictly orientative for family tracking.
 */
export function calculateBmrAndTdee({ weightKg, heightCm, ageYears, sex = 'female', activityLevel = 'moderate' }) {
  if (!weightKg || !heightCm) {
    return { bmr: null, tdee: null, activityLabel: '—' };
  }

  let bmr;
  if (sex === 'male') {
    if (ageYears < 3) {
      bmr = 0.167 * weightKg + 15.174 * heightCm - 617.6;
    } else if (ageYears < 10) {
      bmr = 19.59 * weightKg + 1.303 * heightCm + 414.9;
    } else {
      bmr = 16.25 * weightKg + 1.372 * heightCm + 515.5;
    }
  } else {
    // Female (default for Nayade)
    if (ageYears < 3) {
      bmr = 16.252 * weightKg + 10.232 * heightCm - 413.5;
    } else if (ageYears < 10) {
      bmr = 16.969 * weightKg + 1.618 * heightCm + 371.2;
    } else {
      bmr = 8.365 * weightKg + 4.65 * heightCm + 200.0;
    }
  }

  const activity = ACTIVITY_LEVELS.find((a) => a.key === activityLevel) || ACTIVITY_LEVELS[2];
  const roundedBmr = Math.round(bmr);
  const roundedTdee = Math.round(bmr * activity.factor);

  return {
    bmr: roundedBmr,
    tdee: roundedTdee,
    activityLabel: activity.label
  };
}

/**
 * Returns growth records sorted chronologically (oldest -> newest) enriched with computed metrics and deltas.
 */
export function enrichGrowthRecords(records = [], profile = {}) {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));

  return sorted.map((rec, idx) => {
    const prev = idx > 0 ? sorted[idx - 1] : null;
    const age = calculateExactAge(profile.birthDate, rec.date);
    const bmi = calculateBMI(rec.weightKg, rec.heightCm);
    const energy = calculateBmrAndTdee({
      weightKg: rec.weightKg,
      heightCm: rec.heightCm,
      ageYears: age.decimalYears,
      sex: profile.sex || 'female',
      activityLevel: profile.activityLevel || 'moderate'
    });

    const deltaWeightKg = prev ? Number((rec.weightKg - prev.weightKg).toFixed(1)) : null;
    const deltaHeightCm = prev ? Number((rec.heightCm - prev.heightCm).toFixed(1)) : null;

    return {
      ...rec,
      age,
      bmi,
      bmr: energy.bmr,
      tdee: energy.tdee,
      deltaWeightKg,
      deltaHeightCm
    };
  });
}

export function formatDelta(value, unit) {
  if (value === null || value === undefined) return 'Registro inicial';
  if (value === 0) return `Sin cambios (0 ${unit})`;
  const sign = value > 0 ? '+' : '';
  return `${sign}${value} ${unit}`;
}
