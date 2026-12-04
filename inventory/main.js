// Инвентарь героя: /inventory/?hero=erik
// Один шаблон вместо семи копий inventory/<hero>-inventory/.
import { getHero } from '../src/data/heroes.js';
import { inventoryItems } from '../src/data/inventory-items.js';
import { locationIcons, statusIcons } from '../src/data/journal-icons.js';
import { asset } from '../src/lib/asset.js';
import { initCells } from './cells.js';
import { initJournal } from './journal.js';
import { initBank } from './bank.js';
import { initIconPicker } from './icon-picker.js';

const params = new URLSearchParams(location.search);
const hero = getHero(params.get('hero'));

if (!hero) {
  // без ?hero= или с неизвестным героем — отправляем на выбор героя
  location.replace(new URL('../heroes/', location.href));
} else {
  // Старые инвентари умели держать несколько наборов ячеек через ?что-угодно.
  // Редиректы со старых адресов кладут это в ?s=, ключ остаётся прежним.
  const suffix = (params.get('s') ?? '').substring(0, 19);

  document.title = `${hero.name} — инвентарь ДКФ`;
  document.querySelector('[data-hero="title"]').textContent = `${hero.name} "${hero.nick}"`;
  const portrait = document.querySelector('[data-hero="portrait"]');
  portrait.src = asset(hero.portrait);
  portrait.alt = hero.name;
  document.querySelector('[data-hero="bankButton"]').textContent = hero.bankButton;

  initBank({ storage: hero.storage });
  initCells({
    root: document,
    items: inventoryItems,
    storageKey: hero.storage.cells + suffix,
  });
  initJournal({ storageKey: hero.storage.journal });

  initIconPicker({
    input: document.getElementById('iconInput'),
    list: document.getElementById('imageList'),
    icons: locationIcons,
  });
  initIconPicker({
    input: document.getElementById('statusInput'),
    list: document.getElementById('statusList'),
    icons: statusIcons,
  });
}

