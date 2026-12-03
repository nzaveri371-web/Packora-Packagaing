export type EnquiryType =
  | 'quote_wizard'
  | 'corrugated_product'
  | 'mono_carton_product'
  | 'custom_packaging'
  | 'bulk_procurement'
  | 'quick_enquiry'
  | 'contact';

export type LeadSource =
  | 'Google Organic'
  | 'Google Ads'
  | 'Meta Ads'
  | 'Instagram'
  | 'Direct'
  | 'Referral'
  | 'WhatsApp'
  | 'Other';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Requirement Received'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Confirmed'
  | 'Closed'
  | 'Lost';

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Requirement Received',
  'Quotation Sent',
  'Negotiation',
  'Confirmed',
  'Closed',
  'Lost',
];

export const LEAD_SOURCES: LeadSource[] = [
  'Google Organic',
  'Google Ads',
  'Meta Ads',
  'Instagram',
  'Direct',
  'Referral',
  'WhatsApp',
  'Other',
];

export interface EnquirySpecifications {
  length?: string;
  width?: string;
  height?: string;
  unit?: string;
  ply?: string;
  flute?: string;
  boardGsm?: string;
  printing?: string;
  boxStyle?: string;
  finishing?: string;
  lamination?: string;
  specialFeatures?: string;
  deliveryLocation?: string;
  monthlyVolume?: string;
}

export interface AttachmentItem {
  name: string;
  size: number;
  mimeType: string;
  previewDataUrl: string;
}

export interface EnquiryRecord {
  id: string;
  referenceId: string;
  enquiryType: EnquiryType;
  category: string;
  productType: string;
  quantity: string;
  fullName: string;
  businessName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  city: string;
  state: string;
  pincode: string;
  additionalNotes: string;
  specifications: EnquirySpecifications;
  attachments: AttachmentItem[];
  leadSource: LeadSource;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface EnquiryInput {
  enquiryType: EnquiryType;
  category: string;
  productType: string;
  quantity: string;
  fullName: string;
  businessName?: string;
  mobile: string;
  whatsapp?: string;
  email?: string;
  city?: string;
  state?: string;
  pincode?: string;
  additionalNotes?: string;
  specifications?: EnquirySpecifications;
  attachments?: AttachmentItem[];
}

export type ProductCategory = 'corrugated' | 'mono_carton';

export interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  specifications: string;
  applications: string;
  imageUrl: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
}

export interface SiteSettings {
  heroHeadline: string;
  heroSubheadline: string;
  heroSupportingText: string;
  aboutHeadline: string;
  aboutStory: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  whatsappNumber: string;
  instagramUrl: string;
  linkedinUrl: string;
  businessHours: string;
  ga4Id: string;
  gtmId: string;
  metaPixelId: string;
  googleAdsId: string;
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
}

export interface ThankYouSummary {
  referenceId: string;
  category: string;
  productType: string;
  quantity: string;
  fullName: string;
  businessName: string;
  city: string;
  state: string;
  enquiryType: EnquiryType;
}
