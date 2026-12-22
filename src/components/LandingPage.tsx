import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';
import {
  ASSETS,
  DEZFUL_REGIONS,
  EXPERT_TEAM,
  FAQ_ITEMS,
  TESTIMONIALS,
} from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  calculatePackagePrice,
  formatMillionToman,
  formatNumberFa,
  formatToman,
  toPersianDigits,
} from '../lib/format';
import { Logo } from './Logo';
import { DezfulMap } from './DezfulMap';
import { PWAInstallButton } from './PWAInstallBanner';
import type { Article } from '../types/baghito';

export const LandingPage: React.FC = () => {
  const { state, currentUser, setActiveView, openAuth, setCustomerTab, pushToast } = useBaghito();
  const [withMaterials, setWithMaterials] = useState(true);
  const [calcArea, setCalcArea] = useState(500);
  const [calcTrees, setCalcTrees] = useState(10);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeRegionId, setActiveRegionId] = useState<string>('benjafar');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  // Final CTA lead form
  const [leadName, setLeadName] = useState('');
  const [leadMobile, setLeadMobile] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadError, setLeadError] = useState('');

  const activeCoverageAreas = useMemo(
    () => state.coverageAreas.filter((a) => a.isActive),
    [state.coverageAreas],
  );

  const activeRegion = useMemo(() => {
    const covMatch = activeCoverageAreas.find((a) => a.id === activeRegionId);
    if (covMatch) {
      const sup = state.users.find((u) => u.id === covMatch.supervisorId);
      const gardenCount = state.gardens.filter((g) => g.region === covMatch.nameFa).length;
      return {
        id: covMatch.id,
        nameFa: covMatch.nameFa,
        center: covMatch.center,
        supervisor: sup?.fullName || 'سرپرست منطقه',
        activeGardens: Math.max(gardenCount * 8, 12),
        descriptionFa: covMatch.descriptionFa || 'تحت پوشش تیم باقیتو دزفول',
      };
    }
    return DEZFUL_REGIONS.find((r) => r.id === activeRegionId) || DEZFUL_REGIONS[0];
  }, [activeCoverageAreas, activeRegionId, state.users, state.gardens]);

  const coveragePins = useMemo(
    () =>
      activeCoverageAreas.map((area) => {
        const sup = state.users.find((u) => u.id === area.supervisorId);
        const seedReg = DEZFUL_REGIONS.find((r) => r.nameFa === area.nameFa);
        return {
          id: area.id,
          lat: area.center.lat,
          lng: area.center.lng,
          titleFa: `منطقه ${area.nameFa}`,
          subtitleFa: `${formatNumberFa(seedReg?.activeGardens || 18)} باغ فعال · سرپرست: ${sup?.fullName || 'تیم باقیتو'}`,
          color: area.id === activeRegion.id ? '#D4A574' : '#1B4332',
        };
      }),
    [activeCoverageAreas, activeRegion.id, state.users],
  );

  const handleGoToDashboard = () => {
    if (!currentUser) {
      openAuth('login');
      return;
    }
    setActiveView(currentUser.role === 'guest' ? 'customer' : currentUser.role);
  };

  const handleSelectPackage = (code: 'basic' | 'standard' | 'full') => {
    if (currentUser) {
      setCustomerTab('new-garden');
      setActiveView('customer');
      pushToast('مشخصات باغ خود را ثبت کنید تا اشتراک فعال شود.', 'info');
    } else {
      openAuth('register', code);
    }
  };

  const handleTryAI = () => {
    if (currentUser) {
      setCustomerTab('ai-diagnosis');
      setActiveView('customer');
    } else {
      openAuth('login');
    }
  };

  const handleGoStore = () => {
    if (currentUser) {
      setCustomerTab('store');
      setActiveView('customer');
    } else {
      openAuth('login');
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    const normalizedMobile = leadMobile
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/\s+/g, '');

    if (leadName.trim().length < 2) {
      setLeadError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!/^09\d{9}$/.test(normalizedMobile)) {
      setLeadError('شماره موبایل را صحیح وارد کنید (مثال: ۰۹۱۶۱۲۳۴۵۶۷).');
      return;
    }

    setLeadSubmitting(true);
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName.trim(),
          mobile: normalizedMobile,
          region: activeRegion.nameFa,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLeadError(data.error || 'خطا در ثبت درخواست.');
        return;
      }
      setLeadSubmitted(true);
      setLeadName('');
      setLeadMobile('');
      pushToast('درخواست مشاوره رایگان شما با موفقیت ثبت شد.');
    } catch {
      setLeadError('ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setLeadSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1A1A1A]">
      {/* Sticky 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#1B4332]/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand */}
          <a href="#top" className="whitespace-nowrap shrink-0">
            <Logo variant="light" size="sm" />
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-white/90">
            <a href="#services" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              خدمات
            </a>
            <a href="#pricing" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              قیمت‌ها
            </a>
            <a href="#ai-section" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              تشخیص هوشمند
            </a>
            <a href="#coverage" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              مناطق پوشش
            </a>
            <a href="#education" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              آموزش
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleGoToDashboard}
              className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-[#1B4332] hover:bg-[#FAF6F0] transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? 'ورود به پنل' : 'ورود / شروع'}
            </button>
          </div>
        </div>
      </header>

      {/* Section 1: Hero */}
      <section id="top" className="relative flex min-h-[600px] lg:min-h-[680px] items-center overflow-hidden bg-[#081C15]">
        <img
          src={ASSETS.heroGarden}
          alt="باغ ویلای سرسبز در دزفول هنگام غروب آفتاب"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(8,28,21,0.38) 0%, rgba(16,44,33,0.72) 55%, rgba(8,28,21,0.86) 100%)',
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#D4A574]">دزفول، خوزستان</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.25] text-white sm:text-5xl lg:text-[3.5rem]">
              باغت را به ما بسپار، خودت لذت ببر
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-white/90 sm:text-lg">
              نگهداری تخصصی باغ ویلا در دزفول با تیم بازنشسته شهرداری، گزارش تصویری ماهانه و قرارداد شفاف.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4A574] px-7 py-3.5 text-sm font-bold text-[#081C15] hover:bg-[#DFB589] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                شروع کن
                <ArrowLeft className="h-4 w-4" />
              </button>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center rounded-lg border border-white/50 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                قیمت‌ها را ببین
              </a>
            </div>
            <p className="mt-4 text-xs text-white/75">
              بدون قرارداد طولانی، بدون هزینه پنهان · پرداخت مستقیم و امن با زرین‌پال
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Trust Numbers */}
      <section className="border-b border-[#E8E0D5] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-[#E8E0D5] sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
          {[
            { value: '۱۰,۰۰۰+', label: 'باغ ویلا در دزفول' },
            { value: '۱۲۰+', label: 'باغبان بازنشسته متخصص' },
            { value: '۹۸٪', label: 'رضایت مالکان اشتراکی' },
            { value: '۷ روز', label: 'پشتیبانی و پیگیری هفته' },
          ].map((stat) => (
            <div key={stat.label} className="px-6 py-8 text-center">
              <p className="text-2xl font-extrabold text-[#1B4332] sm:text-3xl tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs text-[#5F5B55] sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: How It Works (4 steps) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-[#40916C]">مراحل همکاری</p>
          <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
            چطور در چهار قدم خیال خودتان را راحت کنید
          </h2>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              num: '۰۱',
              title: 'ثبت‌نام و ثبت باغ',
              desc: 'با موبایل ثبت‌نام کنید و موقعیت و محدوده باغ را روی نقشه دزفول مشخص نمایید.',
            },
            {
              num: '۰۲',
              title: 'انتخاب بسته',
              desc: 'بسته پایه، استاندارد یا کامل را با گزینه «با مواد» یا «بدون مواد» انتخاب کنید.',
            },
            {
              num: '۰۳',
              title: 'باغبان می‌آید',
              desc: 'نزدیک‌ترین باغبان بازنشسته شهرداری زیر نظر سرپرست منطقه به باغ اعزام می‌شود.',
            },
            {
              num: '۰۴',
              title: 'گزارش و عکس',
              desc: 'گزارش کامل قبل و بعد، چک‌لیست خدمات و وضعیت آبیاری در پنل شما ثبت می‌شود.',
            },
          ].map((step) => (
            <div key={step.num} className="border-t border-[#D8CFC2] pt-5">
              <span className="text-sm font-bold text-[#B89060] tabular-nums">{step.num}</span>
              <h3 className="mt-3 text-lg font-bold text-[#081C15]">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#5F5B55]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Services (6 cards) */}
      <section id="services" className="border-y border-[#E8E0D5] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#40916C]">خدمات تخصصی</p>
              <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
                همه نیازهای باغ ویلا در یک قرارداد شفاف
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#40916C] whitespace-nowrap shrink-0"
            >
              ثبت سفارش خدمت
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                index: '۰۱',
                title: 'نگهداری دوره‌ای',
                desc: 'چمن‌زنی منظم، علف‌کشی سطحی، جمع‌آوری برگ و رسیدگی هفتگی یا دوهفته‌یک‌بار.',
                action: () => handleSelectPackage('standard'),
                cta: 'مشاهده بسته‌ها',
              },
              {
                index: '۰۲',
                title: 'هرس تخصصی',
                desc: 'هرس سبک، نیمه‌سنگین و سنگین مرکبات و درختان میوه متناسب با اقلیم دزفول.',
                action: () => handleSelectPackage('basic'),
                cta: 'تعرفه هر اصله',
              },
              {
                index: '۰۳',
                title: 'کاشت چمن و گل',
                desc: 'آماده‌سازی بستر، کاشت تخصصی چمن مقاوم و گل‌کاری فصلی حاشیه ایوان و استخر.',
                action: () => handleSelectPackage('full'),
                cta: 'درخواست اجرا',
              },
              {
                index: '۰۴',
                title: 'طراحی دکوراتیو',
                desc: 'طراحی مسیر سنگی، چیدمان گیاهان سایه‌انداز و بازسازی فضای سبز ویلاهای لوکس.',
                action: () => {
                  const el = document.getElementById('consultation');
                  el?.scrollIntoView({ behavior: 'smooth' });
                },
                cta: 'استعلام قیمت',
              },
              {
                index: '۰۵',
                title: 'سمپاشی و کوددهی',
                desc: 'برنامه فصلی اصلاح خاک قلیایی خوزستان با کود NPK، گوگرد و سموم استاندارد.',
                action: handleGoStore,
                cta: 'خرید از فروشگاه',
              },
              {
                index: '۰۶',
                title: 'تشخیص هوشمند گیاه',
                desc: 'از برگ یا تنه آسیب‌دیده عکس بگیرید تا علت احتمالی و برنامه درمان در چند ثانیه آماده شود.',
                action: handleTryAI,
                cta: 'امتحان تشخیص',
              },
            ].map((srv) => (
              <div
                key={srv.index}
                className="flex flex-col justify-between rounded-2xl border border-[#E8E0D5] bg-[#FAF6F0] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#40916C]/60"
              >
                <div>
                  <span className="text-xs font-semibold text-[#5F5B55] tabular-nums">
                    {srv.index}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#081C15]">{srv.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#5F5B55]">{srv.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={srv.action}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#40916C] self-start"
                >
                  {srv.cta}
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Pricing (3 cards + materials toggle + parametric preview) */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#40916C]">تعرفه اشتراک ماهانه</p>
            <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
              سه بسته شفاف متناسب با متراژ باغ شما
            </h2>
          </div>

          <div
            className="inline-flex items-center rounded-lg border border-[#E8E0D5] bg-white p-1"
            role="group"
            aria-label="انتخاب با مواد یا بدون مواد"
          >
            <button
              type="button"
              onClick={() => setWithMaterials(true)}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                withMaterials ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55] hover:text-[#1B4332]'
              }`}
            >
              با مواد مصرفی
            </button>
            <button
              type="button"
              onClick={() => setWithMaterials(false)}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                !withMaterials ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55] hover:text-[#1B4332]'
              }`}
            >
              بدون مواد
            </button>
          </div>
        </div>

        {/* Parametric garden calculator bar */}
        <div className="mt-8 grid gap-6 rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:grid-cols-2 lg:grid-cols-3 lg:items-center">
          <div>
            <div className="flex justify-between text-xs font-medium text-[#5F5B55]">
              <span>مساحت باغ</span>
              <span className="font-bold text-[#1B4332] tabular-nums">
                {formatNumberFa(calcArea)} متر مربع
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={1500}
              step={50}
              value={calcArea}
              onChange={(e) => setCalcArea(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#1B4332]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-[#5F5B55]">
              <span>تعداد درختان</span>
              <span className="font-bold text-[#1B4332] tabular-nums">
                {formatNumberFa(calcTrees)} اصله
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={calcTrees}
              onChange={(e) => setCalcTrees(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#1B4332]"
            />
          </div>
          <div className="text-xs leading-6 text-[#5F5B55]">
            اگر متراژ یا تعداد درخت از سقف بسته بیشتر باشد، مبلغ اضافه به‌صورت شفاف و قبل از پرداخت محاسبه می‌شود.
            {!withMaterials && (
              <button
                type="button"
                onClick={handleGoStore}
                className="mr-1.5 font-semibold text-[#1B4332] underline hover:text-[#40916C]"
              >
                خرید مستقیم کود و سم از فروشگاه
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3 items-stretch">
          {state.packages.map((pkg) => {
            const calc = calculatePackagePrice(pkg, withMaterials, calcArea, calcTrees);
            const hasOverage = calc.extraAreaToman > 0 || calc.extraTreesToman > 0;
            return (
              <div
                key={pkg.id}
                className={`flex flex-col rounded-2xl bg-white p-7 transition-all duration-200 ${
                  pkg.recommended
                    ? 'ring-2 ring-[#D4A574] shadow-[0_8px_24px_rgba(27,67,50,0.10)]'
                    : 'border border-[#E8E0D5]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-bold text-[#081C15]">{pkg.nameFa}</h3>
                    <p className="mt-1 text-xs leading-6 text-[#5F5B55]">{pkg.subtitleFa}</p>
                  </div>
                  {pkg.recommended && (
                    <span className="shrink-0 text-xs font-bold text-[#B89060]">پیشنهاد ما</span>
                  )}
                </div>

                <div className="mt-6 border-y border-[#E8E0D5] py-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-[#1B4332] tabular-nums">
                      {formatMillionToman(calc.totalToman).replace(' تومان', '')}
                    </span>
                    <span className="text-sm text-[#5F5B55]">تومان / ماه</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5F5B55] tabular-nums">
                    {formatNumberFa(pkg.visitsPerMonth)} بازدید در ماه · هر بازدید{' '}
                    {toPersianDigits(pkg.hoursPerVisit)} ساعت
                  </p>
                  {hasOverage && (
                    <p className="mt-1 text-xs text-[#8C5E14] tabular-nums">
                      شامل مابه‌التفاوت متراژ/درخت اضافه ({formatToman(calc.extraAreaToman + calc.extraTreesToman)})
                    </p>
                  )}
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm text-[#2E2C29]">
                  {pkg.inclusionsFa.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 leading-6">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#40916C]" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg.code)}
                  className={`mt-8 w-full rounded-lg py-3 text-sm font-semibold transition-colors ${
                    pkg.recommended
                      ? 'bg-[#1B4332] text-white hover:bg-[#2D6A4F]'
                      : 'border border-[#1B4332] bg-white text-[#1B4332] hover:bg-[#F0F7F4]'
                  }`}
                >
                  انتخاب کن
                </button>
              </div>
            );
          })}
        </div>

        {/* Add-ons Matrix */}
        <div className="mt-14 rounded-2xl border border-[#E8E0D5] bg-white p-6">
          <h3 className="text-lg font-bold text-[#081C15]">تعرفه خدمات موردی و افزودنی‌ها</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-sm">
              <thead>
                <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                  <th className="py-3 font-medium">نام خدمت</th>
                  <th className="py-3 font-medium">توضیح</th>
                  <th className="py-3 font-medium">واحد محاسبه</th>
                  <th className="py-3 text-left font-medium">تعرفه پایه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE3]">
                {state.services.map((srv) => (
                  <tr key={srv.id} className="hover:bg-[#FAF6F0]/60 transition-colors">
                    <td className="py-3 font-semibold text-[#081C15]">{srv.nameFa}</td>
                    <td className="py-3 text-[#5F5B55]">{srv.descriptionFa}</td>
                    <td className="py-3 text-[#5F5B55]">{srv.unitFa}</td>
                    <td className="py-3 text-left font-semibold text-[#1B4332] tabular-nums whitespace-nowrap">
                      {srv.basePriceToman ? formatToman(srv.basePriceToman) : 'استعلام قیمت'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 6: AI Diagnosis Spotlight */}
      <section id="ai-section" className="border-y border-[#E8E0D5] bg-[#081C15] py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-stretch lg:px-8">
          <div className="relative overflow-hidden rounded-2xl min-h-[320px]">
            <img
              src={ASSETS.aiLeaf}
              alt="نمای نزدیک برگ مرکبات برای تشخیص هوشمند بیماری"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-5 right-5 left-5 flex items-center justify-between text-xs text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-[#D4A574]" />
                نمونه تصویر ارسالی از باغ لیموترش در بن‌جعفر
              </span>
              <span>JPG · PNG · WebP</span>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-[#D4A574]">تشخیص هوشمند بیماری گیاهان</p>
              <h2 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
                عکس بگیر، تشخیص بگیر
              </h2>
              <p className="mt-4 text-sm leading-8 text-white/80 sm:text-base">
                تصویر برگ یا تنه درخت را آپلود کنید تا علائم بیماری، شدت آسیب و درمان متناسب با اقلیم گرم دزفول بررسی شود و در صورت نیاز، کارشناس اعزام گردد.
              </p>

              <div className="mt-7 rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm space-y-3 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2.5">
                  <span className="text-white/70">علائم شناسایی‌شده</span>
                  <span className="font-medium text-white">زردی برگ‌ها همراه با لکه‌های قهوه‌ای</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2.5">
                  <span className="text-white/70">شدت</span>
                  <span className="font-semibold text-[#D4A574]">متوسط</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2.5">
                  <span className="text-white/70">علت احتمالی</span>
                  <span className="font-medium text-white">عفونت قارچی + کمبود نیتروژن</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">درمان پیشنهادی</span>
                  <span className="font-medium text-[#95D5B2]">سم‌پاشی قارچ‌کش + کود نیتروژن</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleTryAI}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4A574] px-7 py-3.5 text-sm font-bold text-[#081C15] hover:bg-[#DFB589] transition-colors"
              >
                همین حالا امتحان کن
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Expert Team */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-[#40916C]">تیم اجرایی ما</p>
          <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
            تیم متخصص با بیش از ۲۰ سال تجربه فضای سبز شهری
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {EXPERT_TEAM.map((member) => (
            <div
              key={member.name}
              className="flex flex-col rounded-2xl border border-[#E8E0D5] bg-white p-6"
            >
              {member.photo ? (
                <img
                  src={member.photo}
                  alt={member.name}
                  referrerPolicy="no-referrer"
                  className="mb-5 h-52 w-full rounded-xl object-cover object-top"
                />
              ) : (
                <div className="mb-5 flex h-52 w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#F0F7F4] to-[#E6ECE8] text-[#1B4332]">
                  <Sprout className="h-10 w-10 text-[#40916C]" />
                  <span className="mt-3 text-sm font-semibold">{member.years}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#081C15]">{member.name}</h3>
                <span className="text-xs font-bold text-[#8C5E14] tabular-nums">
                  {toPersianDigits(member.rating)} ★
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#40916C]">
                {member.role} · {member.years}
              </p>
              <p className="mt-3 text-xs leading-6 text-[#5F5B55]">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 8: Testimonials */}
      <section className="border-y border-[#E8E0D5] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#40916C]">تجربه مالکان باغ</p>
            <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
              آن‌هایی که باغ‌شان را به باقیتو سپرده‌اند
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E8E0D5] bg-[#FAF6F0]"
              >
                <img
                  src={t.image}
                  alt={t.city}
                  referrerPolicy="no-referrer"
                  className="h-44 w-full object-cover"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <p className="text-sm leading-8 text-[#2E2C29]">«{t.quote}»</p>
                  <div className="mt-5 border-t border-[#E8E0D5] pt-4">
                    <p className="text-sm font-bold text-[#081C15]">{t.name}</p>
                    <p className="mt-0.5 text-xs text-[#5F5B55]">{t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Coverage Map */}
      <section id="coverage" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#40916C]">مناطق تحت پوشش در دزفول</p>
            <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
              این مناطق را پوشش می‌دهیم؛ اگر منطقه شما نیست، تماس بگیرید
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#5F5B55]">
              برای هر منطقه یک سرپرست مجهز به وانت تجهیزات مستقر است تا اعزام باغبان و نظارت در کمترین زمان انجام شود.
            </p>

            <div className="mt-6 space-y-2.5">
              {activeCoverageAreas.map((area) => {
                const seedReg = DEZFUL_REGIONS.find((r) => r.nameFa === area.nameFa);
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => setActiveRegionId(area.id)}
                    className={`flex w-full items-start justify-between rounded-xl border p-4 text-right transition-colors ${
                      activeRegion.id === area.id
                        ? 'border-[#1B4332] bg-white'
                        : 'border-[#E8E0D5] bg-white/50 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 font-bold text-[#081C15]">
                        <MapPin className="h-4 w-4 text-[#40916C]" />
                        {area.nameFa}
                      </div>
                      <p className="mt-1 text-xs leading-6 text-[#5F5B55]">
                        {area.descriptionFa || 'تحت پوشش کامل سرپرستی باقیتو'}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#1B4332] tabular-nums">
                      {formatNumberFa(seedReg?.activeGardens || 18)} باغ
                    </span>
                  </button>
                );
              })}
            </div>

            <a
              href="#consultation"
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#1B4332] px-5 py-2.5 text-sm font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
            >
              تماس با ما
            </a>
          </div>

          <div className="lg:col-span-7">
            <DezfulMap
              center={activeRegion.center}
              zoom={12}
              heightClass="h-[460px]"
              pins={coveragePins}
              coveragePolygons={activeCoverageAreas.map((a) => ({
                id: a.id,
                nameFa: a.nameFa,
                polygon: a.polygon,
                isActive: a.isActive,
              }))}
              defaultLayer="street"
            />
          </div>
        </div>
      </section>

      {/* Section 10: FAQ */}
      <section className="border-y border-[#E8E0D5] bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-medium text-[#40916C]">سؤالات متداول</p>
            <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
              پاسخ شفاف به پرسش‌های مالکان باغ ویلا
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#E8E0D5] border-y border-[#E8E0D5]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-right text-sm font-bold text-[#081C15] sm:text-base hover:text-[#1B4332]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#5F5B55] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#1B4332]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-8 text-[#5F5B55]">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 11: Education / Blog */}
      <section id="education" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-[#40916C]">مرکز آموزش باقیتو</p>
          <h2 className="mt-2 text-2xl font-bold text-[#081C15] sm:text-3xl">
            راهنمای کاربردی باغبانی ویژه اقلیم خوزستان
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {state.articles.map((art) => (
            <article
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-[#E8E0D5] bg-white transition-all hover:-translate-y-0.5 hover:border-[#40916C]/50"
            >
              {art.imageUrl && (
                <img
                  src={art.imageUrl}
                  alt={art.titleFa}
                  referrerPolicy="no-referrer"
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-[#5F5B55]">
                  <span>{art.categoryFa}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{toPersianDigits(art.readingTimeMin)} دقیقه مطالعه</span>
                </div>
                <h3 className="mt-2.5 text-base font-bold leading-7 text-[#081C15] group-hover:text-[#1B4332]">
                  {art.titleFa}
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#5F5B55]">{art.excerptFa}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 12: Final CTA */}
      <section id="consultation" className="bg-[#1B4332] py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold sm:text-4xl">همین امروز باغت را ثبت کن</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
            نام و شماره موبایل خود را وارد کنید تا سرپرست منطقه برای مشاوره رایگان و بررسی باغ با شما تماس بگیرد.
          </p>

          {leadSubmitted ? (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-white/20 bg-white/10 p-6 text-sm text-white">
              <p className="font-bold text-[#95D5B2]">درخواست شما ثبت شد</p>
              <p className="mt-2 leading-7 text-white/85">
                کارشناس باقیتو در دزفول طی ۲ ساعت کاری برای هماهنگی بازدید با شما تماس می‌گیرد.
              </p>
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="mt-5 rounded-lg bg-[#D4A574] px-6 py-2.5 text-sm font-bold text-[#081C15]"
              >
                ثبت باغ همین حالا
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleLeadSubmit}
              className="mx-auto mt-8 grid max-w-2xl gap-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <input
                type="text"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="نام و نام خانوادگی"
                className="rounded-lg border border-white/25 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none focus:ring-2 focus:ring-[#D4A574]"
              />
              <input
                type="tel"
                dir="ltr"
                value={leadMobile}
                onChange={(e) => setLeadMobile(e.target.value)}
                placeholder="09161234567"
                className="rounded-lg border border-white/25 bg-white px-4 py-3 text-left text-sm text-[#1A1A1A] tabular-nums outline-none focus:ring-2 focus:ring-[#D4A574]"
              />
              <button
                type="submit"
                disabled={leadSubmitting}
                className="rounded-lg bg-[#D4A574] px-6 py-3 text-sm font-bold text-[#081C15] hover:bg-[#DFB589] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {leadSubmitting ? 'در حال ثبت...' : 'مشاوره رایگان'}
              </button>
            </form>
          )}
          {leadError && <p className="mt-3 text-xs font-medium text-[#FCA5A5]">{leadError}</p>}

          <div className="mt-6">
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="text-sm font-medium text-white/90 underline underline-offset-4 hover:text-white"
            >
              یا مستقیم ثبت‌نام کنید و باغ را روی نقشه بکشید
            </button>
          </div>
        </div>
      </section>

      {/* Section 13: Footer */}
      <footer className="border-t border-[#E8E0D5] bg-[#FAF6F0] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="space-y-4">
              <Logo size="md" />
              <p className="text-sm leading-7 text-[#5F5B55]">
                هر باغ ویلا را از یک دغدغه همیشگی به منبع آرامش تبدیل می‌کنیم.
              </p>
              <PWAInstallButton />
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#081C15]">دسترسی سریع</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5F5B55]">
                <li><a href="#top" className="hover:text-[#1B4332]">درباره ما</a></li>
                <li><a href="#services" className="hover:text-[#1B4332]">خدمات</a></li>
                <li><a href="#pricing" className="hover:text-[#1B4332]">قیمت‌ها</a></li>
                <li><a href="#education" className="hover:text-[#1B4332]">آموزش</a></li>
                <li><a href="#consultation" className="hover:text-[#1B4332]">تماس</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#081C15]">تماس با دفتر دزفول</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5F5B55]">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#40916C]" />
                  <span dir="ltr" className="tabular-nums">061-4225 8900</span>
                </li>
                <li className="flex items-start gap-2 leading-6">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#40916C]" />
                  <span>دزفول، خیابان شریعتی، جنب پارک ساحلی، دفتر عملیات باقیتو</span>
                </li>
              </ul>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href="#consultation"
                  aria-label="اینستاگرام"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E0D5] bg-white text-[#1B4332] hover:bg-[#F0F7F4]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="#consultation"
                  aria-label="واتساپ"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E0D5] bg-white text-[#1B4332] hover:bg-[#F0F7F4]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#081C15]">اعتماد و پرداخت امن</h4>
              <div className="mt-4 space-y-2.5 text-xs text-[#5F5B55]">
                <div className="flex items-center gap-2 rounded-xl border border-[#E8E0D5] bg-white p-3">
                  <ShieldCheck className="h-5 w-5 text-[#1B4332]" />
                  <span>پرداخت امن با درگاه زرین‌پال</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[#E8E0D5] bg-white p-3">
                  <ShieldCheck className="h-5 w-5 text-[#40916C]" />
                  <span>آماده دریافت نماد اعتماد الکترونیکی</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#E8E0D5] pt-6 text-xs text-[#5F5B55] sm:flex-row">
            <p>© ۱۴۰۵ باقیتو — تمام حقوق محفوظ است</p>
            <p>دزفول، ایران</p>
          </div>
        </div>
      </footer>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="animate-scale-in max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5F5B55]">
                  {selectedArticle.categoryFa} · {selectedArticle.publishedAtFa} ·{' '}
                  {toPersianDigits(selectedArticle.readingTimeMin)} دقیقه مطالعه
                </p>
                <h3 className="mt-2 text-xl font-bold leading-8 text-[#081C15]">
                  {selectedArticle.titleFa}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
                aria-label="بستن"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {selectedArticle.imageUrl && (
              <img
                src={selectedArticle.imageUrl}
                alt={selectedArticle.titleFa}
                referrerPolicy="no-referrer"
                className="mt-5 h-56 w-full rounded-xl object-cover"
              />
            )}
            <div className="mt-6 space-y-4 text-sm leading-8 text-[#2E2C29]">
              {selectedArticle.contentFa.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
              >
                بستن مقاله
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
