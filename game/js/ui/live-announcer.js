// Screen-reader announcements for the important moments.
export function createAnnouncer(el) {
  return {
    say(text) {
      el.textContent = '';
      window.setTimeout(() => { el.textContent = text; }, 30);
    },
  };
}
