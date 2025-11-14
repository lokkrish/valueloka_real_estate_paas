# Frontend Architecture - Component Blueprints

## Overview

The platform consists of three main frontend applications:
1. **Builder Dashboard** - For builders to manage projects and leads
2. **Marketplace Frontend** - Public-facing property discovery platform
3. **Admin Panel** - For platform administrators

**Framework**: React 18+ with TypeScript
**Build Tool**: Vite / Create React App
**Styling**: TailwindCSS 3+
**State Management**: React Query + Context API
**Routing**: React Router v6

---

## Table of Contents
1. [Project Structure](#project-structure)
2. [Builder Dashboard](#builder-dashboard)
3. [Marketplace Frontend](#marketplace-frontend)
4. [Admin Panel](#admin-panel)
5. [Shared Components](#shared-components)
6. [State Management](#state-management)
7. [API Integration](#api-integration)

---

## Project Structure

### Builder Dashboard (/frontend)

```
frontend/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── assets/
├── src/
│   ├── main.tsx                   # Application entry point
│   ├── App.tsx                    # Root component
│   ├── routes.tsx                 # Route configuration
│   ├── components/
│   │   ├── common/                # Shared components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Loader.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   └── ...
│   │   └── builder/               # Builder-specific components
│   │       ├── Dashboard/
│   │       │   ├── DashboardStats.tsx
│   │       │   ├── RecentLeads.tsx
│   │       │   └── QuickActions.tsx
│   │       ├── Projects/
│   │       │   ├── ProjectList.tsx
│   │       │   ├── ProjectCard.tsx
│   │       │   ├── ProjectForm.tsx
│   │       │   ├── FloorPlanManager.tsx
│   │       │   ├── MediaUploader.tsx
│   │       │   └── ProjectWizard/
│   │       │       ├── BasicInfo.tsx
│   │       │       ├── LocationDetails.tsx
│   │       │       ├── PropertyDetails.tsx
│   │       │       ├── MediaUpload.tsx
│   │       │       └── Preview.tsx
│   │       ├── Leads/
│   │       │   ├── LeadList.tsx
│   │       │   ├── LeadDetail.tsx
│   │       │   ├── LeadFilters.tsx
│   │       │   └── LeadKanban.tsx
│   │       ├── Analytics/
│   │       │   ├── OverviewChart.tsx
│   │       │   ├── TrafficSources.tsx
│   │       │   ├── ConversionFunnel.tsx
│   │       │   └── GeographicMap.tsx
│   │       └── Settings/
│   │           ├── ProfileSettings.tsx
│   │           ├── TemplateCustomization.tsx
│   │           ├── DomainManagement.tsx
│   │           └── Subscription.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Projects/
│   │   │   ├── ProjectListPage.tsx
│   │   │   ├── CreateProjectPage.tsx
│   │   │   ├── EditProjectPage.tsx
│   │   │   └── ProjectPreviewPage.tsx
│   │   ├── Leads/
│   │   │   ├── LeadsPage.tsx
│   │   │   └── LeadDetailPage.tsx
│   │   ├── Analytics/
│   │   │   └── AnalyticsPage.tsx
│   │   ├── Settings/
│   │   │   └── SettingsPage.tsx
│   │   ├── Auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── ForgotPasswordPage.tsx
│   │   └── Onboarding/
│   │       └── OnboardingPage.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useProjects.ts
│   │   ├── useLeads.ts
│   │   ├── useAnalytics.ts
│   │   ├── useMediaUpload.ts
│   │   └── useDebounce.ts
│   ├── services/
│   │   ├── api.ts                 # Axios instance
│   │   ├── auth.service.ts
│   │   ├── project.service.ts
│   │   ├── lead.service.ts
│   │   ├── analytics.service.ts
│   │   └── upload.service.ts
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   ├── BuilderContext.tsx
│   │   └── ThemeContext.tsx
│   ├── utils/
│   │   ├── formatters.ts          # Date, currency formatters
│   │   ├── validators.ts
│   │   ├── constants.ts
│   │   └── helpers.ts
│   ├── types/
│   │   ├── index.ts
│   │   ├── project.types.ts
│   │   ├── lead.types.ts
│   │   └── user.types.ts
│   ├── assets/
│   │   ├── images/
│   │   └── styles/
│   │       ├── globals.css
│   │       └── tailwind.css
│   └── config/
│       ├── api.config.ts
│       └── routes.config.ts
├── .env.example
├── .env
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Builder Dashboard Components

### 1. Authentication Components

#### LoginPage.tsx

```typescript
/**
 * Login Page Component
 * Handles builder authentication
 *
 * Features:
 * - Email/password login
 * - Form validation
 * - Error handling
 * - Redirect to dashboard on success
 *
 * Props: None
 *
 * Hooks:
 * - useAuth() - Authentication context
 * - useNavigate() - Routing
 * - useForm() - Form management (react-hook-form)
 */

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export const LoginPage: React.FC = () => {
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hooks
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();

  // Handlers
  const onSubmit = async (data: LoginFormData) => {};

  // Render
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      {/* Login form */}
    </div>
  );
};
```

#### RegisterPage.tsx

```typescript
/**
 * Registration Page Component
 * Multi-step builder registration
 *
 * Steps:
 * 1. Basic account info (email, password, phone)
 * 2. Business details (company name, GSTIN, PAN, RERA)
 * 3. Address & contact
 * 4. Document upload (GST cert, PAN card, RERA cert)
 * 5. Plan selection
 *
 * Props: None
 *
 * State:
 * - currentStep: number
 * - formData: RegistrationFormData
 * - documents: File[]
 */

interface RegistrationFormData {
  // Step 1
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  firstName: string;
  lastName: string;

  // Step 2
  businessName: string;
  businessType: 'individual' | 'partnership' | 'company' | 'llp';
  gstin: string;
  pan: string;
  reraNumber?: string;

  // Step 3
  address: string;
  city: string;
  state: string;
  pincode: string;

  // Step 4
  documents: {
    gstCertificate?: File;
    panCard?: File;
    reraCertificate?: File;
  };

  // Step 5
  selectedPlan: 'basic' | 'pro' | 'enterprise';
}

export const RegisterPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<RegistrationFormData>({} as RegistrationFormData);

  const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, 5));
  const handlePrevious = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const renderStep = () => {
    switch (currentStep) {
      case 1: return <AccountInfoStep />;
      case 2: return <BusinessDetailsStep />;
      case 3: return <AddressStep />;
      case 4: return <DocumentUploadStep />;
      case 5: return <PlanSelectionStep />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Progress indicator */}
        <StepIndicator currentStep={currentStep} totalSteps={5} />

        {/* Step content */}
        {renderStep()}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8">
          {currentStep > 1 && <Button onClick={handlePrevious}>Previous</Button>}
          {currentStep < 5 ? (
            <Button onClick={handleNext}>Next</Button>
          ) : (
            <Button onClick={handleSubmit}>Submit</Button>
          )}
        </div>
      </div>
    </div>
  );
};
```

### 2. Dashboard Components

#### DashboardStats.tsx

```typescript
/**
 * Dashboard Statistics Component
 * Displays key metrics for builder
 *
 * Features:
 * - Total projects (published vs draft)
 * - Total leads (this month vs last month)
 * - Website views
 * - Conversion rate
 *
 * Props:
 * @param builderId - Builder ID
 * @param dateRange - Optional date range filter
 *
 * API Calls:
 * - GET /api/builders/:id/statistics
 */

interface DashboardStatsProps {
  builderId: string;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
}

interface StatCard {
  title: string;
  value: number | string;
  change?: number; // Percentage change from previous period
  icon: React.ReactNode;
  color: string;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ builderId, dateRange }) => {
  // Fetch statistics
  const { data: stats, isLoading } = useQuery(
    ['dashboard-stats', builderId, dateRange],
    () => fetchBuilderStatistics(builderId, dateRange)
  );

  if (isLoading) return <StatsLoader />;

  const statCards: StatCard[] = [
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      change: stats.projectsChangePercent,
      icon: <BuildingIcon />,
      color: 'blue'
    },
    {
      title: 'Leads This Month',
      value: stats.leadsThisMonth,
      change: stats.leadsChangePercent,
      icon: <UsersIcon />,
      color: 'green'
    },
    {
      title: 'Website Views',
      value: formatNumber(stats.totalViews),
      change: stats.viewsChangePercent,
      icon: <EyeIcon />,
      color: 'purple'
    },
    {
      title: 'Conversion Rate',
      value: `${stats.conversionRate}%`,
      change: stats.conversionChangePercent,
      icon: <ChartIcon />,
      color: 'orange'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};
```

#### RecentLeads.tsx

```typescript
/**
 * Recent Leads Component
 * Shows latest leads on dashboard
 *
 * Features:
 * - Display 5-10 most recent leads
 * - Quick actions (call, message, view)
 * - Status badge
 * - Time ago indicator
 *
 * Props:
 * @param builderId - Builder ID
 * @param limit - Number of leads to show (default: 10)
 *
 * API Calls:
 * - GET /api/leads?builderId=X&limit=Y&sortBy=createdAt&order=desc
 */

interface RecentLeadsProps {
  builderId: string;
  limit?: number;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  projectName: string;
  status: 'new' | 'contacted' | 'interested' | 'site_visit_scheduled';
  source: string;
  createdAt: string;
}

export const RecentLeads: React.FC<RecentLeadsProps> = ({ builderId, limit = 10 }) => {
  const { data: leads, isLoading } = useQuery(
    ['recent-leads', builderId, limit],
    () => fetchRecentLeads(builderId, limit)
  );

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const handleWhatsApp = (phone: string, name: string) => {
    const message = `Hi ${name}, thank you for your interest in our project!`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`);
  };

  return (
    <Card title="Recent Leads" action={<Link to="/leads">View All</Link>}>
      {isLoading ? (
        <LeadsLoader />
      ) : leads.length === 0 ? (
        <EmptyState message="No leads yet" />
      ) : (
        <div className="divide-y">
          {leads.map((lead) => (
            <div key={lead.id} className="py-4 flex justify-between items-center">
              <div>
                <h4 className="font-medium">{lead.name}</h4>
                <p className="text-sm text-gray-600">{lead.projectName}</p>
                <div className="flex gap-2 mt-1">
                  <Badge color={getStatusColor(lead.status)}>{lead.status}</Badge>
                  <span className="text-xs text-gray-500">{formatTimeAgo(lead.createdAt)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <IconButton onClick={() => handleCall(lead.phone)} icon={<PhoneIcon />} />
                <IconButton onClick={() => handleWhatsApp(lead.phone, lead.name)} icon={<WhatsAppIcon />} />
                <Link to={`/leads/${lead.id}`}>
                  <IconButton icon={<EyeIcon />} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
```

### 3. Project Management Components

#### ProjectWizard Component

```typescript
/**
 * Project Creation Wizard
 * Multi-step form for creating new projects
 *
 * Steps:
 * 1. Basic Info (name, type, status)
 * 2. Location Details (address, map, nearby places)
 * 3. Property Details (units, pricing, amenities, specifications)
 * 4. Media Upload (images, videos, documents)
 * 5. Floor Plans
 * 6. Preview & Publish
 *
 * Features:
 * - Auto-save every 30 seconds
 * - Progress indicator
 * - Validation per step
 * - Draft mode
 *
 * Props:
 * @param projectId - Optional, for editing existing project
 * @param builderId - Builder ID
 */

interface ProjectWizardProps {
  projectId?: string;
  builderId: string;
}

export const ProjectWizard: React.FC<ProjectWizardProps> = ({ projectId, builderId }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ProjectFormData>({} as ProjectFormData);
  const [isDirty, setIsDirty] = useState(false);

  // Auto-save functionality
  useEffect(() => {
    if (!isDirty) return;

    const timer = setTimeout(() => {
      saveDraft(formData);
      setIsDirty(false);
    }, 30000); // 30 seconds

    return () => clearTimeout(timer);
  }, [formData, isDirty]);

  // Load existing project data if editing
  useEffect(() => {
    if (projectId) {
      loadProjectData(projectId).then(setFormData);
    }
  }, [projectId]);

  const handleStepComplete = (stepData: Partial<ProjectFormData>) => {
    setFormData(prev => ({ ...prev, ...stepData }));
    setIsDirty(true);
    setCurrentStep(prev => prev + 1);
  };

  const steps = [
    { number: 1, title: 'Basic Info', component: BasicInfoStep },
    { number: 2, title: 'Location', component: LocationStep },
    { number: 3, title: 'Property Details', component: PropertyDetailsStep },
    { number: 4, title: 'Media', component: MediaUploadStep },
    { number: 5, title: 'Floor Plans', component: FloorPlansStep },
    { number: 6, title: 'Preview', component: PreviewStep }
  ];

  const CurrentStepComponent = steps[currentStep - 1].component;

  return (
    <div className="max-w-5xl mx-auto py-8">
      {/* Progress Indicator */}
      <WizardProgress steps={steps} currentStep={currentStep} />

      {/* Step Content */}
      <div className="mt-8">
        <CurrentStepComponent
          data={formData}
          onComplete={handleStepComplete}
          onBack={() => setCurrentStep(prev => prev - 1)}
        />
      </div>

      {/* Auto-save indicator */}
      {isDirty && <div className="fixed bottom-4 right-4">
        <Badge color="yellow">Unsaved changes</Badge>
      </div>}
    </div>
  );
};
```

#### BasicInfoStep.tsx

```typescript
/**
 * Step 1: Basic Information
 *
 * Fields:
 * - Project Name*
 * - Tagline
 * - Description*
 * - Property Type* (dropdown)
 * - Status* (dropdown)
 * - RERA Number
 *
 * Validation:
 * - Name: Required, min 3 characters
 * - Description: Required, min 50 characters
 * - Property Type: Required
 * - Status: Required
 */

interface BasicInfoStepProps {
  data: Partial<ProjectFormData>;
  onComplete: (data: Partial<ProjectFormData>) => void;
  onBack: () => void;
}

export const BasicInfoStep: React.FC<BasicInfoStepProps> = ({ data, onComplete, onBack }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: data
  });

  const propertyTypes = [
    { value: 'apartment', label: 'Apartment/Flat' },
    { value: 'villa', label: 'Independent House/Villa' },
    { value: 'plot', label: 'Plot/Land' },
    { value: 'commercial', label: 'Commercial Space' },
    { value: 'layout', label: 'Layout/Gated Community' }
  ];

  const projectStatuses = [
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'under_construction', label: 'Under Construction' },
    { value: 'ready_to_move', label: 'Ready to Move' },
    { value: 'completed', label: 'Completed' }
  ];

  return (
    <form onSubmit={handleSubmit(onComplete)}>
      <Card title="Basic Information">
        <div className="space-y-6">
          <Input
            label="Project Name"
            required
            {...register('name', { required: true, minLength: 3 })}
            error={errors.name?.message}
          />

          <Input
            label="Tagline"
            placeholder="e.g., Luxury Living in the Heart of the City"
            {...register('tagline')}
          />

          <Textarea
            label="Description"
            required
            rows={6}
            placeholder="Describe your project..."
            {...register('description', { required: true, minLength: 50 })}
            error={errors.description?.message}
          />

          <Select
            label="Property Type"
            required
            options={propertyTypes}
            {...register('propertyType', { required: true })}
            error={errors.propertyType?.message}
          />

          <Select
            label="Project Status"
            required
            options={projectStatuses}
            {...register('status', { required: true })}
            error={errors.status?.message}
          />

          <Input
            label="RERA Number"
            placeholder="RERA registration number"
            {...register('reraNumber')}
            helpText="RERA registration is mandatory in applicable states"
          />
        </div>
      </Card>

      <div className="flex justify-between mt-6">
        <Button type="button" variant="outline" onClick={onBack} disabled>
          Previous
        </Button>
        <Button type="submit">Next</Button>
      </div>
    </form>
  );
};
```

#### LocationStep.tsx

```typescript
/**
 * Step 2: Location Details
 *
 * Features:
 * - Address form
 * - Google Maps integration with pin placement
 * - Nearby places auto-suggest
 * - Location advantages text area
 *
 * Fields:
 * - Address*
 * - City*, State*, Pincode*
 * - Landmark
 * - Latitude/Longitude (auto-filled from map)
 * - Nearby Places (schools, hospitals, transport)
 * - Location Advantages
 * - Connectivity Information
 */

interface LocationStepProps {
  data: Partial<ProjectFormData>;
  onComplete: (data: Partial<ProjectFormData>) => void;
  onBack: () => void;
}

export const LocationStep: React.FC<LocationStepProps> = ({ data, onComplete, onBack }) => {
  const [mapCenter, setMapCenter] = useState({ lat: 19.076, lng: 72.8777 }); // Mumbai default
  const [selectedPosition, setSelectedPosition] = useState<google.maps.LatLngLiteral | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);

  const { register, handleSubmit, setValue, watch } = useForm({ defaultValues: data });

  // Auto-detect location from address
  const handleAddressSelect = async (address: string) => {
    const geocodeResult = await geocodeAddress(address);
    setSelectedPosition(geocodeResult);
    setValue('latitude', geocodeResult.lat);
    setValue('longitude', geocodeResult.lng);
    setMapCenter(geocodeResult);

    // Fetch nearby places
    const places = await fetchNearbyPlaces(geocodeResult);
    setNearbyPlaces(places);
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    const lat = e.latLng?.lat();
    const lng = e.latLng?.lng();
    if (lat && lng) {
      setSelectedPosition({ lat, lng });
      setValue('latitude', lat);
      setValue('longitude', lng);
    }
  };

  return (
    <form onSubmit={handleSubmit(onComplete)}>
      <Card title="Location Details">
        <div className="space-y-6">
          {/* Address Fields */}
          <GooglePlacesAutocomplete
            label="Address"
            required
            onPlaceSelect={handleAddressSelect}
            defaultValue={data.address}
          />

          <div className="grid grid-cols-3 gap-4">
            <Input label="City" required {...register('city', { required: true })} />
            <Input label="State" required {...register('state', { required: true })} />
            <Input label="Pincode" required {...register('pincode', { required: true })} />
          </div>

          <Input label="Landmark" {...register('landmark')} />

          {/* Google Maps */}
          <div>
            <label className="block text-sm font-medium mb-2">Location on Map</label>
            <div className="h-96 border rounded-lg overflow-hidden">
              <GoogleMap
                center={mapCenter}
                zoom={15}
                onClick={handleMapClick}
              >
                {selectedPosition && <Marker position={selectedPosition} />}
              </GoogleMap>
            </div>
            <p className="text-sm text-gray-500 mt-2">Click on the map to set exact location</p>
          </div>

          {/* Nearby Places */}
          <div>
            <label className="block text-sm font-medium mb-2">Nearby Places</label>
            <NearbyPlacesManager
              places={nearbyPlaces}
              onChange={places => setValue('nearbyPlaces', places)}
            />
          </div>

          <Textarea
            label="Location Advantages"
            rows={4}
            placeholder="Describe what makes this location great..."
            {...register('locationAdvantages')}
          />

          <Textarea
            label="Connectivity Information"
            rows={3}
            placeholder="Metro, railway, airport distances..."
            {...register('connectivityInfo')}
          />
        </div>
      </Card>

      <div className="flex justify-between mt-6">
        <Button type="button" variant="outline" onClick={onBack}>
          Previous
        </Button>
        <Button type="submit">Next</Button>
      </div>
    </form>
  );
};
```

#### MediaUploadStep.tsx

```typescript
/**
 * Step 4: Media Upload
 *
 * Features:
 * - Drag & drop image upload
 * - Image reordering
 * - Set featured image
 * - Category selection (exterior, interior, amenities, location)
 * - Video upload
 * - Brochure PDF upload
 * - Image compression & optimization
 * - Upload progress
 *
 * Validation:
 * - At least 5 images required
 * - Max 50 images
 * - Image size: Max 5MB each
 * - Video size: Max 500MB
 * - PDF size: Max 20MB
 */

interface MediaUploadStepProps {
  projectId: string;
  data: Partial<ProjectFormData>;
  onComplete: (data: Partial<ProjectFormData>) => void;
  onBack: () => void;
}

export const MediaUploadStep: React.FC<MediaUploadStepProps> = ({
  projectId,
  data,
  onComplete,
  onBack
}) => {
  const [images, setImages] = useState<ProjectImage[]>(data.images || []);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const { mutate: uploadImage, isLoading: isUploading } = useMutation(
    (file: File) => uploadProjectMedia(projectId, file),
    {
      onSuccess: (uploadedImage) => {
        setImages(prev => [...prev, uploadedImage]);
      }
    }
  );

  const handleDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      // Validate file
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max size is 5MB.`);
        return;
      }

      uploadImage(file);
    });
  }, [uploadImage]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 50
  });

  const handleReorder = (reorderedImages: ProjectImage[]) => {
    setImages(reorderedImages);
  };

  const handleSetFeatured = (imageId: string) => {
    setImages(prev => prev.map(img => ({
      ...img,
      isPrimary: img.id === imageId
    })));
  };

  const handleDelete = async (imageId: string) => {
    await deleteProjectMedia(projectId, imageId);
    setImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleNext = () => {
    if (images.length < 5) {
      toast.error('Please upload at least 5 images');
      return;
    }
    onComplete({ images });
  };

  return (
    <div>
      <Card title="Project Media">
        <div className="space-y-8">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Project Images <span className="text-red-500">*</span>
              <span className="text-gray-500 ml-2">({images.length}/50)</span>
            </label>

            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
            >
              <input {...getInputProps()} />
              <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                {isDragActive ? 'Drop images here...' : 'Drag & drop images here, or click to select'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Maximum 5MB per image, up to 50 images
              </p>
            </div>

            {/* Uploaded Images Grid */}
            {images.length > 0 && (
              <div className="mt-6">
                <DraggableImageGrid
                  images={images}
                  onReorder={handleReorder}
                  onSetFeatured={handleSetFeatured}
                  onDelete={handleDelete}
                />
              </div>
            )}
          </div>

          {/* Video Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">Project Video (Optional)</label>
            <VideoUploader
              projectId={projectId}
              existingVideo={data.videoUrl}
              onUploadComplete={(url) => {/* handle */}}
            />
          </div>

          {/* Brochure Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">Project Brochure (Optional)</label>
            <FileUploader
              accept=".pdf"
              maxSize={20 * 1024 * 1024}
              onUpload={(file) => uploadBrochure(projectId, file)}
              existingFile={data.brochureUrl}
            />
          </div>
        </div>
      </Card>

      <div className="flex justify-between mt-6">
        <Button type="button" variant="outline" onClick={onBack}>
          Previous
        </Button>
        <Button onClick={handleNext} disabled={isUploading}>
          Next
        </Button>
      </div>
    </div>
  );
};
```

---

## Marketplace Frontend Components

### 1. Home Page Components

#### HeroSection.tsx

```typescript
/**
 * Hero Section with Search
 *
 * Features:
 * - Large hero image/video
 * - Search bar (location, property type, budget)
 * - Quick filters
 * - CTA button
 */

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    location: '',
    propertyType: '',
    budget: ''
  });

  const handleSearch = () => {
    const queryString = new URLSearchParams(searchParams).toString();
    navigate(`/search?${queryString}`);
  };

  return (
    <div className="relative h-[600px] bg-gradient-to-r from-blue-600 to-indigo-700">
      <div className="absolute inset-0 bg-black opacity-40"></div>

      <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center items-center text-white">
        <h1 className="text-5xl font-bold mb-4 text-center">
          Find Your Dream Property
        </h1>
        <p className="text-xl mb-8 text-center">
          Discover thousands of properties across India
        </p>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-2xl p-4 w-full max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Location"
              value={searchParams.location}
              onChange={(e) => setSearchParams(prev => ({ ...prev, location: e.target.value }))}
            />
            <Select
              placeholder="Property Type"
              options={propertyTypeOptions}
              onChange={(value) => setSearchParams(prev => ({ ...prev, propertyType: value }))}
            />
            <Select
              placeholder="Budget"
              options={budgetRangeOptions}
              onChange={(value) => setSearchParams(prev => ({ ...prev, budget: value }))}
            />
            <Button onClick={handleSearch} size="lg" className="w-full">
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
```

#### FeaturedProjects.tsx

```typescript
/**
 * Featured Projects Section
 *
 * Features:
 * - Display featured projects in carousel or grid
 * - Project cards with image, name, location, price
 * - CTA to view details
 *
 * Props:
 * @param limit - Number of projects to show (default: 6)
 */

interface FeaturedProjectsProps {
  limit?: number;
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ limit = 6 }) => {
  const { data: projects, isLoading } = useQuery(
    ['featured-projects', limit],
    () => fetchFeaturedProjects(limit)
  );

  if (isLoading) return <ProjectsLoader />;

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Featured Projects</h2>
          <p className="text-gray-600">Handpicked premium properties for you</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/projects">
            <Button size="lg" variant="outline">
              View All Projects
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
```

### 2. Search & Listing Components

#### ProjectSearchPage.tsx

```typescript
/**
 * Project Search & Listing Page
 *
 * Features:
 * - Advanced filters sidebar
 * - List/Grid/Map view toggle
 * - Sorting options
 * - Pagination
 * - Save search functionality
 * - Filter chips (applied filters)
 *
 * URL Query Params:
 * - location, propertyType, minPrice, maxPrice
 * - status, amenities, bhk
 * - page, limit, sortBy
 */

export const ProjectSearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'map'>('grid');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Parse filters from URL
  const filters = useMemo(() => ({
    location: searchParams.get('location') || '',
    propertyType: searchParams.get('propertyType') || '',
    minPrice: Number(searchParams.get('minPrice')) || undefined,
    maxPrice: Number(searchParams.get('maxPrice')) || undefined,
    status: searchParams.get('status') || '',
    amenities: searchParams.getAll('amenities'),
    bhk: searchParams.getAll('bhk'),
    page: Number(searchParams.get('page')) || 1,
    sortBy: searchParams.get('sortBy') || 'relevance'
  }), [searchParams]);

  // Fetch projects
  const { data, isLoading } = useQuery(
    ['projects', filters],
    () => searchProjects(filters)
  );

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    const updatedFilters = { ...filters, ...newFilters, page: 1 };
    const params = new URLSearchParams();

    Object.entries(updatedFilters).forEach(([key, value]) => {
      if (value && value !== '' && !(Array.isArray(value) && value.length === 0)) {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v));
        } else {
          params.set(key, String(value));
        }
      }
    });

    setSearchParams(params);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">
              {data?.total || 0} Properties Found
            </h1>
            <div className="flex gap-4">
              {/* View Mode Toggle */}
              <ViewModeToggle mode={viewMode} onChange={setViewMode} />

              {/* Sort Dropdown */}
              <Select
                value={filters.sortBy}
                options={sortOptions}
                onChange={(value) => handleFilterChange({ sortBy: value })}
              />
            </div>
          </div>

          {/* Applied Filters Chips */}
          <FilterChips filters={filters} onRemove={handleFilterChange} />
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <FilterSidebar filters={filters} onChange={handleFilterChange} />
          </aside>

          {/* Projects Listing */}
          <main className="flex-1">
            {isLoading ? (
              <ProjectsLoader />
            ) : viewMode === 'map' ? (
              <ProjectsMapView projects={data.projects} />
            ) : viewMode === 'list' ? (
              <ProjectsListView projects={data.projects} />
            ) : (
              <ProjectsGridView projects={data.projects} />
            )}

            {/* Pagination */}
            <Pagination
              currentPage={filters.page}
              totalPages={Math.ceil(data.total / 20)}
              onPageChange={(page) => handleFilterChange({ page })}
            />
          </main>
        </div>
      </div>

      {/* Mobile Filter Button */}
      <button
        className="lg:hidden fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg"
        onClick={() => setIsFilterOpen(true)}
      >
        <FilterIcon className="inline mr-2" />
        Filters
      </button>

      {/* Mobile Filter Modal */}
      <Modal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        title="Filters"
      >
        <FilterSidebar filters={filters} onChange={handleFilterChange} />
      </Modal>
    </div>
  );
};
```

---

*This document continues with Admin Panel Components, Shared Components, State Management, and API Integration sections. Would you like me to continue?*

---

**Document Version**: 1.0
**Last Updated**: 2025-11-14
**Next Sections**: Admin Panel, API Integration, State Management
