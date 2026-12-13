// The day ledger: every catch, the bonuses, and closing the day exactly once.
export function emptyLedger(day, startPurse) {
  return {
    day, startPurse, waters: [], catches: [],
    casts: 0, snaps: 0, thrown: 0, snags: 0, spools: 0,
    summary: null,
  };
}

export function ledgerTotals(ledger) {
  let fishSold = 0;
  let bonuses = 0;
  let newSpecies = 0;
  let ordersFilled = 0;
  let bestBeats = 0;
  for (const c of ledger.catches) {
    fishSold += c.value;
    bonuses += c.bonus || 0;
    if (c.newSpecies) newSpecies++;
    if (c.orderBonus) ordersFilled++;
    if (c.bestBonus) bestBeats++;
  }
  return {
    fishSold, bonuses, total: fishSold + bonuses,
    newSpecies, ordersFilled, bestBeats,
    catches: ledger.catches.length,
  };
}

export function closeDay(ledger, purse) {
  if (ledger.summary) return ledger.summary;
  const totals = ledgerTotals(ledger);
  ledger.summary = {
    ...totals,
    startPurse: ledger.startPurse,
    endPurse: purse + totals.total,
    casts: ledger.casts,
    snaps: ledger.snaps,
  };
  return ledger.summary;
}
