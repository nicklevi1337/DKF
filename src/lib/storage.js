// Обёртка над localStorage: не падает в приватном режиме / OBS и на битом JSON.

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return value ?? fallback;
  } catch (e) {
    console.warn(`[storage] не удалось прочитать "${key}"`, e);
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`[storage] не удалось сохранить "${key}"`, e);
  }
}

export function readText(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeText(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn(`[storage] не удалось сохранить "${key}"`, e);
  }
}
