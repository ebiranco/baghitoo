import React, { useMemo, useState } from 'react';
import {
  CalendarOff,
  CheckCircle2,
  Edit3,
  Eye,
  Plus,
  Search,
  Star,
  Trash2,
  Truck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { GARDENER_SPECIALTY_OPTIONS } from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  formatAbsenceStatusFa,
  formatNumberFa,
  formatPersianDate,
  formatToman,
  toPersianDigits,
} from '../lib/format';
import type { User } from '../types/baghito';

type TeamSubTab = 'supervisors' | 'gardeners' | 'absences';

export const AdminTeamView: React.FC = () => {
  const {
    state,
    createStaffMember,
    updateStaffMember,
    deleteStaffMember,
    reviewAbsence,
  } = useBaghito();

  const [subTab, setSubTab] = useState<TeamSubTab>('supervisors');
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [supervisorFilter, setSupervisorFilter] = useState('all');

  // Modals
  const [editingStaff, setEditingStaff] = useState<Partial<User> | null>(null);
  const [modalRole, setModalRole] = useState<'supervisor' | 'gardener'>('gardener');
  const [viewTeamSupervisor, setViewTeamSupervisor] = useState<User | null>(null);
  const [viewAbsenceStaff, setViewAbsenceStaff] = useState<User | null>(null);

  const supervisors = useMemo(
    () => state.users.filter((u) => u.role === 'supervisor'),
    [state.users],
  );
  const gardeners = useMemo(
    () => state.users.filter((u) => u.role === 'gardener'),
    [state.users],
  );
  const regionOptions = useMemo(
    () => state.coverageAreas.map((c) => c.nameFa),
    [state.coverageAreas],
  );

  const filteredSupervisors = useMemo(
    () =>
      supervisors.filter((s) => {
        const q = search.trim();
        const matchQ = !q || s.fullName.includes(q) || s.mobile.includes(q) || (s.region || '').includes(q);
        const matchReg = regionFilter === 'all' || s.region === regionFilter;
        return matchQ && matchReg;
      }),
    [supervisors, search, regionFilter],
  );

  const filteredGardeners = useMemo(
    () =>
      gardeners.filter((g) => {
        const q = search.trim();
        const matchQ =
          !q ||
          g.fullName.includes(q) ||
          g.mobile.includes(q) ||
          (g.region || '').includes(q) ||
          (g.skills || []).some((sk) => sk.includes(q));
        const matchReg = regionFilter === 'all' || g.region === regionFilter;
        const matchSup = supervisorFilter === 'all' || g.supervisorId === supervisorFilter;
        return matchQ && matchReg && matchSup;
      }),
    [gardeners, search, regionFilter, supervisorFilter],
  );

  const openCreateModal = (role: 'supervisor' | 'gardener') => {
    setModalRole(role);
    setEditingStaff({
      role,
      fullName: '',
      mobile: '',
      city: 'دزفول',
      region: regionOptions[0] || 'بن‌جعفر',
      status: 'active',
      employmentType: 'retired',
      experienceYears: 15,
      monthlySalaryRial: role === 'supervisor' ? 430_000_000 : 250_000_000,
      supervisorId: supervisors[0]?.id || 'u_sup_1',
      hasVan: role === 'supervisor',
      vehicleType: role === 'supervisor' ? 'وانت سرویس باقیتو' : undefined,
      skills: role === 'gardener' ? ['هرس تخصصی', 'چمن‌زنی'] : [],
      bio: '',
    });
  };

  const openEditModal = (staff: User) => {
    setModalRole(staff.role === 'supervisor' ? 'supervisor' : 'gardener');
    setEditingStaff({ ...staff });
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff || !editingStaff.fullName?.trim() || !editingStaff.mobile?.trim()) return;

    if (editingStaff.id) {
      updateStaffMember(editingStaff.id, editingStaff);
    } else {
      createStaffMember({
        fullName: editingStaff.fullName.trim(),
        mobile: editingStaff.mobile.trim(),
        role: modalRole,
        city: editingStaff.city || 'دزفول',
        region: editingStaff.region || 'بن‌جعفر',
        status: editingStaff.status || 'active',
        employmentType: editingStaff.employmentType || 'retired',
        experienceYears: Number(editingStaff.experienceYears || 10),
        monthlySalaryRial: Number(editingStaff.monthlySalaryRial || 250_000_000),
        supervisorId: modalRole === 'gardener' ? editingStaff.supervisorId : undefined,
        hasVan: modalRole === 'supervisor' ? Boolean(editingStaff.hasVan) : false,
        vehicleType: modalRole === 'supervisor' ? editingStaff.vehicleType : undefined,
        skills: modalRole === 'gardener' ? editingStaff.skills || [] : undefined,
        bio: editingStaff.bio?.trim() || '',
        rating: 4.8,
        reviewCount: 0,
        completedVisitsCount: 0,
        contractAccepted: true,
        liveLocation:
          state.coverageAreas.find((a) => a.nameFa === editingStaff.region)?.center || {
            lat: 32.3865,
            lng: 48.4035,
          },
      });
    }
    setEditingStaff(null);
  };

  const toggleSkill = (skill: string) => {
    if (!editingStaff) return;
    const current = editingStaff.skills || [];
    const next = current.includes(skill)
      ? current.filter((s) => s !== skill)
      : [...current, skill];
    setEditingStaff({ ...editingStaff, skills: next });
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-tabs + Add CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('supervisors')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'supervisors'
                ? 'bg-[#1B4332] text-white'
                : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
            }`}
          >
            <Truck className="h-4 w-4" />
            سرپرستان منطقه ({formatNumberFa(supervisors.length)})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gardeners')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'gardeners'
                ? 'bg-[#1B4332] text-white'
                : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
            }`}
          >
            <Users className="h-4 w-4" />
            باغبانان ({formatNumberFa(gardeners.length)})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('absences')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'absences'
                ? 'bg-[#1B4332] text-white'
                : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
            }`}
          >
            <CalendarOff className="h-4 w-4" />
            گزارش مرخصی و غیبت‌ها ({formatNumberFa(state.absences.length)})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateModal('supervisor')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332] px-3.5 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
          >
            <Plus className="h-3.5 w-3.5" />
            سرپرست جدید
          </button>
          <button
            type="button"
            onClick={() => openCreateModal('gardener')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
          >
            <Plus className="h-3.5 w-3.5" />
            افزودن باغبان جدید
          </button>
        </div>
      </div>

      {/* Filters Row */}
      {subTab !== 'absences' && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8E0D5] bg-white p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A847B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام، موبایل، منطقه یا تخصص..."
              className="w-full rounded-lg border border-[#E8E0D5] bg-[#FAF6F0]/60 py-2 pr-9 pl-3 text-sm outline-none focus:border-[#40916C]"
            />
          </div>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="rounded-lg border border-[#E8E0D5] bg-white px-3 py-2 text-xs font-medium text-[#1A1A1A]"
          >
            <option value="all">همه مناطق دزفول</option>
            {regionOptions.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
          {subTab === 'gardeners' && (
            <select
              value={supervisorFilter}
              onChange={(e) => setSupervisorFilter(e.target.value)}
              className="rounded-lg border border-[#E8E0D5] bg-white px-3 py-2 text-xs font-medium text-[#1A1A1A]"
            >
              <option value="all">همه سرپرستان</option>
              {supervisors.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  تیم {sup.fullName}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Sub-Tab 1: Supervisors */}
      {subTab === 'supervisors' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSupervisors.map((sup) => {
            const teamMembers = gardeners.filter((g) => g.supervisorId === sup.id);
            const activeCount = teamMembers.filter((g) => g.status === 'active').length;
            return (
              <div
                key={sup.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E8E0D5] bg-white p-5 space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={sup.avatarUrl}
                        alt={sup.fullName}
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 rounded-full border border-[#E8E0D5] object-cover"
                      />
                      <div>
                        <h3 className="text-base font-bold text-[#081C15]">{sup.fullName}</h3>
                        <p className="text-xs text-[#5F5B55] tabular-nums">{toPersianDigits(sup.mobile)}</p>
                      </div>
                    </div>
                    <span className="rounded bg-[#E8F3ED] px-2 py-0.5 text-[11px] font-bold text-[#1B4332]">
                      {sup.region}
                    </span>
                  </div>

                  <p className="text-xs text-[#4A4640] leading-relaxed">{sup.vehicleType || 'وانت تجهیزات باقیتو'}</p>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAF6F0] p-3 text-center text-xs">
                    <div>
                      <p className="text-[11px] text-[#5F5B55]">باغبان فعال</p>
                      <p className="mt-0.5 font-extrabold text-[#1B4332] tabular-nums">
                        {formatNumberFa(activeCount)} نفر
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F5B55]">امتیاز تیم</p>
                      <p className="mt-0.5 font-extrabold text-[#8C5E14] tabular-nums">
                        {toPersianDigits(sup.rating || 4.8)} ★
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F5B55]">سابقه</p>
                      <p className="mt-0.5 font-extrabold text-[#081C15] tabular-nums">
                        {formatNumberFa(sup.experienceYears || 20)} سال
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EBE3] pt-3">
                  <button
                    type="button"
                    onClick={() => setViewTeamSupervisor(sup)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    مشاهده تیم ({formatNumberFa(teamMembers.length)})
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(sup)}
                      className="rounded-lg border border-[#E8E0D5] p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0] hover:text-[#1B4332]"
                      title="ویرایش سرپرست"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteStaffMember(sup.id)}
                      className="rounded-lg border border-red-200 p-1.5 text-[#C1121F] hover:bg-red-50"
                      title="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sub-Tab 2: Gardeners (40+ table) */}
      {subTab === 'gardeners' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                <th className="p-4">باغبان</th>
                <th className="p-4">منطقه و سرپرست</th>
                <th className="p-4">تخصص‌ها</th>
                <th className="p-4">نوع همکاری / سابقه</th>
                <th className="p-4">امتیاز و بازدید</th>
                <th className="p-4">وضعیت</th>
                <th className="p-4 text-left">اقدام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EBE3]">
              {filteredGardeners.map((g) => {
                const sup = supervisors.find((s) => s.id === g.supervisorId);
                const absenceCount = state.absences.filter((a) => a.userId === g.id).length;
                return (
                  <tr key={g.id} className="hover:bg-[#FAF6F0]/60">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={g.avatarUrl}
                          alt={g.fullName}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 rounded-full border border-[#E8E0D5] object-cover"
                        />
                        <div>
                          <p className="font-bold text-[#081C15]">{g.fullName}</p>
                          <p className="text-xs text-[#5F5B55] tabular-nums">{toPersianDigits(g.mobile)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs">
                      <p className="font-semibold text-[#1B4332]">{g.region || 'دزفول'}</p>
                      <p className="text-[#5F5B55]">سرپرست: {sup?.fullName || 'تعیین‌نشده'}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {(g.skills || []).slice(0, 3).map((sk) => (
                          <span
                            key={sk}
                            className="rounded bg-[#FAF6F0] px-2 py-0.5 text-[11px] font-medium text-[#4A4640] border border-[#E8E0D5]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-xs text-[#5F5B55]">
                      <p className="font-semibold text-[#081C15]">
                        {g.employmentType === 'active_staff' ? 'نیروی قراردادی' : 'بازنشسته شهرداری'}
                      </p>
                      <p className="tabular-nums">{formatNumberFa(g.experienceYears || 15)} سال سابقه</p>
                    </td>
                    <td className="p-4 text-xs tabular-nums">
                      <p className="inline-flex items-center gap-1 font-bold text-[#8C5E14]">
                        <Star className="h-3.5 w-3.5 fill-[#D4A574] text-[#D4A574]" />
                        {toPersianDigits(g.rating || 4.8)}
                      </p>
                      <p className="text-[#5F5B55]">{formatNumberFa(g.completedVisitsCount || 45)} بازدید</p>
                    </td>
                    <td className="p-4 text-xs">
                      <span
                        className={`rounded px-2 py-1 font-bold ${
                          g.status === 'active'
                            ? 'bg-[#E8F3ED] text-[#1B4332]'
                            : g.status === 'pending_approval'
                              ? 'bg-[#F6EDE3] text-[#8C5E14]'
                              : 'bg-red-50 text-[#C1121F]'
                        }`}
                      >
                        {g.status === 'active'
                          ? 'فعال'
                          : g.status === 'pending_approval'
                            ? 'در انتظار تأیید'
                            : 'تعلیق‌شده'}
                      </span>
                    </td>
                    <td className="p-4 text-left">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewAbsenceStaff(g)}
                          className="rounded-lg border border-[#E8E0D5] px-2.5 py-1.5 text-[11px] font-medium text-[#5F5B55] hover:bg-[#FAF6F0]"
                          title="سابقه غیبت"
                        >
                          غیبت ({formatNumberFa(absenceCount)})
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(g)}
                          className="rounded-lg border border-[#E8E0D5] p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0] hover:text-[#1B4332]"
                          title="ویرایش"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStaffMember(g.id)}
                          className="rounded-lg border border-red-200 p-1.5 text-[#C1121F] hover:bg-red-50"
                          title="حذف"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Sub-Tab 3: Team Absences Log */}
      {subTab === 'absences' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                <th className="p-4">همکار</th>
                <th className="p-4">تاریخ غیبت</th>
                <th className="p-4">دلیل و توضیح</th>
                <th className="p-4">بازدیدهای متأثر</th>
                <th className="p-4">وضعیت</th>
                <th className="p-4 text-left">اقدام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EBE3]">
              {state.absences.map((ab) => {
                const staff = state.users.find((u) => u.id === ab.userId);
                const st = formatAbsenceStatusFa(ab.status);
                return (
                  <tr key={ab.id} className="hover:bg-[#FAF6F0]/60">
                    <td className="p-4">
                      <p className="font-bold text-[#081C15]">{staff?.fullName || 'باغبان'}</p>
                      <p className="text-xs text-[#5F5B55]">
                        {ab.userRole === 'supervisor' ? 'سرپرست منطقه' : 'باغبان'} · {staff?.region || 'دزفول'}
                      </p>
                    </td>
                    <td className="p-4 tabular-nums">{formatPersianDate(ab.date)}</td>
                    <td className="p-4 text-xs text-[#4A4640]">
                      <span className="font-bold text-[#081C15]">{ab.reason}</span>
                      {ab.isEmergency && (
                        <span className="mr-2 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-[#C1121F]">
                          اضطراری
                        </span>
                      )}
                      {ab.note && <p className="mt-1 text-[#5F5B55]">{ab.note}</p>}
                    </td>
                    <td className="p-4 tabular-nums text-xs">
                      {formatNumberFa((ab.affectedVisitIds || []).length)} بازدید
                    </td>
                    <td className={`p-4 text-xs font-bold ${st.colorClass}`}>{st.label}</td>
                    <td className="p-4 text-left">
                      {ab.status === 'reported' ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => reviewAbsence(ab.id, 'approved')}
                            className="rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            تأیید مرخصی
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewAbsence(ab.id, 'rejected')}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-[#C1121F]"
                          >
                            رد
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-[#5F5B55]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2D6A4F]" />
                          بررسی شده
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal 1: Add/Edit Supervisor or Gardener */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-3">
              <h3 className="text-base font-bold text-[#081C15]">
                {editingStaff.id
                  ? `ویرایش اطلاعات ${modalRole === 'supervisor' ? 'سرپرست' : 'باغبان'}`
                  : `افزودن ${modalRole === 'supervisor' ? 'سرپرست' : 'باغبان'} جدید`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">نام و نام خانوادگی *</label>
                  <input
                    type="text"
                    required
                    value={editingStaff.fullName || ''}
                    onChange={(e) => setEditingStaff({ ...editingStaff, fullName: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">شماره موبایل *</label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={editingStaff.mobile || ''}
                    onChange={(e) => setEditingStaff({ ...editingStaff, mobile: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">منطقه دزفول</label>
                  <select
                    value={editingStaff.region || ''}
                    onChange={(e) => setEditingStaff({ ...editingStaff, region: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2"
                  >
                    {regionOptions.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>

                {modalRole === 'gardener' ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">سرپرست مستقیم</label>
                    <select
                      value={editingStaff.supervisorId || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, supervisorId: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2"
                    >
                      {supervisors.map((sup) => (
                        <option key={sup.id} value={sup.id}>
                          {sup.fullName} ({sup.region})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">نوع خودرو / وانت</label>
                    <input
                      type="text"
                      value={editingStaff.vehicleType || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, vehicleType: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">نوع همکاری</label>
                  <select
                    value={editingStaff.employmentType || 'retired'}
                    onChange={(e) =>
                      setEditingStaff({
                        ...editingStaff,
                        employmentType: e.target.value as 'retired' | 'active_staff',
                      })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2"
                  >
                    <option value="retired">بازنشسته شهرداری</option>
                    <option value="active_staff">نیروی فعال قراردادی</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">سابقه کار (سال)</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={editingStaff.experienceYears || 10}
                    onChange={(e) =>
                      setEditingStaff({ ...editingStaff, experienceYears: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 tabular-nums"
                  />
                </div>
              </div>

              {modalRole === 'gardener' && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#5F5B55]">تخصص‌های باغبانی (۱۵ مورد)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {GARDENER_SPECIALTY_OPTIONS.map((sk) => {
                      const selected = (editingStaff.skills || []).includes(sk);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => toggleSkill(sk)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[#1B4332] bg-[#1B4332] text-white'
                              : 'border-[#E8E0D5] bg-[#FAF6F0] text-[#5F5B55]'
                          }`}
                        >
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">توضیحات و سوابق</label>
                <textarea
                  rows={2}
                  value={editingStaff.bio || ''}
                  onChange={(e) => setEditingStaff({ ...editingStaff, bio: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                >
                  ذخیره اطلاعات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Supervisor Team View */}
      {viewTeamSupervisor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#081C15]">
                  تیم تحت سرپرستی {viewTeamSupervisor.fullName}
                </h3>
                <p className="text-xs text-[#5F5B55]">
                  منطقه {viewTeamSupervisor.region} · {viewTeamSupervisor.vehicleType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewTeamSupervisor(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="divide-y divide-[#F0EBE3]">
              {gardeners
                .filter((g) => g.supervisorId === viewTeamSupervisor.id)
                .map((member) => (
                  <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <img
                        src={member.avatarUrl}
                        alt={member.fullName}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-full border border-[#E8E0D5]"
                      />
                      <div>
                        <p className="font-bold text-[#081C15]">{member.fullName}</p>
                        <p className="text-xs text-[#5F5B55]">
                          {(member.skills || []).join('، ')}
                        </p>
                      </div>
                    </div>
                    <div className="text-left text-xs tabular-nums">
                      <p className="font-bold text-[#8C5E14]">{toPersianDigits(member.rating || 4.8)} ★</p>
                      <p className="text-[#5F5B55]">
                        {formatNumberFa(member.completedVisitsCount || 40)} بازدید · حقوق{' '}
                        {formatToman(Math.round((member.monthlySalaryRial || 250_000_000) / 10))}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Gardener Absence History */}
      {viewAbsenceStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-3">
              <h3 className="text-base font-bold text-[#081C15]">
                سابقه مرخصی و غیبت: {viewAbsenceStaff.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setViewAbsenceStaff(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {state.absences.filter((a) => a.userId === viewAbsenceStaff.id).length === 0 ? (
              <p className="py-6 text-center text-sm text-[#5F5B55]">
                هیچ غیبت یا مرخصی برای این همکار ثبت نشده است.
              </p>
            ) : (
              <div className="divide-y divide-[#F0EBE3] text-sm">
                {state.absences
                  .filter((a) => a.userId === viewAbsenceStaff.id)
                  .map((ab) => {
                    const st = formatAbsenceStatusFa(ab.status);
                    return (
                      <div key={ab.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#081C15]">
                            {ab.reason} — {formatPersianDate(ab.date)}
                          </p>
                          {ab.note && <p className="text-xs text-[#5F5B55] mt-0.5">{ab.note}</p>}
                        </div>
                        <span className={`text-xs font-bold ${st.colorClass}`}>{st.label}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
