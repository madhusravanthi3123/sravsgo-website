// Review Flight - Full Width 1240px - No Back Arrow - 4 Boxes - With Fare Confirm API
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';

function fmtINR(v: number) { return `₹ ${v.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`; }
function fmtDuration(h: number, m: number) { if (h > 0 && m > 0) return `${h}h ${m}m`; if (h > 0) return `${h}h`; return `${m}m`; }
function normalizeAirline(raw: string) { const t = (raw || '').trim(); if (!t) return 'Unknown Airline'; const l = t.toLowerCase(); if (l === 'airarabia' || l === 'air arabia') return 'Air Arabia'; if (l === 'jazera airways' || l === 'jazeera airways') return 'Jazeera Airways'; if (l === 'indigo') return 'IndiGo'; return t; }
function airlineCodeFrom(name: string, code: string) { const c = (code || '').trim().toUpperCase(); if (c.length >= 2) return c.slice(0, 2); const map: Record<string, string> = { 'KUWAIT AIRWAYS': 'KU', 'AIR ARABIA': 'G9', 'INDIGO': '6E', 'JAZEERA AIRWAYS': 'J9', 'EMIRATES': 'EK', 'ETIHAD': 'EY', 'GULF AIR': 'GF', 'QATAR AIRWAYS': 'QR', 'SAUDIA': 'SV', 'AIR INDIA': 'AI', 'AIR INDIA EXPRESS': 'IX', 'OMAN AIR': 'WY', 'SALAM AIR': 'OV', 'FLYDUBAI': 'FZ' }; const u = name.toUpperCase(); for (const k in map) if (u.includes(k)) return map[k]; return u.slice(0, 2) || 'FL'; }

export default function ReviewPage() {
  const router = useRouter();
  const { selectedOffer, lastSearchRequest, confirmSelectedFare, fareConfirmationError } = useFlightBookingStore();
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState('');

  if (!selectedOffer) return (
    <div className="min-h-screen bg-[#F8F6FF] flex items-center justify-center p-5">
      <div className="bg-white rounded-[22px] p-8 text-center shadow-sm max-w-md w-full"><p className="text-4xl">✈️</p><p className="font-extrabold text-lg mt-3">No Flight Selected</p><p className="text-sm text-gray-500 mt-1">Please select a flight first</p><button onClick={() => router.push('/flights')} className="mt-4 bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-6 py-3 rounded-[14px] font-extrabold w-full">Search Flights →</button></div>
    </div>
  );

  const o = selectedOffer;
  const stopsText = o.stops === 0 ? 'Non-stop' : o.stops === 1 ? '1 Stop' : `${o.stops} Stops`;
  const issues: string[] = [];
  if (o.fareFamily === 'LIGHT' || (o.checkInBaggage || '').toLowerCase().includes('not')) issues.push('No check-in baggage in this fare');
  const total = o.totalAmount;
  const paxCount = lastSearchRequest ? lastSearchRequest.adults + lastSearchRequest.children + lastSearchRequest.infants : 1;
  const perPerson = total / Math.max(1, lastSearchRequest ? lastSearchRequest.adults + lastSearchRequest.children : 1);
  const firstSeg: any = o.segments?.[0];
  const lastSeg: any = o.segments?.[o.segments.length - 1];
  const depAirport = firstSeg?.originAirportName || firstSeg?.originName || '';
  const arrAirport = lastSeg?.destinationAirportName || lastSeg?.destinationName || '';
  const depTerminal = firstSeg?.departureTerminal || firstSeg?.originTerminal || '';
  const aircraft = firstSeg?.aircraftName || firstSeg?.aircraft || firstSeg?.equipment || '';

  // FIXED: Confirm Fare MUST call Fare Confirm API first - This creates Fare-Confirmed Token for SSR / Booking
  const onConfirmFare = async () => {
    if (confirming) return;
    setConfirmError('');
    setConfirming(true);
    const ok = await confirmSelectedFare();
    setConfirming(false);
    if (!ok) { setConfirmError(fareConfirmationError || 'Fare confirmation failed. Fare may have changed. Please search again.'); return; }
    router.push('/flights/passengers');
  };

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-[110px]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="bg-gradient-to-r from-[#7324B7] via-[#8B2FD6] to-[#9932D8] text-white shadow-lg">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-2">
          <div className="flex-1 min-w-0"><p className="font-extrabold text-[15px] truncate">Review Flight</p><p className="text-[11px] text-white/80 truncate">{o.departureCode} → {o.arrivalCode} • {o.departureDateLabel} • {paxCount} Traveller(s)</p></div>
          {o.fareFamily && <span className="bg-white text-[#7324B7] px-3 py-1.5 rounded-full text-[11px] font-extrabold shrink-0">{o.fareFamily}</span>}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 py-5">
        <div className="flex items-center justify-between"><p className="font-extrabold text-[18px] text-[#1C1B1F]">✈️ Selected Flight</p>{o.fareFamily && <span className="bg-[#F3E8FF] text-[#7324B7] px-3 py-1 rounded-full text-[11px] font-extrabold">{o.fareFamily}</span>}</div>

        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 mt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-[#F8F6FF] rounded-[14px] flex items-center justify-center"><img src={`https://pics.avs.io/120/120/${airlineCodeFrom(o.airline, o.airlineCode)}.png`} alt="" className="w-8 h-8 object-contain" onError={e => (e.currentTarget.style.display = 'none')} /></div>
              <div><p className="font-extrabold text-[15px]">{normalizeAirline(o.airline)}</p><p className="text-[11px] text-gray-500">{o.allFlightNumbers} • {o.cabinClassLabel}</p></div>
            </div>
            <span className={`text-[11px] font-bold px-3 py-1.5 rounded-full ${o.isRefundable ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{o.isRefundable ? '✓ Refundable' : '⊘ Non-Refundable'}</span>
          </div>

          <div className="flex items-center justify-between gap-3 mt-5">
            <div><p className="text-[11px] font-bold text-[#7324B7]">{o.allFlightNumbers}</p><p className="font-black text-[22px] mt-1">{o.departureTime}</p><p className="text-[12px] text-gray-500 mt-0.5">{o.departureDateLabel}</p><p className="font-extrabold text-[14px] mt-1">{o.departureCode}</p>{depAirport && <p className="text-[11px] text-gray-500">{depAirport}{depTerminal ? ` • Terminal ${depTerminal}` : ''}</p>}</div>
            <div className="flex-1 text-center px-2 min-w-[100px]"><p className="text-[11px] font-bold text-gray-600">{fmtDuration(o.durationHours, o.durationMinutes)}</p><div className="flex items-center gap-1 my-2"><span className="w-2 h-2 rounded-full bg-[#7324B7]" /><span className="flex-1 h-[2px] bg-gradient-to-r from-[#7324B7] to-[#FF6A00] rounded" /><span className="text-[16px]">✈️</span><span className="flex-1 h-[2px] bg-gradient-to-r from-[#FF6A00] to-[#7324B7] rounded" /><span className="w-2 h-2 rounded-full bg-[#FF6A00]" /></div><p className={`text-[11px] font-extrabold ${o.stops === 0 ? 'text-green-600' : 'text-[#FF6A00]'}`}>{stopsText}</p>{aircraft && <p className="text-[10px] text-gray-400 mt-0.5">{aircraft}</p>}</div>
            <div className="text-right"><p className="text-[11px] font-bold text-[#7324B7]">✈️ {o.arrivalCode}</p><p className="font-black text-[22px] mt-1">{o.arrivalTime}</p><p className="text-[12px] text-gray-500 mt-0.5">{o.arrivalDateLabel}</p><p className="font-extrabold text-[14px] mt-1">{o.arrivalCode}</p>{arrAirport && <p className="text-[11px] text-gray-500">{arrAirport}</p>}</div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
            <div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3 flex gap-2.5"><span className="bg-[#F3E8FF] w-9 h-9 rounded-xl flex items-center justify-center shrink-0">🧳</span><div><p className="text-[11px] text-gray-500">Cabin Baggage</p><p className="font-extrabold text-[14px]">{o.cabinBaggage}</p></div></div>
            <div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3 flex gap-2.5"><span className="bg-[#FFF1E6] w-9 h-9 rounded-xl flex items-center justify-center shrink-0">🧳</span><div><p className="text-[11px] text-gray-500">Check-In Baggage</p><p className="font-extrabold text-[14px]">{o.checkInBaggage}</p></div></div>
            <div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3 flex gap-2.5"><span className="bg-[#F3E8FF] w-9 h-9 rounded-xl flex items-center justify-center shrink-0">💺</span><div><p className="text-[11px] text-gray-500">Cabin Class</p><p className="font-extrabold text-[14px]">{o.cabinClassLabel}</p></div></div>
            <div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3 flex gap-2.5"><span className="bg-[#F3E8FF] w-9 h-9 rounded-xl flex items-center justify-center shrink-0">✈️</span><div><p className="text-[11px] text-gray-500">Flight Number</p><p className="font-extrabold text-[14px]">{o.allFlightNumbers}</p>{aircraft && <p className="text-[10px] text-gray-400">{aircraft}</p>}</div></div>
          </div>

          {o.segments && o.segments.length > 0 && (
            <div className="bg-[#FCFAFF] rounded-[16px] p-3 mt-3 text-[12px] space-y-1.5 font-medium text-gray-700">
              {o.segments.map((s: any, i: number) => <p key={i}>✈️ {s.airlineCode}-{s.flightNumber} • {s.originCode} ({s.departureTime}) → {s.destinationCode} ({s.arrivalTime}){s.aircraftName ? ` • ${s.aircraftName}` : ''}{s.aircraft ? ` • ${s.aircraft}` : ''}</p>)}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 mt-4">
          <p className="font-extrabold text-[15px]">💰 Fare Details</p>
          <div className="space-y-2.5 mt-3 text-[13px]">
            <div className="flex justify-between"><span className="text-gray-500">Base Fare {lastSearchRequest ? `(${lastSearchRequest.adults + lastSearchRequest.children} x ${fmtINR(perPerson)})` : ''}</span><span className="font-bold">{fmtINR(o.baseFare || total)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Taxes & Fees</span><span className="font-bold">{fmtINR((o.tax || 0) + (o.serviceCharges || 0))}</span></div>
            {o.serviceCharges > 0 && <div className="flex justify-between"><span className="text-gray-500">Service Charges</span><span className="font-bold">{fmtINR(o.serviceCharges)}</span></div>}
            <div className="h-px bg-[#F0EAF4] my-2" />
            <div className="flex justify-between"><span className="font-extrabold">Total Payable</span><span className="font-black text-[17px] text-[#7324B7]">{fmtINR(total)}</span></div>
          </div>
          <p className="bg-[#FFF7ED] rounded-xl p-2.5 text-[11.5px] text-orange-700 mt-3">💺 Seats, Meals Are In Add-on Screen - You Can Add After Confirming Fare.</p>
        </div>

        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 mt-4">
          <p className="font-extrabold text-[15px]">🔄 Flexibility</p>
          <div className="space-y-2 mt-3">
            <p className="bg-[#FCFAFF] rounded-xl p-2.5 text-[12.5px]">{o.isRefundable ? '✅' : '❌'} Cancellation - {o.isRefundable ? 'Refundable' : 'Non-refundable'}</p>
            <p className="bg-[#FCFAFF] rounded-xl p-2.5 text-[12.5px]">{o.isRefundable ? '✅' : '❌'} Date Change - {o.isRefundable ? 'Allowed (fees as per airline)' : 'Not allowed / High fees'}</p>
          </div>
        </div>

        {confirmError && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mt-4">{confirmError}</p>}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EDE6F7] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] z-20">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3">
          {issues.length > 0 && <button onClick={() => alert(issues.join('\n'))} className="bg-black text-white px-3 py-2.5 rounded-full text-[12px] font-bold shrink-0">● {issues.length} Issue {issues.length > 1 ? 's' : ''} ‹</button>}
          <div className="flex-1 min-w-0"><p className="text-[11px] text-gray-500">Total Payable</p><p className="font-black text-[20px] text-[#7324B7] leading-tight">INR {total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p></div>
          <button onClick={onConfirmFare} disabled={confirming} className="bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-6 py-3.5 rounded-[14px] font-extrabold text-[14px] shadow-lg shrink-0 disabled:opacity-60">{confirming ? 'Confirming Fare...' : '✓ Confirm Fare'}</button>
        </div>
      </div>
    </div>
  );
}