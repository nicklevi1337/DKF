// Кредиты и жетоны героя: число в карточке + попап для редактирования.
import { readText, writeText } from '../src/lib/storage.js';
import { openPopup, closePopup, bindPopupClose } from '../src/lib/popup.js';

function initCounter({ text, button, popup, storageKey }) {
  const form = popup.querySelector('form');
  const input = form.elements.value;

  const saved = readText(storageKey);
  if (saved !== null) text.textContent = saved;

  button.addEventListener('click', () => {
    input.value = text.textContent;
    openPopup(popup);
    input.focus();
  });

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    text.textContent = input.value;
    writeText(storageKey, input.value);
    closePopup(popup);
    form.reset();
  });

  bindPopupClose(popup);
}

export function initBank({ storage }) {
  initCounter({
    text: document.querySelector('.game__text'),
    button: document.querySelector('.game__button'),
    popup: document.querySelector('.popup_type_game'),
    storageKey: storage.credits,
  });
  initCounter({
    text: document.querySelector('.points__text'),
    button: document.querySelector('.points__button'),
    popup: document.querySelector('.popup_type_points'),
    storageKey: storage.tokens,
  });
}
