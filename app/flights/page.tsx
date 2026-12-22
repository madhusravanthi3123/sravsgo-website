// Converted from App: flight_search_screen.dart - FIXED for Next.js 16
// WEGO STYLE: Home ?from=&to=&date= -> Auto Search -> Directly /flights/results
// REAL Airports from Supabase public.airports - No Mock
'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';
import { FlightJourneyType, FlightCabinClass } from '@/types/flight';
import { searchAirports, getAirportByCode, type Airport } from '@/lib/airport-service';

const INDIAN = ['HYD','DEL','BOM','BLR','MAA','CCU','COK','TRV','IXM','VGA','VTZ','AMD','PNQ','GOI','JAI','LKO'];
function extractCode(v: string) {
  const m = v.match(/\(([A-Z]{3})\)/);
  if (m) return m[1];
  const t = v.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(t)) return t;
  return t.slice(0, 3);
}

function FlightsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { searchFlights, isSearching, searchError } = useFlightBookingStore();

  const [journeyType, setJourneyType] = useState<FlightJourneyType>(FlightJourneyType.OneWay);
  const [cabinClass, setCabinClass] = useState<FlightCabinClass>(FlightCabinClass.Economy);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originLabel, setOriginLabel] = useState('');
  const [destLabel, setDestLabel] = useState('');
  const [fromList, setFromList] = useState<Airport[]>([]);
  const [toList, setToList] = useState<Airport[]>([]);
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [todayStr, setTodayStr] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [directFlight, setDirectFlight] = useState(false);
  const [isDomestic, setIsDomestic] = useState(false);
  const [showPax, setShowPax] = useState(false);
  const [msg, setMsg] = useState('');
  const hasAutoSearched = useRef(false);

  useEffect(() => {
    const d = new Date(); d.setDate(d.getDate() + 1);
    const r = new Date(); r.setDate(r.getDate() + 7);
    const t = new Date();
    setDepartureDate(d.toISOString().split('T')[0]);
    setReturnDate(r.toISOString().split('T')[0]);
    setTodayStr(t.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    const load = async () => {
      const f = params.get('from'); const t = params.get('to');
      if (!f || !t) return;
      if (hasAutoSearched.current) return;
      hasAutoSearched.current = true;
      const oCode = extractCode(f); const dCode = extractCode(t);
      setOrigin(oCode); setDestination(dCode);
      const a1 = await getAirportByCode(oCode); setOriginLabel(a1 ? `${a1.city} (${a1.code})` : f);
      const a2 = await getAirportByCode(dCode); setDestLabel(a2 ? `${a2.city} (${a2.code})` : t);
      const dep = params.get('date') || departureDate || new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const ret = params.get('return') || '';
      const trip = params.get('trip') === 'Round-trip' || params.get('trip') === '2' ? FlightJourneyType.RoundTrip : FlightJourneyType.OneWay;
      const ad = Number(params.get('adults') || 1); const ch = Number(params.get('children') || 0); const inf = Number(params.get('infants') || 0);
      const cab = Number(params.get('cabin') || 1) as FlightCabinClass;
      const dir = params.get('direct') === 'true';
      const dom = INDIAN.includes(oCode) && INDIAN.includes(dCode);
      setDepartureDate(dep); setReturnDate(ret); setJourneyType(trip); setAdults(ad); setChildren(ch); setInfants(inf); setCabinClass(cab); setDirectFlight(dir); setIsDomestic(dom);
      const ok = await searchFlights({ origin: oCode, destination: dCode, departureDate: dep, returnDate: trip === FlightJourneyType.RoundTrip ? ret : null, adults: ad, children: ch, infants: inf, cabinClass: cab, journeyType: trip, directFlight: dir, isDomestic: dom });
      if (ok) router.push('/flights/results');
      else hasAutoSearched.current = false;
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    if (origin.length === 3 && destination.length === 3) setIsDomestic(INDIAN.includes(origin) && INDIAN.includes(destination));
  }, [origin, destination]);

  const doSearch = async () => {
    const o = extractCode(originLabel || origin).toUpperCase();
    const d = extractCode(destLabel || destination).toUpperCase();
    if (!/^[A-Z]{3}$/.test(o) || !/^[A-Z]{3}$/.test(d)) { setMsg('Please select airport from list - Type city name like Hyderabad'); return; }
    if (o === d) { setMsg('Origin and destination cannot be the same.'); return; }
    if (infants > adults) { setMsg('Infants cannot be more than adults.'); return; }
    const ok = await searchFlights({ origin: o, destination: d, departureDate, returnDate: journeyType === FlightJourneyType.RoundTrip ? returnDate : null, adults, children, infants, cabinClass, journeyType, directFlight, isDomestic });
    if (!ok) { setMsg(useFlightBookingStore.getState().searchError || 'Flight Search failed.'); return; }
    router.push('/flights/results');
  };

  const swap = () => { setOrigin(destination); setDestination(origin); setOriginLabel(destLabel); setDestLabel(originLabel); };
  const cabinLabel = (c: FlightCabinClass) => c === 1 ? 'Economy' : c === 2 ? 'Premium Economy' : c === 3 ? 'Business' : 'First';
  const paxSummary = `${adults} ${adults === 1 ? 'Adult' : 'Adults'}${children ? `, ${children} ${children === 1 ? 'Child' : 'Children'}` : ''}${infants ? `, ${infants} ${infants === 1 ? 'Infant' : 'Infants'}` : ''} • ${cabinLabel(cabinClass)}`;

  if (isSearching) return (
    <div className="min-h-screen bg-[#F8F6FF] flex flex-col items-center justify-center p-5">
      <div className="bg-white rounded-2xl p-4 w-full max-w-md text-center shadow border border-[#E6D8F8]">
        <p className="text-xl font-black text-[#4A1178] tracking-wider">{origin || 'ORG'} ✈️ {destination || 'DST'}</p>
        <p className="text-xs text-gray-500 mt-1">{departureDate} • {paxSummary}</p>
      </div>
      <div className="bg-white rounded-3xl p-6 w-full max-w-md mt-6 text-center border border-[#E6D8F8] animate-pulse">
        <p className="text-lg font-extrabold text-[#4A1178]">Finding Best Flights</p>
        <p className="text-sm text-gray-500 mt-2">Checking live airline seat inventory...</p>
        <div className="h-1 bg-purple-100 rounded mt-4 overflow-hidden"><div className="h-full w-1/2 bg-[#7622B8] animate-pulse" /></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-10">
      <div className="bg-white px-4 py-3 shadow-sm flex items-center gap-2 sticky top-0 z-10">
        <button onClick={() => router.back()} className="text-xl">←</button>
        <h1 className="font-bold text-[17px]">Flights</h1>
      </div>
      <div className="max-w-[920px] mx-auto px-4 pt-4">
        <div className="bg-gradient-to-r from-[#7324B7] to-[#9932D8] rounded-[18px] p-[18px] relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-[52px] h-[52px] rounded-full bg-white/20 flex items-center justify-center text-2xl">✈️</div>
            <div>
              <h2 className="text-white text-[18px] font-bold">Find Your Perfect Flight</h2>
              <p className="text-[#EEDFFF] text-[11px]">Live flight availability and fares.</p>
            </div>
          </div>
          <span className="absolute -right-2 -bottom-6 text-[112px] text-white/10">✈️</span>
        </div>
        <div className="bg-white rounded-[20px] border border-[#E4D8EE] shadow-sm overflow-hidden mt-4">
          <div className="bg-[#FCFAFF] p-4">
            <div className="bg-[#F1E8FA] rounded-[13px] p-1 flex gap-1">
              {([1, 2] as FlightJourneyType[]).map(t => (
                <button key={t} onClick={() => setJourneyType(t)} className={`flex-1 py-[10px] rounded-[10px] text-[13px] font-bold ${journeyType === t ? 'bg-[#7324B7] text-white' : 'text-[#3E3745]'}`}>
                  {t === 1 ? 'One Way' : 'Round Trip'}
                </button>
              ))}
            </div>
          </div>
          <div className="relative border-t border-[#E9E2ED]">
            <div className="px-[18px] py-5 flex gap-3 items-center relative">
              <div className="w-12 h-12 bg-[#F0E6FA] rounded-[11px] flex items-center justify-center text-xl">🛫</div>
              <div className="flex-1 relative">
                <label className="text-[10px] text-gray-500 font-semibold">From</label>
                <input value={originLabel || origin} onChange={async e => { const v = e.target.value; setOriginLabel(v); setOrigin(v); setShowFrom(true); setFromList(await searchAirports(v)); }} onFocus={() => setShowFrom(true)} placeholder="Type Hyderabad / HYD" className="w-full text-[19px] font-extrabold outline-none uppercase placeholder:text-[12px] placeholder:font-normal placeholder:text-gray-400" />
                {showFrom && fromList.length > 0 && <div className="absolute left-0 right-0 top-full bg-white border rounded-xl shadow-lg z-30 max-h-[220px] overflow-auto">
                  {fromList.map(a => <div key={a.code} onClick={() => { setOrigin(a.code); setOriginLabel(`${a.city} (${a.code})`); setShowFrom(false); }} className="p-3 cursor-pointer border-b"><b className="text-[14px]">{a.city} ({a.code})</b><br /><small className="text-gray-500">{a.name} - {a.country}</small></div>)}
                </div>}
              </div>
            </div>
            <div className="mx-[72px] h-px bg-[#F0EAF4]" />
            <div className="px-[18px] py-5 flex gap-3 items-center relative">
              <div className="w-12 h-12 bg-[#F0E6FA] rounded-[11px] flex items-center justify-center text-xl">🛬</div>
              <div className="flex-1 relative">
                <label className="text-[10px] text-gray-500 font-semibold">To</label>
                <input value={destLabel || destination} onChange={async e => { const v = e.target.value; setDestLabel(v); setDestination(v); setShowTo(true); setToList(await searchAirports(v)); }} onFocus={() => setShowTo(true)} placeholder="Type Hyderabad / HYD" className="w-full text-[19px] font-extrabold outline-none uppercase placeholder:text-[12px] placeholder:font-normal placeholder:text-gray-400" />
                {showTo && toList.length > 0 && <div className="absolute left-0 right-0 top-full bg-white border rounded-xl shadow-lg z-30 max-h-[220px] overflow-auto">
                  {toList.map(a => <div key={a.code} onClick={() => { setDestination(a.code); setDestLabel(`${a.city} (${a.code})`); setShowTo(false); }} className="p-3 cursor-pointer border-b"><b className="text-[14px]">{a.city} ({a.code})</b><br /><small className="text-gray-500">{a.name} - {a.country}</small></div>)}
                </div>}
              </div>
            </div>
            <button onClick={swap} className="absolute right-4 top-1/2 -translate-y-1/2 w-[46px] h-[46px] bg-white border border-[#DCCBEA] rounded-full shadow text-[#7324B7] text-xl z-10">⇅</button>
          </div>
          <div className="border-t border-[#E9E2ED] flex">
            <div className="flex-1 px-3 py-3">
              <label className="text-[10px] text-gray-500">Departure Date</label>
              <input type="date" value={departureDate} min={todayStr} onChange={e => setDepartureDate(e.target.value)} className="w-full font-bold text-[13px] outline-none" />
            </div>
            {journeyType === 2 && <>
              <div className="w-px bg-[#E9E2ED]" />
              <div className="flex-1 px-3 py-3">
                <label className="text-[10px] text-gray-500">Return Date</label>
                <input type="date" value={returnDate} min={departureDate} onChange={e => setReturnDate(e.target.value)} className="w-full font-bold text-[13px] outline-none" />
              </div>
            </>}
          </div>
          <div className="border-t border-[#E9E2ED]">
            <button onClick={() => setShowPax(!showPax)} className="w-full px-4 py-3 flex items-center gap-3 text-left">
              <span className="w-10 h-10 bg-[#F0E6FA] rounded-[11px] flex items-center justify-center">👥</span>
              <span className="flex-1"><span className="block text-[10px] text-gray-500">Passengers & Cabin Class</span><span className="block text-[13px] font-bold truncate">{paxSummary}</span></span>
              <span>›</span>
            </button>
            {showPax && (
              <div className="px-4 pb-4 space-y-3 bg-[#FCFAFF]">
                {[
                  { label: 'Adults', sub: 'Age 12+', val: adults, set: setAdults, min: 1 },
                  { label: 'Children', sub: 'Age 2–11', val: children, set: setChildren, min: 0 },
                  { label: 'Infants', sub: 'Below age 2', val: infants, set: setInfants, min: 0 },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between">
                    <div><p className="font-bold text-sm">{r.label}</p><p className="text-[11px] text-gray-500">{r.sub}</p></div>
                    <div className="flex items-center gap-3">
                      <button disabled={r.val <= r.min} onClick={() => r.set(r.val - 1)} className="w-8 h-8 rounded-full border text-lg disabled:opacity-30">−</button>
                      <span className="font-bold w-4 text-center">{r.val}</span>
                      <button disabled={r.label === 'Infants' && infants >= adults} onClick={() => r.set(r.val + 1)} className="w-8 h-8 rounded-full border text-lg disabled:opacity-30">+</button>
                    </div>
                  </div>
                ))}
                <select value={cabinClass} onChange={e => setCabinClass(Number(e.target.value) as FlightCabinClass)} className="w-full border border-[#E5D6F5] rounded-[13px] p-3 bg-[#FCFAFF]">
                  <option value={1}>Economy</option><option value={2}>Premium Economy</option><option value={3}>Business</option><option value={4}>First</option>
                </select>
              </div>
            )}
          </div>
          <div className="border-t border-[#E9E2ED] px-3 py-2 flex items-center gap-3">
            <span className="w-9 h-9 bg-[#F0E6FA] rounded-[10px] flex items-center justify-center">🌍</span>
            <div className="flex-1"><p className="text-[12px] font-bold">Domestic Flight {isDomestic ? '(Auto: YES)' : '(Auto: NO - International)'}</p><p className="text-[9.5px] text-gray-500">Turn off for international routes - Auto detects India-India</p></div>
            <input type="checkbox" checked={isDomestic} onChange={e => setIsDomestic(e.target.checked)} className="w-10 h-6 accent-[#7324B7]" />
          </div>
          <div className="border-t border-[#E9E2ED] px-3 py-2 flex items-center gap-3">
            <span className="w-9 h-9 bg-[#F0E6FA] rounded-[10px] flex items-center justify-center">✈️</span>
            <div className="flex-1"><p className="text-[12px] font-bold">Direct Flights Only</p><p className="text-[9.5px] text-gray-500">Show only non-stop options</p></div>
            <input type="checkbox" checked={directFlight} onChange={e => setDirectFlight(e.target.checked)} className="w-10 h-6 accent-[#7324B7]" />
          </div>
        </div>
        {(msg || searchError) && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mt-3">{msg || searchError}</p>}
        <button onClick={doSearch} disabled={isSearching} className="w-full h-[52px] bg-[#FF6B16] text-white rounded-[15px] font-bold text-[15px] mt-4 disabled:opacity-70">
          {isSearching ? 'Checking live fares...' : '🔍 Search Flights'}
        </button>
        <p className="text-center text-[10px] text-gray-500 mt-2">🛡️ Secure real-time flight search</p>
        <div className="bg-[#FFF4EC] border border-[#FFD5B8] rounded-xl p-3 mt-4 flex gap-2">
          <span>ℹ️</span>
          <p className="text-[11px] text-[#67412B] leading-relaxed">Search airports by city, airport name or IATA code. Live flight availability and fares are shown for your search.</p>
        </div>
      </div>
    </div>
  );
}

export default function FlightsPage() {
  return (
    <Suspense>
      <FlightsInner />
    </Suspense>
  );
}