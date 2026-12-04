// Лор: раскрытие подсписков по клику.
// (раньше были index.js + list.js, которые вешали обработчики на одни и те же элементы)

document.querySelectorAll('.list > li').forEach((item) => {
  const sublist = item.querySelector('.sublist');
  if (sublist) {
    item.addEventListener('click', () => sublist.classList.toggle('active'));
  }
});

const listLink = document.querySelector('.list__link-2');
const firstSublist = document.querySelector('.sublist');
if (listLink && firstSublist) {
  listLink.addEventListener('click', () => {
    const hidden = firstSublist.style.display === 'none' || firstSublist.style.display === '';
    firstSublist.style.display = hidden ? 'block' : 'none';
  });
}
