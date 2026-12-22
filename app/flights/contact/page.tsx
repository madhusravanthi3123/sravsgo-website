// Converted from App: contact_details_screen.dart
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';

const DIALS = [
  { iso: 'IN', name: 'India', dial: '+91' }, { iso: 'KW', name: 'Kuwait', dial: '+965' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '+971' }, { iso: 'SA', name: 'Saudi Arabia', dial: '+966' },
  { iso: 'QA', name: 'Qatar', dial: '+974' }, { iso: 'OM', name: 'Oman', dial: '+968' },
  { iso: 'BH', name: 'Bahrain', dial: '+973' }, { iso: 'US', name: 'United States', dial: '+1' },
  { iso: 'GB', name: 'United Kingdom', dial: '+44' }, { iso: 'CA', name: 'Canada', dial: '+1' },
  { iso: 'AU', name: 'Australia', dial: '+61' }, { iso: 'SG', name: 'Singapore', dial: '+65' },
  { iso: 'MY', name: 'Malaysia', dial: '+60' }, { iso: 'LK', name: 'Sri Lanka', dial: '+94' },
  { iso: 'NP', name: 'Nepal', dial: '+977' }, { iso: 'BD', name: 'Bangladesh', dial: '+880' },
  { iso: 'PK', name: 'Pakistan', dial: '+92' }, { iso: 'PH', name: 'Philippines', dial: '+63' },
  { iso: 'ID', name: 'Indonesia', dial: '+62' }, { iso: 'TH', name: 'Thailand', dial: '+66' },
  { iso: 'DE', name: 'Germany', dial: '+49' }, { iso: 'FR', name: 'France', dial: '+33' },
  { iso: 'IT', name: 'Italy', dial: '+39' }, { iso: 'EG', name: 'Egypt', dial: '+20' },
  { iso: 'ZA', name: 'South Africa', dial: '+27' }, { iso: 'NZ', name: 'New Zealand', dial: '+64' },
];

export default function ContactPage() {
  const router = useRouter();
  const { setContactDetails } = useFlightBookingStore();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [iso, setIso] = useState('IN');
  const [search, setSearch] = useState('');
  const [showDial, setShowDial] = useState(false);
  const [error, setError] = useState('');
  const [showAddressDialog, setShowAddressDialog] = useState(false);

  const selected = DIALS.find(d => d.iso === iso) || DIALS[0];
  const filtered = DIALS.filter(d => (d.name + d.iso + d.dial).toLowerCase().includes(search.toLowerCase()));

  const goReview = () => {
    setError('');
    const e = email.trim();
    if (!e) { setError('Enter your email address'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { setError('Enter a valid email address'); return; }
    const p = phone.trim();
    if (!p) { setError('Enter your mobile number'); return; }
    if (p.length < 6 || p.length > 15) { setError('Enter a valid mobile number'); return; }

    // Same as App: SharedPreferences -> Website localStorage
    const addressLine1 = localStorage.getItem('traveller_address_line_1') || '';
    const addressLine2 = localStorage.getItem('traveller_address_line_2') || '';
    const city = localStorage.getItem('traveller_city') || '';
    const countryCode = localStorage.getItem('traveller_country_code') || '';
    const countryName = localStorage.getItem('traveller_country_name') || '';
    const addressMissing = !addressLine1.trim() || !city.trim() || !countryCode.trim() || !countryName.trim();

    if (addressMissing) { setShowAddressDialog(true); return; }

    setContactDetails({
      email: e, phoneNumber: `${selected.dial}${p}`, alternatePhoneNumber: '',
      addressLine1: addressLine1.trim(), addressLine2: addressLine2.trim(),
      city: city.trim(), countryCode: countryCode.trim().toUpperCase(), countryName: countryName.trim(),
    } as any);
    router.push('/flights/final-review');
  };

  const inputCls = "w-full border border-[#D8C4F0] rounded-xl px-3 py-4 text-sm outline-none focus:border-[#7622B8] focus:border-[1.5px] bg-white";

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-24">
      <div className="bg-white px-4 py-3 flex items-center gap-2 sticky top-0 z-10 border-b shadow-sm"><button onClick={() => router.back()} className="text-xl">←</button><h1 className="font-bold text-[17px]">Contact Details</h1></div>
      <div className="max-w-[920px] mx-auto p-4">
        <div className="bg-white rounded-2xl p-4">
          <h2 className="text-[#7622B8] text-[17px] font-bold">Booking Contact</h2>
          <p className="text-[12px] text-gray-500 mt-1.5">The airline will use these details for booking updates.</p>
          <div className="mt-5"><label className="block text-[12px] font-semibold text-gray-600 mb-1">📧 Email / Gmail Address</label><input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email / Gmail Address" className={inputCls} /></div>
          <div className="mt-3.5 flex gap-2.5 items-start">
            <div className="relative w-[145px] shrink-0">
              <button onClick={() => setShowDial(!showDial)} className="w-full border border-[#D8C4F0] rounded-xl px-3 py-4 text-sm font-semibold flex justify-between bg-white">{iso} {selected.dial} <span className="text-[#7622B8]">{showDial ? '↑' : '↓'}</span></button>
              {showDial && <div className="absolute top-full left-0 w-[280px] bg-white border rounded-xl shadow-xl z-20 mt-1 overflow-hidden"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search country / code" className="w-full p-3 border-b text-sm outline-none" /><div className="max-h-[280px] overflow-y-auto">{filtered.map(d => <button key={d.iso} onClick={() => { setIso(d.iso); setShowDial(false); setSearch(''); }} className="w-full text-left px-3 py-2.5 text-[13px] hover:bg-purple-50">{d.name} ({d.dial})</button>)}</div></div>}
            </div>
            <div className="flex-1"><label className="block text-[12px] font-semibold text-gray-600 mb-1">📞 Primary Mobile Number</label><input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 15))} type="tel" placeholder="Primary Mobile Number" className={inputCls} /></div>
          </div>
          {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mt-3">{error}</p>}
          <p className="text-[11px] text-gray-500 mt-3">Full number saved as: <b>{selected.dial}{phone || 'XXXXXXXXXX'}</b></p>
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 bg-white p-4 z-20 border-t"><div className="max-w-[920px] mx-auto"><button onClick={goReview} className="w-full h-12 bg-[#FF6B16] text-white rounded-[10px] font-bold">Continue</button></div></div>

      {showAddressDialog && <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl p-6 max-w-sm w-full"><h3 className="font-extrabold text-lg">Traveller Address Required</h3><p className="text-sm text-gray-600 mt-2 leading-relaxed">A traveller address is required for booking. Please save it once in My Account.</p><div className="flex gap-2 mt-5"><button onClick={() => setShowAddressDialog(false)} className="flex-1 h-11 border rounded-xl font-bold">Cancel</button><button onClick={() => router.push('/account')} className="flex-1 h-11 bg-[#FF6B16] text-white rounded-xl font-bold">Open My Account</button></div></div></div>}
    </div>
  );
}