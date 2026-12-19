import {
  MEAL_TYPES,
  escapeHtml,
  formatDateEs,
  getDayKeyFromDate,
  getTodayIso,
  getWeekNumberFromDate
} from '../config.js';
import { evaluateMeal, getBadgeClassForLevel, getLevelDisplay } from '../utils/mealEvaluator.js';

let selectedDate = getTodayIso();
let selectedMealKey = 'comida';
let historyFilter = 'all';

export function getPlannedDishForDate(data, isoDate, mealKey) {
  const monthKey = isoDate.slice(0, 7);
  const menus = data.menus || {};
  const menu = menus[monthKey] || menus[Object.keys(menus).sort().reverse()[0]];
  if (!menu) return '';

  const weekNum = getWeekNumberFromDate(isoDate);
  const dayKey = getDayKeyFromDate(isoDate);
  const weekObj = (menu.weeks || []).find((w) => w.weekNumber === weekNum) || menu.weeks?.[0];
  return weekObj?.days?.[dayKey]?.[mealKey]?.dish || '';
}

export function renderFoodDiaryView(container, ctx) {
  const { state, actions } = ctx;
  const diary = state.data.foodDiary || {};
  const plannedDish = getPlannedDishForDate(state.data, selectedDate, selectedMealKey);
  const existingEntry = diary[selectedDate]?.[selectedMealKey] || null;

  // Build filtered history list (newest dates first) + global traffic-light counters
  const allDates = Object.keys(diary).sort().reverse();
  const counts = { green: 0, yellow: 0, orange: 0 };
  for (const d of allDates) {
    for (const entry of Object.values(diary[d] || {})) {
      if (entry?.evaluation?.level && counts[entry.evaluation.level] !== undefined) {
        counts[entry.evaluation.level] += 1;
      }
    }
  }

  const historyDays = allDates
    .map((date) => {
      const mealsMap = diary[date] || {};
      const entries = MEAL_TYPES.map((mt) => ({
        mealType: mt,
        entry: mealsMap[mt.key]
      })).filter((x) => Boolean(x.entry));

      const filteredEntries = entries.filter(({ entry }) => {
        if (historyFilter === 'all') return true;
        if (historyFilter === 'followed') return entry.followedMenu === true;
        if (historyFilter === 'changed') return entry.followedMenu === false;
        return entry.evaluation?.level === historyFilter;
      });

      const greenOrYellow = entries.filter((x) => x.entry.evaluation?.level === 'green').length;
      const adherencePct = entries.length > 0 ? Math.round((greenOrYellow / entries.length) * 100) : 0;

      return { date, totalLogged: entries.length, adherencePct, entries: filteredEntries };
    })
    .filter((d) => d.entries.length > 0);

  container.innerHTML = `
    <div class="stack">
      <div>
        <h1 class="section-title">Diario de Comidas</h1>
        <p class="small muted">Registra qué comió realmente ${escapeHtml(state.data.profile.name)} y recibe una valoración constructiva.</p>
      </div>

      <!-- Registration Card -->
      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="card__title">Registrar comida</h2>
          <span class="xs muted">Registra: <strong>${escapeHtml(state.activeParent)}</strong></span>
        </div>

        <div class="grid-2">
          <label class="field">
            <span class="field__label">Día</span>
            <input class="input" type="date" id="diary-date-input" value="${escapeHtml(selectedDate)}" />
          </label>
          <label class="field">
            <span class="field__label">Comida</span>
            <select class="select" id="diary-meal-select">
              ${MEAL_TYPES.map(
                (mt) =>
                  `<option value="${mt.key}" ${mt.key === selectedMealKey ? 'selected' : ''}>${mt.icon} ${mt.label}</option>`
              ).join('')}
            </select>
          </label>
        </div>

        <div class="card card--soft" style="padding:11px 12px;">
          <div class="xs muted" style="font-weight:700;">MENÚ PREVISTO PARA ESTE DÍA</div>
          <div class="small" style="margin-top:3px;">${escapeHtml(plannedDish || 'No hay plato planificado en el menú.')}</div>
          <div style="margin-top:8px;">
            <button type="button" class="btn btn--primary btn--sm" id="btn-followed-menu" ${!plannedDish ? 'disabled' : ''}>
              ✅ Cumplió el menú (1 clic)
            </button>
          </div>
        </div>

        <form id="diary-custom-form" class="stack-sm">
          <label class="field">
            <span class="field__label">O escribe exactamente qué comió realmente</span>
            <textarea class="textarea" name="actualFood" placeholder="ej. Ensalada de tomate, filete de pollo a la plancha, agua y una manzana…" required>${escapeHtml(existingEntry?.actualFood || '')}</textarea>
          </label>
          <label class="field">
            <span class="field__label">Notas opcionales</span>
            <input class="input" name="notes" value="${escapeHtml(existingEntry?.notes || '')}" placeholder="ej. Comió muy bien, pidió repetir fruta…" />
          </label>
          <button type="submit" class="btn btn--secondary btn--full">Guardar y valorar comida</button>
        </form>

        ${
          existingEntry?.evaluation
            ? `
          <div class="notice ${existingEntry.evaluation.level === 'green' ? 'notice--success' : 'notice--warning'}" style="margin-top:4px;">
            <div>
              <div class="row-wrap" style="margin-bottom:4px;">
                <span class="badge ${getBadgeClassForLevel(existingEntry.evaluation.level)}">${getLevelDisplay(existingEntry.evaluation.level)}</span>
                <span class="xs">Puntuación: ${existingEntry.evaluation.score}/100</span>
              </div>
              <p class="small">${escapeHtml(existingEntry.evaluation.feedback)}</p>
            </div>
          </div>
        `
            : ''
        }
      </section>

      <!-- History & Filters -->
      <section class="stack-sm">
        <div class="row-between">
          <h2 class="card__title">Historial y adherencia</h2>
        </div>

        <div class="traffic-strip">
          <div class="traffic-pill" style="background:var(--color-green-bg); color:var(--color-green-text);">
            <span class="traffic-pill__num">${counts.green}</span>
            <span class="traffic-pill__lbl">🟢 Equilibradas</span>
          </div>
          <div class="traffic-pill" style="background:var(--color-yellow-bg); color:var(--color-yellow-text);">
            <span class="traffic-pill__num">${counts.yellow}</span>
            <span class="traffic-pill__lbl">🟡 Aceptables</span>
          </div>
          <div class="traffic-pill" style="background:var(--color-orange-bg); color:var(--color-orange-text);">
            <span class="traffic-pill__num">${counts.orange}</span>
            <span class="traffic-pill__lbl">🟠 Mejorables</span>
          </div>
        </div>

        <div class="chips" role="tablist" aria-label="Filtrar historial">
          <button type="button" class="chip ${historyFilter === 'all' ? 'is-active' : ''}" data-filter="all">Todos</button>
          <button type="button" class="chip ${historyFilter === 'green' ? 'is-active' : ''}" data-filter="green">🟢 Equilibrado</button>
          <button type="button" class="chip ${historyFilter === 'yellow' ? 'is-active' : ''}" data-filter="yellow">🟡 Aceptable</button>
          <button type="button" class="chip ${historyFilter === 'orange' ? 'is-active' : ''}" data-filter="orange">🟠 Mejorable</button>
          <button type="button" class="chip ${historyFilter === 'followed' ? 'is-active' : ''}" data-filter="followed">✅ Cumplió menú</button>
          <button type="button" class="chip ${historyFilter === 'changed' ? 'is-active' : ''}" data-filter="changed">✏️ Con cambios</button>
        </div>

        ${
          historyDays.length === 0
            ? `<div class="card empty-state">No hay registros en el diario con este filtro todavía.</div>`
            : historyDays
                .map(
                  (dayGroup) => `
              <section class="card stack-sm">
                <div class="row-between">
                  <strong>${formatDateEs(dayGroup.date)}</strong>
                  <span class="badge badge--primary">${dayGroup.adherencePct}% equilibrado (${dayGroup.totalLogged}/5)</span>
                </div>
                <div class="stack-sm">
                  ${dayGroup.entries
                    .map(
                      ({ mealType, entry }) => `
                    <article style="padding:10px; border-radius:10px; background:var(--color-surface-muted);">
                      <div class="row-between">
                        <span class="small"><strong>${mealType.icon} ${mealType.label}</strong></span>
                        <span class="badge ${getBadgeClassForLevel(entry.evaluation?.level)}">${getLevelDisplay(entry.evaluation?.level)}</span>
                      </div>
                      <p class="small" style="margin-top:5px;">${escapeHtml(entry.actualFood)}</p>
                      <p class="xs muted" style="margin-top:4px;">💡 ${escapeHtml(entry.evaluation?.feedback || '')}</p>
                      <div class="row-between xs muted" style="margin-top:5px;">
                        <span>${entry.followedMenu ? '✅ Siguió el menú' : '✏️ Cambio respecto al menú'} · Por <strong>${escapeHtml(entry.loggedBy || '—')}</strong></span>
                        <button type="button" class="btn btn--ghost btn--sm" style="padding:2px 6px;" data-del-diary="${escapeHtml(dayGroup.date)}|${mealType.key}">Borrar</button>
                      </div>
                    </article>
                  `
                    )
                    .join('')}
                </div>
              </section>
            `
                )
                .join('')
        }
      </section>
    </div>
  `;

  // Date & meal selectors
  container.querySelector('#diary-date-input').addEventListener('change', (e) => {
    selectedDate = e.target.value || getTodayIso();
    renderFoodDiaryView(container, ctx);
  });

  container.querySelector('#diary-meal-select').addEventListener('change', (e) => {
    selectedMealKey = e.target.value;
    renderFoodDiaryView(container, ctx);
  });

  // 1-click "Cumplió el menú"
  container.querySelector('#btn-followed-menu')?.addEventListener('click', async () => {
    if (!plannedDish) return;
    const evaluation = evaluateMeal(plannedDish, { followedMenu: true });
    await actions.updateData((draft) => {
      if (!draft.foodDiary) draft.foodDiary = {};
      if (!draft.foodDiary[selectedDate]) draft.foodDiary[selectedDate] = {};
      draft.foodDiary[selectedDate][selectedMealKey] = {
        followedMenu: true,
        plannedDish,
        actualFood: plannedDish,
        evaluation,
        notes: '',
        loggedBy: state.activeParent,
        loggedAt: new Date().toISOString()
      };
    });
    actions.toast(`${evaluation.emoji} Registrado: ${evaluation.label}`, 'success');
  });

  // Custom meal submit
  const form = container.querySelector('#diary-custom-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const actualFood = String(fd.get('actualFood') || '').trim();
    const notes = String(fd.get('notes') || '').trim();
    if (!actualFood) return;

    const followedMenu = plannedDish && actualFood.toLowerCase() === plannedDish.toLowerCase();
    const evaluation = evaluateMeal(actualFood, { followedMenu });

    await actions.updateData((draft) => {
      if (!draft.foodDiary) draft.foodDiary = {};
      if (!draft.foodDiary[selectedDate]) draft.foodDiary[selectedDate] = {};
      draft.foodDiary[selectedDate][selectedMealKey] = {
        followedMenu,
        plannedDish,
        actualFood,
        evaluation,
        notes,
        loggedBy: state.activeParent,
        loggedAt: new Date().toISOString()
      };
    });
    actions.toast(`${evaluation.emoji} Valoración: ${evaluation.label}`, 'success');
  });

  // Filter chips
  container.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      historyFilter = btn.dataset.filter;
      renderFoodDiaryView(container, ctx);
    });
  });

  // Delete entry
  container.querySelectorAll('[data-del-diary]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [date, mKey] = btn.dataset.delDiary.split('|');
      await actions.updateData((draft) => {
        if (draft.foodDiary?.[date]?.[mKey]) {
          delete draft.foodDiary[date][mKey];
          if (Object.keys(draft.foodDiary[date]).length === 0) {
            delete draft.foodDiary[date];
          }
        }
      });
      actions.toast('Registro eliminado.', 'default');
    });
  });
}
