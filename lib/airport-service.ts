const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export type Airport = { code: string; city: string; name: string; country: string };

const CACHE_KEY = 'sravsgo_airports_v1';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

let memoryCache: Airport[] | null = null;
let preloadStarted = false;

function mapRow(r: any): Airport {
  return {
    code: String(r.iata_code || '').toUpperCase(),
    city: String(r.city_name || ''),
    name: String(r.airport_name || ''),
    country: String(r.country_name || ''),
  };
}

function readCache(): Airport[] | null {
  if (memoryCache) return memoryCache;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.time || !Array.isArray(parsed.data)) return null;
    if (Date.now() - parsed.time > CACHE_TTL) return null;
    memoryCache = parsed.data;
    return memoryCache;
  } catch {
    return null;
  }
}

function saveCache(data: Airport[]) {
  memoryCache = data;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data }));
  } catch {}
}

// Full airport list okkasari techukuni cache lo pedutundi (background lo)
async function preloadAllAirports() {
  if (preloadStarted || readCache()) return;
  preloadStarted = true;
  try {
    const all: Airport[] = [];
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const res = await fetch(
        `${URL}/rest/v1/airports?select=iata_code,city_name,airport_name,country_name&order=city_name&limit=${pageSize}&offset=${offset}`,
        { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }
      );
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) break;
      all.push(...data.map(mapRow).filter((a) => a.code.length === 3));
      if (data.length < pageSize) break;
    }
    if (all.length > 0) saveCache(all);
  } catch {}
}

function filterLocal(list: Airport[], q: string): Airport[] {
  const s = q.toLowerCase();
  const score = (a: Airport) => {
    const code = a.code.toLowerCase();
    const city = a.city.toLowerCase();
    if (code === s) return 0;
    if (code.startsWith(s)) return 1;
    if (city.startsWith(s)) return 2;
    return 3;
  };
  return list
    .filter(
      (a) =>
        a.city.toLowerCase().includes(s) ||
        a.name.toLowerCase().includes(s) ||
        a.code.toLowerCase().includes(s)
    )
    .sort((a, b) => score(a) - score(b) || a.city.localeCompare(b.city))
    .slice(0, 20);
}

export async function searchAirports(query: string): Promise<Airport[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  // Cache unte ventane akkadinundi, Supabase ki velladu
  const cached = readCache();
  if (cached) return filterLocal(cached, q);

  // Cache lekapothe ippati lage Supabase search, venakala full list save chestundi
  preloadAllAirports();
  try {
    const filter = `or=(city_name.ilike.*${encodeURIComponent(q)}*,airport_name.ilike.*${encodeURIComponent(q)}*,iata_code.ilike.*${encodeURIComponent(q)}*)`;
    const res = await fetch(
      `${URL}/rest/v1/airports?select=iata_code,city_name,airport_name,country_name&${filter}&order=city_name&limit=20`,
      { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }
    );
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    const mapped = data.map(mapRow).filter((a) => a.code.length === 3);
return filterLocal(mapped, q);
  } catch {
    return [];
  }
}

export async function getAirportByCode(code: string): Promise<Airport | null> {
  const c = code.toUpperCase();
  const cached = readCache();
  if (cached) return cached.find((a) => a.code === c) || null;

  try {
    const res = await fetch(
      `${URL}/rest/v1/airports?select=iata_code,city_name,airport_name,country_name&iata_code=eq.${c}&limit=1`,
      { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }
    );
    const data = await res.json();
    if (!Array.isArray(data) || !data.length) return null;
    return mapRow(data[0]);
  } catch {
    return null;
  }
}