// sravsgo-website / app/page.tsx
// FINAL FULL - Wego Big Dropdown - Light Purple - City / Airport + X Clear
"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { searchAirports, type Airport } from "@/lib/airport-service";

export default function HomePage() {
  const router = useRouter();
  const [trip, setTrip] = useState("One-way");
  const [from, setFrom] = useState("Kuwait City (KWI)");
  const [to, setTo] = useState("Hyderabad (HYD)");
  const [date, setDate] = useState("2026-12-21");
  const [returnDate, setReturnDate] = useState("2026-12-28");
  const [tab, setTab] = useState("Flights");
  const [fromList, setFromList] = useState<Airport[]>([]);
  const [toList, setToList] = useState<Airport[]>([]);
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [cabin, setCabin] = useState(1);
  const [directOnly, setDirectOnly] = useState(false);

  const goSearch = () => {
    router.push(`/flights/results?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&return=${returnDate}&trip=${trip}&adults=${adults}&children=${children}&infants=0&cabin=${cabin}&direct=${directOnly}`);
  };

  const tabs = [
    { name: "Flights", color: "#FF6A00" },
    { name: "Bus", color: "#FF6A00" },
    { name: "Hotels", color: "#FF6A00" },
    { name: "Trains", color: "#FF6A00" },
  ];

  const getIcon = (name: string, isActive: boolean, color: string) => {
    const fill = isActive ? color : "white";
    if (name === "Flights") return (<svg width="22" height="22" viewBox="0 0 24 24" fill={fill}><path d="M21 15.5L14.5 9V3.5a1.5 1.5 0 0 0-3 0V9L5 15.5V17l6.5-2v3l-2 2v1l2.5-1 2.5 1v-1l-2-2v-3L21 17v-1.5z"/></svg>);
    if (name === "Bus") return (<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="4" fill={fill}/><rect x="6" y="6" width="12" height="6" rx="1" fill={isActive ? "white" : "#7324B7"}/><circle cx="8.2" cy="16.5" r="1.4" fill={isActive ? "white" : "#7324B7"}/><circle cx="15.8" cy="16.5" r="1.4" fill={isActive ? "white" : "#7324B7"}/><rect x="6" y="13" width="12" height="1" rx="0.5" fill={isActive ? "white" : "#7324B7"}/></svg>);
    if (name === "Hotels") return (<svg width="22" height="22" viewBox="0 0 24 24" fill={isActive ? "#FF6A00" : "white"}><path d="M4 2h11v20H4V2zm3 3v3h2V5H7zm4 0v3h2V5h-2zm-4 5v3h2v-3H7zm4 0v3h2v-3h-2zM15 8h4v12h-4V8zm1 2v2h2v-2h-2zm0 4v2h2v-2h-2z"/></svg>);
    return (<svg width="22" height="22" viewBox="0 0 24 24" fill={fill}><path d="M12 2a7 7 0 0 0-7 7v8a2 2 0 0 0 2 2h1v2h2v-2h4v2h2v-2h1a2 2 0 0 0 2-2v-8a7 7 0 0 0-7-7zM7 9h2v2H7V9zm8 0h2v2h-2V9zM6 15h12v2H6v-2z"/></svg>);
  };

  const ProIcon = ({ d, color }: { d: string; color: string }) => (
    <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + "1A" }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
    </div>
  );

  // WEGO DROPDOWN - City + Airport Rows - Light Purple First Item
  const renderAirportDropdown = (list: Airport[], onSelect: (v: string) => void, onClose: () => void) => {
    // Build City + Airport rows like Wego - For each airport, City row + Airport row
    const rows: { key: string; title: string; sub: string; tag: string; isCity: boolean; value: string }[] = [];
    list.forEach((a) => {
      rows.push({ key: `city-${a.code}`, title: `${a.city} (${a.code})`, sub: a.country, tag: "City", isCity: true, value: `${a.city} (${a.code})` });
      const airportName = a.name && a.name.toLowerCase() !== a.city.toLowerCase() ? a.name : `${a.city} Airport`;
      rows.push({ key: `airport-${a.code}`, title: `${airportName} (${a.code})`, sub: `${a.city}, ${a.country}`, tag: "Airport", isCity: false, value: `${a.city} (${a.code})` });
    });
    return (
      <div className="absolute left-0 right-0 top-full bg-white border rounded-2xl shadow-2xl z-50 max-h-[400px] overflow-auto mt-2">
        {rows.map((r, idx) => (
          <div key={r.key} onMouseDown={() => { onSelect(r.value); onClose(); }} className={`p-3 px-4 cursor-pointer border-b flex items-center justify-between gap-3 hover:bg-[#F3E8FF] ${idx === 0 ? "bg-[#F3E8FF]" : "bg-white"}`}>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0" style={{ backgroundColor: idx === 0 ? "#E9D5FF" : "#F3E8FF" }}>{r.isCity ? "📍" : "✈️"}</span>
              <div><b className="text-[15px] text-black">{r.title}</b><br /><small className="text-gray-500 text-[12px]">{r.sub}</small></div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-gray-500 border rounded-full px-2 py-0.5 bg-gray-50">{r.tag}</span>
              <span className="w-6 h-6 rounded-full border flex items-center justify-center text-gray-400 text-sm">+</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const airlines = [
    { code: "AI", name: "Air India" },
    { code: "6E", name: "IndiGo" },
    { code: "EK", name: "Emirates" },
    { code: "QR", name: "Qatar Airways" },
    { code: "KU", name: "Kuwait Airways" },
    { code: "EY", name: "Etihad Airways" },
    { code: "WY", name: "Oman Air" },
    { code: "G9", name: "Air Arabia" },
    { code: "SV", name: "Saudia Airlines" },
    { code: "SQ", name: "Singapore Airlines" },
    { code: "TK", name: "Turkish Airlines" },
  ];

  const destinations = [
    { name: "Dubai", country: "United Arab Emirates", price: "₹9,999", img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80", badge: "🔥 HOT" },
    { name: "Hyderabad", country: "Telangana, India", price: "₹4,999", img: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&q=80", badge: "" },
    { name: "Kerala", country: "God's Own Country", price: "₹5,499", img: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80", badge: "" },
    { name: "Bangkok", country: "Thailand", price: "₹8,999", img: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=600&q=80", badge: "NEW" },
    { name: "Tbilisi", country: "Georgia", price: "₹15,999", img: "https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&q=80", badge: "" },
    { name: "Taj Mahal", country: "Agra, India", price: "₹5,999", img: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80", badge: "" },
    { name: "Bali", country: "Indonesia", price: "₹18,999", img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80", badge: "" },
    { name: "Singapore", country: "Singapore", price: "₹14,999", img: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&q=80", badge: "" },
  ];

  return (
    <main className="min-h-screen bg-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="relative bg-cover bg-[center_top] pb-10 min-h-[520px] overflow-visible" style={{ backgroundImage: "url('/hero-bg.jpg?v=5')" }}>
        <div className="absolute inset-0 bg-transparent"></div>
        <header className="relative max-w-7xl mx-auto px-6 py-4 flex items-center justify-between text-white">
          <Link href="/"><img loading="eager" fetchPriority="high" src="/logo.png" alt="SravsGo Logo" className="h-20 md:h-24 w-auto object-contain drop-shadow-lg scale-106" /></Link>
          <div className="flex items-center gap-5 text-sm font-semibold text-white">
            <Link href="/support" className="text-white hover:text-[#FFC107]">Support</Link>
            <Link href="/my-trips" className="text-white hover:text-[#FFC107]">My Trips</Link>
            <Link href="/login" className="bg-white text-[#7324B7] px-5 py-2 rounded-full font-bold shadow">Login / Signup</Link>
          </div>
        </header>
        <div className="relative flex justify-center mt-8 px-4">
          <div className="bg-white/30 backdrop-blur-md rounded-full p-1.5 flex items-center gap-1 shadow-xl border border-white/40">
            {tabs.map((t) => {
              const isActive = tab === t.name;
              return (
                <button key={t.name} onClick={() => setTab(t.name)} className={`flex items-center justify-center gap-2 transition-all duration-300 ${isActive ? "bg-white text-black shadow px-5 py-2.5 rounded-full text-[15px] font-bold" : "px-4 md:px-5 py-2.5 rounded-full text-[15px] font-bold text-white hover:bg-white/20"}`}>
                  {getIcon(t.name, isActive, t.color)}
                  <span>{t.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="relative max-w-5xl mx-auto px-4 mt-5">
          <div className="bg-white rounded-2xl shadow-2xl p-5 md:p-6 overflow-visible">
            <div className="flex gap-2">
              {["One-way", "Round-trip"].map((x) => (
                <button key={x} onClick={() => setTrip(x)} className={`px-4 py-2 rounded-lg text-sm font-semibold border ${trip === x ? "bg-[#FFF1E6] border-[#FF6A00] text-[#FF6A00]" : "bg-gray-100 border-transparent"}`}>{x}</button>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-3 mt-5 overflow-visible">
              {/* FROM / TO - WEGO BIG DROPDOWN - overflow-visible - X Clear Button */}
              <div className="flex border rounded-xl relative overflow-visible">
                <div className="flex-1 p-3 relative">
                  <p className="text-[11px] text-gray-500">From</p>
                  <div className="flex items-center gap-1">
                    <input value={from} onChange={async (e) => { setFrom(e.target.value); setShowFrom(true); setFromList(await searchAirports(e.target.value)); }} onFocus={() => setShowFrom(true)} onBlur={() => setTimeout(() => setShowFrom(false), 200)} placeholder="Type Kuwait / KWI" className="w-full font-bold outline-none bg-transparent" />
                    {from && <button onMouseDown={() => { setFrom(""); setFromList([]); }} className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-sm shrink-0 hover:bg-gray-200">×</button>}
                  </div>
                  {showFrom && fromList.length > 0 && renderAirportDropdown(fromList, (v) => setFrom(v), () => setShowFrom(false))}
                </div>
                <button onClick={() => { const a = from; setFrom(to); setTo(a); }} className="px-3 text-xl text-[#7324B7]">⇄</button>
                <div className="flex-1 p-3 border-l relative">
                  <p className="text-[11px] text-gray-500">To</p>
                  <div className="flex items-center gap-1">
                    <input value={to} onChange={async (e) => { setTo(e.target.value); setShowTo(true); setToList(await searchAirports(e.target.value)); }} onFocus={() => setShowTo(true)} onBlur={() => setTimeout(() => setShowTo(false), 200)} placeholder="Type Chennai / MAA" className="w-full font-bold outline-none bg-transparent" />
                    {to && <button onMouseDown={() => { setTo(""); setToList([]); }} className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-sm shrink-0 hover:bg-gray-200">×</button>}
                  </div>
                  {showTo && toList.length > 0 && renderAirportDropdown(toList, (v) => setTo(v), () => setShowTo(false))}
                </div>
              </div>
              {trip === "One-way" ? (
                <div className="border rounded-xl p-3 flex items-center justify-between"><div><p className="text-[11px] text-gray-500">Departure Date</p><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-bold outline-none bg-transparent" /></div><span className="text-[#FF6A00] font-bold">‹ ›</span></div>
              ) : (
                <div className="flex border rounded-xl overflow-hidden">
                  <div className="flex-1 p-3"><p className="text-[11px] text-gray-500">Departure</p><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-bold outline-none bg-transparent w-full" /></div>
                  <div className="flex-1 p-3 border-l bg-[#FFF1E6]"><p className="text-[11px] text-gray-500">Return</p><input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="font-bold outline-none bg-transparent w-full" /></div>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={directOnly} onChange={e => setDirectOnly(e.target.checked)} className="w-5 h-5 accent-[#FF6A00]" /> Direct Only</label>
              <div className="flex gap-5 text-sm font-medium"><select value={adults} onChange={e => setAdults(Number(e.target.value))} className="outline-none bg-transparent"><option value={1}>1 Adult</option><option value={2}>2 Adults</option><option value={3}>3 Adults</option><option value={4}>4 Adults</option></select><select value={cabin} onChange={e => setCabin(Number(e.target.value))} className="outline-none bg-transparent"><option value={1}>Economy</option><option value={3}>Business</option></select></div>
              <button onClick={goSearch} className="bg-[#FF6A00] hover:bg-[#E55E00] text-white px-10 py-3 rounded-full font-bold text-lg shadow-lg shadow-orange-200">Search</button>
            </div>
          </div>
        </div>
      </div>
      <section className="max-w-7xl mx-auto px-6 py-10 bg-white">
        <h2 className="text-xl font-extrabold text-[#7324B7]">Plan your journey</h2>
        <p className="text-sm text-gray-500">Everything you need in one place - Travel • Explore • Experience</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          <Link href="/holidays" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-[#FF6A00] transition"><ProIcon d="M12 2L2 12l10 10 10-10L12 2z M12 2v20" color="#FF6A00" /><p className="font-bold mt-3">Holidays <span className="bg-[#FFC107] text-[10px] px-2 py-0.5 rounded ml-1">HOT</span></p><p className="text-xs text-gray-500 mt-1">Curated holiday packages - Dubai, Georgia, Bali</p><p className="text-xs font-bold text-[#FF6A00] mt-3">Explore →</p></Link>
          <Link href="/tour-guide" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-[#7324B7] transition"><ProIcon d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z M12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" color="#7324B7" /><p className="font-bold mt-3">Tour Guide</p><p className="text-xs text-gray-500 mt-1">Local expert guides - Language, history & hidden spots</p><p className="text-xs font-bold text-[#7324B7] mt-3">Find Guide →</p></Link>
          <Link href="/flight-tracker" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-blue-500 transition"><ProIcon d="M3 12a9 9 0 1 0 9-9 M12 12l8-8 M12 3v3 M12 18v3 M3 12h3 M18 12h3" color="#2563EB" /><p className="font-bold mt-3">Flight Tracker</p><p className="text-xs text-gray-500 mt-1">Live flight status - Delay, gate, arrival in real-time</p><p className="text-xs font-bold text-blue-600 mt-3">Track Now →</p></Link>
          <Link href="/incredible-india" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-green-600 transition"><ProIcon d="M3 21h18 M5 21V8l7-5 7 5v13 M9 21v-6h6v6" color="#16A34A" /><p className="font-bold mt-3">Incredible India</p><p className="text-xs text-gray-500 mt-1">Taj Mahal, Kerala, Jaipur - India tour packages</p><p className="text-xs font-bold text-green-600 mt-3">Discover →</p></Link>
          <Link href="/visa" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-[#7324B7] transition"><ProIcon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M9 13h6 M9 17h6" color="#7324B7" /><p className="font-bold mt-3">Visa</p><p className="text-xs text-gray-500 mt-1">Tourist, visit & work visa - Fast processing</p><span className="inline-block text-[10px] bg-[#FFF1E6] text-[#FF6A00] px-2 py-0.5 rounded-full font-semibold mt-2">Coming Soon</span><p className="text-xs font-bold text-[#7324B7] mt-2">Apply →</p></Link>
          <Link href="/darshan" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-[#FF6A00] transition"><ProIcon d="M12 3l4 4v4h4v10H4V11h4V7z M8 21v-6h8v6" color="#FF6A00" /><p className="font-bold mt-3">Darshan</p><p className="text-xs text-gray-500 mt-1">Tirupati, Shirdi, Varanasi - Temple darshan booking</p><p className="text-xs font-bold text-[#FF6A00] mt-3">Book Darshan →</p></Link>
          <Link href="/airport-services" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-blue-500 transition"><ProIcon d="M2 12h20 M5 12l7-8 7 8 M5 12v8h14v-8" color="#2563EB" /><p className="font-bold mt-3">Airport Services</p><p className="text-xs text-gray-500 mt-1">Meet & assist, lounge, porter & wheelchair</p><span className="inline-block text-[10px] bg-[#FFF1E6] text-[#FF6A00] px-2 py-0.5 rounded-full font-semibold mt-2">Coming Soon</span><p className="text-xs font-bold text-blue-600 mt-2">View →</p></Link>
          <Link href="/train-services" className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-lg hover:border-[#7324B7] transition"><ProIcon d="M6 3h12v14H6z M6 17v4 M18 17v4 M6 10h12 M9 14h.01 M15 14h.01" color="#7324B7" /><p className="font-bold mt-3">Train Services</p><p className="text-xs text-gray-500 mt-1">IRCTC train booking, PNR status & food order</p><p className="text-xs font-bold text-[#7324B7] mt-3">Book Train →</p></Link>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 pb-12 bg-white">
        <div className="flex items-end justify-between">
          <div><h2 className="text-2xl md:text-3xl font-extrabold">Popular Destinations</h2><p className="text-sm text-gray-500 mt-1">Most booked by our travellers - Book early, save more!</p></div>
          <a href="/flights" className="hidden md:block text-sm font-bold text-[#FF6A00]">View All →</a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {destinations.map((d) => (
            <a key={d.name} href={`/flights/results?from=${encodeURIComponent(from)}&to=${encodeURIComponent(d.name)}&date=${date}&trip=One-way&adults=1&cabin=1`} className="group relative rounded-2xl overflow-hidden h-[220px] md:h-[260px] shadow-sm hover:shadow-xl transition">
              <img loading="lazy" src={d.img} alt={d.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
              <div className="absolute bottom-0 p-4 text-white"><p className="font-bold text-lg leading-none">{d.name}</p><p className="text-xs opacity-80 mt-1">{d.country}</p><p className="text-xs font-bold bg-[#FF6A00] inline-block px-2 py-1 rounded-full mt-2">From {d.price}</p></div>
              {d.badge && <span className="absolute top-3 left-3 bg-white text-xs font-bold px-2 py-1 rounded-full">{d.badge}</span>}
            </a>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 pb-20 pt-4 overflow-hidden bg-white">
        <style>{`@keyframes scrollAirlines { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } } .airline-scroll { animation: scrollAirlines 30s linear infinite; } .airline-scroll:hover { animation-play-state: paused; }`}</style>
        <h2 className="text-2xl md:text-3xl font-extrabold text-center">Top Airlines. <span className="text-[#FF6A00]">Get Cheaper Tickets.</span></h2>
        <p className="text-sm text-gray-500 text-center mt-1">We compare fares from 11+ top airlines for your favourite routes</p>
        <div className="relative mt-8">
          <div className="flex overflow-hidden">
            <div className="flex gap-10 md:gap-14 items-start airline-scroll shrink-0 pr-10 md:pr-14">
              {[...airlines, ...airlines].map((a, i) => (
                <div key={i} className="flex flex-col items-center gap-2 shrink-0 w-[120px] md:w-[140px] text-center">
                  <img loading="lazy" src={`https://www.gstatic.com/flights/airline_logos/70px/${a.code}.png`} alt={a.name} className="h-16 md:h-20 w-auto object-contain hover:scale-110 transition" />
                  <span className="text-sm md:text-[15px] font-semibold text-gray-700 leading-tight">{a.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-16 bg-white">
        <div className="grid md:grid-cols-3 gap-10 md:gap-8 text-center">
          <div className="flex flex-col items-center">
            <img loading="lazy" src="/mascot-1.png" alt="Best Deals" className="w-44 md:w-52 h-auto hover:scale-105 transition mix-blend-multiply" />
            <h3 className="font-bold text-lg md:text-xl mt-4 leading-snug">The best flight & hotel deals<br/>in the universe</h3>
            <p className="text-sm text-gray-500 mt-2">Best prices on flights & hotels - Book smart, travel more!</p>
          </div>
          <div className="flex flex-col items-center">
            <img loading="lazy" src="/mascot-2.png" alt="Flexible Pay" className="w-44 md:w-52 h-auto hover:scale-105 transition mix-blend-multiply" />
            <h3 className="font-bold text-lg md:text-xl mt-4">Flexible ways to pay</h3>
            <p className="text-sm text-gray-500 mt-2">UPI, Card, KNET, Link Payment & Pay Later - Pay how you like!</p>
          </div>
          <div className="flex flex-col items-center">
            <img loading="lazy" src="/mascot-3.png" alt="24/7 Support" className="w-44 md:w-52 h-auto hover:scale-105 transition mix-blend-multiply" />
            <h3 className="font-bold text-lg md:text-xl mt-4 leading-snug">Support that never sleeps,<br/>we're with you 24/7</h3>
            <p className="text-sm text-gray-500 mt-2">Call / WhatsApp - +965 6612 4699 - Telugu, Hindi, English & Malayalam!</p>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-12 pb-16 bg-[#F5F5F5] rounded-3xl my-6">
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="w-full md:w-[55%] text-center md:text-left order-1">
            <span className="bg-[#FF6A00] text-white text-xs font-bold px-4 py-1.5 rounded-full">🚀 NEW LAUNCH - COMING SOON</span>
            <h2 className="text-[28px] md:text-[36px] font-extrabold leading-tight mt-4">SravsGo - Built for you,<br/>by <span className="text-[#FF6A00]">us.</span></h2>
            <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 mt-5 text-sm font-medium">
              <span>✓ App-only deals</span>
              <span>✓ All your trips in one place</span>
              <span>✓ Safe, secure bookings</span>
            </div>
            <p className="text-sm text-gray-500 mt-4">We are a new startup - Built with love for travellers. Be the first to try SravsGo - Flights, Hotels & Holidays in one app.</p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start mt-6">
              <a href="https://wa.me/96566124699?text=Hi SravsGo! Notify me when App launches!" className="bg-[#25D366] text-white px-6 py-3 rounded-full font-bold text-sm shadow-lg hover:scale-105 transition">📱 Notify Me On WhatsApp</a>
              <a href="/flights" className="bg-black text-white px-6 py-3 rounded-full font-bold text-sm hover:scale-105 transition">Book On Website →</a>
            </div>
            <p className="text-xs text-gray-400 mt-3">* App Store & Google Play links coming soon after launch</p>
          </div>
          <div className="relative w-full md:w-[45%] flex justify-center order-2">
            <div className="relative w-[260px] md:w-[280px] h-[520px] bg-white rounded-[42px] border-[6px] border-black shadow-2xl overflow-hidden">
              <div className="h-[58%] bg-cover bg-center relative p-4" style={{ backgroundImage: "url('/hero-bg.jpg')" }}>
                <div className="flex justify-center"><img loading="eager" fetchPriority="high" src="/logo.png" alt="SravsGo" className="h-14 w-auto object-contain drop-shadow-lg" /></div>
                <div className="flex gap-2 mt-5">
                  <div className="bg-white rounded-xl px-3 py-3 flex-1 text-center shadow"><p className="text-xl">✈️</p><p className="text-[11px] font-bold">Flights</p></div>
                  <div className="bg-white rounded-xl px-3 py-3 flex-1 text-center shadow"><p className="text-xl">🏨</p><p className="text-[11px] font-bold">Hotels</p></div>
                </div>
                <div className="bg-white rounded-xl p-3 mt-3 shadow flex items-center justify-between">
                  <div><p className="text-[10px] text-gray-400">From - To</p><p className="text-xs font-bold">KWI → HYD</p></div>
                  <span className="bg-[#FF6A00] text-white text-[10px] px-3 py-1.5 rounded-full font-bold">Search</span>
                </div>
              </div>
              <div className="p-4 bg-white">
                <p className="text-sm font-bold">Explore destinations</p>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  <div className="rounded-lg bg-[#FFF1E6] h-20 flex flex-col items-center justify-center"><span className="text-xl">🏖️</span><span className="text-[10px] font-bold">Dubai</span></div>
                  <div className="rounded-lg bg-[#F3E8FF] h-20 flex flex-col items-center justify-center"><span className="text-xl">🛕</span><span className="text-[10px] font-bold">India</span></div>
                  <div className="rounded-lg bg-blue-50 h-20 flex flex-col items-center justify-center"><span className="text-xl">🇬🇪</span><span className="text-[10px] font-bold">Georgia</span></div>
                </div>
                <div className="bg-[#7324B7] text-white text-center text-[11px] font-bold py-2 rounded-full mt-4">Book Cheapest Flights →</div>
              </div>
            </div>
            <img loading="lazy" src="/mascot-1.png" alt="SravsGo Mascot" className="absolute -bottom-6 -left-4 md:-left-8 w-32 md:w-40 h-auto drop-shadow-2xl z-10 mix-blend-multiply" />
            <div className="absolute top-10 right-4 md:right-10 text-3xl">✈️</div>
          </div>
        </div>
      </section>
      <footer className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <Link href="/"><img loading="eager" fetchPriority="high" src="/logo.png" alt="SravsGo Logo" className="h-16 w-auto object-contain" /></Link>
              <p className="text-sm text-gray-400 mt-3 leading-relaxed">SravsGo - Built for you, by us. Flights, Hotels, Holidays, Darshan, Visa & more - All in one place.</p>
              <div className="flex gap-3 mt-4">
                <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#FF6A00] transition">📸</a>
                <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#FF6A00] transition">▶️</a>
                <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#FF6A00] transition">𝕏</a>
                <a href="https://wa.me/96566124699" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#25D366] transition">💬</a>
              </div>
              <div className="flex gap-2 mt-5">
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded">UPI</span>
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded">VISA</span>
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded">Mastercard</span>
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded">KNET</span>
              </div>
            </div>
            <div>
              <p className="font-bold mb-4">Company</p>
              <div className="flex flex-col gap-2.5 text-sm text-gray-400">
                <Link href="/about" className="hover:text-white">About Us</Link>
                <Link href="/careers" className="hover:text-white">Careers</Link>
                <Link href="/blog" className="hover:text-white">Blog</Link>
                <Link href="/press" className="hover:text-white">Press</Link>
                <Link href="/partner" className="hover:text-white">Partner With Us</Link>
              </div>
            </div>
            <div>
              <p className="font-bold mb-4">Services</p>
              <div className="flex flex-col gap-2.5 text-sm text-gray-400">
                <Link href="/flights" className="hover:text-white">Flights</Link>
                <Link href="/hotels" className="hover:text-white">Hotels</Link>
                <Link href="/holidays" className="hover:text-white">Holidays</Link>
                <Link href="/darshan" className="hover:text-white">Darshan</Link>
                <Link href="/visa" className="hover:text-white">Visa</Link>
                <Link href="/train-services" className="hover:text-white">Trains</Link>
              </div>
            </div>
            <div>
              <p className="font-bold mb-4">Support & Contact</p>
              <div className="flex flex-col gap-2.5 text-sm text-gray-400">
                <Link href="/support" className="hover:text-white">Help Centre</Link>
                <Link href="/my-trips" className="hover:text-white">My Trips</Link>
                <Link href="/refund" className="hover:text-white">Refund Policy</Link>
                <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
                <Link href="/terms" className="hover:text-white">Terms & Conditions</Link>
              </div>
              <p className="text-sm text-gray-300 mt-4">📞 +91 98494 47845</p>
              <p className="text-sm text-gray-300">📞 +91 70324 17695</p>
              <p className="text-sm text-gray-300">📞 +965 6612 4699</p>
              <p className="text-sm text-gray-300">✉️ support@sravsgo.info</p>
            </div>
          </div>
          <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>© 2026 SravsGo. All rights reserved. Made with ❤️ in India.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}