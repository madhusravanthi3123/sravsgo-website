const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export type Airport = { code: string; city: string; name: string; country: string };
export async function searchAirports(query: string): Promise<Airport[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const filter = `or=(city_name.ilike.*${encodeURIComponent(q)}*,airport_name.ilike.*${encodeURIComponent(q)}*,iata_code.ilike.*${encodeURIComponent(q)}*)`;
  const res = await fetch(`${URL}/rest/v1/airports?select=iata_code,city_name,airport_name,country_name&${filter}&order=city_name&limit=20`, {
    headers: { 'apikey': KEY, 'Authorization': `Bearer ${KEY}` },
  });
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  return data.map((r: any) => ({
    code: String(r.iata_code || '').toUpperCase(),
    city: String(r.city_name || ''),
    name: String(r.airport_name || ''),
    country: String(r.country_name || ''),
  })).filter(a => a.code.length === 3);
}
export async function getAirportByCode(code: string): Promise<Airport | null> {
  const res = await fetch(`${URL}/rest/v1/airports?select=iata_code,city_name,airport_name,country_name&iata_code=eq.${code.toUpperCase()}&limit=1`, {
    headers: { 'apikey': KEY, 'Authorization': `Bearer ${KEY}` },
  });
  const data = await res.json();
  if (!Array.isArray(data) || !data.length) return null;
  const r = data[0];
  return { code: String(r.iata_code).toUpperCase(), city: r.city_name, name: r.airport_name, country: r.country_name };
}
