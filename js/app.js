import { APP_SIGNATURE, APP_VERSION, DAYS_OF_WEEK, MEAL_TYPES, escapeHtml } from './config.js';
import { createDefaultData } from './data/defaultData.js';
import {
  hasSelectedParent,
  isDirty,
  isGitHubConfigured,
  loadActiveParent,
  loadCachedData,
  loadFileSha,
  loadGitHubConfig,
  loadLastSyncTime,
  saveActiveParent,
  saveCachedData,
  saveFileSha,
  saveGitHubConfig,
  saveLastSyncTime,
  setDirty
} from './services/storage.js';
import { pullDataFromGitHub, pushDataToGitHub } from './services/githubSync.js';
import { renderDashboardView } from './views/dashboard.js';
import { renderMenuShoppingView, setMenuShoppingSubTab } from './views/menuShopping.js';
import { renderFoodDiaryView } from './views/foodDiary.js';
import { renderSportView } from './views/sport.js';
import { renderGrowthView } from './views/growth.js';
import { renderSettingsView } from './views/settings.js';

const state = {
  route: 'dashboard',
  activeParent: loadActiveParent(),
  data: loadCachedData() || createDefaultData(loadActiveParent()),
  sha: loadFileSha(),
  dirty: isDirty(),
  syncStatus: isGitHubConfigured() ? (isDirty() ? 'dirty' : 'synced') : 'local',
  lastSyncAt: loadLastSyncTime()
};

// Ensure sportLogs exists on older cached data
if (!Array.isArray(state.data.sportLogs)) {
  state.data.sportLogs = [];
}

// Persist initial default data if local cache was empty
saveCachedData(state.data);

// Keep persistent footer signature synced with config
const footerEl = document.getElementById('app-footer');
if (footerEl) {
  footerEl.innerHTML = `${escapeHtml(APP_SIGNATURE)}<span class="app-footer__sep">·</span>v${escapeHtml(APP_VERSION)}`;
}

const viewEl = document.getElementById('app-view');
const modalBackdrop = document.getElementById('app-modal');
const modalContent = document.getElementById('app-modal-content');
const toastContainer = document.getElementById('toast-container');

function toast(message, type = 'default') {
  const el = document.createElement('div');
  el.className = `toast ${type !== 'default' ? `toast--${type}` : ''}`;
  el.textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

function openModal(html, onMount) {
  modalContent.innerHTML = html;
  modalBackdrop.classList.remove('is-hidden');
  if (typeof onMount === 'function') {
    onMount(modalContent, closeModal);
  }
}

function closeModal() {
  modalBackdrop.classList.add('is-hidden');
  modalContent.innerHTML = '';
}

modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

function refreshHeader() {
  const isVeronica = state.activeParent === 'Verónica';
  const avatarEl = document.getElementById('header-user-avatar');
  const nameEl = document.getElementById('header-user-name');
  if (avatarEl && nameEl) {
    avatarEl.textContent = isVeronica ? 'V' : 'J';
    avatarEl.classList.toggle('parent-avatar--veronica', isVeronica);
    avatarEl.classList.toggle('parent-avatar--javier', !isVeronica);
    nameEl.textContent = state.activeParent;
  }

  const subtitle = document.getElementById('header-subtitle');
  if (subtitle) {
    subtitle.textContent = `Cuidando a ${state.data.profile?.name || 'Nayade'}`;
  }

  const syncBtn = document.getElementById('header-sync-btn');
  const syncLabel = document.getElementById('header-sync-label');
  if (syncBtn && syncLabel) {
    syncBtn.classList.remove('is-synced', 'is-dirty', 'is-syncing', 'is-error');
    const configured = isGitHubConfigured();
    if (!configured) {
      syncLabel.textContent = 'Local';
    } else if (state.syncStatus === 'syncing') {
      syncBtn.classList.add('is-syncing');
      syncLabel.textContent = 'Sync…';
    } else if (state.syncStatus === 'error') {
      syncBtn.classList.add('is-error');
      syncLabel.textContent = 'Error';
    } else if (state.dirty) {
      syncBtn.classList.add('is-dirty');
      syncLabel.textContent = 'Pendiente';
    } else {
      syncBtn.classList.add('is-synced');
      syncLabel.textContent = 'Sync';
    }
  }
}

function setActiveRoute(route, opts = {}) {
  state.route = route;
  if (route === 'menu' && opts.subTab) {
    setMenuShoppingSubTab(opts.subTab);
  }
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.classList.toggle('is-active', item.dataset.route === route);
  });
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function updateData(mutatorFn, { silentSync = false } = {}) {
  mutatorFn(state.data);
  state.data.meta = {
    lastUpdatedAt: new Date().toISOString(),
    lastUpdatedBy: state.activeParent,
    appVersion: APP_VERSION
  };
  saveCachedData(state.data);
  state.dirty = true;
  setDirty(true);
  state.syncStatus = isGitHubConfigured() ? 'dirty' : 'local';
  refreshHeader();
  renderCurrentView();

  const gh = loadGitHubConfig();
  if (isGitHubConfigured(gh) && gh.autoSync) {
    await pushChanges({ silent: silentSync });
  }
}

async function replaceAllData(newData) {
  state.data = newData;
  state.data.meta = {
    ...(newData.meta || {}),
    lastUpdatedAt: new Date().toISOString(),
    lastUpdatedBy: state.activeParent,
    appVersion: APP_VERSION
  };
  saveCachedData(state.data);
  state.dirty = true;
  setDirty(true);
  refreshHeader();
  renderCurrentView();
}

async function pullChanges({ silent = false } = {}) {
  const gh = loadGitHubConfig();
  if (!isGitHubConfigured(gh)) {
    if (!silent) toast('Configura GitHub en Ajustes para sincronizar.', 'error');
    return false;
  }

  state.syncStatus = 'syncing';
  refreshHeader();

  try {
    const res = await pullDataFromGitHub(gh);
    if (res.notFound) {
      state.syncStatus = 'dirty';
      refreshHeader();
      if (!silent) toast('El archivo aún no existe en GitHub. Sube tus datos con Push.', 'default');
      return false;
    }
    state.data = res.data;
    if (!Array.isArray(state.data.sportLogs)) {
      state.data.sportLogs = [];
    }
    state.sha = res.sha;
    state.dirty = false;
    state.syncStatus = 'synced';
    state.lastSyncAt = new Date().toISOString();

    saveCachedData(state.data);
    saveFileSha(state.sha);
    setDirty(false);
    saveLastSyncTime(state.lastSyncAt);

    refreshHeader();
    renderCurrentView();
    if (!silent) {
      toast(`Datos descargados (último cambio: ${state.data.meta?.lastUpdatedBy || '—'}).`, 'success');
    }
    return true;
  } catch (err) {
    state.syncStatus = 'error';
    refreshHeader();
    if (!silent) toast(err.message, 'error');
    return false;
  }
}

async function pushChanges({ silent = false, force = false } = {}) {
  const gh = loadGitHubConfig();
  if (!isGitHubConfigured(gh)) {
    if (!silent) toast('Configura GitHub en Ajustes para sincronizar.', 'error');
    return false;
  }

  state.syncStatus = 'syncing';
  refreshHeader();

  try {
    let targetSha = state.sha;
    if (force) {
      const latest = await pullDataFromGitHub(gh);
      targetSha = latest.sha || null;
    }

    const res = await pushDataToGitHub(gh, state.data, targetSha, state.activeParent);
    state.sha = res.sha;
    state.dirty = false;
    state.syncStatus = 'synced';
    state.lastSyncAt = new Date().toISOString();

    saveFileSha(state.sha);
    setDirty(false);
    saveLastSyncTime(state.lastSyncAt);

    refreshHeader();
    if (state.route === 'settings' || state.route === 'dashboard') {
      renderCurrentView();
    }
    if (!silent) toast('Cambios sincronizados en GitHub.', 'success');
    return true;
  } catch (err) {
    state.syncStatus = 'error';
    refreshHeader();
    if (!silent) toast(err.message, 'error');
    return false;
  }
}

async function syncNow() {
  if (!isGitHubConfigured()) {
    setActiveRoute('settings');
    toast('Configura primero tu repositorio privado de GitHub.', 'default');
    return;
  }
  if (state.dirty) {
    await pushChanges();
  } else {
    await pullChanges();
  }
}

function printMonthlyMenu(monthKey) {
  const printEl = document.getElementById('print-container');
  const keys = Object.keys(state.data.menus || {}).sort().reverse();
  const targetKey = monthKey || state.data.shoppingList?.selectedMonth || keys[0];
  const menu = state.data.menus?.[targetKey];

  if (!menu) {
    toast('No hay ningún menú cargado para imprimir.', 'error');
    return;
  }

  printEl.innerHTML = `
    <div style="margin-bottom:14px;">
      <h1 style="font-size:18pt;margin:0;">${escapeHtml(menu.title || `Menú ${targetKey}`)}</h1>
      <p style="font-size:10pt;color:#444;margin:4px 0 0;">Nayade Salud · Generado el ${new Date().toLocaleDateString('es-ES')} · ${escapeHtml(APP_SIGNATURE)} v${escapeHtml(APP_VERSION)}</p>
    </div>
    ${(menu.weeks || [])
      .map((week) => {
        const activeDays = DAYS_OF_WEEK.filter((d) => Boolean(week.days?.[d.key]));
        const weekHeading = week.label || (week.weekNumber === 5 ? 'Cierre del mes (Días 29–30)' : `Semana ${week.weekNumber}`);
        return `
      <div class="print-menu-week">
        <h2 style="font-size:13pt;margin:0 0 6px;">${escapeHtml(weekHeading)}</h2>
        <table class="print-menu-table">
          <thead>
            <tr>
              <th style="width:12%;">Día</th>
              ${MEAL_TYPES.map((m) => `<th>${escapeHtml(m.label)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${activeDays
              .map((day, idx) => {
                const dayMeals = week.days?.[day.key] || {};
                const dayNumber = (week.weekNumber - 1) * 7 + idx + 1;
                const dayLabel = week.weekNumber === 5 ? `Día ${dayNumber}` : `Día ${dayNumber} (${day.short})`;
                return `
                <tr>
                  <td><strong>${escapeHtml(dayLabel)}</strong></td>
                  ${MEAL_TYPES.map((m) => `<td>${escapeHtml(dayMeals[m.key]?.dish || '—')}</td>`).join('')}
                </tr>
              `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
      })
      .join('')}
  `;

  window.print();
}

const actions = {
  navigate: setActiveRoute,
  rerender: () => renderCurrentView(),
  refreshHeader,
  toast,
  openModal,
  closeModal,
  updateData,
  replaceAllData,
  syncNow,
  forcePull: () => pullChanges({ silent: false }),
  forcePush: () => pushChanges({ silent: false, force: true }),
  printMonthlyMenu
};

function renderCurrentView() {
  const ctx = { state, actions };
  switch (state.route) {
    case 'dashboard':
      renderDashboardView(viewEl, ctx);
      break;
    case 'menu':
      renderMenuShoppingView(viewEl, ctx);
      break;
    case 'diary':
      renderFoodDiaryView(viewEl, ctx);
      break;
    case 'sport':
      renderSportView(viewEl, ctx);
      break;
    case 'growth':
      renderGrowthView(viewEl, ctx);
      break;
    case 'settings':
      renderSettingsView(viewEl, ctx);
      break;
    default:
      renderDashboardView(viewEl, ctx);
  }
}

// Identity Picker Overlay
const welcomeOverlay = document.getElementById('welcome-overlay');

function openIdentityPicker() {
  if (!welcomeOverlay) return;
  welcomeOverlay.querySelectorAll('[data-choose-parent]').forEach((btn) => {
    btn.classList.toggle('is-selected', hasSelectedParent() && btn.dataset.chooseParent === state.activeParent);
  });
  welcomeOverlay.classList.remove('is-hidden');
}

function closeIdentityPicker() {
  welcomeOverlay?.classList.add('is-hidden');
}

welcomeOverlay?.querySelectorAll('[data-choose-parent]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeParent = btn.dataset.chooseParent;
    saveActiveParent(state.activeParent);
    closeIdentityPicker();
    refreshHeader();
    renderCurrentView();
    toast(`¡Hola, ${state.activeParent}! Todo lo que registres irá a tu nombre.`, 'success');
  });
});

// Header & Navigation Events
document.getElementById('header-user-chip')?.addEventListener('click', () => {
  openIdentityPicker();
});

document.getElementById('header-sync-btn')?.addEventListener('click', () => {
  syncNow();
});

document.querySelectorAll('.nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    setActiveRoute(item.dataset.route);
  });
});

// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Handle one-tap magic setup link (#setup=<base64json>) and strip it from URL immediately
function applySetupFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#setup=')) return false;
  try {
    const encoded = decodeURIComponent(hash.slice('#setup='.length));
    const parsed = JSON.parse(atob(encoded));
    if (parsed && parsed.owner && parsed.repo && parsed.token) {
      saveGitHubConfig({
        owner: parsed.owner,
        repo: parsed.repo,
        branch: parsed.branch || 'main',
        path: parsed.path || 'data/nayade_data.json',
        token: parsed.token,
        autoSync: parsed.autoSync !== false
      });
      history.replaceState(null, '', window.location.pathname + window.location.search);
      return true;
    }
  } catch {
    // Ignore malformed hash
  }
  return false;
}

const importedFromMagicLink = applySetupFromHash();

// Boot
refreshHeader();
renderCurrentView();

// Ask "Who are you?" on first launch so each mobile knows whether it's Javier or Verónica
if (!hasSelectedParent()) {
  openIdentityPicker();
}

if (importedFromMagicLink) {
  toast('Conexión con GitHub configurada automáticamente. Descargando datos…', 'success');
  pullChanges({ silent: false });
} else if (isGitHubConfigured() && !state.dirty) {
  // Auto-pull on startup if GitHub is configured and there are no unsaved local changes
  pullChanges({ silent: true });
}
