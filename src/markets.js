async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'spread-finder/1.0'
    }
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}) for ${url}`);
  }

  return response.json();
}

export async function fetchKalshiMarkets(limit = 200) {
  const data = await fetchJson(`https://trading-api.kalshi.com/trade-api/v2/markets?status=open&limit=${limit}`);
  const markets = data?.markets || [];

  return markets
    .map((market) => {
      const yesBid = Number(market?.yes_bid ?? market?.yesBid);
      const yesAsk = Number(market?.yes_ask ?? market?.yesAsk);

      if (!Number.isFinite(yesBid) || !Number.isFinite(yesAsk)) {
        return null;
      }

      return {
        id: market.ticker,
        question: market.title,
        yesPrice: ((yesBid + yesAsk) / 2) / 100,
        url: `https://kalshi.com/markets/${market.event_ticker || ''}/${market.ticker}`
      };
    })
    .filter(Boolean);
}

function parsePolyYesPrice(market) {
  if (Array.isArray(market.outcomes) && Array.isArray(market.outcomePrices)) {
    const yesIndex = market.outcomes.findIndex((outcome) => String(outcome).toLowerCase() === 'yes');
    if (yesIndex >= 0) {
      const rawPrice = Number(market.outcomePrices[yesIndex]);
      if (Number.isFinite(rawPrice)) {
        return rawPrice;
      }
    }
  }

  const direct = Number(market.yesPrice ?? market.lastTradePrice);
  return Number.isFinite(direct) ? direct : NaN;
}

export async function fetchPolymarketMarkets(limit = 500) {
  const data = await fetchJson(`https://gamma-api.polymarket.com/markets?active=true&closed=false&limit=${limit}`);
  const markets = Array.isArray(data) ? data : [];

  return markets
    .map((market) => {
      const yesPrice = parsePolyYesPrice(market);
      if (!Number.isFinite(yesPrice)) {
        return null;
      }

      return {
        id: market.id,
        question: market.question,
        yesPrice,
        url: `https://polymarket.com/event/${market.slug || market.id}`
      };
    })
    .filter(Boolean);
}
