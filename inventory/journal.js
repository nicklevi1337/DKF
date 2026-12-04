// Журнал миссий: Дата / Миссия (локация) / Игра / Статус / Описание.
// Хранится в localStorage под ключом героя (hero.storage.journal), формат как раньше:
// [{ id, name: дата, link: картинка локации, title: игра, img: картинка статуса, comment }]
import { asset, isExternal } from '../src/lib/asset.js';
import { readJSON, writeJSON } from '../src/lib/storage.js';
import { openPopup, closePopup, bindPopupClose } from '../src/lib/popup.js';

// Старые записи хранят просто имя файла ("АВ-1.png") — оно лежит в inventory/img/.
const iconSrc = (value) => {
  if (!value) return '';
  if (isExternal(value)) return value;
  if (value.includes('/')) return asset(value);
  return asset(`inventory/img/${value}`);
};

export function initJournal({ storageKey }) {
  const container = document.querySelector('.journal');
  const template = document.getElementById('journal-row-template');
  const addButton = document.querySelector('.journal__add');
  const popup = document.querySelector('.popup_type_stats');
  const form = popup.querySelector('form');

  let rows = readJSON(storageKey, []);
  if (!Array.isArray(rows)) rows = [];
  let editingId = null;

  const save = () => writeJSON(storageKey, rows);

  function createRow(data) {
    const el = template.content.firstElementChild.cloneNode(true);
    el.querySelector('.number__subtitle').textContent = data.name;
    const mission = el.querySelector('.mission__icon');
    mission.src = iconSrc(data.link);
    mission.alt = data.link || '';
    el.querySelector('.game-text__icon').textContent = data.title;
    const status = el.querySelector('.status__text');
    status.src = iconSrc(data.img);
    status.alt = data.img || '';
    el.querySelector('.comment__text').textContent = data.comment;

    el.querySelector('.journal__row-deletebtn').addEventListener('click', () => {
      // раньше удаление шло по дате (name) и сносило не ту запись — теперь по id
      rows = rows.filter((r) => String(r.id) !== String(data.id));
      save();
      el.remove();
    });

    el.querySelector('.journal__row-editbtn').addEventListener('click', () => {
      editingId = data.id;
      form.elements.day.value = data.name || '';
      form.elements.icon.value = data.link || '';
      form.elements.play.value = data.title || '';
      form.elements.status.value = data.img || '';
      form.elements.comment.value = data.comment || '';
      openPopup(popup);
    });

    return el;
  }

  function renderAll() {
    container.replaceChildren(...rows.map(createRow));
  }

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const entry = {
      id: editingId ?? Date.now(),
      name: form.elements.day.value,
      link: form.elements.icon.value,
      title: form.elements.play.value,
      img: form.elements.status.value,
      comment: form.elements.comment.value,
    };
    const idx = rows.findIndex((r) => String(r.id) === String(entry.id));
    if (idx === -1) rows.push(entry);
    else rows[idx] = entry;

    save();
    renderAll();
    closePopup(popup);
    form.reset();
    editingId = null;
  });

  addButton.addEventListener('click', () => {
    editingId = null;
    form.reset();
    openPopup(popup);
  });

  bindPopupClose(popup, () => {
    editingId = null;
    form.reset();
  });

  renderAll();
}
