// SravsGo OWN Design - Purple + Orange - FIXED: Filters Sticky + Date Strip + Simple Fare Popup (Only 3)
'use client';
import { useState, useMemo, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';
import { FlightJourneyType } from '@/types/flight';
import type { FlightOffer, FlightFareOption } from '@/types/flight';

function normalizeAirline(raw: string) { const t = raw.trim(); if (!t) return 'Unknown Airline'; const l = t.toLowerCase(); if (l === 'airarabia' || l === 'air arabia') return 'Air Arabia'; if (l === 'jazera airways' || l === 'jazeera airways') return 'Jazeera Airways'; if (l === 'indigo') return 'IndiGo'; return t; }
function airlineCodeFrom(name: string, code: string) { const c = code.trim().toUpperCase(); if (c.length >= 2) return c.slice(0, 2); const map: Record<string, string> = { 'KUWAIT AIRWAYS': 'KU', 'AIR ARABIA': 'G9', 'INDIGO': '6E', 'JAZEERA AIRWAYS': 'J9', 'EMIRATES': 'EK', 'ETIHAD': 'EY', 'GULF AIR': 'GF', 'QATAR AIRWAYS': 'QR', 'SAUDIA': 'SV', 'AIR INDIA': 'AI', 'AIR INDIA EXPRESS': 'IX', 'OMAN AIR': 'WY', 'SALAM AIR': 'OV', 'FLYDUBAI': 'FZ' }; const u = name.toUpperCase(); for (const k in map) if (u.includes(k)) return map[k]; return u.slice(0, 2) || 'FL'; }
function fmtINR(v: number) { return `₹ ${v.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`; }
function fmtDuration(h: number, m: number) { if (h > 0 && m > 0) return `${h}h ${m}m`; if (h > 0) return `${h}h`; return `${m}m`; }
function stopsLabel(s: number) { return s <= 0 ? 'Direct' : s === 1 ? '1 Stop' : `${s} Stops`; }
const INDIAN = ['HYD','DEL','BOM','BLR','MAA','CCU','COK','TRV','IXM','VGA','VTZ','AMD','PNQ','GOI','JAI','LKO'];
function extractCode(v: string) { const m = v.match(/\(([A-Z]{3})\)/); if (m) return m[1]; const t = v.trim().toUpperCase(); if (/^[A-Z]{3}$/.test(t)) return t; return t.slice(0, 3); }

function ResultsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { offers, lastSearchRequest, selectOffer, searchFlights, isSearching, searchError } = useFlightBookingStore();
  const [sortMode, setSortMode] = useState<'recommended'|'cheapest'|'fastest'|'departure'>('recommended');
  const [stopsFilter, setStopsFilter] = useState<number | null>(null);
  const [checkedBag, setCheckedBag] = useState(false);
  const [onlyRefundable, setOnlyRefundable] = useState(false);
  const [selectedAirlines, setSelectedAirlines] = useState<Set<string>>(new Set());
  const [maxPrice, setMaxPrice] = useState(0);
  const [timeFilter, setTimeFilter] = useState<string>('all');
  const [showFareFor, setShowFareFor] = useState<FlightOffer | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [activeDate, setActiveDate] = useState(lastSearchRequest?.departureDate || params.get('date') || '');

  const hasSearched = useRef(false);
  useEffect(() => {
    const f = params.get('from'); const t = params.get('to');
    if (!f || !t) return;
    if (hasSearched.current) return;
    if (offers.length > 0) return;
    hasSearched.current = true;
    const o = extractCode(f); const d = extractCode(t);
    const dep = params.get('date') || '';
    const trip = params.get('trip') === 'Round-trip' || params.get('trip') === '2' ? FlightJourneyType.RoundTrip : FlightJourneyType.OneWay;
    setActiveDate(dep);
    searchFlights({ origin: o, destination: d, departureDate: dep, returnDate: trip === FlightJourneyType.RoundTrip ? (params.get('return') || '') : null, adults: Number(params.get('adults') || 1), children: Number(params.get('children') || 0), infants: Number(params.get('infants') || 0), cabinClass: Number(params.get('cabin') || 1) as any, journeyType: trip, directFlight: params.get('direct') === 'true', isDomestic: INDIAN.includes(o) && INDIAN.includes(d) } as any);
  }, [params]);
  useEffect(() => { if (lastSearchRequest?.departureDate) setActiveDate(lastSearchRequest.departureDate); }, [lastSearchRequest]);
  useEffect(() => { if (offers.length && maxPrice === 0) setMaxPrice(Math.max(...offers.map(o => o.totalAmount))); }, [offers]);

  const dateStrip = useMemo(() => {
    if (!lastSearchRequest) return [];
    const center = new Date(lastSearchRequest.departureDate);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let start = new Date(center); start.setDate(start.getDate() - 3);
    if (start < today) start = today;
    const end = new Date(center); end.setDate(end.getDate() + 10);
    const arr: Date[] = []; const cur = new Date(start);
    while (cur <= end) { arr.push(new Date(cur)); cur.setDate(cur.getDate() + 1); }
    return arr;
  }, [lastSearchRequest]);

  const changeDate = async (d: Date) => {
    if (!lastSearchRequest) return;
    const iso = d.toISOString().split('T')[0];
    setActiveDate(iso);
    const delta = Math.round((d.getTime() - new Date(lastSearchRequest.departureDate).getTime()) / 86400000);
    let ret: string | null = null;
    if (lastSearchRequest.returnDate) { const r = new Date(lastSearchRequest.returnDate); r.setDate(r.getDate() + delta); ret = r.toISOString().split('T')[0]; }
    await searchFlights({ ...lastSearchRequest, departureDate: iso, returnDate: ret });
  };
  const weekday = (d: Date) => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
  const dayMonth = (d: Date) => `${d.getDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]}`;

  const availableAirlines = useMemo(() => [...new Set(offers.map(o => normalizeAirline(o.airline)))].sort(), [offers]);
  const cheapest = useMemo(() => offers.length ? Math.min(...offers.map(o => o.totalAmount)) : 0, [offers]);
  const fastest = useMemo(() => offers.length ? Math.min(...offers.map(o => o.durationHours * 60 + o.durationMinutes)) : 0, [offers]);
  const cheapestDirect = useMemo(() => { const d = offers.filter(o => o.stops === 0); return d.length ? Math.min(...d.map(o => o.totalAmount)) : 0; }, [offers]);
  const cheapest1Stop = useMemo(() => { const d = offers.filter(o => o.stops === 1); return d.length ? Math.min(...d.map(o => o.totalAmount)) : 0; }, [offers]);
  const cheapest2Plus = useMemo(() => { const d = offers.filter(o => o.stops >= 2); return d.length ? Math.min(...d.map(o => o.totalAmount)) : 0; }, [offers]);

  const filtered = useMemo(() => {
    let list = [...offers];
    if (stopsFilter !== null) list = list.filter(o => stopsFilter === 2 ? o.stops >= 2 : o.stops === stopsFilter);
    if (onlyRefundable) list = list.filter(o => o.isRefundable);
    if (checkedBag) list = list.filter(o => o.checkInBaggage && !o.checkInBaggage.toLowerCase().includes('not'));
    if (selectedAirlines.size) list = list.filter(o => selectedAirlines.has(normalizeAirline(o.airline)));
    if (maxPrice > 0) list = list.filter(o => o.totalAmount <= maxPrice);
    if (timeFilter !== 'all') list = list.filter(o => { const h = Number(o.departureTime.split(':')[0]); if (timeFilter === 'morning') return h >= 5 && h < 12; if (timeFilter === 'afternoon') return h >= 12 && h < 17; if (timeFilter === 'evening') return h >= 17 && h < 21; return h >= 21 || h < 5; });
    if (sortMode === 'cheapest' || sortMode === 'recommended') list.sort((a, b) => a.totalAmount - b.totalAmount);
    if (sortMode === 'fastest') list.sort((a, b) => (a.durationHours * 60 + a.durationMinutes) - (b.durationHours * 60 + b.durationMinutes));
    if (sortMode === 'departure') list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    return list;
  }, [offers, stopsFilter, onlyRefundable, checkedBag, selectedAirlines, maxPrice, timeFilter, sortMode]);

  const clearFilters = () => { setStopsFilter(null); setCheckedBag(false); setOnlyRefundable(false); setSelectedAirlines(new Set()); setMaxPrice(offers.length ? Math.max(...offers.map(o => o.totalAmount)) : 0); setTimeFilter('all'); };
  const onBookFare = (offer: FlightOffer, fare: FlightFareOption) => {
    const updated: FlightOffer = { ...offer, resultIndex: fare.fareId, totalAmount: fare.totalAmount, baseFare: fare.baseFare, tax: fare.tax, serviceCharges: fare.serviceCharges, currency: fare.currency, cabinBaggage: fare.cabinBaggage, checkInBaggage: fare.checkInBaggage, isRefundable: fare.isRefundable, fareFamily: fare.fareFamily, cabinClassLabel: fare.cabinClassLabel };
    selectOffer(updated); setShowFareFor(null); router.push('/flights/review');
  };

  if (!lastSearchRequest && params.get('from') && params.get('to')) return (
    <div className="min-h-screen bg-[#F8F6FF] flex flex-col items-center justify-center p-5"><div className="bg-gradient-to-r from-[#7324B7] to-[#9932D8] text-white rounded-[24px] p-6 w-full max-w-md text-center shadow-xl"><p className="text-xl font-black">{params.get('from')} ✈️ {params.get('to')}</p><p className="text-xs text-white/80 mt-1">{params.get('date')}</p></div><div className="bg-white rounded-[24px] p-6 w-full max-w-md mt-4 text-center shadow animate-pulse"><p className="font-extrabold text-[#7324B7]">✨ Finding Best Flights For You</p><p className="text-sm text-gray-500 mt-1">Checking live fares...</p></div>{searchError && <p className="text-red-600 text-sm mt-3">{searchError}</p>}</div>
  );
  if (!lastSearchRequest) return <div className="p-6 text-center">No search yet. <button onClick={() => router.push('/flights')} className="text-[#7324B7] font-bold">Search Flights →</button></div>;

  return (
    <div className="min-h-screen bg-[#F8F6FF]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="bg-gradient-to-r from-[#7324B7] via-[#8B2FD6] to-[#9932D8] text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-2">
          <button onClick={() => router.back()} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0">←</button>
          <div className="flex-1 min-w-0"><p className="font-extrabold text-[15px] truncate">SravsGo ✈️ | {lastSearchRequest.origin} → {lastSearchRequest.destination} • {activeDate}</p><p className="text-[11px] text-white/80">{lastSearchRequest.adults + lastSearchRequest.children + lastSearchRequest.infants} Traveller(s) • {lastSearchRequest.journeyType === 2 ? 'Round-trip' : 'One-way'}</p></div>
          <button onClick={() => router.push('/flights')} className="bg-white text-[#7324B7] px-4 py-2 rounded-full text-[12px] font-extrabold shrink-0">✏️ Modify Search</button>
        </div>
        <div className="bg-white/10 backdrop-blur px-4 py-2 overflow-x-auto whitespace-nowrap">
          <div className="max-w-[1240px] mx-auto flex gap-2">
            {dateStrip.map(d => { const iso = d.toISOString().split('T')[0]; const sel = iso === activeDate; return <button key={iso} onClick={() => changeDate(d)} className={`shrink-0 w-[76px] rounded-[14px] px-2 py-1.5 text-center border ${sel ? 'bg-white text-[#7324B7] border-white shadow' : 'bg-white/15 text-white border-white/20'}`}><p className={`text-[10px] font-bold ${sel ? 'text-[#FF6A00]' : 'text-white/80'}`}>{weekday(d)}</p><p className="text-[12px] font-extrabold">{dayMonth(d)}</p></button>; })}
          </div>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto flex gap-5 px-4 py-5 items-start">
        <div className="hidden md:block w-[260px] shrink-0 sticky top-[138px] self-start">
          <div className="bg-white rounded-[22px] shadow-sm border border-[#EDE6F7] p-5 max-h-[calc(100vh-160px)] overflow-y-auto">
            <div className="flex justify-between items-center"><p className="font-extrabold text-[15px] text-[#1C1B1F]">✨ Filters</p><button onClick={clearFilters} className="text-[#FF6A00] text-[12px] font-extrabold">Clear All</button></div>
            <p className="text-[12px] text-gray-500 mt-1">{filtered.length} of {offers.length} flights</p>
            <div className="h-px bg-[#F0EAF4] my-4" />
            <p className="font-extrabold text-[12px] tracking-wide text-[#7324B7]">🧳 BAGGAGE</p>
            <label className="flex items-center gap-2.5 mt-3 bg-[#FCFAFF] border border-[#F0EAF4] rounded-xl p-2.5 text-[13px] font-semibold cursor-pointer"><input type="checkbox" checked={checkedBag} onChange={e => setCheckedBag(e.target.checked)} className="w-4 h-4 accent-[#7324B7]" /> Checked Bag Included</label>
            <p className="font-extrabold text-[12px] tracking-wide text-[#7324B7] mt-5">🛫 STOPS</p>
            {[[0,'Direct',cheapestDirect,'⚡'],[1,'1 Stop',cheapest1Stop,'✈️'],[2,'2+ Stops',cheapest2Plus,'🌍']].map(([v,l,price,emoji]: any) => (
              <button key={v} onClick={() => setStopsFilter(stopsFilter === v ? null : v)} className={`w-full flex justify-between items-center mt-2 rounded-xl p-2.5 text-[13px] font-semibold border ${stopsFilter === v ? 'bg-[#7324B7] text-white border-[#7324B7]' : 'bg-[#FCFAFF] border-[#F0EAF4]'}`}><span>{emoji} {l}</span><span className={stopsFilter === v ? 'text-white/90' : 'text-gray-500'}>{price ? fmtINR(price) : '-'}</span></button>
            ))}
            <p className="font-extrabold text-[12px] tracking-wide text-[#7324B7] mt-5">💳 BOOKING</p>
            <label className="flex items-center gap-2.5 mt-3 bg-[#FCFAFF] border border-[#F0EAF4] rounded-xl p-2.5 text-[13px] font-semibold cursor-pointer"><input type="checkbox" checked={onlyRefundable} onChange={e => setOnlyRefundable(e.target.checked)} className="w-4 h-4 accent-[#7324B7]" /> Refundable Only</label>
            <p className="font-extrabold text-[12px] tracking-wide text-[#7324B7] mt-5">🌅 DEPARTURE TIME</p>
            <div className="flex flex-wrap gap-1.5 mt-3">{[['all','All'],['morning','☀️ Morning'],['afternoon','🌤️ Afternoon'],['evening','🌇 Evening'],['night','🌙 Night']].map(([v,l]) => <button key={v} onClick={() => setTimeFilter(v)} className={`px-2.5 py-1.5 rounded-full border text-[11px] font-bold ${timeFilter === v ? 'bg-[#FF6A00] text-white border-[#FF6A00]' : 'bg-white border-[#EDE6F7]'}`}>{l}</button>)}</div>
            <p className="font-extrabold text-[12px] tracking-wide text-[#7324B7] mt-5">💰 MAX PRICE: <span className="text-[#FF6A00]">{fmtINR(maxPrice)}</span></p>
            <input type="range" min={cheapest} max={offers.length ? Math.max(...offers.map(o => o.totalAmount)) : 100000} value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} className="w-full mt-2 accent-[#7324B7]" />
            <p className="font-extrabold text-[12px] tracking-wide text-[#7324B7] mt-5">✈️ AIRLINES ({availableAirlines.length})</p>
            <div className="mt-2 space-y-1 max-h-[260px] overflow-y-auto pr-1 border border-[#F0EAF4] rounded-xl p-2 bg-[#FCFAFF]">{availableAirlines.map(a => <label key={a} className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-white text-[13px] font-medium cursor-pointer"><input type="checkbox" checked={selectedAirlines.has(a)} onChange={() => { const s = new Set(selectedAirlines); s.has(a) ? s.delete(a) : s.add(a); setSelectedAirlines(s); }} className="w-4 h-4 accent-[#7324B7]" /><img src={`https://pics.avs.io/120/120/${airlineCodeFrom(a, '')}.png`} alt="" className="w-6 h-6 object-contain" onError={e => (e.currentTarget.style.display = 'none')} /> {a}</label>)}</div>
            <p className="text-[10px] text-gray-400 mt-1 text-center">Scroll inside to see all airlines ↑↓</p>
          </div>
          <div className="bg-gradient-to-br from-[#FF6A00] to-[#FF8A3D] text-white rounded-[22px] p-4 mt-4 shadow-lg"><p className="font-extrabold text-[14px]">🎉 SravsGo Offer</p><p className="text-[12px] text-white/90 mt-1">Best price guarantee - Find cheaper elsewhere? We refund difference!</p></div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-[20px] border border-[#EDE6F7] shadow-sm flex overflow-hidden">
            {([['recommended','✨ Recommended',cheapest],['cheapest','💰 Cheapest',cheapest],['fastest','⚡ Fastest',fmtDuration(Math.floor(fastest/60), fastest%60)],['departure','🕐 Departure','Earliest']] as any).map(([v,l,val]: any) => (
              <button key={v} onClick={() => setSortMode(v)} className={`flex-1 p-3.5 text-center border-r last:border-0 transition ${sortMode === v ? 'bg-[#7324B7] text-white' : 'hover:bg-[#FCFAFF]'}`}><p className="text-[13px] font-extrabold">{l}</p><p className={`text-[12px] mt-0.5 ${sortMode === v ? 'text-white/80' : 'text-gray-500'}`}>{typeof val === 'number' ? fmtINR(val) : val}</p></button>
            ))}
          </div>
          <div className="md:hidden flex gap-2 mt-3 overflow-x-auto"><button onClick={() => setStopsFilter(stopsFilter === 0 ? null : 0)} className={`shrink-0 px-3 py-2 rounded-full border text-[12px] font-bold ${stopsFilter === 0 ? 'bg-[#7324B7] text-white' : 'bg-white'}`}>Direct</button><button onClick={() => setStopsFilter(stopsFilter === 1 ? null : 1)} className={`shrink-0 px-3 py-2 rounded-full border text-[12px] font-bold ${stopsFilter === 1 ? 'bg-[#7324B7] text-white' : 'bg-white'}`}>1 Stop</button><button onClick={clearFilters} className="shrink-0 px-3 py-2 rounded-full border text-[12px] font-bold bg-white">Clear</button></div>
          <p className="text-[14px] font-extrabold mt-4 text-[#1C1B1F]">{isSearching ? 'Searching...' : `✈️ ${filtered.length} flights found`} <span className="text-gray-400 font-medium">• {lastSearchRequest.origin} → {lastSearchRequest.destination}</span></p>
          <div className="space-y-4 mt-3">
            {isSearching && <div className="bg-white rounded-[22px] p-8 text-center shadow-sm"><p className="text-3xl">✈️</p><p className="font-bold mt-2 text-[#7324B7]">Loading flights...</p></div>}
            {!isSearching && filtered.length === 0 && <div className="text-center py-12 bg-white rounded-[22px]"><p className="text-5xl">✈️</p><p className="font-bold text-lg mt-3">No flights found</p><p className="text-sm text-gray-500">Try changing filters / date</p></div>}
            {filtered.map((offer, idx) => {
              const isBest = idx === 0 && sortMode !== 'departure';
              return (
              <div key={offer.id} className={`bg-white rounded-[22px] border shadow-sm p-4 hover:shadow-xl transition relative overflow-hidden ${isBest ? 'border-[#FF6A00] border-2' : 'border-[#EDE6F7]'}`}>
                {isBest && <span className="absolute top-0 right-0 bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white text-[10px] font-black px-3 py-1.5 rounded-bl-[16px]">🏆 BEST DEAL</span>}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-11 h-11 bg-[#F8F6FF] rounded-[14px] flex items-center justify-center shrink-0"><img src={`https://pics.avs.io/120/120/${airlineCodeFrom(offer.airline, offer.airlineCode)}.png`} alt="" className="w-8 h-8 object-contain" onError={e => (e.currentTarget.style.display = 'none')} /></div>
                    <div className="min-w-0"><p className="font-extrabold text-[14px] truncate">{normalizeAirline(offer.airline)}</p><p className="text-[11px] text-gray-500 truncate">{offer.allFlightNumbers} • {offer.cabinClassLabel} • {offer.fareFamily || 'Standard'}</p><span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${offer.isRefundable ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{offer.isRefundable ? '✓ Refundable' : 'Non-refundable'}</span></div>
                  </div>
                  <div className="text-center shrink-0"><p className="font-black text-[18px]">{offer.departureTime}</p><p className="text-[12px] font-extrabold text-[#7324B7]">{offer.departureCode}</p><p className="text-[10px] text-gray-400">{offer.departureDateLabel}</p></div>
                  <div className="flex-1 text-center px-1 min-w-[90px]"><p className="text-[11px] font-bold text-gray-600">{fmtDuration(offer.durationHours, offer.durationMinutes)}</p><div className="flex items-center gap-1 my-1.5"><span className="w-2 h-2 rounded-full bg-[#7324B7]" /><span className="flex-1 h-[2px] bg-gradient-to-r from-[#7324B7] to-[#FF6A00] rounded" /><span className="text-[14px]">✈️</span><span className="flex-1 h-[2px] bg-gradient-to-r from-[#FF6A00] to-[#7324B7] rounded" /><span className="w-2 h-2 rounded-full bg-[#FF6A00]" /></div><p className={`text-[11px] font-extrabold ${offer.stops === 0 ? 'text-green-600' : 'text-[#FF6A00]'}`}>{stopsLabel(offer.stops)}</p></div>
                  <div className="text-center shrink-0"><p className="font-black text-[18px]">{offer.arrivalTime}</p><p className="text-[12px] font-extrabold text-[#7324B7]">{offer.arrivalCode}</p><p className="text-[10px] text-gray-400">{offer.arrivalDateLabel}</p></div>
                  <div className="text-right shrink-0 w-[128px]"><p className="text-[10px] text-gray-400">Per person</p><p className="font-black text-[20px] text-[#1C1B1F]">{fmtINR(offer.totalAmount)}</p><button onClick={() => offer.fareOptions.length > 0 ? setShowFareFor(offer) : (selectOffer(offer), router.push('/flights/review'))} className="bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-3 py-2.5 rounded-[12px] text-[12px] font-extrabold mt-1 w-full shadow-md hover:scale-[1.02] transition">{offer.fareOptions.length > 0 ? `View ${offer.fareOptions.length} Fares →` : 'Select →'}</button></div>
                </div>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#F5F0FA]"><span className="bg-[#FFF1E6] w-7 h-7 rounded-lg flex items-center justify-center text-[13px]">🧳</span><p className="flex-1 text-[11px] text-gray-600 truncate">Check-in: <b>{offer.checkInBaggage}</b> • Cabin: <b>{offer.cabinBaggage}</b></p><button onClick={() => setExpanded(expanded === offer.id ? null : offer.id)} className="text-[#7324B7] text-[11px] font-extrabold">Flight Details {expanded === offer.id ? '↑' : '↓'}</button></div>
                {expanded === offer.id && <div className="bg-[#FCFAFF] rounded-xl p-3 mt-2 text-[11px] space-y-1 font-medium text-gray-700">{offer.segments.map((s, i) => <p key={i}>✈️ {s.airlineCode}-{s.flightNumber} • {s.originCode} ({s.departureTime}) → {s.destinationCode} ({s.arrivalTime})</p>)}</div>}
              </div>
              );
            })}
          </div>
        </div>
      </div>

      {showFareFor && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowFareFor(null)}>
          <div className="bg-[#F8F6FF] w-full max-w-[960px] max-h-[86vh] overflow-y-auto rounded-[24px]" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-[#7324B7] to-[#9932D8] text-white p-4 flex items-center gap-3 sticky top-0 rounded-t-[24px]"><div className="flex-1"><h3 className="font-extrabold">{normalizeAirline(showFareFor.airline)} • Compare Fares</h3><p className="text-xs text-white/80">{showFareFor.departureCode} → {showFareFor.arrivalCode} • {showFareFor.fareOptions.length} fares</p></div><button onClick={() => setShowFareFor(null)} className="w-8 h-8 bg-white/20 rounded-full">✕</button></div>
            <div className="flex gap-3 overflow-x-auto p-4">
              {showFareFor.fareOptions.map((opt, idx) => (
                <div key={opt.fareId} className={`bg-white rounded-[20px] border shrink-0 w-[300px] p-4 relative ${idx === 0 ? 'border-[#FF6A00] border-2 shadow-lg' : ''}`}>
                  {idx === 0 && <span className="absolute -top-2 left-4 bg-[#FF6A00] text-white text-[10px] font-black px-2 py-1 rounded-full">🏆 BEST DEAL</span>}
                  <p className="text-[20px] font-black">{fmtINR(opt.totalAmount)}</p><p className="text-[13px] font-semibold mt-1">{opt.cabinClassLabel} • <span className="bg-[#F3E8FF] text-[#7324B7] px-2 py-0.5 rounded-md text-[11px]">{opt.fareFamily || `Option ${idx + 1}`}</span></p>
                  <div className="mt-3 space-y-2">
                    <p className="text-[11px] font-extrabold text-gray-600 tracking-wide">🧳 BAGGAGE</p>
                    <p className="bg-[#FCFAFF] rounded-xl p-2.5 text-[11.5px]">✅ {opt.cabinBaggage} Cabin Baggage</p>
                    <p className="bg-[#FCFAFF] rounded-xl p-2.5 text-[11.5px]">✅ {opt.checkInBaggage} Check-In Baggage</p>
                    <p className="text-[11px] font-extrabold text-gray-600 tracking-wide pt-2">🔄 FLEXIBILITY</p>
                    <p className="bg-[#FCFAFF] rounded-xl p-2.5 text-[11.5px]">{opt.isRefundable ? '✅' : '❌'} Cancellation - {opt.isRefundable ? 'Refundable' : 'Non-refundable'}</p>
                    <p className="bg-[#FCFAFF] rounded-xl p-2.5 text-[11.5px]">{opt.isRefundable ? '✅' : '❌'} Date Change - {opt.isRefundable ? 'Allowed (fees as per airline)' : 'Not allowed / High fees'}</p>
                    <p className="bg-[#FFF7ED] rounded-xl p-2.5 text-[11.5px] text-orange-700 mt-2">💺 Seats, Meals Are In Add-on Screen - You Can Add After Selecting Fare.</p>
                  </div>
                  <button onClick={() => onBookFare(showFareFor, opt)} className="w-full h-11 bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white rounded-xl font-extrabold text-[13px] mt-4 shadow-md">⚡ BOOK NOW →</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense>
      <ResultsInner />
    </Suspense>
  );
}