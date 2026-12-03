import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Box,
  Check,
  Download,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { PACKORA_IMAGES } from '../data/defaults';
import { useSite } from '../context/SiteContext';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  deleteEnquiryAdmin,
  deleteProductAdmin,
  fetchAllProductsAdmin,
  fetchEnquiriesAdmin,
  saveProductAdmin,
  saveSiteSettings,
  seedDefaultProductsToFirestore,
  signInAdminWithGoogle,
  signOutAdmin,
  updateEnquiryAdmin,
} from '../lib/firebase';
import { useSEO } from '../lib/seo';
import { PackoraLogo } from '../components/Layout';
import {
  ENQUIRY_STATUSES,
  LEAD_SOURCES,
  type EnquiryRecord,
  type EnquiryStatus,
  type LeadSource,
  type ProductItem,
  type SiteSettings,
} from '../types/packora';

type AdminTab = 'overview' | 'leads' | 'products' | 'content' | 'sources';

function formatDate(d: Date | null): string {
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function escapeCsvCell(val: string | number | undefined | null): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const IMAGE_PRESETS = [
  { label: 'Hero Packaging Suite', url: PACKORA_IMAGES.hero },
  { label: 'Corrugated Boxes Stack', url: PACKORA_IMAGES.corrugated },
  { label: 'Luxury Mono Cartons', url: PACKORA_IMAGES.monoCartons },
  { label: 'Perfume & Cosmetic Boxes', url: PACKORA_IMAGES.perfumeCosmetic },
  { label: 'Ecommerce Mailer Box', url: PACKORA_IMAGES.ecommerceMailer },
  { label: 'Food, Pharma & Master Carton', url: PACKORA_IMAGES.foodRetail },
];

export function AdminDashboardPage() {
  const { user, isAdmin, authReady, settings, refreshSiteData } = useSite();

  useSEO({
    title: 'Admin Dashboard – PACKORA',
    description: 'Secure PACKORA lead management, product catalog, and website content administration.',
    path: '/admin',
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Leads State
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [leadSourceFilter, setLeadSourceFilter] = useState<'All' | LeadSource>('All');
  const [leadSort, setLeadSort] = useState<'newest' | 'oldest' | 'name' | 'status'>('newest');
  const [selectedLead, setSelectedLead] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New');
  const [editNotes, setEditNotes] = useState('');
  const [savingLead, setSavingLead] = useState(false);

  // Products State
  const [adminProducts, setAdminProducts] = useState<ProductItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [seedingProducts, setSeedingProducts] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Content / Settings State
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingLeads(true);
    setLoadingProducts(true);
    try {
      const [fetchedLeads, fetchedProds] = await Promise.all([
        fetchEnquiriesAdmin(),
        fetchAllProductsAdmin(),
      ]);
      setEnquiries(fetchedLeads);
      setAdminProducts(fetchedProds);
    } catch (err) {
      console.error(err);
      showToast('Error loading Firestore records. Check console for details.');
    } finally {
      setLoadingLeads(false);
      setLoadingProducts(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      console.error(err);
      setAuthError('Google sign-in was cancelled or failed. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  // KPI Metrics
  const kpis = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'New').length;
    const pendingQuotation = enquiries.filter((e) =>
      ['New', 'Contacted', 'Requirement Received'].includes(e.status)
    ).length;
    const quoted = enquiries.filter((e) =>
      ['Quotation Sent', 'Negotiation'].includes(e.status)
    ).length;
    const confirmed = enquiries.filter((e) => e.status === 'Confirmed').length;
    const closed = enquiries.filter((e) => ['Closed', 'Lost'].includes(e.status)).length;
    return { total, newCount, pendingQuotation, quoted, confirmed, closed };
  }, [enquiries]);

  // Filtered & Sorted Leads
  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    const list = enquiries.filter((lead) => {
      const statusOk = leadStatusFilter === 'All' || lead.status === leadStatusFilter;
      const sourceOk = leadSourceFilter === 'All' || lead.leadSource === leadSourceFilter;
      const queryOk =
        !q ||
        lead.referenceId.toLowerCase().includes(q) ||
        lead.fullName.toLowerCase().includes(q) ||
        lead.businessName.toLowerCase().includes(q) ||
        lead.mobile.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.productType.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q);
      return statusOk && sourceOk && queryOk;
    });

    return [...list].sort((a, b) => {
      if (leadSort === 'oldest') {
        return (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0);
      }
      if (leadSort === 'name') {
        return a.fullName.localeCompare(b.fullName);
      }
      if (leadSort === 'status') {
        return a.status.localeCompare(b.status);
      }
      return (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);
    });
  }, [enquiries, leadSearch, leadStatusFilter, leadSourceFilter, leadSort]);

  // Lead Source Breakdown
  const sourceStats = useMemo(() => {
    const counts = new Map<LeadSource, number>();
    LEAD_SOURCES.forEach((s) => counts.set(s, 0));
    enquiries.forEach((e) => {
      counts.set(e.leadSource, (counts.get(e.leadSource) ?? 0) + 1);
    });
    return LEAD_SOURCES.map((source) => ({
      source,
      count: counts.get(source) ?? 0,
      pct: enquiries.length > 0 ? Math.round(((counts.get(source) ?? 0) / enquiries.length) * 100) : 0,
    }));
  }, [enquiries]);

  const utmCampaignRows = useMemo(() => {
    const map = new Map<string, { source: string; medium: string; campaign: string; count: number }>();
    enquiries.forEach((e) => {
      if (!e.utmSource && !e.utmMedium && !e.utmCampaign) return;
      const key = `${e.utmSource}|${e.utmMedium}|${e.utmCampaign}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          source: e.utmSource || '—',
          medium: e.utmMedium || '—',
          campaign: e.utmCampaign || '—',
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [enquiries]);

  const handleOpenLead = (lead: EnquiryRecord) => {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.internalNotes);
  };

  const handleSaveLead = async () => {
    if (!selectedLead) return;
    setSavingLead(true);
    try {
      await updateEnquiryAdmin(selectedLead.id, editStatus, editNotes);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selectedLead.id
            ? { ...item, status: editStatus, internalNotes: editNotes }
            : item
        )
      );
      setSelectedLead((prev) =>
        prev ? { ...prev, status: editStatus, internalNotes: editNotes } : null
      );
      showToast(`Updated ${selectedLead.referenceId} to "${editStatus}".`);
    } catch (err) {
      console.error(err);
      showToast('Failed to update enquiry.');
    } finally {
      setSavingLead(false);
    }
  };

  const handleDeleteLead = async (enquiryId: string, refId: string) => {
    try {
      await deleteEnquiryAdmin(enquiryId);
      setEnquiries((prev) => prev.filter((item) => item.id !== enquiryId));
      setSelectedLead(null);
      showToast(`Deleted enquiry ${refId}.`);
    } catch (err) {
      console.error(err);
      showToast('Failed to delete enquiry.');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Enquiry ID',
      'Date',
      'Status',
      'Full Name',
      'Company',
      'Mobile',
      'WhatsApp',
      'Email',
      'City',
      'State',
      'Category',
      'Product Type',
      'Quantity',
      'Lead Source',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'Additional Notes',
      'Internal Notes',
    ];
    const rows = filteredLeads.map((l) =>
      [
        l.referenceId,
        formatDate(l.createdAt),
        l.status,
        l.fullName,
        l.businessName,
        l.mobile,
        l.whatsapp,
        l.email,
        l.city,
        l.state,
        l.category,
        l.productType,
        l.quantity,
        l.leadSource,
        l.utmSource,
        l.utmMedium,
        l.utmCampaign,
        l.additionalNotes,
        l.internalNotes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packora-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredLeads.length} enquiries to CSV.`);
  };

  // Product CRUD Handlers
  const handleSeedProducts = async () => {
    setSeedingProducts(true);
    try {
      await seedDefaultProductsToFirestore();
      const loaded = await fetchAllProductsAdmin();
      setAdminProducts(loaded);
      await refreshSiteData();
      showToast('Synced default packaging catalog to Firestore.');
    } catch (err) {
      console.error(err);
      showToast('Could not sync default catalog.');
    } finally {
      setSeedingProducts(false);
    }
  };

  const openNewProductModal = () => {
    setIsNewProduct(true);
    setEditingProduct({
      id: '',
      name: '',
      slug: '',
      category: 'corrugated',
      shortDescription: '',
      description: '',
      specifications: '',
      applications: '',
      imageUrl: PACKORA_IMAGES.corrugated,
      isVisible: true,
      sortOrder: adminProducts.length + 1,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const slug =
        editingProduct.slug.trim() ||
        editingProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      await saveProductAdmin({ ...editingProduct, slug }, isNewProduct);
      const updated = await fetchAllProductsAdmin();
      setAdminProducts(updated);
      await refreshSiteData();
      setEditingProduct(null);
      showToast(isNewProduct ? 'Product added to catalog.' : 'Product updated.');
    } catch (err) {
      console.error(err);
      showToast('Could not save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductVisibility = async (prod: ProductItem) => {
    try {
      await saveProductAdmin({ ...prod, isVisible: !prod.isVisible }, false);
      setAdminProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, isVisible: !p.isVisible } : p))
      );
      await refreshSiteData();
      showToast(`${prod.name} is now ${!prod.isVisible ? 'visible' : 'hidden'}.`);
    } catch (err) {
      console.error(err);
      showToast('Could not update visibility.');
    }
  };

  const handleDeleteProduct = async (prod: ProductItem) => {
    try {
      await deleteProductAdmin(prod.id);
      setAdminProducts((prev) => prev.filter((p) => p.id !== prod.id));
      await refreshSiteData();
      showToast(`Deleted "${prod.name}".`);
    } catch (err) {
      console.error(err);
      showToast('Could not delete product.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSiteSettings(draftSettings);
      await refreshSiteData();
      showToast('Website content and settings saved to Firestore.');
    } catch (err) {
      console.error(err);
      showToast('Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  // Auth Gate States
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <p className="text-sm text-[#5C615A]">Verifying authentication...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E5E1D8] rounded-xl p-8">
          <div className="mb-6">
            <PackoraLogo />
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#F7F5EF] border border-[#E5E1D8] flex items-center justify-center text-[#202522] mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-[#202522]">Admin Dashboard Sign In</h1>
          <p className="text-sm text-[#5C615A] mt-2 leading-relaxed">
            Sign in with your authorized PACKORA Google account to manage customer enquiries, products, WhatsApp settings, and website content.
          </p>

          {authError && (
            <p className="mt-4 text-xs font-semibold text-red-700" role="alert">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {signingIn ? 'Opening Google Sign-In...' : 'Sign In with Google'}
          </button>

          <div className="mt-6 pt-5 border-t border-[#EFECE5] text-center">
            <Link to="/" className="text-xs font-semibold text-[#5C615A] hover:text-[#202522]">
              ← Return to PACKORA Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E5E1D8] rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#202522]">Administrator Access Required</h1>
          <p className="text-sm text-[#5C615A] mt-2 leading-relaxed">
            You are signed in as <span className="font-semibold text-[#202522]">{user.email}</span>, which is not authorized for PACKORA administrative access. Server-side Firestore rules enforce this restriction.
          </p>
          <p className="text-xs text-[#5C615A] mt-3">
            Authorized owner account: <span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="px-4 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold cursor-pointer"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-4 py-2.5 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522]"
            >
              Return to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'leads', label: `Lead Management (${enquiries.length})`, icon: Inbox },
    { id: 'products', label: 'Products', icon: Box },
    { id: 'content', label: 'Website Content', icon: Globe },
    { id: 'sources', label: 'Lead Sources', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#30332F] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E1D8] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/" aria-label="PACKORA Website" className="shrink-0">
            <PackoraLogo />
          </Link>
          <span className="hidden sm:inline text-xs text-[#5C615A] border-l border-[#E5E1D8] pl-4 truncate">
            Admin Workspace
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] hover:border-[#202522] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <Link
            to="/"
            className="hidden sm:inline-flex items-center px-3 py-2 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] hover:border-[#202522]"
          >
            View Site
          </Link>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Admin Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg bg-[#202522] text-white text-xs font-semibold shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-[#899B83]" />
          {toast}
        </div>
      )}

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-[#E5E1D8] rounded-xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#202522] text-white'
                      : 'text-[#5C615A] hover:bg-[#F7F5EF] hover:text-[#202522]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-4 bg-[#F7F5EF] border border-[#E5E1D8] rounded-xl p-4 text-xs text-[#5C615A] space-y-1.5">
            <p className="font-semibold text-[#202522]">Signed In As</p>
            <p className="truncate font-mono text-[11px]">{user.email}</p>
          </div>
        </aside>

        {/* Main Workspace Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* MODULE A: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#202522]">Business Overview</h1>
                <p className="text-xs text-[#5C615A] mt-1">
                  Live quotation pipeline and enquiry summary from Firestore.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Total Enquiries', value: kpis.total },
                  { label: 'New Enquiries', value: kpis.newCount },
                  { label: 'Pending Quotations', value: kpis.pendingQuotation },
                  { label: 'Quoted Enquiries', value: kpis.quoted },
                  { label: 'Confirmed Orders', value: kpis.confirmed },
                  { label: 'Closed / Lost', value: kpis.closed },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-[#E5E1D8] rounded-xl p-5"
                  >
                    <p className="text-xs text-[#5C615A] font-medium">{stat.label}</p>
                    <p className="mt-2 text-3xl font-extrabold text-[#202522] font-mono tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recent Enquiries */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#202522]">Recent Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className="text-xs font-semibold text-[#202522] underline underline-offset-2 cursor-pointer"
                  >
                    Manage All Leads
                  </button>
                </div>

                {loadingLeads ? (
                  <p className="text-sm text-[#5C615A] py-4">Loading enquiries...</p>
                ) : enquiries.length === 0 ? (
                  <p className="text-sm text-[#5C615A] py-4">
                    No enquiries submitted yet. Submissions from the Quote Wizard, product pages, and Quick Enquiry drawer will appear here immediately.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFECE5]">
                    {enquiries.slice(0, 6).map((lead) => (
                      <div
                        key={lead.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#5C615A]">
                            <span className="font-mono font-semibold text-[#202522] tabular-nums">
                              {lead.referenceId}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(lead.createdAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{lead.status}</span>
                          </div>
                          <p className="font-semibold text-[#202522] mt-0.5">
                            {lead.fullName}
                            {lead.businessName ? ` — ${lead.businessName}` : ''}
                          </p>
                          <p className="text-xs text-[#5C615A]">
                            {lead.category} · {lead.productType} · Qty: {lead.quantity}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('leads');
                            handleOpenLead(lead);
                          }}
                          className="px-3.5 py-2 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] hover:border-[#202522] cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE B: LEAD MANAGEMENT */}
          {activeTab === 'leads' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#202522]">Lead Management</h1>
                  <p className="text-xs text-[#5C615A] mt-1">
                    Search, filter, update quotation stages, add internal notes, and export enquiries.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredLeads.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV ({filteredLeads.length})
                </button>
              </div>

              {/* Controls */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#5C615A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search ID, name, phone..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value as 'All' | EnquiryStatus)}
                  aria-label="Filter by status"
                  className="px-3 py-2 text-xs bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                >
                  <option value="All">All Statuses</option>
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select
                  value={leadSourceFilter}
                  onChange={(e) => setLeadSourceFilter(e.target.value as 'All' | LeadSource)}
                  aria-label="Filter by lead source"
                  className="px-3 py-2 text-xs bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                >
                  <option value="All">All Lead Sources</option>
                  {LEAD_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
                <select
                  value={leadSort}
                  onChange={(e) => setLeadSort(e.target.value as typeof leadSort)}
                  aria-label="Sort enquiries"
                  className="px-3 py-2 text-xs bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Customer Name (A–Z)</option>
                  <option value="status">Status</option>
                </select>
              </div>

              {/* Leads Table */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden">
                {loadingLeads ? (
                  <p className="p-8 text-sm text-[#5C615A]">Loading leads...</p>
                ) : filteredLeads.length === 0 ? (
                  <p className="p-8 text-sm text-[#5C615A] text-center">
                    No matching enquiries found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[780px]">
                      <thead>
                        <tr className="bg-[#F7F5EF] border-b border-[#E5E1D8] text-[11px] uppercase tracking-wider text-[#5C615A]">
                          <th className="py-3 px-4 font-semibold">Enquiry ID / Date</th>
                          <th className="py-3 px-4 font-semibold">Customer &amp; Company</th>
                          <th className="py-3 px-4 font-semibold">Contact</th>
                          <th className="py-3 px-4 font-semibold">Product &amp; Qty</th>
                          <th className="py-3 px-4 font-semibold">Source</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE5] text-xs">
                        {filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-[#FAF8F4]/80">
                            <td className="py-3.5 px-4 align-top">
                              <span className="font-mono font-semibold text-[#202522] block tabular-nums">
                                {lead.referenceId}
                              </span>
                              <span className="text-[#5C615A]">{formatDate(lead.createdAt)}</span>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <span className="font-semibold text-[#202522] block">
                                {lead.fullName}
                              </span>
                              <span className="text-[#5C615A]">
                                {lead.businessName || lead.city || '—'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <span className="font-mono text-[#202522] block tabular-nums">
                                {lead.mobile}
                              </span>
                              <span className="text-[#5C615A] truncate max-w-[160px] block">
                                {lead.email || '—'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <span className="font-semibold text-[#202522] block">
                                {lead.category}
                              </span>
                              <span className="text-[#5C615A]">
                                {lead.productType} · Qty {lead.quantity}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-top text-[#5C615A]">
                              {lead.leadSource}
                            </td>
                            <td className="py-3.5 px-4 align-top font-semibold text-[#202522]">
                              {lead.status}
                            </td>
                            <td className="py-3.5 px-4 align-top text-right">
                              <button
                                type="button"
                                onClick={() => handleOpenLead(lead)}
                                className="px-3 py-1.5 rounded-lg border border-[#DCD7CC] font-semibold text-[#202522] hover:border-[#202522] cursor-pointer"
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE C: PRODUCT MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-[#202522]">Product Management</h1>
                  <p className="text-xs text-[#5C615A] mt-1">
                    Add, edit, reorder, or toggle visibility of Corrugated Boxes and Mono Cartons shown on the website.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {adminProducts.length === 0 && (
                    <button
                      type="button"
                      disabled={seedingProducts}
                      onClick={handleSeedProducts}
                      className="px-4 py-2.5 rounded-lg border border-[#202522] text-xs font-semibold text-[#202522] hover:bg-[#F7F5EF] cursor-pointer"
                    >
                      {seedingProducts ? 'Syncing...' : 'Sync Default Catalog (18 Items)'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openNewProductModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Product
                  </button>
                </div>
              </div>

              {loadingProducts ? (
                <p className="text-sm text-[#5C615A]">Loading catalog...</p>
              ) : adminProducts.length === 0 ? (
                <div className="bg-white border border-[#E5E1D8] rounded-xl p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-[#202522]">
                    No custom products stored in Firestore yet.
                  </p>
                  <p className="text-xs text-[#5C615A] max-w-md mx-auto">
                    The storefront is currently displaying the built-in 18 default packaging categories. Click &ldquo;Sync Default Catalog&rdquo; above to import them into Firestore for live editing, or add a new product directly.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {adminProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white border border-[#E5E1D8] rounded-xl p-4 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] text-[#5C615A] mb-1">
                          <span>{prod.category === 'corrugated' ? 'Corrugated' : 'Mono Carton'}</span>
                          <span aria-hidden="true">·</span>
                          <span className={prod.isVisible ? 'text-[#6D7F67] font-semibold' : 'text-red-700 font-semibold'}>
                            {prod.isVisible ? 'Visible' : 'Hidden'}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#202522] truncate">{prod.name}</h3>
                        <p className="text-xs text-[#5C615A] line-clamp-2 mt-1">
                          {prod.shortDescription}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleProductVisibility(prod)}
                          title={prod.isVisible ? 'Hide product' : 'Show product'}
                          className="p-2 rounded-lg border border-[#E5E1D8] text-[#5C615A] hover:text-[#202522] cursor-pointer"
                        >
                          {prod.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewProduct(false);
                            setEditingProduct(prod);
                          }}
                          className="px-3 py-2 rounded-lg border border-[#E5E1D8] text-xs font-semibold text-[#202522] hover:border-[#202522] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(prod)}
                          title="Delete product"
                          className="p-2 rounded-lg border border-[#E5E1D8] text-[#5C615A] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODULE D: WEBSITE CONTENT & SETTINGS */}
          {activeTab === 'content' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-[#202522]">Website Content &amp; Settings</h1>
                  <p className="text-xs text-[#5C615A] mt-1">
                    Changes save to Firestore and update live across the PACKORA website.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingSettings ? 'Saving...' : 'Save All Changes'}
                </button>
              </div>

              {/* Contact & WhatsApp */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#202522]">
                  Business Contact, WhatsApp &amp; Social Links
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      WhatsApp Business Number (with country code, e.g., 9198XXXXXXXX)
                    </label>
                    <input
                      type="text"
                      value={draftSettings.whatsappNumber}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                      }
                      placeholder="Leave blank until live number is ready"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Business Phone (Click-to-Call)
                    </label>
                    <input
                      type="text"
                      value={draftSettings.contactPhone}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, contactPhone: e.target.value })
                      }
                      placeholder="+91 ..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Business Email
                    </label>
                    <input
                      type="email"
                      value={draftSettings.contactEmail}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, contactEmail: e.target.value })
                      }
                      placeholder="sales@packora.in"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Business Hours
                    </label>
                    <input
                      type="text"
                      value={draftSettings.businessHours}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, businessHours: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Office / Location Display Text
                    </label>
                    <input
                      type="text"
                      value={draftSettings.contactAddress}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, contactAddress: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={draftSettings.instagramUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })
                      }
                      placeholder="https://instagram.com/..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={draftSettings.linkedinUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, linkedinUrl: e.target.value })
                      }
                      placeholder="https://linkedin.com/company/..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Homepage & About Copy */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#202522]">Homepage &amp; About Us Copy</h2>
                <div>
                  <label className="block text-xs font-semibold text-[#202522] mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={draftSettings.heroHeadline}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, heroHeadline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#202522] mb-1">
                    Hero Subheadline
                  </label>
                  <textarea
                    rows={2}
                    value={draftSettings.heroSubheadline}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, heroSubheadline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#202522] mb-1">
                    Hero Supporting Text
                  </label>
                  <textarea
                    rows={2}
                    value={draftSettings.heroSupportingText}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, heroSupportingText: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#202522] mb-1">
                    About Us Headline
                  </label>
                  <input
                    type="text"
                    value={draftSettings.aboutHeadline}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, aboutHeadline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#202522] mb-1">
                    About Us Story (separate paragraphs with blank lines)
                  </label>
                  <textarea
                    rows={5}
                    value={draftSettings.aboutStory}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, aboutStory: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
              </div>

              {/* Digital Marketing Tracking IDs */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#202522]">
                  Digital Marketing &amp; Analytics IDs
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Google Analytics 4 (GA4) Measurement ID
                    </label>
                    <input
                      type="text"
                      value={draftSettings.ga4Id}
                      onChange={(e) => setDraftSettings({ ...draftSettings, ga4Id: e.target.value })}
                      placeholder="G-XXXXXXXXXX"
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Google Tag Manager (GTM) Container ID
                    </label>
                    <input
                      type="text"
                      value={draftSettings.gtmId}
                      onChange={(e) => setDraftSettings({ ...draftSettings, gtmId: e.target.value })}
                      placeholder="GTM-XXXXXXX"
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Meta Pixel ID
                    </label>
                    <input
                      type="text"
                      value={draftSettings.metaPixelId}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, metaPixelId: e.target.value })
                      }
                      placeholder="123456789012345"
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202522] mb-1">
                      Google Ads Conversion ID
                    </label>
                    <input
                      type="text"
                      value={draftSettings.googleAdsId}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, googleAdsId: e.target.value })
                      }
                      placeholder="AW-XXXXXXXXX"
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Optional Verified Testimonials */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#202522]">
                      Client Testimonials (Hidden Until Added)
                    </h2>
                    <p className="text-xs text-[#5C615A]">
                      The testimonials section remains completely hidden on the homepage until real client reviews are added here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSettings({
                        ...draftSettings,
                        testimonials: [
                          ...draftSettings.testimonials,
                          {
                            id: `test-${Date.now()}`,
                            name: '',
                            role: '',
                            company: '',
                            quote: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Real Testimonial
                  </button>
                </div>

                {draftSettings.testimonials.map((t, idx) => (
                  <div
                    key={t.id}
                    className="p-4 bg-[#FAF8F4] border border-[#E5E1D8] rounded-lg space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Client Name"
                        value={t.name}
                        onChange={(e) => {
                          const next = [...draftSettings.testimonials];
                          next[idx] = { ...t, name: e.target.value };
                          setDraftSettings({ ...draftSettings, testimonials: next });
                        }}
                        className="px-3 py-2 text-xs bg-white border border-[#DCD7CC] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Role (e.g., Founder)"
                        value={t.role}
                        onChange={(e) => {
                          const next = [...draftSettings.testimonials];
                          next[idx] = { ...t, role: e.target.value };
                          setDraftSettings({ ...draftSettings, testimonials: next });
                        }}
                        className="px-3 py-2 text-xs bg-white border border-[#DCD7CC] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={t.company}
                        onChange={(e) => {
                          const next = [...draftSettings.testimonials];
                          next[idx] = { ...t, company: e.target.value };
                          setDraftSettings({ ...draftSettings, testimonials: next });
                        }}
                        className="px-3 py-2 text-xs bg-white border border-[#DCD7CC] rounded-lg"
                      />
                    </div>
                    <div className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        placeholder="Client quote..."
                        value={t.quote}
                        onChange={(e) => {
                          const next = [...draftSettings.testimonials];
                          next[idx] = { ...t, quote: e.target.value };
                          setDraftSettings({ ...draftSettings, testimonials: next });
                        }}
                        className="flex-1 px-3 py-2 text-xs bg-white border border-[#DCD7CC] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings({
                            ...draftSettings,
                            testimonials: draftSettings.testimonials.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-[#5C615A] hover:text-red-700 cursor-pointer"
                        aria-label="Remove testimonial"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* FAQ Manager */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#202522]">
                    FAQ Management ({draftSettings.faqs.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSettings({
                        ...draftSettings,
                        faqs: [
                          ...draftSettings.faqs,
                          {
                            id: `faq-${Date.now()}`,
                            category: 'General',
                            question: '',
                            answer: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add FAQ
                  </button>
                </div>

                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {draftSettings.faqs.map((faq, idx) => (
                    <div
                      key={faq.id}
                      className="p-4 bg-[#FAF8F4] border border-[#E5E1D8] rounded-lg space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={faq.category}
                          onChange={(e) => {
                            const next = [...draftSettings.faqs];
                            next[idx] = { ...faq, category: e.target.value };
                            setDraftSettings({ ...draftSettings, faqs: next });
                          }}
                          placeholder="Category"
                          className="w-36 px-2.5 py-1.5 text-xs bg-white border border-[#DCD7CC] rounded-lg"
                        />
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...draftSettings.faqs];
                            next[idx] = { ...faq, question: e.target.value };
                            setDraftSettings({ ...draftSettings, faqs: next });
                          }}
                          placeholder="Question"
                          className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#DCD7CC] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSettings({
                              ...draftSettings,
                              faqs: draftSettings.faqs.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-[#5C615A] hover:text-red-700 cursor-pointer"
                          aria-label="Delete FAQ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...draftSettings.faqs];
                          next[idx] = { ...faq, answer: e.target.value };
                          setDraftSettings({ ...draftSettings, faqs: next });
                        }}
                        placeholder="Answer"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD7CC] rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* MODULE E: LEAD SOURCES & UTM ATTRIBUTION */}
          {activeTab === 'sources' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#202522]">Lead Source Tracking</h1>
                <p className="text-xs text-[#5C615A] mt-1">
                  Automatic referrer classification and UTM campaign attribution recorded on every incoming enquiry.
                </p>
              </div>

              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#202522]">Enquiries by Channel</h2>
                <div className="space-y-3.5">
                  {sourceStats.map((row) => (
                    <div key={row.source} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#202522]">{row.source}</span>
                        <span className="font-mono text-[#5C615A] tabular-nums">
                          {row.count} ({row.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#F2EFE8] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#202522]"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#E5E1D8] rounded-xl p-6">
                <h2 className="text-base font-bold text-[#202522] mb-3">
                  Captured UTM Campaigns
                </h2>
                {utmCampaignRows.length === 0 ? (
                  <p className="text-xs text-[#5C615A]">
                    No UTM-tagged enquiries recorded yet. Visitors arriving via Google Ads, Meta Ads, or tagged links (`?utm_source=...&utm_medium=...&utm_campaign=...`) will automatically appear here.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#E5E1D8] text-[#5C615A]">
                          <th className="py-2.5 pr-4">utm_source</th>
                          <th className="py-2.5 pr-4">utm_medium</th>
                          <th className="py-2.5 pr-4">utm_campaign</th>
                          <th className="py-2.5 text-right">Enquiries</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE5]">
                        {utmCampaignRows.map((r, i) => (
                          <tr key={i}>
                            <td className="py-2.5 pr-4 font-mono">{r.source}</td>
                            <td className="py-2.5 pr-4 font-mono">{r.medium}</td>
                            <td className="py-2.5 pr-4 font-mono">{r.campaign}</td>
                            <td className="py-2.5 text-right font-mono font-bold tabular-nums">
                              {r.count}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#202522]/45 backdrop-blur-[2px]">
          <div className="fixed inset-0" onClick={() => setSelectedLead(null)} aria-hidden="true" />
          <div className="relative z-10 w-full max-w-xl bg-white h-full overflow-y-auto border-l border-[#E5E1D8] p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E5E1D8]">
              <div>
                <p className="font-mono text-xs font-semibold text-[#6D7F67] tabular-nums">
                  {selectedLead.referenceId} · {formatDate(selectedLead.createdAt)}
                </p>
                <h2 className="text-xl font-bold text-[#202522] mt-1">
                  {selectedLead.fullName}
                  {selectedLead.businessName ? ` (${selectedLead.businessName})` : ''}
                </h2>
                <p className="text-xs text-[#5C615A] mt-0.5">
                  Source: {selectedLead.leadSource}
                  {selectedLead.utmCampaign ? ` · Campaign: ${selectedLead.utmCampaign}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-2 text-[#5C615A] hover:text-[#202522] cursor-pointer"
                aria-label="Close lead details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl p-4">
              <div>
                <span className="text-[#5C615A] block">Mobile</span>
                <span className="font-mono font-semibold text-[#202522] tabular-nums">
                  {selectedLead.mobile}
                </span>
              </div>
              <div>
                <span className="text-[#5C615A] block">WhatsApp</span>
                <span className="font-mono font-semibold text-[#202522] tabular-nums">
                  {selectedLead.whatsapp || selectedLead.mobile}
                </span>
              </div>
              <div>
                <span className="text-[#5C615A] block">Email</span>
                <span className="font-semibold text-[#202522] break-all">
                  {selectedLead.email || '—'}
                </span>
              </div>
              <div>
                <span className="text-[#5C615A] block">Location</span>
                <span className="font-semibold text-[#202522]">
                  {[selectedLead.city, selectedLead.state, selectedLead.pincode]
                    .filter(Boolean)
                    .join(', ') || '—'}
                </span>
              </div>
            </div>

            {/* Requirement & Specifications */}
            <div className="space-y-2.5 text-xs">
              <h3 className="text-sm font-bold text-[#202522]">Packaging Requirement</h3>
              <div className="border border-[#E5E1D8] rounded-xl divide-y divide-[#EFECE5]">
                <div className="p-3 flex justify-between gap-4">
                  <span className="text-[#5C615A]">Category / Type</span>
                  <span className="font-semibold text-[#202522] text-right">
                    {selectedLead.category} · {selectedLead.productType}
                  </span>
                </div>
                <div className="p-3 flex justify-between gap-4">
                  <span className="text-[#5C615A]">Quantity</span>
                  <span className="font-mono font-semibold text-[#202522] tabular-nums">
                    {selectedLead.quantity}
                  </span>
                </div>
                {Object.entries(selectedLead.specifications || {}).map(([k, v]) =>
                  v ? (
                    <div key={k} className="p-3 flex justify-between gap-4">
                      <span className="text-[#5C615A] capitalize">{k}</span>
                      <span className="text-[#202522] font-medium text-right">{v}</span>
                    </div>
                  ) : null
                )}
              </div>
              {selectedLead.additionalNotes && (
                <div className="p-3.5 bg-[#FAF8F4] border border-[#E5E1D8] rounded-lg">
                  <span className="text-[#5C615A] block font-semibold mb-1">Customer Notes</span>
                  <p className="text-[#202522] whitespace-pre-line">{selectedLead.additionalNotes}</p>
                </div>
              )}
            </div>

            {/* Attachments */}
            {selectedLead.attachments.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#202522]">
                  Attached Artwork / Reference Files ({selectedLead.attachments.length})
                </h3>
                <div className="space-y-2">
                  {selectedLead.attachments.map((att, idx) => (
                    <div
                      key={idx}
                      className="p-3 border border-[#E5E1D8] rounded-lg flex items-center gap-3"
                    >
                      {att.previewDataUrl ? (
                        <img
                          src={att.previewDataUrl}
                          alt={att.name}
                          className="w-14 h-14 object-cover rounded border border-[#E5E1D8]"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded bg-[#F7F5EF] flex items-center justify-center text-[#5C615A]">
                          <FileText className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold text-[#202522] truncate">{att.name}</p>
                        <p className="text-[#5C615A] font-mono">
                          {att.mimeType} · {(att.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status & Internal Notes Editor */}
            <div className="pt-4 border-t border-[#E5E1D8] space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Enquiry Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                >
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Internal Team Notes (Private)
                </label>
                <textarea
                  rows={4}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Supplier quote rate, follow-up date, die cost notes..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={savingLead}
                  onClick={handleSaveLead}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingLead ? 'Saving...' : 'Save Status & Notes'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteLead(selectedLead.id, selectedLead.referenceId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Enquiry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202522]/50 backdrop-blur-[2px]">
          <div
            className="fixed inset-0"
            onClick={() => setEditingProduct(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 max-w-xl w-full max-h-[90vh] overflow-y-auto bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#202522]">
                {isNewProduct ? 'Add New Product' : `Edit ${editingProduct.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 text-[#5C615A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#202522] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202522] mb-1">
                  Category *
                </label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as 'corrugated' | 'mono_carton',
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                >
                  <option value="corrugated">Corrugated Box</option>
                  <option value="mono_carton">Mono Carton</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202522] mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={editingProduct.slug}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, slug: e.target.value })
                  }
                  placeholder="auto-generated-from-name"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202522] mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.sortOrder}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, sortOrder: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202522] mb-1">
                Short Description
              </label>
              <textarea
                rows={2}
                value={editingProduct.shortDescription}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202522] mb-1">
                Specifications Summary
              </label>
              <input
                type="text"
                value={editingProduct.specifications}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, specifications: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202522] mb-1">
                Common Applications
              </label>
              <input
                type="text"
                value={editingProduct.applications}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, applications: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202522] mb-1">
                Product Image (Preset or URL)
              </label>
              <select
                value={
                  IMAGE_PRESETS.some((p) => p.url === editingProduct.imageUrl)
                    ? editingProduct.imageUrl
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) {
                    setEditingProduct({ ...editingProduct, imageUrl: e.target.value });
                  }
                }}
                className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg mb-2"
              >
                <option value="">Select a PACKORA studio photo...</option>
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={editingProduct.imageUrl}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                }
                placeholder="/src/assets/images/..."
                className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#202522] cursor-pointer">
              <input
                type="checkbox"
                checked={editingProduct.isVisible}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, isVisible: e.target.checked })
                }
              />
              Visible on public website
            </label>

            <div className="pt-3 border-t border-[#EFECE5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="px-5 py-2 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] disabled:opacity-60 cursor-pointer"
              >
                {savingProduct ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
