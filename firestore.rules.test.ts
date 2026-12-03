/**
 * PACKORA Firestore Security Rules Test Suite Specification
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 * Run with Firebase Emulator Suite + @firebase/rules-unit-testing when testing locally.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated list on enquiries must fail (PII isolation)',
    operation: 'list',
    path: '/enquiries',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Non-admin get on single enquiry must fail (PII isolation)',
    operation: 'get',
    path: '/enquiries/enq_1001',
    auth: { uid: 'user_random', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Status spoofing on public enquiry create must fail',
    operation: 'create',
    path: '/enquiries/enq_spoof',
    auth: null,
    payload: { status: 'Confirmed', internalNotes: 'Auto approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Shadow field injection on enquiry create must fail',
    operation: 'create',
    path: '/enquiries/enq_shadow',
    auth: null,
    payload: { isApproved: true, discount: 99 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Client timestamp forgery on enquiry create must fail',
    operation: 'create',
    path: '/enquiries/enq_time',
    auth: null,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Invalid document ID characters/length must fail',
    operation: 'create',
    path: '/enquiries/../../bad$id',
    auth: null,
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Attachment list exceeding 5 items must fail',
    operation: 'create',
    path: '/enquiries/enq_flood',
    auth: null,
    payload: { attachments: Array(12).fill({ name: 'a.pdf', size: 10, mimeType: 'application/pdf', previewDataUrl: '' }) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Unverified admin email spoof must fail',
    operation: 'list',
    path: '/enquiries',
    auth: { uid: 'spoof_uid', email: 'Nzaveri371@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Self-privilege escalation into admins collection must fail',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Unfiltered product list exposing hidden products must fail',
    operation: 'list',
    path: '/products',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Invalid status enum or immutable createdAt update must fail',
    operation: 'update',
    path: '/enquiries/enq_1001',
    auth: { uid: 'admin_uid', email: 'Nzaveri371@gmail.com', email_verified: true },
    payload: { status: 'INVALID_STATUS' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Non-admin write to settings/site must fail',
    operation: 'update',
    path: '/settings/site',
    auth: { uid: 'user_random', email: 'visitor@example.com', email_verified: true },
    payload: { heroHeadline: 'Hacked' },
    expected: 'PERMISSION_DENIED',
  },
];
