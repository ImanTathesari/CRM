import {
  useState,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import {
  reportsApi,
  organizationTypeApi,
  provinceApi,
  userApi,
  leadSourceApi,
  currentSoftwareApi,
  crmStatusApi,
  lossReasonApi,
  departmentApi,
} from '@/services/api';
import type {
  PagedResult,
  MarketingReportRowDto, MarketingReportQueryRequest,
  CallFollowUpRowDto, CallFollowUpReportQueryRequest,
  EmployeePerformanceRowDto, EmployeePerformanceQueryRequest,
  CustomerStatusRowDto, CustomerStatusReportQueryRequest,
  DemoMeetingRowDto, DemoMeetingReportQueryRequest,
} from '@/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { toast } from 'sonner';
import {
  formatJalaliDate,
  formatJalaliDateTime,
} from '@/lib/date';
import {
  RefreshCw,
  Download,
  Search,
  FileSpreadsheet,
  Inbox,
  Phone,
  Users,
  Target,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type TabKey =
  | 'marketing'
  | 'calls'
  | 'performance'
  | 'status'
  | 'demoMeetings';

type Option = { id: string; name: string };

const TAB_LABELS: Record<TabKey, { label: string; icon: any }> = {
  marketing: { label: 'گزارش جامع بازاریابی', icon: FileSpreadsheet },
  calls: { label: 'تماس‌ها و پیگیری‌ها', icon: Phone },
  performance: { label: 'عملکرد کارشناسان', icon: Users },
  status: { label: 'وضعیت مشتریان و دلایل شکست', icon: Target },
  demoMeetings: { label: 'جلسات دمو', icon: Calendar },
};

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info';

function statusBadge(name: string): BadgeVariant {
  const n = (name || '').toString();
  if (n.includes('موفق')) return 'success';
  if (n.includes('ناموفق')) return 'destructive';
  if (n.includes('پیگیری') || n.includes('در حال')) return 'warning';
  if (n.includes('ثبت') || n.includes('ثبت‌شده')) return 'secondary';
  if (n.includes('دمو')) return 'default';
  return 'secondary';
}

function activityBadge(type: string): BadgeVariant {
  const t = (type || '').toString();
  if (t.includes('تماس')) return 'info';
  if (t.includes('پیگیری')) return 'success';
  return 'secondary';
}

function completionBadge(status: string): BadgeVariant {
  const s = (status || '').toString();
  if (s.includes('انجام')) return 'success';
  if (s.includes('باز') || s.includes(' Open')) return 'warning';
  if (s.includes('لغو')) return 'destructive';
  return 'secondary';
}

function demoStatusBadge(status: string): BadgeVariant {
  const s = (status || '').toString();
  if (s.includes('انجام') || s.includes('Completed')) return 'success';
  if (s.includes('برنامه') || s.includes('Scheduled')) return 'info';
  if (s.includes('عدم') || s.includes('NoShow')) return 'destructive';
  if (s.includes('لغو') || s.includes('Cancelled')) return 'secondary';
  return 'secondary';
}

function conversionBadge(rate: number): BadgeVariant {
  if (rate >= 50) return 'success';
  if (rate >= 20) return 'warning';
  return 'destructive';
}

type ReportFilters = {
  // Marketing
  orgName?: string;
  orgTypeId?: string;
  provinceId?: string;
  createdByUserId?: string;
  assignedUserId?: string;
  currentSoftwareId?: string;
  statusId?: string;
  leadSourceId?: string;
  firstContactFrom?: string;
  firstContactTo?: string;
  followUpFrom?: string;
  followUpTo?: string;
  demoFrom?: string;
  demoTo?: string;
  // Calls & follow-ups
  customerName?: string;
  callsUserId?: string;
  activityType?: string;
  followUpResultId?: string;
  callsFrom?: string;
  callsTo?: string;
  // Performance
  employeeName?: string;
  departmentId?: string;
  // Customer status
  statusCustomerName?: string;
  statusOrgTypeId?: string;
  statusProvinceId?: string;
  statusLeadSourceId?: string;
  specialistId?: string;
  statusStatusId?: string;
  lossReasonId?: string;
  statusChangeFrom?: string;
  statusChangeTo?: string;
  // Demo meetings
  demoCustomerName?: string;
  demoRepresentative?: string;
  presenterUserId?: string;
  demoStatus?: string;
  demoResult?: string;
  meetingFrom?: string;
  meetingTo?: string;
};

const EMPTY_PAGE: PagedResult<any> = { items: [], totalCount: 0, page: 1, pageSize: 20 };

/** Spacious filter field wrapper: never overlaps, always shrinks safely. */
function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/** Labeled date range pair: two side-by-side date inputs with clear labels. */
function DateRange({
  label,
  fromKey,
  toKey,
  filters,
  setFilter,
}: {
  label: string;
  fromKey: keyof ReportFilters;
  toKey: keyof ReportFilters;
  filters: ReportFilters;
  setFilter: (key: keyof ReportFilters, value: string | undefined) => void;
}) {
  return (
    <div className="min-w-0 space-y-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
      <div className="space-y-1.5 min-w-0">
        <Label>{label} از</Label>
        <Input
          type="date"
          dir="ltr"
          value={filters[fromKey] || ''}
          onChange={(e) => setFilter(fromKey, e.target.value || undefined)}
          className="w-full min-w-0"
        />
      </div>
      <div className="space-y-1.5 min-w-0">
        <Label>{label} تا</Label>
        <Input
          type="date"
          dir="ltr"
          value={filters[toKey] || ''}
          onChange={(e) => setFilter(toKey, e.target.value || undefined)}
          className="w-full min-w-0"
        />
      </div>
    </div>
  );
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState<TabKey>('marketing');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterVersion, setFilterVersion] = useState(0);
  const [filters, setFilters] = useState<ReportFilters>({});

  // Lookups
  const [organizationTypes, setOrganizationTypes] = useState<Option[]>([]);
  const [provinces, setProvinces] = useState<Option[]>([]);
  const [users, setUsers] = useState<Option[]>([]);
  const [leadSources, setLeadSources] = useState<Option[]>([]);
  const [softwares, setSoftwares] = useState<Option[]>([]);
  const [statuses, setStatuses] = useState<Option[]>([]);
  const [lossReasons, setLossReasons] = useState<Option[]>([]);
  const [departments, setDepartments] = useState<Option[]>([]);

  // Results
  const [marketing, setMarketing] = useState<PagedResult<MarketingReportRowDto>>(EMPTY_PAGE);
  const [calls, setCalls] = useState<PagedResult<CallFollowUpRowDto>>(EMPTY_PAGE);
  const [performance, setPerformance] = useState<PagedResult<EmployeePerformanceRowDto>>(EMPTY_PAGE);
  const [statusRep, setStatusRep] = useState<PagedResult<CustomerStatusRowDto>>(EMPTY_PAGE);
  const [demoMeetings, setDemoMeetings] = useState<PagedResult<DemoMeetingRowDto>>(EMPTY_PAGE);

  const setFilter = useCallback((key: keyof ReportFilters, value: string | undefined) => {
    setFilters((prev) => {
      if (value === undefined || value === '') {
        const { [key]: _rest, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: value };
    });
    setFilterVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      organizationTypeApi.list(),
      provinceApi.list(),
      userApi.list(),
      leadSourceApi.list(),
      currentSoftwareApi.list(),
      crmStatusApi.list(),
      lossReasonApi.list(),
      departmentApi.list(),
    ]).then(([ot, pv, us, ls, cs, st, lr, dp]) => {
      if (cancelled) return;
      setOrganizationTypes(ot.data.map((o) => ({ id: o.id, name: o.name })));
      setProvinces(pv.data.map((o) => ({ id: o.id, name: o.name })));
      setUsers(us.data.map((o) => ({ id: o.id, name: o.username })));
      setLeadSources(ls.data.map((o) => ({ id: o.id, name: o.name })));
      setSoftwares(cs.data.map((o) => ({ id: o.id, name: o.name })));
      setStatuses(st.data.map((o) => ({ id: o.id, name: o.name })));
      setLossReasons(lr.data.map((o) => ({ id: o.id, name: o.name })));
      setDepartments(dp.data.map((o) => ({ id: o.id, name: o.name })));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const common = { page, pageSize };
      switch (activeTab) {
        case 'marketing': {
          const params: MarketingReportQueryRequest = {
            ...common,
            organizationName: filters.orgName,
            organizationTypeId: filters.orgTypeId,
            provinceId: filters.provinceId,
            createdByUserId: filters.createdByUserId,
            assignedUserId: filters.assignedUserId,
            currentSoftwareId: filters.currentSoftwareId,
            statusId: filters.statusId,
            leadSourceId: filters.leadSourceId,
            firstContactAtFrom: filters.firstContactFrom,
            firstContactAtTo: filters.firstContactTo,
            followUpAtFrom: filters.followUpFrom,
            followUpAtTo: filters.followUpTo,
            demoMeetingAtFrom: filters.demoFrom,
            demoMeetingAtTo: filters.demoTo,
          };
          const res = await reportsApi.listMarketing(params);
          setMarketing(res.data);
          break;
        }
        case 'calls': {
          const params: CallFollowUpReportQueryRequest = {
            ...common,
            customerName: filters.customerName,
            userId: filters.callsUserId,
            activityType: filters.activityType,
            followUpResultId: filters.followUpResultId,
            activityAtFrom: filters.callsFrom,
            activityAtTo: filters.callsTo,
          };
          const res = await reportsApi.listCalls(params);
          setCalls(res.data);
          break;
        }
        case 'performance': {
          const params: EmployeePerformanceQueryRequest = {
            ...common,
            employeeName: filters.employeeName,
            departmentId: filters.departmentId,
          };
          const res = await reportsApi.listPerformance(params);
          setPerformance(res.data);
          break;
        }
        case 'status': {
          const params: CustomerStatusReportQueryRequest = {
            ...common,
            customerName: filters.statusCustomerName,
            organizationTypeId: filters.statusOrgTypeId,
            provinceId: filters.statusProvinceId,
            leadSourceId: filters.statusLeadSourceId,
            specialistId: filters.specialistId,
            statusId: filters.statusStatusId,
            lossReasonId: filters.lossReasonId,
            lastStatusChangeAtFrom: filters.statusChangeFrom,
            lastStatusChangeAtTo: filters.statusChangeTo,
          };
          const res = await reportsApi.listStatus(params);
          setStatusRep(res.data);
          break;
        }
        case 'demoMeetings': {
          const params: DemoMeetingReportQueryRequest = {
            ...common,
            customerName: filters.demoCustomerName,
            representative: filters.demoRepresentative,
            presenterUserId: filters.presenterUserId,
            status: filters.demoStatus,
            result: filters.demoResult,
            meetingAtFrom: filters.meetingFrom,
            meetingAtTo: filters.meetingTo,
          };
          const res = await reportsApi.listDemoMeetings(params);
          setDemoMeetings(res.data);
          break;
        }
      }
    } catch (error: any) {
      toast.error('خطا در بارگذاری گزارش');
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, pageSize, filterVersion, filters]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const current = useMemo<PagedResult<any>>(() => {
    switch (activeTab) {
      case 'marketing': return marketing;
      case 'calls': return calls;
      case 'performance': return performance;
      case 'status': return statusRep;
      case 'demoMeetings': return demoMeetings;
    }
    return marketing;
  }, [activeTab, marketing, calls, performance, statusRep, demoMeetings]);

  const totalPages = Math.max(1, Math.ceil(current.totalCount / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);

  const handleExport = useCallback(async () => {
    setExporting(activeTab);
    try {
      const common = { page: 1, pageSize: 10000 };
      switch (activeTab) {
        case 'marketing':
          await reportsApi.exportMarketing({ ...common, organizationName: filters.orgName, organizationTypeId: filters.orgTypeId, provinceId: filters.provinceId, createdByUserId: filters.createdByUserId, assignedUserId: filters.assignedUserId, currentSoftwareId: filters.currentSoftwareId, statusId: filters.statusId, leadSourceId: filters.leadSourceId, firstContactAtFrom: filters.firstContactFrom, firstContactAtTo: filters.firstContactTo, followUpAtFrom: filters.followUpFrom, followUpAtTo: filters.followUpTo, demoMeetingAtFrom: filters.demoFrom, demoMeetingAtTo: filters.demoTo });
          break;
        case 'calls':
          await reportsApi.exportCalls({ ...common, customerName: filters.customerName, userId: filters.callsUserId, activityType: filters.activityType, followUpResultId: filters.followUpResultId, activityAtFrom: filters.callsFrom, activityAtTo: filters.callsTo });
          break;
        case 'performance':
          await reportsApi.exportPerformance({ ...common, employeeName: filters.employeeName, departmentId: filters.departmentId });
          break;
        case 'status':
          await reportsApi.exportStatus({ ...common, customerName: filters.statusCustomerName, organizationTypeId: filters.statusOrgTypeId, provinceId: filters.statusProvinceId, leadSourceId: filters.statusLeadSourceId, specialistId: filters.specialistId, statusId: filters.statusStatusId, lossReasonId: filters.lossReasonId, lastStatusChangeAtFrom: filters.statusChangeFrom, lastStatusChangeAtTo: filters.statusChangeTo });
          break;
        case 'demoMeetings':
          await reportsApi.exportDemoMeetings({ ...common, customerName: filters.demoCustomerName, representative: filters.demoRepresentative, presenterUserId: filters.presenterUserId, status: filters.demoStatus, result: filters.demoResult, meetingAtFrom: filters.meetingFrom, meetingAtTo: filters.meetingTo });
          break;
      }
    } catch (error: any) {
      toast.error('خطا در خروجی اکسل');
    } finally {
      setExporting(null);
    }
  }, [activeTab, filters]);

  const clearFilters = useCallback(() => {
    setFilters({});
    setFilterVersion((v) => v + 1);
    setPage(1);
  }, []);

  const renderSelect = (label: string, key: keyof ReportFilters, options: Option[], placeholder: string) => (
    <FilterField label={label}>
      <Select value={filters[key] || ''} onValueChange={(v) => setFilter(key, v || undefined)}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">همه</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FilterField>
  );

  const renderSearch = (key: keyof ReportFilters, placeholder: string) => (
    <FilterField label="جستجو">
      <div className="relative">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder={placeholder}
          value={filters[key] || ''}
          onChange={(e) => setFilter(key, e.target.value || undefined)}
          className="w-full pr-9"
        />
      </div>
    </FilterField>
  );

  const emptyState = (title: string, desc: string) => (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-800">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{desc}</p>
    </div>
  );

  const headerActions = (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="outline" onClick={loadReport} disabled={loading}>
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        بروزرسانی
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={handleExport}
        disabled={loading || exporting === activeTab}
      >
        {exporting === activeTab ? (
          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        <span className="ml-1.5 hidden sm:inline">خروجی اکسل</span>
      </Button>
      <Button size="sm" variant="outline" onClick={clearFilters}>
        پاک کردن فیلترها
      </Button>
    </div>
  );

  const paginationBar = () => {
    const from = current.totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const to = Math.min(safePage * pageSize, current.totalCount);
    return (
      <div className="px-5 py-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="text-[12px] text-slate-500 tabular-nums">
          نمایش {from} تا {to} از {current.totalCount} رکورد
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={safePage <= 1 || loading}
              onClick={() => setPage(safePage - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              قبلی
            </Button>
            <span className="text-[12px] text-slate-600 tabular-nums">
              صفحه {safePage} از {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={safePage >= totalPages || loading}
              onClick={() => setPage(safePage + 1)}
            >
              بعدی
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Label className="mb-0 text-[11px]">تعداد در هر صفحه</Label>
            <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
              <SelectTrigger className="w-20">
                <SelectValue>{pageSize}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">۲۰</SelectItem>
                <SelectItem value="50">۵۰</SelectItem>
                <SelectItem value="100">۱۰۰</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              گزارش‌ها
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {current.totalCount} ردیف
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            گزارش‌های تحلیلی با کوئری بهینه و خروجی اکسل با فیلترهای فعال
          </p>
        </div>
        <div className="flex items-center gap-2">{headerActions}</div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue={activeTab} onValueChange={(v) => setActiveTab(v as TabKey)}>
        <TabsList>
          {Object.entries(TAB_LABELS).map(([key, tab]) => (
            <TabsTrigger key={key} value={key as TabKey}>
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ================= 1. MARKETING ================= */}
        <TabsContent value="marketing" className="mt-4">
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="bg-slate-50/75 border-b border-slate-200/80 px-4 py-3">
              {/* Main filters: spacious responsive grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
                {renderSearch('orgName', 'سازمان، کد، کارشناس ثبت‌کننده...')}
                {renderSelect('نوع سازمان', 'orgTypeId', organizationTypes, 'نوع سازمان')}
                {renderSelect('استان', 'provinceId', provinces, 'استان')}
                {renderSelect('کارمند ثبت‌کننده', 'createdByUserId', users, 'کارمند ثبت‌کننده')}
                {renderSelect('کارمند پیگیری‌کننده', 'assignedUserId', users, 'کارمند پیگیری')}
                {renderSelect('نرم‌افزار فعلی', 'currentSoftwareId', softwares, 'نرم‌افزار')}
                {renderSelect('وضعیت', 'statusId', statuses, 'وضعیت')}
                {renderSelect('منبع سرنخ', 'leadSourceId', leadSources, 'منبع سرنخ')}
              </div>

              {/* Date-range filters: clean labeled pairs */}
              <div className="grid gap-4 sm:grid-cols-3 mt-4 border-t border-slate-200/80 pt-4">
                <DateRange
                  label="تاریخ اولین تماس"
                  fromKey="firstContactFrom"
                  toKey="firstContactTo"
                  filters={filters}
                  setFilter={setFilter}
                />
                <DateRange
                  label="تاریخ پیگیری"
                  fromKey="followUpFrom"
                  toKey="followUpTo"
                  filters={filters}
                  setFilter={setFilter}
                />
                <DateRange
                  label="تاریخ جلسه دمو"
                  fromKey="demoFrom"
                  toKey="demoTo"
                  filters={filters}
                  setFilter={setFilter}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>کارمند ثبت‌کننده</TableHead>
                    <TableHead>عنوان</TableHead>
                    <TableHead>نوع سازمان</TableHead>
                    <TableHead className="w-48">سایت</TableHead>
                    <TableHead>استان</TableHead>
                    <TableHead className="w-56">آدرس</TableHead>
                    <TableHead className="w-40 tabular-nums dir-ltr">تلفن</TableHead>
                    <TableHead>نماینده شرکت</TableHead>
                    <TableHead className="w-24 tabular-nums">تعداد کارشناسان</TableHead>
                    <TableHead className="w-40">حجم دیتا</TableHead>
                    <TableHead>نرم‌افزار فعلی</TableHead>
                    <TableHead>کارمند پیگیری‌کننده</TableHead>
                    <TableHead className="w-48 tabular-nums">تاریخ اولین تماس</TableHead>
                    <TableHead className="w-48 tabular-nums">زمان پیگیری اول</TableHead>
                    <TableHead>نتیجه پیگیری اول</TableHead>
                    <TableHead className="w-48 tabular-nums">زمان پیگیری دوم</TableHead>
                    <TableHead>نتیجه پیگیری دوم</TableHead>
                    <TableHead>وضعیت</TableHead>
                    <TableHead className="w-48 tabular-nums">زمان جلسه دمو</TableHead>
                    <TableHead className="w-40">توضیحات وضعیت</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && current.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={20} className="py-14 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                          <span className="text-xs">در حال بارگذاری گزارش...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : current.items.length > 0 ? (
                    current.items.map((item) => (
                      <TableRow key={`${item.organizationName}-${item.firstContactAt}-${item.statusName}`}>
                        <TableCell className="text-slate-700">{item.createdByUserName || '-'}</TableCell>
                        <TableCell className="font-medium text-slate-900">{item.organizationName}</TableCell>
                        <TableCell className="text-slate-600">{item.organizationTypeName}</TableCell>
                        <TableCell dir="ltr" className="text-slate-600 font-mono text-[11px] tabular-nums">
                          {item.website || '-'}
                        </TableCell>
                        <TableCell className="text-slate-600">{item.provinceName}</TableCell>
                        <TableCell className="text-slate-600">{item.address || '-'}</TableCell>
                        <TableCell dir="ltr" className="text-slate-600 font-mono text-[11px] tabular-nums">
                          {item.phone || '-'}
                        </TableCell>
                        <TableCell className="text-slate-600">{item.agentFullName || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-700">{item.expertCount}</TableCell>
                        <TableCell className="text-slate-600">{item.dataVolume || '-'}</TableCell>
                        <TableCell className="text-slate-600">{item.currentSoftwareName || '-'}</TableCell>
                        <TableCell className="text-slate-600">{item.assignedUserName || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDate(item.firstContactAt)}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDate(item.firstFollowUpAt)}</TableCell>
                        <TableCell className="text-slate-600">{item.firstFollowUpResult || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDate(item.secondFollowUpAt)}</TableCell>
                        <TableCell className="text-slate-600">{item.secondFollowUpResult || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={statusBadge(item.statusName)} className="whitespace-nowrap">
                            {item.statusName}
                          </Badge>
                        </TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDate(item.demoMeetingAt)}</TableCell>
                        <TableCell className="text-slate-600 text-[11px]">{item.statusDescription || '-'}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={20} className="py-16 text-center">
                        {emptyState('هیچ سرنخی یافت نشد', 'فیلترها را تغییر دهید یا داده‌ای برای این بازه وجود ندارد.')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {paginationBar()}
          </div>
        </TabsContent>

        {/* ================= 2. CALLS ================= */}
        <TabsContent value="calls" className="mt-4">
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="bg-slate-50/75 border-b border-slate-200/80 px-4 py-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
                {renderSearch('customerName', 'مشتری / سازمان...')}
                {renderSelect('کارمند مسئول', 'callsUserId', users, 'کارمند')}
                <FilterField label="نوع فعالیت">
                  <Select value={filters.activityType || ''} onValueChange={(v) => setFilter('activityType', v || undefined)}>
                    <SelectTrigger>
                      <SelectValue placeholder="همه فعالیت‌ها" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه</SelectItem>
                      <SelectItem value="تماس">تماس</SelectItem>
                      <SelectItem value="پیگیری">پیگیری</SelectItem>
                    </SelectContent>
                  </Select>
                </FilterField>
                {renderSelect('نتیجه پیگیری', 'followUpResultId', leadSources, 'نتیجه')}
                <DateRange
                  label="تاریخ فعالیت"
                  fromKey="callsFrom"
                  toKey="callsTo"
                  filters={filters}
                  setFilter={setFilter}
                />
                <div className="min-w-0 space-y-1.5"></div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>مشتری</TableHead>
                    <TableHead>نوع سازمان</TableHead>
                    <TableHead>نوع فعالیت</TableHead>
                    <TableHead>کارمند مسئول</TableHead>
                    <TableHead className="w-48 tabular-nums">زمان برنامه‌ریزی‌شده</TableHead>
                    <TableHead className="w-48 tabular-nums">زمان انجام</TableHead>
                    <TableHead>نتیجه</TableHead>
                    <TableHead>وضعیت انجام</TableHead>
                    <TableHead className="w-40">توضیحات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && current.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="py-14 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                          <span className="text-xs">در حال بارگذاری گزارش...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : current.items.length > 0 ? (
                    current.items.map((item) => (
                      <TableRow key={`${item.customerName}-${item.activityType}-${item.activityAt}`}>
                        <TableCell className="font-medium text-slate-900">{item.customerName}</TableCell>
                        <TableCell className="text-slate-600">{item.organizationTypeName}</TableCell>
                        <TableCell>
                          <Badge variant={activityBadge(item.activityType)} className="whitespace-nowrap">
                            {item.activityType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600">{item.responsibleEmployee || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDateTime(item.scheduledAt)}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDateTime(item.completedAt)}</TableCell>
                        <TableCell className="text-slate-600">{item.result}</TableCell>
                        <TableCell>
                          <Badge variant={completionBadge(item.completionStatus)} className="whitespace-nowrap">
                            {item.completionStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600 text-[11px]">{item.description || '-'}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="py-16 text-center">
                        {emptyState('هیچ فعالیت یافت نشد', 'در بازه انتخاب‌شده فعالیتی ثبت نشده است.')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {paginationBar()}
          </div>
        </TabsContent>

        {/* ================= 3. PERFORMANCE ================= */}
        <TabsContent value="performance" className="mt-4">
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="bg-slate-50/75 border-b border-slate-200/80 px-4 py-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
                {renderSearch('employeeName', 'نام کارمند...')}
                {renderSelect('واحد سازمانی', 'departmentId', departments, 'واحد')}
                <div className="min-w-0 space-y-1.5"></div>
                <div className="min-w-0 space-y-1.5"></div>
                <div className="min-w-0 space-y-1.5"></div>
                <div className="min-w-0 space-y-1.5"></div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>نام کارمند</TableHead>
                    <TableHead>واحد سازمانی</TableHead>
                    <TableHead className="w-32 tabular-nums">مشتریان تحت مسئولیت</TableHead>
                    <TableHead className="w-32 tabular-nums">تماس‌های انجام‌شده</TableHead>
                    <TableHead className="w-32 tabular-nums">پیگیری‌های انجام‌شده</TableHead>
                    <TableHead className="w-32 tabular-nums">پیگیری‌های باز</TableHead>
                    <TableHead className="w-32 tabular-nums">پیگیری‌های عقب‌افتاده</TableHead>
                    <TableHead className="w-32 tabular-nums">جلسات دمو</TableHead>
                    <TableHead className="w-32 tabular-nums">مشتریان موفق</TableHead>
                    <TableHead className="w-32 tabular-nums">مشتریان ناموفق</TableHead>
                    <TableHead className="w-36 tabular-nums">نرخ تبدیل</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && current.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="py-14 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                          <span className="text-xs">در حال بارگذاری گزارش...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : current.items.length > 0 ? (
                    current.items.map((item) => (
                      <TableRow key={item.employeeName}>
                        <TableCell className="font-medium text-slate-900">{item.employeeName}</TableCell>
                        <TableCell className="text-slate-600">{item.departmentName || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-700">{item.customersUnderResponsibility}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{item.callsCompleted}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{item.followUpsCompleted}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{item.followUpsOpen}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{item.followUpsOverdue}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{item.demoMeetings}</TableCell>
                        <TableCell className="tabular-nums text-emerald-600">{item.successfulCustomers}</TableCell>
                        <TableCell className="tabular-nums text-rose-600">{item.unsuccessfulCustomers}</TableCell>
                        <TableCell className="tabular-nums font-medium">
                          <div className="flex items-center gap-1.5">
                            <span>{item.conversionRate}%</span>
                            <Badge variant={conversionBadge(item.conversionRate)} className="h-6 w-24 px-2 text-[11px]">
                              {item.conversionRate >= 50 ? 'عالی' : item.conversionRate >= 20 ? 'متوسط' : 'ضعیف'}
                            </Badge>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={11} className="py-16 text-center">
                        {emptyState('هیچ کارشناسی یافت نشد', 'کارشناسی با این فیلتر وجود ندارد.')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {paginationBar()}
          </div>
        </TabsContent>

        {/* ================= 4. STATUS ================= */}
        <TabsContent value="status" className="mt-4">
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="bg-slate-50/75 border-b border-slate-200/80 px-4 py-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
                {renderSearch('statusCustomerName', 'عنوان مشتری...')}
                {renderSelect('نوع سازمان', 'statusOrgTypeId', organizationTypes, 'نوع سازمان')}
                {renderSelect('استان', 'statusProvinceId', provinces, 'استان')}
                {renderSelect('منبع سرنخ', 'statusLeadSourceId', leadSources, 'منبع')}
                {renderSelect('کارشناس', 'specialistId', users, 'کارشناس')}
                {renderSelect('وضعیت فعلی', 'statusStatusId', statuses, 'وضعیت')}
                {renderSelect('دلیل عدم موفقیت', 'lossReasonId', lossReasons, 'دلیل')}
                <DateRange
                  label="تاریخ آخرین تغییر وضعیت"
                  fromKey="statusChangeFrom"
                  toKey="statusChangeTo"
                  filters={filters}
                  setFilter={setFilter}
                />
                <div className="min-w-0 space-y-1.5"></div>
                <div className="min-w-0 space-y-1.5"></div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>عنوان مشتری</TableHead>
                    <TableHead>نوع سازمان</TableHead>
                    <TableHead>استان</TableHead>
                    <TableHead>منبع سرنخ</TableHead>
                    <TableHead>کارشناس</TableHead>
                    <TableHead>وضعیت فعلی</TableHead>
                    <TableHead>دلیل عدم موفقیت</TableHead>
                    <TableHead className="w-48 tabular-nums">تاریخ آخرین تغییر وضعیت</TableHead>
                    <TableHead className="w-40">توضیحات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && current.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="py-14 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                          <span className="text-xs">در حال بارگذاری گزارش...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : current.items.length > 0 ? (
                    current.items.map((item) => (
                      <TableRow key={`${item.customerName}-${item.currentStatus}-${item.lastStatusChangeAt}`}>
                        <TableCell className="font-medium text-slate-900">{item.customerName}</TableCell>
                        <TableCell className="text-slate-600">{item.organizationTypeName}</TableCell>
                        <TableCell className="text-slate-600">{item.provinceName}</TableCell>
                        <TableCell className="text-slate-600">{item.leadSourceName}</TableCell>
                        <TableCell className="text-slate-600">{item.specialist}</TableCell>
                        <TableCell>
                          <Badge variant={statusBadge(item.currentStatus)} className="whitespace-nowrap">
                            {item.currentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600 text-[11px]">{item.failureReason || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDateTime(item.lastStatusChangeAt)}</TableCell>
                        <TableCell className="text-slate-600 text-[11px]">{item.description || '-'}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="py-16 text-center">
                        {emptyState('هیچ مشتری یافت نشد', 'مشتری با این فیلتر وجود ندارد.')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {paginationBar()}
          </div>
        </TabsContent>

        {/* ================= 5. DEMO MEETINGS ================= */}
        <TabsContent value="demoMeetings" className="mt-4">
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="bg-slate-50/75 border-b border-slate-200/80 px-4 py-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
                {renderSearch('demoCustomerName', 'مشتری / نماینده...')}
                <FilterField label="نماینده">
                  <Input
                    value={filters.demoRepresentative || ''}
                    onChange={(e) => setFilter('demoRepresentative', e.target.value || undefined)}
                    className="w-full min-w-0"
                  />
                </FilterField>
                {renderSelect('کارشناس ارائه‌دهنده', 'presenterUserId', users, 'کارشناس')}
                <FilterField label="وضعیت جلسه">
                  <Select value={filters.demoStatus || ''} onValueChange={(v) => setFilter('demoStatus', v || undefined)}>
                    <SelectTrigger>
                      <SelectValue placeholder="همه وضعیت‌ها" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">همه</SelectItem>
                      <SelectItem value="Scheduled">برنامه‌ریزی شده</SelectItem>
                      <SelectItem value="Completed">انجام شده</SelectItem>
                      <SelectItem value="NoShow">عدم حضور</SelectItem>
                      <SelectItem value="Cancelled">لغو شده</SelectItem>
                    </SelectContent>
                  </Select>
                </FilterField>
                <DateRange
                  label="تاریخ جلسه"
                  fromKey="meetingFrom"
                  toKey="meetingTo"
                  filters={filters}
                  setFilter={setFilter}
                />
                <div className="min-w-0 space-y-1.5"></div>
                <div className="min-w-0 space-y-1.5"></div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>مشتری</TableHead>
                    <TableHead>نماینده</TableHead>
                    <TableHead className="w-48 tabular-nums">تاریخ و ساعت جلسه</TableHead>
                    <TableHead>کارشناس ارائه‌دهنده</TableHead>
                    <TableHead>وضعیت جلسه</TableHead>
                    <TableHead className="w-40">نتیجه جلسه</TableHead>
                    <TableHead className="w-40">توضیحات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && current.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-14 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                          <span className="text-xs">در حال بارگذاری گزارش...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : current.items.length > 0 ? (
                    current.items.map((item) => (
                      <TableRow key={`${item.customerName}-${item.meetingAt}`}>
                        <TableCell className="font-medium text-slate-900">{item.customerName}</TableCell>
                        <TableCell className="text-slate-600">{item.representative || '-'}</TableCell>
                        <TableCell className="tabular-nums text-slate-600">{formatJalaliDateTime(item.meetingAt)}</TableCell>
                        <TableCell className="text-slate-600">{item.presenter || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={demoStatusBadge(item.meetingStatus)} className="whitespace-nowrap">
                            {item.meetingStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600 text-[11px]">{item.meetingResult || '-'}</TableCell>
                        <TableCell className="text-slate-600 text-[11px]">{item.description || '-'}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="py-16 text-center">
                        {emptyState('هیچ جلسه دمو یافت نشد', 'جلسه با این فیلتر وجود ندارد.')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {paginationBar()}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
