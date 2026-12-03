import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { DEFAULT_PRODUCTS, DEFAULT_SITE_SETTINGS } from '../data/defaults';
import {
  auth,
  checkIsAdminUser,
  fetchPublicProducts,
  fetchSiteSettings,
} from '../lib/firebase';
import {
  captureAttributionFromUrl,
  initializeTrackingScripts,
  trackEvent,
} from '../lib/analytics';
import type { ProductItem, SiteSettings } from '../types/packora';

interface WhatsAppPromptState {
  open: boolean;
  message: string;
  contextLabel: string;
}

interface SiteContextValue {
  settings: SiteSettings;
  products: ProductItem[];
  loadingSite: boolean;
  refreshSiteData: () => Promise<void>;
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  quickEnquiryOpen: boolean;
  quickEnquiryDefaultProduct: string;
  openQuickEnquiry: (defaultProduct?: string) => void;
  closeQuickEnquiry: () => void;
  whatsAppPrompt: WhatsAppPromptState;
  closeWhatsAppPrompt: () => void;
  getWhatsAppHref: (message: string) => string | null;
  handleWhatsAppAction: (message: string, contextLabel: string) => void;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function formatWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildPackoraWhatsAppMessage(opts: {
  product?: string;
  quantity?: string;
  referenceId?: string;
  customNote?: string;
}): string {
  if (opts.referenceId) {
    return `Hello PACKORA, I just submitted a packaging quotation request (Ref: ${opts.referenceId}) for ${opts.product || 'custom packaging'}${opts.quantity ? ` (${opts.quantity} pieces)` : ''}. Please connect with me regarding specifications and pricing.`;
  }
  if (opts.customNote) {
    return opts.customNote;
  }
  const prod = opts.product || 'customised packaging boxes';
  const qtyText = opts.quantity ? ` My required quantity is ${opts.quantity} pieces.` : '';
  return `Hello PACKORA, I am interested in ${prod}.${qtyText} Please contact me regarding pricing and specifications.`;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [loadingSite, setLoadingSite] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const [quickEnquiryOpen, setQuickEnquiryOpen] = useState(false);
  const [quickEnquiryDefaultProduct, setQuickEnquiryDefaultProduct] = useState('');

  const [whatsAppPrompt, setWhatsAppPrompt] = useState<WhatsAppPromptState>({
    open: false,
    message: '',
    contextLabel: '',
  });

  const refreshSiteData = useCallback(async () => {
    try {
      const [loadedSettings, loadedProducts] = await Promise.all([
        fetchSiteSettings(),
        fetchPublicProducts(),
      ]);
      setSettings(loadedSettings);
      setProducts(loadedProducts);
      initializeTrackingScripts(loadedSettings);
    } finally {
      setLoadingSite(false);
    }
  }, []);

  useEffect(() => {
    captureAttributionFromUrl();
    void refreshSiteData();
  }, [refreshSiteData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminOk = await checkIsAdminUser(currentUser);
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const openQuickEnquiry = useCallback((defaultProduct = '') => {
    setQuickEnquiryDefaultProduct(defaultProduct);
    setQuickEnquiryOpen(true);
  }, []);

  const closeQuickEnquiry = useCallback(() => {
    setQuickEnquiryOpen(false);
  }, []);

  const closeWhatsAppPrompt = useCallback(() => {
    setWhatsAppPrompt((prev) => ({ ...prev, open: false }));
  }, []);

  const getWhatsAppHref = useCallback(
    (message: string): string | null => {
      const digits = formatWhatsAppDigits(settings.whatsappNumber);
      if (digits.length < 10) return null;
      return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    },
    [settings.whatsappNumber]
  );

  const handleWhatsAppAction = useCallback(
    (message: string, contextLabel: string) => {
      trackEvent('whatsapp_clicked', { location: contextLabel });
      const href = getWhatsAppHref(message);
      if (!href) {
        setWhatsAppPrompt({ open: true, message, contextLabel });
      }
    },
    [getWhatsAppHref]
  );

  return (
    <SiteContext.Provider
      value={{
        settings,
        products,
        loadingSite,
        refreshSiteData,
        user,
        isAdmin,
        authReady,
        quickEnquiryOpen,
        quickEnquiryDefaultProduct,
        openQuickEnquiry,
        closeQuickEnquiry,
        whatsAppPrompt,
        closeWhatsAppPrompt,
        getWhatsAppHref,
        handleWhatsAppAction,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within SiteProvider');
  }
  return ctx;
}
