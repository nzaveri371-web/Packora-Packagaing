import type { LeadSource, SiteSettings } from '../types/packora';

export type PackoraEventName =
  | 'quote_form_started'
  | 'quote_form_step_completed'
  | 'quote_form_submitted'
  | 'whatsapp_clicked'
  | 'phone_clicked'
  | 'email_clicked'
  | 'product_enquiry'
  | 'artwork_uploaded';

export interface AttributionData {
  leadSource: LeadSource;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
}

const STORAGE_KEY = 'packora_attribution_v1';
const firedConversionKeys = new Set<string>();
const injectedScripts = new Set<string>();

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

function inferLeadSource(utmSource: string, utmMedium: string, referrer: string): LeadSource {
  const src = utmSource.toLowerCase();
  const med = utmMedium.toLowerCase();
  const ref = referrer.toLowerCase();

  if (src.includes('google') && (med.includes('cpc') || med.includes('ppc') || med.includes('paid') || med.includes('ad'))) {
    return 'Google Ads';
  }
  if (src.includes('instagram') || ref.includes('instagram.com')) {
    return med.includes('paid') || med.includes('cpc') || med.includes('ad') ? 'Meta Ads' : 'Instagram';
  }
  if (src.includes('facebook') || src.includes('meta') || src === 'fb' || ref.includes('facebook.com')) {
    return 'Meta Ads';
  }
  if (src.includes('whatsapp') || ref.includes('wa.me') || ref.includes('whatsapp.com')) {
    return 'WhatsApp';
  }
  if (src.includes('google') || ref.includes('google.')) {
    return 'Google Organic';
  }
  if (ref && !ref.includes(window.location.hostname)) {
    return 'Referral';
  }
  if (src) {
    return 'Other';
  }
  return 'Direct';
}

export function captureAttributionFromUrl(): AttributionData {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source') || '';
    const utmMedium = params.get('utm_medium') || '';
    const utmCampaign = params.get('utm_campaign') || '';
    const gclid = params.get('gclid') || '';
    const fbclid = params.get('fbclid') || '';
    const referrer = document.referrer || '';

    const hasIncomingParams = Boolean(utmSource || utmMedium || utmCampaign || gclid || fbclid);

    if (!hasIncomingParams) {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as AttributionData;
      }
    }

    let leadSource: LeadSource = inferLeadSource(utmSource, utmMedium, referrer);
    if (gclid) leadSource = 'Google Ads';
    else if (fbclid) leadSource = 'Meta Ads';

    const data: AttributionData = {
      leadSource,
      utmSource: utmSource || (gclid ? 'google' : fbclid ? 'meta' : ''),
      utmMedium: utmMedium || (gclid || fbclid ? 'cpc' : ''),
      utmCampaign,
    };

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return data;
  } catch {
    return { leadSource: 'Direct', utmSource: '', utmMedium: '', utmCampaign: '' };
  }
}

export function getAttributionData(): AttributionData {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved) as AttributionData;
    }
  } catch {
    // Ignore storage access errors
  }
  return captureAttributionFromUrl();
}

export function initializeTrackingScripts(settings: SiteSettings): void {
  const ga4Id = (settings.ga4Id || import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim();
  const gtmId = (settings.gtmId || import.meta.env.VITE_GTM_CONTAINER_ID || '').trim();
  const metaPixelId = (settings.metaPixelId || import.meta.env.VITE_META_PIXEL_ID || '').trim();

  if (ga4Id && /^G-[A-Z0-9]+$/i.test(ga4Id) && !injectedScripts.has(`ga4:${ga4Id}`)) {
    injectedScripts.add(`ga4:${ga4Id}`);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = (...args: unknown[]) => {
      window.dataLayer?.push(args as unknown as Record<string, unknown>);
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
  }

  if (gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) && !injectedScripts.has(`gtm:${gtmId}`)) {
    injectedScripts.add(`gtm:${gtmId}`);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }

  if (metaPixelId && /^[0-9]{5,20}$/.test(metaPixelId) && !injectedScripts.has(`fb:${metaPixelId}`)) {
    injectedScripts.add(`fb:${metaPixelId}`);
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
    window.fbq?.('init', metaPixelId);
    window.fbq?.('track', 'PageView');
  }
}

export function trackEvent(
  eventName: PackoraEventName,
  params: Record<string, string | number | boolean> = {},
  dedupeKey?: string
): void {
  if (dedupeKey) {
    const key = `${eventName}:${dedupeKey}`;
    if (firedConversionKeys.has(key)) return;
    firedConversionKeys.add(key);
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  if (typeof window.fbq === 'function') {
    if (eventName === 'quote_form_submitted' || eventName === 'product_enquiry') {
      window.fbq('track', 'Lead', params);
    } else if (eventName === 'whatsapp_clicked') {
      window.fbq('track', 'Contact', params);
    } else {
      window.fbq('trackCustom', eventName, params);
    }
  }
}
