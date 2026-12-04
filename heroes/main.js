// Страница героев: карточки + попап «Разыскивается» для каждого. Данные — src/data/heroes.js
import { heroes } from '../src/data/heroes.js';
import { asset } from '../src/lib/asset.js';
import { openPopup, bindPopupClose } from '../src/lib/popup.js';

const nav = document.querySelector('.heroes');
const cardTemplate = document.getElementById('hero-card-template');
const popupTemplate = document.getElementById('hero-popup-template');

function createPopup(hero) {
  const popup = popupTemplate.content.firstElementChild.cloneNode(true);
  const field = (name) => popup.querySelector(`[data-field="${name}"]`);
  const { wanted } = hero;

  popup.classList.add(`popup_type_${hero.id}`);
  field('code').textContent = wanted.code;
  field('image').src = asset(wanted.image);
  field('image').alt = wanted.imageAlt;
  field('age').textContent = wanted.age;
  field('name').textContent = hero.name;
  field('nick').textContent = hero.nick;
  field('weapon').textContent = wanted.weapon;
  field('reward').textContent = wanted.reward;
  field('story0').textContent = wanted.story[0];
  field('story1').textContent = wanted.story[1];

  bindPopupClose(popup);
  document.body.append(popup);
  return popup;
}

heroes.forEach((hero) => {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  const link = card.querySelector('.heroes__card');
  link.href = `../inventory/?hero=${hero.id}`;
  link.title = `Инвентарь: ${hero.name} "${hero.nick}"`;
  link.style.setProperty('--card-image', `url("${asset(hero.card)}")`);
  if (hero.cardColor) link.style.setProperty('--card-color', hero.cardColor);

  const popup = createPopup(hero);
  card.querySelector('.element__wanted').addEventListener('click', () => openPopup(popup));

  nav.append(card);
});
