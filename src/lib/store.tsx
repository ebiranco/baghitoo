import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  INITIAL_AI_REPORTS,
  INITIAL_ARTICLES,
  INITIAL_CONTRACTS,
  INITIAL_DISPUTES,
  INITIAL_GARDENS,
  INITIAL_ORDERS,
  INITIAL_PACKAGES,
  INITIAL_PAYMENT_EVENTS,
  INITIAL_PAYMENTS,
  INITIAL_PLANTS,
  INITIAL_PRODUCTS,
  INITIAL_SERVICES,
  INITIAL_USERS,
  INITIAL_VISITS,
} from '../data/seed';
import type {
  ActiveAppView,
  AIReport,
  Article,
  CartItem,
  Contract,
  Dispute,
  Garden,
  GardenPlant,
  Order,
  Package,
  Payment,
  PaymentEvent,
  Product,
  Refund,
  ServiceItem,
  ToastMessage,
  User,
  UserRole,
  Visit,
} from '../types/baghito';

const STORAGE_KEY = 'baghito_state_v1';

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
    cart: [],
    currentUserId: null,
  };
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
  loginWithMobile: (mobile: string, fullName?: string) => void;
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
  createSubscriptionOrder: (opts: {
    gardenId: string;
    packageId: string;
    withMaterials: boolean;
    monthlyPriceRial: number;
  }) => { contract: Contract; order: Order };
  toggleContractStatus: (contractId: string, nextStatus: Contract['status']) => void;
  createSingleServiceOrder: (titleFa: string, amountRial: number, notes?: string, metadata?: Record<string, unknown>) => Order;
  // Cart & Store
  addToCart: (productId: string) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  checkoutCart: () => Order | null;
  // AI Diagnosis
  addAIReport: (report: AIReport) => void;
  // Visits Lifecycle
  startVisit: (visitId: string) => void;
  toggleVisitChecklist: (visitId: string, itemId: string) => void;
  completeVisit: (visitId: string, notes: string, beforePhotoUrl?: string, afterPhotoUrl?: string) => void;
  supervisorReviewVisit: (visitId: string, approved: boolean, note: string) => void;
  customerApproveVisit: (visitId: string) => void;
  reassignVisit: (visitId: string, gardenerId: string) => void;
  // Profile
  updateCurrentUser: (patch: Partial<User>) => void;
  // Admin Actions
  updateUserStatus: (userId: string, status: User['status']) => void;
  approveGardener: (userId: string, approved: boolean) => void;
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

  const loginWithMobile = (mobile: string, fullName?: string) => {
    const existing = state.users.find((u) => u.mobile === mobile);
    if (existing) {
      setState((prev) => ({ ...prev, currentUserId: existing.id }));
      setAuthModalOpen(false);
      const targetView: ActiveAppView = existing.role === 'guest' ? 'customer' : existing.role;
      setActiveView(targetView);
      pushToast(`خوش آمدید، ${existing.fullName}`, 'success');
      return;
    }
    const newUser: User = {
      id: `u_${Date.now()}`,
      fullName: fullName?.trim() || 'مالک باغ دزفول',
      mobile,
      role: 'customer',
      city: 'دزفول',
      status: 'active',
      notifications: { sms: true, push: true, reportEmail: false },
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUserId: newUser.id,
    }));
    setAuthModalOpen(false);
    setActiveView('customer');
    setCustomerTab('new-garden');
    pushToast('ثبت‌نام انجام شد. اکنون اولین باغ خود را ثبت کنید.', 'success');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActiveView('landing');
    pushToast('از حساب کاربری خارج شدید.', 'info');
  };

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

  const createSubscriptionOrder = ({
    gardenId,
    packageId,
    withMaterials,
    monthlyPriceRial,
  }: {
    gardenId: string;
    packageId: string;
    withMaterials: boolean;
    monthlyPriceRial: number;
  }) => {
    const customerId = currentUser?.id || 'u_cust_1';
    const pkg = state.packages.find((p) => p.id === packageId) || state.packages[1];
    const garden = state.gardens.find((g) => g.id === gardenId);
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
      assignedGardenerId: 'u_gard_1',
      supervisorId: 'u_sup_1',
    };

    const order: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: `ORD-1405-${String(Date.now()).slice(-4)}`,
      customerId,
      contractId: contract.id,
      orderType: 'contract_cycle',
      subtotalRial: monthlyPriceRial,
      taxRial: 0,
      discountRial: 0,
      totalAmountRial: monthlyPriceRial,
      status: 'pending_payment',
      items: [
        {
          id: `oi_${Date.now()}`,
          orderId: `ord_${Date.now()}`,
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
    pushToast('سفارش بازدید و مشاوره ثبت شد.');
    return order;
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
              supervisorId: 'u_sup_1',
              scheduledDate: visitDate.toISOString().slice(0, 10),
              timeWindowFa: '۰۸:۳۰ تا ۱۱:۳۰',
              visitTypeFa: 'اولین بازدید پس از فعال‌سازی قرارداد',
              status: 'scheduled',
              escrowStatus: 'held',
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
      approved ? 'بازدید تأیید شد و برای تأیید نهایی مالک ارسال گردید.' : 'بازدید برای اصلاح به باغبان برگشت خورد.',
      approved ? 'success' : 'info',
    );
  };

  const customerApproveVisit = (visitId: string) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) =>
        v.id === visitId
          ? { ...v, status: 'customer_approved', escrowStatus: 'released' }
          : v,
      ),
    }));
    pushToast('بازدید تأیید شد و مبلغ امانی به تیم تسویه آزاد گردید.');
  };

  const reassignVisit = (visitId: string, gardenerId: string) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) => (v.id === visitId ? { ...v, gardenerId } : v)),
    }));
    const g = state.users.find((u) => u.id === gardenerId);
    pushToast(`بازدید به ${g?.fullName || 'باغبان جدید'} ارجاع داده شد.`);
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
    pushToast(approved ? 'باغبان تأیید و به تیم فعال اضافه شد.' : 'درخواست باغبان رد شد.', approved ? 'success' : 'info');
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
        createSubscriptionOrder,
        toggleContractStatus,
        createSingleServiceOrder,
        addToCart,
        updateCartQty,
        clearCart,
        checkoutCart,
        addAIReport,
        startVisit,
        toggleVisitChecklist,
        completeVisit,
        supervisorReviewVisit,
        customerApproveVisit,
        reassignVisit,
        updateCurrentUser,
        updateUserStatus,
        approveGardener,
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
