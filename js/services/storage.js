const KEYS = {
  GITHUB_CONFIG: 'nayade_github_config_v1',
  ACTIVE_PARENT: 'nayade_active_parent_v1',
  PARENT_SELECTED: 'nayade_parent_selected_v1',
  DATA_CACHE: 'nayade_data_cache_v1',
  FILE_SHA: 'nayade_github_sha_v1',
  DIRTY_FLAG: 'nayade_dirty_flag_v1',
  LAST_SYNC: 'nayade_last_sync_v1'
};

export const DEFAULT_GITHUB_CONFIG = {
  owner: 'Tanire',
  repo: 'Nayade-Fit',
  branch: 'main',
  path: 'data/nayade_data.json',
  token: '',
  autoSync: true
};

export function loadGitHubConfig() {
  try {
    const raw = localStorage.getItem(KEYS.GITHUB_CONFIG);
    if (!raw) return { ...DEFAULT_GITHUB_CONFIG };
    return { ...DEFAULT_GITHUB_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_GITHUB_CONFIG };
  }
}

export function saveGitHubConfig(config) {
  const clean = {
    owner: (config.owner || '').trim(),
    repo: (config.repo || '').trim(),
    branch: (config.branch || 'main').trim() || 'main',
    path: (config.path || 'data/nayade_data.json').trim().replace(/^\/+/, ''),
    token: (config.token || '').trim(),
    autoSync: config.autoSync !== false
  };
  localStorage.setItem(KEYS.GITHUB_CONFIG, JSON.stringify(clean));
  return clean;
}

export function isGitHubConfigured(config = loadGitHubConfig()) {
  return Boolean(config.owner && config.repo && config.path && config.token);
}

export function loadActiveParent() {
  return localStorage.getItem(KEYS.ACTIVE_PARENT) || 'Javier';
}

export function hasSelectedParent() {
  return localStorage.getItem(KEYS.PARENT_SELECTED) === 'true';
}

export function saveActiveParent(parentName) {
  localStorage.setItem(KEYS.ACTIVE_PARENT, parentName);
  localStorage.setItem(KEYS.PARENT_SELECTED, 'true');
}

export function loadCachedData() {
  try {
    const raw = localStorage.getItem(KEYS.DATA_CACHE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCachedData(data) {
  localStorage.setItem(KEYS.DATA_CACHE, JSON.stringify(data));
}

export function loadFileSha() {
  return localStorage.getItem(KEYS.FILE_SHA) || null;
}

export function saveFileSha(sha) {
  if (sha) {
    localStorage.setItem(KEYS.FILE_SHA, sha);
  } else {
    localStorage.removeItem(KEYS.FILE_SHA);
  }
}

export function isDirty() {
  return localStorage.getItem(KEYS.DIRTY_FLAG) === 'true';
}

export function setDirty(dirty) {
  localStorage.setItem(KEYS.DIRTY_FLAG, dirty ? 'true' : 'false');
}

export function loadLastSyncTime() {
  return localStorage.getItem(KEYS.LAST_SYNC) || null;
}

export function saveLastSyncTime(isoString = new Date().toISOString()) {
  localStorage.setItem(KEYS.LAST_SYNC, isoString);
}
