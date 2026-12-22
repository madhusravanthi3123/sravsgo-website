// Converted from App: lib/features/flights/services/flight_service.dart
// SAME Supabase Edge Functions - SAME UP17 API - FIXED SearchTokenId

import type {
  FlightOffer, FlightSearchRequest, FlightFareOption,
  FlightSsrOption, FlightSegmentInfo
} from '@/types/flight';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

async function callFunction(name: string, body: any, token?: string) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${token || SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return data;
}

function asMap(v: any): Record<string, any> {
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}
function toInt(v: any): number {
  if (typeof v === 'number') return Math.trunc(v);
  return parseInt(String(v ?? '')) || 0;
}
function toDouble(v: any): number {
  if (typeof v === 'number') return v;
  return parseFloat(String(v ?? '')) || 0;
}
function flattenMaps(value: any): Record<string, any>[] {
  const out: Record<string, any>[] = [];
  const visit = (item: any) => {
    if (Array.isArray(item)) item.forEach(visit);
    else if (item && typeof item === 'object') out.push(item);
  };
  visit(value);
  return out;
}
function formatTime(v: any): string {
  const m = String(v ?? '').match(/T(\d{2}):(\d{2})/);
  return m ? `${m[1]}:${m[2]}` : '--:--';
}
function formatShortDate(v: any): string {
  const m = String(v ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${parseInt(m[3])} ${months[parseInt(m[2])-1]}`;
}

// --- SEARCH - FIXED ---
export async function searchFlights(request: FlightSearchRequest) {
  const body = {
    ...request,
    origin: request.origin.trim().toUpperCase(),
    destination: request.destination.trim().toUpperCase(),
  };
  const data = await callFunction('up17-prod-flight-search-test', body);
  console.log('FLIGHT SEARCH RAW:', JSON.stringify(data).slice(0, 2000));
  const err = asMap(data?.Error) || asMap((data as any)?.Result?.Error) || asMap((data as any)?.data?.Error);
  if (toInt(err.ErrorCode) !== 0) throw new Error(err.ErrorMessage || `Error ${err.ErrorCode}`);
  const searchTokenId = String(
    (data as any)?.SearchTokenId ||
    (data as any)?.Result?.SearchTokenId ||
    (data as any)?.data?.SearchTokenId ||
    (data as any)?.Response?.SearchTokenId ||
    (data as any)?.searchTokenId ||
    (data as any)?.SearchTokenID ||
    ''
  ).trim();
  if (!searchTokenId) throw new Error('SearchTokenId is missing. Backend returned: ' + JSON.stringify(data).slice(0, 500));
  const offers = mapSearchResults(data, searchTokenId);
  if (!offers.length) throw new Error('No flights were found for this route and date.');
  return { searchTokenId, offers };
}

// --- FARE CONFIRM ---
export async function confirmFare(offer: FlightOffer) {
  const data = await callFunction('up17-prod-flight-fare-confirmation-test', {
    searchTokenId: offer.up17SearchTokenId,
    resultIndex: offer.resultIndex,
  });
  const err = asMap(data?.Error);
  if (toInt(err.ErrorCode) !== 0) throw new Error(err.ErrorMessage || 'Fare Confirmation failed.');
  return {
    searchTokenId: data?.SearchTokenId || offer.up17SearchTokenId,
    resultIndex: asMap(data?.Result)?.ResultIndex || offer.resultIndex,
    isPriceChanged: data?.IsPriceChanged === true,
    result: asMap(data?.Result),
  };
}

// --- SSR - Meals / Baggage / Seats ---
export async function fetchSsr(searchTokenId: string, resultIndex: string) {
  const data = await callFunction('up17-prod-flight-ssr-test', { searchTokenId, resultIndex });
  const err = asMap(data?.Error);
  if (toInt(err.ErrorCode) !== 0) throw new Error(err.ErrorMessage || 'No add-ons available.');
  const nestedResult = asMap(data?.Result);
  const nestedResponse = asMap(data?.Response);
  const pick = (keys: string[]) => {
    for (const k of keys) if (data[k] != null) return data[k];
    for (const k of keys) if (nestedResult[k] != null) return nestedResult[k];
    for (const k of keys) if (nestedResponse[k] != null) return nestedResponse[k];
    return null;
  };
  const meals = flattenMaps(pick(['MealDynamic','Meal','Meals'])).filter(m => {
    const c = String(m.Code || '').toLowerCase();
    const d = String(m.AirlineDescription || m.Description || '').toLowerCase();
    return !(c === 'nomeal' || d === 'no meal' || d === 'none');
  }).map(m => ({
    code: String(m.Code || m.AirlineDescription || ''),
    description: String(m.AirlineDescription || m.Description || ''),
    price: toDouble(m.Price), currency: m.Currency || 'INR',
    origin: m.Origin || '', destination: m.Destination || '',
    flightNumber: m.FlightNumber || '', airlineCode: m.AirlineCode || '',
    wayType: toInt(m.WayType) || 1, quantity: 1, weightKg: 0,
    rowNo: '', seatNo: '', seatType: 0, seatWayType: 1,
    compartment: 1, deck: 1, availablityType: 1, rawData: m,
  } as FlightSsrOption));
  const baggage = flattenMaps(pick(['Baggage','BaggageDynamic'])).filter(b => {
    const c = String(b.Code || '').toLowerCase();
    return c !== 'nobaggage' && !(toInt(b.Weight) <= 0 && toDouble(b.Price) <= 0);
  }).map(b => ({
    code: String(b.Code || `BAG_${toInt(b.Weight)}`),
    description: String(b.Description || b.Text || `Extra ${toInt(b.Weight)} KG Baggage`),
    price: toDouble(b.Price), currency: b.Currency || 'INR',
    origin: b.Origin || '', destination: b.Destination || '',
    flightNumber: b.FlightNumber || '', airlineCode: b.AirlineCode || '',
    wayType: toInt(b.WayType) || 1, quantity: 1, weightKg: toInt(b.Weight),
    rowNo: '', seatNo: '', seatType: 0, seatWayType: 1,
    compartment: 1, deck: 1, availablityType: 1, rawData: b,
  } as FlightSsrOption));
  const rawSeats = flattenMaps(pick(['SeatDynamic','SeatPreference','Seats']));
  const seats: FlightSsrOption[] = [];
  const mapSeat = (s: any): FlightSsrOption | null => {
    const seatNo = String(s.SeatNo || '').trim();
    const code = String(s.Code || '').trim();
    if (!seatNo && !code) return null;
    if (code.toLowerCase() === 'noseat') return null;
    return {
      code: code || seatNo, description: String(s.Description || `Seat ${seatNo}`),
      price: toDouble(s.Price), currency: s.Currency || 'INR',
      origin: s.Origin || '', destination: s.Destination || '',
      flightNumber: s.FlightNumber || '', airlineCode: s.AirlineCode || '',
      wayType: 1, quantity: 1, weightKg: 0,
      rowNo: String(s.RowNo || ''), seatNo: seatNo || code,
      seatType: toInt(s.SeatType), seatWayType: toInt(s.SeatWayType) || 1,
      compartment: toInt(s.Compartment) || 1, deck: toInt(s.Deck) || 1,
      availablityType: toInt(s.AvailablityType ?? s.AvailabilityType ?? 1),
      rawData: s,
    };
  };
  for (const s of rawSeats) {
    if (Array.isArray(s.RowSeats)) {
      for (const row of flattenMaps(s.RowSeats)) for (const si of flattenMaps(row.Seats)) { const m = mapSeat(si); if (m) seats.push(m); }
    } else if (Array.isArray(s.Seats)) {
      for (const si of flattenMaps(s.Seats)) { const m = mapSeat(si); if (m) seats.push(m); }
    } else { const m = mapSeat(s); if (m) seats.push(m); }
  }
  return { success: true, meals, baggage, seats };
}

// --- BOOK ---
export async function bookFlight(fareConfirmation: any, passengers: any[], paymentTransactionId: string, accessToken: string) {
  const data = await callFunction('up17-prod-flight-book-test', {
    searchTokenId: fareConfirmation.searchTokenId,
    resultIndex: fareConfirmation.resultIndex,
    passengers, paymentTransactionId,
  }, accessToken);
  const err = asMap(data?.Error);
  if (toInt(err.ErrorCode) !== 0) throw new Error(err.ErrorMessage || 'Flight Book failed.');
  const result = asMap(data?.Result);
  if (!result.BookingId) throw new Error('BookingId missing.');
  return { searchTokenId: data?.SearchTokenId, bookingId: result.BookingId, pnr: result.PNR, result };
}

// --- MAPPING ---
function mapSearchResults(response: any, searchTokenId: string): FlightOffer[] {
  const result = response?.Result || response?.data?.Result || response?.Response?.Result;
  if (!Array.isArray(result)) return [];
  const rawOffers: FlightOffer[] = [];
  let idx = 0;
  const add = (it: any) => {
    const o = mapItinerary(it, searchTokenId, idx);
    if (o) { rawOffers.push(o); idx++; }
  };
  for (const g of result) { if (Array.isArray(g)) g.forEach(add); else add(g); }
  const grouped = new Map<string, FlightOffer[]>();
  for (const o of rawOffers) {
    const key = [o.airlineCode, o.allFlightNumbers, o.departureCode, o.arrivalCode, o.departureTime, o.arrivalTime].join('|');
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(o);
  }
  const merged: FlightOffer[] = [];
  for (const group of grouped.values()) {
    if (group.length === 1) { merged.push(group[0]); continue; }
    group.sort((a,b) => a.totalAmount - b.totalAmount);
    const primary = group[0];
    const fareMap = new Map<string, FlightFareOption>();
    for (const item of group) for (const f of item.fareOptions) {
      const k = f.fareId || `${f.fareFamily}_${f.totalAmount}`;
      if (!fareMap.has(k)) fareMap.set(k, f);
    }
    const sortedFares = [...fareMap.values()].sort((a,b) => a.totalAmount - b.totalAmount);
    const cheapest = sortedFares[0];
    merged.push({ ...primary, fareOptions: sortedFares, totalAmount: cheapest.totalAmount, baseFare: cheapest.baseFare, tax: cheapest.tax, serviceCharges: cheapest.serviceCharges, cabinBaggage: cheapest.cabinBaggage, checkInBaggage: cheapest.checkInBaggage, isRefundable: cheapest.isRefundable, fareFamily: cheapest.fareFamily, cabinClassLabel: cheapest.cabinClassLabel });
  }
  return merged;
}

function mapItinerary(itinerary: any, searchTokenId: string, offerIndex: number): FlightOffer | null {
  const indexed = extractIndexedSegments(itinerary?.Segments);
  const segments = indexed.map(e => e[1]);
  const fares = flattenMaps(itinerary?.FareList);
  if (!segments.length || !fares.length) return null;
  fares.sort((a,b) => farePrice(a) - farePrice(b));
  const firstSeg = segments[0], lastSeg = segments[segments.length-1];
  const airline = asMap(firstSeg.Airline), origin = asMap(firstSeg.Origin), dest = asMap(lastSeg.Destination);
  const airlineCode = String(airline.AirlineCode || '').trim();
  const airlineName = String(airline.AirlineName || 'Unknown Airline').trim();
  const flightNumber = [airlineCode, String(airline.FlightNumber || '').trim()].filter(Boolean).join(' ');
  const segmentNumbers: string[] = [];
  const segmentInfoList: FlightSegmentInfo[] = indexed.map(([legNum, seg]) => {
    const sa = asMap(seg.Airline), so = asMap(seg.Origin), sd = asMap(seg.Destination);
    const sc = String(sa.AirlineCode || airlineCode).trim();
    const sn = String(sa.AirlineName || airlineName).trim();
    const sNum = String(sa.FlightNumber || '').trim();
    const full = [sc, sNum].filter(Boolean).join('-');
    if (full && !segmentNumbers.includes(full)) segmentNumbers.push(full);
    return {
      airlineCode: sc, airlineName: sn, flightNumber: full || flightNumber,
      originCode: String(so.AirportCode || ''), originCity: String(so.CityName || ''),
      originAirportName: String(so.AirportName || ''), originTerminal: String(so.Terminal || ''),
      destinationCode: String(sd.AirportCode || ''), destinationCity: String(sd.CityName || ''),
      destinationAirportName: String(sd.AirportName || ''), destinationTerminal: String(sd.Terminal || ''),
      departureTime: formatTime(so.DepartTime), departureDateLabel: formatShortDate(so.DepartTime),
      arrivalTime: formatTime(sd.ArrivalTime), arrivalDateLabel: formatShortDate(sd.ArrivalTime),
      durationMinutes: toInt(seg.Duration), layoverMinutes: toInt(seg.LayoverTime),
      craft: String(seg.Craft || ''), tripIndicator: legNum,
    };
  });
  const fareOptions: FlightFareOption[] = [];
  fares.forEach((fMap, i) => {
    const fId = String(fMap.FareId || itinerary?.ResultIndex || '').trim();
    if (!fId) return;
    const fDetails = asMap(fMap.Fare);
    const bagRows = flattenMaps(fMap.SeatBaggage);
    const bag = bagRows[0] || {};
    fareOptions.push({
      fareId: fId,
      fareFamily: extractFareFamily(fMap, i, fares.length),
      cabinClassLabel: extractCabinLabel(fMap, firstSeg),
      totalAmount: farePrice(fMap),
      baseFare: toDouble(fDetails.BaseFare), tax: toDouble(fDetails.Tax), serviceCharges: toDouble(fDetails.ServiceCharges),
      currency: String(fMap.Currency || fDetails.Currency || 'INR'),
      cabinBaggage: String(bag.Cabin || 'Not provided'), checkInBaggage: String(bag.CheckIn || 'Not provided'),
      isRefundable: fMap.IsRefundable === true,
      availableSeats: toInt(fMap.NoOfSeatAvailable || firstSeg.NoOfSeatAvailable || 0),
      remark: String(fMap.AirlineRemark || fMap.Remark || ''),
      inclusions: Array.isArray(fMap.FareInclusions) ? fMap.FareInclusions.map(String) : [],
      rawFare: fMap,
    });
  });
  if (!fareOptions.length) return null;
  const primary = fareOptions[0];
  const duration = toInt(segments[0].TotalDuration) || segments.reduce((s, seg) => s + toInt(seg.Duration) + toInt(seg.LayoverTime), 0);
  return {
    id: `${searchTokenId}-${primary.fareId}-${offerIndex}`,
    up17SearchTokenId: searchTokenId, resultIndex: primary.fareId,
    airline: airlineName, airlineCode, flightNumber,
    allFlightNumbers: segmentNumbers.length ? segmentNumbers.join(', ') : flightNumber,
    departureCode: String(origin.AirportCode || ''), arrivalCode: String(dest.AirportCode || ''),
    departureTime: formatTime(origin.DepartTime), arrivalTime: formatTime(dest.ArrivalTime),
    departureDateLabel: formatShortDate(origin.DepartTime), arrivalDateLabel: formatShortDate(dest.ArrivalTime),
    durationHours: Math.floor(duration/60), durationMinutes: duration%60,
    stops: calculateStops(indexed),
    totalAmount: primary.totalAmount, baseFare: primary.baseFare, tax: primary.tax, serviceCharges: primary.serviceCharges,
    currency: primary.currency, cabinBaggage: primary.cabinBaggage, checkInBaggage: primary.checkInBaggage,
    isRefundable: primary.isRefundable, fareFamily: primary.fareFamily, cabinClassLabel: primary.cabinClassLabel,
    availableSeats: primary.availableSeats, remark: primary.remark,
    fareOptions, segments: segmentInfoList,
    rawFare: primary.rawFare, rawItinerary: itinerary, rawSegments: segments,
  } as FlightOffer;
}

function extractIndexedSegments(raw: any): [number, any][] {
  const out: [number, any][] = [];
  const walk = (node: any, hint?: number) => {
    if (Array.isArray(node)) node.forEach((c, i) => walk(c, typeof c === 'object' ? hint : (hint ?? i+1)));
    else if (node && typeof node === 'object') {
      const leg = toInt(node.TripIndicator ?? node.tripIndicator ?? node.LegIndex ?? node.legIndex);
      out.push([leg > 0 ? leg : (hint && hint > 0 ? hint : 1), node]);
    }
  };
  walk(raw, undefined);
  return out;
}
function calculateStops(indexed: [number, any][]): number {
  const byLeg = new Map<number, any[]>();
  indexed.forEach(([leg, seg]) => { if (!byLeg.has(leg)) byLeg.set(leg, []); byLeg.get(leg)!.push(seg); });
  let max = 0;
  for (const segs of byLeg.values()) {
    let legStops = segs.length > 1 ? segs.length-1 : 0;
    for (const s of segs) legStops = Math.max(legStops, toInt(s.StopQuantity ?? s.NoOfStops));
    max = Math.max(max, legStops);
  }
  return max;
}
function farePrice(f: any): number {
  return toDouble(f.OfferedPrice) || toDouble(f.PublishedPrice) || toDouble(asMap(f.Fare).OfferedPrice) || toDouble(asMap(f.Fare).PublishedPrice);
}
function extractFareFamily(f: any, idx: number, total: number): string {
  for (const k of ['FareFamily','FareFamilyName','BrandName','FareName','CabinBrand','ProductClass','FareType']) {
    const t = String(f[k] || '').trim();
    if (t && t !== '0' && t.toLowerCase() !== 'null' && t.toLowerCase() !== 'normal') return t.toUpperCase();
  }
  if (total > 1) return ['LITE','VALUE','FLEX','SUPER FLEX'][idx] || `OPTION ${idx+1}`;
  return '';
}
function extractCabinLabel(f: any, seg: any): string {
  const raw = f.CabinClass ?? seg.CabinClass ?? f.Cabin;
  if (typeof raw === 'number') return raw===2?'Premium Economy':raw===3?'Business':raw===4?'First':'Economy';
  const t = String(raw || '').trim();
  if (!t || t==='1') return 'Economy';
  if (t==='2') return 'Premium Economy'; if (t==='3') return 'Business'; if (t==='4') return 'First';
  return t;
}