// Выпадающий список картинок под инпутом (локация / статус в журнале миссий).
// Раньше это были два почти одинаковых файла: list.js и status.js.
import { asset } from '../src/lib/asset.js';

export function initIconPicker({ input, list, icons, folder = 'inventory/img/' }) {
  let built = false;

  const build = () => {
    if (built) return;
    built = true;
    icons.forEach((name) => {
      const img = document.createElement('img');
      img.src = asset(folder + name);
      img.alt = name;
      img.title = name;
      img.loading = 'lazy';
      img.addEventListener('error', () => console.warn('[icon-picker] нет картинки:', img.src));
      img.addEventListener('click', () => {
        input.value = name;
        list.style.display = 'none';
      });
      list.append(img);
    });
  };

  input.addEventListener('focus', () => {
    build();
    list.style.display = 'flex';
  });

  document.addEventListener('click', (evt) => {
    if (!input.contains(evt.target) && !list.contains(evt.target)) {
      list.style.display = 'none';
    }
  });
}
