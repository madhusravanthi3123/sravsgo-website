// Addons - Fixed Token + Fixed Next Page + Full Width 1240px - No Back Arrow
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';

type Sheet = 'meal' | 'baggage' | 'seat' | null;

export default function AddonsPage() {
  const router = useRouter();
  const s: any = useFlightBookingStore();
  const offer = s.selectedOffer;
  const [expanded, setExpanded] = useState(true);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [activePax, setActivePax] = useState(0);
  const [triedRefresh, setTriedRefresh] = useState(false);

  // Load SSR with fresh token - If token invalid, try 1 time with forceRefresh
  useEffect(() => { s.loadSsrOptions?.(); }, []);
  useEffect(() => {
    if (s.ssrError && String(s.ssrError).toLowerCase().includes('invalid') && !triedRefresh) {
      setTriedRefresh(true);
      // Give store 1 sec, then retry with fresh fare-confirm token
      setTimeout(() => s.loadSsrOptions?.({ forceRefresh: true }), 800);
    }
  }, [s.ssrError]);

  if (!offer) return <div className="p-6 text-center">No flight has been selected. <button onClick={() => router.push('/flights')} className="text-[#7324B7] font-bold">Search →</button></div>;

  const ssr = s.ssrResult;
  const isLoading = s.isLoadingSsr;
  const passengers = s.passengers || [];
  const eligible = passengers.map((_: any, i: number) => i).filter((i: number) => passengers[i]?.passengerType !== 3);
  const eligibleIdx = eligible.length ? eligible : passengers.map((_: any, i: number) => i);
  const baseTotal = (s.fareConfirmationResult?.confirmedTotalAmount || 0) > 0 ? s.fareConfirmationResult.confirmedTotalAmount : offer.totalAmount;
  const grandTotal = baseTotal + (s.totalAddonsCharges || 0);
  const selectedCount = s.selectedAddonsCount || 0;
  const meals = ssr?.meals || [];
  const bags = ssr?.baggage || [];
  const seats = ssr?.seats || [];
  const availableTypes = [ssr?.hasSeats ? 'Seat' : '', ssr?.hasBaggage ? 'Baggage' : '', ssr?.hasMeals ? 'Meal' : ''].filter(Boolean);
  const bannerTitle = availableTypes.length ? `Add ${availableTypes.join(', ')} to Your Travel` : 'Add Seat, Baggage & Meal to Your Travel';
  const isPrefMode = seats.length > 0 && seats.every((x: any) => x.isSeatPreferenceCode);
  const selectedMeals: Record<number, any> = s.selectedMeals || {};
  const selectedBags: Record<number, any> = s.selectedBaggage || {};
  const selectedSeats: Record<number, any> = s.selectedSeats || {};
  const isTokenError = s.ssrError && String(s.ssrError).toLowerCase().includes('invalid');

  // FIXED: Contact merged into Passengers - So next is Final Review, NOT Contact!
  const goNext = () => router.push('/flights/final-review');

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-[110px]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* HEADER - No Back Arrow - Purple Like Others */}
      <div className="bg-gradient-to-r from-[#7324B7] via-[#8B2FD6] to-[#9932D8] text-white shadow-lg">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0"><p className="font-extrabold text-[15px]">Addon Services</p><p className="text-[11px] text-white/80">{offer.departureCode} → {offer.arrivalCode} • {offer.allFlightNumbers} • Optional - You Can Skip</p></div>
          <button onClick={goNext} className="bg-white text-[#7324B7] px-4 py-2 rounded-full text-[12px] font-extrabold shrink-0">Skip →</button>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 py-5">
        <div className="bg-white rounded-[22px] border border-[#E7D9F6] shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-[#7324B7] to-[#53158B] px-4 py-3.5 flex items-center gap-2.5"><span className="bg-white/20 p-1.5 rounded-lg">✨</span><h2 className="text-white font-extrabold flex-1">Addon Services</h2>{selectedCount > 0 && <span className="bg-[#FF6B16] text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full">{selectedCount} Selected</span>}</div>
          <div className="p-4">
            <button onClick={() => setExpanded(!expanded)} className="w-full bg-gradient-to-r from-[#FFEFEB] to-[#F3E8FF] rounded-xl px-3.5 py-3 flex items-center gap-2.5 text-left"><span>🛎️</span><span className="flex-1 font-extrabold text-[13.5px]">{bannerTitle}</span><span>{expanded ? '↑' : '↓'}</span></button>
            {expanded && <div className="mt-3.5">
              {isLoading ? <div className="py-7 text-center"><div className="animate-spin w-8 h-8 border-2 border-[#7324B7] border-t-transparent rounded-full mx-auto" /><p className="text-[12.5px] text-gray-500 font-semibold mt-3">Checking available meals, baggage & seats...</p></div>
                : !ssr || !ssr.hasAnyAddons ? <div className="bg-[#FAF7FD] border rounded-xl p-4 text-center">
                  <p className="text-[12.5px] text-gray-600 leading-relaxed">{s.ssrError || `No extra meals, baggage, or seat add-ons are offered by ${offer.airline} for this fare.`}</p>
                  {isTokenError ? <div className="mt-3"><p className="text-[12px] text-orange-600 font-bold">Token expired - Search again to get fresh token</p><button onClick={() => router.push('/flights')} className="bg-[#7324B7] text-white px-5 py-2.5 rounded-xl font-bold text-sm mt-2">🔍 Search Again Fresh</button><button onClick={() => s.loadSsrOptions?.({ forceRefresh: true })} className="text-[#7324B7] font-bold text-sm mt-2 ml-3">↻ Retry</button></div>
                  : <button onClick={() => s.loadSsrOptions?.({ forceRefresh: true })} className="text-[#7324B7] font-bold text-sm mt-2">↻ Retry</button>}
                  <button onClick={goNext} className="block mx-auto bg-[#FF6B16] text-white px-6 py-2.5 rounded-xl font-bold text-sm mt-3">Skip Add-ons → Continue To Payment</button>
                </div>
                : <div className="grid md:grid-cols-3 gap-2.5">
                  {ssr.hasMeals && <AddonTile icon="🍽️" bg="#FFEFEB" title="Select Meal" subtitle={Object.keys(selectedMeals).length === 0 ? `Pre-book your meal (${meals.length} options)` : `${Object.keys(selectedMeals).length} meal(s) added • ${offer.currency} ${(s.totalMealCharges || 0).toFixed(0)}`} hasSel={Object.keys(selectedMeals).length > 0} onClick={() => setSheet('meal')} />}
                  {ssr.hasBaggage && <AddonTile icon="🧳" bg="#F3E8FF" title="Extra Baggage" subtitle={Object.keys(selectedBags).length === 0 ? `Add extra check-in baggage (${bags.length} options)` : `${Object.keys(selectedBags).length} baggage add-on(s) • ${offer.currency} ${(s.totalBaggageCharges || 0).toFixed(0)}`} hasSel={Object.keys(selectedBags).length > 0} onClick={() => setSheet('baggage')} />}
                  {ssr.hasSeats && <AddonTile icon="💺" bg="#F3E8FF" title="Select Seat" subtitle={Object.keys(selectedSeats).length === 0 ? `Choose preferred seat (${seats.filter((x: any) => x.isSeatAvailable).length} available)` : `${Object.values(selectedSeats).map((x: any) => x.seatDisplayLabel).join(', ')} • ${offer.currency} ${(s.totalSeatCharges || 0).toFixed(0)}`} hasSel={Object.keys(selectedSeats).length > 0} onClick={() => { setActivePax(eligibleIdx[0] ?? 0); setSheet('seat'); }} />}
                </div>}
            </div>}
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 mt-4">
          <h3 className="text-[#7324B7] font-extrabold">Price Summary</h3>
          <div className="mt-3 space-y-2"><Sum label="Confirmed Flight Fare" cur={offer.currency} amt={baseTotal} /><Sum label="Meal (+)" cur={offer.currency} amt={s.totalMealCharges || 0} /><Sum label="Baggage (+)" cur={offer.currency} amt={s.totalBaggageCharges || 0} /><Sum label="Seat (+)" cur={offer.currency} amt={s.totalSeatCharges || 0} /></div>
          <hr className="my-3" /><Sum label="Total Payable" cur={offer.currency} amt={grandTotal} total />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EDE6F7] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] z-20"><div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3"><div className="flex-1 min-w-0"><p className="text-[11px] text-gray-500">Total Fare</p><p className="text-[#7324B7] text-[18px] font-black">{offer.currency} {grandTotal.toFixed(2)}</p></div><button onClick={goNext} className="bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white h-[50px] px-6 rounded-[14px] font-extrabold">Continue →</button></div></div>

      {sheet === 'meal' && <SheetWrap title="Select In-Flight Meal" sub="Pre-book meals per traveller" onClose={() => setSheet(null)}>
        {eligibleIdx.map((pi: number) => {
          const pax = passengers[pi]; const sel = selectedMeals[pi];
          return <div key={pi} className="bg-[#FAF7FD] border border-[#E7D9F6] rounded-[14px] p-3.5 mb-4"><div className="flex items-center gap-2"><span className="w-7 h-7 bg-[#F3E8FF] text-[#7324B7] rounded-full flex items-center justify-center text-[12px] font-extrabold">{pi + 1}</span><p className="font-extrabold text-sm flex-1">{pax?.firstName} {pax?.lastName}</p>{sel && <button onClick={() => s.setPassengerMeal?.(pi, null)} className="text-[#7324B7] font-bold text-sm">Clear</button>}</div>
            <div className="mt-2.5 space-y-2">{meals.map((m: any, i: number) => { const isSel = sel?.code === m.code && sel?.description === m.description; return <button key={i} onClick={() => s.setPassengerMeal?.(pi, isSel ? null : m)} className={`w-full flex items-center gap-2.5 p-3 rounded-[10px] border text-left ${isSel ? 'bg-[#F3E8FF] border-[#7324B7] border-[1.5px]' : 'bg-white'}`}><span>{isSel ? '✅' : '○'}</span><span className="flex-1"><span className="block font-bold text-[13px]">{m.displayTitle || m.description}</span>{m.origin && <span className="block text-[11px] text-gray-500">{m.segmentKey}</span>}</span><span className="font-extrabold text-[13px]">{m.price <= 0 ? 'Free' : `${offer.currency} ${m.price.toFixed(0)}`}</span></button>; })}</div></div>;
        })}
      </SheetWrap>}

      {sheet === 'baggage' && <SheetWrap title="Add Extra Baggage" sub="Pre-purchase additional check-in weight" onClose={() => setSheet(null)}>
        {eligibleIdx.map((pi: number) => {
          const pax = passengers[pi]; const sel = selectedBags[pi];
          return <div key={pi} className="bg-[#FAF7FD] border border-[#E7D9F6] rounded-[14px] p-3.5 mb-4"><div className="flex items-center gap-2"><span className="w-7 h-7 bg-[#F3E8FF] text-[#7324B7] rounded-full flex items-center justify-center text-[12px] font-extrabold">{pi + 1}</span><p className="font-extrabold text-sm flex-1">{pax?.firstName} {pax?.lastName}</p>{sel && <button onClick={() => s.setPassengerBaggage?.(pi, null)} className="text-[#7324B7] font-bold text-sm">Clear</button>}</div>
            <div className="flex flex-wrap gap-2 mt-2.5">{bags.map((b: any, i: number) => { const isSel = sel?.code === b.code && sel?.weightKg === b.weightKg; return <button key={i} onClick={() => s.setPassengerBaggage?.(pi, isSel ? null : b)} className={`p-3.5 rounded-xl border text-left ${isSel ? 'bg-[#F3E8FF] border-[#7324B7] border-[1.5px]' : 'bg-white'}`}><span className="block font-extrabold text-[13px]">{b.weightKg > 0 ? `+${b.weightKg} KG` : b.displayTitle}</span><span className="block text-[11.5px] text-gray-500 font-semibold mt-0.5">{offer.currency} {b.price.toFixed(0)}</span></button>; })}</div></div>;
        })}
      </SheetWrap>}

      {sheet === 'seat' && <SheetWrap title={isPrefMode ? 'Select Seat Preference' : 'Select Preferred Seat'} sub={isPrefMode ? 'Choose Window or Aisle preference per traveller' : 'Tap a traveller, then pick an available seat'} onClose={() => setSheet(null)}>
        <div className="flex gap-2 overflow-x-auto pb-2">{eligibleIdx.map((pi: number) => { const pax = passengers[pi]; const chosen = selectedSeats[pi]; return <button key={pi} onClick={() => setActivePax(pi)} className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-bold border ${pi === activePax ? 'bg-[#F3E8FF] border-[#7324B7] text-[#7324B7]' : 'bg-white'}`}>{chosen ? `${pax?.firstName} (${chosen.seatDisplayLabel})` : pax?.firstName}</button>; })}</div>
        {isPrefMode ? <div className="space-y-2.5 mt-3">{seats.map((pref: any, i: number) => { const cur = selectedSeats[activePax]; const isSel = cur?.seatNo === pref.seatNo; return <button key={i} onClick={() => s.setPassengerSeat?.(activePax, isSel ? null : pref)} className={`w-full flex items-center gap-3.5 p-3.5 rounded-[14px] border text-left ${isSel ? 'bg-[#F3E8FF] border-[#7324B7] border-[1.5px]' : 'bg-white'}`}><span className={`w-11 h-11 rounded-xl flex items-center justify-center ${isSel ? 'bg-[#7324B7] text-white' : 'bg-[#F6F2FC] text-[#7324B7]'}`}>{pref.seatNo === 'W' ? '🪟' : pref.seatNo === 'A' ? '🚶' : '💺'}</span><span className="flex-1"><span className="block font-extrabold text-[15px]">{pref.seatDisplayLabel}</span><span className="block text-[12px] text-gray-500">{pref.seatNo === 'W' ? 'Request a seat by the cabin window' : pref.seatNo === 'A' ? 'Request a seat with easy aisle access' : 'Preferred cabin seating'}</span></span><span className={`px-2.5 py-1 rounded-full text-[12px] font-extrabold ${pref.price <= 0 ? 'bg-[#DCFCE7] text-green-700' : 'bg-[#FFEFEB] text-[#FF6B16]'}`}>{pref.price <= 0 ? 'Free' : `${offer.currency} ${pref.price.toFixed(0)}`}</span></button>; })}</div>
          : <div className="grid grid-cols-4 gap-2.5 mt-3">{seats.map((seat: any, i: number) => { const assigned: any = Object.entries(selectedSeats).find(([, v]: any) => v.seatNo === seat.seatNo); const isMine = assigned?.[0] == activePax; const isOther = assigned && !isMine; const canPick = seat.isSeatAvailable; return <button key={i} disabled={!canPick} onClick={() => s.setPassengerSeat?.(activePax, isMine ? null : seat)} className={`p-3 rounded-[10px] border text-center ${!canPick ? 'bg-[#F1EEF5] text-gray-400' : isMine ? 'bg-[#7324B7] text-white border-[#7324B7]' : isOther ? 'bg-[#FFEFEB] border-[#FF6B16]' : 'bg-white'}`}><span className="block font-extrabold text-[13px]">{seat.seatDisplayLabel}</span><span className="block text-[10.5px] font-semibold mt-0.5">{!canPick ? 'Sold' : seat.price <= 0 ? 'Free' : `₹${seat.price.toFixed(0)}`}</span></button>; })}</div>}
      </SheetWrap>}
    </div>
  );
}

function AddonTile({ icon, bg, title, subtitle, hasSel, onClick }: any) {
  return <button onClick={onClick} className={`w-full flex items-center gap-3.5 p-3.5 rounded-[14px] border text-left ${hasSel ? 'bg-[#F3E8FF] border-[#7324B7] border-[1.4px]' : 'bg-white'}`}><span className="w-11 h-11 rounded-xl flex items-center justify-center text-[22px] shrink-0" style={{ background: bg }}>{icon}</span><span className="flex-1"><span className="block font-extrabold text-[15px]">{title}</span><span className={`block text-[12px] mt-0.5 ${hasSel ? 'text-[#7324B7] font-bold' : 'text-gray-500'}`}>{subtitle}</span></span><span>›</span></button>;
}
function Sum({ label, cur, amt, total }: any) {
  return <div className="flex justify-between"><p className={total ? 'text-[17px] font-extrabold text-[#7324B7]' : 'text-[13.5px]'}>{label}</p><p className={total ? 'text-[17px] font-extrabold text-[#7324B7]' : 'text-[13.5px]'}>{cur} {amt.toFixed(2)}</p></div>;
}
function SheetWrap({ title, sub, onClose, children }: any) {
  return <div className="fixed inset-0 bg-black/50 z-50 flex items-end"><div className="bg-white w-full max-h-[92vh] rounded-t-[24px] overflow-hidden flex flex-col"><div className="w-10 h-1 bg-[#D9D0E3] rounded-full mx-auto mt-2.5" /><div className="flex items-center gap-3 px-5 pt-3 pb-3 border-b"><div className="flex-1"><h3 className="font-extrabold text-[17px]">{title}</h3><p className="text-[12px] text-gray-500">{sub}</p></div><button onClick={onClose} className="text-xl">✕</button></div><div className="overflow-y-auto p-4 flex-1">{children}</div><div className="p-4 border-t"><button onClick={onClose} className="w-full h-12 bg-[#FF6B16] text-white rounded-xl font-bold">Done</button></div></div></div>;
}