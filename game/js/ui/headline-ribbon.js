// The paper ribbon over the water that says what to do next.
export function createHeadline(el) {
  let current = '';
  return {
    show(main, hint = '') {
      const key = `${main}|${hint}`;
      if (key === current) return;
      current = key;
      el.innerHTML = '';
      const mainEl = document.createElement('div');
      mainEl.className = 'headline-main';
      mainEl.textContent = main;
      el.appendChild(mainEl);
      if (hint) {
        const hintEl = document.createElement('div');
        hintEl.className = 'headline-hint';
        hintEl.textContent = hint;
        el.appendChild(hintEl);
      }
      el.hidden = false;
    },
    hide() {
      el.hidden = true;
      current = '';
    },
  };
}
