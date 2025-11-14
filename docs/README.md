# PropTech PaaS Platform - Technical Documentation

Welcome to the technical documentation for the PropTech Vertical PaaS Platform. This documentation provides comprehensive architectural blueprints, API specifications, and development guidelines for building the platform.

---

## 📚 Documentation Index

### 1. [System Architecture](./architecture/SYSTEM_ARCHITECTURE.md)
**Overview of the complete system architecture**

- High-level architecture diagram
- Technology stack details
- Multi-tenant architecture
- Security architecture
- API architecture
- Scalability considerations
- Monitoring & observability
- Disaster recovery plan

**When to read**: Start here for overall system understanding

---

### 2. [Backend Architecture](./architecture/BACKEND_ARCHITECTURE.md)
**Detailed backend implementation blueprints**

- Project structure
- Class and function blueprints
- Models (User, Builder, Project, Lead, etc.)
- Controllers (API request handlers)
- Services (Business logic)
- Middleware (Auth, Validation, Rate limiting)
- Utilities
- Third-party integrations

**When to read**: Before implementing any backend feature

---

### 3. [Database Schema](./architecture/DATABASE_SCHEMA.md)
**Complete PostgreSQL database design**

- Entity relationship diagram
- Table definitions with all fields
- Indexes and constraints
- Row-level security policies
- Helper functions
- Backup & maintenance strategies
- Sample queries

**When to read**: Before creating migrations or writing queries

---

### 4. [Frontend Architecture](./architecture/FRONTEND_ARCHITECTURE.md)
**React component blueprints and structure**

- Project structure for all 3 frontends
  - Builder Dashboard
  - Marketplace
  - Admin Panel
- Component blueprints with props and state
- Page components
- Custom hooks
- State management patterns
- API integration patterns

**When to read**: Before implementing any frontend feature

---

### 5. [API Documentation](./api/API_DOCUMENTATION.md)
**Complete REST API reference**

- Authentication endpoints
- Builder endpoints
- Project endpoints
- Lead endpoints
- Analytics endpoints
- Admin endpoints
- Request/response formats
- Error codes
- Rate limiting
- Webhooks

**When to read**: When integrating frontend with backend or building API clients

---

### 6. [Sprint Planning](./SPRINT_PLANNING.md)
**Development roadmap and sprint breakdown**

- 10 sprints over 20 weeks
- Phase-wise breakdown
- User stories mapped to sprints
- Detailed task lists
- Deliverables per sprint
- Team responsibilities
- Definition of done
- Success metrics

**When to read**: For project planning, sprint kickoffs, and progress tracking

---

## 🚀 Quick Start Guide

### For New Developers

1. **Understand the Business** (30 minutes)
   - Read [CLAUDE.md](../CLAUDE.md) - Project specification
   - Understand the problem we're solving
   - Review user stories

2. **Understand the Architecture** (1-2 hours)
   - Read [System Architecture](./architecture/SYSTEM_ARCHITECTURE.md)
   - Review the technology stack
   - Understand multi-tenancy

3. **Set Up Development Environment** (2-4 hours)
   - Follow Sprint 1 setup tasks in [Sprint Planning](./SPRINT_PLANNING.md)
   - Clone repository
   - Run Docker Compose
   - Set up IDE

4. **Pick a Sprint** (Start coding!)
   - Check current sprint in [Sprint Planning](./SPRINT_PLANNING.md)
   - Pick a task from the sprint backlog
   - Refer to relevant architecture docs
   - Follow the class/function blueprints
   - Write tests
   - Submit PR

### For Backend Developers

**Development Flow**:
1. Check user story requirements
2. Review [Backend Architecture](./architecture/BACKEND_ARCHITECTURE.md) for relevant classes
3. Review [Database Schema](./architecture/DATABASE_SCHEMA.md) for data models
4. Implement following the blueprint
5. Write unit tests
6. Update [API Documentation](./api/API_DOCUMENTATION.md) if adding new endpoints
7. Submit PR

**Key Files to Reference**:
- Backend Architecture → Find the service/controller you need to implement
- Database Schema → Understand table structure and relationships
- API Documentation → Understand request/response format

### For Frontend Developers

**Development Flow**:
1. Check user story requirements
2. Review [Frontend Architecture](./architecture/FRONTEND_ARCHITECTURE.md) for component blueprints
3. Review [API Documentation](./api/API_DOCUMENTATION.md) for API integration
4. Implement component following the blueprint
5. Write component tests
6. Submit PR

**Key Files to Reference**:
- Frontend Architecture → Find the component blueprint
- API Documentation → Understand API endpoints to call
- System Architecture → Understand overall flow

### For DevOps Engineers

**Key Responsibilities**:
1. Infrastructure setup (Sprint 1)
2. CI/CD pipeline (Sprint 1)
3. Domain & SSL automation (Sprint 5)
4. Monitoring & logging (Sprint 10)
5. Production deployment (Sprint 10)

**Key Files to Reference**:
- System Architecture → Infrastructure requirements
- Sprint Planning → DevOps tasks per sprint

### For QA Engineers

**Testing Strategy**:
1. Unit tests (developers write these)
2. Integration tests (API tests)
3. E2E tests (user flow tests)
4. Manual testing per sprint
5. Performance testing (Sprint 10)
6. Security testing (Sprint 10)

**Key Files to Reference**:
- Sprint Planning → Features to test per sprint
- API Documentation → Endpoints to test
- Frontend Architecture → User flows to test

---

## 📁 Project Structure

```
valueloka_real_estate_paas/
├── backend/                    # Node.js/Express backend
│   ├── src/
│   │   ├── controllers/        # API request handlers
│   │   ├── services/           # Business logic
│   │   ├── models/             # Database models
│   │   ├── middlewares/        # Express middlewares
│   │   ├── routes/             # API routes
│   │   ├── validators/         # Input validation
│   │   ├── utils/              # Utility functions
│   │   ├── integrations/       # Third-party APIs
│   │   ├── jobs/               # Background jobs
│   │   └── websockets/         # WebSocket handlers
│   ├── config/                 # Configuration files
│   ├── tests/                  # Test files
│   └── scripts/                # Utility scripts
├── frontend/                   # Builder Dashboard (React)
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom hooks
│   │   ├── services/           # API services
│   │   ├── contexts/           # React contexts
│   │   └── utils/              # Utility functions
│   └── public/                 # Static assets
├── admin-panel/                # Admin Panel (React)
│   └── (similar structure to frontend)
├── marketplace/                # Marketplace Frontend (React/Next.js)
│   └── (similar structure to frontend)
├── shared/                     # Shared code between projects
│   ├── types/                  # TypeScript types
│   ├── constants/              # Constants
│   └── utils/                  # Shared utilities
├── database/                   # Database files
│   ├── migrations/             # Database migrations
│   ├── seeds/                  # Seed data
│   └── schemas/                # Schema files
├── infrastructure/             # Infrastructure code
│   ├── docker/                 # Docker files
│   ├── kubernetes/             # K8s manifests
│   ├── nginx/                  # Nginx configs
│   └── terraform/              # Infrastructure as code
├── docs/                       # Documentation (THIS FOLDER)
│   ├── architecture/           # Architecture docs
│   ├── api/                    # API documentation
│   ├── deployment/             # Deployment guides
│   └── user-guides/            # User documentation
├── CLAUDE.md                   # Project specification
└── README.md                   # Project overview
```

---

## 🛠️ Development Workflow

### Git Workflow

```
main (production)
  ↑
  └── develop
       ↑
       ├── feature/BS-001-builder-registration
       ├── feature/BS-002-profile-management
       └── bugfix/fix-payment-issue
```

**Branch Naming Convention**:
- Feature: `feature/BS-XXX-short-description`
- Bugfix: `bugfix/short-description`
- Hotfix: `hotfix/short-description`

### Commit Message Format

```
type(scope): subject

body (optional)

footer (optional)
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Build tasks, etc.

**Example**:
```
feat(auth): implement email verification

- Add email verification token generation
- Create verification email template
- Add verify-email endpoint

Closes BS-001
```

### Pull Request Process

1. Create feature branch from `develop`
2. Implement feature following architecture docs
3. Write tests (aim for 80%+ coverage)
4. Update documentation if needed
5. Run linter and fix issues
6. Create PR with description
7. Request code review
8. Address review comments
9. Merge after approval

### Code Review Checklist

- [ ] Code follows project structure
- [ ] Implements blueprint from architecture docs
- [ ] Has unit tests
- [ ] API endpoints documented
- [ ] No security vulnerabilities
- [ ] Handles errors gracefully
- [ ] Follows naming conventions
- [ ] No console.logs (use logger)
- [ ] Comments on complex logic
- [ ] Updated relevant documentation

---

## 🧪 Testing Guidelines

### Backend Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- auth.service.test.js

# Run with coverage
npm test -- --coverage
```

**Test Structure**:
```javascript
describe('AuthService', () => {
  describe('register', () => {
    it('should register user successfully', async () => {
      // Arrange
      const userData = { ... };

      // Act
      const result = await AuthService.register(userData);

      // Assert
      expect(result).toBeDefined();
      expect(result.user.email).toBe(userData.email);
    });

    it('should throw error if email already exists', async () => {
      // ...
    });
  });
});
```

### Frontend Tests

```bash
# Run all tests
npm test

# Run specific test
npm test -- LoginPage.test.tsx

# Run with coverage
npm test -- --coverage
```

**Component Test Example**:
```typescript
describe('LoginPage', () => {
  it('should render login form', () => {
    render(<LoginPage />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('should submit form on valid input', async () => {
    // ...
  });
});
```

---

## 📊 Monitoring & Debugging

### Logs

**Backend Logs**:
```bash
# View logs (Docker)
docker-compose logs -f backend

# View logs (Production)
# Logs are aggregated in ELK stack
```

**Log Levels**:
- `ERROR`: Critical errors
- `WARN`: Warnings
- `INFO`: Informational messages
- `DEBUG`: Debug messages (not in production)

### Monitoring Dashboards

- **Grafana**: http://localhost:3001 (dev)
- **Sentry**: Error tracking
- **Uptime**: Server status

### Debugging Tips

1. **Backend API Issues**:
   - Check logs for error stack traces
   - Use Postman to test endpoint directly
   - Check database for data consistency
   - Verify environment variables

2. **Frontend Issues**:
   - Check browser console for errors
   - Use React DevTools
   - Check network tab for API calls
   - Verify API responses

3. **Database Issues**:
   - Check database logs
   - Run query directly in psql
   - Check indexes
   - Verify migrations ran successfully

---

## 🔐 Security Best Practices

1. **Authentication**:
   - Use bcrypt for password hashing (12 rounds)
   - Implement JWT with short expiry (1 hour)
   - Use refresh tokens
   - Implement rate limiting on auth endpoints

2. **Authorization**:
   - Always verify ownership of resources
   - Use role-based access control (RBAC)
   - Never trust client-side data

3. **Input Validation**:
   - Validate all user input
   - Sanitize HTML input
   - Use parameterized queries (prevent SQL injection)
   - Validate file uploads (type, size)

4. **API Security**:
   - Use HTTPS everywhere
   - Implement CORS properly
   - Add security headers (Helmet.js)
   - Rate limit all endpoints

5. **Data Protection**:
   - Encrypt sensitive data at rest
   - Never log passwords or tokens
   - Use environment variables for secrets
   - Implement data retention policies

---

## 📞 Getting Help

### Internal Resources

1. **Architecture Questions**: Refer to architecture docs first
2. **API Questions**: Check API documentation
3. **Sprint Questions**: Check sprint planning doc

### External Resources

1. **Express.js**: https://expressjs.com/
2. **React**: https://react.dev/
3. **PostgreSQL**: https://www.postgresql.org/docs/
4. **Tailwind CSS**: https://tailwindcss.com/docs

### Team Communication

- **Daily Standup**: 9:00 AM
- **Slack Channels**:
  - #development - Development discussions
  - #backend - Backend specific
  - #frontend - Frontend specific
  - #devops - Infrastructure
  - #questions - Ask anything

---

## 📝 Documentation Standards

### When to Update Documentation

**Always update docs when**:
- Adding new API endpoints → Update API_DOCUMENTATION.md
- Changing database schema → Update DATABASE_SCHEMA.md
- Adding new component → Update FRONTEND_ARCHITECTURE.md
- Changing architecture → Update SYSTEM_ARCHITECTURE.md
- Completing sprint tasks → Check off in SPRINT_PLANNING.md

### Documentation Format

- Use Markdown
- Add code examples
- Include diagrams where helpful
- Keep it up-to-date
- Review quarterly

---

## 🎯 Success Criteria

### Code Quality
- [ ] 80%+ test coverage
- [ ] No linter errors
- [ ] All PRs reviewed
- [ ] Documentation updated

### Performance
- [ ] API response time < 200ms (p95)
- [ ] Page load time < 3s
- [ ] Database queries < 50ms (p95)

### Security
- [ ] No critical vulnerabilities
- [ ] Authentication working
- [ ] Authorization enforced
- [ ] Input validation everywhere

### Reliability
- [ ] 99.9% uptime
- [ ] Zero data loss
- [ ] Automated backups
- [ ] Error monitoring active

---

## 📅 Maintenance

### Daily
- Monitor error logs
- Check system health
- Respond to alerts

### Weekly
- Review metrics
- Check disk space
- Update dependencies (security patches)

### Monthly
- Database maintenance (vacuum, reindex)
- Review and clean logs
- Performance audit
- Security audit

### Quarterly
- Update documentation
- Review architecture
- Capacity planning
- Major dependency updates

---

**Documentation Maintained By**: Technical Architecture Team
**Last Updated**: 2025-11-14
**Next Review**: 2025-12-14

For questions or suggestions about this documentation, please create an issue or contact the tech lead.
