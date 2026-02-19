import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchKalshiMarkets, fetchPolymarketMarkets } from './src/markets.js';
import { findSpreadOpportunities } from './src/opportunities.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const publicDir = join(__dirname, 'public');
const port = Number(process.env.PORT || 3000);

const MIME_BY_EXT = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': MIME_BY_EXT['.json'] });
  response.end(JSON.stringify(payload));
}

async function serveStatic(pathname, response) {
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const safePath = normalize(requestedPath).replace(/^([.][.][/\\])+/, '');
  const filePath = join(publicDir, safePath);

  try {
    const body = await readFile(filePath);
    const ext = extname(filePath);
    response.writeHead(200, { 'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host}`);

  if (url.pathname === '/api/opportunities') {
    const minEdgeBps = Number(url.searchParams.get('minEdgeBps') || 200);

    try {
      const [kalshi, polymarket] = await Promise.all([
        fetchKalshiMarkets(),
        fetchPolymarketMarkets()
      ]);

      const opportunities = findSpreadOpportunities(kalshi, polymarket, minEdgeBps);
      sendJson(response, 200, {
        generatedAt: new Date().toISOString(),
        counts: {
          kalshi: kalshi.length,
          polymarket: polymarket.length,
          opportunities: opportunities.length
        },
        opportunities
      });
    } catch (error) {
      sendJson(response, 500, {
        error: 'Failed to gather market data',
        detail: error instanceof Error ? error.message : String(error)
      });
    }

    return;
  }

  await serveStatic(url.pathname, response);
}).listen(port, () => {
  console.log(`Spread finder running on http://localhost:${port}`);
});
