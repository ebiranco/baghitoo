import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, LocateFixed, Search, Star } from 'lucide-react';
import { useBaghito } from '../lib/store';
import { calculatePackagePrice, formatNumberFa, formatToman, toPersianDigits } from '../lib/format';
import { DezfulMap } from './DezfulMap';
import type { LatLng } from '../types/baghito';

export const NewGardenWizard: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const {
    state,
    currentUser,
    preferredPackageCode,
    checkLocationCovered,
    addGarden,
    createSubscriptionOrder,
    openCheckout,
    pushToast,
  } = useBaghito();

  const activeAreas = useMemo(
    () => state.coverageAreas.filter((a) => a.isActive),
    [state.coverageAreas],
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mapMode, setMapMode] = useState<'pick-pin' | 'draw-polygon'>('pick-pin');
  const [searchQuery, setSearchQuery] = useState('');
  const [pin, setPin] = useState<LatLng>(
    activeAreas[0]?.center || { lat: 32.4268, lng: 48.4365 },
  );
  const [polygon, setPolygon] = useState<LatLng[]>([]);
  const [region, setRegion] = useState(activeAreas[0]?.nameFa || 'بن‌جعفر');
  const [address, setAddress] = useState(
    `دزفول، جاده ${activeAreas[0]?.nameFa || 'بن‌جعفر'}`,
  );
  const [gardenName, setGardenName] = useState('');
  const [areaM2, setAreaM2] = useState(500);
  const [hasIrrigation, setHasIrrigation] = useState<'yes' | 'no' | 'unknown'>('yes');
  const [groundType, setGroundType] = useState<'lawn' | 'paved' | 'mixed'>('mixed');
  const [treeBand, setTreeBand] = useState<'0-5' | '6-15' | '16+'>('6-15');
  const [hasPets, setHasPets] = useState(false);
  const [hasKids, setHasKids] = useState(false);
  const [entryNote, setEntryNote] = useState('');

  // Package & Preferred Gardener selection on step 3
  const defaultPkg =
    state.packages.find((p) => p.code === (preferredPackageCode || 'standard')) || state.packages[1];
  const [selectedPkgId, setSelectedPkgId] = useState(defaultPkg.id);
  const [withMaterials, setWithMaterials] = useState(true);
  const [preferredGardenerId, setPreferredGardenerId] = useState<string>('');

  const activeGardeners = useMemo(
    () => state.users.filter((u) => u.role === 'gardener' && u.status === 'active'),
    [state.users],
  );

  // Check if selected pin/region lies inside an active coverage zone
  const coverageStatus = useMemo(
    () => checkLocationCovered(pin, undefined),
    [checkLocationCovered, pin],
  );
  const selectedRegionArea = state.coverageAreas.find((a) => a.nameFa === region);
  const isLocationCovered =
    coverageStatus.covered || Boolean(selectedRegionArea && selectedRegionArea.isActive);

  const approxTreeCount = treeBand === '0-5' ? 4 : treeBand === '6-15' ? 12 : 20;

  const handleIAmAtGarden = () => {
    setMapMode('pick-pin');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextPt = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPin(nextPt);
          const check = checkLocationCovered(nextPt);
          if (check.covered && check.area) {
            setRegion(check.area.nameFa);
            pushToast(`موقعیت GPS در محدوده «${check.area.nameFa}» ثبت شد.`);
          } else {
            pushToast('موقعیت GPS ثبت شد، اما خارج از مناطق فعال باقیتو است.', 'error');
          }
        },
        () => {
          const fallback = activeAreas[0]?.center || { lat: 32.4268, lng: 48.4365 };
          setPin(fallback);
          pushToast('دسترسی GPS در مرورگر محدود است؛ موقعیت نمونه روی نقشه تنظیم شد.', 'info');
        },
        { timeout: 5000 },
      );
    }
  };

  const handleRegionSearch = () => {
    const q = searchQuery.trim();
    const match = state.coverageAreas.find(
      (r) => q.includes(r.nameFa) || r.nameFa.includes(q),
    );
    if (match) {
      setRegion(match.nameFa);
      setPin(match.center);
      setAddress(`دزفول، منطقه ${match.nameFa}`);
      if (!match.isActive) {
        pushToast('منطقه شما هنوز پوشش داده نمی‌شود', 'error');
      } else {
        pushToast(`نقشه روی منطقه تحت پوشش ${match.nameFa} تنظیم شد.`);
      }
    } else {
      pushToast(
        'منطقه موردنظر در لیست مناطق فعال یافت نشد (بن‌جعفر، شمس‌آباد، صفی‌آباد، شهرک منتظری، مرکز شهر).',
        'info',
      );
    }
  };

  const handlePinPick = (pt: LatLng) => {
    setPin(pt);
    const check = checkLocationCovered(pt);
    if (check.covered && check.area) {
      setRegion(check.area.nameFa);
    } else {
      // Allow testing out-of-coverage coordinates visibly
      setRegion('خارج از محدوده پوشش');
    }
  };

  const handleSaveAndSubscribe = (subscribeNow: boolean) => {
    if (!isLocationCovered) {
      pushToast('منطقه شما هنوز پوشش داده نمی‌شود', 'error');
      setStep(1);
      return;
    }
    if (gardenName.trim().length < 2) {
      pushToast('لطفاً یک نام برای باغ وارد کنید.', 'error');
      return;
    }
    const created = addGarden({
      ownerId: currentUser?.id || 'u_cust_1',
      name: gardenName.trim(),
      region,
      address: address.trim() || `دزفول، ${region}`,
      location: pin,
      boundary: polygon.length >= 3 ? polygon : [],
      areaM2: Math.max(20, Number(areaM2) || 300),
      hasIrrigation,
      groundType,
      treeCount: approxTreeCount,
      treeCountBand: treeBand,
      hasPets,
      hasKids,
      entryNote: entryNote.trim() || undefined,
    });

    if (subscribeNow) {
      const pkg = state.packages.find((p) => p.id === selectedPkgId) || state.packages[1];
      const pricing = calculatePackagePrice(pkg, withMaterials, created.areaM2, created.treeCount);
      const { order } = createSubscriptionOrder({
        gardenId: created.id,
        packageId: pkg.id,
        withMaterials,
        monthlyPriceRial: pricing.totalRial,
        preferredGardenerId: preferredGardenerId || undefined,
      });
      onComplete();
      openCheckout({
        orderId: order.id,
        orderNumber: order.orderNumber,
        titleFa: order.items[0].titleFa,
        amountRial: order.totalAmountRial,
        contractId: order.contractId,
      });
    } else {
      onComplete();
    }
  };

  const selectedPkg = state.packages.find((p) => p.id === selectedPkgId) || state.packages[1];
  const priceCalc = calculatePackagePrice(selectedPkg, withMaterials, areaM2, approxTreeCount);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#081C15]">ثبت باغ جدید</h2>
        <p className="mt-1 text-sm text-[#5F5B55]">
          مرحله {formatNumberFa(step)} از ۳ —{' '}
          {step === 1
            ? 'تعیین موقعیت و بررسی پوشش منطقه‌ای'
            : step === 2
              ? 'تکمیل مشخصات فنی باغ'
              : 'بازبینی، انتخاب باغبان ترجیحی و بسته اشتراک'}
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { n: 1, label: '۱. موقعیت و نقشه' },
          { n: 2, label: '۲. اطلاعات باغ' },
          { n: 3, label: '۳. تأیید و بسته' },
        ].map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => {
              if (s.n > 1 && !isLocationCovered) {
                pushToast('منطقه شما هنوز پوشش داده نمی‌شود', 'error');
                return;
              }
              setStep(s.n as 1 | 2 | 3);
            }}
            className={`rounded-lg py-2.5 text-xs font-semibold transition-colors ${
              step === s.n
                ? 'bg-[#1B4332] text-white'
                : step > s.n
                  ? 'bg-[#F0F7F4] text-[#1B4332]'
                  : 'bg-white text-[#5F5B55] border border-[#E8E0D5]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-5 rounded-2xl border border-[#E8E0D5] bg-white p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleIAmAtGarden}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-4 text-sm font-bold text-white hover:bg-[#2D6A4F] transition-colors"
            >
              <LocateFixed className="h-5 w-5" />
              من در باغ هستم (ثبت خودکار GPS)
            </button>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی آدرس یا منطقه (مثلاً بن‌جعفر)"
                className="flex-1 rounded-xl border border-[#E8E0D5] px-4 py-3 text-sm outline-none focus:border-[#40916C]"
              />
              <button
                type="button"
                onClick={handleRegionSearch}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B4332] px-4 py-3 text-sm font-semibold text-[#1B4332] hover:bg-[#F0F7F4] shrink-0"
              >
                <Search className="h-4 w-4" />
                جستجو
              </button>
            </div>
          </div>

          {!isLocationCovered && (
            <div className="flex items-start gap-3 rounded-xl border border-[#C1121F] bg-red-50 p-4 text-sm text-[#C1121F]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">منطقه شما هنوز پوشش داده نمی‌شود</p>
                <p className="mt-1 text-xs text-[#7F1D1D]">
                  پین انتخاب‌شده روی نقشه خارج از محدوده‌های فعال باقیتو در دزفول است. لطفاً پین را داخل محدوده‌های سبز رنگ قرار دهید یا یکی از مناطق فعال را از فهرست پایین انتخاب کنید.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg bg-[#FAF6F0] p-1">
              <button
                type="button"
                onClick={() => setMapMode('pick-pin')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                  mapMode === 'pick-pin' ? 'bg-white text-[#1B4332] shadow-sm' : 'text-[#5F5B55]'
                }`}
              >
                تعیین پین ورودی
              </button>
              <button
                type="button"
                onClick={() => setMapMode('draw-polygon')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                  mapMode === 'draw-polygon' ? 'bg-white text-[#1B4332] shadow-sm' : 'text-[#5F5B55]'
                }`}
              >
                ترسیم محدوده باغ روی نقشه
              </button>
            </div>
            <p className="text-xs text-[#5F5B55] tabular-nums">
              مساحت محاسبه‌شده: <strong>{formatNumberFa(areaM2)} متر مربع</strong>
            </p>
          </div>

          <DezfulMap
            center={pin}
            zoom={13}
            heightClass="h-[400px]"
            mode={mapMode}
            defaultLayer="satellite"
            polygon={polygon}
            coveragePolygons={state.coverageAreas.map((a) => ({
              id: a.id,
              nameFa: a.nameFa,
              polygon: a.polygon,
              isActive: a.isActive,
            }))}
            pins={[
              {
                id: 'new_pin',
                lat: pin.lat,
                lng: pin.lng,
                titleFa: isLocationCovered ? 'موقعیت باغ شما (تحت پوشش)' : 'خارج از محدوده پوشش',
                color: isLocationCovered ? '#D4A574' : '#C1121F',
              },
            ]}
            onPinChange={handlePinPick}
            onPolygonChange={(pts, calcArea) => {
              setPolygon(pts);
              if (calcArea > 0) setAreaM2(calcArea);
            }}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">منطقه تحت پوشش</label>
              <select
                value={region}
                onChange={(e) => {
                  const val = e.target.value;
                  setRegion(val);
                  const found = state.coverageAreas.find((r) => r.nameFa === val);
                  if (found) {
                    setPin(found.center);
                    setAddress(`دزفول، ${found.nameFa}`);
                  }
                }}
                className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
              >
                {!activeAreas.some((a) => a.nameFa === region) && (
                  <option value={region}>{region} (غیرفعال / خارج از محدوده)</option>
                )}
                {state.coverageAreas.map((r) => (
                  <option key={r.id} value={r.nameFa}>
                    {r.nameFa} {!r.isActive ? '(متوقف‌شده)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                نشانی دقیق (محرمانه تا زمان اعزام باغبان)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!isLocationCovered}
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              مرحله بعد: اطلاعات باغ
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 rounded-2xl border border-[#E8E0D5] bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">نام دلخواه باغ</label>
              <input
                type="text"
                value={gardenName}
                onChange={(e) => setGardenName(e.target.value)}
                placeholder="مثال: باغ ویلای یاس بن‌جعفر"
                className="w-full rounded-lg border border-[#E8E0D5] px-4 py-2.5 text-sm outline-none focus:border-[#40916C]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">مساحت (متر مربع)</label>
              <input
                type="number"
                value={areaM2}
                onChange={(e) => setAreaM2(Number(e.target.value))}
                className="w-full rounded-lg border border-[#E8E0D5] px-4 py-2.5 text-sm tabular-nums outline-none focus:border-[#40916C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">سیستم آبیاری</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'yes', label: 'بله' },
                  { id: 'no', label: 'خیر' },
                  { id: 'unknown', label: 'نمی‌دانم' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHasIrrigation(opt.id as 'yes' | 'no' | 'unknown')}
                    className={`rounded-lg border py-2.5 text-sm font-medium ${
                      hasIrrigation === opt.id
                        ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                        : 'border-[#E8E0D5] text-[#5F5B55]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">نوع سطح باغ</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'lawn', label: 'چمن' },
                  { id: 'paved', label: 'کف‌سازی' },
                  { id: 'mixed', label: 'ترکیبی' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGroundType(opt.id as 'lawn' | 'paved' | 'mixed')}
                    className={`rounded-lg border py-2.5 text-sm font-medium ${
                      groundType === opt.id
                        ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                        : 'border-[#E8E0D5] text-[#5F5B55]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">تعداد درختان (تخمینی)</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: '0-5', label: '۰–۵ اصله' },
                  { id: '6-15', label: '۶–۱۵ اصله' },
                  { id: '16+', label: '۱۶+ اصله' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTreeBand(opt.id as '0-5' | '6-15' | '16+')}
                    className={`rounded-lg border py-2.5 text-sm font-medium ${
                      treeBand === opt.id
                        ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                        : 'border-[#E8E0D5] text-[#5F5B55]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-end gap-4 pb-1">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPets}
                  onChange={(e) => setHasPets(e.target.checked)}
                  className="h-4 w-4 accent-[#1B4332]"
                />
                حیوان خانگی دارد
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasKids}
                  onChange={(e) => setHasKids(e.target.checked)}
                  className="h-4 w-4 accent-[#1B4332]"
                />
                کودک خردسال دارد
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">یادداشت ورود (اختیاری)</label>
            <input
              type="text"
              value={entryNote}
              onChange={(e) => setEntryNote(e.target.value)}
              placeholder="مثال: از درب جانبی وارد شوید."
              className="w-full rounded-lg border border-[#E8E0D5] px-4 py-2.5 text-sm outline-none focus:border-[#40916C]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E8E0D5] px-5 py-2.5 text-sm font-medium text-[#5F5B55] hover:bg-[#FAF6F0]"
            >
              <ArrowRight className="h-4 w-4" />
              بازگشت
            </button>
            <button
              type="button"
              onClick={() => {
                if (gardenName.trim().length < 2) {
                  pushToast('لطفاً یک نام برای باغ انتخاب کنید.', 'error');
                  return;
                }
                setStep(3);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
            >
              بازبینی و انتخاب بسته
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 rounded-2xl border border-[#E8E0D5] bg-white p-6">
          <div className="grid gap-4 rounded-xl bg-[#FAF6F0] p-4 sm:grid-cols-4 text-sm">
            <div>
              <p className="text-xs text-[#5F5B55]">نام باغ</p>
              <p className="font-bold text-[#081C15]">{gardenName || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-[#5F5B55]">منطقه</p>
              <p className="font-bold text-[#081C15]">{region}</p>
            </div>
            <div>
              <p className="text-xs text-[#5F5B55]">مساحت</p>
              <p className="font-bold text-[#081C15] tabular-nums">{formatNumberFa(areaM2)} متر مربع</p>
            </div>
            <div>
              <p className="text-xs text-[#5F5B55]">تعداد درختان</p>
              <p className="font-bold text-[#081C15]">{treeBand} اصله</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-[#081C15]">بسته اشتراک پیشنهادی</h3>
            <div className="inline-flex rounded-lg border border-[#E8E0D5] bg-[#FAF6F0] p-1">
              <button
                type="button"
                onClick={() => setWithMaterials(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  withMaterials ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
                }`}
              >
                با مواد مصرفی
              </button>
              <button
                type="button"
                onClick={() => setWithMaterials(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  !withMaterials ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
                }`}
              >
                بدون مواد
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {state.packages.map((pkg) => {
              const p = calculatePackagePrice(pkg, withMaterials, areaM2, approxTreeCount);
              const selected = pkg.id === selectedPkgId;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`flex flex-col rounded-xl border p-4 text-right transition-colors ${
                    selected
                      ? 'border-[#1B4332] bg-[#F0F7F4] ring-1 ring-[#1B4332]'
                      : 'border-[#E8E0D5] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#081C15]">{pkg.nameFa}</span>
                    {selected && <Check className="h-4 w-4 text-[#1B4332]" />}
                  </div>
                  <p className="mt-2 text-lg font-extrabold text-[#1B4332] tabular-nums">
                    {formatToman(p.totalToman)}
                  </p>
                  <p className="mt-1 text-xs text-[#5F5B55]">
                    {formatNumberFa(pkg.visitsPerMonth)} بازدید در ماه
                  </p>
                </button>
              );
            })}
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#081C15]">
              <Star className="h-3.5 w-3.5 text-[#D4A574]" />
              باغبان ترجیحی برای رسیدگی منظم (اختیاری)
            </label>
            <select
              value={preferredGardenerId}
              onChange={(e) => setPreferredGardenerId(e.target.value)}
              className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
            >
              <option value="">انتخاب هوشمند بهترین باغبان منطقه</option>
              {activeGardeners.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.fullName} — {g.region} · امتیاز {toPersianDigits((g.rating || 4.8).toFixed(1))} ★
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E0D5] pt-5">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E8E0D5] px-5 py-2.5 text-sm font-medium text-[#5F5B55]"
            >
              <ArrowRight className="h-4 w-4" />
              ویرایش اطلاعات
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleSaveAndSubscribe(false)}
                className="rounded-lg border border-[#1B4332] px-5 py-2.5 text-sm font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
              >
                فقط ذخیره باغ
              </button>
              <button
                type="button"
                onClick={() => handleSaveAndSubscribe(true)}
                className="rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
              >
                ذخیره و پرداخت مستقیم ({formatToman(priceCalc.totalToman)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
