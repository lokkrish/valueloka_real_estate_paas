# PropTech Vertical PaaS Platform

> A comprehensive Platform-as-a-Service solution for Indian real estate builders to create professional property listing websites with automated hosting, domain management, and lead capture capabilities.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)](https://www.postgresql.org/)

---

## 🎯 Overview

This platform enables real estate builders and developers to:
- ✅ Create professional property listing websites without technical knowledge
- ✅ Get automatic hosting with custom domains or subdomains
- ✅ Capture and manage leads through integrated CRM
- ✅ Track website analytics and visitor behavior
- ✅ Choose from multiple responsive templates
- ✅ Customize branding and appearance

Additionally, it provides:
- 🏢 **Aggregated Marketplace** - Public discovery platform for all projects
- 📊 **Admin Panel** - Content moderation and platform management
- 💳 **Subscription Management** - Tiered pricing with automated billing
- 🔒 **RERA Compliance** - Built-in compliance for Indian regulations

---

## 🏗️ Architecture

### High-Level Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Load Balancer (Nginx)                     │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Builder    │  │  Marketplace │  │    Admin     │
│   Websites   │  │   Frontend   │  │    Panel     │
│(Multi-Tenant)│  │    (React)   │  │   (React)    │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │
       └─────────────────┼─────────────────┘
                         │
                         ▼
        ┌────────────────────────────────┐
        │   API Gateway / Backend        │
        │   (Node.js + Express)          │
        └────────────┬───────────────────┘
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
┌──────────────┐ ┌───────────┐ ┌──────────────┐
│  PostgreSQL  │ │   Redis   │ │  S3 Storage  │
└──────────────┘ └───────────┘ └──────────────┘
```

### Technology Stack

**Backend**:
- Node.js 18+ with Express.js
- PostgreSQL 15+ (with Row-Level Security)
- Redis 7+ (caching & sessions)
- AWS S3 / DigitalOcean Spaces (media storage)

**Frontend**:
- React 18+ with TypeScript
- TailwindCSS for styling
- React Query for data fetching
- React Router v6

**Infrastructure**:
- Docker & Docker Compose
- Nginx (reverse proxy & multi-domain routing)
- Let's Encrypt (SSL automation)
- CloudFlare (CDN)

**Integrations**:
- Razorpay (payments)
- GoDaddy/Namecheap (domain registration)
- SendGrid/AWS SES (email)
- Twilio/MSG91 (SMS)
- WhatsApp Business API
- Google Maps API
- Facebook & Google Ads APIs

---

## 📁 Project Structure

```
valueloka_real_estate_paas/
├── backend/                # Node.js/Express API server
├── frontend/               # Builder Dashboard (React)
├── admin-panel/            # Admin Panel (React)
├── marketplace/            # Public Marketplace (React/Next.js)
├── shared/                 # Shared TypeScript types & utilities
├── database/               # Database migrations & seeds
├── infrastructure/         # Docker, K8s, Terraform configs
├── docs/                   # Comprehensive documentation
│   ├── architecture/       # Architecture blueprints
│   ├── api/                # API documentation
│   ├── deployment/         # Deployment guides
│   └── README.md           # Documentation index
├── CLAUDE.md               # Complete project specification
├── README.md               # This file
└── docker-compose.yml      # Local development setup
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- PostgreSQL 15+ (or use Docker)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/valueloka_real_estate_paas.git
   cd valueloka_real_estate_paas
   ```

2. **Set up environment variables**
   ```bash
   # Backend
   cd backend
   cp config/.env.example config/.env
   # Edit .env with your configuration

   # Frontend
   cd ../frontend
   cp .env.example .env
   # Edit .env with API URL
   ```

3. **Start with Docker Compose** (Recommended)
   ```bash
   docker-compose up -d
   ```

   This will start:
   - Backend API (http://localhost:3000)
   - PostgreSQL database
   - Redis
   - Frontend (http://localhost:5173)
   - Admin Panel (http://localhost:5174)

4. **Or run manually**

   **Backend**:
   ```bash
   cd backend
   npm install
   npm run migrate
   npm run seed
   npm run dev
   ```

   **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Access the application**
   - Builder Dashboard: http://localhost:5173
   - Admin Panel: http://localhost:5174
   - API: http://localhost:3000/api/v1
   - API Docs: http://localhost:3000/api-docs

### Default Credentials

**Super Admin**:
- Email: admin@platform.com
- Password: Admin@123

**Test Builder**:
- Email: builder@test.com
- Password: Builder@123

---

## 📚 Documentation

Comprehensive documentation is available in the `docs/` folder:

| Document | Description |
|----------|-------------|
| [📖 Documentation Index](./docs/README.md) | Start here - Guide to all documentation |
| [🏛️ System Architecture](./docs/architecture/SYSTEM_ARCHITECTURE.md) | High-level system design and architecture |
| [⚙️ Backend Architecture](./docs/architecture/BACKEND_ARCHITECTURE.md) | Backend class and function blueprints |
| [🗄️ Database Schema](./docs/architecture/DATABASE_SCHEMA.md) | Complete database design and ERD |
| [🎨 Frontend Architecture](./docs/architecture/FRONTEND_ARCHITECTURE.md) | React component blueprints |
| [🔌 API Documentation](./docs/api/API_DOCUMENTATION.md) | REST API endpoints reference |
| [📅 Sprint Planning](./docs/SPRINT_PLANNING.md) | Development roadmap and sprints |
| [📋 Project Specification](./CLAUDE.md) | Complete requirements and user stories |

---

## 🎯 Features

### For Builders

✅ **Easy Website Creation**
- Multi-step wizard for project creation
- Auto-save drafts
- Rich media upload (images, videos, brochures)
- Floor plan management
- Location mapping with Google Maps

✅ **Professional Templates**
- Multiple responsive templates
- Customizable colors, fonts, and layouts (Pro tier)
- Mobile-first design
- SEO optimized

✅ **Domain Management**
- Free subdomain (yourname.platform.com)
- Custom domain registration
- Automatic DNS configuration
- Free SSL certificates

✅ **Lead Management**
- Integrated CRM dashboard
- Lead capture forms
- Email & SMS notifications
- WhatsApp integration
- Lead status tracking
- Follow-up reminders

✅ **Analytics**
- Website traffic statistics
- Visitor demographics
- Conversion tracking
- Traffic sources
- Device breakdown
- Exportable reports

### For Buyers

✅ **Property Discovery**
- Advanced search and filters
- Interactive map view
- Save favorites
- Get recommendations
- EMI calculator
- Compare properties

✅ **Reviews & Ratings**
- Rate and review projects
- Read verified buyer reviews
- Helpful/not helpful voting
- Report inappropriate reviews

### For Platform Admin

✅ **Builder Management**
- Approve/reject builder registrations
- Document verification
- Suspend accounts

✅ **Content Moderation**
- Review new projects
- Moderate reviews
- Flag inappropriate content
- SLA tracking

✅ **Analytics & Reporting**
- Platform-wide metrics
- Revenue tracking
- User growth
- Conversion funnels

---

## 🔄 Development Workflow

### Sprint-Based Development

We follow a sprint-based agile methodology with 2-week sprints. See [Sprint Planning](./docs/SPRINT_PLANNING.md) for details.

**Current Sprint**: Sprint 1 - Project Setup & Authentication
**Next Sprint**: Sprint 2 - Builder Profile & Subscription

### Git Workflow

```
main (production)
  └── develop
       ├── feature/BS-001-builder-registration
       ├── feature/BS-002-profile-management
       └── bugfix/fix-login-issue
```

### Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run test             # Run tests
npm run test:coverage    # Run tests with coverage
npm run lint             # Run linter
npm run lint:fix         # Fix linting issues

# Database
npm run migrate          # Run migrations
npm run migrate:rollback # Rollback last migration
npm run seed             # Seed database

# Docker
docker-compose up        # Start all services
docker-compose down      # Stop all services
docker-compose logs -f   # View logs
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test                    # Run all tests
npm test -- --coverage      # With coverage
npm test auth.service       # Specific test file
```

### Frontend Tests

```bash
cd frontend
npm test                    # Run all tests
npm test -- --coverage      # With coverage
npm test LoginPage          # Specific component
```

### E2E Tests

```bash
npm run test:e2e           # Run Cypress tests
```

**Test Coverage Goals**:
- Backend: 80%+
- Frontend: 70%+
- Critical paths: 100%

---

## 📦 Deployment

### Staging Deployment

```bash
# Automatic via CI/CD on push to develop branch
git push origin develop
```

### Production Deployment

```bash
# Automatic via CI/CD on push to main branch
# Requires approval from tech lead
git checkout main
git merge develop
git push origin main
```

See [Deployment Guide](./docs/deployment/DEPLOYMENT_GUIDE.md) for detailed instructions.

---

## 🔐 Security

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS protection (input sanitization)
- ✅ CSRF protection
- ✅ Rate limiting on all endpoints
- ✅ HTTPS enforcement
- ✅ Secure headers (Helmet.js)
- ✅ Environment variable secrets
- ✅ Regular security audits

---

## 📊 Monitoring

### Metrics

- **Application**: Grafana dashboards
- **Errors**: Sentry error tracking
- **Logs**: ELK stack (Elasticsearch, Logstash, Kibana)
- **Uptime**: UptimeRobot
- **Performance**: New Relic / DataDog

### Alerts

- Critical errors → Slack + Email
- High CPU/Memory → Slack
- Database slow queries → Slack
- Failed deployments → Email

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch** (`feature/BS-XXX-description`)
3. **Follow coding standards** (ESLint + Prettier)
4. **Write tests** (80%+ coverage)
5. **Update documentation** if needed
6. **Submit a Pull Request**

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

### Code of Conduct

Please read our [Code of Conduct](./CODE_OF_CONDUCT.md) before contributing.

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 👥 Team

- **Tech Lead**: [Name]
- **Backend Developers**: [Names]
- **Frontend Developers**: [Names]
- **DevOps Engineer**: [Name]
- **QA Engineer**: [Name]
- **Product Owner**: [Name]

---

## 📞 Support

### For Developers

- 📖 Read the [Documentation](./docs/README.md)
- 💬 Ask in #development Slack channel
- 🐛 Report issues on GitHub
- 📧 Email: dev@platform.com

### For Users

- 📚 [User Guide](./docs/user-guides/USER_GUIDE.md)
- 💬 In-app chat support
- 📧 Email: support@platform.com
- 📞 Phone: +91-XXXXXXXXXX

---

## 🗺️ Roadmap

### Phase 1 (Weeks 1-4) - ✅ Complete
- [x] Authentication system
- [x] Builder registration
- [x] Subscription management

### Phase 2 (Weeks 5-8) - 🚧 In Progress
- [ ] Project creation wizard
- [ ] Media upload
- [ ] Floor plan management

### Phase 3 (Weeks 9-10) - 📅 Planned
- [ ] Template system
- [ ] Domain provisioning
- [ ] Multi-tenant hosting

### Phase 4 (Weeks 11-12) - 📅 Planned
- [ ] Lead management
- [ ] Analytics dashboard
- [ ] Notifications

### Phase 5 (Weeks 13-16) - 📅 Planned
- [ ] Public marketplace
- [ ] User accounts
- [ ] Reviews & ratings

### Phase 6 (Weeks 17-18) - 📅 Planned
- [ ] Admin panel
- [ ] Content moderation
- [ ] Platform analytics

### Future Enhancements
- [ ] Mobile apps (iOS & Android)
- [ ] Virtual tours integration
- [ ] Booking & payments
- [ ] Mortgage integration
- [ ] AI-powered recommendations
- [ ] Multi-language support
- [ ] White-label solution

---

## 📈 Project Status

- **Current Sprint**: Sprint 1 (Week 1-2)
- **Progress**: 10%
- **Next Milestone**: MVP Launch (Week 12)
- **Beta Launch**: Week 16
- **Production Launch**: Week 20

---

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) - Backend framework
- [React](https://reactjs.org/) - Frontend library
- [PostgreSQL](https://www.postgresql.org/) - Database
- [TailwindCSS](https://tailwindcss.com/) - CSS framework
- [Docker](https://www.docker.com/) - Containerization
- And all other amazing open-source projects we use!

---

## 📬 Contact

**Project Maintainer**: [Your Name]
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

**Organization**: ValueLoka Real Estate PaaS
- Website: https://platform.com
- Email: hello@platform.com
- Twitter: [@platform](https://twitter.com/platform)

---

<div align="center">

**Built with ❤️ for Indian Real Estate Industry**

[Documentation](./docs/README.md) • [API Docs](./docs/api/API_DOCUMENTATION.md) • [Contributing](./CONTRIBUTING.md) • [License](./LICENSE)

</div>
