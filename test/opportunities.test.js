import test from 'node:test';
import assert from 'node:assert/strict';
import { findSpreadOpportunities, normalizeQuestion } from '../src/opportunities.js';

test('normalizeQuestion strips punctuation and stopwords', () => {
  assert.equal(normalizeQuestion('Will the FED cut rates in 2026?'), 'fed cut rates 2026');
});

test('findSpreadOpportunities matches normalized question and computes edge', () => {
  const kalshi = [{ id: 'k1', question: 'Will BTC be above $100k by Dec 31?', yesPrice: 0.33 }];
  const poly = [{ id: 'p1', question: 'BTC above 100k by Dec 31', yesPrice: 0.41 }];

  const opportunities = findSpreadOpportunities(kalshi, poly, 200);
  assert.equal(opportunities.length, 1);
  assert.equal(opportunities[0].spreadBps, 800);
  assert.equal(opportunities[0].cheaperVenue, 'Kalshi');
});
