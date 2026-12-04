// Кубики d6: выбираешь количество, жмёшь «Проверь удачу!», получаешь сумму.
import { asset } from '../src/lib/asset.js';

const faces = [1, 2, 3, 4, 5, 6].map((n) => asset(`roll-dice/Dice-${n}.svg`));
const ROLL_MS = 1000;

const diceContainer = document.getElementById('dice-container');
const diceCountSelect = document.getElementById('dice-count');
const total = document.getElementById('total');
const rollButton = document.getElementById('roll-button');

function createDice(count) {
  diceContainer.replaceChildren(
    ...Array.from({ length: count }, (_, i) => {
      const img = document.createElement('img');
      img.className = 'dice';
      img.id = `dice-${i + 1}`;
      img.alt = '';
      return img;
    }),
  );
}

function rollDice() {
  const dice = diceContainer.querySelectorAll('.dice');
  rollButton.disabled = true;
  dice.forEach((die) => die.classList.add('roll'));

  setTimeout(() => {
    let sum = 0;
    dice.forEach((die) => {
      const value = Math.floor(Math.random() * 6);
      die.src = faces[value];
      die.alt = String(value + 1);
      sum += value + 1;
    });
    total.textContent = `Ваше число: ${sum}`;
    dice.forEach((die) => die.classList.remove('roll'));
    rollButton.disabled = false;
  }, ROLL_MS);
}

diceCountSelect.addEventListener('change', () => createDice(Number(diceCountSelect.value)));
rollButton.addEventListener('click', rollDice);

createDice(Number(diceCountSelect.value));
