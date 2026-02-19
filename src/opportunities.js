const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'to', 'for', 'on', 'at', 'is', 'are', 'be', 'will', 'with'
]);

export function normalizeQuestion(question) {
  return question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token && !STOP_WORDS.has(token))
    .join(' ')
    .trim();
}

export function buildOpportunityRow(kalshi, polymarket, minEdgeBps = 200) {
  const kalshiYes = Number(kalshi.yesPrice);
  const polyYes = Number(polymarket.yesPrice);

  if (!Number.isFinite(kalshiYes) || !Number.isFinite(polyYes)) {
    return null;
  }

  const edge = Math.abs(kalshiYes - polyYes);
  if (edge * 10000 < minEdgeBps) {
    return null;
  }

  const cheaperVenue = kalshiYes < polyYes ? 'Kalshi' : 'Polymarket';
  const richerVenue = cheaperVenue === 'Kalshi' ? 'Polymarket' : 'Kalshi';

  return {
    key: `${kalshi.id}|${polymarket.id}`,
    question: kalshi.question,
    kalshi,
    polymarket,
    edge,
    cheaperVenue,
    richerVenue,
    spreadBps: Math.round(edge * 10000)
  };
}

export function findSpreadOpportunities(kalshiMarkets, polymarketMarkets, minEdgeBps = 200) {
  const polyByNormalizedQuestion = new Map();

  for (const market of polymarketMarkets) {
    const normalized = normalizeQuestion(market.question);
    if (!normalized) {
      continue;
    }

    if (!polyByNormalizedQuestion.has(normalized)) {
      polyByNormalizedQuestion.set(normalized, []);
    }

    polyByNormalizedQuestion.get(normalized).push(market);
  }

  const opportunities = [];

  for (const market of kalshiMarkets) {
    const normalized = normalizeQuestion(market.question);
    const possibleMatches = polyByNormalizedQuestion.get(normalized) || [];

    for (const polyMarket of possibleMatches) {
      const row = buildOpportunityRow(market, polyMarket, minEdgeBps);
      if (row) {
        opportunities.push(row);
      }
    }
  }

  return opportunities.sort((a, b) => b.edge - a.edge);
}
