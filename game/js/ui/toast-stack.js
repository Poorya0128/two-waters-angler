// Small announcements that slide in over the water and leave on their own.
export function createToastStack(el) {
  let queue = [];
  return {
    push(text, kind = 'info') {
      const toast = document.createElement('div');
      toast.className = `toast ${kind === 'info' || kind === 'good' ? '' : kind}`;
      toast.textContent = text;
      el.appendChild(toast);
      queue.push(toast);
      while (queue.length > 3) {
        const old = queue.shift();
        old.remove();
      }
      window.setTimeout(() => {
        toast.classList.add('leaving');
        window.setTimeout(() => {
          toast.remove();
          queue = queue.filter((t) => t !== toast);
        }, 320);
      }, 3400);
    },
    clear() {
      el.innerHTML = '';
      queue = [];
    },
  };
}
