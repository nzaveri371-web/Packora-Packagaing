# PACKORA Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation (`enquiries`)**: Customer contact information (`fullName`, `mobile`, `whatsapp`, `email`, `city`, `state`, `pincode`) must never be readable (`get` or `list`) by unauthenticated visitors or non-admin authenticated users.
2. **Controlled Public Lead Intake**: Any visitor may submit a new enquiry (`create` on `/enquiries/{enquiryId}`), strictly validated against `isValidEnquiry()`, with `status == 'New'`, `internalNotes == ''`, server timestamp enforcement (`createdAt == request.time`, `updatedAt == request.time`), and bounded string/array sizes.
3. **Immutable Audit Fields**: `createdAt`, `referenceId`, and `enquiryType` cannot be altered after creation.
4. **Admin Authorization**: Only verified bootstrapped admin (`Nzaveri371@gmail.com` with `email_verified == true`) or verified users explicitly listed in `/admins/{uid}` may manage enquiries, products, or site settings. Self-assignment to `/admins/{uid}` is strictly prohibited.
5. **Public Catalog Visibility**: Public `list` queries on `/products` must filter `isVisible == true`; hidden draft products are accessible only to admins.
6. **Site Configuration Integrity**: Only `/settings/site` may be read publicly; listing `/settings` is denied; writes require admin status and full schema validation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **PII Scraping Attack**: Unauthenticated or non-admin user runs `getDocs(collection(db, 'enquiries'))` -> MUST return `PERMISSION_DENIED`.
2. **Single-Doc PII Snooping**: Authenticated non-admin user calls `getDoc(doc(db, 'enquiries', validId))` -> MUST return `PERMISSION_DENIED`.
3. **Status Spoofing on Create**: Visitor creates enquiry with `status: 'Confirmed'` -> MUST return `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create**: Visitor creates enquiry with extra field `isApproved: true` -> MUST return `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Visitor creates enquiry with backdated client `createdAt` instead of `serverTimestamp()` -> MUST return `PERMISSION_DENIED`.
6. **Resource Exhaustion (ID Poisoning)**: Visitor creates enquiry with a 500-character document ID containing special characters -> MUST return `PERMISSION_DENIED`.
7. **Unbounded Attachment Flood**: Visitor submits 12 attachments (exceeding max 5) -> MUST return `PERMISSION_DENIED`.
8. **Email Spoofing Attack**: User with `email == 'Nzaveri371@gmail.com'` and `email_verified == false` attempts to read `/enquiries` -> MUST return `PERMISSION_DENIED`.
9. **Self-Privilege Escalation**: Regular signed-in user tries to create `/admins/{theirUid}` -> MUST return `PERMISSION_DENIED`.
10. **Hidden Product Leak**: Unauthenticated user queries `/products` without `where('isVisible', '==', true)` -> MUST return `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: Admin updates enquiry `status` to an invalid string `'FREE_BOXES'` or mutates `createdAt` -> MUST return `PERMISSION_DENIED`.
12. **Unauthorized Site Defacement**: Signed-in non-admin attempts to update `/settings/site` -> MUST return `PERMISSION_DENIED`.
