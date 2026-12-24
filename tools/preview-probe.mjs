// R-25 (the flake half): the four remote component previews live on GitHub Releases, so a probe of them measures the
// network as much as the repository. A URL that produces no response at all, or a 429/5xx, is the network's problem and
// must be reported as NOT RUN rather than as a red test - and a 4xx is the repository's and must stay red. This module
// is the decision on its own so both branches can be tested without a network.
export const TIMEOUT_MS = 8000;

// Returns one entry per URL that produced no usable response: `${url}: ${reason}`. Empty means every URL answered.
export async function unreachablePreviews(urls, { fetchImpl = fetch, timeoutMs = TIMEOUT_MS } = {}) {
  const out = [];
  for (const url of urls) {
    try {
      const r = await fetchImpl(url, { method: 'HEAD', signal: AbortSignal.timeout(timeoutMs) });
      if (r.status === 429 || r.status >= 500) out.push(`${url}: HTTP ${r.status}`);
    } catch (e) {
      out.push(`${url}: ${String(e?.cause?.code || e?.name || e).split('\n')[0]}`);
    }
  }
  return out;
}
