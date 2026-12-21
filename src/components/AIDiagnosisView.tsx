import React, { useRef, useState } from 'react';
import { ArrowLeft, Camera, Loader2, Trash2, Upload } from 'lucide-react';
import { useBaghito } from '../lib/store';
import { formatPersianDate, formatSeverityFa, formatToman, rialToToman } from '../lib/format';
import type { AIReport } from '../types/baghito';

interface UploadedImg {
  id: string;
  preview: string;
  data: string;
  mimeType: string;
  name: string;
}

export const AIDiagnosisView: React.FC = () => {
  const {
    state,
    currentUser,
    addAIReport,
    createSingleServiceOrder,
    openCheckout,
    pushToast,
  } = useBaghito();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const myGardens = state.gardens.filter(
    (g) => !currentUser || g.ownerId === currentUser.id || currentUser.role === 'admin',
  );
  const [selectedGardenId, setSelectedGardenId] = useState<string>(myGardens[0]?.id || '');
  const [images, setImages] = useState<UploadedImg[]>([]);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeReport, setActiveReport] = useState<AIReport | null>(state.aiReports[0] || null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    setError('');
    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const remaining = 5 - images.length;
    if (remaining <= 0) {
      setError('حداکثر ۵ تصویر همزمان قابل بارگذاری است.');
      return;
    }

    const toProcess = Array.from(fileList).slice(0, remaining);
    const loaded: UploadedImg[] = [];

    for (const file of toProcess) {
      if (!allowed.has(file.type)) {
        setError('فقط فرمت‌های JPG، PNG و WebP پشتیبانی می‌شوند.');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('حجم هر تصویر نباید بیشتر از ۱۰ مگابایت باشد.');
        continue;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('read_failed'));
        reader.readAsDataURL(file);
      });
      const base64 = dataUrl.split(',')[1] || '';
      loaded.push({
        id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        preview: dataUrl,
        data: base64,
        mimeType: file.type,
        name: file.name,
      });
    }

    if (loaded.length > 0) {
      setImages((prev) => [...prev, ...loaded]);
    }
  };

  const handleDiagnose = async () => {
    if (images.length === 0) {
      setError('لطفاً حداقل یک عکس از برگ یا درخت بارگذاری کنید.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: images.map((i) => ({ data: i.data, mimeType: i.mimeType })),
          note,
        }),
      });
      const data = (await res.json()) as { error?: string; report?: Omit<AIReport, 'imagePreview'> };
      if (!res.ok || !data.report) {
        setError(data.error || 'خطا در تحلیل تصویر. لطفاً دوباره تلاش کنید.');
        return;
      }
      const fullReport: AIReport = {
        ...data.report,
        gardenId: selectedGardenId || undefined,
        imagePreview: images[0]?.preview,
      };
      addAIReport(fullReport);
      setActiveReport(fullReport);
      pushToast('گزارش تشخیص هوشمند با موفقیت آماده شد.');
    } catch {
      setError('ارتباط با سرویس تشخیص برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookConsultation = (report: AIReport) => {
    const feeRial = 3_550_000; // 355,000 Toman consultation/inspection visit baseline
    const order = createSingleServiceOrder(
      `بازدید و مشاوره کارشناسی — ${report.recommended_service || report.plant_name}`,
      feeRial,
      `ارجاع از گزارش تشخیص هوشمند: ${report.issues_detected.join('، ')}`,
      { aiReportId: report.id, plant: report.plant_name, severity: report.severity },
    );
    openCheckout({
      orderId: order.id,
      orderNumber: order.orderNumber,
      titleFa: order.items[0].titleFa,
      amountRial: order.totalAmountRial,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#081C15]">تشخیص هوشمند بیماری گیاهان</h2>
        <p className="mt-1 text-sm text-[#5F5B55]">
          از برگ، ساقه یا تنه درخت عکس بگیرید تا با توجه به اقلیم دزفول بررسی شود و در صورت نیاز بازدید تخصصی رزرو کنید.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Upload column */}
        <div className="space-y-5 rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-5">
          {myGardens.length > 0 && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
                مربوط به کدام باغ است؟
              </label>
              <select
                value={selectedGardenId}
                onChange={(e) => setSelectedGardenId(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
              >
                {myGardens.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.region})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8CFC2] bg-[#FAF6F0] px-6 py-10 text-center hover:border-[#40916C] transition-colors"
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              capture="environment"
              className="hidden"
              onChange={(e) => void handleFiles(e.target.files)}
            />
            <Upload className="h-8 w-8 text-[#40916C]" />
            <p className="mt-3 text-sm font-bold text-[#081C15]">عکس برگ یا درخت را آپلود کن</p>
            <p className="mt-1 text-xs text-[#5F5B55]">
              فرمت‌های JPG، PNG و WebP · حداکثر ۱۰ مگابایت · تا ۵ تصویر
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332] bg-white px-4 py-2 text-xs font-semibold text-[#1B4332]">
              <Camera className="h-3.5 w-3.5" />
              انتخاب تصویر یا دوربین
            </span>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5">
              {images.map((img) => (
                <div key={img.id} className="group relative overflow-hidden rounded-xl border border-[#E8E0D5]">
                  <img src={img.preview} alt={img.name} className="h-24 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                    className="absolute top-1.5 left-1.5 rounded-md bg-black/60 p-1 text-white hover:bg-[#C1121F]"
                    aria-label="حذف تصویر"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
              توضیح تکمیلی (اختیاری)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: دو هفته است برگ‌های بالایی درخت لیمو زرد شده‌اند و آبیاری هفته‌ای دو بار انجام می‌شود."
              className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
            />
          </div>

          {error && <p className="text-xs font-medium text-[#C1121F] leading-6">{error}</p>}

          <button
            type="button"
            disabled={loading || images.length === 0}
            onClick={handleDiagnose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                در حال تحلیل تصویر گیاه...
              </>
            ) : (
              'شروع تحلیل هوشمند'
            )}
          </button>
        </div>

        {/* Report column */}
        <div className="space-y-6 lg:col-span-7">
          {activeReport ? (
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 md:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E0D5] pb-4">
                <div>
                  <p className="text-xs text-[#5F5B55]">
                    {formatPersianDate(activeReport.createdAt)} · گیاه تشخیص‌داده‌شده
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#081C15]">
                    {activeReport.plant_name}
                  </h3>
                </div>
                <div className="text-left">
                  <p className="text-xs text-[#5F5B55]">شدت آسیب</p>
                  <p
                    className={`mt-0.5 text-base font-bold ${
                      formatSeverityFa(activeReport.severity).colorClass
                    }`}
                  >
                    {formatSeverityFa(activeReport.severity).label}
                  </p>
                </div>
              </div>

              {activeReport.imagePreview && (
                <img
                  src={activeReport.imagePreview}
                  alt={activeReport.plant_name}
                  className="mt-5 h-52 w-full rounded-xl object-cover"
                />
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2 text-sm">
                <div className="border-t border-[#F0EBE3] pt-3">
                  <h4 className="font-bold text-[#081C15]">علائم شناسایی‌شده</h4>
                  <ul className="mt-2 space-y-1.5 text-[#4A4640] leading-6">
                    {activeReport.issues_detected.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#F0EBE3] pt-3">
                  <h4 className="font-bold text-[#081C15]">بخش‌های آسیب‌دیده</h4>
                  <ul className="mt-2 space-y-1.5 text-[#4A4640] leading-6">
                    {activeReport.affected_parts.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#F0EBE3] pt-3">
                  <h4 className="font-bold text-[#081C15]">علت احتمالی</h4>
                  <ul className="mt-2 space-y-1.5 text-[#4A4640] leading-6">
                    {activeReport.probable_causes.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#F0EBE3] pt-3">
                  <h4 className="font-bold text-[#081C15]">درمان پیشنهادی</h4>
                  <ul className="mt-2 space-y-1.5 text-[#1B4332] leading-6">
                    {activeReport.suggested_treatment.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#FAF6F0] p-4 text-sm">
                <h4 className="font-bold text-[#081C15]">پیشگیری در اقلیم دزفول</h4>
                <ul className="mt-2 space-y-1 text-[#4A4640] leading-6">
                  {activeReport.prevention_tips.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E0D5] pt-5">
                <div className="text-xs text-[#5F5B55]">
                  خدمت پیشنهادی: <strong className="text-[#081C15]">{activeReport.recommended_service}</strong>
                  <span className="mx-1.5">·</span>
                  <span className="tabular-nums">تعرفه بازدید اولیه: {formatToman(rialToToman(3_550_000))}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleBookConsultation(activeReport)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F] whitespace-nowrap shrink-0"
                >
                  درخواست بازدید و مشاوره
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-10 text-center text-sm text-[#5F5B55]">
              هنوز گزارشی ثبت نشده است. اولین عکس را در کادر سمت راست بارگذاری کنید.
            </div>
          )}

          {state.aiReports.length > 0 && (
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
              <h4 className="text-sm font-bold text-[#081C15]">گزارش‌های اخیر</h4>
              <div className="mt-3 divide-y divide-[#F0EBE3]">
                {state.aiReports.map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => setActiveReport(rep)}
                    className={`flex w-full items-center justify-between py-3 text-right text-sm hover:text-[#1B4332] ${
                      activeReport?.id === rep.id ? 'font-bold text-[#1B4332]' : 'text-[#4A4640]'
                    }`}
                  >
                    <span>{rep.plant_name}</span>
                    <span className="text-xs text-[#5F5B55]">
                      شدت {formatSeverityFa(rep.severity).label} · {formatPersianDate(rep.createdAt)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
