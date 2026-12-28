import crypto from 'node:crypto';

const DEFAULT_COLLECTION_ZAKAT = 'zi4j0qbu';
const DEFAULT_COLLECTION_FITRAH = 'ulke7c1h';
const FALLBACK_BILLPLZ_CATALOG =
  'https://catalog.billplz.com/zakatINSTAQLIM/zakat/zakat-lain';

const ALLOWED_ZAKAT_TYPES = new Set([
  'Zakat Fitrah',
  'Zakat Pendapatan',
  'Zakat Simpanan',
  'Zakat Emas',
  'Zakat Perniagaan',
  'Zakat Pelaburan',
  'Zakat KWSP',
  'Zakat Ternakan',
  'Zakat Perak',
]);

interface BillplzApiBillResponse {
  id: string;
  collection_id: string;
  paid: boolean;
  state: string;
  amount: number;
  paid_amount: number;
  due_at: string;
  email: string | null;
  mobile: string | null;
  name: string;
  url: string;
  reference_1_label: string | null;
  reference_1: string | null;
  reference_2_label: string | null;
  reference_2: string | null;
  description: string;
  paid_at?: string | null;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function getBillplzConfig() {
  const apiKey = (process.env.BILLPLZ_API_KEY || '').trim();
  const xSignatureKey = (process.env.BILLPLZ_X_SIGNATURE_KEY || '').trim();
  const collectionZakat =
    (process.env.BILLPLZ_COLLECTION_ZAKAT || '').trim() || DEFAULT_COLLECTION_ZAKAT;
  const collectionFitrah =
    (process.env.BILLPLZ_COLLECTION_FITRAH || '').trim() || DEFAULT_COLLECTION_FITRAH;
  const isSandbox = process.env.BILLPLZ_SANDBOX === 'true';
  const apiBase = isSandbox
    ? 'https://www.billplz-sandbox.com/api/v3'
    : 'https://www.billplz.com/api/v3';
  const allowedHost = isSandbox ? 'www.billplz-sandbox.com' : 'www.billplz.com';

  return {
    apiKey,
    xSignatureKey,
    collectionZakat,
    collectionFitrah,
    isSandbox,
    apiBase,
    allowedHost,
    configured: Boolean(apiKey),
  };
}

function resolveOrigin(req: Request): string {
  const envUrl = (process.env.APP_URL || process.env.URL || '').trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  return new URL(req.url).origin.replace(/\/+$/, '');
}

function normalizeMalaysiaMobile(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('60')) return digits;
  if (digits.startsWith('0')) return `6${digits}`;
  return digits;
}

function timingSafeHexEquals(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

function verifyBillplzSignature(
  pairs: Array<[string, string]>,
  receivedSignature: string,
  xSignatureKey: string
): boolean {
  if (!xSignatureKey || !receivedSignature) return false;
  const sorted = [...pairs].sort((a, b) =>
    a[0].toLowerCase().localeCompare(b[0].toLowerCase())
  );
  const sourceString = sorted.map(([key, val]) => `${key}${val}`).join('|');
  const expected = crypto
    .createHmac('sha256', xSignatureKey)
    .update(sourceString)
    .digest('hex');
  return timingSafeHexEquals(expected, receivedSignature);
}

function buildBasicAuthHeader(apiKey: string): string {
  return `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`;
}

function extractSubpath(pathname: string): string {
  const cleaned = pathname
    .replace(/^\/\.netlify\/functions\/billplz\/?/, '')
    .replace(/^\/api\/billplz\/?/, '')
    .replace(/\/+$/, '');
  return cleaned;
}

async function handleCreateBill(req: Request): Promise<Response> {
  const cfg = getBillplzConfig();
  if (!cfg.configured) {
    return jsonResponse(
      {
        configured: false,
        fallbackUrl: FALLBACK_BILLPLZ_CATALOG,
        error:
          'Integrasi Billplz API belum diaktifkan di Netlify (BILLPLZ_API_KEY belum ditetapkan dalam Environment Variables).',
      },
      503
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await req.json();
    if (parsed && typeof parsed === 'object') {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return jsonResponse({ error: 'Format data permintaan tidak sah.' }, 400);
  }

  const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
  const ic = typeof body.ic === 'string' ? body.ic.replace(/[\s-]/g, '') : '';
  const poskod = typeof body.poskod === 'string' ? body.poskod.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const nohpRaw = typeof body.nohp === 'string' ? body.nohp.trim() : '';
  const jenis = typeof body.jenis === 'string' ? body.jenis.trim() : '';
  const kodAmil = typeof body.kodAmil === 'string' ? body.kodAmil.trim().slice(0, 30) : '';
  const jumlah =
    typeof body.jumlah === 'number'
      ? body.jumlah
      : typeof body.jumlah === 'string'
        ? parseFloat(body.jumlah)
        : NaN;

  if (nama.length < 3 || nama.length > 120) {
    return jsonResponse({ error: 'Nama penuh tidak sah (minimum 3 aksara).' }, 400);
  }
  if (!/^\d{12}$/.test(ic)) {
    return jsonResponse({ error: 'No. KP Baru mestilah tepat 12 digit angka.' }, 400);
  }
  if (!/^\d{5}$/.test(poskod)) {
    return jsonResponse({ error: 'Poskod mestilah tepat 5 digit angka.' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return jsonResponse({ error: 'Alamat emel tidak sah.' }, 400);
  }
  const mobile = normalizeMalaysiaMobile(nohpRaw);
  if (!/^60\d{8,10}$/.test(mobile)) {
    return jsonResponse({ error: 'Nombor telefon Malaysia tidak sah.' }, 400);
  }
  if (!ALLOWED_ZAKAT_TYPES.has(jenis)) {
    return jsonResponse({ error: 'Jenis zakat yang dipilih tidak sah.' }, 400);
  }

  const minAmount = jenis === 'Zakat Fitrah' ? 7 : 10;
  if (!Number.isFinite(jumlah) || jumlah < minAmount || jumlah > 10_000_000) {
    return jsonResponse(
      {
        error: `Jumlah zakat mestilah antara RM ${minAmount.toFixed(2)} hingga RM 10,000,000.00.`,
      },
      400
    );
  }

  const amountInSen = Math.round(jumlah * 100);
  const collectionId = jenis === 'Zakat Fitrah' ? cfg.collectionFitrah : cfg.collectionZakat;
  const appOrigin = resolveOrigin(req);

  const descriptionParts = [`${jenis} - INSTAQLIM`, `KP: ${ic}`, `Poskod: ${poskod}`];
  if (kodAmil) {
    descriptionParts.push(`Kod Amil: ${kodAmil}`);
  }

  const formParams = new URLSearchParams({
    collection_id: collectionId,
    email,
    mobile,
    name: nama,
    amount: String(amountInSen),
    callback_url: `${appOrigin}/api/billplz/callback`,
    redirect_url: `${appOrigin}/?payment_return=billplz`,
    description: descriptionParts.join(' | ').slice(0, 200),
    reference_1_label: 'No. KP & Poskod',
    reference_1: `${ic} (${poskod})`.slice(0, 120),
    reference_2_label: 'Zakat & Kod Amil',
    reference_2: (kodAmil ? `${jenis} · Amil ${kodAmil}` : jenis).slice(0, 120),
  });

  try {
    const bpResponse = await fetch(`${cfg.apiBase}/bills`, {
      method: 'POST',
      headers: {
        Authorization: buildBasicAuthHeader(cfg.apiKey),
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: formParams.toString(),
    });

    const responseData = (await bpResponse.json().catch(() => null)) as
      | BillplzApiBillResponse
      | { error?: { message?: string | string[] } }
      | null;

    if (!bpResponse.ok || !responseData || !('url' in responseData)) {
      const rawErr =
        responseData && 'error' in responseData && responseData.error?.message
          ? Array.isArray(responseData.error.message)
            ? responseData.error.message.join(', ')
            : String(responseData.error.message)
          : 'Gagal menjana bil di Billplz.';
      return jsonResponse(
        {
          error: `Ralat gerbang Billplz: ${rawErr}`,
          fallbackUrl: FALLBACK_BILLPLZ_CATALOG,
        },
        502
      );
    }

    let parsedBillUrl: URL;
    try {
      parsedBillUrl = new URL(responseData.url);
    } catch {
      return jsonResponse({ error: 'Pautan bil yang diterima tidak sah.' }, 502);
    }

    if (parsedBillUrl.protocol !== 'https:' || parsedBillUrl.hostname !== cfg.allowedHost) {
      return jsonResponse(
        { error: 'Pautan pembayaran tidak sepadan dengan domain rasmi Billplz.' },
        502
      );
    }

    return jsonResponse({
      billId: responseData.id,
      billUrl: parsedBillUrl.toString(),
      collectionId: responseData.collection_id,
      amountRm: responseData.amount / 100,
    });
  } catch {
    return jsonResponse(
      {
        error: 'Tidak dapat menghubungi pelayan Billplz buat masa ini. Sila cuba sebentar lagi.',
        fallbackUrl: FALLBACK_BILLPLZ_CATALOG,
      },
      502
    );
  }
}

async function handleCallback(req: Request): Promise<Response> {
  const cfg = getBillplzConfig();
  const contentType = req.headers.get('content-type') || '';
  const payload: Record<string, string> = {};

  if (contentType.includes('application/x-www-form-urlencoded')) {
    const text = await req.text();
    const params = new URLSearchParams(text);
    params.forEach((value, key) => {
      payload[key] = value;
    });
  } else {
    try {
      const json = (await req.json()) as Record<string, unknown>;
      for (const [k, v] of Object.entries(json || {})) {
        payload[k] = v == null ? '' : String(v);
      }
    } catch {
      return jsonResponse({ error: 'Format callback tidak sah.' }, 400);
    }
  }

  if (cfg.xSignatureKey) {
    const receivedSig = (payload.x_signature || '').trim();
    const pairs: Array<[string, string]> = Object.entries(payload).filter(
      ([k]) => k !== 'x_signature'
    );
    if (!verifyBillplzSignature(pairs, receivedSig, cfg.xSignatureKey)) {
      return jsonResponse({ error: 'Tandatangan X-Signature tidak sah.' }, 401);
    }
  }

  return jsonResponse({ received: true }, 200);
}

async function handleVerifyRedirect(req: Request): Promise<Response> {
  const cfg = getBillplzConfig();
  const url = new URL(req.url);
  const rawEntries: Record<string, string> = {};

  url.searchParams.forEach((value, key) => {
    const match = /^billplz\[(.+)\]$/.exec(key);
    if (match) {
      rawEntries[match[1]] = value;
    }
  });

  const billId = (rawEntries.id || '').trim();
  const paidParam = (rawEntries.paid || '').trim();
  const paidAtParam = (rawEntries.paid_at || '').trim();
  const receivedSig = (rawEntries.x_signature || '').trim();

  if (!/^[a-zA-Z0-9_-]{4,40}$/.test(billId)) {
    return jsonResponse({ error: 'ID bil Billplz tidak sah.' }, 400);
  }

  let signatureValid = false;
  if (cfg.xSignatureKey) {
    const pairs: Array<[string, string]> = Object.entries(rawEntries)
      .filter(([k]) => k !== 'x_signature')
      .map(([k, v]) => [`billplz${k}`, v]);
    signatureValid = verifyBillplzSignature(pairs, receivedSig, cfg.xSignatureKey);
    if (!signatureValid) {
      return jsonResponse(
        {
          verified: false,
          error: 'Tandatangan pengesahan Billplz tidak dapat disahkan.',
        },
        401
      );
    }
  }

  if (cfg.configured) {
    try {
      const bpRes = await fetch(`${cfg.apiBase}/bills/${encodeURIComponent(billId)}`, {
        method: 'GET',
        headers: {
          Authorization: buildBasicAuthHeader(cfg.apiKey),
          Accept: 'application/json',
        },
      });

      if (bpRes.ok) {
        const bill = (await bpRes.json()) as BillplzApiBillResponse;
        return jsonResponse({
          verified: true,
          signatureValid,
          billId: bill.id,
          paid: Boolean(bill.paid),
          state: bill.state,
          amountRm: bill.amount / 100,
          paidAmountRm: bill.paid_amount / 100,
          name: bill.name,
          email: bill.email,
          description: bill.description,
          reference1: bill.reference_1,
          reference2: bill.reference_2,
          paidAt: bill.paid_at || paidAtParam || null,
          billUrl: bill.url,
        });
      }
    } catch {
      // Fall through to signed query summary below
    }
  }

  return jsonResponse({
    verified: signatureValid,
    signatureValid,
    billId,
    paid: paidParam === 'true',
    paidAt: paidAtParam || null,
  });
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const subpath = extractSubpath(url.pathname);

  if (req.method === 'GET' && subpath === 'status') {
    const cfg = getBillplzConfig();
    return jsonResponse({
      configured: cfg.configured,
      signatureVerification: Boolean(cfg.xSignatureKey),
      sandbox: cfg.isSandbox,
    });
  }

  if (req.method === 'POST' && subpath === 'create-bill') {
    return handleCreateBill(req);
  }

  if (req.method === 'POST' && subpath === 'callback') {
    return handleCallback(req);
  }

  if (req.method === 'GET' && subpath === 'verify-redirect') {
    return handleVerifyRedirect(req);
  }

  return jsonResponse({ error: 'Laluan API tidak ditemui.' }, 404);
}
