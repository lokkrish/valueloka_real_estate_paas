# PropTech PaaS - System Architecture Blueprint

## Architecture Overview

This document provides the complete system architecture for the PropTech Vertical PaaS Platform.

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Load Balancer (Nginx)                    │
│                      SSL Termination / CDN                       │
└───────────────────────┬─────────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Builder    │ │  Marketplace │ │    Admin     │
│   Websites   │ │   Frontend   │ │    Panel     │
│  (Multi-Tenant)│ │   (React)    │ │   (React)    │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │      API Gateway / Backend    │
        │      (Node.js + Express)      │
        └───────────┬───────────────────┘
                    │
        ┌───────────┼───────────┐
        ▼           ▼           ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│  PostgreSQL  │ │  Redis   │ │   S3/Spaces  │
│   Database   │ │  Cache   │ │   Storage    │
└──────────────┘ └──────────┘ └──────────────┘
        │
        └─────────────────────────────────┐
                                          │
┌─────────────────────────────────────────┼──────────┐
│              External Integrations      │          │
├─────────────────────────────────────────┴──────────┤
│ • Payment Gateway (Razorpay)                       │
│ • Domain Registrar (GoDaddy/Namecheap)            │
│ • Email Service (SendGrid/SES)                     │
│ • SMS Gateway (Twilio/MSG91)                       │
│ • WhatsApp Business API                            │
│ • Google Maps API                                  │
│ • Social Media Ads (Meta/Google)                   │
│ • SSL Certificate (Let's Encrypt)                  │
└────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Runtime**: Node.js 18+ LTS
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL 15+
- **Cache**: Redis 7+
- **ORM**: Sequelize / Prisma
- **Authentication**: JWT + Passport.js
- **Validation**: Joi / Yup
- **File Storage**: AWS S3 / DigitalOcean Spaces
- **Job Queue**: Bull (Redis-based)
- **WebSocket**: Socket.io
- **Testing**: Jest + Supertest

### Frontend (Marketplace & Builder Sites)
- **Framework**: React 18+ / Next.js 13+
- **State Management**: React Query + Context API / Redux Toolkit
- **Styling**: TailwindCSS 3+
- **Forms**: React Hook Form + Yup
- **HTTP Client**: Axios
- **Routing**: React Router v6 / Next.js Router
- **Testing**: Jest + React Testing Library
- **Maps**: @react-google-maps/api

### Admin Panel
- **Framework**: React 18+
- **UI Library**: Ant Design / Material-UI
- **Charts**: Recharts / Chart.js
- **Tables**: React Table
- **State Management**: Redux Toolkit

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes (production)
- **Reverse Proxy**: Nginx
- **CI/CD**: GitHub Actions / GitLab CI
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **CDN**: CloudFlare

## Multi-Tenant Architecture

### Domain Routing Strategy

```javascript
// Nginx configuration handles routing based on domain
// Example: builder1.platform.com → Builder 1's site
//          customdomain.com → Builder 2's site
//          app.platform.com → Admin panel
//          www.platform.com → Marketplace

// Middleware identifies tenant from hostname
TenantMiddleware → IdentifyBuilder → LoadBuilderData → RenderSite
```

### Database Multi-Tenancy

**Approach**: Shared Database with Tenant Isolation (builder_id partitioning)

```sql
-- All tables include builder_id or tenant_id for isolation
-- Row-Level Security (RLS) policies enforce data isolation
-- Indexes on builder_id for query performance
```

## Security Architecture

### Authentication Flow

```
User → Login Request → API
                        ↓
            Validate Credentials
                        ↓
        Generate JWT (Access + Refresh)
                        ↓
        Return Tokens + User Data
                        ↓
Client Stores Tokens (httpOnly cookie for refresh, memory for access)
                        ↓
        Subsequent Requests with Access Token
                        ↓
        API Validates Token → Authorize → Process
```

### Authorization Strategy

**Role-Based Access Control (RBAC)**

- **Super Admin**: Full system access
- **Builder**: CRUD on own projects, leads, analytics
- **Buyer/User**: Read marketplace, manage favorites, submit reviews

### Data Security

- Passwords: bcrypt (12 rounds)
- Sensitive Data: AES-256 encryption at rest
- API Keys: Encrypted in database
- PII: Encrypted fields for GDPR compliance
- SQL Injection: Parameterized queries
- XSS: Content sanitization + CSP headers
- CSRF: CSRF tokens for state-changing operations

## API Architecture

### RESTful API Design

**Base URL**: `https://api.platform.com/v1`

**Endpoint Structure**:
```
/auth                  - Authentication endpoints
/builders              - Builder management
/projects              - Project CRUD
/leads                 - Lead management
/analytics             - Analytics data
/marketplace           - Public marketplace
/admin                 - Admin operations
/integrations          - Third-party integrations
```

**Response Format**:
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful",
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  },
  "error": null
}
```

### WebSocket Events

**Real-time Features**:
- New lead notifications
- Analytics updates
- Moderation queue updates
- Chat support

## Data Flow Patterns

### Project Creation Flow

```
Builder Dashboard → Project Form → Auto-save (Draft)
                                        ↓
                          Validation → Save to DB
                                        ↓
                          Media Upload → S3
                                        ↓
                      Preview → Publish → Moderation Queue
                                        ↓
                      Admin Approval → Generate Website
                                        ↓
                      DNS Configuration → SSL Setup
                                        ↓
                              Website Live
```

### Lead Capture Flow

```
Visitor → Project Page → Lead Form → Submit
                                        ↓
                          Validation → Save Lead
                                        ↓
                    ┌────────┼────────┐
                    ▼        ▼        ▼
            Email    SMS    WebSocket
            Notify   Notify  Notify
                    ↓
            Builder CRM Dashboard
```

## Caching Strategy

### Redis Cache Layers

```javascript
// L1: API Response Cache (5 min TTL)
- Marketplace listings
- Project details (public)
- Builder profiles

// L2: Database Query Cache (15 min TTL)
- Aggregated analytics
- Popular projects
- Featured listings

// L3: Session Cache (24 hours TTL)
- User sessions
- CSRF tokens
- Rate limiting counters

// L4: CDN Cache (1 day TTL)
- Static assets
- Builder website pages
- Media files
```

## Scalability Considerations

### Horizontal Scaling

- **Stateless API**: All instances can handle any request
- **Sticky Sessions**: Not required due to JWT
- **Database**: Read replicas for analytics queries
- **File Storage**: S3 handles scaling automatically
- **Cache**: Redis cluster with replication

### Performance Targets

- API Response Time: < 200ms (p95)
- Website Load Time: < 3s (First Contentful Paint)
- Database Query Time: < 50ms (p95)
- Concurrent Users: 10,000+
- Projects: 100,000+
- Leads/day: 50,000+

## Monitoring & Observability

### Metrics

- **Application Metrics**: Request rate, error rate, latency
- **Business Metrics**: Signups, conversions, MRR, churn
- **Infrastructure Metrics**: CPU, memory, disk, network

### Logging

- **Structured Logging**: JSON format with correlation IDs
- **Log Levels**: ERROR, WARN, INFO, DEBUG
- **Centralized**: ELK stack for aggregation
- **Retention**: 30 days (production), 7 days (staging)

### Alerting

- **Critical**: System down, database errors, payment failures
- **Warning**: High error rate, slow responses, low disk space
- **Info**: Deployments, scaling events, backups

## Disaster Recovery

### Backup Strategy

- **Database**: Daily automated backups (30-day retention)
- **Files**: S3 versioning enabled + cross-region replication
- **Code**: Git repository (GitHub/GitLab)
- **Recovery Time Objective (RTO)**: < 4 hours
- **Recovery Point Objective (RPO)**: < 24 hours

### High Availability

- **Database**: Primary-replica setup with auto-failover
- **Application**: Multi-instance deployment
- **Load Balancer**: Health checks + auto-recovery
- **Uptime Target**: 99.9% (8.76 hours downtime/year)

## Development Workflow

### Environments

1. **Local**: Docker Compose for full stack
2. **Development**: Shared dev environment
3. **Staging**: Production-like for testing
4. **Production**: Live system

### Branching Strategy

```
main (production)
  ↑
  └── develop
       ↑
       ├── feature/BS-001-builder-registration
       ├── feature/BS-002-profile-management
       └── bugfix/fix-payment-issue
```

### CI/CD Pipeline

```
Code Push → Automated Tests → Build Docker Image
                                      ↓
                        Push to Registry → Deploy to Staging
                                      ↓
                        Manual Approval → Deploy to Production
                                      ↓
                        Health Check → Rollback if failed
```

## Next Steps for Development

1. **Phase 1 Setup** (Week 1-2):
   - Initialize repositories
   - Set up development environment
   - Configure databases and services
   - Create base project structure

2. **Phase 2 Backend Foundation** (Week 3-4):
   - Implement authentication system
   - Create builder registration flow
   - Set up multi-tenant infrastructure
   - Implement core APIs

3. **Phase 3 Frontend Development** (Week 5-6):
   - Builder dashboard UI
   - Project creation wizard
   - Template system

4. **Phase 4 Integration** (Week 7-8):
   - Domain management
   - Payment gateway
   - Email/SMS services
   - Analytics tracking

---

**Document Version**: 1.0
**Last Updated**: 2025-11-14
**Maintained By**: Technical Architecture Team
