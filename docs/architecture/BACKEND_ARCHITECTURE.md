# Backend Architecture - Class & Function Blueprints

## Table of Contents
1. [Project Structure](#project-structure)
2. [Core Modules](#core-modules)
3. [Models](#models)
4. [Controllers](#controllers)
5. [Services](#services)
6. [Middleware](#middleware)
7. [Utilities](#utilities)
8. [Integrations](#integrations)

---

## Project Structure

```
backend/
├── src/
│   ├── app.js                      # Express app initialization
│   ├── server.js                   # Server entry point
│   ├── config/
│   │   ├── database.js             # Database configuration
│   │   ├── redis.js                # Redis configuration
│   │   ├── aws.js                  # AWS S3 configuration
│   │   ├── jwt.js                  # JWT configuration
│   │   └── constants.js            # Application constants
│   ├── controllers/                # Request handlers
│   │   ├── auth.controller.js
│   │   ├── builder.controller.js
│   │   ├── project.controller.js
│   │   ├── lead.controller.js
│   │   ├── analytics.controller.js
│   │   ├── marketplace.controller.js
│   │   ├── admin.controller.js
│   │   └── integration.controller.js
│   ├── services/                   # Business logic
│   │   ├── auth.service.js
│   │   ├── builder.service.js
│   │   ├── project.service.js
│   │   ├── lead.service.js
│   │   ├── analytics.service.js
│   │   ├── domain.service.js
│   │   ├── template.service.js
│   │   ├── notification.service.js
│   │   └── cache.service.js
│   ├── models/                     # Database models
│   │   ├── User.js
│   │   ├── Builder.js
│   │   ├── Project.js
│   │   ├── Lead.js
│   │   ├── Subscription.js
│   │   ├── Domain.js
│   │   ├── Review.js
│   │   └── index.js
│   ├── middlewares/                # Express middlewares
│   │   ├── auth.middleware.js
│   │   ├── tenant.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── error.middleware.js
│   │   ├── ratelimit.middleware.js
│   │   └── upload.middleware.js
│   ├── routes/                     # API routes
│   │   ├── auth.routes.js
│   │   ├── builder.routes.js
│   │   ├── project.routes.js
│   │   ├── lead.routes.js
│   │   ├── analytics.routes.js
│   │   ├── marketplace.routes.js
│   │   ├── admin.routes.js
│   │   └── index.js
│   ├── validators/                 # Input validation schemas
│   │   ├── auth.validator.js
│   │   ├── builder.validator.js
│   │   ├── project.validator.js
│   │   └── lead.validator.js
│   ├── utils/                      # Utility functions
│   │   ├── logger.js
│   │   ├── response.js
│   │   ├── errors.js
│   │   ├── encryption.js
│   │   └── helpers.js
│   ├── integrations/               # Third-party integrations
│   │   ├── payment/
│   │   │   ├── razorpay.js
│   │   │   └── payment.interface.js
│   │   ├── domain/
│   │   │   ├── godaddy.js
│   │   │   └── domain.interface.js
│   │   ├── email/
│   │   │   ├── sendgrid.js
│   │   │   └── email.interface.js
│   │   ├── sms/
│   │   │   ├── twilio.js
│   │   │   └── sms.interface.js
│   │   ├── maps/
│   │   │   └── google-maps.js
│   │   └── ads/
│   │       ├── facebook-ads.js
│   │       └── google-ads.js
│   ├── jobs/                       # Background jobs
│   │   ├── email.job.js
│   │   ├── analytics.job.js
│   │   ├── domain-renewal.job.js
│   │   └── subscription.job.js
│   └── websockets/                 # WebSocket handlers
│       ├── notification.socket.js
│       └── analytics.socket.js
├── config/
│   ├── .env.example
│   └── .env
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── scripts/
│   ├── seed.js
│   └── migrate.js
├── package.json
├── Dockerfile
└── docker-compose.yml
```

---

## Core Modules

### 1. Application Entry Point (app.js)

```javascript
/**
 * Express Application Configuration
 * Initializes middleware, routes, and error handlers
 */

class Application {
  /**
   * Initialize Express application
   * @returns {Express} - Configured Express app
   */
  static initialize() {}

  /**
   * Configure middleware stack
   * - Body parser
   * - CORS
   * - Helmet (security headers)
   * - Rate limiting
   * - Request logging
   * @param {Express} app - Express application
   */
  static configureMiddleware(app) {}

  /**
   * Configure API routes
   * @param {Express} app - Express application
   */
  static configureRoutes(app) {}

  /**
   * Configure error handlers
   * @param {Express} app - Express application
   */
  static configureErrorHandlers(app) {}

  /**
   * Start the server
   * @param {number} port - Port number
   * @returns {Promise<Server>}
   */
  static start(port) {}
}
```

### 2. Server Entry Point (server.js)

```javascript
/**
 * Server Bootstrap
 * Handles database connection, Redis connection, and server startup
 */

class Server {
  /**
   * Bootstrap the application
   * - Connect to database
   * - Connect to Redis
   * - Initialize background jobs
   * - Start Express server
   * @returns {Promise<void>}
   */
  static async bootstrap() {}

  /**
   * Graceful shutdown handler
   * - Close database connections
   * - Complete pending jobs
   * - Close server
   * @param {string} signal - Shutdown signal (SIGTERM, SIGINT)
   */
  static async shutdown(signal) {}
}
```

---

## Models

### User Model (User.js)

```javascript
/**
 * User Model
 * Represents system users (Super Admin, Builder, Buyer)
 *
 * @table users
 * @relations
 *   - hasOne: Builder
 *   - hasMany: Favorite, Review
 */

class User {
  /**
   * @property {UUID} id - Primary key
   * @property {string} email - Unique email
   * @property {string} password - Hashed password
   * @property {string} phone - Phone number with country code
   * @property {string} firstName
   * @property {string} lastName
   * @property {enum} role - 'super_admin' | 'builder' | 'buyer'
   * @property {boolean} isEmailVerified
   * @property {boolean} isPhoneVerified
   * @property {string} emailVerificationToken
   * @property {string} phoneVerificationOTP
   * @property {Date} otpExpiresAt
   * @property {Date} lastLoginAt
   * @property {boolean} isActive
   * @property {Date} createdAt
   * @property {Date} updatedAt
   */

  /**
   * Create a new user
   * @param {Object} userData - User data
   * @returns {Promise<User>}
   */
  static async create(userData) {}

  /**
   * Find user by email
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  static async findByEmail(email) {}

  /**
   * Find user by ID
   * @param {UUID} id
   * @returns {Promise<User|null>}
   */
  static async findById(id) {}

  /**
   * Update user
   * @param {UUID} id
   * @param {Object} updates
   * @returns {Promise<User>}
   */
  static async update(id, updates) {}

  /**
   * Compare password
   * @param {string} plainPassword
   * @returns {Promise<boolean>}
   */
  async comparePassword(plainPassword) {}

  /**
   * Generate verification token
   * @returns {string}
   */
  generateVerificationToken() {}

  /**
   * Generate OTP for phone verification
   * @returns {string}
   */
  generateOTP() {}

  /**
   * Convert to JSON (exclude sensitive fields)
   * @returns {Object}
   */
  toJSON() {}
}
```

### Builder Model (Builder.js)

```javascript
/**
 * Builder Model
 * Represents real estate builders/developers
 *
 * @table builders
 * @relations
 *   - belongsTo: User
 *   - hasOne: Subscription
 *   - hasMany: Project, Domain
 */

class Builder {
  /**
   * @property {UUID} id - Primary key
   * @property {UUID} userId - Foreign key to users
   * @property {string} businessName
   * @property {string} gstin - GST Identification Number
   * @property {string} pan - PAN card number
   * @property {string} reraNumber - RERA registration number
   * @property {enum} businessType - 'individual' | 'partnership' | 'company' | 'llp'
   * @property {string} address
   * @property {string} city
   * @property {string} state
   * @property {string} pincode
   * @property {string} logoUrl
   * @property {text} description
   * @property {json} socialLinks - {facebook, twitter, linkedin, instagram}
   * @property {json} bankDetails - Encrypted bank account details
   * @property {enum} verificationStatus - 'pending' | 'approved' | 'rejected' | 'suspended'
   * @property {string} verificationNotes - Admin notes
   * @property {Date} verifiedAt
   * @property {json} documents - {gstCert, panCard, reraCert}
   * @property {Date} createdAt
   * @property {Date} updatedAt
   */

  /**
   * Create builder profile
   * @param {UUID} userId
   * @param {Object} builderData
   * @returns {Promise<Builder>}
   */
  static async create(userId, builderData) {}

  /**
   * Find builder by ID
   * @param {UUID} id
   * @param {Object} options - Include relations
   * @returns {Promise<Builder|null>}
   */
  static async findById(id, options = {}) {}

  /**
   * Find builder by user ID
   * @param {UUID} userId
   * @returns {Promise<Builder|null>}
   */
  static async findByUserId(userId) {}

  /**
   * Find builder by domain
   * @param {string} domain
   * @returns {Promise<Builder|null>}
   */
  static async findByDomain(domain) {}

  /**
   * Update builder profile
   * @param {UUID} id
   * @param {Object} updates
   * @returns {Promise<Builder>}
   */
  static async update(id, updates) {}

  /**
   * Update verification status
   * @param {UUID} id
   * @param {string} status - 'approved' | 'rejected' | 'suspended'
   * @param {string} notes - Admin notes
   * @returns {Promise<Builder>}
   */
  static async updateVerificationStatus(id, status, notes) {}

  /**
   * Get all builders with pagination and filters
   * @param {Object} filters - {status, city, search}
   * @param {Object} pagination - {page, limit}
   * @returns {Promise<{rows: Builder[], count: number}>}
   */
  static async findAll(filters, pagination) {}

  /**
   * Get builder statistics
   * @param {UUID} builderId
   * @returns {Promise<Object>} - {totalProjects, totalLeads, conversionRate}
   */
  static async getStatistics(builderId) {}
}
```

### Project Model (Project.js)

```javascript
/**
 * Project Model
 * Represents real estate projects
 *
 * @table projects
 * @relations
 *   - belongsTo: Builder
 *   - hasMany: ProjectMedia, FloorPlan, Lead, Review, ProjectAmenity
 */

class Project {
  /**
   * @property {UUID} id - Primary key
   * @property {UUID} builderId - Foreign key to builders
   * @property {string} name - Project name
   * @property {string} slug - URL-friendly name
   * @property {string} tagline
   * @property {text} description
   * @property {enum} propertyType - 'apartment' | 'villa' | 'plot' | 'commercial' | 'layout'
   * @property {enum} status - 'upcoming' | 'under_construction' | 'ready_to_move' | 'completed'
   * @property {enum} projectStatus - 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'published'
   * @property {string} address
   * @property {string} city
   * @property {string} state
   * @property {string} pincode
   * @property {string} landmark
   * @property {decimal} latitude
   * @property {decimal} longitude
   * @property {integer} totalUnits
   * @property {integer} availableUnits
   * @property {decimal} minPrice
   * @property {decimal} maxPrice
   * @property {decimal} minSize - In sq.ft
   * @property {decimal} maxSize - In sq.ft
   * @property {json} unitTypes - ['1BHK', '2BHK', '3BHK']
   * @property {integer} floorCount
   * @property {integer} liftCount
   * @property {string} reraNumber
   * @property {Date} launchDate
   * @property {Date} possessionDate
   * @property {json} approvals - [{type, number, date}]
   * @property {json} paymentPlans - [{name, description, terms}]
   * @property {json} specifications - {construction, flooring, fixtures}
   * @property {text} locationAdvantages
   * @property {json} nearbyPlaces - [{type, name, distance}]
   * @property {json} contactInfo - {salesOffice, phones, email, timings}
   * @property {string} brochureUrl
   * @property {string} featuredImageUrl
   * @property {integer} viewCount
   * @property {integer} leadCount
   * @property {decimal} averageRating
   * @property {integer} reviewCount
   * @property {boolean} isFeatured
   * @property {Date} featuredUntil
   * @property {json} seoMeta - {title, description, keywords}
   * @property {Date} publishedAt
   * @property {Date} createdAt
   * @property {Date} updatedAt
   */

  /**
   * Create new project
   * @param {UUID} builderId
   * @param {Object} projectData
   * @returns {Promise<Project>}
   */
  static async create(builderId, projectData) {}

  /**
   * Find project by ID
   * @param {UUID} id
   * @param {Object} options - Include relations
   * @returns {Promise<Project|null>}
   */
  static async findById(id, options = {}) {}

  /**
   * Find project by slug
   * @param {string} slug
   * @param {UUID} builderId
   * @returns {Promise<Project|null>}
   */
  static async findBySlug(slug, builderId) {}

  /**
   * Update project
   * @param {UUID} id
   * @param {Object} updates
   * @returns {Promise<Project>}
   */
  static async update(id, updates) {}

  /**
   * Delete project (soft delete)
   * @param {UUID} id
   * @returns {Promise<boolean>}
   */
  static async delete(id) {}

  /**
   * Get projects with filters and pagination
   * @param {Object} filters - {builderId, propertyType, city, status, minPrice, maxPrice, search}
   * @param {Object} pagination - {page, limit, sortBy, order}
   * @returns {Promise<{rows: Project[], count: number}>}
   */
  static async findAll(filters, pagination) {}

  /**
   * Get projects within map bounds
   * @param {Object} bounds - {north, south, east, west}
   * @param {Object} filters
   * @returns {Promise<Project[]>}
   */
  static async findByMapBounds(bounds, filters) {}

  /**
   * Increment view count
   * @param {UUID} id
   * @returns {Promise<void>}
   */
  static async incrementViewCount(id) {}

  /**
   * Update project status
   * @param {UUID} id
   * @param {string} status - 'approved' | 'rejected'
   * @param {string} notes
   * @returns {Promise<Project>}
   */
  static async updateProjectStatus(id, status, notes) {}

  /**
   * Generate unique slug
   * @param {string} name
   * @param {UUID} builderId
   * @returns {Promise<string>}
   */
  static async generateSlug(name, builderId) {}

  /**
   * Get similar projects
   * @param {UUID} projectId
   * @param {number} limit
   * @returns {Promise<Project[]>}
   */
  static async getSimilarProjects(projectId, limit = 6) {}

  /**
   * Update SEO metadata
   * @param {UUID} id
   * @param {Object} seoData
   * @returns {Promise<Project>}
   */
  static async updateSEO(id, seoData) {}
}
```

### Lead Model (Lead.js)

```javascript
/**
 * Lead Model
 * Represents captured leads/inquiries
 *
 * @table leads
 * @relations
 *   - belongsTo: Project, Builder
 */

class Lead {
  /**
   * @property {UUID} id - Primary key
   * @property {UUID} projectId - Foreign key to projects
   * @property {UUID} builderId - Foreign key to builders
   * @property {string} name
   * @property {string} email
   * @property {string} phone
   * @property {text} message
   * @property {enum} source - 'website' | 'whatsapp' | 'call' | 'brochure_download' | 'site_visit'
   * @property {enum} status - 'new' | 'contacted' | 'interested' | 'site_visit_scheduled' | 'negotiation' | 'closed_won' | 'closed_lost'
   * @property {text} notes
   * @property {UUID} assignedTo - Sales team member
   * @property {Date} followUpDate
   * @property {Date} contactedAt
   * @property {Date} convertedAt
   * @property {json} metadata - {ipAddress, userAgent, utmParams}
   * @property {Date} createdAt
   * @property {Date} updatedAt
   */

  /**
   * Create new lead
   * @param {Object} leadData
   * @returns {Promise<Lead>}
   */
  static async create(leadData) {}

  /**
   * Find lead by ID
   * @param {UUID} id
   * @returns {Promise<Lead|null>}
   */
  static async findById(id) {}

  /**
   * Get leads with filters and pagination
   * @param {Object} filters - {builderId, projectId, status, dateRange, source}
   * @param {Object} pagination - {page, limit, sortBy}
   * @returns {Promise<{rows: Lead[], count: number}>}
   */
  static async findAll(filters, pagination) {}

  /**
   * Update lead status
   * @param {UUID} id
   * @param {string} status
   * @param {string} notes
   * @returns {Promise<Lead>}
   */
  static async updateStatus(id, status, notes) {}

  /**
   * Assign lead to team member
   * @param {UUID} id
   * @param {UUID} userId
   * @returns {Promise<Lead>}
   */
  static async assignTo(id, userId) {}

  /**
   * Check for duplicate lead
   * @param {string} phone
   * @param {UUID} projectId
   * @param {number} hours - Within last X hours
   * @returns {Promise<Lead|null>}
   */
  static async checkDuplicate(phone, projectId, hours = 24) {}

  /**
   * Get lead statistics
   * @param {UUID} builderId
   * @param {Object} dateRange - {startDate, endDate}
   * @returns {Promise<Object>} - {total, byStatus, bySource, conversionRate}
   */
  static async getStatistics(builderId, dateRange) {}

  /**
   * Export leads to CSV
   * @param {Object} filters
   * @returns {Promise<string>} - CSV content
   */
  static async exportToCSV(filters) {}
}
```

### Subscription Model (Subscription.js)

```javascript
/**
 * Subscription Model
 * Represents builder subscription plans
 *
 * @table subscriptions
 * @relations
 *   - belongsTo: Builder
 */

class Subscription {
  /**
   * @property {UUID} id - Primary key
   * @property {UUID} builderId - Foreign key to builders
   * @property {enum} plan - 'basic' | 'pro' | 'enterprise'
   * @property {enum} status - 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired'
   * @property {decimal} amount
   * @property {enum} billingCycle - 'monthly' | 'quarterly' | 'annually'
   * @property {Date} startDate
   * @property {Date} endDate
   * @property {Date} trialEndDate
   * @property {Date} nextBillingDate
   * @property {string} razorpaySubscriptionId
   * @property {string} razorpayCustomerId
   * @property {json} features - {maxProjects, customDomain, analytics}
   * @property {Date} cancelledAt
   * @property {string} cancellationReason
   * @property {Date} createdAt
   * @property {Date} updatedAt
   */

  /**
   * Create subscription
   * @param {UUID} builderId
   * @param {Object} subscriptionData
   * @returns {Promise<Subscription>}
   */
  static async create(builderId, subscriptionData) {}

  /**
   * Find active subscription
   * @param {UUID} builderId
   * @returns {Promise<Subscription|null>}
   */
  static async findActiveByBuilderId(builderId) {}

  /**
   * Update subscription status
   * @param {UUID} id
   * @param {string} status
   * @returns {Promise<Subscription>}
   */
  static async updateStatus(id, status) {}

  /**
   * Cancel subscription
   * @param {UUID} id
   * @param {string} reason
   * @returns {Promise<Subscription>}
   */
  static async cancel(id, reason) {}

  /**
   * Upgrade/downgrade plan
   * @param {UUID} id
   * @param {string} newPlan
   * @returns {Promise<Subscription>}
   */
  static async changePlan(id, newPlan) {}

  /**
   * Check if feature is available
   * @param {UUID} builderId
   * @param {string} feature - 'customDomain' | 'advancedAnalytics' | 'whatsappIntegration'
   * @returns {Promise<boolean>}
   */
  static async hasFeatureAccess(builderId, feature) {}

  /**
   * Get expiring subscriptions
   * @param {number} daysBeforeExpiry
   * @returns {Promise<Subscription[]>}
   */
  static async getExpiringSubscriptions(daysBeforeExpiry = 7) {}
}
```

---

## Controllers

### Auth Controller (auth.controller.js)

```javascript
/**
 * Authentication Controller
 * Handles user authentication, registration, and verification
 */

class AuthController {
  /**
   * Register new user
   * POST /api/auth/register
   * @param {Request} req - {email, password, phone, firstName, lastName, role}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {user, tokens}, message}
   */
  static async register(req, res, next) {}

  /**
   * Login user
   * POST /api/auth/login
   * @param {Request} req - {email, password}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {user, tokens}, message}
   */
  static async login(req, res, next) {}

  /**
   * Refresh access token
   * POST /api/auth/refresh
   * @param {Request} req - {refreshToken}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {accessToken}, message}
   */
  static async refreshToken(req, res, next) {}

  /**
   * Logout user
   * POST /api/auth/logout
   * @param {Request} req - Headers: {Authorization}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async logout(req, res, next) {}

  /**
   * Send email verification
   * POST /api/auth/verify-email/send
   * @param {Request} req - {email}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async sendEmailVerification(req, res, next) {}

  /**
   * Verify email with token
   * GET /api/auth/verify-email/:token
   * @param {Request} req - Params: {token}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async verifyEmail(req, res, next) {}

  /**
   * Send phone OTP
   * POST /api/auth/verify-phone/send
   * @param {Request} req - {phone}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async sendPhoneOTP(req, res, next) {}

  /**
   * Verify phone with OTP
   * POST /api/auth/verify-phone/verify
   * @param {Request} req - {phone, otp}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async verifyPhone(req, res, next) {}

  /**
   * Request password reset
   * POST /api/auth/password/reset-request
   * @param {Request} req - {email}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async requestPasswordReset(req, res, next) {}

  /**
   * Reset password with token
   * POST /api/auth/password/reset
   * @param {Request} req - {token, newPassword}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async resetPassword(req, res, next) {}

  /**
   * Change password (authenticated)
   * POST /api/auth/password/change
   * @param {Request} req - {currentPassword, newPassword}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async changePassword(req, res, next) {}

  /**
   * Get current user profile
   * GET /api/auth/me
   * @param {Request} req - Headers: {Authorization}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {user}}
   */
  static async getCurrentUser(req, res, next) {}
}
```

### Builder Controller (builder.controller.js)

```javascript
/**
 * Builder Controller
 * Handles builder profile management
 */

class BuilderController {
  /**
   * Create builder profile
   * POST /api/builders
   * @param {Request} req - Builder data with documents
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {builder}, message}
   */
  static async createProfile(req, res, next) {}

  /**
   * Get builder profile
   * GET /api/builders/:id
   * @param {Request} req - Params: {id}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {builder}}
   */
  static async getProfile(req, res, next) {}

  /**
   * Update builder profile
   * PUT /api/builders/:id
   * @param {Request} req - Builder updates
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {builder}, message}
   */
  static async updateProfile(req, res, next) {}

  /**
   * Upload builder logo
   * POST /api/builders/:id/logo
   * @param {Request} req - File upload
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {logoUrl}, message}
   */
  static async uploadLogo(req, res, next) {}

  /**
   * Upload verification documents
   * POST /api/builders/:id/documents
   * @param {Request} req - Multiple file uploads
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {documents}, message}
   */
  static async uploadDocuments(req, res, next) {}

  /**
   * Get builder statistics
   * GET /api/builders/:id/statistics
   * @param {Request} req - Params: {id}, Query: {dateRange}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {stats}}
   */
  static async getStatistics(req, res, next) {}

  /**
   * Get builder by domain
   * GET /api/builders/domain/:domain
   * @param {Request} req - Params: {domain}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {builder}}
   */
  static async getByDomain(req, res, next) {}
}
```

### Project Controller (project.controller.js)

```javascript
/**
 * Project Controller
 * Handles project CRUD operations
 */

class ProjectController {
  /**
   * Create new project
   * POST /api/projects
   * @param {Request} req - Project data
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {project}, message}
   */
  static async create(req, res, next) {}

  /**
   * Get project by ID
   * GET /api/projects/:id
   * @param {Request} req - Params: {id}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {project}}
   */
  static async getById(req, res, next) {}

  /**
   * Get project by slug
   * GET /api/projects/slug/:slug
   * @param {Request} req - Params: {slug}, Query: {builderId}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {project}}
   */
  static async getBySlug(req, res, next) {}

  /**
   * Update project
   * PUT /api/projects/:id
   * @param {Request} req - Project updates
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {project}, message}
   */
  static async update(req, res, next) {}

  /**
   * Delete project
   * DELETE /api/projects/:id
   * @param {Request} req - Params: {id}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async delete(req, res, next) {}

  /**
   * Get all projects (builder's own or marketplace)
   * GET /api/projects
   * @param {Request} req - Query: {filters, pagination}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {projects, pagination}}
   */
  static async getAll(req, res, next) {}

  /**
   * Upload project media
   * POST /api/projects/:id/media
   * @param {Request} req - Multiple file uploads
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {media}, message}
   */
  static async uploadMedia(req, res, next) {}

  /**
   * Delete project media
   * DELETE /api/projects/:id/media/:mediaId
   * @param {Request} req - Params: {id, mediaId}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async deleteMedia(req, res, next) {}

  /**
   * Add floor plan
   * POST /api/projects/:id/floor-plans
   * @param {Request} req - Floor plan data with image
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {floorPlan}, message}
   */
  static async addFloorPlan(req, res, next) {}

  /**
   * Update floor plan
   * PUT /api/projects/:id/floor-plans/:planId
   * @param {Request} req - Floor plan updates
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {floorPlan}, message}
   */
  static async updateFloorPlan(req, res, next) {}

  /**
   * Delete floor plan
   * DELETE /api/projects/:id/floor-plans/:planId
   * @param {Request} req - Params: {id, planId}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async deleteFloorPlan(req, res, next) {}

  /**
   * Publish project for review
   * POST /api/projects/:id/publish
   * @param {Request} req - Params: {id}
   * @param {Response} res
   * @returns {Promise<void>} - {success, message}
   */
  static async publish(req, res, next) {}

  /**
   * Get similar projects
   * GET /api/projects/:id/similar
   * @param {Request} req - Params: {id}, Query: {limit}
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {projects}}
   */
  static async getSimilar(req, res, next) {}

  /**
   * Update SEO metadata
   * PUT /api/projects/:id/seo
   * @param {Request} req - SEO data
   * @param {Response} res
   * @returns {Promise<void>} - {success, data: {project}, message}
   */
  static async updateSEO(req, res, next) {}
}
```

---

## Services

### Auth Service (auth.service.js)

```javascript
/**
 * Authentication Service
 * Business logic for authentication operations
 */

class AuthService {
  /**
   * Register new user
   * @param {Object} userData - {email, password, phone, firstName, lastName, role}
   * @returns {Promise<{user: User, tokens: {accessToken, refreshToken}}>}
   * @throws {ValidationError} - Invalid input
   * @throws {ConflictError} - Email/phone already exists
   */
  static async register(userData) {}

  /**
   * Authenticate user
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{user: User, tokens: {accessToken, refreshToken}}>}
   * @throws {UnauthorizedError} - Invalid credentials
   */
  static async login(email, password) {}

  /**
   * Generate JWT tokens
   * @param {User} user
   * @returns {{accessToken: string, refreshToken: string}}
   */
  static generateTokens(user) {}

  /**
   * Verify access token
   * @param {string} token
   * @returns {Promise<Object>} - Decoded token payload
   * @throws {UnauthorizedError} - Invalid/expired token
   */
  static async verifyAccessToken(token) {}

  /**
   * Refresh access token
   * @param {string} refreshToken
   * @returns {Promise<{accessToken: string}>}
   * @throws {UnauthorizedError} - Invalid refresh token
   */
  static async refreshAccessToken(refreshToken) {}

  /**
   * Invalidate refresh token (logout)
   * @param {string} refreshToken
   * @returns {Promise<void>}
   */
  static async revokeRefreshToken(refreshToken) {}

  /**
   * Send email verification
   * @param {string} email
   * @returns {Promise<void>}
   * @throws {NotFoundError} - User not found
   */
  static async sendEmailVerification(email) {}

  /**
   * Verify email with token
   * @param {string} token
   * @returns {Promise<User>}
   * @throws {BadRequestError} - Invalid/expired token
   */
  static async verifyEmail(token) {}

  /**
   * Send phone OTP
   * @param {string} phone
   * @returns {Promise<void>}
   */
  static async sendPhoneOTP(phone) {}

  /**
   * Verify phone OTP
   * @param {string} phone
   * @param {string} otp
   * @returns {Promise<User>}
   * @throws {BadRequestError} - Invalid OTP
   */
  static async verifyPhoneOTP(phone, otp) {}

  /**
   * Generate password reset token
   * @param {string} email
   * @returns {Promise<void>}
   * @throws {NotFoundError} - User not found
   */
  static async generatePasswordResetToken(email) {}

  /**
   * Reset password with token
   * @param {string} token
   * @param {string} newPassword
   * @returns {Promise<void>}
   * @throws {BadRequestError} - Invalid/expired token
   */
  static async resetPassword(token, newPassword) {}

  /**
   * Change password for authenticated user
   * @param {UUID} userId
   * @param {string} currentPassword
   * @param {string} newPassword
   * @returns {Promise<void>}
   * @throws {UnauthorizedError} - Invalid current password
   */
  static async changePassword(userId, currentPassword, newPassword) {}

  /**
   * Hash password
   * @param {string} password
   * @returns {Promise<string>}
   */
  static async hashPassword(password) {}

  /**
   * Compare password with hash
   * @param {string} password
   * @param {string} hash
   * @returns {Promise<boolean>}
   */
  static async comparePassword(password, hash) {}
}
```

### Project Service (project.service.js)

```javascript
/**
 * Project Service
 * Business logic for project operations
 */

class ProjectService {
  /**
   * Create new project
   * @param {UUID} builderId
   * @param {Object} projectData
   * @returns {Promise<Project>}
   * @throws {ValidationError} - Invalid data
   * @throws {ForbiddenError} - Builder not verified or limit exceeded
   */
  static async createProject(builderId, projectData) {}

  /**
   * Update project
   * @param {UUID} projectId
   * @param {UUID} builderId
   * @param {Object} updates
   * @returns {Promise<Project>}
   * @throws {NotFoundError} - Project not found
   * @throws {ForbiddenError} - Not authorized
   */
  static async updateProject(projectId, builderId, updates) {}

  /**
   * Delete project (soft delete)
   * @param {UUID} projectId
   * @param {UUID} builderId
   * @returns {Promise<void>}
   * @throws {NotFoundError} - Project not found
   * @throws {ForbiddenError} - Not authorized
   */
  static async deleteProject(projectId, builderId) {}

  /**
   * Get project details with related data
   * @param {UUID} projectId
   * @param {Object} options - {includeMedia, includeFloorPlans, includeReviews}
   * @returns {Promise<Project>}
   * @throws {NotFoundError} - Project not found
   */
  static async getProjectDetails(projectId, options = {}) {}

  /**
   * Search projects with filters
   * @param {Object} filters - {propertyType, city, minPrice, maxPrice, status, amenities}
   * @param {Object} pagination - {page, limit, sortBy, order}
   * @returns {Promise<{projects: Project[], total: number, page: number}>}
   */
  static async searchProjects(filters, pagination) {}

  /**
   * Publish project for moderation
   * @param {UUID} projectId
   * @param {UUID} builderId
   * @returns {Promise<Project>}
   * @throws {ValidationError} - Incomplete project data
   */
  static async publishProject(projectId, builderId) {}

  /**
   * Auto-save project draft
   * @param {UUID} projectId
   * @param {Object} draftData
   * @returns {Promise<void>}
   */
  static async saveDraft(projectId, draftData) {}

  /**
   * Generate project slug
   * @param {string} projectName
   * @param {UUID} builderId
   * @returns {Promise<string>}
   */
  static async generateUniqueSlug(projectName, builderId) {}

  /**
   * Track project view
   * @param {UUID} projectId
   * @param {Object} metadata - {ipAddress, userAgent}
   * @returns {Promise<void>}
   */
  static async trackView(projectId, metadata) {}

  /**
   * Get featured projects
   * @param {number} limit
   * @returns {Promise<Project[]>}
   */
  static async getFeaturedProjects(limit = 6) {}

  /**
   * Get recommended projects for user
   * @param {UUID} userId
   * @param {number} limit
   * @returns {Promise<Project[]>}
   */
  static async getRecommendedProjects(userId, limit = 10) {}

  /**
   * Validate project completeness
   * @param {UUID} projectId
   * @returns {Promise<{isComplete: boolean, missingFields: string[], completionPercentage: number}>}
   */
  static async validateProjectCompleteness(projectId) {}
}
```

### Domain Service (domain.service.js)

```javascript
/**
 * Domain Service
 * Manages domain registration, DNS, and SSL
 */

class DomainService {
  /**
   * Check domain availability
   * @param {string} domainName
   * @returns {Promise<{available: boolean, price: number}>}
   */
  static async checkAvailability(domainName) {}

  /**
   * Register custom domain
   * @param {UUID} builderId
   * @param {string} domainName
   * @param {Object} contactInfo
   * @returns {Promise<Domain>}
   * @throws {ConflictError} - Domain not available
   */
  static async registerDomain(builderId, domainName, contactInfo) {}

  /**
   * Provision subdomain
   * @param {UUID} builderId
   * @param {string} subdomain - e.g., 'builder1'
   * @returns {Promise<Domain>}
   * @throws {ConflictError} - Subdomain taken
   */
  static async provisionSubdomain(builderId, subdomain) {}

  /**
   * Configure DNS records
   * @param {string} domainName
   * @param {string} ipAddress - Platform server IP
   * @returns {Promise<void>}
   */
  static async configureDNS(domainName, ipAddress) {}

  /**
   * Request SSL certificate
   * @param {string} domainName
   * @returns {Promise<{certificate: string, key: string}>}
   */
  static async requestSSLCertificate(domainName) {}

  /**
   * Configure Nginx virtual host
   * @param {string} domainName
   * @param {UUID} builderId
   * @returns {Promise<void>}
   */
  static async configureVirtualHost(domainName, builderId) {}

  /**
   * Verify domain ownership
   * @param {UUID} domainId
   * @returns {Promise<boolean>}
   */
  static async verifyDomainOwnership(domainId) {}

  /**
   * Renew domain
   * @param {UUID} domainId
   * @returns {Promise<Domain>}
   */
  static async renewDomain(domainId) {}

  /**
   * Check domain expiry and send alerts
   * @returns {Promise<void>}
   */
  static async checkExpiringDomains() {}

  /**
   * Point custom domain to platform
   * @param {UUID} builderId
   * @param {string} existingDomain - Domain owned elsewhere
   * @returns {Promise<{instructions: string, verificationToken: string}>}
   */
  static async pointExistingDomain(builderId, existingDomain) {}
}
```

### Template Service (template.service.js)

```javascript
/**
 * Template Service
 * Manages website templates and rendering
 */

class TemplateService {
  /**
   * Get all available templates
   * @returns {Promise<Template[]>}
   */
  static async getAllTemplates() {}

  /**
   * Get template by ID
   * @param {string} templateId
   * @returns {Promise<Template>}
   */
  static async getTemplate(templateId) {}

  /**
   * Apply template to builder
   * @param {UUID} builderId
   * @param {string} templateId
   * @param {Object} customizations - Optional initial customizations
   * @returns {Promise<BuilderTemplate>}
   */
  static async applyTemplate(builderId, templateId, customizations = {}) {}

  /**
   * Customize template
   * @param {UUID} builderId
   * @param {Object} customizations - {colors, fonts, layout, sections}
   * @returns {Promise<BuilderTemplate>}
   */
  static async customizeTemplate(builderId, customizations) {}

  /**
   * Generate static website files
   * @param {UUID} builderId
   * @param {UUID} projectId - Optional, for single project
   * @returns {Promise<string>} - Path to generated files
   */
  static async generateWebsite(builderId, projectId = null) {}

  /**
   * Render project page
   * @param {UUID} builderId
   * @param {UUID} projectId
   * @returns {Promise<string>} - HTML content
   */
  static async renderProjectPage(builderId, projectId) {}

  /**
   * Render builder homepage
   * @param {UUID} builderId
   * @returns {Promise<string>} - HTML content
   */
  static async renderBuilderHomepage(builderId) {}

  /**
   * Preview template with sample data
   * @param {string} templateId
   * @returns {Promise<string>} - HTML preview
   */
  static async previewTemplate(templateId) {}

  /**
   * Generate SEO metadata
   * @param {UUID} projectId
   * @returns {Promise<Object>} - {title, description, keywords, ogTags}
   */
  static async generateSEOMetadata(projectId) {}

  /**
   * Invalidate CDN cache for builder site
   * @param {UUID} builderId
   * @returns {Promise<void>}
   */
  static async invalidateCDNCache(builderId) {}
}
```

### Analytics Service (analytics.service.js)

```javascript
/**
 * Analytics Service
 * Handles analytics tracking and reporting
 */

class AnalyticsService {
  /**
   * Track page view
   * @param {Object} data - {builderId, projectId, ipAddress, userAgent, referer, pathname}
   * @returns {Promise<void>}
   */
  static async trackPageView(data) {}

  /**
   * Track event
   * @param {Object} data - {builderId, projectId, eventType, eventData}
   * @returns {Promise<void>}
   */
  static async trackEvent(data) {}

  /**
   * Get builder analytics
   * @param {UUID} builderId
   * @param {Object} dateRange - {startDate, endDate}
   * @returns {Promise<Object>} - Comprehensive analytics data
   */
  static async getBuilderAnalytics(builderId, dateRange) {}

  /**
   * Get project analytics
   * @param {UUID} projectId
   * @param {Object} dateRange
   * @returns {Promise<Object>}
   */
  static async getProjectAnalytics(projectId, dateRange) {}

  /**
   * Get traffic sources
   * @param {UUID} builderId
   * @param {Object} dateRange
   * @returns {Promise<Array>} - [{source, sessions, conversions}]
   */
  static async getTrafficSources(builderId, dateRange) {}

  /**
   * Get conversion funnel
   * @param {UUID} builderId
   * @param {Object} dateRange
   * @returns {Promise<Object>} - {visits, leads, conversions, rates}
   */
  static async getConversionFunnel(builderId, dateRange) {}

  /**
   * Get geographic distribution
   * @param {UUID} builderId
   * @param {Object} dateRange
   * @returns {Promise<Array>} - [{city, state, count}]
   */
  static async getGeographicDistribution(builderId, dateRange) {}

  /**
   * Aggregate daily analytics (cron job)
   * @param {Date} date
   * @returns {Promise<void>}
   */
  static async aggregateDailyAnalytics(date) {}

  /**
   * Generate analytics report
   * @param {UUID} builderId
   * @param {Object} dateRange
   * @param {string} format - 'pdf' | 'csv' | 'json'
   * @returns {Promise<Buffer>} - Report file
   */
  static async generateReport(builderId, dateRange, format) {}
}
```

---

## Middleware

### Tenant Middleware (tenant.middleware.js)

```javascript
/**
 * Tenant Middleware
 * Identifies and loads tenant (builder) based on domain/subdomain
 */

class TenantMiddleware {
  /**
   * Identify tenant from request
   * Extracts subdomain or matches custom domain
   * Attaches builder data to req.builder
   *
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<void>}
   * @throws {NotFoundError} - Builder not found for domain
   */
  static async identifyTenant(req, res, next) {}

  /**
   * Validate tenant is active
   * Checks subscription status
   *
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<void>}
   * @throws {ForbiddenError} - Subscription expired or suspended
   */
  static async validateTenantStatus(req, res, next) {}
}
```

### Auth Middleware (auth.middleware.js)

```javascript
/**
 * Authentication Middleware
 * Verifies JWT and attaches user to request
 */

class AuthMiddleware {
  /**
   * Verify JWT token
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<void>}
   * @throws {UnauthorizedError} - Missing or invalid token
   */
  static async verifyToken(req, res, next) {}

  /**
   * Optional authentication (doesn't throw if no token)
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<void>}
   */
  static async optionalAuth(req, res, next) {}

  /**
   * Check if user has required role
   * @param {string[]} allowedRoles
   * @returns {Function} Middleware function
   */
  static requireRole(...allowedRoles) {
    return (req, res, next) => {}
  }

  /**
   * Check if user owns the resource
   * @param {string} resourceType - 'builder' | 'project' | 'lead'
   * @returns {Function} Middleware function
   */
  static requireOwnership(resourceType) {
    return async (req, res, next) => {}
  }
}
```

### Validation Middleware (validation.middleware.js)

```javascript
/**
 * Validation Middleware
 * Validates request data against Joi schemas
 */

class ValidationMiddleware {
  /**
   * Validate request body
   * @param {Joi.Schema} schema
   * @returns {Function} Middleware function
   */
  static validateBody(schema) {
    return (req, res, next) => {}
  }

  /**
   * Validate query parameters
   * @param {Joi.Schema} schema
   * @returns {Function} Middleware function
   */
  static validateQuery(schema) {
    return (req, res, next) => {}
  }

  /**
   * Validate route parameters
   * @param {Joi.Schema} schema
   * @returns {Function} Middleware function
   */
  static validateParams(schema) {
    return (req, res, next) => {}
  }

  /**
   * Sanitize input to prevent XSS
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   */
  static sanitizeInput(req, res, next) {}
}
```

### Rate Limit Middleware (ratelimit.middleware.js)

```javascript
/**
 * Rate Limiting Middleware
 * Prevents API abuse using Redis
 */

class RateLimitMiddleware {
  /**
   * Standard rate limit (100 requests per 15 minutes)
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<void>}
   * @throws {TooManyRequestsError}
   */
  static standard(req, res, next) {}

  /**
   * Strict rate limit for sensitive endpoints (10 requests per 15 minutes)
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<void>}
   */
  static strict(req, res, next) {}

  /**
   * Custom rate limit
   * @param {number} maxRequests
   * @param {number} windowMs - Time window in milliseconds
   * @returns {Function} Middleware function
   */
  static custom(maxRequests, windowMs) {
    return async (req, res, next) => {}
  }

  /**
   * Check rate limit for identifier
   * @param {string} identifier - IP or user ID
   * @param {number} maxRequests
   * @param {number} windowMs
   * @returns {Promise<{allowed: boolean, remaining: number, resetAt: Date}>}
   */
  static async checkLimit(identifier, maxRequests, windowMs) {}
}
```

---

## Integrations

### Payment Integration (integrations/payment/razorpay.js)

```javascript
/**
 * Razorpay Payment Integration
 */

class RazorpayIntegration {
  /**
   * Create subscription
   * @param {Object} data - {planId, customerId, notes}
   * @returns {Promise<Object>} - Razorpay subscription object
   */
  static async createSubscription(data) {}

  /**
   * Create customer
   * @param {Object} data - {name, email, phone}
   * @returns {Promise<Object>} - Razorpay customer object
   */
  static async createCustomer(data) {}

  /**
   * Cancel subscription
   * @param {string} subscriptionId
   * @returns {Promise<Object>}
   */
  static async cancelSubscription(subscriptionId) {}

  /**
   * Verify webhook signature
   * @param {Object} payload - Webhook payload
   * @param {string} signature - X-Razorpay-Signature header
   * @returns {boolean}
   */
  static verifyWebhookSignature(payload, signature) {}

  /**
   * Handle webhook event
   * @param {string} event - Event type
   * @param {Object} payload - Event data
   * @returns {Promise<void>}
   */
  static async handleWebhook(event, payload) {}

  /**
   * Get payment details
   * @param {string} paymentId
   * @returns {Promise<Object>}
   */
  static async getPaymentDetails(paymentId) {}

  /**
   * Issue refund
   * @param {string} paymentId
   * @param {number} amount - In paise
   * @returns {Promise<Object>}
   */
  static async issueRefund(paymentId, amount) {}
}
```

### Domain Integration (integrations/domain/godaddy.js)

```javascript
/**
 * GoDaddy Domain Integration
 */

class GoDaddyIntegration {
  /**
   * Check domain availability
   * @param {string} domain
   * @returns {Promise<{available: boolean, price: number, currency: string}>}
   */
  static async checkAvailability(domain) {}

  /**
   * Purchase domain
   * @param {Object} data - {domain, period, consent, contactInfo}
   * @returns {Promise<Object>} - Purchase details
   */
  static async purchaseDomain(data) {}

  /**
   * Add DNS records
   * @param {string} domain
   * @param {Array} records - [{type, name, data, ttl}]
   * @returns {Promise<void>}
   */
  static async addDNSRecords(domain, records) {}

  /**
   * Get domain details
   * @param {string} domain
   * @returns {Promise<Object>}
   */
  static async getDomainDetails(domain) {}

  /**
   * Renew domain
   * @param {string} domain
   * @param {number} period - Years
   * @returns {Promise<Object>}
   */
  static async renewDomain(domain, period) {}

  /**
   * Update nameservers
   * @param {string} domain
   * @param {string[]} nameservers
   * @returns {Promise<void>}
   */
  static async updateNameservers(domain, nameservers) {}
}
```

---

*This document continues with Email Integration, SMS Integration, Maps Integration, and more. Would you like me to continue with the remaining sections?*

---

**Document Version**: 1.0
**Last Updated**: 2025-11-14
**Next**: Frontend Architecture, Database Schema, API Documentation
