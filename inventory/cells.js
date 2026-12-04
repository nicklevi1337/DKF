// Ячейки инвентаря. Логика старого index.js (open-hpg-2-inventory by shtrih), но без jQuery.
//
// Формат состояния в localStorage совместим со старыми страницами:
// [{ item: { img, title, count }, count, isNotSlot, inverted }, {}, ...]
import { asset } from '../src/lib/asset.js';
import { readJSON, writeJSON } from '../src/lib/storage.js';


// Старые сохранения хранят пути относительно страницы героя: "images/051.png".
const normalizeImg = (img) => (img && /^images\//.test(img) ? `inventory/${img}` : img);

export function initCells({ root, items, storageKey }) {
  const archive = root.querySelector('.archive');
  const selector = root.querySelector('.selector');
  const selectorList = selector.querySelector('ul');
  const addButton = root.querySelector('.add-cell');

  let selectedIndex = null;

  const load = () => {
    const saved = readJSON(storageKey, []);
    const cells = Array.isArray(saved) && saved.length ? saved : [{}, {}, {}];
    return cells.map((c) => {
      const cell = c && typeof c === 'object' ? c : {};
      if (cell.item) cell.item = { ...cell.item, img: normalizeImg(cell.item.img) };
      return cell;
    });
  };

  let cells = load();
  const save = () => writeJSON(storageKey, cells);

  // --- контролы (показываются при наведении на ячейку) ---
  const controls = document.createElement('div');
  controls.className = 'controls';
  controls.innerHTML = `
    <a href="#" class="dec" title="Уменьшить кол-во зарядов/прочность">–</a>
    <a href="#" class="inc" title="Увеличить кол-во зарядов/прочность">+</a>
    <a href="#" class="inversion" title="Инвертировать">↑</a>
    <input type="checkbox" title="Предмет, не занимающий слот в инвентаре" />
    <a href="#" class="remove" title="Удалить ячейку">×</a>`;
  const notSlotCheckbox = controls.querySelector('input');

  const indexOf = (cellEl) => Array.prototype.indexOf.call(archive.children, cellEl);

  controls.addEventListener('click', (evt) => {
    const cellEl = evt.target.closest('.cell');
    if (!cellEl) return;
    const isControl = evt.target === notSlotCheckbox || evt.target.matches('.inc, .dec, .inversion, .remove');
    // клик по фону панели — пусть дойдёт до ячейки (откроет выбор предмета)
    if (!isControl) return;
    evt.stopPropagation();

    const idx = indexOf(cellEl);
    const cell = cells[idx];

    if (evt.target === notSlotCheckbox) {
      cell.isNotSlot = notSlotCheckbox.checked;
    } else if (evt.target.matches('.inc')) {
      cell.count = cell.count ? cell.count + 1 : 2;
    } else if (evt.target.matches('.dec')) {
      if (cell.count > 1) cell.count -= 1;
      else cells[idx] = {}; // заряды кончились — ячейка пустеет
    } else if (evt.target.matches('.inversion')) {
      cell.inverted = !cell.inverted;
    } else {
      cells.splice(idx, 1);
      controls.remove();
      cellEl.remove();
      if (selectedIndex === idx) closeSelector();
      save();
      evt.preventDefault();
      return;
    }

    if (evt.target !== notSlotCheckbox) evt.preventDefault();
    render(idx);
    save();
  });

  // --- рендер одной ячейки ---
  function render(idx) {
    const cellEl = archive.children[idx];
    const cell = cells[idx] || {};
    const img = cellEl.querySelector('img');
    const count = cellEl.querySelector('.count');

    if (cell.item) {
      img.src = asset(cell.item.img);
      img.title = cell.item.title;
    } else {
      img.removeAttribute('src');
      img.title = '';
    }
    img.classList.toggle('inverted', Boolean(cell.inverted));
    cellEl.classList.toggle('not-slot', Boolean(cell.isNotSlot));

    count.textContent = cell.count ?? '';
    count.style.display = cell.count > 1 ? '' : 'none';
  }

  function createCellEl() {
    const el = document.createElement('div');
    el.className = 'cell';
    el.innerHTML = '<img alt=""><div class="count" style="display:none">1</div>';
    el.addEventListener('mouseenter', () => {
      notSlotCheckbox.checked = Boolean(cells[indexOf(el)]?.isNotSlot);
      el.append(controls);
    });
    el.addEventListener('mouseleave', () => controls.remove());
    el.addEventListener('click', () => onCellClick(indexOf(el)));
    archive.append(el);
    return el;
  }

  // --- выбор предмета ---
  function selectCell(idx) {
    selectedIndex = idx;
    [...archive.children].forEach((el, i) => el.classList.toggle('active', i === idx));
  }

  function closeSelector() {
    selector.style.display = 'none';
    selectCell(null);
  }

  function onCellClick(idx) {
    const isOpen = selector.style.display === 'block';
    if (isOpen && selectedIndex === idx) {
      closeSelector();
      return;
    }
    selector.style.display = 'block';
    selectCell(idx);
  }

  items.forEach((item) => {
    const li = document.createElement('li');
    const img = document.createElement('img');
    img.src = asset(item.img);
    img.title = item.title;
    img.alt = item.title;
    img.loading = 'lazy';
    li.append(img);
    li.addEventListener('click', () => {
      if (selectedIndex === null) return;
      cells[selectedIndex] = {
        item: { img: item.img, title: item.title, count: item.count },
        count: item.count || 1,
        isNotSlot: item.isNotSlot || false,
      };
      render(selectedIndex);
      save();
      closeSelector();
    });
    selectorList.append(li);
  });

  addButton.addEventListener('click', () => {
    cells.push({});
    createCellEl();
    render(cells.length - 1);
    save();
  });

  cells.forEach((_, i) => {
    createCellEl();
    render(i);
  });
}
