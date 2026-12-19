import { DAYS_OF_WEEK, MEAL_TYPES, SHOPPING_CATEGORIES } from '../config.js';

export function normalizeIngredientKey(name = '') {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Generates grouped shopping list items from a monthly menu for a given scope ("week-1".."week-4" or "all").
 */
export function buildShoppingGroups(menu, monthKey, scope, shoppingState = {}) {
  const checkedAuto = shoppingState.checkedAutoItems || {};
  const manualItems = shoppingState.manualItems || [];

  const targetWeeks =
    scope === 'all'
      ? menu?.weeks || []
      : (menu?.weeks || []).filter((w) => `week-${w.weekNumber}` === scope);

  const aggregated = new Map();

  for (const week of targetWeeks) {
    for (const day of DAYS_OF_WEEK) {
      const dayMeals = week.days?.[day.key];
      if (!dayMeals) continue;

      for (const mealType of MEAL_TYPES) {
        const mealObj = dayMeals[mealType.key];
        const ingredients = mealObj?.ingredients || [];

        for (const item of ingredients) {
          if (!item?.name) continue;
          const norm = normalizeIngredientKey(item.name);
          const autoKey = `${monthKey}:${scope}:${norm}`;
          const category = SHOPPING_CATEGORIES.some((c) => c.key === item.category)
            ? item.category
            : 'otros';

          if (!aggregated.has(autoKey)) {
            const checkMeta = checkedAuto[autoKey];
            aggregated.set(autoKey, {
              id: autoKey,
              isManual: false,
              name: item.name.trim(),
              category,
              count: 1,
              quantities: item.quantity ? [item.quantity] : [],
              checked: Boolean(checkMeta?.checked),
              checkedBy: checkMeta?.checkedBy || null
            });
          } else {
            const existing = aggregated.get(autoKey);
            existing.count += 1;
            if (item.quantity) existing.quantities.push(item.quantity);
          }
        }
      }
    }
  }

  // Group into the 5 categories
  const groups = SHOPPING_CATEGORIES.map((cat) => ({
    ...cat,
    items: []
  }));
  const groupByKey = Object.fromEntries(groups.map((g) => [g.key, g]));

  for (const item of aggregated.values()) {
    const qtyLabel = summarizeQuantities(item.quantities, item.count);
    groupByKey[item.category].items.push({
      ...item,
      quantitySummary: qtyLabel
    });
  }

  for (const mItem of manualItems) {
    const catKey = groupByKey[mItem.category] ? mItem.category : 'otros';
    groupByKey[catKey].items.push({
      id: mItem.id,
      isManual: true,
      name: mItem.name,
      category: catKey,
      quantitySummary: mItem.quantity || 'Extra',
      checked: Boolean(mItem.checked),
      checkedBy: mItem.checkedBy || null,
      addedBy: mItem.addedBy || null
    });
  }

  // Sort items: unchecked first, then alphabetically
  for (const group of groups) {
    group.items.sort((a, b) => {
      if (a.checked !== b.checked) return a.checked ? 1 : -1;
      return a.name.localeCompare(b.name, 'es');
    });
  }

  return groups;
}

function summarizeQuantities(quantities, count) {
  if (!quantities || quantities.length === 0) {
    return count > 1 ? `${count} veces` : '';
  }
  const unique = [...new Set(quantities)];
  if (unique.length === 1) {
    return count > 1 ? `${count} × ${unique[0]}` : unique[0];
  }
  return `${count} raciones (${unique.slice(0, 2).join(', ')}${unique.length > 2 ? '…' : ''})`;
}
