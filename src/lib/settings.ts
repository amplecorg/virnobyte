import { all, run } from './db';

/**
 * Every value here is editable from /admin/settings. Defaults are the
 * business's official details; the admin overrides are merged on top.
 */
export const DEFAULT_SETTINGS = {
  business: {
    name: 'Virnobyte',
    legalName: 'Virnobyte Pvt. Ltd.',
    phone: '+91 86698 83332',
    whatsapp: '+91 86698 83332',
    email: 'info@virnobyte.com',
    street:
      'Office No. 1, Sadichha Complex, Near Bright Computer Education, Savtamali, Mahadev Temple Road, Jadhav Wadi',
    locality: 'Chikhali',
    city: 'Pimpri-Chinchwad',
    region: 'Maharashtra',
    postalCode: '411062',
    country: 'India',
    foundedYear: 2019,
    // Left empty on purpose: opening hours are shown (and added to schema) only once the business supplies them.
    hours: 'Mo-Sa 09:30-20:30',
    serviceAreas: ['India', 'Mumbai', 'Bengaluru', 'Delhi NCR', 'Hyderabad', 'Chennai', 'Pune', 'Pimpri-Chinchwad'],
    social: {
      facebook: 'https://www.facebook.com/virnobyte',
      x: 'https://x.com/virnobyte',
      linkedin: 'https://www.linkedin.com/company/virnobyte',
      instagram: 'https://www.instagram.com/virnobyte',
      youtube: 'https://www.youtube.com/@virnobyte',
    },
  },
  home: {
    eyebrow: 'PAN-India B2B IT AMC, Enterprise Hardware & Managed IT Solutions',
    h1: 'Enterprise IT AMC & Certified Hardware Solutions',
    lede:
      'Trusted B2B IT partner across India for managed IT AMC contracts, enterprise hardware supply, servers, and networking — plus local computer & laptop repair.',
    facts: [
      { value: 'PAN-India', label: 'B2B Hardware Supply & Enterprise IT AMC' },
      { value: 'Since 2019', label: 'Trusted by Businesses & Enterprises' },
      { value: 'SLA Backed', label: 'GST Invoiced · Managed IT & Local Repairs' },
    ],
    heroImage: 'virnobyte-inverter-installation',
    heroAlt: 'Technician repairing a circuit board with a screwdriver at the Virnobyte workbench',
    // Optional background video over the hero photo. Empty = photo only. Encode with `npm run hero-video`.
    // Current clip: Pexels video 1085656 (Blue Network Cables & Server Switch with LED status lights, 4K UHD, free Pexels licence).
    heroVideo: '/video/hero-1080.mp4',
    heroVideo4k: '/video/hero-2160.mp4',
    heroVideoMobile: '/video/hero-720.mp4',
  },
  coins: {
    name: 'Virno Coins',
    valueInr: 1,
    maxRedeemPercent: 3,
    expiryMonths: 12,
    // Website checkout: let signed-in customers pay part of an order with coins.
    redeemAtCheckout: true,
    // Products pages: show the Virno Coins member discount price on product cards & detail pages.
    showOnProducts: true,
    minOrderForCoins: 0,
    maxCoinsPerOrder: 0,
    rules: [
      'Coins are credited to your card when your membership is activated.',
      'Use coins against repair labour, consumables and products at the counter or during a doorstep visit.',
      'Coins have no cash value and cannot be transferred to another card.',
    ],
  },
  card: {
    prefix: 'VB',
    issuerLine: 'Virnobyte Membership',
    terms: 'Show this card at the counter or to the visiting technician.',
  },
  careers: {
    heroImage: 'virnobyte-hardware-solutions',
    promise:
      'Learn hardware, networking and CCTV by fixing real problems for homes and businesses across Pimpri-Chinchwad.',
    direction:
      'We are growing from repairs into complete IT care for small businesses: AMC contracts, office networks, CCTV and membership customers. That means more installation work, more responsibility and room to move up.',
    steps: [
      { title: 'Apply online', detail: 'Three short steps with no CV upload needed.', duration: 'About 5 minutes' },
      { title: 'Phone call', detail: 'A short call about your experience and availability.', duration: 'Within 3 working days' },
      { title: 'Practical round', detail: 'Diagnose a real fault at our Chikhali workshop.', duration: 'About 1 hour' },
      { title: 'Offer', detail: 'A written offer with pay and start date.', duration: 'Within 2 working days' },
    ],
  },
  pcbuilder: {
    gstPercent: 18,
    pricesIncludeGst: true,
    assemblyFee: 0,
    deliveryFee: 0,
    note: 'Prices are indicative and confirmed in your written quote. Stock and prices change often.',
  },
  seo: {
    googleVerification: '',
    bingVerification: '',
  },
  announcement: { text: '', href: '' },
  payments: {
    enabled: true,
    // 'razorpay' | 'cashfree' | 'offline' (Cash on Delivery only)
    gateway: 'razorpay',
    // Keys may be left empty here and supplied as RAZORPAY_* environment variables instead.
    razorpayKeyId: '',
    razorpayKeySecret: '',
    razorpayWebhookSecret: '',
    cashfreeEnv: 'TEST',
    cashfreeAppId: '',
    cashfreeSecretKey: '',
    enableCod: true,
    enableOnline: true,
    deliveryFee: 0,
    minFreeDelivery: 500,
  },
  // Outgoing email, Google sign-in and order OTP. Empty values fall back to environment variables
  // (SMTP_*, GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET, TEXTBEE_API_KEY / TEXTBEE_DEVICE_ID).
  signin: {
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPass: '',
    smtpFrom: '',
    smtpSecure: false,
    googleClientId: '',
    googleClientSecret: '',
    // Ask Cash-on-Delivery buyers for an emailed (or SMS) one-time code before the order is confirmed.
    codOtp: true,
    // Free SMS for OTPs via textbee.dev (Android phone + SIM). Blank = email OTP only.
    textbeeApiKey: '',
    textbeeDeviceId: '',
  },
  // Registered company profile: shown on the About page and printed on every tax invoice.
  company: {
    legalName: 'Virnobyte Private Limited',
    companyType: 'Private Limited Company (limited by shares)',
    cin: 'U95111PN2026PTC255068',
    incorporatedOn: '28-04-2026',
    gstin: '27AAMCV1703G1ZD',
    gstStateCode: '27',
    gstState: 'Maharashtra',
    pan: 'AAMCV1703G',
    tan: 'PNEV29601F',
    udyam: 'UDYAM-MH-26-1136149',
    msmeCategory: 'Micro',
    dpiit: 'DIPP264419',
    registeredOffice:
      'Ground Floor, Office No. 1, Sadichha Nivas, Sawatha Mali Temple Road, Near Bright Computer Education, Chikhali, Pune, Maharashtra – 411062',
    accountsEmail: 'account@virnobyte.com',
    billingPhone: '8669883332',
    website: 'virnobyte.com',
    // Website orders use their own series so they never clash with invoices from the billing software (VPL/SL/…).
    invoicePrefix: 'VPL/WEB',
    defaultHsn: '8471',
    defaultGstPercent: 18,
    invoiceTerms: [
      'Goods once sold won’t be taken back.',
      'No warranty for physical damage or burn.',
      'Claim at the warranty service center for brand materials.',
      'Payment to be made in favour of ‘Virnobyte Private Limited’.',
      'Cheque bouncing charges INR 900.',
      'Interest at 24% p.a. will be charged post due date.',
    ],
    declaration:
      'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.',
  },
  blog: {
    eyebrow: 'Knowledge Hub',
    title: 'IT Infrastructure, Hardware & Tech Guides',
    lede: 'Practical guides on enterprise IT AMC, hardware procurement, networking, cybersecurity, and troubleshooting.',
    leadImageSize: 'natural',
    gridImageSize: 'natural',
  },
};

export type Settings = typeof DEFAULT_SETTINGS;
export type SettingsKey = keyof Settings;

function merge<T>(base: T, over: any): T {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) {
    return (over ?? base) as T;
  }
  const out: any = { ...base };
  if (over && typeof over === 'object') {
    for (const k of Object.keys(over)) {
      out[k] = k in (base as any) ? merge((base as any)[k], over[k]) : over[k];
    }
  }
  return out;
}

export function getSettings(): Settings {
  try {
    const rows = all<{ key: string; value: string }>('SELECT key, value FROM settings');
    const stored: Record<string, unknown> = {};
    for (const r of rows) {
      try {
        stored[r.key] = JSON.parse(r.value);
      } catch {
        /* ignore corrupt rows; defaults apply */
      }
    }
    const merged = merge(DEFAULT_SETTINGS, stored);
    // Upgrade legacy Pune/Chikhali-bound home hero text if stored in an older DB snapshot
    if (
      typeof merged.home?.eyebrow === 'string' &&
      /Workshop in Chikhali|Pimpri-Chinchwad/i.test(merged.home.eyebrow)
    ) {
      merged.home.eyebrow = DEFAULT_SETTINGS.home.eyebrow;
    }
    if (
      typeof merged.home?.h1 === 'string' &&
      /Solutions in Pune/i.test(merged.home.h1)
    ) {
      merged.home.h1 = DEFAULT_SETTINGS.home.h1;
    }
    return merged;
  } catch (err) {
    console.warn('[Virnobyte Settings] Failed to load settings from DB, using defaults:', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveSetting<K extends SettingsKey>(key: K, value: Settings[K]) {
  run(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    JSON.stringify(value),
  );
}

/** Derived values used across header, footer, contact page and JSON-LD so NAP never drifts. */
export function contactInfo(s: Settings = getSettings()) {
  const b = s.business;
  const digits = (v: string) => v.replace(/[^\d]/g, '');
  const fullAddress = `${b.street}, ${b.locality}, ${b.city}, ${b.region} – ${b.postalCode}, ${b.country}`;
  const mapQuery = encodeURIComponent(`${b.name}, ${fullAddress}`);
  return {
    ...b,
    tel: `tel:+${digits(b.phone)}`,
    whatsappUrl: (text = `Hi ${b.name}, I need help with`) =>
      `https://wa.me/${digits(b.whatsapp)}?text=${encodeURIComponent(text)}`,
    mailto: `mailto:${b.email}`,
    fullAddress,
    addressLines: [
      b.name,
      ...b.street.split(', '),
      b.locality,
      b.city,
      `${b.region} – ${b.postalCode}`,
      b.country,
    ],
    mapEmbed: `https://www.google.com/maps?q=${mapQuery}&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`,
    mapLink: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
  };
}
