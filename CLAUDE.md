# PropTech Vertical PaaS Platform - Development Specification

## Project Overview

Build a comprehensive vertical PaaS (Platform as a Service) solution for Indian real estate builders and developers. The platform enables non-technical builders to create professional property listing websites with automated hosting, domain management, and lead capture capabilities.

### Core Value Proposition
- **For Builders**: Self-serve website builder with templates, hosting, domain management, and lead generation
- **For Platform Owner**: Aggregated marketplace of all builder projects with rating/feedback system and monetization opportunities
- **For Buyers**: Centralized discovery platform for all property projects with map view, filters, and ratings

---

## System Architecture

### Technology Stack Recommendations

**Backend:**
- Node.js + Express.js or Python + FastAPI/Django
- PostgreSQL (primary database for structured data)
- Redis (caching and session management)
- S3-compatible storage (AWS S3 or DigitalOcean Spaces) for media files
- Nginx (reverse proxy and multi-domain routing)

**Frontend:**
- React.js or Next.js for admin panels
- TailwindCSS for styling
- React Query for data fetching
- Drag-and-drop library (react-dnd or dnd-kit) for template customization

**Infrastructure:**
- Docker + Docker Compose for containerization
- CI/CD pipeline (GitHub Actions or GitLab CI)
- Domain management integration with GoDaddy API or Namecheap API
- SSL certificate automation with Let's Encrypt (Certbot)
- CDN for static assets (CloudFlare)

**Third-Party Integrations:**
- Domain registrar API (GoDaddy/Namecheap)
- Payment gateway (Razorpay/PayU/Stripe)
- WhatsApp Business API
- Google Maps API
- Email service (SendGrid/AWS SES)
- SMS gateway (Twilio/MSG91)
- Social media ad platforms (Meta Ads, Google Ads APIs)

---

## User Roles & Permissions

1. **Super Admin** (Platform Owner)
   - Full system access
   - Builder approval/rejection
   - Content moderation
   - Analytics dashboard
   - Pricing management

2. **Builder/Developer**
   - Register and manage account
   - Create and manage projects
   - Upload media and documents
   - Customize website (based on tier)
   - View analytics
   - Manage leads
   - Run marketing campaigns

3. **End User/Buyer**
   - Browse aggregated marketplace
   - Search and filter projects
   - View builder websites
   - Submit inquiries
   - Rate and review projects
   - Save favorites

---

## User Stories

### Phase 1: Builder Registration & Onboarding

**BS-001: Builder Registration**
- **As a** builder
- **I want to** register on the platform with my business details
- **So that** I can start creating my property listing websites
- **Acceptance Criteria:**
  - Registration form captures: Business name, GSTIN, PAN, owner name, email, phone, address, city/state
  - Email and phone verification required
  - RERA registration number capture (mandatory in applicable states)
  - Business type selection (individual/partnership/company/LLP)
  - Document upload for business verification (GST certificate, PAN card, RERA certificate)
  - Terms and conditions acceptance
  - Account pending approval status until admin verifies

**BS-002: Builder Profile Management**
- **As a** builder
- **I want to** manage my business profile
- **So that** my information is accurate and up-to-date
- **Acceptance Criteria:**
  - Edit business details
  - Upload/update logo and company images
  - Add social media links
  - Manage contact information
  - Update bank details for payment settlements
  - View verification status

**BS-003: Subscription Plan Selection**
- **As a** builder
- **I want to** choose a subscription plan
- **So that** I can access features based on my needs
- **Acceptance Criteria:**
  - Display three tiers: Basic (₹2,000/mo), Pro (₹10,000/mo), Enterprise (custom)
  - Feature comparison matrix
  - Basic: 1 domain/subdomain, 5 projects, standard templates, basic lead capture
  - Pro: Custom domain, 20 projects, template customization, advanced CRM, analytics, WhatsApp integration
  - Enterprise: Unlimited projects, white-label, priority support, API access, custom features
  - Free 14-day trial for Basic tier
  - Payment integration with Razorpay
  - Auto-renewal with notification before billing

### Phase 2: Project Creation & Management

**BS-004: Project Type Selection**
- **As a** builder
- **I want to** select the type of property project
- **So that** the platform asks relevant questions
- **Acceptance Criteria:**
  - Property types: Apartment/Flat, Independent House/Villa, Plot/Land, Commercial Space, Layout/Gated Community
  - Region/city selection (triggers location-specific requirements)
  - RERA compliance checklist based on state regulations
  - Project status: Upcoming, Under Construction, Ready to Move, Completed

**BS-005: Detailed Project Information Entry**
- **As a** builder
- **I want to** enter comprehensive project details
- **So that** buyers have complete information
- **Acceptance Criteria:**
  - **Basic Info:** Project name, tagline, description, location (address, pincode, landmark)
  - **Property Details:** Total units, unit types (1BHK, 2BHK, etc.), size range (sq.ft), pricing range
  - **Amenities:** Checkboxes for common amenities (parking, gym, pool, clubhouse, garden, security, power backup, etc.)
  - **Specifications:** Floor count, lifts, construction quality, approvals
  - **Timeline:** Launch date, possession date, construction stage
  - **Legal Documents:** RERA registration, approved plan, land title, NOC, completion certificate
  - **Payment Plans:** Down payment, installment options, loan assistance
  - **Contact Info:** Sales office address, phone numbers, email, visit timings
  - Auto-save functionality (saves every 30 seconds)
  - Progress indicator showing completion percentage

**BS-006: Media Upload**
- **As a** builder
- **I want to** upload images, videos, and documents
- **So that** my project is visually appealing
- **Acceptance Criteria:**
  - Image upload: Project exterior, interior, amenities, location map (max 50 images, 5MB each)
  - Image optimization and compression automatic
  - Video upload: Project walkthrough, promotional video (max 500MB, supports MP4/MOV)
  - Video thumbnail auto-generation
  - PDF upload: Brochure, floor plans, RERA documents (max 20MB each)
  - Drag-and-drop interface
  - Image ordering/reordering capability
  - Set featured image for project
  - Alt text for SEO

**BS-007: Floor Plan & Unit Management**
- **As a** builder
- **I want to** add detailed floor plans and unit configurations
- **So that** buyers can see available options
- **Acceptance Criteria:**
  - Add multiple floor plans with images
  - Unit type definition (1BHK, 2BHK, etc.) with carpet area, built-up area, super built-up area
  - Pricing per unit type
  - Availability status (Available/Sold/Reserved)
  - Floor-wise unit map (tower/floor/unit number)
  - Downloadable floor plan PDFs
  - Unit comparison feature

**BS-008: Location & Map Integration**
- **As a** builder
- **I want to** showcase my project location
- **So that** buyers understand connectivity
- **Acceptance Criteria:**
  - Google Maps integration with pin placement
  - Nearby landmarks auto-suggest (schools, hospitals, transport, shopping)
  - Distance calculator to major city points
  - Street view integration
  - Location advantages text area
  - Connectivity information (nearest metro, railway, airport)

**BS-009: Save Draft & Preview**
- **As a** builder
- **I want to** save my work and preview before publishing
- **So that** I can complete the listing in multiple sessions
- **Acceptance Criteria:**
  - Save as draft button (saves all progress)
  - Draft status visible in project list
  - Preview mode shows actual website appearance
  - Mobile and desktop preview toggle
  - Edit mode re-entry from draft
  - Validation errors highlighted before publish
  - Minimum required fields enforced for publishing

### Phase 3: Website Generation & Hosting

**BS-010: Automated Domain Provisioning**
- **As a** builder
- **I want to** get a custom domain or subdomain automatically
- **So that** my website is accessible to buyers
- **Acceptance Criteria:**
  - Check domain availability via GoDaddy API (builder provides desired domain name)
  - Display available domains with pricing
  - Option 1: Purchase custom domain (cost passed to builder or included in Pro/Enterprise tier)
  - Option 2: Use free subdomain (buildername.yourplatform.com)
  - Automatic domain registration if purchased
  - DNS configuration automation (A records, CNAME pointing to platform server)
  - SSL certificate auto-provisioning via Let's Encrypt
  - Domain status tracking (pending, active, expired)
  - Renewal reminders for custom domains

**BS-011: Multi-Tenant Website Hosting**
- **As the** platform owner
- **I want to** host all builder websites on a single server infrastructure
- **So that** I can manage hosting efficiently
- **Acceptance Criteria:**
  - Nginx reverse proxy configuration for multi-domain routing
  - Virtual host setup for each builder domain/subdomain
  - Route traffic based on domain to correct builder data
  - Shared database with tenant isolation (builder_id based partitioning)
  - CDN integration for media files
  - Load balancing capability for scaling
  - Automatic HTTPS enforcement
  - 99.9% uptime SLA

**BS-012: Template Selection & Basic Website Generation**
- **As a** builder on Basic tier
- **I want to** my project data displayed in a pre-designed template
- **So that** I have a professional website quickly
- **Acceptance Criteria:**
  - 5-7 pre-designed responsive templates
  - Template categories: Modern, Classic, Luxury, Minimalist
  - Preview all templates before selection
  - One-click template application
  - Automatic population of all project data into template
  - Sections: Hero banner, About, Amenities, Floor Plans, Gallery, Location, Contact, Enquiry Form
  - Mobile-first responsive design
  - Fast page load (< 3 seconds)
  - SEO optimized (meta tags, structured data)

**BS-013: Pro Template Customization**
- **As a** builder on Pro/Enterprise tier
- **I want to** customize my website appearance
- **So that** my website matches my brand
- **Acceptance Criteria:**
  - Drag-and-drop section reordering
  - Color scheme customization (primary, secondary, accent colors)
  - Font selection (5-10 Google Fonts options)
  - Logo and favicon upload
  - Custom CSS injection (Enterprise only)
  - Hide/show sections toggle
  - Button text customization
  - Layout variations (full-width, boxed, sidebar)
  - Real-time preview of changes
  - Undo/redo functionality
  - Save custom theme for reuse across projects

**BS-014: Multi-Project Homepage Generation**
- **As a** builder with multiple projects
- **I want to** an automatic homepage listing all my projects
- **So that** visitors can browse all my offerings
- **Acceptance Criteria:**
  - Auto-generated homepage when builder has > 1 project
  - Grid or list view of projects
  - Each project card shows: featured image, name, location, price range, status, CTA button
  - Filter by: Property type, status, location, price range
  - Search functionality (by name, location)
  - Sorting: Latest first, price low-to-high, alphabetical
  - Pagination (12 projects per page)
  - Breadcrumb navigation
  - Company profile section on homepage
  - Contact information prominently displayed

### Phase 4: Lead Management & Analytics

**BS-015: Lead Capture Forms**
- **As a** builder
- **I want to** capture visitor inquiries
- **So that** I can follow up with potential buyers
- **Acceptance Criteria:**
  - Inquiry form on every project page (Name, Email, Phone, Message)
  - "Schedule a Visit" form with date/time picker
  - "Download Brochure" form (captures lead before download)
  - WhatsApp click-to-chat integration (Pro tier)
  - Phone click-to-call with tracking
  - GDPR-compliant consent checkbox
  - Lead notification via email and SMS to builder
  - Lead storage in builder dashboard
  - Duplicate lead detection
  - Spam protection (reCAPTCHA)

**BS-016: Optional Visitor Gate (Lead Wall)**
- **As a** builder
- **I want to** require visitor signup to view details
- **So that** I capture contact information
- **Acceptance Criteria:**
  - Toggle option to enable/disable visitor signup
  - Signup form: Name, Email, Phone
  - OTP verification for phone numbers
  - Cookie/session to remember verified visitors
  - Access levels: Public (no signup), Partial (signup for pricing/floor plans), Full (signup for all details)
  - GDPR/Privacy policy compliance
  - Visitor data stored in builder's CRM

**BS-017: Builder CRM Dashboard**
- **As a** builder
- **I want to** manage all my leads in one place
- **So that** I can track and convert prospects
- **Acceptance Criteria:**
  - Lead list view with filters (date, source, status, project)
  - Lead details: Contact info, interested project, inquiry message, timestamp, source
  - Lead status workflow: New → Contacted → Interested → Site Visit Scheduled → Negotiation → Closed Won/Lost
  - Add notes to leads
  - Set follow-up reminders
  - Assign leads to sales team members (Enterprise tier)
  - Export leads to CSV/Excel
  - Email/SMS templates for quick responses
  - Lead response time tracking
  - Conversion funnel analytics

**BS-018: Website Analytics Dashboard**
- **As a** builder
- **I want to** see how my website is performing
- **So that** I can optimize my listings
- **Acceptance Criteria:**
  - Visitor metrics: Unique visitors, page views, bounce rate, avg. session duration
  - Traffic sources: Direct, organic search, social media, referrals, paid ads
  - Popular pages/projects
  - Geographic distribution of visitors (city/state)
  - Device breakdown (mobile, desktop, tablet)
  - Conversion metrics: Form submissions, calls, WhatsApp messages, brochure downloads
  - Date range selection (7 days, 30 days, 90 days, custom)
  - Visual charts and graphs
  - Export reports to PDF
  - Goal tracking and conversion rate

### Phase 5: Marketing Automation

**BS-019: Social Media Ad Campaign Management**
- **As a** builder on Pro/Enterprise tier
- **I want to** run ads for my projects through the platform
- **So that** I can reach potential buyers without technical knowledge
- **Acceptance Criteria:**
  - Integration with Facebook Ads Manager and Google Ads
  - Campaign creation wizard: Select project, budget, duration, target audience
  - Pre-designed ad templates with project images and details
  - Audience targeting: Location, age, interests, income level
  - Budget setting (daily or total campaign budget)
  - Ad preview before launch
  - Campaign status tracking (impressions, clicks, CTR, conversions)
  - Automatic UTM tagging for tracking
  - Pause/resume/stop campaign controls
  - Performance reports with ROI calculation
  - Ad spend billing (platform fee + ad cost)

**BS-020: SEO Optimization Tools**
- **As a** builder
- **I want to** my website optimized for search engines
- **So that** I get organic traffic
- **Acceptance Criteria:**
  - Auto-generated meta titles and descriptions (editable)
  - Structured data markup (Schema.org for real estate)
  - Sitemap.xml generation and submission
  - Robots.txt configuration
  - Canonical URL setup
  - Open Graph tags for social sharing
  - Image alt text recommendations
  - Page speed optimization
  - Mobile-friendly test integration
  - Keyword suggestions based on location and property type
  - SEO score and recommendations

**BS-021: Email Marketing Campaigns**
- **As a** builder
- **I want to** send email campaigns to my leads
- **So that** I can nurture prospects
- **Acceptance Criteria:**
  - Email template library (project updates, offers, newsletters)
  - Drag-and-drop email editor
  - Recipient list selection (all leads, filtered segments)
  - Schedule send or send immediately
  - Personalization tags (name, project name)
  - Email preview and test send
  - Tracking: Open rate, click rate, unsubscribes
  - Compliance with anti-spam laws (unsubscribe link mandatory)
  - Email deliverability monitoring

### Phase 6: Platform Aggregated Marketplace

**BS-022: Public Marketplace Homepage**
- **As a** potential buyer
- **I want to** browse all available projects in one place
- **So that** I can compare and find suitable properties
- **Acceptance Criteria:**
  - Homepage with hero section, search bar, featured projects
  - List view and map view toggle
  - Project cards showing: Image, name, builder, location, price range, size, status
  - Quick filters: Property type, location, budget, BHK configuration, status
  - Advanced filters: Amenities, possession date, RERA registered
  - Search by: Location, project name, builder name, pincode
  - Sorting: Relevance, price low-to-high, newest first, popular
  - Pagination with "Load More"
  - Save to favorites (requires user account)
  - Share project via WhatsApp, email, social media

**BS-023: Interactive Map View**
- **As a** potential buyer
- **I want to** see all projects on a map
- **So that** I can find properties in my preferred area
- **Acceptance Criteria:**
  - Google Maps integration with project markers
  - Cluster markers when zoomed out
  - Click marker to see project preview card
  - Map bounds-based filtering (show projects in current view)
  - Draw search area tool (polygon selection)
  - Layer controls: Traffic, transit, satellite view
  - Nearby amenities overlay (schools, hospitals, transport)
  - Distance measuring tool
  - Save map state in URL for sharing

**BS-024: Project Detail Page (Buyer View)**
- **As a** potential buyer
- **I want to** view complete project information
- **So that** I can make informed decisions
- **Acceptance Criteria:**
  - All project details from builder's entry
  - Image gallery with lightbox
  - Video player
  - Floor plan viewer
  - Amenities showcase
  - Location map with nearby places
  - RERA details and document links
  - EMI calculator
  - Compare with similar projects button
  - Contact builder form and click-to-call
  - WhatsApp inquiry
  - Schedule site visit
  - Download brochure
  - Social sharing buttons
  - Breadcrumb navigation back to marketplace

**BS-025: User Registration & Favorites**
- **As a** potential buyer
- **I want to** create an account to save my preferences
- **So that** I can track projects I'm interested in
- **Acceptance Criteria:**
  - User registration: Email, phone, name, location
  - Social login (Google, Facebook)
  - OTP verification
  - User dashboard showing saved projects
  - Remove from favorites option
  - Recent searches saved
  - Saved search alerts (email notifications for new matches)
  - Contact history with builders
  - Profile management

**BS-026: Ratings & Reviews System**
- **As a** potential buyer
- **I want to** see and submit ratings for projects and builders
- **So that** I can make informed decisions based on others' experiences
- **Acceptance Criteria:**
  - 5-star rating system for projects
  - Written review submission (verified users only)
  - Review fields: Overall rating, construction quality, amenities, location, value for money, builder reputation
  - Photo upload with review (optional)
  - Verified buyer badge (admin verified)
  - Review moderation queue (admin approval before public)
  - Helpful/not helpful votes on reviews
  - Report inappropriate review option
  - Builder response to reviews (moderated)
  - Average rating displayed on project cards and detail pages
  - Reviews sorted by: Most recent, highest rated, verified buyers first

**BS-027: Advanced Search & Recommendations**
- **As a** potential buyer
- **I want to** get personalized property recommendations
- **So that** I can discover suitable projects easily
- **Acceptance Criteria:**
  - Search filters persistence across session
  - "Projects similar to this" recommendations
  - "Based on your searches" personalized section
  - Recently viewed projects
  - Price drop alerts for favorited projects
  - New project launch notifications in preferred areas
  - AI-based recommendation engine (based on user behavior)
  - Budget calculator and affordability check
  - Loan pre-qualification partner integration

### Phase 7: Admin Panel & Moderation

**BS-028: Super Admin Dashboard**
- **As the** platform owner
- **I want to** oversee all platform operations
- **So that** I can ensure quality and growth
- **Acceptance Criteria:**
  - Overview metrics: Total builders, active subscriptions, total projects, total leads, revenue (MRR, ARR)
  - Growth charts: New signups, project listings, user activity over time
  - Revenue breakdown: By subscription tier, by add-ons, by ad spend commission
  - System health: Server status, uptime, database size, storage usage
  - Quick actions: Approve pending builders, moderate reviews, respond to support tickets
  - Recent activity feed
  - Alerts for critical issues

**BS-029: Builder Management**
- **As the** platform owner
- **I want to** manage all registered builders
- **So that** I can maintain platform quality
- **Acceptance Criteria:**
  - Builder list with status filters (pending, active, suspended, churned)
  - Search and filter builders
  - View builder details and documents
  - Approve/reject builder registration with reason
  - Suspend/reactivate builder accounts
  - Edit builder information (if needed)
  - View builder's projects and performance
  - Communication log with builder
  - Manual subscription adjustments
  - Refund processing
  - Export builder data

**BS-030: Content Moderation**
- **As the** platform owner
- **I want to** moderate all content before it goes live
- **So that** I can ensure quality and legal compliance
- **Acceptance Criteria:**
  - Moderation queue for: New projects, updated projects, reviews
  - Content review interface with side-by-side comparison
  - Approve/reject with comments
  - Flag inappropriate content (misleading info, wrong images, incomplete RERA, fake amenities)
  - Bulk actions (approve multiple, reject multiple)
  - Escalation to senior moderator
  - Moderation rules engine (automated checks for red flags)
  - Communication with builder for clarifications
  - Moderation turnaround time tracking (SLA: 24 hours)
  - Audit log of all moderation actions

**BS-031: Review Moderation**
- **As the** platform owner
- **I want to** moderate user reviews
- **So that** I can prevent fake or inappropriate reviews
- **Acceptance Criteria:**
  - Review moderation queue (newest first)
  - Review content and rating visibility
  - User details and verification status
  - Builder response (if any)
  - Approve/reject/request changes
  - Detect and flag: Abusive language, fake reviews, competitor attacks, incentivized reviews
  - Contact reviewer for verification
  - Allow builder to dispute review (admin makes final decision)
  - Ban users for repeated violations
  - Review moderation statistics

**BS-032: Featured Listings Management**
- **As the** platform owner
- **I want to** feature premium projects on the homepage
- **So that** I can generate additional revenue
- **Acceptance Criteria:**
  - Featured project slots on homepage (4-6 projects)
  - Map view featured markers (different color/icon)
  - Top search results placement
  - Pricing model for featured listings (₹5,000-₹20,000 per month based on slot and duration)
  - Self-service booking by builders (Pro/Enterprise tier)
  - Admin manual assignment
  - Duration setting (1 week, 1 month, 3 months)
  - Performance tracking for featured projects (impressions, clicks, conversions)
  - Automatic expiry and removal
  - Renewal notifications

**BS-033: Analytics & Reporting**
- **As the** platform owner
- **I want to** comprehensive platform analytics
- **So that** I can make data-driven decisions
- **Acceptance Criteria:**
  - User acquisition metrics: Signups, conversion rate, cost per acquisition
  - Builder metrics: Active builders, churn rate, average projects per builder, ARPU
  - Project metrics: Total projects, projects by type, projects by city, average time to publish
  - Marketplace metrics: Total visitors, returning users, avg. session duration, bounce rate
  - Revenue metrics: MRR, ARR, revenue by stream, lifetime value
  - Lead generation metrics: Total leads, leads per project, lead quality score
  - Engagement metrics: Active users, projects viewed, favorites added, reviews submitted
  - Cohort analysis
  - Funnel analysis (visitor → signup → subscription → project creation → renewal)
  - Export all reports to Excel/PDF
  - Scheduled email reports

**BS-034: Support Ticket System**
- **As the** platform owner
- **I want to** manage support requests efficiently
- **So that** I can maintain high customer satisfaction
- **Acceptance Criteria:**
  - Ticket submission form for builders and users
  - Categories: Technical issue, billing, account, content, feature request, other
  - Priority levels: Low, medium, high, urgent
  - Ticket assignment to support team members
  - Status workflow: New → In Progress → Waiting for User → Resolved → Closed
  - Internal notes and communication
  - Email notifications on status change
  - Knowledge base integration (suggest articles)
  - SLA tracking (response time, resolution time)
  - Customer satisfaction rating after resolution
  - Ticket analytics and common issue identification

**BS-035: Settings & Configuration**
- **As the** platform owner
- **I want to** configure platform settings
- **So that** I can control the platform behavior
- **Acceptance Criteria:**
  - Pricing plans management (features, pricing, limits)
  - Payment gateway configuration
  - Email templates customization
  - SMS templates customization
  - Domain registrar API credentials
  - Social media ad platform credentials
  - Platform branding (logo, colors, name)
  - Terms of service and privacy policy management
  - GDPR compliance settings
  - Geo-restrictions (if needed)
  - Maintenance mode toggle
  - Feature flags for gradual rollouts
  - Webhook configurations
  - Tax settings (GST rates, etc.)
  - Commission rates for marketplace transactions

### Phase 8: Additional Features & Enhancements

**BS-036: Virtual Tour Integration**
- **As a** builder on Pro/Enterprise tier
- **I want to** add 360° virtual tours
- **So that** buyers can experience the project remotely
- **Acceptance Criteria:**
  - Integration with Matterport or similar 3D tour providers
  - Upload 360° images or embed tour links
  - Multiple tour points (sample flat, clubhouse, entrance, etc.)
  - Virtual tour viewer embedded in project page
  - Hotspot annotations (click for info)
  - VR mode for mobile devices
  - Tour analytics (views, time spent, drop-off points)

**BS-037: Booking & Token Payment**
- **As a** builder on Enterprise tier
- **I want to** accept online bookings and token amounts
- **So that** I can streamline the sales process
- **Acceptance Criteria:**
  - "Book Now" button on project page
  - Unit selection interface (if multiple units)
  - Booking form with user details
  - Token amount definition by builder (fixed or percentage)
  - Payment gateway integration (Razorpay/PayU)
  - Booking confirmation email and SMS
  - Receipt generation
  - Booking management in builder dashboard
  - Refund policy configuration
  - Payment reminders for balance amount
  - Integration with builder's sales team

**BS-038: Mortgage/Loan Partner Integration**
- **As a** potential buyer
- **I want to** get loan assistance
- **So that** I can afford my dream home
- **Acceptance Criteria:**
  - Partner with banks/NBFCs for loan referrals
  - EMI calculator on project pages
  - Loan eligibility checker
  - "Apply for Loan" form submission to partner
  - Loan status tracking
  - Referral commission for platform on loan closures
  - Pre-approved loan offers for verified users
  - Home loan comparison tool

**BS-039: Builder Mobile App**
- **As a** builder
- **I want to** manage my projects on mobile
- **So that** I can update information on the go
- **Acceptance Criteria:**
  - Native or hybrid mobile app (iOS and Android)
  - Login and dashboard
  - View and edit projects
  - Upload media from phone camera
  - Lead notifications and management
  - Analytics summary
  - Contact leads via phone/WhatsApp
  - Push notifications for new leads and updates

**BS-040: Buyer Mobile App**
- **As a** potential buyer
- **I want to** search properties on mobile
- **So that** I can browse conveniently
- **Acceptance Criteria:**
  - Native or hybrid mobile app
  - Property search and filters
  - Map view with GPS location
  - Save favorites
  - Push notifications for new projects and price drops
  - Schedule site visits
  - Contact builders
  - Review and rate projects

**BS-041: Referral Program**
- **As a** builder
- **I want to** refer other builders and earn rewards
- **So that** I can reduce my subscription costs
- **Acceptance Criteria:**
  - Unique referral code for each builder
  - Referral link sharing via email/WhatsApp/social
  - Track referral signups and conversions
  - Reward structure: Referrer gets ₹500 credit or 1 month free, referee gets 10% discount on first payment
  - Referral dashboard showing pending and earned rewards
  - Automatic credit application to subscription
  - Withdrawal option (bank transfer) for excess credits

**BS-042: White-Label Solution (Enterprise)**
- **As an** enterprise builder or large agency
- **I want to** use the platform with my own branding
- **So that** I can offer this service to my clients
- **Acceptance Criteria:**
  - Custom domain for admin panel (admin.buildername.com)
  - Custom branding: Logo, colors, name, footer
  - Remove "Powered by" platform attribution
  - Separate subdomain pool (project1.buildername.com)
  - Email domain customization (notifications from @buildername.com)
  - Custom pricing plans for their clients
  - Revenue sharing model with platform
  - Dedicated account manager
  - API access for custom integrations

**BS-043: API Access**
- **As an** enterprise client
- **I want to** integrate the platform with my existing systems
- **So that** I can automate workflows
- **Acceptance Criteria:**
  - RESTful API with authentication (API key and OAuth 2.0)
  - Endpoints for: Projects (CRUD), Leads (Read), Analytics (Read), Bookings (Read)
  - Webhooks for real-time events (new lead, booking, review)
  - API documentation (Swagger/OpenAPI)
  - Rate limiting (based on subscription tier)
  - API usage analytics
  - Sandbox environment for testing
  - Developer portal with code examples

**BS-044: Multi-Language Support**
- **As a** builder or buyer
- **I want to** use the platform in my preferred language
- **So that** I can understand and use it better
- **Acceptance Criteria:**
  - Support for: English, Hindi, Tamil, Telugu, Kannada, Marathi, Bengali, Gujarati
  - Language selector in header
  - All UI text translated
  - Builder can select primary language for their website
  - RTL support for applicable languages
  - Auto-detect user's language preference
  - Translation of project descriptions (manual or API-based)
  - Localized number, currency, and date formats

**BS-045: Chatbot Support**
- **As a** visitor on marketplace or builder website
- **I want to** get instant answers to common questions
- **So that** I can get information quickly
- **Acceptance Criteria:**
  - AI chatbot widget on every page
  - Pre-trained on real estate FAQs
  - Context-aware (knows current project/page)
  - Answer questions about: Project details, pricing, amenities, RERA, loan, booking process
  - Handoff to human support for complex queries
  - Capture lead information during chat
  - Chat history saved for logged-in users
  - Multi-language support
  - Builder can customize chatbot for their website

**BS-046: Compliance & Legal Tools**
- **As a** builder
- **I want to** ensure my listings are compliant with regulations
- **So that** I can avoid legal issues
- **Acceptance Criteria:**
  - RERA compliance checklist by state
  - Mandatory field validation based on state
  - RERA registration number verification API (if available)
  - Disclaimer and legal text templates
  - Terms and conditions generator for builder websites
  - Privacy policy generator (GDPR, Indian IT Act compliant)
  - Cookie consent banner
  - Data retention policy settings
  - Right to deletion for user data
  - Audit logs for data access

**BS-047: Competitive Intelligence**
- **As a** builder on Enterprise tier
- **I want to** see how my projects compare to competitors
- **So that** I can price and position better
- **Acceptance Criteria:**
  - Competitor identification based on location and property type
  - Comparison report: Pricing, amenities, size, ratings
  - Market trends in the area (average prices, demand, supply)
  - Sentiment analysis of competitor reviews
  - Benchmarking dashboard
  - Price optimization recommendations
  - Data sourced from public marketplace listings
  - Scheduled reports (weekly/monthly)

---

## Technical Implementation Guidelines

### Phase 1: Foundation & Infrastructure Setup

**Step 1: Development Environment Setup**
```bash
# Initialize project structure
mkdir proptech-platform
cd proptech-platform
mkdir backend frontend admin-panel infrastructure

# Backend setup
cd backend
npm init -y
npm install express pg redis dotenv bcrypt jsonwebtoken
npm install --save-dev nodemon jest

# Frontend setup
cd ../frontend
npx create-react-app .
npm install axios react-query react-router-dom tailwindcss
```

**Step 2: Database Schema Design**

Key database tables:
- `users` (super admin, builders, buyers)
- `builders` (business details, verification status, subscription)
- `subscriptions` (plan, status, billing)
- `projects` (all project details)
- `project_media` (images, videos, documents)
- `floor_plans` (plan details, units)
- `amenities` (master list)
- `project_amenities` (mapping)
- `domains` (custom domains, subdomains, SSL status)
- `leads` (captured leads)
- `analytics` (visitor tracking)
- `reviews` (ratings and reviews)
- `moderation_queue` (content awaiting approval)
- `support_tickets`
- `transactions` (payments)

**Step 3: Multi-Tenant Architecture**

```javascript
// Nginx configuration for multi-domain routing
server {
    server_name ~^(?<subdomain>.+)\.yourplatform\.com$;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Subdomain $subdomain;
    }
}

// Middleware to identify tenant
const identifyTenant = async (req, res, next) => {
    const hostname = req.hostname;
    // Extract subdomain or check custom domain
    const builder = await findBuilderByDomain(hostname);
    req.builder = builder;
    next();
};
```

**Step 4: Template System Architecture**

```javascript
// Template structure
const templates = {
    'modern': {
        sections: ['hero', 'about', 'amenities', 'gallery', 'floorplans', 'location', 'contact'],
        styles: { primary: '#2563eb', secondary: '#f97316' },
        layout: 'full-width'
    },
    'luxury': {
        sections: ['hero', 'about', 'amenities', 'gallery', 'floorplans', 'location', 'contact'],
        styles: { primary: '#1a1a1a', secondary: '#d4af37' },
        layout: 'boxed'
    }
};

// Dynamic page generation
const generateBuilderWebsite = (builder, template, customizations) => {
    // Merge template with builder data and customizations
    // Return HTML/React components
};
```

**Step 5: Domain Management Integration**

```javascript
// GoDaddy API integration example
const registerDomain = async (domainName, builderInfo) => {
    const response = await godaddyAPI.domains.purchase({
        domain: domainName,
        period: 1, // years
        consent: { agreementKeys: [...] },
        contactAdmin: builderInfo,
        contactBilling: builderInfo,
        contactRegistrant: builderInfo,
        contactTech: builderInfo
    });
    
    // Configure DNS
    await configDNS(domainName, platformServerIP);
    
    // Request SSL certificate
    await requestSSL(domainName);
    
    return response;
};
```

**Step 6: Lead Capture & CRM**

```javascript
// Lead capture endpoint
app.post('/api/leads', async (req, res) => {
    const { projectId, name, email, phone, message, source } = req.body;
    
    // Validate and store lead
    const lead = await createLead({ projectId, name, email, phone, message, source });
    
    // Send notifications
    await sendNotification(builder, 'new_lead', lead);
    
    // Trigger automation (email, SMS)
    await triggerLeadAutomation(lead);
    
    res.json({ success: true, leadId: lead.id });
});
```

**Step 7: Analytics Implementation**

```javascript
// Analytics tracking middleware
const trackVisit = async (req, res, next) => {
    const { builder, project } = req;
    const { ip, userAgent, referer } = req;
    
    await logVisit({
        builderId: builder.id,
        projectId: project?.id,
        ip,
        userAgent,
        referer,
        timestamp: new Date()
    });
    
    next();
};

// Analytics aggregation (run daily via cron)
const aggregateAnalytics = async () => {
    // Calculate daily metrics
    // Store in analytics summary tables
};
```

**Step 8: Payment Integration**

```javascript
// Razorpay integration
const createSubscription = async (builderId, planId) => {
    const plan = await getPlan(planId);
    
    const subscription = await razorpay.subscriptions.create({
        plan_id: plan.razorpayPlanId,
        customer_notify: 1,
        quantity: 1,
        total_count: 12, // annual billing
        notes: { builderId }
    });
    
    return subscription;
};

// Webhook handler for payment events
app.post('/api/webhooks/razorpay', async (req, res) => {
    const event = req.body.event;
    
    switch(event) {
        case 'subscription.charged':
            await activateSubscription(req.body.payload.subscription.entity);
            break;
        case 'subscription.cancelled':
            await deactivateSubscription(req.body.payload.subscription.entity);
            break;
    }
    
    res.json({ status: 'ok' });
});
```

### Phase 2: Builder Portal Development

Focus on creating intuitive UI for project creation with step-by-step wizard, real-time validation, and auto-save functionality.

### Phase 3: Website Generation Engine

Build the template rendering engine with SSR for SEO, dynamic routing, and customization layer.

### Phase 4: Marketplace Development

Create the aggregated marketplace with advanced search, map integration, and user accounts.

### Phase 5: Admin Panel

Develop comprehensive admin panel with moderation workflows, analytics dashboards, and system management.

### Phase 6: Advanced Features

Implement marketing automation, mobile apps, API, and additional premium features.

---

## Security Considerations

1. **Authentication & Authorization:**
   - JWT-based authentication
   - Role-based access control (RBAC)
   - API rate limiting
   - OAuth2 for third-party integrations

2. **Data Protection:**
   - Encrypt sensitive data at rest
   - HTTPS enforcement
   - SQL injection prevention (parameterized queries)
   - XSS protection
   - CSRF tokens

3. **Payment Security:**
   - PCI DSS compliance
   - Never store card details
   - Use payment gateway tokenization
   - Secure webhook verification

4. **Privacy Compliance:**
   - GDPR/Indian IT Act compliance
   - Cookie consent
   - Data retention policies
   - Right to deletion
   - Privacy policy and terms of service

5. **Infrastructure Security:**
   - Regular security audits
   - DDoS protection
   - Server hardening
   - Regular backups
   - Disaster recovery plan

---

## Performance Optimization

1. **Frontend:**
   - Code splitting and lazy loading
   - Image optimization (WebP, lazy loading, CDN)
   - Caching strategies
   - Minification and compression

2. **Backend:**
   - Database indexing
   - Query optimization
   - Redis caching
   - Horizontal scaling with load balancers

3. **CDN:**
   - Static asset delivery via CDN
   - Image and video optimization
   - Edge caching

4. **Monitoring:**
   - Application performance monitoring (APM)
   - Error tracking (Sentry)
   - Uptime monitoring
   - Log aggregation

---

## Testing Strategy

1. **Unit Testing:**
   - Test individual functions and components
   - Target 80%+ code coverage

2. **Integration Testing:**
   - Test API endpoints
   - Test third-party integrations
   - Database operations

3. **End-to-End Testing:**
   - User flows (registration, project creation, lead capture)
   - Cross-browser testing
   - Mobile responsiveness testing

4. **Security Testing:**
   - Penetration testing
   - Vulnerability scanning
   - Authentication/authorization testing

5. **Performance Testing:**
   - Load testing
   - Stress testing
   - Database performance testing

---

## Deployment Strategy

1. **Staging Environment:**
   - Mirror production setup
   - Test all changes before production
   - QA and UAT

2. **Production Deployment:**
   - Blue-green deployment
   - Zero-downtime deployments
   - Rollback capability
   - Database migration strategy

3. **CI/CD Pipeline:**
   - Automated testing
   - Automated builds
   - Automated deployments
   - Code quality checks

4. **Monitoring & Alerts:**
   - Server health monitoring
   - Application error tracking
   - Performance metrics
   - Alert on critical issues

---

## Monetization Strategy Implementation

1. **Subscription Management:**
   - Tiered pricing with feature gates
   - Trial period management
   - Automatic billing and renewals
   - Upgrade/downgrade flows
   - Churn prevention (exit surveys, special offers)

2. **Additional Revenue Streams:**
   - Featured listings
   - Premium add-ons (virtual tours, ads management)
   - Transaction fees on bookings
   - Referral commissions from loan partners
   - API access fees
   - White-label licensing
   - Advertising on marketplace

3. **Payment Collection:**
   - Multiple payment methods (cards, UPI, net banking, wallets)
   - Recurring billing automation
   - Dunning management (failed payment recovery)
   - Invoice generation
   - GST compliance

---

## Launch & Growth Plan

### MVP Launch (Months 1-3)
- Core features: Builder registration, project creation, basic templates, subdomain hosting
- Target: 20-50 pilot builders in 1-2 cities
- Focus: Product-market fit, feedback collection

### Growth Phase (Months 4-9)
- Full feature set: Custom domains, CRM, analytics, marketplace
- Target: 200-500 builders across 5-10 cities
- Marketing: Content marketing, builder associations, real estate events

### Scale Phase (Months 10-18)
- Advanced features: Mobile apps, API, white-label, AI features
- Target: 1,000+ builders nationwide
- Expansion: New property types, international markets (starting with tier-1 cities)

### Key Metrics to Track
- Builder acquisition cost (CAC)
- Builder lifetime value (LTV)
- Churn rate
- Monthly recurring revenue (MRR)
- Project listings growth
- Marketplace traffic and conversions
- Lead quality and conversion rates

---

## Support & Maintenance

1. **Customer Support:**
   - Email support (response time: 24 hours)
   - Chat support (business hours)
   - Phone support (Pro/Enterprise tiers)
   - Knowledge base and video tutorials
   - Community forum

2. **Platform Maintenance:**
   - Regular updates and bug fixes
   - Security patches
   - Performance optimization
   - Feature enhancements based on feedback

3. **Builder Success:**
   - Onboarding assistance
   - Best practices guides
   - Success manager (Enterprise tier)
   - Regular check-ins
   - Training webinars

---

## Future Enhancements (Roadmap)

1. **AI & Machine Learning:**
   - Automated property description generation
   - Image enhancement and virtual staging
   - Price prediction models
   - Buyer-project matching algorithm
   - Chatbot with NLP

2. **Blockchain:**
   - Property tokenization
   - Smart contracts for bookings
   - Transparent transaction history

3. **AR/VR:**
   - AR property visualization (mobile app)
   - VR site visits
   - Virtual interior design

4. **IoT Integration:**
   - Smart home integration for luxury projects
   - Live construction progress updates via cameras

5. **Expansion:**
   - Commercial real estate
   - International markets
   - Rental properties
   - Property management services

---

## Development Prioritization

### Phase 1 (Must Have) - Months 1-2
- BS-001 to BS-014: Builder onboarding, project creation, basic hosting
- Focus: Core value proposition for builders

### Phase 2 (Must Have) - Months 2-3
- BS-015 to BS-021: Lead management, analytics, basic marketing
- Focus: ROI for builders

### Phase 3 (Should Have) - Months 3-4
- BS-022 to BS-027: Marketplace, buyer features, ratings
- Focus: Network effects and platform value

### Phase 4 (Should Have) - Months 4-5
- BS-028 to BS-035: Admin panel and operations
- Focus: Scalability and control

### Phase 5 (Nice to Have) - Months 6-8
- BS-036 to BS-047: Advanced features and enhancements
- Focus: Competitive differentiation

---

## Key Success Factors

1. **Product Excellence:**
   - Intuitive UI/UX for non-technical users
   - Fast website performance
   - Mobile-first design
   - Reliable hosting and uptime

2. **Go-to-Market:**
   - Strong value proposition
   - Competitive pricing
   - Effective distribution channels (associations, brokers, events)
   - Content marketing and SEO

3. **Customer Success:**
   - Excellent onboarding experience
   - Proactive support
   - Regular feature updates
   - Community building

4. **Operational Excellence:**
   - Scalable infrastructure
   - Efficient moderation processes
   - Data-driven decision making
   - Cost optimization

---

## Getting Started with Claude Code

### Recommended Development Approach:

1. **Start with Backend API:**
   ```bash
   # Create user authentication, builder registration, basic CRUD for projects
   claude code "Set up Express.js backend with PostgreSQL, implement user authentication with JWT, create builder registration endpoint with email verification"
   ```

2. **Build Database Schema:**
   ```bash
   claude code "Create PostgreSQL schema for builders, projects, leads, subscriptions tables with proper indexes and relationships"
   ```

3. **Develop Admin Panel:**
   ```bash
   claude code "Create React admin dashboard with builder approval workflow, project moderation queue, and analytics dashboard"
   ```

4. **Implement Template System:**
   ```bash
   claude code "Build template rendering engine with 3 responsive templates (modern, classic, luxury) that dynamically populates builder project data"
   ```

5. **Domain & Hosting Logic:**
   ```bash
   claude code "Implement domain availability check with GoDaddy API, automatic DNS configuration, and Nginx virtual host setup for multi-tenant architecture"
   ```

6. **Build Marketplace:**
   ```bash
   claude code "Create public marketplace frontend with search, filters, map view using Google Maps API, and project detail pages"
   ```

### Tips for Working with Claude Code:

- Break down complex features into smaller, manageable tasks
- Provide context about the overall architecture in each request
- Reference this specification document when needed
- Test each component before moving to the next
- Use version control (Git) to track progress
- Start with MVP features and iterate

---

## Conclusion

This comprehensive specification provides a complete roadmap for building a successful PropTech vertical PaaS platform. The user stories cover all aspects from builder onboarding to marketplace operations to admin management.

**Key Differentiators:**
- Vertical-specific features (RERA compliance, floor plans, project types)
- Automated hosting and domain management
- Built-in lead generation and CRM
- Aggregated marketplace for network effects
- Multiple revenue streams

**Success Metrics:**
- Time to first project published: < 30 minutes
- Builder satisfaction: > 4.5/5 stars
- Website uptime: > 99.9%
- Lead quality score: > 70%
- MRR growth: > 20% month-over-month

Start with the MVP (Phases 1-2) to validate the concept with 20-50 pilot builders, then scale based on feedback and traction. Good luck with your development! 🚀
