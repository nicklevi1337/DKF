// Попапы в стиле проекта: класс .popup_opened, закрытие по оверлею, крестику и Esc.

const OPENED = 'popup_opened';

function onEsc(evt) {
  if (evt.key === 'Escape') {
    document.querySelectorAll(`.${OPENED}`).forEach(closePopup);
  }
}

export function openPopup(popup) {
  popup.classList.add(OPENED);
  document.addEventListener('keydown', onEsc);
}

export function closePopup(popup) {
  popup.classList.remove(OPENED);
  if (!document.querySelector(`.${OPENED}`)) {
    document.removeEventListener('keydown', onEsc);
  }
}

// Вешает закрытие по клику на оверлей и на любую .popup__close внутри.
export function bindPopupClose(popup, onClose) {
  popup.addEventListener('mousedown', (evt) => {
    const isOverlay = evt.target === popup;
    const isCloseBtn = evt.target.closest('.popup__close');
    if (isOverlay || isCloseBtn) {
      closePopup(popup);
      onClose?.();
    }
  });
}
