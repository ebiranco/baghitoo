import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Flame, Layers, MapPin, Phone, UserCheck, X } from 'lucide-react';
import { useBaghito } from '../lib/store';
import { formatNumberFa, formatPersianDate, formatToman, rialToToman, toPersianDigits } from '../lib/format';
import type { Garden } from '../types/baghito';

type LayerKey =
  | 'active_gardens'
  | 'today_in_progress'
  | 'single_service_orders'
  | 'inactive_gardens'
  | 'gardeners_live'
  | 'supervisors_live'
  | 'coverage_zones'
  | 'supervisor_territories';

const LAYER_LABELS: Array<{ key: LayerKey; label: string; color: string }> = [
  { key: 'active_gardens', label: 'باغ‌های دارای قرارداد فعال', color: '#1B4332' },
  { key: 'today_in_progress', label: 'بازدیدهای در حال اجرای امروز', color: '#D97706' },
  { key: 'single_service_orders', label: 'سفارش‌های خدمت موردی', color: '#2563EB' },
  { key: 'inactive_gardens', label: 'باغ‌های بدون قرارداد فعال', color: '#6B7280' },
  { key: 'gardeners_live', label: 'موقعیت زنده باغبانان', color: '#7C3AED' },
  { key: 'supervisors_live', label: 'موقعیت زنده سرپرستان', color: '#D4A574' },
  { key: 'coverage_zones', label: 'محدوده مناطق پوشش فعال', color: '#40916C' },
  { key: 'supervisor_territories', label: 'حوزه عملیاتی سرپرستان', color: '#0F766E' },
];

export const AdminLiveMapView: React.FC = () => {
  const { state, reassignVisit, pushToast } = useBaghito();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.LayerGroup | null>(null);

  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    active_gardens: true,
    today_in_progress: true,
    single_service_orders: true,
    inactive_gardens: true,
    gardeners_live: true,
    supervisors_live: true,
    coverage_zones: true,
    supervisor_territories: false,
  });
  const [heatmapOn, setHeatmapOn] = useState(false);
  const [regionFilter, setRegionFilter] = useState('all');
  const [packageFilter, setPackageFilter] = useState('all');
  const [selectedGardenId, setSelectedGardenId] = useState<string | null>(null);

  const filteredGardens = useMemo(() => {
    return state.gardens.filter((g) => {
      if (regionFilter !== 'all' && g.region !== regionFilter) return false;
      if (packageFilter !== 'all') {
        const cnt = state.contracts.find((c) => c.gardenId === g.id && c.status === 'active');
        if (!cnt || cnt.packageId !== packageFilter) return false;
      }
      return true;
    });
  }, [state.gardens, state.contracts, regionFilter, packageFilter]);

  const selectedGarden: Garden | undefined = state.gardens.find((g) => g.id === selectedGardenId);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [32.365, 48.415],
      zoom: 12,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);
    overlayRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = overlayRef.current;
    if (!group) return;
    group.clearLayers();

    // Coverage Zones Layer
    if (layers.coverage_zones) {
      state.coverageAreas.forEach((area) => {
        if (area.polygon.length >= 3) {
          L.polygon(
            area.polygon.map((p) => [p.lat, p.lng] as [number, number]),
            {
              color: area.isActive ? '#40916C' : '#9CA3AF',
              fillColor: area.isActive ? '#95D5B2' : '#E5E7EB',
              fillOpacity: area.isActive ? 0.14 : 0.1,
              weight: 1.8,
              dashArray: area.isActive ? undefined : '5 5',
            },
          )
            .bindTooltip(`منطقه پوشش: ${area.nameFa}`)
            .addTo(group);
        }
      });
    }

    // Supervisor Territory Circles
    if (layers.supervisor_territories) {
      state.coverageAreas.forEach((area) => {
        L.circle([area.center.lat, area.center.lng], {
          radius: 2200,
          color: '#0F766E',
          fillColor: '#0F766E',
          fillOpacity: 0.08,
          weight: 1.5,
          dashArray: '4 4',
        }).addTo(group);
      });
    }

    // Heatmap Density Overlay
    if (heatmapOn) {
      filteredGardens.forEach((g) => {
        L.circle([g.location.lat, g.location.lng], {
          radius: Math.max(350, g.areaM2 * 0.7),
          stroke: false,
          fillColor: '#D97706',
          fillOpacity: 0.25,
        }).addTo(group);
      });
    }

    // Garden Pins
    filteredGardens.forEach((g) => {
      const activeContract = state.contracts.find((c) => c.gardenId === g.id && c.status === 'active');
      const inProgressVisit = state.visits.find((v) => v.gardenId === g.id && v.status === 'in_progress');
      const singleOrder = state.orders.find((o) => o.gardenId === g.id && o.orderType === 'single_service');

      let color = '#6B7280';
      let visible = layers.inactive_gardens;
      if (inProgressVisit) {
        color = '#D97706';
        visible = layers.today_in_progress;
      } else if (singleOrder && !activeContract) {
        color = '#2563EB';
        visible = layers.single_service_orders;
      } else if (activeContract) {
        color = '#1B4332';
        visible = layers.active_gardens;
      }

      if (!visible) return;

      const icon = L.divIcon({
        className: 'baghito-live-pin',
        html: `<div style="width:24px;height:24px;border-radius:9999px;background:${color};border:3px solid #FFF;box-shadow:0 3px 10px rgba(0,0,0,0.3);cursor:pointer;"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker([g.location.lat, g.location.lng], { icon }).addTo(group);
      marker.on('click', () => setSelectedGardenId(g.id));
      marker.bindTooltip(`${g.name} (${g.region})`);
    });

    // Live Gardeners
    if (layers.gardeners_live) {
      state.users
        .filter((u) => u.role === 'gardener' && u.status === 'active' && u.liveLocation)
        .forEach((gd) => {
          const icon = L.divIcon({
            className: 'baghito-gardener-dot',
            html: `<div style="width:18px;height:18px;border-radius:9999px;background:#7C3AED;border:2px solid #FFF;box-shadow:0 2px 6px rgba(124,58,237,0.45);"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          });
          L.marker([gd.liveLocation!.lat, gd.liveLocation!.lng], { icon })
            .bindTooltip(`باغبان: ${gd.fullName}`)
            .addTo(group);
        });
    }

    // Live Supervisors
    if (layers.supervisors_live) {
      state.users
        .filter((u) => u.role === 'supervisor' && u.liveLocation)
        .forEach((sup) => {
          const icon = L.divIcon({
            className: 'baghito-sup-dot',
            html: `<div style="width:22px;height:22px;border-radius:6px;background:#D4A574;border:2px solid #081C15;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });
          L.marker([sup.liveLocation!.lat, sup.liveLocation!.lng], { icon })
            .bindTooltip(`سرپرست (وانت سیار): ${sup.fullName}`)
            .addTo(group);
        });
    }
  }, [filteredGardens, layers, heatmapOn, state.contracts, state.visits, state.orders, state.users, state.coverageAreas]);

  const toggleLayer = (key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Details for selected garden drawer
  const selectedOwner = selectedGarden
    ? state.users.find((u) => u.id === selectedGarden.ownerId)
    : undefined;
  const selectedContract = selectedGarden
    ? state.contracts.find((c) => c.gardenId === selectedGarden.id)
    : undefined;
  const selectedPkg = selectedContract
    ? state.packages.find((p) => p.id === selectedContract.packageId)
    : undefined;
  const selectedGardener = selectedContract?.assignedGardenerId
    ? state.users.find((u) => u.id === selectedContract.assignedGardenerId)
    : undefined;
  const selectedSupervisor = selectedContract?.supervisorId
    ? state.users.find((u) => u.id === selectedContract.supervisorId)
    : undefined;
  const selectedLastVisit = selectedGarden
    ? state.visits.find((v) => v.gardenId === selectedGarden.id)
    : undefined;
  const selectedGardenRevenueToman = selectedGarden
    ? state.orders
        .filter((o) => (o.gardenId === selectedGarden.id || o.contractId === selectedContract?.id) && o.status === 'paid')
        .reduce((sum, o) => sum + rialToToman(o.totalAmountRial), 0)
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E0D5] bg-white p-4">
        <div className="flex items-center gap-2.5">
          <MapPin className="h-5 w-5 text-[#1B4332]" />
          <div>
            <h2 className="text-base font-bold text-[#081C15]">نقشه زنده عملیات دزفول</h2>
            <p className="text-xs text-[#5F5B55]">
              نمایش {formatNumberFa(filteredGardens.length)} باغ، باغبانان و سرپرستان در سطح شهر و حومه
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="rounded-lg border border-[#E8E0D5] bg-white px-3 py-1.5 text-xs font-medium"
          >
            <option value="all">همه مناطق دزفول</option>
            {state.coverageAreas.map((a) => (
              <option key={a.id} value={a.nameFa}>
                {a.nameFa}
              </option>
            ))}
          </select>
          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="rounded-lg border border-[#E8E0D5] bg-white px-3 py-1.5 text-xs font-medium"
          >
            <option value="all">همه بسته‌ها</option>
            {state.packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nameFa}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setHeatmapOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              heatmapOn
                ? 'border-[#D97706] bg-amber-50 text-[#B45309]'
                : 'border-[#E8E0D5] text-[#5F5B55] hover:bg-[#FAF6F0]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            نقشه حرارتی تراکم
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Layers Sidebar */}
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-4 space-y-3 lg:col-span-3">
          <div className="flex items-center gap-2 border-b border-[#F0EBE3] pb-2.5 text-sm font-bold text-[#081C15]">
            <Layers className="h-4 w-4 text-[#1B4332]" />
            لایه‌های قابل نمایش (۸ لایه)
          </div>
          <div className="space-y-2">
            {LAYER_LABELS.map((layer) => (
              <label
                key={layer.key}
                className="flex items-center justify-between rounded-lg border border-[#F0EBE3] px-3 py-2 text-xs cursor-pointer hover:bg-[#FAF6F0]"
              >
                <span className="flex items-center gap-2 font-medium text-[#1A1A1A]">
                  <span
                    className="inline-block h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: layer.color }}
                  />
                  {layer.label}
                </span>
                <input
                  type="checkbox"
                  checked={layers[layer.key]}
                  onChange={() => toggleLayer(layer.key)}
                  className="h-4 w-4 accent-[#1B4332]"
                />
              </label>
            ))}
          </div>
          <p className="pt-2 text-[11px] leading-5 text-[#5F5B55]">
            روی هر پین باغ در نقشه کلیک کنید تا جزئیات کامل قرارداد، باغبان و درآمد آن نمایش داده شود.
          </p>
        </div>

        {/* Map Canvas + Slide-in Drawer */}
        <div className="relative overflow-hidden rounded-2xl border border-[#E8E0D5] bg-[#EDE7DC] lg:col-span-9">
          <div ref={mapContainerRef} className="h-[540px] w-full" />

          {selectedGarden && (
            <div className="absolute top-3 left-3 bottom-3 z-[500] w-80 max-w-[90%] overflow-y-auto rounded-2xl border border-[#E8E0D5] bg-white p-5 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#F0EBE3] pb-3">
                <div>
                  <p className="text-xs text-[#40916C] font-semibold">{selectedGarden.region}</p>
                  <h3 className="text-base font-bold text-[#081C15]">{selectedGarden.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGardenId(null)}
                  className="rounded-lg p-1 text-[#5F5B55] hover:bg-[#FAF6F0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">مالک باغ</span>
                  <span className="font-bold text-[#081C15]">{selectedOwner?.fullName || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">شماره تماس</span>
                  <span className="tabular-nums font-medium" dir="ltr">
                    {selectedOwner?.mobile ? toPersianDigits(selectedOwner.mobile) : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">مساحت و درخت</span>
                  <span className="tabular-nums font-medium">
                    {formatNumberFa(selectedGarden.areaM2)} م² · {formatNumberFa(selectedGarden.treeCount)} درخت
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">بسته اشتراک</span>
                  <span className="font-bold text-[#1B4332]">
                    {selectedPkg?.nameFa || 'بدون اشتراک فعال'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">باغبان مسئول</span>
                  <span className="font-medium">{selectedGardener?.fullName || 'تخصیص نیافته'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">سرپرست منطقه</span>
                  <span className="font-medium">{selectedSupervisor?.fullName || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F5B55]">آخرین بازدید</span>
                  <span>
                    {selectedLastVisit ? formatPersianDate(selectedLastVisit.scheduledDate) : 'ثبت نشده'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#F0EBE3] pt-2">
                  <span className="text-[#5F5B55]">کل درآمد از این باغ</span>
                  <span className="font-extrabold text-[#1B4332] tabular-nums">
                    {formatToman(selectedGardenRevenueToman || (selectedContract ? rialToToman(selectedContract.monthlyPriceRial) : 0))}
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#F0EBE3] pt-3">
                <button
                  type="button"
                  onClick={() =>
                    pushToast(
                      `شماره تماس مالک (${selectedOwner?.fullName}): ${selectedOwner?.mobile || 'نامشخص'}`,
                      'info',
                    )
                  }
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#1B4332] py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  اطلاعات تماس مالک
                </button>
                {selectedLastVisit && (
                  <button
                    type="button"
                    onClick={() => {
                      const alt = state.users.find(
                        (u) => u.role === 'gardener' && u.status === 'active' && u.id !== selectedLastVisit.gardenerId,
                      );
                      if (alt) reassignVisit(selectedLastVisit.id, alt.id);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1B4332] py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    تغییر باغبان آخرین بازدید
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
