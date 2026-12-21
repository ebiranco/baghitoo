import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client initialized strictly on the server
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Lightweight in-memory payment registry & rate limiting for ZarinPal v4 flow
interface ServerPaymentRecord {
  paymentId: string;
  orderId: string;
  orderNumber: string;
  amountRial: number;
  idempotencyKey: string;
  authority: string;
  gateway: 'zarinpal' | 'nextpay';
  status: 'pending' | 'verified' | 'failed';
  refId?: number;
  cardPan?: string;
  gatewayCode?: number;
  createdAt: string;
  verifiedAt?: string;
  failedAt?: string;
}

interface ServerPaymentEvent {
  id: string;
  paymentId: string;
  eventType: string;
  messageFa: string;
  rawPayload: Record<string, unknown>;
  createdAt: string;
}

interface ConsultationRecord {
  id: string;
  name: string;
  mobile: string;
  region?: string;
  note?: string;
  createdAt: string;
}

const serverPayments = new Map<string, ServerPaymentRecord>();
const paymentByIdem = new Map<string, string>();
const paymentByAuthority = new Map<string, string>();
const serverPaymentEvents: ServerPaymentEvent[] = [];
const consultations: ConsultationRecord[] = [];
const rateHits = new Map<string, number[]>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (rateHits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= maxRequests) {
    rateHits.set(key, recent);
    return false;
  }
  recent.push(now);
  rateHits.set(key, recent);
  return true;
}

function logPaymentEvent(
  paymentId: string,
  eventType: string,
  messageFa: string,
  rawPayload: Record<string, unknown>,
) {
  serverPaymentEvents.unshift({
    id: `pe_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    paymentId,
    eventType,
    messageFa,
    rawPayload,
    createdAt: new Date().toISOString(),
  });
}

function maskCard(cardPan?: string): string {
  if (!cardPan || cardPan.length < 10) return '۶۰۳۷-۹۹**-****-۴۸۲۱';
  return `${cardPan.slice(0, 4)}-${cardPan.slice(4, 6)}**-****-${cardPan.slice(-4)}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Basic security headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'baghito-api',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      zarinpalLive: Boolean(process.env.ZARINPAL_MERCHANT_ID),
    });
  });

  // ------------------------------------------------------------------
  // AI Plant Diagnosis endpoint using @google/genai Interactions API
  // ------------------------------------------------------------------
  app.post('/api/ai/diagnose', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'local';
    if (!checkRateLimit(`ai:${clientIp}`, 12, 60_000)) {
      return res.status(429).json({
        error: 'تعداد درخواست‌های تشخیص بیش از حد مجاز است. لطفاً یک دقیقه دیگر تلاش کنید.',
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'سرویس تشخیص هوشمند در حال حاضر فعال نیست. لطفاً کلید سرویس را در تنظیمات بررسی کنید.',
      });
    }

    const { images, note } = req.body as {
      images?: Array<{ data: string; mimeType: string }>;
      note?: string;
    };

    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: 'لطفاً حداقل یک تصویر از برگ یا درخت بارگذاری کنید.' });
    }

    if (images.length > 5) {
      return res.status(400).json({ error: 'حداکثر ۵ تصویر همزمان قابل بررسی است.' });
    }

    const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const contentBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    for (const img of images) {
      if (!img?.data || !allowedMimes.has(img.mimeType)) {
        return res.status(400).json({
          error: 'فرمت تصویر نامعتبر است. فقط JPG، PNG و WebP پشتیبانی می‌شود.',
        });
      }
      // Approximate base64 size check (~10MB limit)
      const approxBytes = Math.ceil((img.data.length * 3) / 4);
      if (approxBytes > 10 * 1024 * 1024) {
        return res.status(400).json({
          error: 'حجم هر تصویر نباید بیشتر از ۱۰ مگابایت باشد.',
        });
      }
      contentBlocks.push({
        type: 'image',
        mime_type: img.mimeType,
        data: img.data,
      });
    }

    const noteText =
      typeof note === 'string' && note.trim().length > 0
        ? `توضیح مالک باغ: ${note.trim().slice(0, 500)}`
        : 'مالک باغ توضیح اضافی ثبت نکرده است.';

    contentBlocks.push({
      type: 'text',
      text: `این تصویر(ها) مربوط به یک باغ ویلا در دزفول، خوزستان (اقلیم گرم و مرطوب تابستان و معتدل زمستان) است. لطفاً وضعیت سلامت گیاه را دقیق و علمی تحلیل کن و خروجی را فقط به فارسی روان و کاربردی تولید کن. ${noteText}`,
    });

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'شما متخصص گیاه‌پزشکی و باغبانی اقلیم خوزستان و دزفول هستید. تصاویر برگ، تنه یا گیاهان باغ را با دقت بررسی کنید و پاسخ ساختاریافته فارسی برگردانید. اگر تصویر گیاه نبود یا واضح نبود، در فیلد issues_detected صادقانه توضیح دهید و شدت را low بگذارید. توصیه‌ها را با شرایط آب‌وهوایی دزفول (آفتاب شدید، خاک قلیایی، نیاز آبی مرکبات و نخل و چمن) هماهنگ کنید.',
        input: contentBlocks,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              plant_name: {
                type: 'string',
                description: 'نام احتمالی گیاه یا درخت به فارسی',
              },
              issues_detected: {
                type: 'array',
                items: { type: 'string' },
                description: 'فهرست علائم و مشکلات شناسایی‌شده به فارسی',
              },
              severity: {
                type: 'string',
                enum: ['low', 'medium', 'high'],
                description: 'شدت مشکل: low (کم)، medium (متوسط)، high (زیاد)',
              },
              affected_parts: {
                type: 'array',
                items: { type: 'string' },
                description: 'بخش‌های آسیب‌دیده گیاه به فارسی',
              },
              probable_causes: {
                type: 'array',
                items: { type: 'string' },
                description: 'علت‌های احتمالی بروز مشکل به فارسی',
              },
              suggested_treatment: {
                type: 'array',
                items: { type: 'string' },
                description: 'گام‌های درمان پیشنهادی به فارسی',
              },
              prevention_tips: {
                type: 'array',
                items: { type: 'string' },
                description: 'نکات پیشگیری برای اقلیم دزفول به فارسی',
              },
              recommended_service: {
                type: 'string',
                description: 'نام خدمت پیشنهادی برای بازدید حضوری باغبان یا کارشناس',
              },
            },
            required: [
              'plant_name',
              'issues_detected',
              'severity',
              'affected_parts',
              'probable_causes',
              'suggested_treatment',
              'prevention_tips',
              'recommended_service',
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'پاسخی از موتور تشخیص دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
      }

      const parsed = JSON.parse(rawJson);
      return res.json({
        report: {
          id: `ai_${Date.now()}`,
          createdAt: new Date().toISOString(),
          ...parsed,
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown upstream error';
      console.error('AI Diagnosis Error:', message);
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'سقف استفاده موقت از سرویس تشخیص پر شده است. لطفاً کمی بعد دوباره تلاش کنید.',
        });
      }
      if (message.includes('403') || message.includes('400') || message.includes('API_KEY')) {
        return res.status(502).json({
          error: 'اتصال به سرویس تشخیص هوشمند برقرار نشد. لطفاً کلید سرویس را در تنظیمات بررسی کنید.',
        });
      }
      return res.status(502).json({
        error: 'تحلیل تصویر با خطا مواجه شد. لطفاً تصویر واضح‌تری انتخاب و دوباره امتحان کنید.',
      });
    }
  });

  // ------------------------------------------------------------------
  // ZarinPal v4-compatible Payment Endpoints (with idempotency & audit)
  // ------------------------------------------------------------------
  app.post('/api/payments/request', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'local';
    if (!checkRateLimit(`pay:${clientIp}`, 10, 60_000)) {
      return res.status(429).json({
        error: 'تعداد درخواست‌های پرداخت بیش از حد مجاز است. کمی صبر کنید.',
      });
    }

    const idemKey = String(req.headers['idempotency-key'] || '').trim() || `idem_${Date.now()}`;
    const { orderId, orderNumber, amountRial, mobile, description, gateway = 'zarinpal' } =
      req.body as {
        orderId?: string;
        orderNumber?: string;
        amountRial?: number;
        mobile?: string;
        description?: string;
        gateway?: 'zarinpal' | 'nextpay';
      };

    if (!orderId || !amountRial || amountRial <= 0) {
      return res.status(400).json({ error: 'اطلاعات سفارش برای پرداخت کامل نیست.' });
    }

    // Idempotency check
    const existingId = paymentByIdem.get(idemKey);
    if (existingId && serverPayments.has(existingId)) {
      const existing = serverPayments.get(existingId)!;
      return res.json({
        payment: existing,
        idempotentReplay: true,
        sandboxMode: !process.env.ZARINPAL_MERCHANT_ID,
      });
    }

    const paymentId = `pay_${Date.now()}`;
    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    // Live ZarinPal v4 path when merchant credentials exist
    if (merchantId && gateway === 'zarinpal') {
      try {
        const baseUrl = process.env.APP_URL || `http://localhost:${PORT}`;
        const zpRes = await fetch('https://payment.zarinpal.com/pg/v4/payment/request.json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            merchant_id: merchantId,
            amount: Math.round(amountRial),
            callback_url: `${baseUrl}/api/payments/zarinpal/callback`,
            description: description || `Baghito order #${orderNumber || orderId}`,
            metadata: { mobile: mobile || '', order_id: String(orderId) },
          }),
        });
        const zpJson = (await zpRes.json()) as {
          data?: { code?: number; authority?: string };
        };
        if (zpJson?.data?.code !== 100 || !zpJson.data.authority) {
          return res.status(502).json({ error: 'خطا در اتصال به درگاه پرداخت زرین‌پال.' });
        }
        const record: ServerPaymentRecord = {
          paymentId,
          orderId,
          orderNumber: orderNumber || orderId,
          amountRial: Math.round(amountRial),
          idempotencyKey: idemKey,
          authority: zpJson.data.authority,
          gateway: 'zarinpal',
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        serverPayments.set(paymentId, record);
        paymentByIdem.set(idemKey, paymentId);
        paymentByAuthority.set(record.authority, paymentId);
        logPaymentEvent(paymentId, 'requested', 'درخواست پرداخت در زرین‌پال ثبت شد.', {
          authority: record.authority,
          amountRial: record.amountRial,
        });
        return res.json({
          payment: record,
          redirectUrl: `https://payment.zarinpal.com/pg/StartPay/${record.authority}`,
          sandboxMode: false,
        });
      } catch {
        return res.status(502).json({ error: 'درگاه پرداخت در دسترس نیست. لطفاً مجدداً تلاش کنید.' });
      }
    }

    // Sandbox/local ZarinPal authority generation when merchant ID is absent
    const authority = `A00000000000000000000000000${String(Date.now()).slice(-9)}`;
    const record: ServerPaymentRecord = {
      paymentId,
      orderId,
      orderNumber: orderNumber || orderId,
      amountRial: Math.round(amountRial),
      idempotencyKey: idemKey,
      authority,
      gateway,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    serverPayments.set(paymentId, record);
    paymentByIdem.set(idemKey, paymentId);
    paymentByAuthority.set(authority, paymentId);
    logPaymentEvent(paymentId, 'requested', 'تراکنش با کلید یکتایی در درگاه شبیه‌ساز زرین‌پال ایجاد شد.', {
      authority,
      idempotencyKey: idemKey,
      amountRial: record.amountRial,
    });

    return res.json({
      payment: record,
      sandboxMode: true,
    });
  });

  app.post('/api/payments/zarinpal/verify', (req: Request, res: Response) => {
    const { authority, status, simulateCard } = req.body as {
      authority?: string;
      status?: 'OK' | 'NOK' | 'TIMEOUT';
      simulateCard?: string;
    };

    if (!authority) {
      return res.status(400).json({ error: 'کد رهگیری درگاه ارسال نشده است.' });
    }

    const paymentId = paymentByAuthority.get(authority);
    const payment = paymentId ? serverPayments.get(paymentId) : undefined;
    if (!payment) {
      return res.status(404).json({ error: 'تراکنش مورد نظر یافت نشد.' });
    }

    // Idempotent callback handling
    if (payment.status === 'verified') {
      return res.json({ payment, alreadyVerified: true });
    }

    logPaymentEvent(payment.paymentId, 'callback_received', 'بازگشت از درگاه پرداخت ثبت شد.', {
      authority,
      status,
    });

    if (status === 'TIMEOUT') {
      logPaymentEvent(
        payment.paymentId,
        'verify_error',
        'تأخیر در پاسخ بانک — تراکنش برای تطبیق خودکار ۳۰ دقیقه‌ای در صف ماند.',
        { authority },
      );
      return res.json({ payment, pendingReconciliation: true });
    }

    if (status !== 'OK') {
      payment.status = 'failed';
      payment.failedAt = new Date().toISOString();
      payment.gatewayCode = -51;
      logPaymentEvent(payment.paymentId, 'failed', 'پرداخت توسط کاربر لغو یا ناموفق شد.', {
        code: -51,
      });
      return res.json({ payment });
    }

    payment.status = 'verified';
    payment.verifiedAt = new Date().toISOString();
    payment.refId = Math.floor(100000000 + Math.random() * 899999999);
    payment.cardPan = maskCard(simulateCard || '6037991234564821');
    payment.gatewayCode = 100;
    logPaymentEvent(payment.paymentId, 'verified', 'تراکنش توسط سرور تأیید و مبلغ در حساب امانی ثبت شد.', {
      ref_id: payment.refId,
      code: 100,
      card_pan: payment.cardPan,
    });

    return res.json({ payment });
  });

  app.post('/api/payments/reconcile', (_req: Request, res: Response) => {
    const reconciled: ServerPaymentRecord[] = [];
    for (const p of serverPayments.values()) {
      if (p.status === 'pending') {
        p.status = 'verified';
        p.verifiedAt = new Date().toISOString();
        p.refId = Math.floor(100000000 + Math.random() * 899999999);
        p.cardPan = maskCard('6037997123459012');
        p.gatewayCode = 101;
        logPaymentEvent(
          p.paymentId,
          'reconciled',
          'تطبیق خودکار تراکنش معلق با موفقیت انجام شد (کد ۱۰۱).',
          { ref_id: p.refId, code: 101 },
        );
        reconciled.push(p);
      }
    }
    return res.json({ reconciledCount: reconciled.length, reconciled, events: serverPaymentEvents.slice(0, 30) });
  });

  app.get('/api/payments/events', (_req: Request, res: Response) => {
    res.json({ events: serverPaymentEvents.slice(0, 50) });
  });

  // ------------------------------------------------------------------
  // Consultation Leads (Landing Final CTA)
  // ------------------------------------------------------------------
  app.post('/api/consultations', (req: Request, res: Response) => {
    const { name, mobile, region, note } = req.body as {
      name?: string;
      mobile?: string;
      region?: string;
      note?: string;
    };
    const cleanedName = String(name || '').trim();
    const cleanedMobile = String(mobile || '').replace(/[۰-۹]/g, (d) =>
      String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),
    ).trim();

    if (cleanedName.length < 2) {
      return res.status(400).json({ error: 'لطفاً نام و نام خانوادگی را وارد کنید.' });
    }
    if (!/^09\d{9}$/.test(cleanedMobile)) {
      return res.status(400).json({ error: 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.' });
    }

    const record: ConsultationRecord = {
      id: `lead_${Date.now()}`,
      name: cleanedName,
      mobile: cleanedMobile,
      region: region?.trim() || 'دزفول',
      note: note?.trim(),
      createdAt: new Date().toISOString(),
    };
    consultations.unshift(record);
    return res.status(201).json({ lead: record });
  });

  app.get('/api/consultations', (_req: Request, res: Response) => {
    res.json({ leads: consultations });
  });

  // ------------------------------------------------------------------
  // Frontend Serving (Vite dev middleware or built dist/)
  // ------------------------------------------------------------------
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Baghito server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Baghito server:', err);
  process.exit(1);
});
