import type { AcquisitionEvent, AcquisitionSource } from '../types/baghito';

const COOKIE_NAME = '_baghito_attrib';
const VISITOR_KEY = 'baghito_visitor_id';

export interface AttributionPayload {
  visitorId: string;
  source: AcquisitionSource;
  medium?: string;
  campaign?: string;
  referrer?: string;
  utmParams?: Record<string, string>;
  landingUrl: string;
  firstSeen: string;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const id = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return `vis_${Date.now().toString(36)}`;
  }
}

export function classifyReferrer(referrer: string, utmSource?: string): AcquisitionSource {
  const src = (utmSource || '').toLowerCase().trim();
  if (src) {
    if (src.includes('instagram') || src === 'ig') return 'instagram';
    if (src.includes('whatsapp') || src === 'wa') return 'whatsapp';
    if (src.includes('google') || src === 'cpc' || src === 'ads') return 'paid_google';
    if (src.includes('sms')) return 'sms_campaign';
    if (src.includes('qr') || src.includes('billboard')) return 'billboard_qr';
    if (src.includes('ref')) return 'referral';
    if (src.includes('email')) return 'email';
    if (src.includes('offline')) return 'offline_event';
    return 'other';
  }
  const ref = (referrer || '').toLowerCase();
  if (!ref) return 'direct';
  if (ref.includes('google.') || ref.includes('bing.') || ref.includes('yahoo.')) return 'organic';
  if (ref.includes('instagram.')) return 'instagram';
  if (ref.includes('whatsapp.') || ref.includes('wa.me')) return 'whatsapp';
  return 'other';
}

export function readAttributionCookie(): AttributionPayload | null {
  try {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${COOKIE_NAME}=`));
    if (match) {
      return JSON.parse(decodeURIComponent(match.split('=')[1])) as AttributionPayload;
    }
    const local = localStorage.getItem(COOKIE_NAME);
    if (local) return JSON.parse(local) as AttributionPayload;
  } catch {
    // ignore parse errors
  }
  return null;
}

export function captureAttributionOnVisit(): AttributionPayload {
  const params = new URLSearchParams(window.location.search);
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'];
  const utmParams: Record<string, string> = {};
  for (const k of utmKeys) {
    const val = params.get(k);
    if (val) utmParams[k] = val;
  }

  const existing = readAttributionCookie();
  const hasNewUtm = Object.keys(utmParams).length > 0;
  if (existing && !hasNewUtm) {
    return existing;
  }

  const referrer = document.referrer || '';
  const source = params.get('ref')
    ? 'referral'
    : classifyReferrer(referrer, utmParams.utm_source);

  const payload: AttributionPayload = {
    visitorId: existing?.visitorId || getOrCreateVisitorId(),
    source,
    medium: utmParams.utm_medium || (source === 'organic' ? 'organic' : undefined),
    campaign: utmParams.utm_campaign || undefined,
    referrer: referrer || undefined,
    utmParams: hasNewUtm ? utmParams : undefined,
    landingUrl: window.location.href,
    firstSeen: existing?.firstSeen || new Date().toISOString(),
  };

  try {
    const expires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(payload))}; expires=${expires}; path=/; SameSite=Lax`;
    localStorage.setItem(COOKIE_NAME, JSON.stringify(payload));
  } catch {
    // ignore cookie errors in restricted contexts
  }

  return payload;
}

export function buildAcquisitionEventFromPayload(payload: AttributionPayload): AcquisitionEvent {
  return {
    id: `acq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    visitorId: payload.visitorId,
    source: payload.source,
    medium: payload.medium,
    campaign: payload.campaign,
    referrer: payload.referrer,
    utmParams: payload.utmParams,
    landingUrl: payload.landingUrl,
    createdAt: new Date().toISOString(),
  };
}
