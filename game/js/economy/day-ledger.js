// The day ledger: every catch, bonuses (new species, orders, 10% day's best), and pay-once close (§2.14).
export function emptyLedger(day, startPurse) {
  return {
    day,
    startPurse,
    waters: [],
    catches: [],
    casts: 0,
    snaps: 0,
    thrown: 0,
    snags: 0,
    spools: 0,
    summary: null,
  };
}

export function recordCatchInLedger(ledger, record) {
  ledger.catches.push(record);
}

export function ledgerTotals(ledger, orders = null) {
  let fishSold = 0;
  let newSpecies = 0;
  let ordersBonus = 0;
  let ordersFilled = 0;
  let bestCatch = null;

  for (const c of ledger.catches) {
    const coin = c.coin ?? c.value ?? 0;
    fishSold += coin;
    if (c.isNew || c.newSpecies) newSpecies++;
    if (!orders && c.orderBonus) {
      ordersFilled++;
      ordersBonus += c.orderBonus;
    }
    if (!bestCatch || coin > (bestCatch.coin ?? bestCatch.value ?? 0)) {
      bestCatch = c;
    }
  }

  if (Array.isArray(orders)) {
    for (const o of orders) {
      if (o.filled) {
        ordersFilled++;
        ordersBonus += o.reward ?? o.bonus ?? 0;
      }
    }
  }

  const newSpeciesBonus = newSpecies * 50;
  const bestCoin = bestCatch ? (bestCatch.coin ?? bestCatch.value ?? 0) : 0;
  const bestCatchBonus = bestCoin > 0 ? Math.round(bestCoin * 0.10) : 0;
  const bonuses = newSpeciesBonus + ordersBonus + bestCatchBonus;

  return {
    fishSold,
    bonuses,
    newSpecies,
    newSpeciesBonus,
    ordersFilled,
    ordersBonus,
    bestCatch,
    bestCatchBonus,
    total: fishSold + bonuses,
    catches: ledger.catches.length,
  };
}

export function closeDay(ledger, purse, orders = null) {
  if (ledger.summary) return ledger.summary;
  const totals = ledgerTotals(ledger, orders);
  const startPurse = ledger.startPurse ?? purse;
  ledger.summary = {
    ...totals,
    startPurse,
    endPurse: purse + totals.total,
    purseBefore: purse,
    purseAfter: purse + totals.total,
    casts: ledger.casts,
    snaps: ledger.snaps,
  };
  return ledger.summary;
}
