function getDayKey() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function isHardReload() {
  try {
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation');
    if (nav && nav[0]) return nav[0].type === 'reload';
    // Fallback (deprecated API)
    if (performance && performance.navigation) return performance.navigation.type === 1;
  } catch {}
  return false;
}

async function fetchWithTimeout(url, { timeoutMs = 12000, ...opts } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store', headers: { 'Cache-Control': 'no-cache' }, ...opts });
    return res;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchNews({ q, hl = 'en-IN', gl = 'IN', ceid = 'IN:en', pageSize = 12, topicKey = 'news', regionBias = true }) {
  const dayKey = getDayKey();
  const cacheKey = `news:${topicKey}:${dayKey}`;
  const hardReload = isHardReload();

  if (!hardReload) {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed.slice(0, pageSize);
        }
      }
    } catch {}
  }

  // Bias toward latest (last 24h) and Indian sources
  const indiaBias = regionBias ? '(site:.in OR India OR Indian)' : '';
  const enrichedQuery = `${q} ${indiaBias} when:1d sort:date`;
  const rssUrl = `https://news.google.com/rss/search?hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(gl)}&ceid=${encodeURIComponent(ceid)}&q=${encodeURIComponent(enrichedQuery)}`;

  // Cache-buster param: use dayKey normally, or timestamp for hard reload to force fresh
  const ts = hardReload ? Date.now().toString() : dayKey;
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}&t=${encodeURIComponent(ts)}`;

  try {
    const res = await fetchWithTimeout(apiUrl);
    if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
    const data = await res.json();

    const items = Array.isArray(data?.items) ? data.items : [];

    const mapped = items
      .map((item) => ({
        id: item.guid || item.link,
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        author: item.author,
        thumbnail: item.thumbnail || null,
        description: item.description,
        categories: item.categories || [],
        source: data?.feed?.title || 'Google News',
      }))
      .sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0))
      .slice(0, pageSize);

    try {
      localStorage.setItem(cacheKey, JSON.stringify(mapped));
    } catch {}

    return mapped;
  } catch (err) {
    console.error('fetchNews error', err);
    try {
      const fallback = localStorage.getItem(cacheKey);
      if (fallback) return JSON.parse(fallback).slice(0, pageSize);
    } catch {}
    return [];
  }
}

export function getQueries() {
  return {
    health: 'public health OR disease prevention OR CDC OR WHO',
    workout: 'workout tips OR strength training OR exercise science OR physiotherapy',
    mental: 'mental health OR depression OR mood improvement OR CBT OR mindfulness',
  };
}

export async function fetchHealthNews() {
  const { health } = getQueries();
  return fetchNews({ q: health, topicKey: 'health' });
}

export async function fetchWorkoutNews() {
  const { workout } = getQueries();
  return fetchNews({ q: workout, topicKey: 'workout' });
}

export async function fetchMentalHealthNews() {
  const { mental } = getQueries();
  return fetchNews({ q: mental, topicKey: 'mental' });
}
