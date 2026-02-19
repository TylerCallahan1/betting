const rowsEl = document.getElementById('rows');
const statusEl = document.getElementById('status');
const refreshButtonEl = document.getElementById('refreshButton');
const minEdgeEl = document.getElementById('minEdge');

function formatPct(value) {
  return `${(value * 100).toFixed(2)}%`;
}

function renderRows(opportunities) {
  rowsEl.innerHTML = '';

  if (!opportunities.length) {
    const row = document.createElement('tr');
    row.innerHTML = `<td colspan="5" class="empty">No matched opportunities found at this threshold.</td>`;
    rowsEl.append(row);
    return;
  }

  for (const item of opportunities) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <strong>${item.question}</strong><br />
        <small>
          <a href="${item.kalshi.url}" target="_blank" rel="noreferrer">Kalshi</a> ·
          <a href="${item.polymarket.url}" target="_blank" rel="noreferrer">Polymarket</a>
        </small>
      </td>
      <td>${formatPct(item.kalshi.yesPrice)}</td>
      <td>${formatPct(item.polymarket.yesPrice)}</td>
      <td>${item.spreadBps}</td>
      <td>Buy YES on <strong>${item.cheaperVenue}</strong>, sell/hedge on <strong>${item.richerVenue}</strong></td>
    `;
    rowsEl.append(row);
  }
}

async function load() {
  const minEdgeBps = Number(minEdgeEl.value || 200);
  statusEl.textContent = 'Loading market data from Kalshi + Polymarket...';

  try {
    const response = await fetch(`/api/opportunities?minEdgeBps=${minEdgeBps}`);
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.detail || payload.error || 'Unknown API error');
    }

    statusEl.textContent = `Last refresh: ${new Date(payload.generatedAt).toLocaleString()} · Kalshi ${payload.counts.kalshi} · Polymarket ${payload.counts.polymarket} · Opportunities ${payload.counts.opportunities}`;
    renderRows(payload.opportunities);
  } catch (error) {
    statusEl.textContent = `Error: ${error.message}`;
    rowsEl.innerHTML = '';
  }
}

refreshButtonEl.addEventListener('click', load);
load();
