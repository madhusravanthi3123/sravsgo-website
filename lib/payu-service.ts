// Converted from App: payu_service.dart
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ypbfyylirjfkodhclxnf.supabase.co';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

function headers(requireUser = false) {
  // Website: use anon key + user token from localStorage if logged in (App uses SravsGoAuthService)
  const token = typeof window !== 'undefined' ? localStorage.getItem('sb-access-token') || '' : '';
  if (requireUser && !token) throw new Error('Please login again before verifying payment.');
  return { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' };
}
async function post(path: string, body: any, requireUser = true) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${path}`, { method: 'POST', headers: headers(requireUser), body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || json.error || 'Unable to connect to PayU right now.');
  return json;
}

export async function getPayUConfig() {
  const json = await post('payu-generate-hash', { action: 'config' });
  if (json.success !== true) throw new Error(json.message || 'Unable to load PayU configuration.');
  if (!json.merchantKey) throw new Error('PayU Merchant Key was not returned.');
  return { merchantKey: json.merchantKey as string, environment: (json.environment || 'test') as string };
}

// Same as App generateHash - SDK sends hashName + hashString, backend returns { hash }
export async function generatePayUHash(hashName: string, hashString: string) {
  const json = await post('payu-generate-hash', { hashName, hashString, hashType: '', postSalt: null });
  if (json.success !== true) throw new Error(json.message || 'Unable to generate the PayU hash.');
  const h = json.hash;
  if (!h) throw new Error('PayU hash was not generated.');
  return typeof h === 'string' ? h : JSON.stringify(h);
}

// Web checkout hash: key|txnid|amount|productinfo|firstname|email|udf1..udf5||||||salt - backend builds it
// So for Web we call generateHash with hashName='payment' and hashString built by backend from txn details:
export async function generateWebPaymentHash(params: { txnid: string; amount: string; productinfo: string; firstname: string; email: string; phone: string; }) {
  // Backend payu-generate-hash must support { action:'web-hash', ...params } - same salt logic as App
  const json = await post('payu-generate-hash', { action: 'web-hash', ...params });
  if (json.success !== true) throw new Error(json.message || 'Unable to generate the PayU hash.');
  return { hash: json.hash as string, merchantKey: json.merchantKey as string, environment: (json.environment || 'test') as string };
}

export async function verifyPayUPayment(transactionId: string, serviceType = 'flight') {
  const txn = transactionId.trim();
  if (!txn || !/^[A-Za-z0-9_-]{1,50}$/.test(txn)) throw new Error('Invalid PayU transaction ID.');
  const json = await post('payu-verify-payment', { txnId: txn, serviceType: serviceType.toLowerCase() });
  if (json.success !== true) throw new Error(json.message || 'Unable to verify the PayU payment.');
  return { verified: json.verified === true, transactionId: json.txnId || txn, payUId: json.payuId || '', status: json.status || 'unknown', amount: json.amount ? parseFloat(json.amount) : undefined, paymentMode: json.paymentMode || '', message: json.message || 'Payment verification completed.' };
}