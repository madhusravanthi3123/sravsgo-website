// Website Only - No App file - Developed for Website
// Shown after Payment Verified + bookConfirmedFlight() Success
'use client';
import { Suspense, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';

function SuccessInner() {
  const router = useRouter();
  const params = useSearchParams();
  const s: any = useFlightBookingStore();
  const printRef = useRef<HTMLDivElement>(null);

  const txnId = params.get('txn') || '';
  const offer = s.selectedOffer;
  const passengers = s.passengers || [];
  const contact = s.contactDetails;
  // Booking result from store - supports any field name Bubu / you use
  const booking: any = s.lastBooking || s.bookingResult || s.confirmedBooking || {};
  const pnr = booking.pnr || booking.PNR || booking.bookingReference || booking.reference || '—';
  const bookingId = booking.bookingId || booking.id || booking.BookingId || txnId || '—';
  const amount = booking.totalAmount || booking.amount || ((s.fareConfirmationResult?.confirmedTotalAmount || offer?.totalAmount || 0) + (s.totalAddonsCharges || 0));
  const currency = offer?.currency || booking.currency || 'INR';

  const fmtDur = (m: number) => { if (!m) return ''; const h = Math.floor(m / 60), r = m % 60; return h && r ? `${h}h ${r}m` : h ? `${h}h` : `${r}m`; };

  const downloadTicket = () => window.print();
  const clearAndHome = () => { s.clearBooking?.(); router.push('/'); };

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-10">
      <div className="bg-white px-4 py-3 flex items-center gap-2 sticky top-0 z-10 border-b"><h1 className="font-bold">Booking Confirmed</h1></div>
      <div className="max-w-[920px] mx-auto p-4" ref={printRef}>
        {/* Success Header */}
        <div className="bg-white rounded-[20px] border p-6 text-center shadow-sm">
          <div className="relative w-[92px] h-[92px] mx-auto flex items-center justify-center"><div className="absolute w-[88px] h-[88px] rounded-full bg-green-100 animate-ping" /><div className="w-[72px] h-[72px] rounded-full bg-[#DCFCE7] flex items-center justify-center text-[36px]">✓</div></div>
          <h2 className="text-[22px] font-extrabold mt-4">Booking Confirmed!</h2>
          <p className="text-[13px] text-gray-500 mt-1">Your payment was verified and your flight was booked successfully.<br />E-ticket has been sent to <b className="text-gray-900">{contact?.email || 'your email'}</b></p>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-[#FAF7FD] border border-[#EDE4F7] rounded-xl p-3.5"><p className="text-[11px] text-gray-500 font-semibold">PNR / Booking Reference</p><p className="text-[18px] font-extrabold text-[#7622B8] tracking-wide mt-0.5">{pnr}</p></div>
            <div className="bg-[#FAF7FD] border border-[#EDE4F7] rounded-xl p-3.5"><p className="text-[11px] text-gray-500 font-semibold">Booking ID</p><p className="text-[14px] font-extrabold mt-1 break-all">{bookingId}</p></div>
          </div>
          {txnId && <p className="text-[11px] text-gray-500 mt-3">Transaction ID: <b>{txnId}</b> • Amount Paid: <b>{currency} {Number(amount).toFixed(2)}</b></p>}
        </div>

        {/* Flight Summary */}
        {offer && <div className="bg-white rounded-2xl border p-4 mt-4">
          <div className="flex items-center gap-2.5"><img src={`https://cdn.jsdelivr.net/gh/spydogenesis/airlines-logo@latest/airlines-logo/200x200_v2/${offer.airlineCode.toUpperCase()}.png`} className="w-11 h-11 rounded-xl bg-[#F3E8FF] object-contain" onError={e => (e.currentTarget.style.display = 'none')} /><div className="flex-1"><p className="font-extrabold text-[16px]">{offer.airline}</p><p className="text-[12px] text-gray-500 font-semibold">{offer.allFlightNumbers} • {offer.cabinClassLabel}</p></div>{offer.isRefundable && <span className="bg-[#DCFCE7] text-green-700 text-[11px] font-bold px-2.5 py-1 rounded-full">Refundable</span>}</div>
          <div className="bg-[#FAF7FD] border rounded-[14px] p-3.5 flex items-center gap-3 mt-4">
            <div><p className="text-[22px] font-extrabold">{offer.departureTime}</p><p className="text-[11.5px] font-bold text-[#7622B8]">{offer.departureDateLabel}</p><p className="font-bold text-[12.5px]">{offer.departureCode}</p></div>
            <div className="flex-1 text-center"><p className="text-[11.5px] font-bold text-gray-600">{fmtDur(offer.durationHours * 60 + offer.durationMinutes)}</p><div className="flex items-center gap-1 my-1"><span className="flex-1 h-[1.2px] bg-purple-300" /><span>✈️</span><span className="flex-1 h-[1.2px] bg-purple-300" /></div><p className="text-[11px] font-bold text-[#7622B8]">{offer.stops === 0 ? 'Non-stop' : `${offer.stops} Stop(s)`}</p></div>
            <div className="text-right"><p className="text-[22px] font-extrabold">{offer.arrivalTime}</p><p className="text-[11.5px] font-bold text-[#7622B8]">{offer.arrivalDateLabel}</p><p className="font-bold text-[12.5px]">{offer.arrivalCode}</p></div>
          </div>
        </div>}

        {/* Passengers */}
        {passengers.length > 0 && <div className="bg-white rounded-2xl border p-4 mt-4"><h3 className="text-[#7622B8] font-extrabold">Passengers ({passengers.length})</h3><div className="mt-3 space-y-2.5">{passengers.map((p: any, i: number) => <div key={i} className="flex gap-3"><span className="w-8 h-8 bg-[#F3E8FF] text-[#7622B8] rounded-full flex items-center justify-center text-sm font-bold shrink-0">{i + 1}</span><div><p className="font-bold text-[14px]">{p.title} {p.firstName} {p.lastName}</p><p className="text-[12px] text-gray-500">{p.passengerType === 1 ? 'Adult' : p.passengerType === 2 ? 'Child' : 'Infant'}{p.passportNumber ? ` • Passport: ${p.passportNumber}` : ''}</p></div></div>)}</div></div>}

        {/* Contact */}
        {contact && <div className="bg-white rounded-2xl border p-4 mt-4"><h3 className="text-[#7622B8] font-extrabold">Contact Details</h3><p className="text-sm mt-2">📧 {contact.email}</p><p className="text-sm mt-1.5">📞 {contact.phoneNumber}</p></div>}

        {/* Important Note */}
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 flex gap-2.5 mt-4"><span>⚠️</span><p className="text-[12px] text-[#7C2D12] font-medium leading-relaxed">Please reach the airport at least 2 hours before domestic and 3 hours before international departure. Carry a valid photo ID matching the passenger name for check-in.</p></div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <button onClick={downloadTicket} className="h-[50px] bg-white border border-[#7622B8] text-[#7622B8] rounded-xl font-bold">🧾 Download / Print E-Ticket</button>
          <button onClick={() => router.push('/bookings')} className="h-[50px] bg-[#7622B8] text-white rounded-xl font-bold">View My Bookings →</button>
        </div>
        <button onClick={clearAndHome} className="w-full h-[50px] bg-[#FF6B16] text-white rounded-xl font-bold mt-3">Back to Home</button>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() { return <Suspense fallback={<div className="p-6 text-center">Loading booking...</div>}><SuccessInner /></Suspense>; }