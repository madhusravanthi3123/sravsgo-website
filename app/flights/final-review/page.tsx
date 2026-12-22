// Final Review - PREMIUM UI - Purple Gradient + 22px Cards + Orange Pay
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';

function fmtDur(m: number) { if (m <= 0) return ''; const h = Math.floor(m / 60), r = m % 60; return h > 0 && r > 0 ? `${h}h ${r}m` : h > 0 ? `${h}h` : `${r}m`; }
function readFare(map: any, keys: string[]) { if (!map) return 0; for (const k of keys) { const v = map[k]; if (typeof v === 'number') return v; const p = parseFloat(v); if (!isNaN(p)) return p; } return 0; }
function fmtDate(d: any) { if (!d) return ''; const dt = new Date(d); return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`; }
function fmtINR(v: number) { return `₹ ${v.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`; }
function normalizeAirline(raw: string) { const t = (raw || '').trim(); if (!t) return 'Unknown Airline'; const l = t.toLowerCase(); if (l === 'airarabia' || l === 'air arabia') return 'Air Arabia'; if (l === 'jazera airways' || l === 'jazeera airways') return 'Jazeera Airways'; if (l === 'indigo') return 'IndiGo'; return t; }

export default function FinalReviewPage() {
  const router = useRouter();
  const s: any = useFlightBookingStore();
  const [expanded, setExpanded] = useState(true);
  const offer = s.selectedOffer;
  const confirmation = s.fareConfirmationResult;
  const contact = s.contactDetails;
  const passengers = s.passengers || [];

  // FIXED: confirmFare has NO success field
  const detailsComplete = offer && confirmation && (confirmation.result || confirmation.searchTokenId) && contact && passengers.length > 0;
  if (!detailsComplete) return <div className="min-h-screen bg-[#F8F6FF] flex items-center justify-center p-5"><div className="bg-white rounded-[22px] p-8 text-center shadow-sm max-w-md w-full"><p className="text-4xl">📋</p><p className="font-extrabold text-lg mt-3">Booking Incomplete</p><p className="text-sm text-gray-500 mt-1">Please return and complete all required details.</p><button onClick={() => router.back()} className="mt-4 bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-6 py-3 rounded-[14px] font-extrabold w-full">← Go Back</button></div></div>;

  const fareMap = confirmation?.fare || confirmation?.result?.Fare || {};
  const baseFare = readFare(fareMap, ['BaseFare']) > 0 ? readFare(fareMap, ['BaseFare']) : offer.baseFare;
  const taxes = readFare(fareMap, ['Tax']) > 0 ? readFare(fareMap, ['Tax']) : offer.tax;
  const serviceCharges = offer.serviceCharges;
  const mealCharges = readFare(fareMap, ['TotalMealCharges', 'MealCharges']) + (s.totalMealCharges || 0);
  const baggageCharges = readFare(fareMap, ['TotalBaggageCharges', 'BaggageCharges']) + (s.totalBaggageCharges || 0);
  const seatCharges = readFare(fareMap, ['TotalSeatCharges', 'SeatCharges']) + (s.totalSeatCharges || 0);
  const gstAmount = readFare(fareMap, ['ServiceFee', 'GST', 'TotalGST']);
  const discountAmount = readFare(fareMap, ['Discount', 'IncentiveEarned']);
  const baseConfirmed = (confirmation?.confirmedTotalAmount || 0) > 0 ? confirmation.confirmedTotalAmount : offer.totalAmount;
  const confirmedAmount = baseConfirmed + (s.totalAddonsCharges || 0);
  const segments = offer.segments || [];
  const legs = (() => {
    if (!segments.length) return [];
    const by = new Map<number, any[]>(); segments.forEach((sg: any) => { const l = sg.tripIndicator || 1; if (!by.has(l)) by.set(l, []); by.get(l)!.push(sg); });
    if (by.size < 2) return [];
    return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([n, segs]) => ({ legNum: n, originCode: segs[0].originCode, destinationCode: segs[segs.length - 1].destinationCode, departureDateLabel: segs[0].departureDateLabel, duration: segs.reduce((sum: number, x: any, i: number) => sum + x.durationMinutes + (i > 0 ? x.layoverMinutes : 0), 0), stops: segs.length - 1, segments: segs }));
  })();
  const hasLegs = legs.length >= 2;
  const typeLabel = (t: number) => t === 1 ? 'Adult' : t === 2 ? 'Child' : 'Infant';

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-[110px]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* PREMIUM HEADER */}
      <div className="bg-gradient-to-r from-[#7324B7] via-[#8B2FD6] to-[#9932D8] text-white shadow-lg">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-2">
          <button onClick={() => router.back()} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0">←</button>
          <div className="flex-1 min-w-0"><p className="font-extrabold text-[15px] truncate">Final Review</p><p className="text-[11px] text-white/80 truncate">{offer.departureCode} → {offer.arrivalCode} • {offer.departureDateLabel} • {passengers.length} Traveller(s)</p></div>
          {offer.fareFamily && <span className="bg-white text-[#7324B7] px-3 py-1.5 rounded-full text-[11px] font-extrabold shrink-0">{offer.fareFamily}</span>}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 py-5 space-y-4">
        {/* STEPPER PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 flex items-center"><Step done label="Booking selected" /><span className="flex-1 h-[2px] bg-[#7324B7] mx-2 rounded" /><Step done label="Details added" /><span className="flex-1 h-[2px] bg-[#7324B7] mx-2 rounded" /><Step active num="3" label="Final Review" /></div>

        {/* FLIGHT CARD PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 p-4"><span className="bg-[#F3E8FF] w-11 h-11 rounded-[14px] flex items-center justify-center text-xl shrink-0">📋</span><h2 className="flex-1 font-extrabold text-[17px]">Review your booking</h2><button onClick={() => setExpanded(!expanded)} className="border border-[#EDE6F7] rounded-[12px] px-3 py-2 text-[#7324B7] text-[12px] font-bold">{expanded ? '− Hide details' : '+ View details'}</button></div>
          {expanded && <div className="border-t border-[#F0EAF4] p-4">
            <div className="bg-[#F8F6FF] rounded-[14px] px-3 py-2.5 flex items-center gap-2"><span>🛫</span><p className="font-extrabold text-[15px] flex-1">Flight Details</p>{offer.fareFamily && <span className="bg-[#F3E8FF] text-[#7324B7] text-[11px] font-extrabold px-2.5 py-1 rounded-full">{offer.fareFamily}</span>}{offer.isRefundable && <span className="bg-green-100 text-green-700 text-[11px] font-extrabold px-2.5 py-1 rounded-full">✓ Refundable</span>}</div>
            <div className="mt-4 space-y-3">
              {hasLegs ? legs.map((leg: any, li: number) => (
                <div key={leg.legNum}><div className="bg-[#FFF4EC] border border-[#FFC9A6] rounded-[14px] px-3.5 py-2.5 flex gap-2.5 mb-3"><span className="bg-[#FF6B16] p-1.5 rounded-lg text-white text-xs">🛬</span><p className="text-[12.5px] font-extrabold text-[#7C2D12]">{li > 0 ? 'RETURN JOURNEY • ' : ''}{leg.originCode} → {leg.destinationCode} • {leg.departureDateLabel}</p></div><LegCard leg={leg} isReturn={li > 0} offer={offer} /></div>
              )) : segments.length ? segments.map((seg: any, i: number) => <SegmentCard key={i} seg={seg} idx={i} total={segments.length} prefix="DEPART" accent="#7324B7" offer={offer} />) : <Fallback offer={offer} />}
            </div>
          </div>}
        </div>

        {/* PASSENGERS PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4">
          <div className="flex items-center gap-3"><span className="bg-[#F3E8FF] w-11 h-11 rounded-[14px] flex items-center justify-center text-xl">👤</span><h3 className="font-extrabold text-[16px] flex-1">Passengers ({passengers.length})</h3><span className="bg-[#F3E8FF] text-[#7324B7] text-[11px] font-extrabold px-3 py-1.5 rounded-full">{passengers.length} Traveller(s)</span></div>
          <div className="space-y-3 mt-4">{passengers.map((p: any, i: number) => {
            const meal = s.selectedMeals?.[i]; const bag = s.selectedBaggage?.[i]; const seat = s.selectedSeats?.[i];
            return <div key={i} className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3.5 flex gap-3"><span className="w-11 h-11 bg-gradient-to-r from-[#7324B7] to-[#9932D8] text-white rounded-full flex items-center justify-center font-extrabold shrink-0">{i + 1}</span><div className="flex-1 min-w-0"><p className="font-extrabold text-[15px] truncate">{p.title} {p.firstName} {p.lastName}</p><p className="text-[12px] text-gray-500">{typeLabel(p.passengerType)} • DOB: {fmtDate(p.dateOfBirth)}</p>{(p.passportNumber || p.nationality || meal || bag || seat) && <div className="flex flex-wrap gap-1.5 mt-2">{p.passportNumber && <Pill label="Passport" value={p.passportNumber} />}{p.nationality && <Pill label="Nationality" value={p.nationality} />}{meal && <Pill label="🍽 Meal" value={meal.description || meal.code} />}{bag && <Pill label="🧳 Baggage" value={bag.weightKg > 0 ? `+${bag.weightKg} KG` : bag.description || bag.code} />}{seat && <Pill label="💺 Seat" value={seat.seatNo} />}</div>}</div></div>;
          })}</div>
        </div>

        {/* CONTACT PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4">
          <div className="flex items-center gap-3"><span className="bg-[#F3E8FF] w-11 h-11 rounded-[14px] flex items-center justify-center text-xl">📞</span><h3 className="font-extrabold text-[16px]">Contact Details</h3></div>
          <div className="grid md:grid-cols-2 gap-3 mt-4"><div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3.5"><p className="text-[11px] text-gray-500">Email Address</p><p className="font-bold text-[14px] mt-0.5 truncate">📧 {contact.email}</p></div><div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3.5"><p className="text-[11px] text-gray-500">Phone Number</p><p className="font-bold text-[14px] mt-0.5">📞 {contact.phoneNumber}</p></div>{contact.alternatePhoneNumber?.trim() && <div className="bg-[#FCFAFF] border border-[#F0EAF4] rounded-[16px] p-3.5 md:col-span-2"><p className="text-[11px] text-gray-500">Alternate Phone</p><p className="font-bold text-[14px] mt-0.5">📱 {contact.alternatePhoneNumber}</p></div>}</div>
        </div>

        {/* FARE SUMMARY PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4">
          <div className="flex items-center gap-3"><span className="bg-[#FFF1E6] w-11 h-11 rounded-[14px] flex items-center justify-center text-xl">🧾</span><h3 className="font-extrabold text-[16px]">Fare Summary</h3></div>
          <div className="space-y-2.5 mt-4 text-[13.5px]"><FareRow label="Base Fare" cur={offer.currency} amt={baseFare} /><FareRow label="Taxes & Fees" cur={offer.currency} amt={taxes} /><FareRow label="Service Charges" cur={offer.currency} amt={serviceCharges} />{mealCharges > 0 && <FareRow label="🍽 Meal (+)" cur={offer.currency} amt={mealCharges} />}{baggageCharges > 0 && <FareRow label="🧳 Baggage (+)" cur={offer.currency} amt={baggageCharges} />}{seatCharges > 0 && <FareRow label="💺 Seat (+)" cur={offer.currency} amt={seatCharges} />}{gstAmount > 0 && <FareRow label="GST (+)" cur={offer.currency} amt={gstAmount} />}{discountAmount > 0 && <FareRow label="Discount (-)" cur={offer.currency} amt={discountAmount} discount />}</div>
          <div className="h-px bg-[#F0EAF4] my-3" /><div className="flex justify-between items-center"><p className="font-extrabold text-[16px]">Total Payable</p><p className="font-black text-[20px] text-[#7324B7]">{fmtINR(confirmedAmount)}</p></div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-[16px] p-3.5 flex gap-2.5"><span className="text-lg">🔒</span><p className="text-[12.5px] font-semibold text-[#7C2D12] leading-relaxed">No booking will be created until payment is successfully verified. Your fare is locked after confirmation.</p></div>
      </div>

      {/* STICKY BOTTOM PREMIUM */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EDE6F7] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] z-20">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0"><p className="text-[11px] text-gray-500">Total Payable</p><p className="font-black text-[20px] text-[#7324B7] leading-tight">{fmtINR(confirmedAmount)}</p><p className="text-[11px] text-gray-400">{passengers.length} Traveller(s) • {offer.departureCode} → {offer.arrivalCode}</p></div>
          <button onClick={() => router.push(`/flights/payment?amount=${confirmedAmount}&currency=${offer.currency}`)} className="bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-7 py-3.5 rounded-[14px] font-extrabold text-[14px] shadow-lg shrink-0">Proceed to Payment →</button>
        </div>
      </div>
    </div>
  );
}

function Step({ done, active, num, label }: any) { return <div className="flex items-center gap-1.5"><span className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-extrabold ${active ? 'bg-[#7324B7] text-white shadow-md' : 'bg-[#F3E8FF] text-[#7324B7]'}`}>{done ? '✓' : num}</span><span className={`text-[12px] font-bold ${active ? 'text-[#7324B7]' : 'text-gray-600'}`}>{label}</span></div>; }
function Pill({ label, value }: any) { return <span className="bg-white border border-[#EDE6F7] rounded-full px-3 py-1.5 text-[11px] text-gray-600 shadow-sm">{label}: <b className="text-gray-900">{value}</b></span>; }
function FareRow({ label, cur, amt, discount }: any) { return <div className="flex justify-between"><p className={discount ? 'text-green-600 font-semibold' : 'text-gray-600'}>{label}</p><p className={discount ? 'text-green-600 font-bold' : 'font-bold'}>{cur} {amt.toFixed(2)}</p></div>; }
function LegCard({ leg, isReturn, offer }: any) {
  const accent = isReturn ? '#FF6B16' : '#7324B7'; const bg = isReturn ? '#FFF8F3' : '#FAF7FD'; const border = isReturn ? '#FFD5B8' : '#DFC9F5';
  const meta = [leg.departureDateLabel, fmtDur(leg.duration), leg.stops === 0 ? 'Non-stop' : `${leg.stops} Stop(s)`].filter(Boolean).join(' • ');
  return <div className="rounded-[16px] border-[1.3px] p-3.5" style={{ background: bg, borderColor: border }}><div className="flex items-center gap-2"><span className="text-white text-[11.5px] font-extrabold px-3 py-1.5 rounded-full" style={{ background: accent }}>{isReturn ? '🛬 Return Trip' : '🛫 Outbound Trip'} • {leg.originCode} → {leg.destinationCode}</span><span className="ml-auto text-[11px] font-bold text-gray-600">{meta}</span></div><div className="mt-3 space-y-3">{leg.segments.map((sg: any, i: number) => <SegmentCard key={i} seg={sg} idx={i} total={leg.segments.length} prefix={isReturn ? 'RETURN' : 'DEPART'} accent={accent} offer={offer} />)}</div></div>;
}
function SegmentCard({ seg, idx, total, prefix, accent, offer }: any) {
  const dur = fmtDur(seg.durationMinutes); const lay = fmtDur(seg.layoverMinutes);
  return <div><div className="bg-white rounded-[16px] border p-3.5 shadow-sm" style={{ borderColor: `${accent}3D` }}>
    <p className="text-[11px] font-extrabold tracking-wide" style={{ color: accent }}>{total > 1 ? `${prefix} • LEG ${idx + 1} OF ${total}` : prefix}</p>
    <div className="flex items-center gap-2.5 mt-2.5"><img src={`https://cdn.jsdelivr.net/gh/spydogenesis/airlines-logo@latest/airlines-logo/200x200_v2/${(seg.airlineCode || offer.airlineCode).toUpperCase()}.png`} className="w-8 h-8 object-contain" onError={e => (e.currentTarget.style.display = 'none')} /><p className="font-extrabold text-[14px]">{seg.airlineName || offer.airline}</p><p className="text-[12px] text-gray-500 font-semibold">{seg.flightNumber}</p></div>
    <div className="flex gap-2 mt-3.5">
      <div className="flex-[4]"><p>🛫</p><p className="text-[20px] font-extrabold mt-1">{seg.departureTime}</p><p className="text-[11px] text-gray-500">{seg.departureDateLabel}</p><p className="text-[12px] font-bold mt-0.5">{seg.originCity ? `${seg.originCity} (${seg.originCode})` : seg.originCode}</p><p className="text-[11px] text-gray-500">{[seg.originAirportName, seg.originTerminal ? `Terminal ${seg.originTerminal}` : ''].filter(Boolean).join(' • ')}</p></div>
      <div className="flex-[3] text-center pt-[18px]"><p className="text-[11px] font-semibold text-gray-600">{dur}</p><div className="flex items-center gap-1 my-1"><span className="flex-1 h-px bg-gray-300" /><span>✈️</span><span className="flex-1 h-px bg-gray-300" /></div></div>
      <div className="flex-[4] text-right"><p>🛬</p><p className="text-[20px] font-extrabold mt-1">{seg.arrivalTime}</p><p className="text-[11px] text-gray-500">{seg.arrivalDateLabel}</p><p className="text-[12px] font-bold mt-0.5">{seg.destinationCity ? `${seg.destinationCity} (${seg.destinationCode})` : seg.destinationCode}</p><p className="text-[11px] text-gray-500">{[seg.destinationAirportName, seg.destinationTerminal ? `Terminal ${seg.destinationTerminal}` : ''].filter(Boolean).join(' • ')}</p></div>
    </div>
    <div className="flex flex-wrap gap-2 mt-3.5">{seg.craft && <Pill label="Aircraft" value={seg.craft} />}<Pill label="Cabin" value={offer.cabinClassLabel} /><Pill label="Check-In" value={offer.checkInBaggage} /><Pill label="Cabin Bag" value={offer.cabinBaggage} /></div>
  </div>{lay && idx < total - 1 && <div className="bg-amber-50 border border-amber-300 rounded-[12px] px-3 py-2 text-center text-[11px] font-bold text-[#7C2D12] mt-2">⏱️ Layover in {seg.destinationCity || seg.destinationCode}: {lay}</div>}</div>;
}
function Fallback({ offer }: any) {
  return <div className="bg-white rounded-[16px] border p-3.5 shadow-sm"><div className="flex gap-2.5"><img src={`https://cdn.jsdelivr.net/gh/spydogenesis/airlines-logo@latest/airlines-logo/200x200_v2/${offer.airlineCode.toUpperCase()}.png`} className="w-9 h-9 object-contain" onError={e => (e.currentTarget.style.display = 'none')} /><div><p className="font-extrabold text-[15px]">{normalizeAirline(offer.airline)}</p><p className="text-[12px] text-gray-500">{offer.allFlightNumbers}</p></div></div><div className="flex justify-between mt-3.5"><div><p className="text-[20px] font-extrabold">{offer.departureTime}</p><p className="text-[11px] text-gray-500">{offer.departureDateLabel}</p><p className="text-gray-500 font-semibold">{offer.departureCode}</p></div><div className="text-center"><p className="text-[11px] font-semibold text-gray-600">{fmtDur(offer.durationHours * 60 + offer.durationMinutes)}</p><p>→</p></div><div className="text-right"><p className="text-[20px] font-extrabold">{offer.arrivalTime}</p><p className="text-[11px] text-gray-500">{offer.arrivalDateLabel}</p><p className="text-gray-500 font-semibold">{offer.arrivalCode}</p></div></div><div className="flex flex-wrap gap-2 mt-3.5"><Pill label="Cabin" value={offer.cabinClassLabel} /><Pill label="Check-In" value={offer.checkInBaggage} /><Pill label="Cabin Bag" value={offer.cabinBaggage} /></div></div>;
}