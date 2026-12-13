// Which screens exist and how the day moves between them.
export const SCREENS = ['title', 'map', 'fishing', 'shop', 'ledger'];
export function canGo(from, to) {
  const moves = {
    title: ['map', 'fishing'],
    map: ['fishing', 'shop', 'title'],
    fishing: ['map', 'shop', 'ledger', 'title'],
    shop: ['map', 'fishing'],
    ledger: ['map', 'shop'],
  };
  return (moves[from] || []).includes(to);
}
