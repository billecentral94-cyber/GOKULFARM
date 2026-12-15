# Nashik Flame Grape Circle

PROJECT: GOKUL FARMS — FARM DIRECT GRAPE MARKETPLACE

Act as a senior full-stack developer, software architect, UI/UX designer and e-commerce logistics engineer.

Build a premium, production-oriented farm-to-customer grape-selling platform for GOKUL FARMS.

1. BUSINESS OVERVIEW

GOKUL FARMS grows its own grapes in Nashik, Maharashtra.

The business wants to sell grapes directly to customers in Mumbai, eliminating unnecessary intermediaries.

Business model:

- Grapes are harvested from our own farm.

- Grapes are packed in branded 2 kg boxes.

- Every box has a QR code linking to our website.

- Customers scan the QR code and place orders.

- Orders are collected according to Mumbai localities.

- Orders are consolidated into bulk shipments.

- Bulk shipments travel from Nashik to Mumbai.

- Individual customer orders are then distributed through logistics partners such as Porter.

- The business owner operates the entire system remotely from Pune.

This is NOT a conventional grocery marketplace. It is a farm-direct, locality-based bulk-order and distribution platform.

2. TECHNOLOGY STACK

Use:

- Frontend: React + TypeScript.

- UI: Tailwind CSS and shadcn/ui.

- Backend: Supabase.

- Database: PostgreSQL through Supabase.

- Authentication: Supabase Auth.

- Storage: Supabase Storage.

- Payments: Razorpay integration, initially in test mode.

- Maps: Google Maps integration, with credentials configured later.

- Hosting: Lovable deployment.

- Architecture: Modular, maintainable and scalable.

Do not expose API secrets in frontend code.

3. WEBSITE DESIGN

Create a premium agricultural brand identity.

Design direction:

- Fresh, elegant and premium.

- Cream/white backgrounds.

- Deep green as the primary brand colour.

- Magenta and grape-inspired accents.

- Large, high-quality grape photography.

- Clean typography.

- Modern product cards.

- Smooth but restrained animations.

- Fully responsive mobile-first design.

Use the existing GOKUL FARMS packaging identity as the visual inspiration. Do not invent a different brand identity.

4. CUSTOMER WEBSITE

Create the following pages:

Home

- Premium hero section featuring fresh Nashik grapes.

- Direct-from-farmer positioning.

- Farm introduction.

- How the ordering and delivery system works.

- 2 kg grape box product.

- Available grape varieties.

- Mumbai delivery availability.

- Locality-wise order progress.

- Customer testimonials.

- FAQs.

- Contact information.

Products

Display grape varieties with:

- Product photographs.

- Variety name.

- Description.

- Weight: 2 kg per box.

- Price per box.

- Availability.

- Harvest information when provided by admin.

Do not invent product prices, grape varieties or certifications.

Ordering System

Customers should be able to:

1. Select grape variety.

2. Select the number of 2 kg boxes.

3. Enter name and mobile number.

4. Enter complete Mumbai delivery address.

5. Select locality and pincode.

6. View applicable delivery charges.

7. See the current locality order progress.

8. Review their order.

9. Complete payment.

10. Receive an order confirmation.

Make the minimum customer order quantity configurable by the admin. Do not permanently hardcode the minimum or confuse it with the locality delivery threshold.

Locality Order System

This is one of the most important features.

Create a locality-based bulk-order system.

Each locality should have:

- Locality name.

- Delivery zone.

- Minimum total boxes required.

- Current boxes ordered.

- Order deadline.

- Expected delivery date.

- Order status.

- Delivery availability.

Show customers a progress indicator.

Example:

Andheri West:

- Required: 100 boxes.

- Current orders: 75 boxes.

- Progress: 75%.

- Status: Collecting orders.

Automatically change the status when the configured threshold is reached.

Do not automatically dispatch shipments without admin approval.

Customer Dashboard

Allow customers to:

- View their orders.

- Check payment status.

- Track order status.

- View expected delivery date.

- View shipment progress.

- View final delivery confirmation.

- Download invoices or receipts where available.

5. ADMIN DASHBOARD

Create a secure admin dashboard with role-based access.

Dashboard overview:

- Total orders.

- Total boxes sold.

- Total revenue.

- Pending payments.

- Active localities.

- Ready-to-dispatch orders.

- Active shipments.

- Pending deliveries.

- Delivered orders.

- Refunds.

Admin modules:

A. Product Management

- Add/edit grape varieties.

- Upload product images.

- Set prices.

- Set stock availability.

- Manage harvesting and availability dates.

B. Order Management

- View all orders.

- Search orders.

- Filter by locality.

- Filter by payment status.

- Update order status.

- Cancel eligible orders.

- Export order data.

C. Locality Management

- Create delivery localities.

- Configure minimum order thresholds.

- Configure deadlines.

- Set delivery dates.

- Enable/disable localities.

- View locality-wise demand.

D. Customer Management

- Customer details.

- Contact information.

- Addresses.

- Order history.

- Delivery history.

6. SHIPMENT MANAGEMENT SYSTEM

This is a critical business module.

Create a dedicated Shipments & Logistics section.

Support two separate logistics stages.

Stage A: Nashik to Mumbai bulk shipment

Admin should be able to create shipments containing:

- Unique shipment ID.

- Shipment name.

- Destination hub.

- Shipment date.

- Number of boxes.

- Associated customer orders.

- Transporter name.

- Vehicle number.

- Driver contact.

- Dispatch time.

- Estimated arrival.

- Actual arrival.

- Transport charges.

- Shipment status.

Shipment statuses:

- Preparing.

- Ready for dispatch.

- Dispatched from Nashik.

- In transit.

- Arrived in Mumbai.

- Received and inspected.

- Completed.

Record:

- Boxes dispatched.

- Boxes received.

- Damaged boxes.

- Missing boxes.

- Inspection notes.

Never assume dispatched quantities equal received quantities.

Stage B: Mumbai last-mile distribution

Once the bulk shipment arrives, distribute individual customer orders.

Create delivery batches based on:

- Mumbai locality.

- Customer address.

- Pincode.

- Delivery route.

- Delivery date.

- Delivery partner.

Each delivery record should contain:

- Customer name.

- Phone number.

- Full delivery address.

- Order ID.

- Number of boxes.

- Delivery partner.

- Assigned vehicle/rider.

- Delivery status.

- Delivery attempt information.

- Proof of delivery.

- OTP verification where supported.

Delivery statuses:

- Awaiting assignment.

- Assigned to delivery partner.

- Out for delivery.

- Delivered.

- Failed delivery.

- Rescheduled.

- Returned.

Provide an interface to assign multiple orders to a delivery batch.

Support manual assignment initially.

7. PORTER INTEGRATION ARCHITECTURE

Design the system to support Porter and other delivery companies.

Do not tightly couple the entire application to Porter.

Create a modular logistics-provider integration layer.

Requirements:

- Provider configuration.

- API credentials stored securely.

- Shipment booking where supported.

- Delivery assignment where supported.

- Tracking updates where supported.

- Delivery status webhooks where supported.

- Delivery cost retrieval where supported.

- Failure handling.

- Manual fallback.

Important:

Do not fabricate API responses or claim a delivery has been booked when it has not.

Initially, allow admin users to manually assign delivery partners and update delivery statuses.

Keep the architecture ready for future Porter API integration after its commercial and technical capabilities have been confirmed.

8. PAYMENT SYSTEM

Implement a secure payment architecture.

Use Razorpay in test mode initially.

Requirements:

- Online payment.

- Payment verification on the server.

- Unique payment reference.

- Payment status.

- Transaction history.

- Refund management.

- Failed-payment handling.

- Duplicate-payment protection.

Support:

- Full advance payment.

- Admin-configurable booking and balance payment model.

- Manual UPI payment reconciliation if enabled by admin.

Important business rule:

Orders should not be treated as paid until payment verification succeeds.

If a locality fails to reach its target before the deadline, support an admin-approved cancellation and refund workflow.

Do not activate live payments without proper credentials and testing.

9. QR CODE SYSTEM

Create a QR-code generation system.

Each branded grape box should have a QR code.

QR code should redirect customers to the GOKUL FARMS website.

Support:

- General brand QR code.

- Product-specific QR code.

- Campaign tracking.

- QR scan analytics.

Make QR codes downloadable in high-resolution PNG and SVG formats for packaging printing.

10. DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Create structured tables for:

- profiles

- user_roles

- products

- product_images

- localities

- delivery_zones

- locality_order_targets

- customer_addresses

- orders

- order_items

- payments

- refunds

- shipments

- shipment_orders

- shipment_inventory

- delivery_batches

- delivery_assignments

- delivery_events

- logistics_providers

- logistics_credentials

- qr_codes

- notifications

- audit_logs

Use:

- UUID primary keys.

- Foreign-key relationships.

- Created and updated timestamps.

- Appropriate indexes.

- Database constraints.

- Transaction-safe inventory updates.

Prevent duplicate orders and incorrect payment status changes.

11. SECURITY

Implement:

- Supabase Row Level Security.

- Customer access limited to their own records.

- Admin-only management permissions.

- Server-side payment verification.

- Secure secret management.

- Input validation.

- Rate limiting where appropriate.

- Audit logs for sensitive admin actions.

Never expose private customer information to other customers.

12. NOTIFICATIONS

Design notification infrastructure for:

- Order confirmation.

- Payment confirmation.

- Locality target reached.

- Shipment dispatched.

- Shipment arrived in Mumbai.

- Delivery assigned.

- Out for delivery.

- Delivered.

- Failed delivery.

- Refund initiated.

Prepare WhatsApp and email integrations, but do not simulate messages being sent.

13. REPORTS AND BUSINESS ANALYTICS

Admin should be able to view:

- Orders by locality.

- Boxes sold.

- Revenue.

- Transport costs.

- Last-mile delivery costs.

- Cost per box.

- Failed deliveries.

- Damaged boxes.

- Customer repeat orders.

- Profitability by shipment.

Include downloadable CSV reports.

14. DEVELOPMENT RULES

Follow these rules strictly:

1. Build modularly.

2. Do not create fake functionality.

3. Do not use mock data as real business data.

4. Clearly label demo data if used.

5. Do not invent successful payment or delivery confirmations.

6. Do not redesign existing completed modules without permission.

7. Do not delete working features while implementing new features.

8. Keep frontend, backend and database responsibilities separate.

9. Validate every database operation.

10. Maintain a clear implementation checklist.

11. Test all important customer and admin workflows.

12. Ask for approval before introducing major architectural changes.

15. DEVELOPMENT PHASES

Implement in this sequence:

Phase 1: Brand website, responsive UI, homepage and product catalogue.

Phase 2: Supabase database, authentication and customer accounts.

Phase 3: Customer ordering and locality-based bulk-order engine.

Phase 4: Payment integration and refund management.

Phase 5: Bulk shipment management from Nashik to Mumbai.

Phase 6: Last-mile delivery assignment and logistics management.

Phase 7: Porter integration, subject to API access and capability confirmation.

Phase 8: QR code generation, notifications and analytics.

Phase 9: Security audit, testing and production deployment.

FIRST TASK

Do not attempt to build all nine phases simultaneously.

First:

1. Analyse this entire business requirement.

2. Propose the complete technical architecture.

3. Create the database relationship plan.

4. Create the sitemap and page structure.

5. Identify external integrations and their dependencies.

6. Identify operational assumptions that require business-owner confirmation.

7. Present the Phase 1 implementation plan.

Then implement Phase 1 only.

Wait for approval before proceeding to Phase 2.

The final product must be a real, scalable farm-direct grape commerce and distribution platform that can be operated remotely from Pune.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://nashik-flame-grape-circle.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c93d9983-9309-5b00-b51f-6aa7424ddbac).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
