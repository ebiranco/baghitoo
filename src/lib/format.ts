import type { LatLng, Order, Package, Visit } from '../types/baghito';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatNumberFa(value: number): string {
  return toPersianDigits(Math.round(value).toLocaleString('en-US'));
}

export function formatToman(amountToman: number): string {
  return `${formatNumberFa(amountToman)} تومان`;
}

export function rialToToman(amountRial: number): number {
  return Math.round(amountRial / 10);
}

export function tomanToRial(amountToman: number): number {
  return Math.round(amountToman * 10);
}

export function formatMillionToman(amountToman: number): string {
  const millions = amountToman / 1_000_000;
  const formatted = Number.isInteger(millions)
    ? String(millions)
    : millions.toFixed(2).replace(/0$/, '');
  return `${toPersianDigits(formatted)} میلیون تومان`;
}

export function calculatePackagePrice(
  pkg: Package,
  withMaterials: boolean,
  areaM2: number,
  treeCount: number,
): {
  baseToman: number;
  extraAreaM2: number;
  extraAreaToman: number;
  extraTrees: number;
  extraTreesToman: number;
  totalToman: number;
  totalRial: number;
} {
  const baseToman = withMaterials ? pkg.priceWithMaterialsToman : pkg.priceWithoutMaterialsToman;
  const extraAreaM2 = pkg.maxAreaM2 !== null && areaM2 > pkg.maxAreaM2 ? areaM2 - pkg.maxAreaM2 : 0;
  const extraTrees = pkg.maxTrees !== null && treeCount > pkg.maxTrees ? treeCount - pkg.maxTrees : 0;
  const extraAreaToman = extraAreaM2 * pkg.overageRatePerM2Toman;
  const extraTreesToman = extraTrees * pkg.overageRatePerTreeToman;
  const totalToman = baseToman + extraAreaToman + extraTreesToman;
  return {
    baseToman,
    extraAreaM2,
    extraAreaToman,
    extraTrees,
    extraTreesToman,
    totalToman,
    totalRial: tomanToRial(totalToman),
  };
}

/**
 * Calculates approximate polygon area in square meters using geodesic projection
 */
export function calculatePolygonAreaM2(points: LatLng[]): number {
  if (points.length < 3) return 0;
  const earthRadius = 6378137;
  const refLat = (points.reduce((acc, p) => acc + p.lat, 0) / points.length) * (Math.PI / 180);
  const coords = points.map((p) => {
    const x = p.lng * (Math.PI / 180) * earthRadius * Math.cos(refLat);
    const y = p.lat * (Math.PI / 180) * earthRadius;
    return { x, y };
  });
  let sum = 0;
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    sum += coords[i].x * coords[j].y - coords[j].x * coords[i].y;
  }
  return Math.max(10, Math.round(Math.abs(sum) / 2));
}

export function formatOrderStatusFa(status: Order['status']): { label: string; colorClass: string } {
  switch (status) {
    case 'pending_payment':
      return { label: 'در انتظار پرداخت', colorClass: 'text-[#8C5E14]' };
    case 'paid':
      return { label: 'پرداخت شده', colorClass: 'text-[#1B4332]' };
    case 'in_progress':
      return { label: 'در حال انجام', colorClass: 'text-[#2D6A4F]' };
    case 'completed':
      return { label: 'تکمیل شده', colorClass: 'text-[#1B4332]' };
    case 'refunded':
      return { label: 'مرجوع شده', colorClass: 'text-[#6B6B6B]' };
    case 'canceled':
      return { label: 'لغو شده', colorClass: 'text-[#C1121F]' };
  }
}

export function formatOrderTypeFa(type: Order['orderType']): string {
  switch (type) {
    case 'contract_cycle':
      return 'دوره اشتراک ماهانه';
    case 'product':
      return 'خرید از فروشگاه';
    case 'single_service':
      return 'خدمت موردی';
    case 'design_project':
      return 'پروژه طراحی فضای سبز';
  }
}

export function formatVisitStatusFa(status: Visit['status']): { label: string; colorClass: string } {
  switch (status) {
    case 'scheduled':
      return { label: 'زمان‌بندی شده', colorClass: 'text-[#5F5B55]' };
    case 'in_progress':
      return { label: 'در حال اجرا', colorClass: 'text-[#2D6A4F]' };
    case 'awaiting_supervisor':
      return { label: 'در انتظار تأیید سرپرست', colorClass: 'text-[#8C5E14]' };
    case 'rejected':
      return { label: 'رد شده برای اصلاح', colorClass: 'text-[#C1121F]' };
    case 'awaiting_customer':
      return { label: 'در انتظار تأیید مالک', colorClass: 'text-[#1B4332]' };
    case 'customer_approved':
      return { label: 'تأیید نهایی و آزادسازی وجه', colorClass: 'text-[#1B4332]' };
  }
}

export function formatSeverityFa(severity: 'low' | 'medium' | 'high'): {
  label: string;
  colorClass: string;
} {
  switch (severity) {
    case 'low':
      return { label: 'کم', colorClass: 'text-[#2D6A4F]' };
    case 'medium':
      return { label: 'متوسط', colorClass: 'text-[#8C5E14]' };
    case 'high':
      return { label: 'زیاد', colorClass: 'text-[#C1121F]' };
  }
}

export function formatPersianDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return toPersianDigits(isoString.slice(0, 10));
  }
}

export function formatGroundTypeFa(type: 'lawn' | 'paved' | 'mixed'): string {
  if (type === 'lawn') return 'چمن';
  if (type === 'paved') return 'کف‌سازی';
  return 'ترکیبی';
}

export function formatCategoryFa(cat: 'fertilizer' | 'pesticide' | 'sapling' | 'flower' | 'tool'): string {
  switch (cat) {
    case 'fertilizer':
      return 'کود';
    case 'pesticide':
      return 'سم';
    case 'sapling':
      return 'نهال';
    case 'flower':
      return 'گل';
    case 'tool':
      return 'ابزار';
  }
}
