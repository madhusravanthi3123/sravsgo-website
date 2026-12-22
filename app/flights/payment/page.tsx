// Converted from App: flight_payment_screen.dart + payu_service.dart - WEB VERSION - PREMIUM UI
// App used PayUCheckoutProFlutter (Native Only). Web uses PayU Web Checkout Form POST.
// Same endpoints as App: payu-generate-hash (config + hash) + payu-verify-payment
'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';
import { getPayUConfig, generateWebPaymentHash, verifyPayUPayment } from '@/lib/payu-service';

const CALLBACK_URL = 'https://ypbfyylirjfkodhclxnf.supabase.co/functions/v1/payu-callback';
const PAYU_URL_TEST = 'https://test.payu.in/_payment';
const PAYU_URL_LIVE = 'https://secure.payu.in/_payment';

function PaymentInner() {
  const router = useRouter();
  const params = useSearchParams();
  const s: any = useFlightBookingStore();
  const offer = s.selectedOffer;
  const contact = s.contactDetails;
  const passengers = s.passengers || [];

  const amountFromUrl = parseFloat(params.get('amount') || '0');
  const currencyFromUrl = params.get('currency') || offer?.currency || 'INR';
  const baseConfirmed = (s.fareConfirmationResult?.confirmedTotalAmount || 0) > 0 ? s.fareConfirmationResult.confirmedTotalAmount : (offer?.totalAmount || 0);
  const amount = amountFromUrl > 0 ? amountFromUrl : baseConfirmed + (s.totalAddonsCharges || 0);
  const currency = currencyFromUrl.toUpperCase();
  const productInfo = offer ? `Flight ${offer.flightNumber}` : 'Flight booking';
  const firstName = passengers[0]?.firstName || 'Traveller';
  const email = contact?.email || '';
  const phoneRaw = (contact?.phoneNumber || '').replace(/\D/g, '');
  const phone = phoneRaw.length === 12 && phoneRaw.startsWith('91') ? phoneRaw.slice(2) : phoneRaw;

  const [method, setMethod] = useState<'upi' | 'cards' | 'netBanking' | 'wallets'>('upi');
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [txnId, setTxnId] = useState('');
  const [status, setStatus] = useState('Your booking will be confirmed immediately after payment verification.');

  const sanitizedProduct = productInfo.replace(/→/g, '-').replace(/•/g, '-').replace(/[^A-Za-z0-9\s\-_.,()]/g, ' ').replace(/\s+/g, ' ').trim() || 'Flight booking';
  const sanitizedName = firstName.replace(/[^A-Za-z\s]/g, ' ').replace(/\s+/g, ' ').trim() || 'Traveller';

  const doBooking = async (tx: string) => {
    setStatus('Payment verified. Creating your flight booking...');
    try {
      // FIXED: Store expects (tx: string, token: string) - Old code passed { paymentTransactionId: tx } object = crash on .trim()
      const ok = await s.bookConfirmedFlight(tx, '');
      setBookingDone(!!ok);
      setStatus(ok ? 'Payment verified and flight booked successfully.' : 'Payment verified, but booking needs attention. Tap Retry Booking.');
      if (ok) { setTimeout(() => router.push('/flights/booking-success?txn=' + tx), 800); }
      return !!ok;
    } catch { setBookingDone(false); setStatus('Payment verified, but booking needs attention. Tap Retry Booking.'); return false; }
  };

  const startPayment = async () => {
    if (busy || verifying || (paymentVerified && !bookingDone && !txnId)) return;
    if (amount <= 0) { setStatus('The payment amount is invalid.'); return; }
    if (currency !== 'INR') { setStatus(`PayU India requires INR. Current currency: ${currency}.`); return; }
    if (!phone) { setStatus('Customer phone number is missing.'); return; }
    if (!email || !email.includes('@')) { setStatus('Customer email address is invalid.'); return; }

    setBusy(true); setStatus('Preparing secure PayU checkout...');
    const transactionId = `SG${Date.now()}`; setTxnId(transactionId);
    try {
      const cfg = await getPayUConfig();
      const webHash = await generateWebPaymentHash({ txnid: transactionId, amount: amount.toFixed(2), productinfo: sanitizedProduct, firstname: sanitizedName, email, phone });
      const hash = webHash.hash; const merchantKey = cfg.merchantKey; const env = cfg.environment;
      if (!hash || !merchantKey) { setStatus('PayU hash was not generated.'); setBusy(false); return; }

      const form = document.createElement('form');
      form.method = 'POST'; form.action = (env === '0' || env === 'prod' || env === 'production' || env === 'live') ? PAYU_URL_LIVE : PAYU_URL_TEST;
      const fields: Record<string, string> = {
        key: merchantKey, txnid: transactionId, amount: amount.toFixed(2), productinfo: sanitizedProduct,
        firstname: sanitizedName, email, phone, surl: CALLBACK_URL, furl: CALLBACK_URL,
        hash, service_provider: 'payu_paisa',
        pg: method === 'upi' ? 'UPI' : method === 'cards' ? 'CC' : method === 'netBanking' ? 'NB' : 'WALLET',
      };
      Object.entries(fields).forEach(([k, v]) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; form.appendChild(i); });
      document.body.appendChild(form); form.submit();
    } catch (e: any) { setStatus(e?.message || 'Unable to open PayU checkout right now.'); setBusy(false); }
  };

  const verifyAfterReturn = async () => {
    if (!txnId) return;
    setVerifying(true); setStatus('Payment received. Verifying securely with PayU...');
    try {
      const j = await verifyPayUPayment(txnId, 'flight');
      const verified = j.verified; const amt = j.amount || 0;
      if (verified && Math.abs(amt - amount) < 0.01) { setPaymentVerified(true); await doBooking(txnId); }
      else if (verified) setStatus('Amount mismatch. No booking was created.');
      else setStatus((j.message || 'Payment verification is pending or unsuccessful.') + ' No booking was created.');
    } catch (e: any) { setStatus(e?.message || 'Unable to verify the payment.'); }
    setVerifying(false);
  };

  const isBusy = busy || verifying;
  const needsRetry = paymentVerified && !bookingDone && txnId;
  const isDisabled = isBusy || (paymentVerified && !needsRetry);

  const tiles: any[] = [
    { id: 'upi', icon: '📱', title: 'UPI & QR Apps', sub: 'Google Pay, PhonePe, Paytm, BHIM & all UPI IDs', badge: 'INSTANT' },
    { id: 'cards', icon: '💳', title: 'Credit & Debit Cards', sub: 'Visa, Mastercard, RuPay, American Express', badge: '' },
    { id: 'netBanking', icon: '🏦', title: 'Net Banking', sub: 'HDFC, ICICI, SBI, Axis, Kotak & all major banks', badge: '' },
    { id: 'wallets', icon: '👛', title: 'Supported Wallets', sub: 'Paytm Wallet, PhonePe Wallet, Mobikwik & more', badge: '' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-[110px]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* PREMIUM GRADIENT HEADER - Same as Final Review */}
      <div className="bg-gradient-to-r from-[#7324B7] via-[#8B2FD6] to-[#9932D8] text-white shadow-lg">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-2">
          <button onClick={() => router.back()} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0">←</button>
          <div className="flex-1 min-w-0"><p className="font-extrabold text-[15px] truncate">Secure Payment</p><p className="text-[11px] text-white/80 truncate">{offer?.departureCode} → {offer?.arrivalCode} • {currency} {amount.toFixed(2)} • PayU Secured</p></div>
          <span className="bg-white text-[#7324B7] px-3 py-1.5 rounded-full text-[11px] font-extrabold shrink-0">🔒 Secured</span>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 py-5 space-y-4">
        {/* STEPPER PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 flex items-center"><Step done label="Flight & Details" /><span className="flex-1 h-[2px] bg-[#7324B7] mx-2 rounded" /><Step done label="Final Review" /><span className="flex-1 h-[2px] bg-[#7324B7] mx-2 rounded" /><Step active={!paymentVerified} done={paymentVerified} num="3" label="Payment" /></div>

        {/* AMOUNT CARD PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-5 text-center">
          <div className="flex justify-center items-center gap-2.5">{offer?.airlineCode && <img src={`https://cdn.jsdelivr.net/gh/spydogenesis/airlines-logo@latest/airlines-logo/200x200_v2/${offer.airlineCode.toUpperCase()}.png`} className="w-9 h-9 object-contain" onError={e => (e.currentTarget.style.display = 'none')} />}<p className="font-extrabold text-[16px]">{sanitizedProduct}</p></div>
          <p className="text-[12px] text-gray-500 font-semibold mt-3">Total Payable Amount</p><p className="text-[#7324B7] text-[32px] font-black mt-1 leading-none">{currency} {amount.toFixed(2)}</p>
          <span className="bg-[#F3E8FF] text-[#7324B7] text-[11px] font-extrabold px-3.5 py-1.5 rounded-full inline-block mt-3.5">🛡️ 256-Bit SSL Encrypted • Powered by PayU</span>
          {offer && <p className="text-[12px] text-gray-500 mt-2">{offer.departureCode} → {offer.arrivalCode} • {passengers.length} Traveller(s) • {offer.departureDateLabel}</p>}
        </div>

        {/* PAYMENT METHOD PREMIUM */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4">
          <div className="flex gap-3 items-center"><span className="bg-[#F3E8FF] w-11 h-11 rounded-[14px] flex items-center justify-center text-xl shrink-0">👛</span><div><p className="text-[#7324B7] text-[11px] font-extrabold tracking-wide">PAYMENT METHOD</p><p className="font-extrabold text-[16px]">How would you like to pay?</p></div></div>
          <div className="mt-4 space-y-2.5">{tiles.map(t => <button key={t.id} onClick={() => setMethod(t.id)} className={`w-full flex items-center gap-3 p-3.5 rounded-[16px] border text-left transition-all ${method === t.id ? 'bg-[#FCFAFF] border-[#7324B7] border-[1.6px] shadow-sm' : 'bg-white border-[#EDE6F7]'}`}><span className={`w-11 h-11 rounded-[12px] flex items-center justify-center text-[22px] shrink-0 ${method === t.id ? 'bg-[#7324B7] text-white' : 'bg-[#F8F6FF]'}`}>{t.icon}</span><span className="flex-1 min-w-0"><span className="flex items-center gap-2 font-extrabold text-[14px]">{t.title}{t.badge && <span className="bg-green-100 text-green-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">INSTANT</span>}</span><span className="block text-[12px] text-gray-500 mt-0.5">{t.sub}</span></span><span className="text-lg">{method === t.id ? '🔘' : '⚪'}</span></button>)}</div>
        </div>

        <div className="bg-white rounded-[16px] border border-[#EDE6F7] shadow-sm p-3.5 flex gap-2.5"><span className="text-lg">✉️</span><p className="text-[12.5px] text-gray-600 font-medium leading-relaxed">E-ticket and payment receipt will be sent to <b className="text-gray-900">{email || 'your email'}</b></p></div>
        <p className="text-center text-[12.5px] text-gray-500 leading-relaxed px-2">{status}</p>
        {txnId && !paymentVerified && <button onClick={verifyAfterReturn} className="w-full h-[52px] border-[1.6px] border-[#7324B7] text-[#7324B7] rounded-[14px] font-extrabold bg-white">I Paid - Verify Payment</button>}
      </div>

      {/* STICKY BOTTOM PREMIUM */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EDE6F7] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] z-20">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0"><p className="text-[11px] text-gray-500">Amount to Pay</p><p className="font-black text-[20px] text-[#7324B7] leading-tight">{currency} {amount.toFixed(2)}</p></div>
          <button disabled={isDisabled} onClick={needsRetry ? () => doBooking(txnId) : startPayment} className="bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-7 py-3.5 rounded-[14px] font-extrabold text-[14px] shadow-lg shrink-0 disabled:opacity-50">{bookingDone ? '✓ Booking Confirmed' : needsRetry ? '↻ Retry Booking' : paymentVerified ? 'Payment Received' : verifying ? 'Verifying...' : busy ? 'Opening PayU...' : '🔒 Pay Now'}</button>
        </div>
      </div>
    </div>
  );
}

function Step({ done, active, num, label }: any) { return <div className="flex items-center gap-1.5"><span className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-extrabold ${active ? 'bg-[#7324B7] text-white shadow-md' : 'bg-[#F3E8FF] text-[#7324B7]'}`}>{done ? '✓' : num}</span><span className={`text-[12px] font-bold ${active ? 'text-[#7324B7]' : 'text-gray-600'}`}>{label}</span></div>; }

export default function PaymentPage() { return <Suspense fallback={<div className="p-6 text-center">Loading payment...</div>}><PaymentInner /></Suspense>; }