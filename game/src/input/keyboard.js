// Keyboard: arrows or WASD ride (hold to keep riding), letters fire tools and menus.
const DIR_KEYS = {
  ArrowRight: [1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowDown: [0, 1], KeyS: [0, 1], ArrowUp: [0, -1], KeyW: [0, -1],
};
const ACTION_KEYS = {
  Enter: 'confirm', Space: 'confirm', KeyL: 'ladder', KeyK: 'kite', KeyC: 'chalk',
  KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyR: 'restart',
};

export function createKeyboard(target, onAction) {
  const held = [];
  window.addEventListener('keydown', (e) => {
    if (DIR_KEYS[e.code]) {
      if (!held.includes(e.code)) held.push(e.code);
      e.preventDefault();
      return;
    }
    const action = ACTION_KEYS[e.code];
    if (action && !e.repeat) { onAction(action); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    const i = held.indexOf(e.code);
    if (i >= 0) held.splice(i, 1);
  });
  window.addEventListener('blur', () => { held.length = 0; });
  target.focus();
  return {
    // the most recently pressed direction wins, so corners feel instant
    heldDirection: () => (held.length ? DIR_KEYS[held[held.length - 1]] : null),
    clearHeld: () => { held.length = 0; },
  };
}
