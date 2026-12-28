import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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

function resolveAppOrigin(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string'
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  const hostStr = Array.isArray(host) ? host[0] : host;
  return `${proto}://${hostStr}`.replace(/\/+$/, '');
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

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: true, limit: '64kb' }));

  // 1. Public integration readiness check (exposes no secrets)
  app.get('/api/billplz/status', (_req: Request, res: Response) => {
    const cfg = getBillplzConfig();
    res.json({
      configured: cfg.configured,
      signatureVerification: Boolean(cfg.xSignatureKey),
      sandbox: cfg.isSandbox,
    });
  });

  // 2. Create Billplz Bill directly (eliminates double form filling)
  app.post('/api/billplz/create-bill', async (req: Request, res: Response) => {
    const cfg = getBillplzConfig();

    if (!cfg.configured) {
      res.status(503).json({
        configured: false,
        fallbackUrl: FALLBACK_BILLPLZ_CATALOG,
        error:
          'Integrasi Billplz API belum diaktifkan di pelayan (BILLPLZ_API_KEY belum ditetapkan). Sila gunakan pautan Katalog Billplz.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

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

    // Server-side input validation
    if (nama.length < 3 || nama.length > 120) {
      res.status(400).json({ error: 'Nama penuh tidak sah (minimum 3 aksara).' });
      return;
    }
    if (!/^\d{12}$/.test(ic)) {
      res.status(400).json({ error: 'No. KP Baru mestilah tepat 12 digit angka.' });
      return;
    }
    if (!/^\d{5}$/.test(poskod)) {
      res.status(400).json({ error: 'Poskod mestilah tepat 5 digit angka.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Alamat emel tidak sah.' });
      return;
    }
    const mobile = normalizeMalaysiaMobile(nohpRaw);
    if (!/^60\d{8,10}$/.test(mobile)) {
      res.status(400).json({ error: 'Nombor telefon Malaysia tidak sah.' });
      return;
    }
    if (!ALLOWED_ZAKAT_TYPES.has(jenis)) {
      res.status(400).json({ error: 'Jenis zakat yang dipilih tidak sah.' });
      return;
    }

    const minAmount = jenis === 'Zakat Fitrah' ? 7 : 10;
    if (!Number.isFinite(jumlah) || jumlah < minAmount || jumlah > 10_000_000) {
      res.status(400).json({
        error: `Jumlah zakat mestilah antara RM ${minAmount.toFixed(2)} hingga RM 10,000,000.00.`,
      });
      return;
    }

    const amountInSen = Math.round(jumlah * 100);
    const isFitrah = jenis === 'Zakat Fitrah';
    const collectionId = isFitrah ? cfg.collectionFitrah : cfg.collectionZakat;
    const appOrigin = resolveAppOrigin(req);

    const descriptionParts = [`${jenis} - INSTAQLIM`, `KP: ${ic}`, `Poskod: ${poskod}`];
    if (kodAmil) {
      descriptionParts.push(`Kod Amil: ${kodAmil}`);
    }
    const description = descriptionParts.join(' | ').slice(0, 200);

    const formParams = new URLSearchParams({
      collection_id: collectionId,
      email,
      mobile,
      name: nama,
      amount: String(amountInSen),
      callback_url: `${appOrigin}/api/billplz/callback`,
      redirect_url: `${appOrigin}/?payment_return=billplz`,
      description,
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
        res.status(502).json({
          error: `Ralat gerbang Billplz: ${rawErr}`,
          fallbackUrl: FALLBACK_BILLPLZ_CATALOG,
        });
        return;
      }

      // Verify returned payment URL strictly points to Billplz official host
      let parsedBillUrl: URL;
      try {
        parsedBillUrl = new URL(responseData.url);
      } catch {
        res.status(502).json({ error: 'Pautan bil yang diterima tidak sah.' });
        return;
      }

      if (parsedBillUrl.protocol !== 'https:' || parsedBillUrl.hostname !== cfg.allowedHost) {
        res.status(502).json({ error: 'Pautan pembayaran tidak sepadan dengan domain rasmi Billplz.' });
        return;
      }

      res.json({
        billId: responseData.id,
        billUrl: parsedBillUrl.toString(),
        collectionId: responseData.collection_id,
        amountRm: responseData.amount / 100,
      });
    } catch {
      res.status(502).json({
        error: 'Tidak dapat menghubungi pelayan Billplz buat masa ini. Sila cuba sebentar lagi.',
        fallbackUrl: FALLBACK_BILLPLZ_CATALOG,
      });
    }
  });

  // 3. Billplz Server-to-Server Callback Webhook (verifies X-Signature)
  app.post('/api/billplz/callback', (req: Request, res: Response) => {
    const cfg = getBillplzConfig();
    const payload = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    if (cfg.xSignatureKey) {
      const receivedSig =
        typeof payload.x_signature === 'string' ? payload.x_signature.trim() : '';
      const pairs: Array<[string, string]> = Object.entries(payload)
        .filter(([k]) => k !== 'x_signature')
        .map(([k, v]) => [k, v == null ? '' : String(v)]);

      const valid = verifyBillplzSignature(pairs, receivedSig, cfg.xSignatureKey);
      if (!valid) {
        res.status(401).json({ error: 'Tandatangan X-Signature tidak sah.' });
        return;
      }
    }

    res.status(200).json({ received: true });
  });

  // 4. Verify Billplz Redirect Return (checks X-Signature + queries authoritative bill status)
  app.get('/api/billplz/verify-redirect', async (req: Request, res: Response) => {
    const cfg = getBillplzConfig();
    const billplzParam = req.query.billplz;

    if (!billplzParam || typeof billplzParam !== 'object' || Array.isArray(billplzParam)) {
      res.status(400).json({ error: 'Parameter pengesahan Billplz tidak lengkap.' });
      return;
    }

    const rawEntries = billplzParam as Record<string, unknown>;
    const billId = typeof rawEntries.id === 'string' ? rawEntries.id.trim() : '';
    const paidParam = typeof rawEntries.paid === 'string' ? rawEntries.paid.trim() : '';
    const paidAtParam = typeof rawEntries.paid_at === 'string' ? rawEntries.paid_at.trim() : '';
    const receivedSig =
      typeof rawEntries.x_signature === 'string' ? rawEntries.x_signature.trim() : '';

    if (!/^[a-zA-Z0-9_-]{4,40}$/.test(billId)) {
      res.status(400).json({ error: 'ID bil Billplz tidak sah.' });
      return;
    }

    let signatureValid = false;
    if (cfg.xSignatureKey) {
      const pairs: Array<[string, string]> = Object.entries(rawEntries)
        .filter(([k]) => k !== 'x_signature')
        .map(([k, v]) => [`billplz${k}`, v == null ? '' : String(v)]);
      signatureValid = verifyBillplzSignature(pairs, receivedSig, cfg.xSignatureKey);
      if (!signatureValid) {
        res.status(401).json({
          verified: false,
          error: 'Tandatangan pengesahan Billplz tidak dapat disahkan.',
        });
        return;
      }
    }

    // Fetch authoritative bill record from Billplz API when configured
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
          res.json({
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
          return;
        }
      } catch {
        // Fall through to signed query summary below if Billplz read temporarily fails
      }
    }

    res.json({
      verified: signatureValid,
      signatureValid,
      billId,
      paid: paidParam === 'true',
      paidAt: paidAtParam || null,
    });
  });

  // Frontend serving: Vite dev middleware in development, static dist in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INSTAQLIM Zakat server listening on port ${PORT}`);
  });
}

startServer();
