# Database Schema Documentation

## Overview

This document defines the complete database schema for the PropTech PaaS platform using PostgreSQL.

**Database**: PostgreSQL 15+
**Approach**: Multi-tenant with Row-Level Security (RLS)
**Naming Convention**: snake_case

---

## Entity Relationship Diagram

```
┌─────────────┐         ┌─────────────────┐         ┌──────────────────┐
│    users    │────1:1──│    builders     │────1:M──│    projects      │
└─────────────┘         └─────────────────┘         └──────────────────┘
      │                         │                             │
      │                         │                             │
     1:M                       1:1                           1:M
      │                         │                             │
      ▼                         ▼                             ▼
┌─────────────┐         ┌──────────────┐            ┌───────────────────┐
│  favorites  │         │subscriptions │            │   project_media   │
└─────────────┘         └──────────────┘            └───────────────────┘
                                                              │
                                                             1:M
                                                              │
      ┌───────────────────────────────────────────────────────┤
      │                      │                    │           │
      ▼                      ▼                    ▼           ▼
┌────────────┐      ┌──────────────┐    ┌───────────┐  ┌──────────┐
│   leads    │      │  floor_plans │    │  reviews  │  │ amenities│
└────────────┘      └──────────────┘    └───────────┘  └──────────┘
                                                              │
                                                              │
                                                             M:M
                                                              │
                                                              ▼
                                                    ┌────────────────────┐
                                                    │ project_amenities  │
                                                    └────────────────────┘
```

---

## Core Tables

### 1. users

Stores all system users (Super Admin, Builders, Buyers).

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100),
  role VARCHAR(20) NOT NULL CHECK (role IN ('super_admin', 'builder', 'buyer')),

  -- Verification
  is_email_verified BOOLEAN DEFAULT FALSE,
  is_phone_verified BOOLEAN DEFAULT FALSE,
  email_verification_token VARCHAR(255),
  phone_verification_otp VARCHAR(6),
  otp_expires_at TIMESTAMP,

  -- Password reset
  password_reset_token VARCHAR(255),
  password_reset_expires_at TIMESTAMP,

  -- Security
  last_login_at TIMESTAMP,
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  deleted_at TIMESTAMP,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- Trigger for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 2. builders

Stores builder/developer business information.

```sql
CREATE TABLE builders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Business Info
  business_name VARCHAR(255) NOT NULL,
  business_type VARCHAR(50) CHECK (business_type IN ('individual', 'partnership', 'company', 'llp')),
  gstin VARCHAR(15) UNIQUE,
  pan VARCHAR(10) UNIQUE,
  rera_number VARCHAR(50),

  -- Address
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  country VARCHAR(100) DEFAULT 'India',

  -- Branding
  logo_url TEXT,
  cover_image_url TEXT,
  description TEXT,
  tagline VARCHAR(255),

  -- Social Links (JSON)
  social_links JSONB DEFAULT '{}',
  -- Example: {"facebook": "url", "twitter": "url", "linkedin": "url", "instagram": "url"}

  -- Bank Details (Encrypted)
  bank_details_encrypted TEXT,

  -- Verification
  verification_status VARCHAR(20) DEFAULT 'pending'
    CHECK (verification_status IN ('pending', 'approved', 'rejected', 'suspended')),
  verification_notes TEXT,
  verified_at TIMESTAMP,
  verified_by UUID REFERENCES users(id),

  -- Documents (JSON)
  documents JSONB DEFAULT '{}',
  -- Example: {"gst_certificate": "url", "pan_card": "url", "rera_certificate": "url"}

  -- Contact
  primary_contact_name VARCHAR(255),
  primary_contact_phone VARCHAR(20),
  primary_contact_email VARCHAR(255),

  -- Statistics (denormalized for performance)
  total_projects INTEGER DEFAULT 0,
  published_projects INTEGER DEFAULT 0,
  total_leads INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_builders_user_id ON builders(user_id);
CREATE INDEX idx_builders_verification_status ON builders(verification_status);
CREATE INDEX idx_builders_city ON builders(city);
CREATE INDEX idx_builders_created_at ON builders(created_at DESC);
CREATE INDEX idx_builders_gstin ON builders(gstin);

-- Full-text search
CREATE INDEX idx_builders_business_name_fts ON builders
  USING gin(to_tsvector('english', business_name));
```

### 3. subscriptions

Manages builder subscription plans.

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id UUID NOT NULL REFERENCES builders(id) ON DELETE CASCADE,

  -- Plan Details
  plan VARCHAR(20) NOT NULL CHECK (plan IN ('basic', 'pro', 'enterprise', 'custom')),
  status VARCHAR(20) DEFAULT 'trial'
    CHECK (status IN ('trial', 'active', 'past_due', 'cancelled', 'expired')),

  -- Pricing
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  billing_cycle VARCHAR(20) CHECK (billing_cycle IN ('monthly', 'quarterly', 'annually')),

  -- Dates
  start_date DATE NOT NULL,
  end_date DATE,
  trial_start_date DATE,
  trial_end_date DATE,
  next_billing_date DATE,

  -- Payment Gateway
  razorpay_subscription_id VARCHAR(255) UNIQUE,
  razorpay_customer_id VARCHAR(255),
  razorpay_plan_id VARCHAR(255),

  -- Features (JSON)
  features JSONB DEFAULT '{}',
  -- Example: {"max_projects": 5, "custom_domain": false, "analytics": true}

  -- Cancellation
  cancelled_at TIMESTAMP,
  cancellation_reason TEXT,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_subscriptions_builder_id ON subscriptions(builder_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_end_date ON subscriptions(end_date);
CREATE INDEX idx_subscriptions_razorpay_id ON subscriptions(razorpay_subscription_id);

-- Unique constraint: One active subscription per builder
CREATE UNIQUE INDEX idx_unique_active_subscription
  ON subscriptions(builder_id)
  WHERE status IN ('trial', 'active');
```

### 4. projects

Stores real estate projects.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id UUID NOT NULL REFERENCES builders(id) ON DELETE CASCADE,

  -- Basic Info
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  tagline VARCHAR(255),
  description TEXT,

  -- Property Details
  property_type VARCHAR(50) NOT NULL
    CHECK (property_type IN ('apartment', 'villa', 'plot', 'commercial', 'layout')),
  status VARCHAR(50) DEFAULT 'upcoming'
    CHECK (status IN ('upcoming', 'under_construction', 'ready_to_move', 'completed')),

  -- Location
  address TEXT,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10),
  landmark VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),

  -- Units & Pricing
  total_units INTEGER,
  available_units INTEGER,
  min_price DECIMAL(15, 2),
  max_price DECIMAL(15, 2),
  min_size DECIMAL(10, 2), -- sq.ft
  max_size DECIMAL(10, 2), -- sq.ft
  unit_types JSONB DEFAULT '[]', -- ['1BHK', '2BHK', '3BHK']

  -- Construction
  floor_count INTEGER,
  tower_count INTEGER DEFAULT 1,
  lift_count INTEGER,
  parking_type VARCHAR(50), -- 'covered', 'open', 'stacked'

  -- Legal
  rera_number VARCHAR(100),
  rera_url TEXT,
  approvals JSONB DEFAULT '[]',
  -- [{type: 'building_permit', number: 'XXX', date: '2024-01-01', document_url: 'url'}]

  -- Timeline
  launch_date DATE,
  possession_date DATE,
  construction_stage VARCHAR(50), -- 'planning', 'foundation', 'structure', 'finishing'

  -- Payment & Financing
  payment_plans JSONB DEFAULT '[]',
  -- [{name: 'Construction Linked', down_payment: 20, installments: 'details'}]
  loan_available BOOLEAN DEFAULT TRUE,

  -- Specifications
  specifications JSONB DEFAULT '{}',
  -- {construction: 'RCC', flooring: 'Vitrified', windows: 'UPVC'}

  -- Location Details
  location_advantages TEXT,
  nearby_places JSONB DEFAULT '[]',
  -- [{type: 'school', name: 'XYZ School', distance: 2.5}]
  connectivity_info TEXT,

  -- Contact
  contact_info JSONB DEFAULT '{}',
  -- {sales_office: 'address', phones: [], email: '', timings: ''}

  -- Media
  featured_image_url TEXT,
  brochure_url TEXT,
  video_url TEXT,
  virtual_tour_url TEXT,

  -- SEO
  seo_title VARCHAR(255),
  seo_description TEXT,
  seo_keywords TEXT,
  canonical_url TEXT,

  -- Analytics (denormalized)
  view_count INTEGER DEFAULT 0,
  lead_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  average_rating DECIMAL(3, 2) DEFAULT 0.00,
  review_count INTEGER DEFAULT 0,

  -- Featured Listing
  is_featured BOOLEAN DEFAULT FALSE,
  featured_until TIMESTAMP,
  featured_position INTEGER, -- 1, 2, 3... for ordering

  -- Status & Moderation
  project_status VARCHAR(20) DEFAULT 'draft'
    CHECK (project_status IN ('draft', 'pending_approval', 'approved', 'rejected', 'published', 'archived')),
  moderation_notes TEXT,
  published_at TIMESTAMP,
  rejected_at TIMESTAMP,

  -- Draft Auto-save
  draft_data JSONB,
  last_autosave_at TIMESTAMP,

  -- Soft Delete
  deleted_at TIMESTAMP,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_projects_builder_id ON projects(builder_id);
CREATE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_projects_city ON projects(city);
CREATE INDEX idx_projects_property_type ON projects(property_type);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_project_status ON projects(project_status);
CREATE INDEX idx_projects_price_range ON projects(min_price, max_price);
CREATE INDEX idx_projects_location ON projects USING gist(ll_to_earth(latitude, longitude));
CREATE INDEX idx_projects_is_featured ON projects(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);

-- Full-text search
CREATE INDEX idx_projects_search_fts ON projects
  USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || city));

-- Unique slug per builder
CREATE UNIQUE INDEX idx_unique_project_slug ON projects(builder_id, slug)
  WHERE deleted_at IS NULL;
```

### 5. project_media

Stores project images, videos, and documents.

```sql
CREATE TABLE project_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,

  -- File Info
  media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('image', 'video', 'document', 'floor_plan')),
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  file_name VARCHAR(255),
  file_size INTEGER, -- bytes
  mime_type VARCHAR(100),

  -- Organization
  category VARCHAR(50), -- 'exterior', 'interior', 'amenity', 'location', 'other'
  title VARCHAR(255),
  description TEXT,
  alt_text VARCHAR(255), -- For SEO

  -- Ordering
  display_order INTEGER DEFAULT 0,

  -- Status
  is_primary BOOLEAN DEFAULT FALSE, -- Featured image
  is_published BOOLEAN DEFAULT TRUE,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_project_media_project_id ON project_media(project_id);
CREATE INDEX idx_project_media_type ON project_media(media_type);
CREATE INDEX idx_project_media_order ON project_media(project_id, display_order);
CREATE INDEX idx_project_media_primary ON project_media(project_id) WHERE is_primary = TRUE;
```

### 6. floor_plans

Stores floor plan details and unit configurations.

```sql
CREATE TABLE floor_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,

  -- Plan Details
  name VARCHAR(255) NOT NULL, -- '2BHK - Type A'
  unit_type VARCHAR(50) NOT NULL, -- '2BHK', '3BHK'
  description TEXT,

  -- Dimensions
  carpet_area DECIMAL(10, 2), -- sq.ft
  built_up_area DECIMAL(10, 2), -- sq.ft
  super_built_up_area DECIMAL(10, 2), -- sq.ft

  -- Room Details
  bedrooms INTEGER,
  bathrooms INTEGER,
  balconies INTEGER,

  -- Pricing
  base_price DECIMAL(15, 2),
  price_per_sqft DECIMAL(10, 2),

  -- Availability
  total_units INTEGER,
  available_units INTEGER,
  sold_units INTEGER DEFAULT 0,
  reserved_units INTEGER DEFAULT 0,

  -- Media
  plan_image_url TEXT,
  plan_pdf_url TEXT,

  -- Unit Mapping (JSON)
  unit_details JSONB DEFAULT '[]',
  -- [{tower: 'A', floor: 3, unit: '301', status: 'available'}]

  -- Features
  features JSONB DEFAULT '[]', -- ['modular kitchen', 'false ceiling']

  -- Display
  display_order INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_floor_plans_project_id ON floor_plans(project_id);
CREATE INDEX idx_floor_plans_unit_type ON floor_plans(unit_type);
CREATE INDEX idx_floor_plans_order ON floor_plans(project_id, display_order);
```

### 7. amenities

Master table for amenities.

```sql
CREATE TABLE amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(50), -- 'sports', 'security', 'convenience', 'lifestyle'
  icon_name VARCHAR(100), -- Icon identifier for frontend
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed common amenities
INSERT INTO amenities (name, slug, category, icon_name) VALUES
  ('Swimming Pool', 'swimming-pool', 'sports', 'pool'),
  ('Gymnasium', 'gymnasium', 'sports', 'gym'),
  ('Children Play Area', 'children-play-area', 'lifestyle', 'playground'),
  ('Clubhouse', 'clubhouse', 'lifestyle', 'club'),
  ('24/7 Security', 'security', 'security', 'shield'),
  ('CCTV Surveillance', 'cctv', 'security', 'camera'),
  ('Power Backup', 'power-backup', 'convenience', 'power'),
  ('Elevator', 'elevator', 'convenience', 'elevator'),
  ('Car Parking', 'parking', 'convenience', 'parking'),
  ('Landscaped Gardens', 'gardens', 'lifestyle', 'garden');

CREATE INDEX idx_amenities_slug ON amenities(slug);
CREATE INDEX idx_amenities_category ON amenities(category);
```

### 8. project_amenities

Many-to-many relationship between projects and amenities.

```sql
CREATE TABLE project_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amenity_id UUID NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  additional_info TEXT, -- Optional details about this amenity
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(project_id, amenity_id)
);

-- Indexes
CREATE INDEX idx_project_amenities_project ON project_amenities(project_id);
CREATE INDEX idx_project_amenities_amenity ON project_amenities(amenity_id);
```

### 9. leads

Stores captured leads and inquiries.

```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  builder_id UUID NOT NULL REFERENCES builders(id) ON DELETE CASCADE,

  -- Contact Info
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20) NOT NULL,

  -- Inquiry Details
  message TEXT,
  source VARCHAR(50) DEFAULT 'website'
    CHECK (source IN ('website', 'whatsapp', 'call', 'brochure_download', 'site_visit', 'email', 'chat')),

  -- Lead Management
  status VARCHAR(50) DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'interested', 'site_visit_scheduled',
                      'negotiation', 'closed_won', 'closed_lost', 'not_interested')),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),

  -- Assignment
  assigned_to UUID REFERENCES users(id),
  assigned_at TIMESTAMP,

  -- Follow-up
  follow_up_date DATE,
  last_contacted_at TIMESTAMP,
  notes TEXT,

  -- Conversion
  contacted_at TIMESTAMP,
  converted_at TIMESTAMP,
  conversion_value DECIMAL(15, 2), -- Deal value if won

  -- Metadata
  metadata JSONB DEFAULT '{}',
  -- {ip_address: '', user_agent: '', utm_source: '', utm_campaign: '', page_url: ''}

  -- Communication Log (JSON)
  communication_log JSONB DEFAULT '[]',
  -- [{type: 'call', date: '2024-01-01', notes: 'Discussed pricing', by: 'user_id'}]

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_leads_project_id ON leads(project_id);
CREATE INDEX idx_leads_builder_id ON leads(builder_id);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_phone ON leads(phone);
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_leads_assigned_to ON leads(assigned_to);
CREATE INDEX idx_leads_follow_up ON leads(follow_up_date) WHERE status NOT IN ('closed_won', 'closed_lost');

-- Check for duplicate leads
CREATE INDEX idx_leads_duplicate_check ON leads(phone, project_id, created_at DESC);
```

### 10. domains

Manages custom domains and subdomains.

```sql
CREATE TABLE domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id UUID NOT NULL REFERENCES builders(id) ON DELETE CASCADE,

  -- Domain Info
  domain_name VARCHAR(255) UNIQUE NOT NULL,
  domain_type VARCHAR(20) NOT NULL CHECK (domain_type IN ('subdomain', 'custom')),

  -- Status
  status VARCHAR(20) DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'failed', 'expired', 'suspended')),

  -- Registration (for custom domains)
  registrar VARCHAR(50), -- 'godaddy', 'namecheap', 'external'
  registrar_domain_id VARCHAR(255),
  registered_at TIMESTAMP,
  expires_at TIMESTAMP,
  auto_renew BOOLEAN DEFAULT TRUE,

  -- DNS Configuration
  dns_configured BOOLEAN DEFAULT FALSE,
  dns_configured_at TIMESTAMP,
  nameservers JSONB DEFAULT '[]',

  -- SSL Certificate
  ssl_status VARCHAR(20) DEFAULT 'pending'
    CHECK (ssl_status IN ('pending', 'active', 'expiring', 'expired', 'failed')),
  ssl_provider VARCHAR(50) DEFAULT 'letsencrypt',
  ssl_issued_at TIMESTAMP,
  ssl_expires_at TIMESTAMP,

  -- Verification (for external domains)
  verification_token VARCHAR(255),
  verified_at TIMESTAMP,

  -- Primary Domain Flag
  is_primary BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_domains_builder_id ON domains(builder_id);
CREATE INDEX idx_domains_name ON domains(domain_name);
CREATE INDEX idx_domains_status ON domains(status);
CREATE INDEX idx_domains_expires_at ON domains(expires_at) WHERE domain_type = 'custom';
CREATE INDEX idx_domains_ssl_expires ON domains(ssl_expires_at);

-- Unique primary domain per builder
CREATE UNIQUE INDEX idx_unique_primary_domain
  ON domains(builder_id)
  WHERE is_primary = TRUE;
```

### 11. reviews

User reviews and ratings for projects.

```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  builder_id UUID NOT NULL REFERENCES builders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Rating
  overall_rating DECIMAL(2, 1) NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
  construction_quality_rating DECIMAL(2, 1),
  amenities_rating DECIMAL(2, 1),
  location_rating DECIMAL(2, 1),
  value_for_money_rating DECIMAL(2, 1),
  builder_reputation_rating DECIMAL(2, 1),

  -- Review Content
  title VARCHAR(255),
  review_text TEXT NOT NULL,
  pros TEXT,
  cons TEXT,

  -- Media
  photos JSONB DEFAULT '[]', -- Array of photo URLs

  -- Verification
  is_verified_buyer BOOLEAN DEFAULT FALSE,
  verified_by UUID REFERENCES users(id),
  verified_at TIMESTAMP,

  -- Moderation
  moderation_status VARCHAR(20) DEFAULT 'pending'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  moderation_notes TEXT,
  moderated_by UUID REFERENCES users(id),
  moderated_at TIMESTAMP,

  -- Engagement
  helpful_count INTEGER DEFAULT 0,
  not_helpful_count INTEGER DEFAULT 0,

  -- Builder Response
  builder_response TEXT,
  builder_responded_at TIMESTAMP,
  builder_response_status VARCHAR(20) DEFAULT 'pending'
    CHECK (builder_response_status IN ('pending', 'approved', 'rejected')),

  -- Flags
  is_flagged BOOLEAN DEFAULT FALSE,
  flag_reason TEXT,
  flagged_at TIMESTAMP,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_reviews_project_id ON reviews(project_id);
CREATE INDEX idx_reviews_builder_id ON reviews(builder_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_status ON reviews(moderation_status);
CREATE INDEX idx_reviews_rating ON reviews(overall_rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- Unique: One review per user per project
CREATE UNIQUE INDEX idx_unique_user_project_review
  ON reviews(user_id, project_id);
```

### 12. favorites

User saved/favorited projects.

```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  notes TEXT, -- User's private notes
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(user_id, project_id)
);

-- Indexes
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_project_id ON favorites(project_id);
CREATE INDEX idx_favorites_created_at ON favorites(created_at DESC);
```

---

## Analytics Tables

### 13. analytics_page_views

Tracks page views for analytics.

```sql
CREATE TABLE analytics_page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id UUID REFERENCES builders(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,

  -- Visitor Info
  visitor_id VARCHAR(255), -- Cookie-based or session ID
  ip_address INET,
  user_agent TEXT,
  device_type VARCHAR(20), -- 'desktop', 'mobile', 'tablet'
  browser VARCHAR(50),
  os VARCHAR(50),

  -- Page Info
  page_url TEXT NOT NULL,
  page_path VARCHAR(500),
  referrer TEXT,

  -- UTM Parameters
  utm_source VARCHAR(255),
  utm_medium VARCHAR(255),
  utm_campaign VARCHAR(255),
  utm_term VARCHAR(255),
  utm_content VARCHAR(255),

  -- Location
  country VARCHAR(100),
  city VARCHAR(100),
  region VARCHAR(100),

  -- Session
  session_id VARCHAR(255),
  is_new_visitor BOOLEAN DEFAULT TRUE,

  -- Timing
  page_load_time INTEGER, -- milliseconds
  time_on_page INTEGER, -- seconds

  -- Timestamp
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes (partitioned by date for performance)
CREATE INDEX idx_analytics_builder_date ON analytics_page_views(builder_id, viewed_at DESC);
CREATE INDEX idx_analytics_project_date ON analytics_page_views(project_id, viewed_at DESC);
CREATE INDEX idx_analytics_session ON analytics_page_views(session_id);
CREATE INDEX idx_analytics_viewed_at ON analytics_page_views(viewed_at DESC);

-- Partition by month
CREATE TABLE analytics_page_views_2024_01 PARTITION OF analytics_page_views
  FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
```

### 14. analytics_events

Tracks custom events (clicks, form submissions, etc.).

```sql
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id UUID REFERENCES builders(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,

  -- Event Details
  event_type VARCHAR(100) NOT NULL, -- 'form_submit', 'button_click', 'download', etc.
  event_category VARCHAR(100),
  event_action VARCHAR(100),
  event_label VARCHAR(255),
  event_value DECIMAL(10, 2),

  -- Context
  visitor_id VARCHAR(255),
  session_id VARCHAR(255),
  page_url TEXT,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamp
  occurred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_events_builder_date ON analytics_events(builder_id, occurred_at DESC);
CREATE INDEX idx_events_project_date ON analytics_events(project_id, occurred_at DESC);
CREATE INDEX idx_events_type ON analytics_events(event_type);
```

### 15. analytics_daily_summary

Aggregated daily analytics (generated by cron job).

```sql
CREATE TABLE analytics_daily_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id UUID NOT NULL REFERENCES builders(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,

  -- Date
  summary_date DATE NOT NULL,

  -- Traffic Metrics
  unique_visitors INTEGER DEFAULT 0,
  total_page_views INTEGER DEFAULT 0,
  new_visitors INTEGER DEFAULT 0,
  returning_visitors INTEGER DEFAULT 0,

  -- Engagement
  avg_time_on_site INTEGER, -- seconds
  bounce_rate DECIMAL(5, 2),
  pages_per_session DECIMAL(5, 2),

  -- Conversions
  leads_captured INTEGER DEFAULT 0,
  forms_submitted INTEGER DEFAULT 0,
  calls_made INTEGER DEFAULT 0,
  whatsapp_messages INTEGER DEFAULT 0,
  brochure_downloads INTEGER DEFAULT 0,

  -- Sources (JSON)
  traffic_sources JSONB DEFAULT '{}',
  -- {direct: 100, organic: 50, social: 30, referral: 20}

  -- Locations (JSON)
  top_cities JSONB DEFAULT '[]',
  -- [{city: 'Mumbai', count: 50}, {city: 'Delhi', count: 30}]

  -- Devices
  desktop_visitors INTEGER DEFAULT 0,
  mobile_visitors INTEGER DEFAULT 0,
  tablet_visitors INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(builder_id, project_id, summary_date)
);

-- Indexes
CREATE INDEX idx_daily_summary_builder_date ON analytics_daily_summary(builder_id, summary_date DESC);
CREATE INDEX idx_daily_summary_project_date ON analytics_daily_summary(project_id, summary_date DESC);
```

---

## Admin & System Tables

### 16. moderation_queue

Tracks content awaiting moderation.

```sql
CREATE TABLE moderation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Item Details
  item_type VARCHAR(50) NOT NULL CHECK (item_type IN ('project', 'review', 'builder_profile', 'builder_response')),
  item_id UUID NOT NULL,
  builder_id UUID REFERENCES builders(id),

  -- Status
  status VARCHAR(20) DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_review', 'approved', 'rejected', 'escalated')),
  priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),

  -- Moderation
  assigned_to UUID REFERENCES users(id),
  assigned_at TIMESTAMP,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP,
  moderation_notes TEXT,
  rejection_reason TEXT,

  -- Flags
  auto_flagged BOOLEAN DEFAULT FALSE,
  flag_reasons JSONB DEFAULT '[]',

  -- SLA
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sla_due_at TIMESTAMP, -- 24 hours from submission

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_moderation_status ON moderation_queue(status);
CREATE INDEX idx_moderation_priority ON moderation_queue(priority);
CREATE INDEX idx_moderation_assigned ON moderation_queue(assigned_to);
CREATE INDEX idx_moderation_type ON moderation_queue(item_type);
CREATE INDEX idx_moderation_sla ON moderation_queue(sla_due_at) WHERE status = 'pending';
```

### 17. support_tickets

Customer support tickets.

```sql
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number VARCHAR(20) UNIQUE NOT NULL, -- T-2024-00001

  -- Requester
  user_id UUID REFERENCES users(id),
  builder_id UUID REFERENCES builders(id),
  requester_name VARCHAR(255) NOT NULL,
  requester_email VARCHAR(255) NOT NULL,
  requester_phone VARCHAR(20),

  -- Ticket Details
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) CHECK (category IN ('technical', 'billing', 'account', 'content', 'feature_request', 'other')),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),

  -- Status
  status VARCHAR(20) DEFAULT 'new'
    CHECK (status IN ('new', 'open', 'in_progress', 'waiting_on_customer', 'resolved', 'closed', 'reopened')),

  -- Assignment
  assigned_to UUID REFERENCES users(id),
  assigned_at TIMESTAMP,

  -- Resolution
  resolution TEXT,
  resolved_at TIMESTAMP,
  resolved_by UUID REFERENCES users(id),
  closed_at TIMESTAMP,

  -- Satisfaction
  satisfaction_rating INTEGER CHECK (satisfaction_rating >= 1 AND satisfaction_rating <= 5),
  satisfaction_feedback TEXT,

  -- Attachments
  attachments JSONB DEFAULT '[]',

  -- SLA
  first_response_at TIMESTAMP,
  first_response_sla_met BOOLEAN,
  resolution_sla_met BOOLEAN,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_tickets_number ON support_tickets(ticket_number);
CREATE INDEX idx_tickets_user ON support_tickets(user_id);
CREATE INDEX idx_tickets_builder ON support_tickets(builder_id);
CREATE INDEX idx_tickets_status ON support_tickets(status);
CREATE INDEX idx_tickets_assigned ON support_tickets(assigned_to);
CREATE INDEX idx_tickets_created_at ON support_tickets(created_at DESC);

-- Auto-generate ticket number
CREATE SEQUENCE ticket_number_seq START 1;
```

### 18. ticket_messages

Messages/replies in support tickets.

```sql
CREATE TABLE ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,

  -- Sender
  user_id UUID REFERENCES users(id),
  sender_name VARCHAR(255) NOT NULL,
  sender_type VARCHAR(20) CHECK (sender_type IN ('customer', 'support', 'system')),

  -- Message
  message TEXT NOT NULL,
  is_internal_note BOOLEAN DEFAULT FALSE, -- Internal notes not visible to customer

  -- Attachments
  attachments JSONB DEFAULT '[]',

  -- Timestamp
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_ticket_messages_ticket ON ticket_messages(ticket_id, created_at);
CREATE INDEX idx_ticket_messages_user ON ticket_messages(user_id);
```

### 19. audit_logs

System-wide audit trail.

```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Actor
  user_id UUID REFERENCES users(id),
  user_email VARCHAR(255),
  user_role VARCHAR(20),

  -- Action
  action VARCHAR(100) NOT NULL, -- 'create', 'update', 'delete', 'login', 'approve', etc.
  resource_type VARCHAR(50) NOT NULL, -- 'project', 'builder', 'user', etc.
  resource_id UUID,

  -- Details
  description TEXT,
  changes JSONB, -- Before/after values for updates
  metadata JSONB DEFAULT '{}', -- IP, user agent, etc.

  -- Timestamp
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_audit_user ON audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created_at ON audit_logs(created_at DESC);

-- Partition by month for performance
```

### 20. system_settings

Global system configuration.

```sql
CREATE TABLE system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE, -- Can be exposed to frontend
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed common settings
INSERT INTO system_settings (key, value, description, is_public) VALUES
  ('subscription_plans', '{}', 'Subscription plan configurations', true),
  ('featured_listing_prices', '{}', 'Pricing for featured listings', false),
  ('email_templates', '{}', 'Email template configurations', false),
  ('sms_templates', '{}', 'SMS template configurations', false),
  ('maintenance_mode', 'false', 'Enable/disable maintenance mode', true),
  ('max_file_upload_size', '10485760', 'Max file upload size in bytes (10MB)', false);
```

---

## Helper Functions

### Update timestamp function

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Generate slug function

```sql
CREATE OR REPLACE FUNCTION generate_slug(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(
    regexp_replace(
      regexp_replace(input_text, '[^a-zA-Z0-9\s-]', '', 'g'),
      '\s+', '-', 'g'
    )
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

### Calculate distance between coordinates

```sql
CREATE EXTENSION IF NOT EXISTS earthdistance CASCADE;

-- Example usage:
-- SELECT * FROM projects
-- WHERE earth_distance(
--   ll_to_earth(latitude, longitude),
--   ll_to_earth(19.0760, 72.8777)
-- ) < 5000; -- Within 5km
```

---

## Row-Level Security (RLS)

### Enable RLS for multi-tenant tables

```sql
-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_page_views ENABLE ROW LEVEL SECURITY;

-- Policy: Builders can only see their own data
CREATE POLICY builder_isolation_policy ON projects
  FOR ALL
  USING (builder_id = current_setting('app.current_builder_id')::UUID);

CREATE POLICY builder_leads_policy ON leads
  FOR ALL
  USING (builder_id = current_setting('app.current_builder_id')::UUID);

-- Policy: Super admins can see everything
CREATE POLICY admin_all_access_policy ON projects
  FOR ALL
  TO admin_role
  USING (true);
```

---

## Indexes Summary

**Critical Indexes** (must have):
- Primary keys (automatic)
- Foreign keys (explicit)
- Frequently queried columns (status, dates)
- Full-text search columns
- Geospatial queries

**Performance Considerations**:
- Use partial indexes for filtered queries
- Use composite indexes for multi-column queries
- Monitor index usage and remove unused ones
- Consider index bloat and rebuild periodically

---

## Backup & Maintenance

### Daily Tasks
```sql
-- Vacuum analyze (automated via pg_cron or external scheduler)
VACUUM ANALYZE;

-- Check for long-running queries
SELECT * FROM pg_stat_activity WHERE state = 'active';

-- Reindex if needed (monthly)
REINDEX DATABASE proptech_platform;
```

### Retention Policies
- **audit_logs**: 1 year
- **analytics_page_views**: 2 years (partition and archive)
- **support_tickets**: Indefinite (closed tickets archived after 1 year)
- **soft-deleted records**: Permanent delete after 90 days

---

**Document Version**: 1.0
**Last Updated**: 2025-11-14
**Database Version**: PostgreSQL 15+
