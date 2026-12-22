// Login / Signup - Same as MyYatra Demo - Email + Google
'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/flights';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const submit = async () => {
    if (!email.includes('@')) { setMsg('Please enter valid email'); return; }
    if (password.length < 6) { setMsg('Password must be 6+ characters'); return; }
    setBusy(true); setMsg('');
    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        setMsg('Account created! Now login with same email + password.');
        setIsSignup(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.push(next);
      }
    } catch (e: any) { setMsg(e.message || 'Login failed'); }
    setBusy(false);
  };

  const google = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/login?next=' + encodeURIComponent(next) } });
  };

  return (
    <div className="min-h-screen bg-[#F8F6FF] flex items-center justify-center p-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="bg-white rounded-[22px] shadow-lg overflow-hidden max-w-[920px] w-full grid md:grid-cols-2">
        <div className="bg-gradient-to-b from-[#FF9A3D] to-[#FFC53D] p-6 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl">✓</div>
          <p className="font-extrabold text-white text-[20px] mt-4">Welcome To Travel Portal</p>
          <p className="text-white/90 text-[13px] mt-1">Search Flights, Hotels & Buses - Book In Minutes</p>
          <div className="bg-white/20 rounded-[16px] p-3.5 w-full mt-6 text-left"><p className="text-[11px] font-bold text-white/80">EMAIL</p><p className="text-white font-bold text-[14px]">support@up17.in</p></div>
          <div className="bg-white/20 rounded-[16px] p-3.5 w-full mt-3 text-left"><p className="text-[11px] font-bold text-white/80">CALL</p><p className="text-white font-bold text-[14px]">+91 7599290000</p></div>
        </div>
        <div className="p-6">
          <p className="font-black text-[22px] text-[#2E7D32]">Login / Signup</p>
          <div className="h-[3px] bg-[#2E7D32] w-16 rounded mt-1" />
          <p className="text-[13px] font-bold mt-5">Email Address</p>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" className="w-full border rounded-[12px] px-4 py-3 mt-1.5 outline-none focus:border-[#7324B7]" />
          <p className="text-[13px] font-bold mt-4">Password</p>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password (6+ chars)" className="w-full border rounded-[12px] px-4 py-3 mt-1.5 outline-none focus:border-[#7324B7]" />
          <button onClick={() => setIsSignup(!isSignup)} className="text-[12px] text-[#7324B7] font-bold mt-2">{isSignup ? 'Already have account? Login' : 'New user? Create Account'}</button>
          {msg && <p className="text-[12px] bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-3">{msg}</p>}
          <button onClick={submit} disabled={busy} className="w-full bg-[#1A237E] text-white py-3.5 rounded-[12px] font-extrabold mt-4 disabled:opacity-60">{busy ? 'Please wait...' : isSignup ? 'Create Account' : 'Continue'}</button>
          <p className="text-center text-[11px] text-gray-400 font-bold my-4">LOGIN WITH</p>
          <button onClick={google} className="w-full border rounded-[12px] py-3 font-bold flex items-center justify-center gap-2"><span className="text-lg">G</span> Continue with Google</button>
          <p className="text-center text-[11px] text-gray-400 mt-4">By proceeding you agree to UP17 COMMUNICATION PVT LTD Terms</p>
        </div>
      </div>
    </div>
  );
}
export default function LoginPage() { return <Suspense><LoginInner /></Suspense>; }