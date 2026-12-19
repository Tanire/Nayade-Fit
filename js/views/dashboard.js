import { MEAL_TYPES, escapeHtml, formatDateTimeEs, getTodayIso } from '../config.js';
import { isGitHubConfigured } from '../services/storage.js';
import { calculateBMI, calculateExactAge, enrichGrowthRecords } from '../utils/calculations.js';
import { evaluateMeal, getBadgeClassForLevel, getLevelDisplay } from '../utils/mealEvaluator.js';
import { getPlannedDishForDate } from './foodDiary.js';

function getLast7DaysAdherence(foodDiary = {}) {
  const today = new Date();
  let total = 0;
  let balanced = 0;

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayLogs = foodDiary[iso];
    if (!dayLogs) continue;
    for (const entry of Object.values(dayLogs)) {
      if (!entry) continue;
      total += 1;
      if (entry.evaluation?.level === 'green') {
        balanced += 1;
      }
    }
  }

  return {
    total,
    balanced,
    pct: total > 0 ? Math.round((balanced / total) * 100) : 0
  };
}

export function renderDashboardView(container, ctx) {
  const { state, actions } = ctx;
  const profile = state.data.profile;
  const todayIso = getTodayIso();
  const age = calculateExactAge(profile.birthDate, todayIso);

  const enrichedGrowth = enrichGrowthRecords(state.data.growthRecords || [], profile);
  const latestGrowth = enrichedGrowth[enrichedGrowth.length - 1] || null;
  const weight = latestGrowth ? latestGrowth.weightKg : profile.initialWeightKg;
  const height = latestGrowth ? latestGrowth.heightCm : profile.initialHeightCm;
  const bmi = calculateBMI(weight, height);

  const todayLogs = state.data.foodDiary?.[todayIso] || {};
  const adherence = getLast7DaysAdherence(state.data.foodDiary || {});
  const configured = isGitHubConfigured();

  const todayDisplay = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  container.innerHTML = `
    <div class="stack">
      <!-- Welcome Hero Card -->
      <section class="card card--hero stack-sm">
        <div class="row-between">
          <div>
            <div class="xs" style="opacity:0.88; text-transform:capitalize;">${escapeHtml(todayDisplay)}</div>
            <h1 style="font-size:22px; font-weight:800; letter-spacing:-0.02em; margin-top:2px;">
              Hola, ${escapeHtml(state.activeParent)} 👋
            </h1>
            <p class="small" style="opacity:0.92;">
              ${escapeHtml(profile.name)} · <strong>${escapeHtml(age.label)}</strong>
            </p>
          </div>
          <button type="button" class="btn btn--sm" id="dash-go-growth" style="background:rgba(255,255,255,0.2); color:#fff;">
            Ver curvas →
          </button>
        </div>

        <div class="grid-3" style="margin-top:4px;">
          <div class="metric-tile">
            <span class="metric-tile__label">Último peso</span>
            <span class="metric-tile__value">${weight ?? '—'} kg</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">Última altura</span>
            <span class="metric-tile__value">${height ?? '—'} cm</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">IMC actual</span>
            <span class="metric-tile__value">${bmi ?? '—'}</span>
          </div>
        </div>
      </section>

      <!-- Weekly Adherence Card -->
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h2 class="card__title">Adherencia semanal (7 días)</h2>
            <p class="xs muted">Comidas equilibradas registradas en la última semana</p>
          </div>
          <span class="badge ${adherence.pct >= 75 ? 'badge--green' : adherence.pct >= 50 ? 'badge--yellow' : 'badge--neutral'}" style="font-size:14px;">
            ${adherence.total > 0 ? `${adherence.pct}%` : 'Sin datos'}
          </span>
        </div>
        <div class="progress">
          <div class="progress__fill" style="width:${adherence.pct}%"></div>
        </div>
        <div class="row-between xs muted">
          <span>${adherence.balanced} de ${adherence.total} comidas muy equilibradas 🟢</span>
          <button type="button" class="btn btn--ghost btn--sm" id="dash-go-diary" style="padding:2px 6px;">Abrir diario →</button>
        </div>
      </section>

      <!-- Today's Menu Checklist -->
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h2 class="card__title">Menú previsto para hoy</h2>
            <p class="xs muted">Marca el check si cumplió el menú o edítalo en el diario</p>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" id="dash-go-menu">Ver mes</button>
        </div>

        <div class="stack-sm">
          ${MEAL_TYPES.map((mt) => {
            const plannedDish = getPlannedDishForDate(state.data, todayIso, mt.key);
            const log = todayLogs[mt.key] || null;
            const isChecked = Boolean(log);

            return `
              <div class="row-between" style="padding:10px 12px; border-radius:12px; border:1px solid var(--color-border); background:${isChecked ? 'var(--color-primary-soft)' : 'var(--color-surface)'}; align-items:flex-start;">
                <label class="row" style="flex:1; cursor:pointer; align-items:flex-start;">
                  <input
                    type="checkbox"
                    style="margin-top:3px; width:19px; height:19px; accent-color:var(--color-primary); flex-shrink:0;"
                    data-quick-meal="${mt.key}"
                    ${isChecked ? 'checked' : ''}
                  />
                  <div style="min-width:0;">
                    <div class="row-wrap" style="gap:6px;">
                      <strong class="small">${mt.icon} ${mt.label}</strong>
                      ${
                        log?.evaluation
                          ? `<span class="badge ${getBadgeClassForLevel(log.evaluation.level)}" style="padding:2px 7px; font-size:11px;">${getLevelDisplay(log.evaluation.level)}</span>`
                          : ''
                      }
                    </div>
                    <p class="small muted" style="margin-top:3px;">
                      ${escapeHtml(log ? log.actualFood : plannedDish || 'Sin plato definido')}
                    </p>
                  </div>
                </label>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- GitHub Sync Quick Card -->
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h2 class="card__title">Sincronización familiar (GitHub)</h2>
            <p class="xs muted">
              Último cambio: <strong>${escapeHtml(state.data.meta?.lastUpdatedBy || '—')}</strong> · ${formatDateTimeEs(state.data.meta?.lastUpdatedAt)}
            </p>
          </div>
          <span class="badge ${!configured ? 'badge--neutral' : state.dirty ? 'badge--orange' : 'badge--green'}">
            ${!configured ? 'Modo local' : state.dirty ? 'Pendiente' : 'Al día'}
          </span>
        </div>

        <div class="row-wrap">
          ${
            configured
              ? `<button type="button" class="btn btn--primary btn--sm" id="dash-sync-now">🔄 Sincronizar ahora</button>`
              : `<button type="button" class="btn btn--primary btn--sm" id="dash-setup-gh">⚙️ Configurar GitHub</button>`
          }
          <button type="button" class="btn btn--secondary btn--sm" id="dash-go-shopping">🛒 Ir a lista de compra</button>
        </div>
      </section>
    </div>
  `;

  // Navigation shortcuts
  container.querySelector('#dash-go-growth')?.addEventListener('click', () => actions.navigate('growth'));
  container.querySelector('#dash-go-diary')?.addEventListener('click', () => actions.navigate('diary'));
  container.querySelector('#dash-go-menu')?.addEventListener('click', () => actions.navigate('menu', { subTab: 'menu' }));
  container.querySelector('#dash-go-shopping')?.addEventListener('click', () => actions.navigate('menu', { subTab: 'shopping' }));
  container.querySelector('#dash-setup-gh')?.addEventListener('click', () => actions.navigate('settings'));
  container.querySelector('#dash-sync-now')?.addEventListener('click', () => actions.syncNow());

  // Quick meal check toggle
  container.querySelectorAll('[data-quick-meal]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      const mealKey = cb.dataset.quickMeal;
      const checked = cb.checked;
      const plannedDish = getPlannedDishForDate(state.data, todayIso, mealKey) || 'Menú del día';

      await actions.updateData((draft) => {
        if (!draft.foodDiary) draft.foodDiary = {};
        if (!draft.foodDiary[todayIso]) draft.foodDiary[todayIso] = {};

        if (checked) {
          const evaluation = evaluateMeal(plannedDish, { followedMenu: true });
          draft.foodDiary[todayIso][mealKey] = {
            followedMenu: true,
            plannedDish,
            actualFood: plannedDish,
            evaluation,
            notes: '',
            loggedBy: state.activeParent,
            loggedAt: new Date().toISOString()
          };
        } else {
          delete draft.foodDiary[todayIso][mealKey];
          if (Object.keys(draft.foodDiary[todayIso]).length === 0) {
            delete draft.foodDiary[todayIso];
          }
        }
      });

      if (checked) {
        actions.toast('Comida marcada como cumplida ✅', 'success');
      }
    });
  });
}
