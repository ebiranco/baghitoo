import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LocateFixed, Search } from 'lucide-react';
import { DEZFUL_REGIONS } from '../data/seed';
import { useBaghito } from '../lib/store';
import { calculatePackagePrice, formatNumberFa, formatToman } from '../lib/format';
import { DezfulMap } from './DezfulMap';
import type { LatLng } from '../types/baghito';

export const NewGardenWizard: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const {
    state,
    currentUser,
    preferredPackageCode,
    addGarden,
    createSubscriptionOrder,
    openCheckout,
    pushToast,
  } = useBaghito();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mapMode, setMapMode] = useState<'pick-pin' | 'draw-polygon'>('pick-pin');
  const [searchQuery, setSearchQuery] = useState('');
  const [pin, setPin] = useState<LatLng>({ lat: 32.4268, lng: 48.4365 });
  const [polygon, setPolygon] = useState<LatLng[]>([]);
  const [region, setRegion] = useState('بن‌جعفر');
  const [address, setAddress] = useState('دزفول، جاده بن‌جعفر');
  const [gardenName, setGardenName] = useState('');
  const [areaM2, setAreaM2] = useState(500);
  const [hasIrrigation, setHasIrrigation] = useState<'yes' | 'no' | 'unknown'>('yes');
  const [groundType, setGroundType] = useState<'lawn' | 'paved' | 'mixed'>('mixed');
  const [treeBand, setTreeBand] = useState<'0-5' | '6-15' | '16+'>('6-15');
  const [hasPets, setHasPets] = useState(false);
  const [hasKids, setHasKids] = useState(false);
  const [entryNote, setEntryNote] = useState('');

  // Package selection on step 3
  const defaultPkg =
    state.packages.find((p) => p.code === (preferredPackageCode || 'standard')) || state.packages[1];
  const [selectedPkgId, setSelectedPkgId] = useState(defaultPkg.id);
  const [withMaterials, setWithMaterials] = useState(true);

  const approxTreeCount = treeBand === '0-5' ? 4 : treeBand === '6-15' ? 12 : 20;

  const handleIAmAtGarden = () => {
    setMapMode('pick-pin');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          pushToast('موقعیت GPS ثبت شد. اکنون محدوده باغ را روی نقشه بکشید.');
        },
        () => {
          setPin({ lat: 32.4268, lng: 48.4365 });
          pushToast('دسترسی GPS در مرورگر محدود است؛ موقعیت نمونه بن‌جعفر انتخاب شد.', 'info');
        },
        { timeout: 5000 },
      );
    }
  };

  const handleRegionSearch = () => {
    const match = DEZFUL_REGIONS.find((r) => searchQuery.includes(r.nameFa) || r.nameFa.includes(searchQuery.trim()));
    if (match) {
      setRegion(match.nameFa);
      setPin(match.center);
      setAddress(`دزفول، منطقه ${match.nameFa}`);
      pushToast(`نقشه روی منطقه ${match.nameFa} تنظیم شد.`);
    } else {
      pushToast('نام منطقه دزفول را جستجو کنید (بن‌جعفر، شمس‌آباد، صفی‌آباد، شهرک منتظری).', 'info');
    }
  };

  const handleSaveAndSubscribe = (subscribeNow: boolean) => {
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
            ? 'تعیین موقعیت و ترسیم محدوده روی نقشه'
            : step === 2
            ? 'تکمیل مشخصات فنی باغ'
            : 'بازبینی و انتخاب بسته اشتراک'}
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
            onClick={() => setStep(s.n as 1 | 2 | 3)}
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
            zoom={15}
            heightClass="h-[400px]"
            mode={mapMode}
            defaultLayer="satellite"
            polygon={polygon}
            pins={[{ id: 'new_pin', lat: pin.lat, lng: pin.lng, titleFa: 'موقعیت باغ شما', color: '#D4A574' }]}
            onPinChange={(pt) => setPin(pt)}
            onPolygonChange={(pts, calcArea) => {
              setPolygon(pts);
              if (calcArea > 0) setAreaM2(calcArea);
            }}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">منطقه</label>
              <select
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  const found = DEZFUL_REGIONS.find((r) => r.nameFa === e.target.value);
                  if (found) setPin(found.center);
                }}
                className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
              >
                {DEZFUL_REGIONS.map((r) => (
                  <option key={r.id} value={r.nameFa}>
                    {r.nameFa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">نشانی دقیق (محرمانه تا زمان اعزام باغبان)</label>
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
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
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
                ذخیره و پرداخت اشتراک ({formatToman(priceCalc.totalToman)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
