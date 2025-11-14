# API Documentation

## Base URL
```
Production: https://api.platform.com/v1
Staging: https://api-staging.platform.com/v1
Development: http://localhost:3000/api/v1
```

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Token Response Format
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful",
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  }
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

---

## API Endpoints

### Authentication Endpoints

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "builder@example.com",
  "password": "SecurePass123!",
  "phone": "+919876543210",
  "firstName": "John",
  "lastName": "Doe",
  "role": "builder"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "builder@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "builder",
      "isEmailVerified": false,
      "isPhoneVerified": false
    },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "...",
      "expiresIn": 3600
    }
  },
  "message": "Registration successful. Please verify your email."
}
```

**Errors:**
- `409` - Email or phone already exists
- `422` - Validation error

---

#### POST /auth/login
Authenticate user and get access token.

**Request Body:**
```json
{
  "email": "builder@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "builder@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "builder"
    },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "...",
      "expiresIn": 3600
    }
  }
}
```

**Errors:**
- `401` - Invalid credentials
- `403` - Account suspended or not verified

---

#### POST /auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "expiresIn": 3600
  }
}
```

---

#### POST /auth/logout
Invalidate refresh token (logout).

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "refreshToken": "..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

#### POST /auth/verify-email/send
Send email verification link.

**Request Body:**
```json
{
  "email": "builder@example.com"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Verification email sent"
}
```

---

#### GET /auth/verify-email/:token
Verify email with token from email link.

**Parameters:**
- `token` - Verification token

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

**Errors:**
- `400` - Invalid or expired token

---

#### POST /auth/verify-phone/send
Send OTP to phone number.

**Request Body:**
```json
{
  "phone": "+919876543210"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

---

#### POST /auth/verify-phone/verify
Verify phone number with OTP.

**Request Body:**
```json
{
  "phone": "+919876543210",
  "otp": "123456"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Phone verified successfully"
}
```

**Errors:**
- `400` - Invalid or expired OTP

---

#### POST /auth/password/reset-request
Request password reset link.

**Request Body:**
```json
{
  "email": "builder@example.com"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password reset link sent to your email"
}
```

---

#### POST /auth/password/reset
Reset password with token.

**Request Body:**
```json
{
  "token": "reset-token",
  "newPassword": "NewSecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

---

#### POST /auth/password/change
Change password (authenticated user).

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

#### GET /auth/me
Get current authenticated user profile.

**Headers:** `Authorization: Bearer <access_token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "builder@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "builder",
      "phone": "+919876543210",
      "isEmailVerified": true,
      "isPhoneVerified": true,
      "builder": {
        "id": "uuid",
        "businessName": "ABC Constructions",
        "verificationStatus": "approved"
      }
    }
  }
}
```

---

### Builder Endpoints

#### POST /builders
Create builder profile.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "businessName": "ABC Constructions Pvt Ltd",
  "businessType": "company",
  "gstin": "27AAPFU0939F1ZV",
  "pan": "AAPFU0939F",
  "reraNumber": "RERA12345678",
  "address": "123 Main Street",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "description": "Leading real estate developer...",
  "primaryContactName": "John Doe",
  "primaryContactPhone": "+919876543210",
  "primaryContactEmail": "john@abc.com"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "builder": {
      "id": "uuid",
      "userId": "uuid",
      "businessName": "ABC Constructions Pvt Ltd",
      "verificationStatus": "pending",
      ...
    }
  },
  "message": "Builder profile created. Pending admin approval."
}
```

---

#### GET /builders/:id
Get builder profile by ID.

**Parameters:**
- `id` - Builder UUID

**Query Parameters:**
- `include` - Comma-separated: `projects,subscription` (optional)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "builder": {
      "id": "uuid",
      "businessName": "ABC Constructions",
      "city": "Mumbai",
      "state": "Maharashtra",
      "logoUrl": "https://...",
      "description": "...",
      "verificationStatus": "approved",
      "totalProjects": 15,
      "publishedProjects": 12,
      "subscription": {
        "plan": "pro",
        "status": "active",
        "endDate": "2025-12-31"
      }
    }
  }
}
```

---

#### PUT /builders/:id
Update builder profile.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Builder UUID

**Request Body:** (Partial update)
```json
{
  "description": "Updated description...",
  "socialLinks": {
    "facebook": "https://facebook.com/abc",
    "linkedin": "https://linkedin.com/company/abc"
  }
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "builder": { ... }
  },
  "message": "Profile updated successfully"
}
```

---

#### POST /builders/:id/logo
Upload builder logo.

**Headers:**
- `Authorization: Bearer <access_token>`
- `Content-Type: multipart/form-data`

**Parameters:**
- `id` - Builder UUID

**Form Data:**
- `logo` - Image file (max 2MB, jpg/png)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "logoUrl": "https://cdn.platform.com/builders/uuid/logo.jpg"
  },
  "message": "Logo uploaded successfully"
}
```

---

#### POST /builders/:id/documents
Upload verification documents.

**Headers:**
- `Authorization: Bearer <access_token>`
- `Content-Type: multipart/form-data`

**Parameters:**
- `id` - Builder UUID

**Form Data:**
- `gstCertificate` - PDF file
- `panCard` - PDF file
- `reraCertificate` - PDF file (optional)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "documents": {
      "gstCertificate": "https://...",
      "panCard": "https://...",
      "reraCertificate": "https://..."
    }
  },
  "message": "Documents uploaded successfully"
}
```

---

#### GET /builders/:id/statistics
Get builder statistics.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Builder UUID

**Query Parameters:**
- `startDate` - ISO date (optional, default: 30 days ago)
- `endDate` - ISO date (optional, default: today)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "statistics": {
      "totalProjects": 15,
      "publishedProjects": 12,
      "draftProjects": 3,
      "totalLeads": 450,
      "leadsThisMonth": 85,
      "leadsChangePercent": 15.5,
      "totalViews": 12500,
      "viewsThisMonth": 2300,
      "viewsChangePercent": 22.3,
      "conversionRate": 3.6,
      "conversionChangePercent": 0.5
    }
  }
}
```

---

#### GET /builders/domain/:domain
Get builder by domain name.

**Parameters:**
- `domain` - Domain name (e.g., builder1.platform.com or customdomain.com)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "builder": { ... },
    "projects": [ ... ],
    "template": { ... }
  }
}
```

**Errors:**
- `404` - Builder not found for domain

---

### Project Endpoints

#### POST /projects
Create new project.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "name": "Green Valley Apartments",
  "tagline": "Luxury living in nature's lap",
  "description": "A premium residential project...",
  "propertyType": "apartment",
  "status": "under_construction",
  "address": "123 Green Valley Road",
  "city": "Bangalore",
  "state": "Karnataka",
  "pincode": "560001",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "totalUnits": 200,
  "availableUnits": 150,
  "minPrice": 5000000,
  "maxPrice": 15000000,
  "minSize": 950,
  "maxSize": 2500,
  "unitTypes": ["1BHK", "2BHK", "3BHK"],
  "floorCount": 15,
  "liftCount": 4,
  "reraNumber": "RERA12345678",
  "launchDate": "2024-01-01",
  "possessionDate": "2026-12-31",
  "specifications": {
    "construction": "RCC Frame Structure",
    "flooring": "Vitrified Tiles",
    "windows": "UPVC"
  },
  "locationAdvantages": "Near metro, schools, hospitals...",
  "nearbyPlaces": [
    {
      "type": "school",
      "name": "XYZ International School",
      "distance": 2.5
    }
  ],
  "contactInfo": {
    "salesOffice": "Sales Office Address",
    "phones": ["+919876543210"],
    "email": "sales@abc.com",
    "timings": "10 AM - 7 PM"
  }
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "uuid",
      "name": "Green Valley Apartments",
      "slug": "green-valley-apartments",
      "projectStatus": "draft",
      ...
    }
  },
  "message": "Project created successfully"
}
```

---

#### GET /projects/:id
Get project by ID.

**Parameters:**
- `id` - Project UUID

**Query Parameters:**
- `include` - Comma-separated: `media,floorPlans,amenities,reviews` (optional)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "uuid",
      "name": "Green Valley Apartments",
      "slug": "green-valley-apartments",
      "description": "...",
      "propertyType": "apartment",
      "city": "Bangalore",
      "minPrice": 5000000,
      "maxPrice": 15000000,
      "featuredImageUrl": "https://...",
      "viewCount": 1250,
      "averageRating": 4.5,
      "reviewCount": 25,
      "builder": {
        "id": "uuid",
        "businessName": "ABC Constructions",
        "logoUrl": "https://..."
      },
      "media": [...],
      "floorPlans": [...],
      "amenities": [...]
    }
  }
}
```

---

#### GET /projects
Get all projects with filters.

**Query Parameters:**
- `builderId` - Filter by builder (UUID)
- `propertyType` - Filter by type: apartment, villa, plot, commercial, layout
- `city` - Filter by city
- `state` - Filter by state
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `status` - Project status: upcoming, under_construction, ready_to_move
- `bhk` - Filter by BHK: 1BHK, 2BHK, 3BHK (can be multiple)
- `amenities` - Filter by amenity IDs (comma-separated)
- `search` - Search query (name, description, city)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `sortBy` - Sort field: name, price, createdAt, viewCount, rating (default: createdAt)
- `order` - Sort order: asc, desc (default: desc)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "uuid",
        "name": "Green Valley Apartments",
        "city": "Bangalore",
        "minPrice": 5000000,
        "featuredImageUrl": "https://...",
        "averageRating": 4.5,
        "builder": {
          "businessName": "ABC Constructions"
        }
      },
      ...
    ]
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

#### PUT /projects/:id
Update project.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Project UUID

**Request Body:** (Partial update)
```json
{
  "description": "Updated description...",
  "availableUnits": 145,
  "maxPrice": 16000000
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "project": { ... }
  },
  "message": "Project updated successfully"
}
```

---

#### DELETE /projects/:id
Delete project (soft delete).

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Project UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Project deleted successfully"
}
```

---

#### POST /projects/:id/media
Upload project media (images, videos).

**Headers:**
- `Authorization: Bearer <access_token>`
- `Content-Type: multipart/form-data`

**Parameters:**
- `id` - Project UUID

**Form Data:**
- `files` - Multiple files (max 10 at once)
- `category` - Category: exterior, interior, amenity, location (optional)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "media": [
      {
        "id": "uuid",
        "mediaType": "image",
        "fileUrl": "https://...",
        "thumbnailUrl": "https://...",
        "category": "exterior"
      },
      ...
    ]
  },
  "message": "Media uploaded successfully"
}
```

---

#### DELETE /projects/:id/media/:mediaId
Delete project media.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Project UUID
- `mediaId` - Media UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Media deleted successfully"
}
```

---

#### POST /projects/:id/floor-plans
Add floor plan.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Project UUID

**Request Body:**
```json
{
  "name": "2BHK - Type A",
  "unitType": "2BHK",
  "description": "Spacious 2 bedroom apartment",
  "carpetArea": 950,
  "builtUpArea": 1100,
  "superBuiltUpArea": 1250,
  "bedrooms": 2,
  "bathrooms": 2,
  "balconies": 1,
  "basePrice": 8500000,
  "pricePerSqft": 7600,
  "totalUnits": 50,
  "availableUnits": 35,
  "features": ["Modular Kitchen", "False Ceiling"]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "floorPlan": {
      "id": "uuid",
      ...
    }
  },
  "message": "Floor plan added successfully"
}
```

---

#### POST /projects/:id/publish
Publish project for moderation.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Project UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "uuid",
      "projectStatus": "pending_approval"
    }
  },
  "message": "Project submitted for approval"
}
```

**Errors:**
- `422` - Project validation failed (incomplete data)

---

#### GET /projects/:id/similar
Get similar projects.

**Parameters:**
- `id` - Project UUID

**Query Parameters:**
- `limit` - Number of projects (default: 6)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "projects": [ ... ]
  }
}
```

---

### Lead Endpoints

#### POST /leads
Create new lead (public endpoint).

**Request Body:**
```json
{
  "projectId": "uuid",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+919876543210",
  "message": "I'm interested in this project",
  "source": "website"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "lead": {
      "id": "uuid",
      "status": "new",
      ...
    }
  },
  "message": "Thank you for your interest! We'll contact you soon."
}
```

**Errors:**
- `409` - Duplicate lead (same phone, project within 24 hours)

---

#### GET /leads
Get all leads for builder.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `projectId` - Filter by project (UUID)
- `status` - Filter by status
- `source` - Filter by source
- `startDate` - Filter by date range
- `endDate` - Filter by date range
- `search` - Search by name, phone, email
- `page` - Page number
- `limit` - Items per page

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "leads": [
      {
        "id": "uuid",
        "name": "Jane Smith",
        "phone": "+919876543210",
        "email": "jane@example.com",
        "projectName": "Green Valley Apartments",
        "status": "new",
        "source": "website",
        "createdAt": "2024-11-14T10:30:00Z"
      },
      ...
    ]
  },
  "pagination": { ... }
}
```

---

#### GET /leads/:id
Get lead details.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Lead UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "lead": {
      "id": "uuid",
      "name": "Jane Smith",
      "phone": "+919876543210",
      "email": "jane@example.com",
      "message": "...",
      "status": "contacted",
      "priority": "high",
      "notes": "Customer is very interested...",
      "followUpDate": "2024-11-20",
      "communicationLog": [
        {
          "type": "call",
          "date": "2024-11-14T15:00:00Z",
          "notes": "Discussed pricing",
          "by": "John Doe"
        }
      ],
      "project": {
        "id": "uuid",
        "name": "Green Valley Apartments"
      }
    }
  }
}
```

---

#### PATCH /leads/:id/status
Update lead status.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Lead UUID

**Request Body:**
```json
{
  "status": "interested",
  "notes": "Customer wants to visit the site next week",
  "followUpDate": "2024-11-25"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "lead": { ... }
  },
  "message": "Lead status updated"
}
```

---

### Analytics Endpoints

#### GET /analytics/builder/:builderId
Get builder analytics.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `builderId` - Builder UUID

**Query Parameters:**
- `startDate` - ISO date (default: 30 days ago)
- `endDate` - ISO date (default: today)
- `projectId` - Filter by specific project (optional)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "analytics": {
      "overview": {
        "uniqueVisitors": 5230,
        "totalPageViews": 15680,
        "bounceRate": 42.5,
        "avgTimeOnSite": 180,
        "pagesPerSession": 3.2
      },
      "conversions": {
        "leadsCaptured": 85,
        "formSubmissions": 92,
        "callsMade": 45,
        "whatsappMessages": 38,
        "brochureDownloads": 120,
        "conversionRate": 1.8
      },
      "trafficSources": [
        { "source": "Direct", "sessions": 2100, "percentage": 40 },
        { "source": "Organic Search", "sessions": 1575, "percentage": 30 },
        { "source": "Social Media", "sessions": 1050, "percentage": 20 },
        { "source": "Referral", "sessions": 525, "percentage": 10 }
      ],
      "topCities": [
        { "city": "Bangalore", "count": 2500 },
        { "city": "Mumbai", "count": 1200 },
        { "city": "Delhi", "count": 800 }
      ],
      "devices": {
        "desktop": 2615,
        "mobile": 2092,
        "tablet": 523
      },
      "timeline": [
        {
          "date": "2024-11-01",
          "visitors": 180,
          "pageViews": 540,
          "leads": 3
        },
        ...
      ]
    }
  }
}
```

---

### Admin Endpoints

#### GET /admin/builders
Get all builders (admin only).

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `verificationStatus` - Filter by status
- `city` - Filter by city
- `search` - Search query
- `page`, `limit` - Pagination

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "builders": [ ... ]
  },
  "pagination": { ... }
}
```

---

#### PATCH /admin/builders/:id/verification
Approve/reject builder verification.

**Headers:** `Authorization: Bearer <access_token>`

**Parameters:**
- `id` - Builder UUID

**Request Body:**
```json
{
  "status": "approved",
  "notes": "All documents verified"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "builder": { ... }
  },
  "message": "Builder verification status updated"
}
```

---

#### GET /admin/moderation/queue
Get moderation queue.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `itemType` - Filter by type: project, review, builder_profile
- `status` - Filter by status: pending, in_review, approved, rejected
- `priority` - Filter by priority
- `page`, `limit` - Pagination

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "queue": [
      {
        "id": "uuid",
        "itemType": "project",
        "itemId": "uuid",
        "status": "pending",
        "priority": "normal",
        "submittedAt": "2024-11-14T10:00:00Z",
        "slaDueAt": "2024-11-15T10:00:00Z",
        "project": {
          "name": "Green Valley Apartments",
          "builder": "ABC Constructions"
        }
      },
      ...
    ]
  },
  "pagination": { ... }
}
```

---

## Rate Limiting

- **Standard endpoints**: 100 requests per 15 minutes
- **Authentication endpoints**: 10 requests per 15 minutes
- **Upload endpoints**: 20 requests per hour

Rate limit headers included in response:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1699456800
```

---

## Webhooks

### Webhook Events

- `project.published` - Project approved and published
- `lead.created` - New lead captured
- `subscription.charged` - Subscription payment successful
- `subscription.cancelled` - Subscription cancelled
- `domain.activated` - Domain successfully configured

### Webhook Payload Format

```json
{
  "event": "lead.created",
  "timestamp": "2024-11-14T10:30:00Z",
  "data": {
    "lead": { ... }
  }
}
```

---

**Document Version**: 1.0
**Last Updated**: 2025-11-14
**API Version**: v1
