export type UserRole = 'guest' | 'customer' | 'gardener' | 'supervisor' | 'admin';

export type AcquisitionSource =
  | 'direct'
  | 'organic'
  | 'paid_google'
  | 'instagram'
  | 'whatsapp'
  | 'referral'
  | 'sms_campaign'
  | 'billboard_qr'
  | 'email'
  | 'offline_event'
  | 'other';

export type ServiceCategoryCode =
  | 'routine'
  | 'pruning'
  | 'planting_design'
  | 'irrigation'
  | 'pest_control'
  | 'fertilization'
  | 'decorative'
  | 'equipment'
  | 'special';

export interface User {
  id: string;
  fullName: string;
  mobile: string;
  email?: string;
  nationalId?: string;
  role: UserRole;
  city: string;
  status: 'active' | 'suspended' | 'pending_approval';
  avatarUrl?: string;
  skills?: string[];
  experienceYears?: number;
  monthlySalaryRial?: number;
  effectiveHoursTarget?: number;
  hasVan?: boolean;
  vehicleType?: string;
  employmentType?: 'retired' | 'active_staff';
  employmentStartDate?: string;
  homeAddress?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  contractAccepted?: boolean;
  contractAcceptedAt?: string;
  supervisorId?: string;
  rating?: number;
  reviewCount?: number;
  completedVisitsCount?: number;
  liveLocation?: LatLng;
  twoFactorEnabled?: boolean;
  region?: string;
  bio?: string;
  addresses?: Array<{ id: string; title: string; fullAddress: string; postalCode: string }>;
  notifications?: { sms: boolean; push: boolean; reportEmail: boolean };
  // Acquisition & referral fields (§7.7)
  acquisitionSource?: AcquisitionSource;
  acquisitionMedium?: string;
  acquisitionCampaign?: string;
  referrerUrl?: string;
  utmParams?: Record<string, string>;
  referralCode?: string;
  referredBy?: string;
  createdAt: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface GardenPlant {
  id: string;
  gardenId: string;
  species: string;
  count: number;
  trunkDiameterCm?: number;
  health: 'healthy' | 'attention' | 'critical';
  lastCareDate: string;
  lastCareAction: string;
  notes?: string;
}

export interface Garden {
  id: string;
  ownerId: string;
  name: string;
  region: string;
  address: string;
  location: LatLng;
  boundary: LatLng[];
  areaM2: number;
  hasIrrigation: 'yes' | 'no' | 'unknown';
  groundType: 'lawn' | 'paved' | 'mixed';
  treeCount: number;
  treeCountBand: '0-5' | '6-15' | '16+';
  hasPets: boolean;
  hasKids: boolean;
  entryNote?: string;
  status: 'active' | 'pending';
  coverImage?: string;
  createdAt: string;
}

export interface Package {
  id: string;
  code: 'basic' | 'standard' | 'full';
  nameFa: string;
  subtitleFa: string;
  visitsPerMonth: number;
  hoursPerVisit: number;
  priceWithMaterialsToman: number;
  priceWithoutMaterialsToman: number;
  minAreaM2: number;
  maxAreaM2: number | null;
  maxTrees: number | null;
  overageRatePerM2Toman: number;
  overageRatePerTreeToman: number;
  recommended?: boolean;
  contributionMarginToman: number;
  inclusionsFa: string[];
}

export interface Product {
  id: string;
  sku: string;
  nameFa: string;
  category:
    | 'fertilizer'
    | 'pesticide'
    | 'sapling'
    | 'flower'
    | 'soil'
    | 'pot'
    | 'tool'
    | 'seed'
    | 'irrigation';
  unitFa: string;
  priceToman: number;
  stock: number;
  descriptionFa: string;
  imageUrl: string; // REQUIRED per §7.8
  supplier?: string;
  externalLink?: string;
  active?: boolean;
}

export interface ServiceItem {
  id: string;
  code: string;
  category: ServiceCategoryCode;
  nameFa: string;
  unitFa: string;
  unitCode: 'per_tree' | 'per_m2' | 'per_hour' | 'per_project' | 'per_visit';
  basePriceToman: number | null;
  durationMinutes: number;
  requiredSkills: string[];
  active: boolean;
  descriptionFa: string;
}

export interface Contract {
  id: string;
  contractNumber: string;
  customerId: string;
  gardenId: string;
  packageId: string;
  withMaterials: boolean;
  monthlyPriceRial: number;
  status: 'draft' | 'active' | 'paused' | 'past_due' | 'canceled';
  startDate: string;
  nextBillingDate: string;
  lastPaymentAt?: string;
  assignedGardenerId?: string;
  supervisorId?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  itemType: 'package' | 'product' | 'service';
  refId: string;
  titleFa: string;
  quantity: number;
  unitPriceRial: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  contractId?: string;
  gardenId?: string;
  orderType: 'product' | 'single_service' | 'design_project' | 'contract_cycle';
  subtotalRial: number;
  taxRial: number;
  discountRial: number;
  totalAmountRial: number;
  status: 'pending_payment' | 'paid' | 'in_progress' | 'completed' | 'canceled' | 'refunded';
  paymentId?: string;
  notes?: string;
  metadata?: Record<string, unknown>;
  items: OrderItem[];
  createdAt: string;
  paidAt?: string;
}

export interface Payment {
  id: string;
  orderId: string;
  userId: string;
  gateway: 'zarinpal' | 'nextpay';
  amountRial: number;
  status: 'pending' | 'verified' | 'failed' | 'refunded';
  authority?: string;
  refId?: number;
  cardPan?: string;
  gatewayCode?: number;
  idempotencyKey: string;
  createdAt: string;
  verifiedAt?: string;
  failedAt?: string;
}

export interface PaymentEvent {
  id: string;
  paymentId: string;
  eventType: string;
  messageFa: string;
  rawPayload: Record<string, unknown>;
  createdAt: string;
}

export interface VisitChecklistItem {
  id: string;
  labelFa: string;
  done: boolean;
}

export interface Visit {
  id: string;
  contractId?: string;
  orderId?: string;
  gardenId: string;
  customerId: string;
  gardenerId: string;
  supervisorId: string;
  scheduledDate: string;
  timeWindowFa: string;
  visitTypeFa: string;
  status:
    | 'scheduled'
    | 'in_progress'
    | 'awaiting_supervisor'
    | 'rejected'
    | 'awaiting_customer'
    | 'customer_approved'
    | 'customer_disputed';
  addressUnlocked: boolean;
  checklist: VisitChecklistItem[];
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  gardenerNotes?: string;
  supervisorNotes?: string;
  rejectionReason?: string;
  completedAt?: string;
  approvedAt?: string;
  // Customer review & satisfaction (§7.6) — upfront payment, no escrow release
  customerSatisfaction?: boolean;
  customerDisputeReason?: string;
  customerRating?: number;
  customerReview?: string;
  customerReviewedAt?: string;
  customerReviewPhotoUrl?: string;
  preferredGardenerRequested?: string;
  fallbackAssignmentNote?: string;
}

export interface Refund {
  id: string;
  paymentId: string;
  orderId: string;
  amountRial: number;
  reasonFa: string;
  status: 'pending' | 'processed';
  createdAt: string;
}

export interface AIReport {
  id: string;
  gardenId?: string;
  imagePreview?: string;
  plant_name: string;
  issues_detected: string[];
  severity: 'low' | 'medium' | 'high';
  affected_parts: string[];
  probable_causes: string[];
  suggested_treatment: string[];
  prevention_tips: string[];
  recommended_service: string;
  createdAt: string;
}

export interface Article {
  id: string;
  titleFa: string;
  categoryFa: string;
  readingTimeMin: number;
  publishedAtFa: string;
  excerptFa: string;
  contentFa: string[];
  imageUrl?: string;
}

export interface Dispute {
  id: string;
  visitId: string;
  customerId: string;
  gardenerId: string;
  gardenName: string;
  summaryFa: string;
  evidenceNoteFa: string;
  status: 'open' | 'resolved';
  resolutionFa?: string;
  createdAt: string;
}

export interface ConsultationLead {
  id: string;
  name: string;
  mobile: string;
  region: string;
  createdAt: string;
}

export interface AcquisitionEvent {
  id: string;
  userId?: string;
  visitorId: string;
  source: AcquisitionSource;
  medium?: string;
  campaign?: string;
  referrer?: string;
  utmParams?: Record<string, string>;
  landingUrl: string;
  createdAt: string;
}

export interface Absence {
  id: string;
  userId: string; // gardener or supervisor id
  userRole: 'gardener' | 'supervisor';
  date: string;
  reason: string;
  note?: string;
  isEmergency?: boolean;
  status: 'reported' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  affectedVisitIds?: string[];
  createdAt: string;
}

export interface CoverageArea {
  id: string;
  nameFa: string;
  polygon: LatLng[];
  center: LatLng;
  isActive: boolean;
  supervisorId?: string;
  descriptionFa?: string;
  createdAt: string;
}

export interface ReferralRecord {
  id: string;
  referrerId: string;
  referredId: string;
  code: string;
  rewardApplied: boolean;
  createdAt: string;
}

export interface AIProviderSetting {
  id: 'gemini' | 'openai' | 'anthropic' | 'iran_ai';
  nameFa: string;
  model: string;
  availableModels: string[];
  endpointUrl: string;
  maxTokens: number;
  temperature: number;
  enabled: boolean;
  managedByServerEnv?: boolean;
  customTokenMasked?: string;
  status: 'connected' | 'disconnected' | 'error';
  lastTestedAt?: string;
  lastLatencyMs?: number;
  lastErrorFa?: string;
  costPer1kCallsToman: number;
  priority: number;
}

export interface AnalyticsIntegrationSetting {
  id: 'ga4' | 'gtm' | 'yektanet' | 'clarity' | 'hotjar' | 'sentry' | 'metabase' | 'posthog';
  nameFa: string;
  descriptionFa: string;
  primaryLabelFa: string;
  primaryValue: string;
  secondaryLabelFa?: string;
  secondaryValue?: string;
  connected: boolean;
  status: 'connected' | 'disconnected' | 'error';
  lastTestedAt?: string;
  lastTestMessageFa?: string;
  successRate24h: number;
}

export interface SystemSettingsState {
  aiProviders: AIProviderSetting[];
  aiDailyCustomerLimit: number;
  aiMonthlyCostAlertToman: number;
  analyticsIntegrations: AnalyticsIntegrationSetting[];
  globalTracking: {
    utmEnabled: boolean;
    cookieDays: number;
    privacyModeStripPii: boolean;
    cookieConsentBanner: boolean;
    serverSideForwarding: boolean;
  };
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export type ActiveAppView = 'landing' | 'customer' | 'gardener' | 'supervisor' | 'admin';
