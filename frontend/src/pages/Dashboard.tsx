import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { Link } from 'react-router-dom';
import {
  dashboardApi,
  userApi,
  departmentApi,
  organizationTypeApi,
  provinceApi,
} from '@/services/api';
import type {
  DashboardDto,
  DashboardQueryRequest,
  DashboardStatsDto,
  StatusDistributionDto,
  ActivityTrendDto,
  AgentPerformanceDto,
  DistributionItemDto,
} from '@/types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectGroup,
  SelectSeparator,
  SelectItem,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  formatJalaliDate,
} from '@/lib/date';
import {
  RefreshCw,
  Users,
  UserPlus,
  Phone,
  Clock,
  Calendar,
  Target,
  Inbox,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';

type Option = { id: string; name: string };

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function getErrorMessage(error: unknown, fallback: string): string {
  if (!error) return fallback;
  const err = error as { response?: { data?: unknown }; data?: unknown; message?: string };
  const data = err?.response?.data ?? err?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (typeof data === 'object') {
    const obj = data as { message?: string };
    if (typeof obj.message === 'string' && obj.message.trim())
      return obj.message;
  }
  return fallback;
}

function formatAxisDate(isoDate: string): string {
  return formatJalaliDate(isoDate);
}

// ------------------------------------------------------------------
// Stat card definition (matches DashboardStatsDto)
// ------------------------------------------------------------------

type StatCard = {
  key: keyof DashboardStatsDto;
  title: string;
  icon: React.ElementType;
  iconBg: string;
  subtitle: string;
};

const STAT_CARDS: StatCard[] = [
  {
    key: 'totalActiveCustomers',
    title: 'کل مشتریان فعال',
    icon: Users,
    iconBg: 'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/20',
    subtitle: 'مشتری در وضعیت باز',
  },
  {
    key: 'newCustomersInRange',
    title: 'مشتریان جدید',
    icon: UserPlus,
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/20',
    subtitle: 'ثبت‌شده در بازه انتخابی',
  },
  {
    key: 'todaysFollowUps',
    title: 'پیگیری‌های امروز',
    icon: Phone,
    iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-600/20',
    subtitle: 'برنامه‌ریزی‌شده برای امروز',
  },
  {
    key: 'overdueFollowUps',
    title: 'پیگیری‌های معوقه',
    icon: Clock,
    iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/20',
    subtitle: 'زمان‌بندی‌شده قبل از امروز',
  },
  {
    key: 'demoMeetingsInRange',
    title: 'جلسات دمو',
    icon: Calendar,
    iconBg: 'bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-600/20',
    subtitle: 'جلسه در بازه انتخابی',
  },
  {
    key: 'conversionRate',
    title: 'نرخ تبدیل',
    icon: Target,
    iconBg: 'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/20',
    subtitle: 'موفق / کل مختومه‌شده',
  },
];

// ------------------------------------------------------------------
// Skeleton placeholders (loading state)
// ------------------------------------------------------------------

function SkeletonLine({ height = 10, width = '40%' }: { height?: number; width?: string }) {
  return (
    <div
      className="min-w-0 w-full"
      style={{ height, width }}
    >
      <div className="h-full w-full rounded-md bg-slate-200/70 animate-pulse" />
    </div>
  );
}

function KpiSkeleton() {
  return (
    <Card className="min-w-0">
      <CardContent className="p-5 min-w-0">
        <div className="flex items-center justify-between space-y-0">
          <SkeletonLine height={12} width="45%" />
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100/60" />
        </div>
        <div className="mt-4 space-y-2">
          <SkeletonLine height={26} width="70%" />
          <SkeletonLine height={10} width="100%" />
        </div>
      </CardContent>
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <Card className="min-w-0">
      <CardContent className="p-5 min-w-0 h-64 flex items-center justify-center">
        <SkeletonLine height={160} width="100%" />
      </CardContent>
    </Card>
  );
}

// ------------------------------------------------------------------
// Dashboard page
// ------------------------------------------------------------------

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardDto | null>(null);

  // Lookups
  const [users, setUsers] = useState<Option[]>([]);
  const [departments, setDepartments] = useState<Option[]>([]);
  const [orgTypes, setOrgTypes] = useState<Option[]>([]);
  const [provinces, setProvinces] = useState<Option[]>([]);

  // Filters (matches DashboardQueryRequest)
  const [filterFrom, setFilterFrom] = useState<string | undefined>();
  const [filterTo, setFilterTo] = useState<string | undefined>();
  const [filterAssignedUserId, setFilterAssignedUserId] = useState<string | undefined>();
  const [filterDepartmentId, setFilterDepartmentId] = useState<string | undefined>();
  const [filterOrganizationTypeId, setFilterOrganizationTypeId] = useState<string | undefined>();
  const [filterProvinceId, setFilterProvinceId] = useState<string | undefined>();

  const loadLookups = useCallback(async () => {
    try {
      const [us, dp, ot, pv] = await Promise.all([
        userApi.list(),
        departmentApi.list(),
        organizationTypeApi.list(),
        provinceApi.list(),
      ]);
      setUsers(us.data.map((u) => ({ id: u.id, name: u.username })));
      setDepartments(dp.data.map((d) => ({ id: d.id, name: d.name })));
      setOrgTypes(ot.data.map((o) => ({ id: o.id, name: o.name })));
      setProvinces(pv.data.map((p) => ({ id: p.id, name: p.name })));
    } catch (err) {
      // Lookups are non-fatal; dashboard still loads with empty selects.
      console.warn('Failed to load dashboard lookups', err);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: DashboardQueryRequest = {};
      if (filterFrom) params.from = filterFrom;
      if (filterTo) params.to = filterTo;
      if (filterAssignedUserId) params.assignedUserId = filterAssignedUserId;
      if (filterDepartmentId) params.departmentId = filterDepartmentId;
      if (filterOrganizationTypeId) params.organizationTypeId = filterOrganizationTypeId;
      if (filterProvinceId) params.provinceId = filterProvinceId;

      const response = await dashboardApi.get(params);
      setData(response.data);
    } catch (err) {
      const message = getErrorMessage(err, 'بارگذاری داشبورد با خطا مواجه شد.');
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [
    filterFrom,
    filterTo,
    filterAssignedUserId,
    filterDepartmentId,
    filterOrganizationTypeId,
    filterProvinceId,
  ]);

  useEffect(() => {
    loadLookups();
    loadDashboard();
  }, [loadLookups, loadDashboard]);

  const stats = data?.stats ?? {
    totalActiveCustomers: 0,
    newCustomersInRange: 0,
    todaysFollowUps: 0,
    overdueFollowUps: 0,
    demoMeetingsInRange: 0,
    conversionRate: 0,
  };

  const statusDistribution: StatusDistributionDto[] = data?.statusDistribution ?? [];
  const activityTrend: ActivityTrendDto[] = data?.activityTrend ?? [];
  const agentPerformance: AgentPerformanceDto[] = data?.agentPerformance ?? [];
  const lossReasonDistribution: DistributionItemDto[] = data?.lossReasonDistribution ?? [];
  const provinceDistribution: DistributionItemDto[] = data?.provinceDistribution ?? [];

  const isEmpty =
    !loading &&
    !error &&
    stats.totalActiveCustomers === 0 &&
    stats.newCustomersInRange === 0 &&
    stats.todaysFollowUps === 0 &&
    stats.overdueFollowUps === 0 &&
    stats.demoMeetingsInRange === 0 &&
    stats.conversionRate === 0 &&
    statusDistribution.length === 0 &&
    activityTrend.length === 0 &&
    agentPerformance.length === 0 &&
    lossReasonDistribution.length === 0 &&
    provinceDistribution.length === 0;

  const maxCount = useMemo(() => {
    const all = [...lossReasonDistribution, ...provinceDistribution];
    return all.length ? Math.max(...all.map((i) => i.count)) : 1;
  }, [lossReasonDistribution, provinceDistribution]);

  const activityChartData = useMemo(
    () =>
      activityTrend.map((d) => ({
        ...d,
        label: formatJalaliDate(d.date),
      })),
    [activityTrend]
  );

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              داشبورد اجرایی
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              نمای کلی عملکرد فروش، پیگیری‌های روزانه و وضعیت سرنخ‌ها
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 min-w-0">
          {[1, 2, 3, 4, 5, 6].map((i) => <KpiSkeleton key={i} />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-w-0">
          <ChartSkeleton /><ChartSkeleton /><ChartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            داشبورد اجرایی
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            نمای کلی عملکرد فروش، پیگیری‌های روزانه و وضعیت سرنخ‌ها
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadDashboard} disabled={loading}>
            <RefreshCw className="h-4 w-4" /> بروزرسانی
          </Button>
          <Button asChild>
            <Link to="/crm-worktable">
              <Calendar className="h-4 w-4 text-slate-500" />
              کارتابل امروز
            </Link>
          </Button>
          <Button asChild>
            <Link to="/crm-leads">
              <Target className="h-4 w-4" />
              مشاهده سرنخ‌ها
            </Link>
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="min-w-0">
        <CardContent className="p-4 pt-0 min-w-0">
          <div
            className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-end min-w-0"
          >
            <div className="min-w-0 space-y-1.5">
              <Label>از</Label>
              <Input
                type="date"
                dir="ltr"
                value={filterFrom ?? ''}
                onChange={(e) => setFilterFrom(e.target.value || undefined)}
                className="w-full min-w-0"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label>تا</Label>
              <Input
                type="date"
                dir="ltr"
                value={filterTo ?? ''}
                onChange={(e) => setFilterTo(e.target.value || undefined)}
                className="w-full min-w-0"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label>کارشناس</Label>
              <Select
                value={filterAssignedUserId ?? ''}
                onValueChange={(v) => setFilterAssignedUserId(v === '' ? undefined : v)}
              >
                <SelectTrigger className="w-full min-w-0">
                  {users.find((u) => u.id === filterAssignedUserId)?.name ?? 'انتخاب کنید'}
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>کارشناس</SelectLabel>
                    <SelectSeparator />
                  </SelectGroup>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label>واحد سازمانی</Label>
              <Select
                value={filterDepartmentId ?? ''}
                onValueChange={(v) => setFilterDepartmentId(v === '' ? undefined : v)}
              >
                <SelectTrigger className="w-full min-w-0">
                  {departments.find((d) => d.id === filterDepartmentId)?.name ?? 'انتخاب کنید'}
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>واحد سازمانی</SelectLabel>
                    <SelectSeparator />
                  </SelectGroup>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label>نوع سازمان</Label>
              <Select
                value={filterOrganizationTypeId ?? ''}
                onValueChange={(v) => setFilterOrganizationTypeId(v === '' ? undefined : v)}
              >
                <SelectTrigger className="w-full min-w-0">
                  {orgTypes.find((o) => o.id === filterOrganizationTypeId)?.name ?? 'انتخاب کنید'}
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>نوع سازمان</SelectLabel>
                    <SelectSeparator />
                  </SelectGroup>
                  {orgTypes.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label>استان</Label>
              <Select
                value={filterProvinceId ?? ''}
                onValueChange={(v) => setFilterProvinceId(v === '' ? undefined : v)}
              >
                <SelectTrigger className="w-full min-w-0">
                  {provinces.find((p) => p.id === filterProvinceId)?.name ?? 'انتخاب کنید'}
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>استان</SelectLabel>
                    <SelectSeparator />
                  </SelectGroup>
                  {provinces.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-3 min-w-0">
            <Button onClick={loadDashboard} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              اعمال / بروزرسانی
            </Button>
            <Button variant="outline" onClick={() => {
              setFilterFrom(undefined);
              setFilterTo(undefined);
              setFilterAssignedUserId(undefined);
              setFilterDepartmentId(undefined);
              setFilterOrganizationTypeId(undefined);
              setFilterProvinceId(undefined);
            }}>
              پاک کردن فیلترها
            </Button>
            {error && (
              <Button variant="destructive" size="sm" onClick={() => setError(null)}>
                ×
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {error && <div className="min-w-0" />}

      {/* Empty State */}
      {isEmpty && (
        <Card className="min-w-0 border-dashed border-slate-200 bg-white/70">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Inbox className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              داده‌ای برای نمایش وجود ندارد
            </h3>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-slate-500">
              با ثبت سازمان‌ها، سرنخ‌های فروش و فعالیت‌های کارتابل، شاخص‌ها و نمودارهای داشبورد به‌صورت خودکار پر خواهند شد.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <Button size="sm" asChild>
                <Link to="/organizations">ثبت اولین سازمان</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link to="/crm-leads">رفتن به سرنخ‌ها</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isEmpty && (
        <>
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 min-w-0">
            {STAT_CARDS.map((card) => {
              const value =
                card.key === 'conversionRate'
                  ? `${stats.conversionRate.toFixed(1)}%`
                  : String(stats[card.key]);
              return (
                <Card key={card.key} className="min-w-0 hover:border-slate-300/90 hover:shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-xs font-medium text-slate-500">
                      {card.title}
                    </CardTitle>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset {card.iconBg}">
                      <card.icon className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 min-w-0">
                    <div className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                      {value}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] font-medium">
                        {card.subtitle}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-w-0">
            {/* Donut: Status distribution */}
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-900">
                  توزیع وضعیت مشتریان
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 min-w-0">
                <div className="min-w-0">
                  <ResponsiveContainer width="100%" height={220} minWidth={200}>
                    <PieChart>
                      <Tooltip
                        content={({ active, payload }: any) => {
                          if (active && payload && payload.length) {
                            const item = payload[0].payload as StatusDistributionDto;
                            const total = statusDistribution.reduce((s, x) => s + x.count, 0);
                            const pct = total ? ((item.count / total) * 100).toFixed(1) : '0';
                            return (
                              <div className="p-2 bg-white border border-slate-200 text-[12px] text-slate-900 shadow-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                                  <span className="font-medium">{item.statusName}</span>
                                </div>
                                <div className="tabular-nums">{item.count}</div>
                                <div className="text-slate-500">{pct}%</div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend verticalAlign="top" align="right" height={36} />
                      <Pie
                        data={statusDistribution}
                        dataKey="count"
                        nameKey="statusName"
                        stroke="none"
                        innerRadius={60}
                        outerRadius={90}
                      >
                        {statusDistribution.map((item) => (
                          <Cell key={`cell-${item.statusName}`} fill={item.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Area / Line: Activity trend */}
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-900">
                  روند فعالیت‌ها
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 min-w-0">
                <div className="min-w-0">
                  <ResponsiveContainer width="100%" height={220} minWidth={300}>
                    <LineChart data={activityChartData}>
                      <CartesianGrid strokeDasharray="2 2" stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="label"
                        type="category"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        textAnchor="end"
                        angle={-45}
                        minTickGap={40}
                      />
                      <YAxis tickLine={false} axisLine={false} hide />
                      <Tooltip
                        content={({ active, payload }: any) => {
                          if (active && payload && payload.length) {
                            const item = payload[0].payload as ActivityTrendDto;
                            return (
                              <div className="p-2 bg-white border border-slate-200 text-[12px] text-slate-900 shadow-lg">
                                <div className="font-medium tabular-nums">{formatAxisDate(item.date)}</div>
                                <div className="flex gap-3 text-slate-500">
                                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /></span>
                                  <span className="tabular-nums">{item.newCustomers}</span> جدید
                                </div>
                                <div className="flex gap-3 text-slate-500">
                                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-500" /></span>
                                  <span className="tabular-nums">{item.calls}</span> تماس
                                </div>
                                <div className="flex gap-3 text-slate-500">
                                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" /></span>
                                  <span className="tabular-nums">{item.followUps}</span> پیگیری
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line type="monotone" dataKey="newCustomers" stroke="#4f46e5" strokeWidth={2} dot={false} />
                      <Area type="monotone" dataKey="newCustomers" fill="#4f46e5" fillOpacity={0.12} stroke="none" />
                      <Line type="monotone" dataKey="calls" stroke="#64748b" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="followUps" stroke="#f59e0b" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Bar: Agent performance */}
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-900">
                  عملکرد کارشناسان
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 min-w-0">
                <div className="min-w-0">
                  <ResponsiveContainer width="100%" height={220} minWidth={300}>
                    <BarChart data={agentPerformance.slice(0, 8)} barCategoryGap={14}>
                      <CartesianGrid strokeDasharray="2 2" stroke="#e2e8f0" horizontal={false} />
                      <XAxis dataKey="userName" tickLine={false} axisLine={false} textAnchor="end" angle={-45} />
                      <YAxis tickLine={false} axisLine={false} hide />
                      <Tooltip
                        content={({ active, payload }: any) => {
                          if (active && payload && payload.length) {
                            const item = payload[0].payload as AgentPerformanceDto;
                            return (
                              <div className="p-2 bg-white border border-slate-200 text-[12px] text-slate-900 shadow-lg">
                                <div className="font-medium">{item.userName}</div>
                                <div className="flex gap-3 text-slate-500">
                                  <span className="tabular-nums">{item.leadsCount}</span> سرنخ
                                </div>
                                <div className="flex gap-3 text-slate-500">
                                  <span className="tabular-nums">{item.successfulCount}</span> موفق
                                </div>
                                <div className="tabular-nums text-indigo-600 font-semibold">
                                  {item.conversionRate.toFixed(1)}% تبدیل
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="leadsCount" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Breakdowns: Loss Reason & Province */}
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-slate-900">
                تجزیه و تحلیل بیشتر
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 min-w-0">
              <Tabs defaultValue="loss" className="min-w-0">
                <TabsList className="min-w-0">
                  <TabsTrigger value="loss">دلیل عدم موفقیت</TabsTrigger>
                  <TabsTrigger value="province">توزیع استان‌ها</TabsTrigger>
                </TabsList>
                <TabsContent value="loss" className="mt-3 min-w-0">
                  <BreakdownList items={lossReasonDistribution} max={maxCount} />
                </TabsContent>
                <TabsContent value="province" className="mt-3 min-w-0">
                  <BreakdownList items={provinceDistribution} max={maxCount} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Breakdown horizontal list (DistributionItemDto)
// ------------------------------------------------------------------

function BreakdownList({
  items,
  max,
}: {
  items: DistributionItemDto[];
  max: number;
}) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center text-slate-500 text-[13px]">
        <p>رکوردی یافت نشد.</p>
      </div>
    );
  }
  return (
    <div className="space-y-3 min-w-0">
      {items.map((item) => {
        const pct = max ? Math.round((item.count / max) * 100) : 0;
        return (
          <div
            key={item.name}
            className="min-w-0 flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-slate-600 truncate max-w-[120px]">
                {item.name}
              </span>
              <span className="text-[12px] font-semibold text-slate-900 tabular-nums">
                {item.count}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.max(pct, 4)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
