import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DEFAULT_PRODUCTS, DEFAULT_SITE_SETTINGS } from '../data/defaults';
import type {
  EnquiryInput,
  EnquiryRecord,
  EnquiryStatus,
  ProductItem,
  SiteSettings,
} from '../types/packora';
import { getAttributionData } from './analytics';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'nzaveri371@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function clampStr(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PKR-${year}-${suffix}`;
}

export function generateSafeDocId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function submitEnquiry(input: EnquiryInput): Promise<{ id: string; referenceId: string }> {
  const referenceId = generateReferenceId();
  const docId = generateSafeDocId('enq');
  const attribution = getAttributionData();

  const specs = input.specifications ?? {};
  const sanitizedSpecs: Record<string, string> = {};
  const specLimits: Record<string, number> = {
    length: 32,
    width: 32,
    height: 32,
    unit: 16,
    ply: 32,
    flute: 64,
    boardGsm: 64,
    printing: 64,
    boxStyle: 80,
    finishing: 160,
    lamination: 80,
    specialFeatures: 240,
    deliveryLocation: 120,
    monthlyVolume: 80,
  };

  Object.entries(specLimits).forEach(([key, limit]) => {
    const val = (specs as Record<string, string | undefined>)[key];
    if (val && val.trim()) {
      sanitizedSpecs[key] = clampStr(val, limit);
    }
  });

  const sanitizedAttachments = (input.attachments ?? []).slice(0, 5).map((att) => ({
    name: clampStr(att.name, 180) || 'attachment',
    size: Math.min(Math.max(0, Number(att.size) || 0), 26214400),
    mimeType: clampStr(att.mimeType, 120) || 'application/octet-stream',
    previewDataUrl: (att.previewDataUrl ?? '').slice(0, 139000),
  }));

  const payload = {
    referenceId,
    enquiryType: input.enquiryType,
    category: clampStr(input.category, 64) || 'General Packaging',
    productType: clampStr(input.productType, 120) || 'Custom Requirement',
    quantity: clampStr(input.quantity, 64) || 'To be discussed',
    fullName: clampStr(input.fullName, 120),
    businessName: clampStr(input.businessName, 160),
    mobile: clampStr(input.mobile, 25),
    whatsapp: clampStr(input.whatsapp || input.mobile, 25),
    email: clampStr(input.email, 160),
    city: clampStr(input.city, 100),
    state: clampStr(input.state, 100),
    pincode: clampStr(input.pincode, 20),
    additionalNotes: clampStr(input.additionalNotes, 2500),
    specifications: sanitizedSpecs,
    attachments: sanitizedAttachments,
    leadSource: attribution.leadSource,
    utmSource: clampStr(attribution.utmSource, 120),
    utmMedium: clampStr(attribution.utmMedium, 120),
    utmCampaign: clampStr(attribution.utmCampaign, 120),
    status: 'New' as EnquiryStatus,
    internalNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'enquiries', docId), payload);
    return { id: docId, referenceId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${docId}`);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS;
    }
    const data = snap.data();
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      whatsappNumber: data.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
      faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : DEFAULT_SITE_SETTINGS.faqs,
      testimonials: Array.isArray(data.testimonials) ? data.testimonials : [],
    };
  } catch (error) {
    console.warn('Using default site settings:', error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const payload = {
    heroHeadline: clampStr(settings.heroHeadline, 160),
    heroSubheadline: clampStr(settings.heroSubheadline, 400),
    heroSupportingText: clampStr(settings.heroSupportingText, 400),
    aboutHeadline: clampStr(settings.aboutHeadline, 200),
    aboutStory: clampStr(settings.aboutStory, 3000),
    contactPhone: clampStr(settings.contactPhone, 40),
    contactEmail: clampStr(settings.contactEmail, 160),
    contactAddress: clampStr(settings.contactAddress, 400),
    whatsappNumber: clampStr(settings.whatsappNumber, 30),
    instagramUrl: clampStr(settings.instagramUrl, 300),
    linkedinUrl: clampStr(settings.linkedinUrl, 300),
    businessHours: clampStr(settings.businessHours, 160),
    ga4Id: clampStr(settings.ga4Id, 64),
    gtmId: clampStr(settings.gtmId, 64),
    metaPixelId: clampStr(settings.metaPixelId, 64),
    googleAdsId: clampStr(settings.googleAdsId, 64),
    faqs: settings.faqs.slice(0, 25).map((f) => ({
      id: clampStr(f.id, 64) || generateSafeDocId('faq'),
      category: clampStr(f.category, 64) || 'General',
      question: clampStr(f.question, 240),
      answer: clampStr(f.answer, 1500),
    })),
    testimonials: settings.testimonials.slice(0, 12).map((t) => ({
      id: clampStr(t.id, 64) || generateSafeDocId('test'),
      name: clampStr(t.name, 120),
      role: clampStr(t.role, 120),
      company: clampStr(t.company, 120),
      quote: clampStr(t.quote, 600),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'site'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}

export async function fetchPublicProducts(): Promise<ProductItem[]> {
  try {
    const q = query(collection(db, 'products'), where('isVisible', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_PRODUCTS;
    }
    const items: ProductItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        slug: String(data.slug ?? d.id),
        category: data.category === 'mono_carton' ? 'mono_carton' : 'corrugated',
        shortDescription: String(data.shortDescription ?? ''),
        description: String(data.description ?? ''),
        specifications: String(data.specifications ?? ''),
        applications: String(data.applications ?? ''),
        imageUrl: String(data.imageUrl ?? ''),
        isVisible: Boolean(data.isVisible),
        sortOrder: Number(data.sortOrder ?? 0),
      };
    });
    return items.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    console.warn('Falling back to default product catalog:', error);
    return DEFAULT_PRODUCTS;
  }
}

export async function fetchAllProductsAdmin(): Promise<ProductItem[]> {
  try {
    const snap = await getDocs(collection(db, 'products'));
    const items: ProductItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        slug: String(data.slug ?? d.id),
        category: data.category === 'mono_carton' ? 'mono_carton' : 'corrugated',
        shortDescription: String(data.shortDescription ?? ''),
        description: String(data.description ?? ''),
        specifications: String(data.specifications ?? ''),
        applications: String(data.applications ?? ''),
        imageUrl: String(data.imageUrl ?? ''),
        isVisible: Boolean(data.isVisible),
        sortOrder: Number(data.sortOrder ?? 0),
      };
    });
    return items.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function seedDefaultProductsToFirestore(): Promise<void> {
  for (const prod of DEFAULT_PRODUCTS) {
    const docId = prod.id.replace(/[^a-zA-Z0-9_-]/g, '');
    try {
      await setDoc(doc(db, 'products', docId), {
        name: clampStr(prod.name, 120),
        slug: clampStr(prod.slug, 120),
        category: prod.category,
        shortDescription: clampStr(prod.shortDescription, 300),
        description: clampStr(prod.description, 2000),
        specifications: clampStr(prod.specifications, 500),
        applications: clampStr(prod.applications, 500),
        imageUrl: clampStr(prod.imageUrl, 500),
        isVisible: prod.isVisible,
        sortOrder: prod.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${docId}`);
    }
  }
}

export async function saveProductAdmin(product: ProductItem, isNew: boolean): Promise<string> {
  const safeSlug =
    product.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 120) || 'packaging-item';
  const docId = isNew ? generateSafeDocId('prod') : product.id.replace(/[^a-zA-Z0-9_-]/g, '');

  const baseData = {
    name: clampStr(product.name, 120),
    slug: safeSlug,
    category: product.category,
    shortDescription: clampStr(product.shortDescription, 300),
    description: clampStr(product.description, 2000),
    specifications: clampStr(product.specifications, 500),
    applications: clampStr(product.applications, 500),
    imageUrl: clampStr(product.imageUrl, 500),
    isVisible: Boolean(product.isVisible),
    sortOrder: Math.min(Math.max(0, Number(product.sortOrder) || 0), 9999),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', docId), {
        ...baseData,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', docId), baseData);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${docId}`);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function fetchEnquiriesAdmin(): Promise<EnquiryRecord[]> {
  try {
    const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
      const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
      return {
        id: d.id,
        referenceId: String(data.referenceId ?? d.id),
        enquiryType: data.enquiryType ?? 'quote_wizard',
        category: String(data.category ?? ''),
        productType: String(data.productType ?? ''),
        quantity: String(data.quantity ?? ''),
        fullName: String(data.fullName ?? ''),
        businessName: String(data.businessName ?? ''),
        mobile: String(data.mobile ?? ''),
        whatsapp: String(data.whatsapp ?? ''),
        email: String(data.email ?? ''),
        city: String(data.city ?? ''),
        state: String(data.state ?? ''),
        pincode: String(data.pincode ?? ''),
        additionalNotes: String(data.additionalNotes ?? ''),
        specifications: (data.specifications ?? {}) as EnquiryRecord['specifications'],
        attachments: Array.isArray(data.attachments) ? data.attachments : [],
        leadSource: data.leadSource ?? 'Direct',
        utmSource: String(data.utmSource ?? ''),
        utmMedium: String(data.utmMedium ?? ''),
        utmCampaign: String(data.utmCampaign ?? ''),
        status: (data.status ?? 'New') as EnquiryStatus,
        internalNotes: String(data.internalNotes ?? ''),
        createdAt,
        updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiryAdmin(
  enquiryId: string,
  status: EnquiryStatus,
  internalNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      internalNotes: clampStr(internalNotes, 3000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

export async function deleteEnquiryAdmin(enquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${enquiryId}`);
  }
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}
