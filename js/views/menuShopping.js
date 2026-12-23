import {
  DAYS_OF_WEEK,
  MEAL_TYPES,
  SHOPPING_CATEGORIES,
  escapeHtml,
  getCurrentMonthKey,
  getMenuSlotForDate,
  getTodayIso
} from '../config.js';
import { createMediterraneanMenuTemplate } from '../data/defaultData.js';
import { buildShoppingGroups } from '../utils/shoppingHelper.js';

const initialSlot = getMenuSlotForDate(getTodayIso());
let activeSubTab = 'menu';
let selectedWeek = initialSlot.weekNumber;
let selectedDay = initialSlot.dayKey;

export function setMenuShoppingSubTab(tab) {
  if (tab === 'menu' || tab === 'shopping') {
    activeSubTab = tab;
  }
}

export function renderMenuShoppingView(container, ctx) {
  const { state, actions } = ctx;
  const menus = state.data.menus || {};
  const monthKeys = Object.keys(menus).sort().reverse();
  const activeMonth =
    state.data.shoppingList?.selectedMonth && menus[state.data.shoppingList.selectedMonth]
      ? state.data.shoppingList.selectedMonth
      : monthKeys[0] || getCurrentMonthKey();

  const currentMenu = menus[activeMonth];

  container.innerHTML = `
    <div class="stack">
      <div class="row-between">
        <div>
          <h1 class="section-title">Menú y Lista de Compra</h1>
          <p class="small muted">Planificación mediterránea mensual y compra sincronizada.</p>
        </div>
        <button type="button" class="btn btn--secondary btn--sm" id="btn-print-active-menu" title="Imprimir menú">🖨️</button>
      </div>

      <!-- Month bar -->
      <div class="card" style="padding:12px;">
        <div class="row-between" style="flex-wrap:wrap; gap:8px;">
          <div class="row" style="flex:1; min-width:170px;">
            <select class="select" id="select-menu-month" aria-label="Mes del menú" style="padding:8px 10px;">
              ${monthKeys
                .map(
                  (mk) =>
                    `<option value="${escapeHtml(mk)}" ${mk === activeMonth ? 'selected' : ''}>${escapeHtml(menus[mk]?.title || mk)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn--secondary btn--sm" id="btn-apply-30d-menu" title="Cargar el menú variado de 30 días sin repetir semanas">✨ Menú 30 días</button>
            <button type="button" class="btn btn--secondary btn--sm" id="btn-new-month">+ Nuevo mes</button>
            <button type="button" class="btn btn--secondary btn--sm" id="btn-import-menu">📥 Importar JSON</button>
          </div>
        </div>
      </div>

      <!-- Sub-tabs -->
      <div class="segmented" role="tablist">
        <button type="button" class="segmented__btn ${activeSubTab === 'menu' ? 'is-active' : ''}" data-subtab="menu">📅 Menú semanal</button>
        <button type="button" class="segmented__btn ${activeSubTab === 'shopping' ? 'is-active' : ''}" data-subtab="shopping">🛒 Lista de compra</button>
      </div>

      <div id="menu-shopping-body"></div>
    </div>
  `;

  // Sub-tab switch
  container.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubTab = btn.dataset.subtab;
      renderMenuShoppingView(container, ctx);
    });
  });

  // Month switch
  container.querySelector('#select-menu-month')?.addEventListener('change', async (e) => {
    const newMonth = e.target.value;
    await actions.updateData(
      (draft) => {
        if (!draft.shoppingList) draft.shoppingList = {};
        draft.shoppingList.selectedMonth = newMonth;
      },
      { silentSync: true }
    );
  });

  // Print
  container.querySelector('#btn-print-active-menu')?.addEventListener('click', () => {
    actions.printMonthlyMenu(activeMonth);
  });

  // Apply 30-day non-repeating menu to active month
  container.querySelector('#btn-apply-30d-menu')?.addEventListener('click', async () => {
    if (!confirm(`¿Cargar el menú variado de 30 días sin repeticiones en "${activeMonth}"?`)) return;
    await actions.updateData((draft) => {
      if (!draft.menus) draft.menus = {};
      draft.menus[activeMonth] = createMediterraneanMenuTemplate(activeMonth, state.activeParent);
    });
    actions.toast('Menú variado de 30 días aplicado ✨', 'success');
  });

  // New month modal
  container.querySelector('#btn-new-month')?.addEventListener('click', () => {
    openNewMonthModal(ctx);
  });

  // Import menu JSON modal
  container.querySelector('#btn-import-menu')?.addEventListener('click', () => {
    openImportMenuModal(ctx, activeMonth);
  });

  const bodyEl = container.querySelector('#menu-shopping-body');
  if (!currentMenu) {
    bodyEl.innerHTML = `<div class="card empty-state">No hay menú para este mes. Pulsa "+ Nuevo mes" para generar una plantilla mediterránea.</div>`;
    return;
  }

  if (activeSubTab === 'menu') {
    renderMenuTab(bodyEl, ctx, activeMonth, currentMenu);
  } else {
    renderShoppingTab(bodyEl, ctx, activeMonth, currentMenu);
  }
}

function renderMenuTab(bodyEl, ctx, activeMonth, menu) {
  const weeks = menu.weeks || [];
  const weekObj = weeks.find((w) => w.weekNumber === selectedWeek) || weeks[0];
  if (weekObj && weekObj.weekNumber !== selectedWeek) {
    selectedWeek = weekObj.weekNumber;
  }

  const availableDays = DAYS_OF_WEEK.filter((d) => Boolean(weekObj?.days?.[d.key]));
  const daysToShow = availableDays.length > 0 ? availableDays : DAYS_OF_WEEK;
  if (!daysToShow.some((d) => d.key === selectedDay)) {
    selectedDay = daysToShow[0].key;
  }

  const dayMeals = weekObj?.days?.[selectedDay] || {};

  bodyEl.innerHTML = `
    <div class="stack">
      <!-- Week Selector -->
      <div class="chips" role="tablist" aria-label="Semanas">
        ${weeks
          .map((w) => {
            const label = w.weekNumber === 5 ? 'Cierre (29–30)' : `Semana ${w.weekNumber}`;
            return `<button type="button" class="chip ${selectedWeek === w.weekNumber ? 'is-active' : ''}" data-week="${w.weekNumber}">${label}</button>`;
          })
          .join('')}
      </div>

      <!-- Day Selector -->
      <div class="chips" role="tablist" aria-label="Días de la semana">
        ${daysToShow
          .map((d, idx) => {
            const dayNum = (weekObj.weekNumber - 1) * 7 + idx + 1;
            const chipText = weekObj.weekNumber === 5 ? `Día ${dayNum}` : `D${dayNum} · ${d.short}`;
            return `<button type="button" class="chip ${selectedDay === d.key ? 'is-active' : ''}" data-day="${d.key}">${chipText}</button>`;
          })
          .join('')}
      </div>

      <!-- 5 Meals -->
      <div class="stack-sm">
        ${MEAL_TYPES.map((mt) => {
          const entry = dayMeals[mt.key] || { dish: 'Sin definir', ingredients: [] };
          const ingCount = (entry.ingredients || []).length;
          return `
            <article class="card stack-sm" style="padding:14px;">
              <div class="row-between">
                <div class="row">
                  <div class="meal-card__icon meal-icon--${mt.key}" style="width:36px; height:36px; font-size:17px;">${mt.icon}</div>
                  <div>
                    <strong>${mt.label}</strong>
                    <div class="xs muted">${mt.timeHint}</div>
                  </div>
                </div>
                <button type="button" class="btn btn--ghost btn--sm" data-edit-meal="${mt.key}">✏️ Editar</button>
              </div>
              <p style="font-size:14.5px;">${escapeHtml(entry.dish || 'Sin definir')}</p>
              ${
                ingCount > 0
                  ? `<div class="row-wrap">
                      ${entry.ingredients
                        .map(
                          (ing) =>
                            `<span class="badge badge--neutral" style="font-weight:500;">${escapeHtml(ing.name)}${ing.quantity ? ` (${escapeHtml(ing.quantity)})` : ''}</span>`
                        )
                        .join('')}
                    </div>`
                  : `<span class="xs muted">Sin ingredientes detallados para la lista de compra</span>`
              }
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;

  bodyEl.querySelectorAll('[data-week]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedWeek = Number(btn.dataset.week);
      renderMenuTab(bodyEl, ctx, activeMonth, menu);
    });
  });

  bodyEl.querySelectorAll('[data-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDay = btn.dataset.day;
      renderMenuTab(bodyEl, ctx, activeMonth, menu);
    });
  });

  bodyEl.querySelectorAll('[data-edit-meal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mealKey = btn.dataset.editMeal;
      openEditMealModal(ctx, activeMonth, selectedWeek, selectedDay, mealKey, dayMeals[mealKey]);
    });
  });
}

function renderShoppingTab(bodyEl, ctx, activeMonth, menu) {
  const { state, actions } = ctx;
  const shopping = state.data.shoppingList || {
    selectedMonth: activeMonth,
    selectedScope: 'week-1',
    checkedAutoItems: {},
    manualItems: []
  };
  const scope = shopping.selectedScope || 'week-1';
  const groups = buildShoppingGroups(menu, activeMonth, scope, shopping);

  const totalItems = groups.reduce((acc, g) => acc + g.items.length, 0);
  const checkedItems = groups.reduce((acc, g) => acc + g.items.filter((i) => i.checked).length, 0);
  const pct = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  bodyEl.innerHTML = `
    <div class="stack">
      <!-- Scope selector + Progress -->
      <section class="card stack-sm">
        <div class="row-between">
          <strong>Alcance de la lista</strong>
          <span class="badge badge--primary">${checkedItems}/${totalItems} comprados</span>
        </div>
        <div class="chips">
          ${(menu.weeks || [])
            .map((w) => {
              const lbl = w.weekNumber === 5 ? 'Cierre (29–30)' : `Semana ${w.weekNumber}`;
              return `<button type="button" class="chip ${scope === `week-${w.weekNumber}` ? 'is-active' : ''}" data-scope="week-${w.weekNumber}">${lbl}</button>`;
            })
            .join('')}
          <button type="button" class="chip ${scope === 'all' ? 'is-active' : ''}" data-scope="all">Mes completo</button>
        </div>
        <div class="progress">
          <div class="progress__fill" style="width:${pct}%"></div>
        </div>
      </section>

      <!-- Add manual item -->
      <section class="card stack-sm">
        <h3 class="card__title">Añadir producto extra</h3>
        <form id="manual-item-form" class="stack-sm">
          <div class="grid-2">
            <input class="input" name="name" placeholder="ej. Agua, servilletas, fresas…" required />
            <input class="input" name="quantity" placeholder="Cantidad (opcional)" />
          </div>
          <div class="row">
            <select class="select" name="category" style="flex:1;">
              ${SHOPPING_CATEGORIES.map((c) => `<option value="${c.key}">${c.icon} ${c.label}</option>`).join('')}
            </select>
            <button type="submit" class="btn btn--primary">Añadir</button>
          </div>
        </form>
      </section>

      <!-- Grouped items -->
      ${groups
        .filter((g) => g.items.length > 0)
        .map(
          (group) => `
          <section class="card stack-sm">
            <div class="row-between">
              <h3 class="card__title">${group.icon} ${escapeHtml(group.label)}</h3>
              <span class="xs muted">${group.items.filter((i) => i.checked).length}/${group.items.length}</span>
            </div>
            <div class="stack-sm">
              ${group.items
                .map(
                  (item) => `
                <div class="row-between" style="padding:8px 10px; border-radius:10px; background:${item.checked ? 'var(--color-surface-muted)' : 'transparent'}; border:1px solid var(--color-border);">
                  <label class="row" style="flex:1; cursor:pointer; align-items:flex-start;">
                    <input
                      type="checkbox"
                      style="margin-top:3px; width:18px; height:18px; accent-color:var(--color-primary);"
                      data-toggle-item="${escapeHtml(item.id)}"
                      data-is-manual="${item.isManual ? '1' : '0'}"
                      ${item.checked ? 'checked' : ''}
                    />
                    <div style="text-decoration:${item.checked ? 'line-through' : 'none'}; opacity:${item.checked ? '0.6' : '1'};">
                      <div style="font-weight:600; font-size:14px;">${escapeHtml(item.name)}</div>
                      <div class="xs muted">
                        ${escapeHtml(item.quantitySummary || '')}
                        ${item.checked && item.checkedBy ? ` · Tachó: ${escapeHtml(item.checkedBy)}` : ''}
                        ${item.isManual && item.addedBy ? ` · Extra (${escapeHtml(item.addedBy)})` : ''}
                      </div>
                    </div>
                  </label>
                  ${
                    item.isManual
                      ? `<button type="button" class="btn btn--ghost btn--sm" data-delete-manual="${escapeHtml(item.id)}" title="Quitar extra">✕</button>`
                      : ''
                  }
                </div>
              `
                )
                .join('')}
            </div>
          </section>
        `
        )
        .join('')}

      ${
        checkedItems > 0
          ? `<button type="button" class="btn btn--secondary btn--full" id="btn-reset-checks">Desmarcar todos los comprados de esta vista</button>`
          : ''
      }
    </div>
  `;

  // Scope switch
  bodyEl.querySelectorAll('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextScope = btn.dataset.scope;
      await actions.updateData(
        (draft) => {
          if (!draft.shoppingList) draft.shoppingList = {};
          draft.shoppingList.selectedScope = nextScope;
        },
        { silentSync: true }
      );
    });
  });

  // Add manual item
  const form = bodyEl.querySelector('#manual-item-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    if (!name) return;

    await actions.updateData((draft) => {
      if (!draft.shoppingList) draft.shoppingList = { checkedAutoItems: {}, manualItems: [] };
      if (!Array.isArray(draft.shoppingList.manualItems)) draft.shoppingList.manualItems = [];
      draft.shoppingList.manualItems.push({
        id: `man_${Date.now()}`,
        name,
        quantity: String(fd.get('quantity') || '').trim(),
        category: String(fd.get('category') || 'otros'),
        checked: false,
        addedBy: state.activeParent,
        checkedBy: null,
        updatedAt: new Date().toISOString()
      });
    });
    actions.toast('Producto añadido a la lista.', 'success');
  });

  // Toggle check
  bodyEl.querySelectorAll('[data-toggle-item]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      const id = cb.dataset.toggleItem;
      const isManual = cb.dataset.isManual === '1';
      const checked = cb.checked;

      await actions.updateData(
        (draft) => {
          if (!draft.shoppingList) draft.shoppingList = { checkedAutoItems: {}, manualItems: [] };
          if (isManual) {
            const target = (draft.shoppingList.manualItems || []).find((m) => m.id === id);
            if (target) {
              target.checked = checked;
              target.checkedBy = checked ? state.activeParent : null;
              target.updatedAt = new Date().toISOString();
            }
          } else {
            if (!draft.shoppingList.checkedAutoItems) draft.shoppingList.checkedAutoItems = {};
            if (checked) {
              draft.shoppingList.checkedAutoItems[id] = {
                checked: true,
                checkedBy: state.activeParent,
                checkedAt: new Date().toISOString()
              };
            } else {
              delete draft.shoppingList.checkedAutoItems[id];
            }
          }
        },
        { silentSync: true }
      );
    });
  });

  // Delete manual item
  bodyEl.querySelectorAll('[data-delete-manual]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.deleteManual;
      await actions.updateData((draft) => {
        draft.shoppingList.manualItems = (draft.shoppingList.manualItems || []).filter((m) => m.id !== id);
      });
    });
  });

  // Reset checks
  bodyEl.querySelector('#btn-reset-checks')?.addEventListener('click', async () => {
    const prefix = `${activeMonth}:${scope}:`;
    await actions.updateData((draft) => {
      const auto = draft.shoppingList?.checkedAutoItems || {};
      for (const k of Object.keys(auto)) {
        if (k.startsWith(prefix)) delete auto[k];
      }
      for (const m of draft.shoppingList?.manualItems || []) {
        m.checked = false;
        m.checkedBy = null;
      }
    });
    actions.toast('Lista reiniciada.', 'default');
  });
}

function openEditMealModal(ctx, monthKey, weekNum, dayKey, mealKey, currentMeal) {
  const { actions } = ctx;
  const mealInfo = MEAL_TYPES.find((m) => m.key === mealKey);
  const dayInfo = DAYS_OF_WEEK.find((d) => d.key === dayKey);
  const ingredientsText = (currentMeal?.ingredients || [])
    .map((i) => `${i.name} | ${i.quantity || ''} | ${i.category || 'otros'}`)
    .join('\n');

  actions.openModal(
    `
    <div class="stack">
      <div class="row-between">
        <h3 class="card__title">${mealInfo?.icon || ''} ${mealInfo?.label || mealKey} (${dayInfo?.label} · S${weekNum})</h3>
        <button type="button" class="btn btn--ghost btn--sm" id="modal-close-btn">✕</button>
      </div>
      <form id="edit-meal-form" class="stack-sm">
        <label class="field">
          <span class="field__label">Plato / Descripción</span>
          <textarea class="textarea" name="dish" required>${escapeHtml(currentMeal?.dish || '')}</textarea>
        </label>
        <label class="field">
          <span class="field__label">Ingredientes para lista de compra (uno por línea)</span>
          <textarea class="textarea" name="ingredients" style="min-height:110px; font-family:var(--font-mono); font-size:12.5px;" placeholder="Nombre | Cantidad | categoría">${escapeHtml(ingredientsText)}</textarea>
          <span class="field__hint">Categorías válidas: <code>fruta_verdura</code>, <code>proteinas</code>, <code>lacteos</code>, <code>legumbres_cereales</code>, <code>otros</code></span>
        </label>
        <div class="row-between" style="margin-top:6px;">
          <button type="button" class="btn btn--secondary" id="modal-cancel-btn">Cancelar</button>
          <button type="submit" class="btn btn--primary">Guardar cambios</button>
        </div>
      </form>
    </div>
  `,
    (modalEl, close) => {
      modalEl.querySelector('#modal-close-btn').addEventListener('click', close);
      modalEl.querySelector('#modal-cancel-btn').addEventListener('click', close);

      modalEl.querySelector('#edit-meal-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const dish = String(fd.get('dish') || '').trim();
        const rawLines = String(fd.get('ingredients') || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        const parsedIngredients = rawLines.map((line) => {
          const [name, quantity = '', category = 'otros'] = line.split('|').map((s) => s.trim());
          return {
            name,
            quantity,
            category: SHOPPING_CATEGORIES.some((c) => c.key === category) ? category : 'otros'
          };
        });

        await actions.updateData((draft) => {
          const week = draft.menus[monthKey]?.weeks?.find((w) => w.weekNumber === weekNum);
          if (week) {
            if (!week.days[dayKey]) week.days[dayKey] = {};
            week.days[dayKey][mealKey] = { dish, ingredients: parsedIngredients };
            draft.menus[monthKey].updatedBy = ctx.state.activeParent;
            draft.menus[monthKey].updatedAt = new Date().toISOString();
          }
        });
        close();
        actions.toast('Plato actualizado.', 'success');
      });
    }
  );
}

function openNewMonthModal(ctx) {
  const { state, actions } = ctx;
  const defaultNext = getCurrentMonthKey();

  actions.openModal(
    `
    <div class="stack">
      <div class="row-between">
        <h3 class="card__title">Crear nuevo menú mensual</h3>
        <button type="button" class="btn btn--ghost btn--sm" id="modal-close-btn">✕</button>
      </div>
      <form id="new-month-form" class="stack-sm">
        <label class="field">
          <span class="field__label">Mes (AAAA-MM)</span>
          <input class="input" type="month" name="monthKey" value="${defaultNext}" required />
        </label>
        <label class="field">
          <span class="field__label">Título del menú</span>
          <input class="input" name="title" placeholder="ej. Menú Mediterráneo - Enero 2027" />
        </label>
        <p class="small muted">Se inicializará con el menú mediterráneo variado de 30 días (rotando semanas para no repetir meses seguidos).</p>
        <div class="row-between">
          <button type="button" class="btn btn--secondary" id="modal-cancel-btn">Cancelar</button>
          <button type="submit" class="btn btn--primary">Crear menú</button>
        </div>
      </form>
    </div>
  `,
    (modalEl, close) => {
      modalEl.querySelector('#modal-close-btn').addEventListener('click', close);
      modalEl.querySelector('#modal-cancel-btn').addEventListener('click', close);
      modalEl.querySelector('#new-month-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const mk = String(fd.get('monthKey'));
        const title = String(fd.get('title') || '').trim() || `Menú Mediterráneo (${mk})`;
        await actions.updateData((draft) => {
          const tpl = createMediterraneanMenuTemplate(mk, state.activeParent, { rotateByMonth: true });
          tpl.title = title;
          draft.menus[mk] = tpl;
          if (!draft.shoppingList) draft.shoppingList = {};
          draft.shoppingList.selectedMonth = mk;
        });
        close();
        actions.toast(`Menú ${mk} creado.`, 'success');
      });
    }
  );
}

function openImportMenuModal(ctx, activeMonth) {
  const { state, actions } = ctx;

  actions.openModal(
    `
    <div class="stack">
      <div class="row-between">
        <h3 class="card__title">Importar menú mensual (JSON)</h3>
        <button type="button" class="btn btn--ghost btn--sm" id="modal-close-btn">✕</button>
      </div>
      <p class="small muted">Pega aquí el JSON de un menú mensual (con campo <code>weeks</code>) o carga un archivo <code>.json</code>.</p>
      <form id="import-menu-form" class="stack-sm">
        <label class="field">
          <span class="field__label">Mes destino (AAAA-MM)</span>
          <input class="input" type="month" name="monthKey" value="${escapeHtml(activeMonth)}" required />
        </label>
        <label class="field">
          <span class="field__label">JSON del menú</span>
          <textarea class="textarea" name="jsonText" style="min-height:140px; font-family:var(--font-mono); font-size:12px;" placeholder='{"title": "Menú Enero", "weeks": [...]}' required></textarea>
        </label>
        <div class="row-between">
          <button type="button" class="btn btn--secondary" id="modal-cancel-btn">Cancelar</button>
          <button type="submit" class="btn btn--primary">Importar menú</button>
        </div>
      </form>
    </div>
  `,
    (modalEl, close) => {
      modalEl.querySelector('#modal-close-btn').addEventListener('click', close);
      modalEl.querySelector('#modal-cancel-btn').addEventListener('click', close);
      modalEl.querySelector('#import-menu-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const mk = String(fd.get('monthKey'));
        try {
          const parsed = JSON.parse(String(fd.get('jsonText')));
          if (!Array.isArray(parsed.weeks) || parsed.weeks.length === 0) {
            throw new Error('El JSON debe incluir un array "weeks" con las semanas del menú.');
          }
          await actions.updateData((draft) => {
            draft.menus[mk] = {
              title: parsed.title || `Menú importado (${mk})`,
              updatedBy: state.activeParent,
              updatedAt: new Date().toISOString(),
              weeks: parsed.weeks
            };
            if (!draft.shoppingList) draft.shoppingList = {};
            draft.shoppingList.selectedMonth = mk;
          });
          close();
          actions.toast(`Menú ${mk} importado con éxito.`, 'success');
        } catch (err) {
          actions.toast(`JSON inválido: ${err.message}`, 'error');
        }
      });
    }
  );
}
