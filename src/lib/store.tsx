import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  INITIAL_ABSENCES,
  INITIAL_ACQUISITION_EVENTS,
  INITIAL_AI_REPORTS,
  INITIAL_ARTICLES,
  INITIAL_CONTRACTS,
  INITIAL_COVERAGE_AREAS,
  INITIAL_DISPUTES,
  INITIAL_GARDENS,
  INITIAL_ORDERS,
  INITIAL_PACKAGES,
  INITIAL_PAYMENT_EVENTS,
  INITIAL_PAYMENTS,
  INITIAL_PLANTS,
  INITIAL_PRODUCTS,
  INITIAL_REFERRALS,
  INITIAL_SERVICES,
  INITIAL_SYSTEM_SETTINGS,
  INITIAL_USERS,
  INITIAL_VISITS,
} from '../data/seed';
import {
  buildAcquisitionEventFromPayload,
  captureAttributionOnVisit,
  readAttributionCookie,
} from './attribution';
import { isPointInPolygon, tomanToRial } from './format';
import type {
  Absence,
  AcquisitionEvent,
  AcquisitionSource,
  ActiveAppView,
  AIReport,
  Article,
  CartItem,
  Contract,
  CoverageArea,
  Dispute,
  Garden,
  GardenPlant,
  LatLng,
  Order,
  Package,
  Payment,
  PaymentEvent,
  Product,
  ReferralRecord,
  Refund,
  ServiceItem,
  SystemSettingsState,
  ToastMessage,
  User,
  UserRole,
  Visit,
} from '../types/baghito';

const STORAGE_KEY = 'baghito_state_v3';

interface CheckoutRequest {
  orderId: string;
  orderNumber: string;
  titleFa: string;
  amountRial: number;
  contractId?: string;
}

interface PersistedState {
  users: User[];
  gardens: Garden[];
  plants: GardenPlant[];
  packages: Package[];
  products: Product[];
  services: ServiceItem[];
  contracts: Contract[];
  orders: Order[];
  payments: Payment[];
  paymentEvents: PaymentEvent[];
  visits: Visit[];
  refunds: Refund[];
  aiReports: AIReport[];
  articles: Article[];
  disputes: Dispute[];
  absences: Absence[];
  coverageAreas: CoverageArea[];
  acquisitionEvents: AcquisitionEvent[];
  referrals: ReferralRecord[];
  systemSettings: SystemSettingsState;
  cart: CartItem[];
  currentUserId: string | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.users && parsed.packages && parsed.gardens) {
        return {
          users: parsed.users,
          gardens: parsed.gardens,
          plants: parsed.plants || INITIAL_PLANTS,
          packages: parsed.packages,
          products: parsed.products || INITIAL_PRODUCTS,
          services: parsed.services || INITIAL_SERVICES,
          contracts: parsed.contracts || INITIAL_CONTRACTS,
          orders: parsed.orders || INITIAL_ORDERS,
          payments: parsed.payments || INITIAL_PAYMENTS,
          paymentEvents: parsed.paymentEvents || INITIAL_PAYMENT_EVENTS,
          visits: parsed.visits || INITIAL_VISITS,
          refunds: parsed.refunds || [],
          aiReports: parsed.aiReports || INITIAL_AI_REPORTS,
          articles: parsed.articles || INITIAL_ARTICLES,
          disputes: parsed.disputes || INITIAL_DISPUTES,
          absences: parsed.absences || INITIAL_ABSENCES,
          coverageAreas: parsed.coverageAreas || INITIAL_COVERAGE_AREAS,
          acquisitionEvents: parsed.acquisitionEvents || INITIAL_ACQUISITION_EVENTS,
          referrals: parsed.referrals || INITIAL_REFERRALS,
          systemSettings: parsed.systemSettings || INITIAL_SYSTEM_SETTINGS,
          cart: parsed.cart || [],
          currentUserId: parsed.currentUserId ?? null,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    users: INITIAL_USERS,
    gardens: INITIAL_GARDENS,
    plants: INITIAL_PLANTS,
    packages: INITIAL_PACKAGES,
    products: INITIAL_PRODUCTS,
    services: INITIAL_SERVICES,
    contracts: INITIAL_CONTRACTS,
    orders: INITIAL_ORDERS,
    payments: INITIAL_PAYMENTS,
    paymentEvents: INITIAL_PAYMENT_EVENTS,
    visits: INITIAL_VISITS,
    refunds: [],
    aiReports: INITIAL_AI_REPORTS,
    articles: INITIAL_ARTICLES,
    disputes: INITIAL_DISPUTES,
    absences: INITIAL_ABSENCES,
    coverageAreas: INITIAL_COVERAGE_AREAS,
    acquisitionEvents: INITIAL_ACQUISITION_EVENTS,
    referrals: INITIAL_REFERRALS,
    systemSettings: INITIAL_SYSTEM_SETTINGS,
    cart: [],
    currentUserId: null,
  };
}

interface SingleServiceBookingInput {
  serviceId: string;
  gardenId: string;
  quantity: number;
  scheduledDate: string;
  timeWindowFa: string;
  preferredGardenerId?: string;
  deliveryTiming: 'separate_visit' | 'next_visit';
  notes?: string;
}

interface VisitReviewInput {
  satisfied: boolean;
  disputeReason?: string;
  rating: number;
  review: string;
  photoUrl?: string;
}

interface BaghitoContextValue {
  state: PersistedState;
  currentUser: User | null;
  activeView: ActiveAppView;
  setActiveView: (view: ActiveAppView) => void;
  preferredPackageCode: 'basic' | 'standard' | 'full' | null;
  setPreferredPackageCode: (code: 'basic' | 'standard' | 'full' | null) => void;
  authModalOpen: boolean;
  authMode: 'login' | 'register';
  openAuth: (mode?: 'login' | 'register', preselectPkg?: 'basic' | 'standard' | 'full') => void;
  closeAuth: () => void;
  loginAsRole: (role: Exclude<UserRole, 'guest'>) => void;
  loginWithMobile: (mobile: string, fullName?: string, referralCodeInput?: string) => void;
  logout: () => void;
  // Checkout
  checkoutReq: CheckoutRequest | null;
  openCheckout: (req: CheckoutRequest) => void;
  closeCheckout: () => void;
  recordPaymentOutcome: (
    orderId: string,
    payment: Payment,
    outcome: 'verified' | 'failed' | 'pending',
    event: PaymentEvent,
  ) => void;
  // Toasts
  toasts: ToastMessage[];
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  // Domain actions
  addGarden: (garden: Omit<Garden, 'id' | 'createdAt' | 'status'>) => Garden;
  addPlant: (plant: Omit<GardenPlant, 'id'>) => void;
  checkLocationCovered: (point: LatLng, regionNameFa?: string) => {
    covered: boolean;
    area?: CoverageArea;
  };
  createSubscriptionOrder: (opts: {
    gardenId: string;
    packageId: string;
    withMaterials: boolean;
    monthlyPriceRial: number;
    preferredGardenerId?: string;
  }) => { contract: Contract; order: Order };
  toggleContractStatus: (contractId: string, nextStatus: Contract['status']) => void;
  createSingleServiceOrder: (
    titleFa: string,
    amountRial: number,
    notes?: string,
    metadata?: Record<string, unknown>,
  ) => Order;
  bookSingleService: (
    input: SingleServiceBookingInput,
  ) => { order: Order; visit: Visit | null; fallbackMessage?: string };
  // Cart & Store
  addToCart: (productId: string) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  checkoutCart: () => Order | null;
  // AI Diagnosis
  addAIReport: (report: AIReport) => void;
  // Visits Lifecycle (upfront payment; no escrow release)
  startVisit: (visitId: string) => void;
  toggleVisitChecklist: (visitId: string, itemId: string) => void;
  completeVisit: (visitId: string, notes: string, beforePhotoUrl?: string, afterPhotoUrl?: string) => void;
  supervisorReviewVisit: (visitId: string, approved: boolean, note: string) => void;
  submitVisitReview: (visitId: string, review: VisitReviewInput) => void;
  reassignVisit: (visitId: string, gardenerId: string) => void;
  // Absences
  declareAbsence: (input: {
    date: string;
    reason: string;
    note?: string;
    isEmergency?: boolean;
  }) => Absence | null;
  reviewAbsence: (absenceId: string, status: 'approved' | 'rejected') => void;
  // Coverage Areas CRUD
  createCoverageArea: (area: Omit<CoverageArea, 'id' | 'createdAt'>) => CoverageArea;
  updateCoverageArea: (id: string, patch: Partial<CoverageArea>) => void;
  softDeleteCoverageArea: (id: string) => void;
  // Attribution & Admin Settings
  recordManualAttribution: (input: {
    source: AcquisitionSource;
    medium?: string;
    campaign?: string;
    note?: string;
  }) => void;
  updateSystemSettings: (patch: Partial<SystemSettingsState>) => void;
  // Profile
  updateCurrentUser: (patch: Partial<User>) => void;
  // Admin Actions & Full CRUD
  updateUserStatus: (userId: string, status: User['status']) => void;
  approveGardener: (userId: string, approved: boolean) => void;
  createStaffMember: (member: Omit<User, 'id' | 'createdAt'>) => User;
  updateStaffMember: (id: string, patch: Partial<User>) => void;
  deleteStaffMember: (id: string) => void;
  createService: (service: Omit<ServiceItem, 'id'>) => ServiceItem;
  updateService: (id: string, patch: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  createProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  createArticle: (article: Omit<Article, 'id'>) => Article;
  updateArticle: (id: string, patch: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  updatePackagePrice: (packageId: string, withMat: number, withoutMat: number) => void;
  updateProductPrice: (productId: string, priceToman: number, stock: number) => void;
  resolveDispute: (disputeId: string, resolutionFa: string) => void;
  refundOrder: (orderId: string, reasonFa: string) => void;
  applyReconciledPayments: (payments: Payment[], events: PaymentEvent[]) => void;
  // Navigation helper for customer tabs
  customerTab: string;
  setCustomerTab: (tab: string) => void;
  // Reset demo state
  resetDemoData: () => void;
}

const BaghitoContext = createContext<BaghitoContextValue | null>(null);

export const BaghitoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeView, setActiveView] = useState<ActiveAppView>('landing');
  const [preferredPackageCode, setPreferredPackageCode] = useState<'basic' | 'standard' | 'full' | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [checkoutReq, setCheckoutReq] = useState<CheckoutRequest | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [customerTab, setCustomerTab] = useState<string>('overview');

  // Capture attribution UTM/referrer on initial visit and send beacon
  useEffect(() => {
    if (!state.systemSettings.globalTracking.utmEnabled) return;
    const payload = captureAttributionOnVisit();
    const alreadyLogged = state.acquisitionEvents.some(
      (ev) => ev.visitorId === payload.visitorId && ev.landingUrl === payload.landingUrl,
    );
    if (!alreadyLogged) {
      const event = buildAcquisitionEventFromPayload(payload);
      setState((prev) => ({
        ...prev,
        acquisitionEvents: [event, ...prev.acquisitionEvents].slice(0, 120),
      }));
      fetch('/api/acquisition/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      }).catch(() => {
        // non-blocking beacon
      });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;

  const pushToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openAuth = (mode: 'login' | 'register' = 'login', preselectPkg?: 'basic' | 'standard' | 'full') => {
    if (preselectPkg) setPreferredPackageCode(preselectPkg);
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuth = () => setAuthModalOpen(false);

  const loginAsRole = (role: Exclude<UserRole, 'guest'>) => {
    const match =
      state.users.find((u) => u.role === role && u.status === 'active') || state.users[0];
    setState((prev) => ({ ...prev, currentUserId: match.id }));
    setAuthModalOpen(false);
    setActiveView(role);
    pushToast(`خوش آمدید، ${match.fullName}`, 'success');
  };

  const loginWithMobile = (mobile: string, fullName?: string, referralCodeInput?: string) => {
    const existing = state.users.find((u) => u.mobile === mobile);
    if (existing) {
      setState((prev) => ({ ...prev, currentUserId: existing.id }));
      setAuthModalOpen(false);
      const targetView: ActiveAppView = existing.role === 'guest' ? 'customer' : existing.role;
      setActiveView(targetView);
      pushToast(`خوش آمدید، ${existing.fullName}`, 'success');
      return;
    }

    const attrib = readAttributionCookie();
    const cleanedRef = (referralCodeInput || attrib?.utmParams?.ref || '').trim().toUpperCase();
    const referrerUser = cleanedRef
      ? state.users.find((u) => u.referralCode?.toUpperCase() === cleanedRef)
      : undefined;

    const newUserId = `u_${Date.now()}`;
    const generatedRefCode = `BAGHITO-${String(Date.now()).slice(-5)}`;
    const newUser: User = {
      id: newUserId,
      fullName: fullName?.trim() || 'مالک باغ دزفول',
      mobile,
      role: 'customer',
      city: 'دزفول',
      status: 'active',
      notifications: { sms: true, push: true, reportEmail: false },
      acquisitionSource: referrerUser ? 'referral' : attrib?.source || 'direct',
      acquisitionMedium: attrib?.medium,
      acquisitionCampaign: attrib?.campaign || (cleanedRef || undefined),
      referrerUrl: attrib?.referrer,
      utmParams: attrib?.utmParams,
      referralCode: generatedRefCode,
      referredBy: referrerUser?.id,
      createdAt: new Date().toISOString(),
    };

    const newAcqEvent: AcquisitionEvent = {
      id: `acq_reg_${Date.now()}`,
      userId: newUserId,
      visitorId: attrib?.visitorId || `vis_${Date.now()}`,
      source: newUser.acquisitionSource || 'direct',
      medium: newUser.acquisitionMedium,
      campaign: newUser.acquisitionCampaign,
      referrer: newUser.referrerUrl,
      utmParams: newUser.utmParams,
      landingUrl: attrib?.landingUrl || window.location.href,
      createdAt: new Date().toISOString(),
    };

    const newReferral: ReferralRecord | null = referrerUser
      ? {
          id: `ref_${Date.now()}`,
          referrerId: referrerUser.id,
          referredId: newUserId,
          code: cleanedRef,
          rewardApplied: true,
          createdAt: new Date().toISOString(),
        }
      : null;

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      acquisitionEvents: [newAcqEvent, ...prev.acquisitionEvents],
      referrals: newReferral ? [newReferral, ...prev.referrals] : prev.referrals,
      currentUserId: newUser.id,
    }));
    setAuthModalOpen(false);
    setActiveView('customer');
    setCustomerTab('new-garden');
    pushToast(
      referrerUser
        ? `ثبت‌نام انجام شد و کد تخفیف ۱۰٪ معرفی (${referrerUser.fullName}) فعال گردید.`
        : 'ثبت‌نام انجام شد. اکنون اولین باغ خود را ثبت کنید.',
      'success',
    );
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActiveView('landing');
    pushToast('از حساب کاربری خارج شدید.', 'info');
  };

  const checkLocationCovered = useCallback(
    (point: LatLng, regionNameFa?: string) => {
      const activeAreas = state.coverageAreas.filter((a) => a.isActive);
      const polyMatch = activeAreas.find((a) => isPointInPolygon(point, a.polygon));
      if (polyMatch) return { covered: true, area: polyMatch };
      if (regionNameFa) {
        const nameMatch = state.coverageAreas.find((a) => a.nameFa === regionNameFa);
        if (nameMatch) {
          return { covered: nameMatch.isActive, area: nameMatch };
        }
      }
      return { covered: false, area: undefined };
    },
    [state.coverageAreas],
  );

  const addGarden = (garden: Omit<Garden, 'id' | 'createdAt' | 'status'>): Garden => {
    const created: Garden = {
      ...garden,
      id: `grd_${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, gardens: [created, ...prev.gardens] }));
    pushToast(`باغ «${created.name}» با موفقیت ثبت شد.`);
    return created;
  };

  const addPlant = (plant: Omit<GardenPlant, 'id'>) => {
    const created: GardenPlant = { ...plant, id: `pl_${Date.now()}` };
    setState((prev) => ({ ...prev, plants: [created, ...prev.plants] }));
    pushToast('گیاه جدید به شناسنامه باغ اضافه شد.');
  };

  const pickBestGardener = useCallback(
    (preferredId?: string, dateStr?: string, requiredSkills: string[] = []) => {
      const activeGardeners = state.users.filter(
        (u) => u.role === 'gardener' && u.status === 'active',
      );
      const isAbsentOnDate = (userId: string) =>
        Boolean(dateStr) &&
        state.absences.some(
          (a) => a.userId === userId && a.date === dateStr && a.status !== 'rejected',
        );

      if (preferredId) {
        const pref = activeGardeners.find((g) => g.id === preferredId);
        if (pref && !isAbsentOnDate(pref.id)) {
          return { gardener: pref, fallbackMessage: undefined };
        }
      }

      const available = activeGardeners.filter((g) => !isAbsentOnDate(g.id));
      const skilled =
        requiredSkills.length > 0
          ? available.find((g) =>
              requiredSkills.some((sk) => g.skills?.includes(sk)),
            )
          : undefined;
      const chosen = skilled || available[0] || activeGardeners[0];

      return {
        gardener: chosen,
        fallbackMessage: preferredId
          ? 'باغبان انتخابی شما در این زمان در دسترس نبود، نزدیک‌ترین باغبان واجد شرایط با امتیاز بالا اختصاص داده شد.'
          : undefined,
      };
    },
    [state.users, state.absences],
  );

  const createSubscriptionOrder = ({
    gardenId,
    packageId,
    withMaterials,
    monthlyPriceRial,
    preferredGardenerId,
  }: {
    gardenId: string;
    packageId: string;
    withMaterials: boolean;
    monthlyPriceRial: number;
    preferredGardenerId?: string;
  }) => {
    const customerId = currentUser?.id || 'u_cust_1';
    const pkg = state.packages.find((p) => p.id === packageId) || state.packages[1];
    const garden = state.gardens.find((g) => g.id === gardenId);
    const areaMatch = state.coverageAreas.find((a) => a.nameFa === garden?.region);
    const { gardener } = pickBestGardener(preferredGardenerId);
    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const contract: Contract = {
      id: `cnt_${Date.now()}`,
      contractNumber: `BG-1405-${String(Date.now()).slice(-3)}`,
      customerId,
      gardenId,
      packageId,
      withMaterials,
      monthlyPriceRial,
      status: 'draft',
      startDate: now.toISOString().slice(0, 10),
      nextBillingDate: nextMonth.toISOString().slice(0, 10),
      assignedGardenerId: gardener?.id || 'u_gard_1',
      supervisorId: areaMatch?.supervisorId || gardener?.supervisorId || 'u_sup_1',
    };

    const orderId = `ord_${Date.now()}`;
    const order: Order = {
      id: orderId,
      orderNumber: `ORD-1405-${String(Date.now()).slice(-4)}`,
      customerId,
      contractId: contract.id,
      gardenId,
      orderType: 'contract_cycle',
      subtotalRial: monthlyPriceRial,
      taxRial: 0,
      discountRial: 0,
      totalAmountRial: monthlyPriceRial,
      status: 'pending_payment',
      items: [
        {
          id: `oi_${Date.now()}`,
          orderId,
          itemType: 'package',
          refId: pkg.id,
          titleFa: `${pkg.nameFa} (${withMaterials ? 'با مواد' : 'بدون مواد'}) — ${garden?.name || 'باغ'}`,
          quantity: 1,
          unitPriceRial: monthlyPriceRial,
        },
      ],
      createdAt: now.toISOString(),
    };

    setState((prev) => ({
      ...prev,
      contracts: [contract, ...prev.contracts],
      orders: [order, ...prev.orders],
    }));
    return { contract, order };
  };

  const toggleContractStatus = (contractId: string, nextStatus: Contract['status']) => {
    setState((prev) => ({
      ...prev,
      contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, status: nextStatus } : c)),
    }));
    pushToast('وضعیت قرارداد به‌روزرسانی شد.');
  };

  const createSingleServiceOrder = (
    titleFa: string,
    amountRial: number,
    notes?: string,
    metadata?: Record<string, unknown>,
  ): Order => {
    const customerId = currentUser?.id || 'u_cust_1';
    const orderId = `ord_${Date.now()}`;
    const order: Order = {
      id: orderId,
      orderNumber: `ORD-1405-${String(Date.now()).slice(-4)}`,
      customerId,
      orderType: 'single_service',
      subtotalRial: amountRial,
      taxRial: 0,
      discountRial: 0,
      totalAmountRial: amountRial,
      status: 'pending_payment',
      notes,
      metadata,
      items: [
        {
          id: `oi_${Date.now()}`,
          orderId,
          itemType: 'service',
          refId: 'custom_visit',
          titleFa,
          quantity: 1,
          unitPriceRial: amountRial,
        },
      ],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    pushToast('سفارش خدمت موردی ثبت شد.');
    return order;
  };

  const bookSingleService = (input: SingleServiceBookingInput) => {
    const srv = state.services.find((s) => s.id === input.serviceId);
    const garden = state.gardens.find((g) => g.id === input.gardenId);
    const customerId = currentUser?.id || 'u_cust_1';
    const qty = Math.max(1, input.quantity);
    const unitToman = srv?.basePriceToman || 1_200_000;
    const totalRial = tomanToRial(unitToman * qty);

    const { gardener, fallbackMessage } = pickBestGardener(
      input.preferredGardenerId,
      input.scheduledDate,
      srv?.requiredSkills || [],
    );

    const areaMatch = state.coverageAreas.find((a) => a.nameFa === garden?.region);
    const orderId = `ord_${Date.now()}`;
    const order: Order = {
      id: orderId,
      orderNumber: `ORD-1405-${String(Date.now()).slice(-4)}`,
      customerId,
      gardenId: input.gardenId,
      orderType: 'single_service',
      subtotalRial: totalRial,
      taxRial: 0,
      discountRial: 0,
      totalAmountRial: totalRial,
      status: 'pending_payment',
      notes: input.notes,
      metadata: {
        serviceId: input.serviceId,
        deliveryTiming: input.deliveryTiming,
        preferredGardenerId: input.preferredGardenerId,
        scheduledDate: input.scheduledDate,
      },
      items: [
        {
          id: `oi_${Date.now()}`,
          orderId,
          itemType: 'service',
          refId: input.serviceId,
          titleFa: `${srv?.nameFa || 'خدمت موردی'} (${garden?.name || 'باغ'})`,
          quantity: qty,
          unitPriceRial: tomanToRial(unitToman),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    const visit: Visit = {
      id: `vis_${Date.now()}`,
      orderId,
      gardenId: input.gardenId,
      customerId,
      gardenerId: gardener?.id || 'u_gard_1',
      supervisorId: areaMatch?.supervisorId || gardener?.supervisorId || 'u_sup_1',
      scheduledDate: input.scheduledDate,
      timeWindowFa: input.timeWindowFa,
      visitTypeFa: `خدمت موردی — ${srv?.nameFa || 'سرویس تخصصی'}`,
      status: 'scheduled',
      addressUnlocked: false,
      preferredGardenerRequested: input.preferredGardenerId,
      fallbackAssignmentNote: fallbackMessage,
      checklist: [
        { id: 'sc_1', labelFa: srv?.nameFa || 'اجرای خدمت درخواستی', done: false },
        { id: 'sc_2', labelFa: 'ثبت عکس قبل و بعد و تمیزکاری محل', done: false },
      ],
    };

    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      visits: [visit, ...prev.visits],
    }));

    if (fallbackMessage) {
      pushToast(fallbackMessage, 'info');
    } else {
      pushToast('سفارش خدمت موردی ثبت شد؛ لطفاً پرداخت را تکمیل کنید.');
    }

    return { order, visit, fallbackMessage };
  };

  const addToCart = (productId: string) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      const nextCart = existing
        ? prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: c.quantity + 1 } : c))
        : [...prev.cart, { productId, quantity: 1 }];
      return { ...prev, cart: nextCart };
    });
    pushToast('محصول به سبد خرید اضافه شد.');
  };

  const updateCartQty = (productId: string, delta: number) => {
    setState((prev) => {
      const nextCart = prev.cart
        .map((c) => (c.productId === productId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0);
      return { ...prev, cart: nextCart };
    });
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const checkoutCart = (): Order | null => {
    if (state.cart.length === 0) return null;
    const customerId = currentUser?.id || 'u_cust_1';
    const orderId = `ord_${Date.now()}`;
    const items = state.cart
      .map((ci) => {
        const prd = state.products.find((p) => p.id === ci.productId);
        if (!prd) return null;
        return {
          id: `oi_${Date.now()}_${prd.id}`,
          orderId,
          itemType: 'product' as const,
          refId: prd.id,
          titleFa: prd.nameFa,
          quantity: ci.quantity,
          unitPriceRial: prd.priceToman * 10,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    const totalAmountRial = items.reduce((sum, it) => sum + it.unitPriceRial * it.quantity, 0);
    const order: Order = {
      id: orderId,
      orderNumber: `ORD-1405-${String(Date.now()).slice(-4)}`,
      customerId,
      orderType: 'product',
      subtotalRial: totalAmountRial,
      taxRial: 0,
      discountRial: 0,
      totalAmountRial,
      status: 'pending_payment',
      items,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      cart: [],
    }));
    return order;
  };

  const openCheckout = (req: CheckoutRequest) => setCheckoutReq(req);
  const closeCheckout = () => setCheckoutReq(null);

  const recordPaymentOutcome = (
    orderId: string,
    payment: Payment,
    outcome: 'verified' | 'failed' | 'pending',
    event: PaymentEvent,
  ) => {
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      const nextOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentId: payment.id,
              status: outcome === 'verified' ? ('paid' as const) : o.status,
              paidAt: outcome === 'verified' ? new Date().toISOString() : o.paidAt,
            }
          : o,
      );

      let nextContracts = prev.contracts;
      let nextVisits = prev.visits;
      if (outcome === 'verified' && targetOrder?.contractId) {
        const contract = prev.contracts.find((c) => c.id === targetOrder.contractId);
        nextContracts = prev.contracts.map((c) =>
          c.id === targetOrder.contractId
            ? {
                ...c,
                status: 'active',
                lastPaymentAt: new Date().toISOString(),
              }
            : c,
        );
        if (contract && !prev.visits.some((v) => v.contractId === contract.id && v.status === 'scheduled')) {
          const visitDate = new Date();
          visitDate.setDate(visitDate.getDate() + 3);
          nextVisits = [
            {
              id: `vis_${Date.now()}`,
              contractId: contract.id,
              orderId,
              gardenId: contract.gardenId,
              customerId: contract.customerId,
              gardenerId: contract.assignedGardenerId || 'u_gard_1',
              supervisorId: contract.supervisorId || 'u_sup_1',
              scheduledDate: visitDate.toISOString().slice(0, 10),
              timeWindowFa: '۰۸:۳۰ تا ۱۱:۳۰',
              visitTypeFa: 'اولین بازدید پس از فعال‌سازی قرارداد',
              status: 'scheduled',
              addressUnlocked: false,
              checklist: [
                { id: 'nc1', labelFa: 'بررسی کامل باغ و ثبت درختان', done: false },
                { id: 'nc2', labelFa: 'چمن‌زنی و علف‌کشی سطحی', done: false },
                { id: 'nc3', labelFa: 'بررسی سیستم آبیاری', done: false },
              ],
            },
            ...prev.visits,
          ];
        }
      }

      const existingPayIdx = prev.payments.findIndex((p) => p.id === payment.id);
      const nextPayments =
        existingPayIdx >= 0
          ? prev.payments.map((p) => (p.id === payment.id ? payment : p))
          : [payment, ...prev.payments];

      return {
        ...prev,
        orders: nextOrders,
        contracts: nextContracts,
        visits: nextVisits,
        payments: nextPayments,
        paymentEvents: [event, ...prev.paymentEvents],
      };
    });
  };

  const addAIReport = (report: AIReport) => {
    setState((prev) => ({ ...prev, aiReports: [report, ...prev.aiReports] }));
  };

  const startVisit = (visitId: string) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) =>
        v.id === visitId ? { ...v, status: 'in_progress', addressUnlocked: true } : v,
      ),
    }));
    pushToast('بازدید شروع شد و آدرس دقیق باغ فعال گردید.');
  };

  const toggleVisitChecklist = (visitId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) =>
        v.id === visitId
          ? {
              ...v,
              checklist: v.checklist.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item,
              ),
            }
          : v,
      ),
    }));
  };

  const completeVisit = (
    visitId: string,
    notes: string,
    beforePhotoUrl?: string,
    afterPhotoUrl?: string,
  ) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) =>
        v.id === visitId
          ? {
              ...v,
              status: 'awaiting_supervisor',
              gardenerNotes: notes,
              beforePhotoUrl: beforePhotoUrl || v.beforePhotoUrl,
              afterPhotoUrl: afterPhotoUrl || v.afterPhotoUrl,
              completedAt: new Date().toISOString(),
            }
          : v,
      ),
    }));
    pushToast('گزارش بازدید به صف تأیید سرپرست ارسال شد.');
  };

  const supervisorReviewVisit = (visitId: string, approved: boolean, note: string) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) =>
        v.id === visitId
          ? {
              ...v,
              status: approved ? 'awaiting_customer' : 'rejected',
              supervisorNotes: approved ? note : v.supervisorNotes,
              rejectionReason: approved ? undefined : note,
              approvedAt: approved ? new Date().toISOString() : undefined,
            }
          : v,
      ),
    }));
    pushToast(
      approved ? 'بازدید تأیید شد و برای ثبت نظر و امتیاز مالک ارسال گردید.' : 'بازدید برای اصلاح به باغبان برگشت خورد.',
      approved ? 'success' : 'info',
    );
  };

  const submitVisitReview = (visitId: string, review: VisitReviewInput) => {
    setState((prev) => {
      const targetVisit = prev.visits.find((v) => v.id === visitId);
      if (!targetVisit) return prev;
      const garden = prev.gardens.find((g) => g.id === targetVisit.gardenId);

      const nextStatus: Visit['status'] = review.satisfied
        ? 'customer_approved'
        : 'customer_disputed';

      const nextVisits = prev.visits.map((v) =>
        v.id === visitId
          ? {
              ...v,
              status: nextStatus,
              customerSatisfaction: review.satisfied,
              customerDisputeReason: review.satisfied ? undefined : review.disputeReason,
              customerRating: review.rating,
              customerReview: review.review,
              customerReviewedAt: new Date().toISOString(),
              customerReviewPhotoUrl: review.photoUrl,
            }
          : v,
      );

      // Recalculate gardener average rating & review count
      const gardenerVisits = nextVisits.filter(
        (v) => v.gardenerId === targetVisit.gardenerId && typeof v.customerRating === 'number',
      );
      const nextUsers = prev.users.map((u) => {
        if (u.id !== targetVisit.gardenerId) return u;
        const avg =
          gardenerVisits.length > 0
            ? Number(
                (
                  gardenerVisits.reduce((acc, item) => acc + (item.customerRating || 5), 0) /
                  gardenerVisits.length
                ).toFixed(2),
              )
            : u.rating;
        return {
          ...u,
          rating: avg,
          reviewCount: Math.max((u.reviewCount || 0) + 1, gardenerVisits.length),
          completedVisitsCount: (u.completedVisitsCount || 0) + (review.satisfied ? 1 : 0),
        };
      });

      let nextDisputes = prev.disputes;
      if (!review.satisfied) {
        const newDispute: Dispute = {
          id: `dsp_${Date.now()}`,
          visitId,
          customerId: targetVisit.customerId,
          gardenerId: targetVisit.gardenerId,
          gardenName: garden?.name || 'باغ مشتری',
          summaryFa: review.disputeReason?.trim() || 'ثبت عدم رضایت مالک پس از بازدید',
          evidenceNoteFa: review.review || 'نیاز به بررسی سرپرست منطقه و هماهنگی بازدید اصلاحی.',
          status: 'open',
          createdAt: new Date().toISOString(),
        };
        nextDisputes = [newDispute, ...prev.disputes];
      }

      return {
        ...prev,
        visits: nextVisits,
        users: nextUsers,
        disputes: nextDisputes,
      };
    });

    pushToast(
      review.satisfied
        ? 'از ثبت نظر و امتیاز شما سپاسگزاریم!'
        : 'گزارش عدم رضایت برای سرپرست و مدیریت ارسال شد تا بازدید اصلاحی زمان‌بندی گردد.',
      review.satisfied ? 'success' : 'info',
    );
  };

  const reassignVisit = (visitId: string, gardenerId: string) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) => (v.id === visitId ? { ...v, gardenerId } : v)),
    }));
    const g = state.users.find((u) => u.id === gardenerId);
    pushToast(`بازدید به ${g?.fullName || 'باغبان جدید'} ارجاع داده شد.`);
  };

  const declareAbsence = (input: {
    date: string;
    reason: string;
    note?: string;
    isEmergency?: boolean;
  }): Absence | null => {
    if (!currentUser) return null;
    const affectedVisits = state.visits.filter(
      (v) =>
        (v.gardenerId === currentUser.id || v.supervisorId === currentUser.id) &&
        v.scheduledDate === input.date &&
        v.status === 'scheduled',
    );
    const record: Absence = {
      id: `abs_${Date.now()}`,
      userId: currentUser.id,
      userRole: currentUser.role === 'supervisor' ? 'supervisor' : 'gardener',
      date: input.date,
      reason: input.reason,
      note: input.note?.trim(),
      isEmergency: input.isEmergency,
      status: 'reported',
      affectedVisitIds: affectedVisits.map((v) => v.id),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      absences: [record, ...prev.absences],
    }));
    pushToast(
      affectedVisits.length > 0
        ? `غیبت ثبت شد و برای ${affectedVisits.length} بازدید زمان‌بندی‌شده هشدار جایگزینی به سرپرست ارسال گردید.`
        : 'اعلام عدم حضور با موفقیت ثبت و به سرپرست اطلاع‌رسانی شد.',
      'info',
    );
    return record;
  };

  const reviewAbsence = (absenceId: string, status: 'approved' | 'rejected') => {
    setState((prev) => ({
      ...prev,
      absences: prev.absences.map((a) =>
        a.id === absenceId
          ? {
              ...a,
              status,
              reviewedBy: currentUser?.id,
              reviewedAt: new Date().toISOString(),
            }
          : a,
      ),
    }));
    pushToast(status === 'approved' ? 'مرخصی تأیید شد.' : 'درخواست مرخصی رد شد.');
  };

  const createCoverageArea = (area: Omit<CoverageArea, 'id' | 'createdAt'>): CoverageArea => {
    const created: CoverageArea = {
      ...area,
      id: `cov_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      coverageAreas: [created, ...prev.coverageAreas],
    }));
    fetch('/api/admin/coverage-areas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    }).catch(() => {});
    pushToast(`منطقه پوشش «${created.nameFa}» اضافه شد.`);
    return created;
  };

  const updateCoverageArea = (id: string, patch: Partial<CoverageArea>) => {
    setState((prev) => ({
      ...prev,
      coverageAreas: prev.coverageAreas.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    fetch(`/api/admin/coverage-areas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
    pushToast('محدوده پوشش به‌روزرسانی شد.');
  };

  const softDeleteCoverageArea = (id: string) => {
    setState((prev) => ({
      ...prev,
      coverageAreas: prev.coverageAreas.map((a) =>
        a.id === id ? { ...a, isActive: false } : a,
      ),
    }));
    fetch(`/api/admin/coverage-areas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: false }),
    }).catch(() => {});
    pushToast('منطقه پوشش غیرفعال شد و ثبت باغ جدید در آن محدوده متوقف گردید.', 'info');
  };

  const recordManualAttribution = (input: {
    source: AcquisitionSource;
    medium?: string;
    campaign?: string;
    note?: string;
  }) => {
    const event: AcquisitionEvent = {
      id: `acq_man_${Date.now()}`,
      visitorId: `offline_${Date.now()}`,
      source: input.source,
      medium: input.medium || 'offline',
      campaign: input.campaign || input.note || 'ثبت دستی مدیریت',
      landingUrl: 'offline-registration',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      acquisitionEvents: [event, ...prev.acquisitionEvents],
    }));
    pushToast('کانال جذب مشتری به‌صورت دستی ثبت شد.');
  };

  const updateSystemSettings = (patch: Partial<SystemSettingsState>) => {
    setState((prev) => ({
      ...prev,
      systemSettings: { ...prev.systemSettings, ...patch },
    }));
    pushToast('تنظیمات سیستم ذخیره شد.');
  };

  const updateCurrentUser = (patch: Partial<User>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)),
    }));
    pushToast('اطلاعات پروفایل ذخیره شد.');
  };

  const updateUserStatus = (userId: string, status: User['status']) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status } : u)),
    }));
    pushToast('وضعیت کاربر به‌روزرسانی شد.');
  };

  const approveGardener = (userId: string, approved: boolean) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, status: approved ? 'active' : 'suspended' } : u,
      ),
    }));
    fetch(`/api/admin/gardeners/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: approved ? 'active' : 'suspended' }),
    }).catch(() => {});
    pushToast(approved ? 'باغبان تأیید و به تیم فعال اضافه شد.' : 'درخواست باغبان رد شد.', approved ? 'success' : 'info');
  };

  const createStaffMember = (member: Omit<User, 'id' | 'createdAt'>): User => {
    const prefix = member.role === 'supervisor' ? 'u_sup_' : 'u_gard_';
    const created: User = {
      ...member,
      id: `${prefix}${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [created, ...prev.users],
    }));
    const endpoint = member.role === 'supervisor' ? '/api/admin/supervisors' : '/api/admin/gardeners';
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    }).catch(() => {});
    pushToast(`${member.role === 'supervisor' ? 'سرپرست' : 'باغبان'} جدید «${created.fullName}» ثبت شد.`);
    return created;
  };

  const updateStaffMember = (id: string, patch: Partial<User>) => {
    const target = state.users.find((u) => u.id === id);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
    const endpoint =
      (patch.role || target?.role) === 'supervisor'
        ? `/api/admin/supervisors/${id}`
        : `/api/admin/gardeners/${id}`;
    fetch(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
    pushToast('اطلاعات همکار با موفقیت به‌روزرسانی شد.');
  };

  const deleteStaffMember = (id: string) => {
    const target = state.users.find((u) => u.id === id);
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
    }));
    const endpoint =
      target?.role === 'supervisor'
        ? `/api/admin/supervisors/${id}`
        : `/api/admin/gardeners/${id}`;
    fetch(endpoint, { method: 'DELETE' }).catch(() => {});
    pushToast('عضو تیم از فهرست حذف شد.', 'info');
  };

  const createService = (service: Omit<ServiceItem, 'id'>): ServiceItem => {
    const created: ServiceItem = {
      ...service,
      id: `srv_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      services: [created, ...prev.services],
    }));
    fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    }).catch(() => {});
    pushToast(`خدمت «${created.nameFa}» به کاتالوگ اضافه شد.`);
    return created;
  };

  const updateService = (id: string, patch: Partial<ServiceItem>) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    fetch(`/api/admin/services/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
    pushToast('خدمت موردی به‌روزرسانی شد.');
  };

  const deleteService = (id: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
    fetch(`/api/admin/services/${id}`, { method: 'DELETE' }).catch(() => {});
    pushToast('خدمت از کاتالوگ حذف شد.', 'info');
  };

  const createProduct = (product: Omit<Product, 'id'>): Product => {
    const created: Product = {
      ...product,
      id: `prd_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      products: [created, ...prev.products],
    }));
    fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    }).catch(() => {});
    pushToast(`محصول «${created.nameFa}» به فروشگاه اضافه شد.`);
    return created;
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
    pushToast('اطلاعات محصول به‌روزرسانی شد.');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    fetch(`/api/admin/products/${id}`, { method: 'DELETE' }).catch(() => {});
    pushToast('محصول از فروشگاه حذف شد.', 'info');
  };

  const createArticle = (article: Omit<Article, 'id'>): Article => {
    const created: Article = {
      ...article,
      id: `art_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      articles: [created, ...prev.articles],
    }));
    pushToast(`مقاله «${created.titleFa}» منتشر شد.`);
    return created;
  };

  const updateArticle = (id: string, patch: Partial<Article>) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    pushToast('مقاله آموزشی به‌روزرسانی شد.');
  };

  const deleteArticle = (id: string) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.filter((a) => a.id !== id),
    }));
    pushToast('مقاله حذف شد.', 'info');
  };

  const updatePackagePrice = (packageId: string, withMat: number, withoutMat: number) => {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id === packageId
          ? { ...p, priceWithMaterialsToman: withMat, priceWithoutMaterialsToman: withoutMat }
          : p,
      ),
    }));
    pushToast('تعرفه بسته با موفقیت ذخیره شد.');
  };

  const updateProductPrice = (productId: string, priceToman: number, stock: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, priceToman, stock } : p,
      ),
    }));
    fetch(`/api/admin/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceToman, stock }),
    }).catch(() => {});
    pushToast('قیمت و موجودی محصول به‌روزرسانی شد.');
  };

  const resolveDispute = (disputeId: string, resolutionFa: string) => {
    setState((prev) => ({
      ...prev,
      disputes: prev.disputes.map((d) =>
        d.id === disputeId ? { ...d, status: 'resolved', resolutionFa } : d,
      ),
    }));
    pushToast('اختلاف ثبت و بسته شد.');
  };

  const refundOrder = (orderId: string, reasonFa: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const refund: Refund = {
      id: `ref_${Date.now()}`,
      paymentId: order.paymentId || 'pay_unknown',
      orderId,
      amountRial: order.totalAmountRial,
      reasonFa,
      status: 'processed',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      refunds: [refund, ...prev.refunds],
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: 'refunded' } : o)),
      payments: prev.payments.map((p) =>
        p.id === order.paymentId ? { ...p, status: 'refunded' } : p,
      ),
    }));
    pushToast('بازپرداخت ثبت شد و وضعیت سفارش به مرجوع‌شده تغییر کرد.');
  };

  const applyReconciledPayments = (reconciled: Payment[], events: PaymentEvent[]) => {
    setState((prev) => {
      const nextPayments = prev.payments.map((p) => {
        const match = reconciled.find((r) => r.authority === p.authority || r.id === p.id);
        return match ? { ...p, ...match } : p;
      });
      return {
        ...prev,
        payments: nextPayments,
        paymentEvents: [...events, ...prev.paymentEvents].slice(0, 50),
      };
    });
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(loadInitialState());
    setActiveView('landing');
    pushToast('داده‌های نمونه به حالت اولیه بازنشانی شد.', 'info');
  };

  return (
    <BaghitoContext.Provider
      value={{
        state,
        currentUser,
        activeView,
        setActiveView,
        preferredPackageCode,
        setPreferredPackageCode,
        authModalOpen,
        authMode,
        openAuth,
        closeAuth,
        loginAsRole,
        loginWithMobile,
        logout,
        checkoutReq,
        openCheckout,
        closeCheckout,
        recordPaymentOutcome,
        toasts,
        pushToast,
        dismissToast,
        addGarden,
        addPlant,
        checkLocationCovered,
        createSubscriptionOrder,
        toggleContractStatus,
        createSingleServiceOrder,
        bookSingleService,
        addToCart,
        updateCartQty,
        clearCart,
        checkoutCart,
        addAIReport,
        startVisit,
        toggleVisitChecklist,
        completeVisit,
        supervisorReviewVisit,
        submitVisitReview,
        reassignVisit,
        declareAbsence,
        reviewAbsence,
        createCoverageArea,
        updateCoverageArea,
        softDeleteCoverageArea,
        recordManualAttribution,
        updateSystemSettings,
        updateCurrentUser,
        updateUserStatus,
        approveGardener,
        createStaffMember,
        updateStaffMember,
        deleteStaffMember,
        createService,
        updateService,
        deleteService,
        createProduct,
        updateProduct,
        deleteProduct,
        createArticle,
        updateArticle,
        deleteArticle,
        updatePackagePrice,
        updateProductPrice,
        resolveDispute,
        refundOrder,
        applyReconciledPayments,
        customerTab,
        setCustomerTab,
        resetDemoData,
      }}
    >
      {children}
    </BaghitoContext.Provider>
  );
};

export function useBaghito(): BaghitoContextValue {
  const ctx = useContext(BaghitoContext);
  if (!ctx) throw new Error('useBaghito must be used within BaghitoProvider');
  return ctx;
}
