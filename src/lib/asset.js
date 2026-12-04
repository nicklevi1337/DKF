// Путь к файлу из public/ с учётом base (на GitHub Pages сайт живёт в /DKF/).
// asset('inventory/images/051.png') -> '/DKF/inventory/images/051.png'
export const asset = (path) => import.meta.env.BASE_URL + String(path).replace(/^\.?\//, '');

// Внешние ссылки и data: оставляем как есть.
export const isExternal = (src) => /^(https?:|data:|blob:)/i.test(src);
