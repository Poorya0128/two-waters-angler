// The fishing phases and which moves between them are legal.
export const PHASES = [
  'ready', 'charging', 'flight', 'sinking', 'waiting', 'interested',
  'take', 'fighting', 'landing', 'card', 'reeling-in', 'skitter',
];
const MOVES = {
  ready: ['charging'],
  charging: ['flight', 'ready'],
  flight: ['sinking', 'skitter'],
  skitter: ['sinking', 'ready'],
  sinking: ['waiting'],
  waiting: ['interested', 'take', 'reeling-in', 'ready'],
  interested: ['take', 'waiting', 'reeling-in', 'ready'],
  take: ['fighting', 'waiting', 'ready'],
  fighting: ['landing', 'ready'],
  landing: ['card'],
  card: ['ready'],
  'reeling-in': ['ready'],
};
export function canMove(from, to) {
  return (MOVES[from] || []).includes(to);
}
