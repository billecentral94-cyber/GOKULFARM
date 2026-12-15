# GOKUL FARMS — Architecture & Plan

Farm-direct grape commerce: own farm in Nashik → branded 2 kg boxes → orders pooled by locality → consolidated shipment from the farm to each active city → last-mile delivery via partners. Operated remotely from Pune.

## 1. Technical architecture

```text
Customer browser / Admin browser
        │  (React + TypeScript, Tailwind, shadcn/ui, server-rendered pages)
        ▼
App server (server functions + /api/public webhooks)
  ├─ orders engine      (create order, locality counters, thresholds)
  ├─ payments module    (Razorpay order create / verify / refund, UPI reconciliation)
  ├─ shipments module   (bulk shipments, inspection, inventory)
  ├─ delivery module    (batches, assignments, events, proof of delivery)
  ├─ logistics provider layer  (interface → Manual provider now, Porter later)
  ├─ notifications outbox (queued records → WhatsApp / email senders later)
  └─ audit log writer
        ▼
Lovable Cloud (Supabase): PostgreSQL + Row Level Security, Auth, Storage
External: Razorpay · Google Maps · Porter (later) · WhatsApp/email provider (later)
```

Principles
- Money, stock and status changes happen only on the server, inside database transactions. The browser never sends a price or marks anything paid.
- An order becomes `paid` only after the server reads the payment back from Razorpay and amounts match.
- Locality status changes automatically at the threshold; dispatch always needs an admin action.
- Logistics providers implement one interface (`quote`, `book`, `track`, `cancel`, `handleWebhook`); each method may answer "not supported", which falls back to manual handling. Nothing is recorded as booked without a real provider response.
- Notifications are stored as `queued` and only marked `sent` by a real provider response.
- Secrets live in server-side secret storage, never in browser code.
- All settings the owner may change (minimum boxes per order, payment model, UPI on/off, delivery charges) live in a settings table, not in code.

## 2. Database relationship plan

```text
auth.users 1─1 profiles
auth.users 1─n user_roles (admin | staff | customer)
profiles   1─n customer_addresses ─n─1 localities
service_regions (city/region, state, status: active | upcoming | paused) 1─n delivery_zones 1─n zone_pincodes
delivery_zones 1─n localities 1─n locality_order_targets (one "cycle": threshold, deadline, delivery date, status, boxes_ordered)
products 1─n product_images
profiles 1─n orders ─n─1 locality_order_targets
orders 1─n order_items ─n─1 products
orders 1─n payments 1─n refunds
shipments 1─n shipment_orders ─n─1 orders
shipments 1─1 shipment_inventory (dispatched / received / damaged / missing, inspection notes)
shipments 1─n delivery_batches 1─n delivery_assignments ─1─1 orders
delivery_assignments 1─n delivery_events (attempts, status changes, proof, OTP)
logistics_providers 1─1 logistics_credentials (admin-only; secret values kept in server secret storage)
logistics_providers 1─n delivery_batches
qr_codes ─n─1 products (optional) ; qr_scans ─n─1 qr_codes
notifications ─n─1 orders / profiles (channel, template, status)
audit_logs ─n─1 auth.users (actor, action, entity, before/after)
app_settings (key/value, admin-only)
```

Integrity rules
- UUID primary keys, foreign keys, `created_at`/`updated_at` on every table, indexes on foreign keys and status/date filters.
- `orders.idempotency_key` unique → blocks duplicate orders from double submits.
- `payments.provider_payment_id` unique and one successful payment per order → blocks duplicate payments.
- Payment and order status move only through allowed transitions, enforced in a database function.
- `locality_order_targets.boxes_ordered` is updated in the same transaction that marks an order paid (row lock), so counts cannot drift.
- Product stock decremented with a guarded update (`stock >= qty`).
- `shipment_inventory`: received + damaged + missing recorded separately; never copied from dispatched.
- Row Level Security: customers see only their own profile, addresses, orders, payments, deliveries; admin role (checked through `user_roles`) manages everything; credentials and audit logs are admin-only.

## 3. Sitemap

Public (Phase 1 — built)
- `/` Home · `/products` Our grapes · `/how-it-works` · `/delivery` · `/faq` · `/contact`

Customer (Phases 2–4)
- `/login`, `/signup`, `/reset-password`
- `/order` (variety → boxes → details → address & locality → review → pay) · `/order/$id/confirmation`
- `/account` orders list · `/account/orders/$id` tracking, receipt · `/account/addresses`
- `/q/$code` QR landing (records scan, redirects)

Admin (Phases 2–8), role-protected
- `/admin` overview · `/admin/products` · `/admin/orders` · `/admin/localities` · `/admin/customers`
- `/admin/payments` (transactions, refunds, UPI reconciliation)
- `/admin/shipments` (bulk) · `/admin/deliveries` (batches, assignment) · `/admin/logistics` (providers)
- `/admin/qr` · `/admin/notifications` · `/admin/reports` · `/admin/settings` · `/admin/audit`

## 4. External integrations and dependencies

| Integration | Used for | Needed from owner | Phase |
| --- | --- | --- | --- |
| Lovable Cloud (Supabase) | Database, sign-in, file storage | Approval to enable | 2 |
| Razorpay | Payments, refunds | Razorpay account; test keys first, KYC + live keys later; webhook set-up | 4 |
| Google Maps | Address autocomplete, pincode/locality check | Google Cloud project, billing, API key | 3 (optional) |
| Porter | Last-mile booking/tracking | Commercial agreement, API access, confirmed capabilities | 7 |
| WhatsApp Business API | Customer notifications | Provider account, approved templates | 8 |
| Email | Confirmations, receipts | Sending domain | 8 |
| Domain | Public URL printed in QR codes | Final domain name before printing boxes | 8 |

## 5. Assumptions needing owner confirmation

1. Flame is ₹360 per 2 kg box: any other varieties, and does price differ by locality? May the site state the "Pesticide residue free" claim printed on the box (lab report available)?
2. Minimum boxes per customer order (default value) and any maximum.
3. Locality threshold: counts paid boxes only (assumed) or all placed orders?
4. Delivery charges: flat per order, per box, per zone, or free above a quantity?
5. Payment model at launch: full advance (assumed) or booking amount + balance; is manual UPI allowed?
6. Sign-in method: mobile number + OTP (needs an SMS provider) or email/password/Google (assumed for now).
7. When a locality misses its target: auto-flag for admin review (assumed), then full refund? Who bears payment fees?
8. Cancellation rules: until when can a customer cancel?
9. Mumbai hub: is there a physical receiving point and who inspects boxes there?
10. Damaged/missing boxes on arrival: replacement in next shipment or refund?
11. Failed delivery: number of re-attempts and who pays.
12. GST / invoice details (business name, GSTIN, FSSAI if applicable) for receipts.
13. Season dates and stock limits per harvest.
14. Staff roles: single admin (assumed) or additional staff with limited access?
15. Final website domain before QR codes are printed (the QR points to a redirect link so campaigns stay trackable).

## 6. Phase 1 (done)

- Brand design system: cream background, deep green primary, magenta/grape accents.
- Shared header (mobile menu) and footer.
- Pages: Home, Our grapes, How it works, Delivery, FAQs, Contact.
- Locality progress card driven by tested rule functions (`src/lib/locality.ts`); shown with an "Example only" label until live data exists.
- Honest empty states: price, testimonials, open localities, contact details.
- Not in Phase 1: accounts, ordering, payments, admin — nothing simulated.

## 7. Brand refinement (done, within Phase 1)

- Positioning: "From Our Vines to Your Home." Mumbai is the first market, not the only one; no city is named in components.
- Delivery page: five-stage journey, Farm to Doorstep Journey card (verified fields only), PIN code availability check, serviceable and upcoming locations.
- Delivery regions are read from `src/content/delivery.ts` today. From Phase 2 they move to `service_regions` → `delivery_zones` → `zone_pincodes`, managed from `/admin/localities`, including per-zone delivery estimates.
- Order journey fields (harvest batch, packing date, shipment and distribution status, estimated delivery) are filled from `shipments`, `shipment_inventory` and `delivery_events` in Phases 5–6.
