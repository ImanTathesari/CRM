import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { Link } from 'react-router-dom';
import { CRMLeadDto } from '@/types/api';
import {
  crmLeadApi,
  organizationApi,
  leadSourceApi,
  crmStatusApi,
  userApi,
  organizationAgentApi,
  currentSoftwareApi,
  lossReasonApi,
} from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FormDrawer } from '@/components/ui/form-drawer';
import {
  Edit2,
  Plus,
  Save,
  RefreshCw,
  Search,
  Target,
  Flame,
  Inbox,
} from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { toast } from 'sonner';

function getErrorMessage(error: any, fallback: string): string {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) {
    const messages = data.filter((item): item is string => typeof item === 'string');
    return messages.length > 0 ? messages.join(' | ') : fallback;
  }
  if (typeof data === 'object') {
    if (typeof data.error === 'string' && data.error.trim()) return data.error;
    if (typeof data.message === 'string' && data.message.trim()) return data.message;
    if (data.errors && typeof data.errors === 'object') {
      const messages = Object.values(data.errors).flatMap((value) =>
        Array.isArray(value)
          ? value.filter((item): item is string => typeof item === 'string')
          : typeof value === 'string'
            ? [value]
            : [],
      );
      if (messages.length > 0) return messages.join(' | ');
    }
    if (
      typeof data.title === 'string' &&
      data.title.trim() &&
      data.title !== 'One or more validation errors occurred.'
    ) {
      return data.title;
    }
  }
  return fallback;
}

const TEMPERATURE_LABELS: Record<string, string> = {
  Cold: 'سرد',
  Warm: 'گرم',
  Hot: 'داغ',
};

const TEMPERATURE_STYLES: Record<string, { badge: string; dot: string }> = {
  Cold: {
    badge: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/15',
    dot: 'bg-slate-400',
  },
  Warm: {
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  Hot: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dot: 'bg-rose-500',
  },
};

type Option = { id: string; name: string };

export default function CRMLeads() {
  const [items, setItems] = useState<CRMLeadDto[]>([]);
  const [organizations, setOrganizations] = useState<Option[]>([]);
  const [leadSources, setLeadSources] = useState<Option[]>([]);
  const [statuses, setStatuses] = useState<{ id: string; name: string; color: string }[]>([]);
  const [users, setUsers] = useState<{ id: string; username: string }[]>([]);
  const [agents, setAgents] = useState<(Option & { organizationId: string })[]>([]);
  const [softwares, setSoftwares] = useState<Option[]>([]);
  const [lossReasons, setLossReasons] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [temperatureFilter, setTemperatureFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<{
    code: string;
    organizationId: string;
    agentId?: string;
    leadSourceId: string;
    temperature: 'Cold' | 'Warm' | 'Hot';
    expertCount: number;
    dataVolume?: string;
    currentSoftwareId?: string;
    assignedUserId?: string;
    statusId: string;
    lossReasonId?: string;
    statusDescription?: string;
  }>({
    code: '',
    organizationId: '',
    leadSourceId: '',
    temperature: 'Cold',
    expertCount: 0,
    statusId: '',
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await crmLeadApi.list();
      setItems(response.data);
    } catch (error: any) {
      toast.error('خطا در بارگذاری سرنخ‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
    Promise.all([
      organizationApi.list(),
      leadSourceApi.list(),
      crmStatusApi.list(),
      userApi.list(),
      organizationAgentApi.list(),
      currentSoftwareApi.list(),
      lossReasonApi.list(),
    ]).then(([orgs, sources, stats, usersRes, agentsRes, softwaresRes, lossRes]) => {
      setOrganizations(orgs.data.map((o: any) => ({ id: o.id, name: o.name })));
      setLeadSources(sources.data.map((s: any) => ({ id: s.id, name: s.name })));
      setStatuses(stats.data.map((s: any) => ({ id: s.id, name: s.name, color: s.color })));
      setUsers(usersRes.data);
      setAgents(
        agentsRes.data.map((a: any) => ({
          id: a.id,
          name: a.fullName,
          organizationId: a.organizationId,
        })),
      );
      setSoftwares(softwaresRes.data.map((s: any) => ({ id: s.id, name: s.name })));
      setLossReasons(lossRes.data.map((l: any) => ({ id: l.id, name: l.name })));
    });
  }, [loadItems]);

  const handleAdd = () => {
    setEditMode(false);
    setEditingId(null);
    setFormData({
      code: '',
      organizationId: '',
      leadSourceId: '',
      temperature: 'Cold',
      expertCount: 0,
      statusId: '',
    });
    setDrawerOpen(true);
  };

  const handleEdit = (item: CRMLeadDto) => {
    setEditMode(true);
    setEditingId(item.id);
    setFormData({
      code: item.code,
      organizationId: item.organizationId,
      agentId: item.agentId,
      leadSourceId: item.leadSourceId,
      temperature: item.temperature,
      expertCount: item.expertCount,
      dataVolume: item.dataVolume || '',
      currentSoftwareId: item.currentSoftwareId,
      assignedUserId: item.assignedUserId,
      statusId: item.statusId,
      lossReasonId: item.lossReasonId,
      statusDescription: item.statusDescription || '',
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const basePayload = {
        code: formData.code.trim() || undefined,
        organizationId: formData.organizationId,
        agentId: formData.agentId || undefined,
        leadSourceId: formData.leadSourceId,
        temperature: formData.temperature,
        expertCount: formData.expertCount,
        dataVolume: formData.dataVolume?.trim() || undefined,
        currentSoftwareId: formData.currentSoftwareId || undefined,
        assignedUserId: formData.assignedUserId || undefined,
        lossReasonId: formData.lossReasonId || undefined,
        statusDescription: formData.statusDescription?.trim() || undefined,
      };
      if (editingId) {
        await crmLeadApi.update(editingId, {
          id: editingId,
          ...basePayload,
          statusId: formData.statusId,
        });
        toast.success('سرنخ با موفقیت به‌روزرسانی شد');
      } else {
        await crmLeadApi.create({
          ...basePayload,
          statusId: formData.statusId || undefined,
        });
        toast.success('سرنخ با موفقیت اضافه شد');
      }
      setDrawerOpen(false);
      await loadItems();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ذخیره'));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAgents = useMemo(
    () => agents.filter((a) => a.organizationId === formData.organizationId),
    [agents, formData.organizationId],
  );

  const getName = useCallback(
    (list: Option[], id: string | undefined) =>
      id ? list.find((i) => i.id === id)?.name || '-' : '-',
    [],
  );

  const getUserName = useCallback(
    (id: string | undefined) =>
      id ? users.find((u) => u.id === id)?.username || '-' : '-',
    [users],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (temperatureFilter !== 'all' && item.temperature !== temperatureFilter) return false;
      if (statusFilter !== 'all' && item.statusId !== statusFilter) return false;
      if (!q) return true;
      const orgName = getName(organizations, item.organizationId).toLowerCase();
      const sourceName = getName(leadSources, item.leadSourceId).toLowerCase();
      const userName = getUserName(item.assignedUserId).toLowerCase();
      return (
        item.code.toLowerCase().includes(q) ||
        orgName.includes(q) ||
        sourceName.includes(q) ||
        userName.includes(q) ||
        (item.statusName || '').toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, temperatureFilter, statusFilter, organizations, leadSources, getName, getUserName]);

  const hotCount = useMemo(() => items.filter((i) => i.temperature === 'Hot').length, [items]);
  const warmCount = useMemo(() => items.filter((i) => i.temperature === 'Warm').length, [items]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              مدیریت سرنخ‌ها
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {items.length} سرنخ
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            پایش فرصت‌های فروش، اولویت‌بندی دمای سرنخ و مدیریت وضعیت پایپ‌لاین
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadItems} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            افزودن سرنخ
          </Button>
        </div>
      </div>

      {/* Compact Summary Strip + Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-0 flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="جستجو بر اساس کد، سازمان، منبع یا کارشناس..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-w-0 pr-9"
            />
          </div>
          <div className="min-w-0 w-[155px]">
            <Select value={temperatureFilter} onValueChange={setTemperatureFilter}>
              <SelectTrigger className="w-full min-w-0">
                <SelectValue placeholder="دمای سرنخ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه دماها</SelectItem>
                <SelectItem value="Hot">داغ</SelectItem>
                <SelectItem value="Warm">گرم</SelectItem>
                <SelectItem value="Cold">سرد</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0 w-[175px]">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full min-w-0">
                <SelectValue placeholder="وضعیت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                {statuses.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-slate-100 pt-2.5 lg:border-t-0 lg:pt-0">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 tabular-nums">
            <Flame className="h-3.5 w-3.5" />
            {hotCount} داغ
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 tabular-nums">
            <Target className="h-3.5 w-3.5" />
            {warmCount} گرم
          </span>
        </div>
      </div>

      {/* Leads Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>کد سرنخ</TableHead>
              <TableHead>سازمان</TableHead>
              <TableHead>منبع</TableHead>
              <TableHead>دما</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>کارشناس مسئول</TableHead>
              <TableHead className="w-48 text-left">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="py-14 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                    <span className="text-xs">در حال بارگذاری سرنخ‌ها...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item) => {
                const tempStyle = TEMPERATURE_STYLES[item.temperature] || TEMPERATURE_STYLES.Cold;
                const assignedName = getUserName(item.assignedUserId);
                const statusAccent = item.statusColor || '#6366f1';

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <span
                        dir="ltr"
                        className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 tabular-nums"
                      >
                        {item.code}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/crm-leads/${item.id}`}
                        className="font-medium text-slate-900 transition-colors hover:text-indigo-600"
                        title="مشاهده پرونده ۳۶۰ درجه سرنخ"
                      >
                        {getName(organizations, item.organizationId)}
                      </Link>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {getName(leadSources, item.leadSourceId)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-5 ${tempStyle.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${tempStyle.dot}`} />
                        {TEMPERATURE_LABELS[item.temperature] || item.temperature}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                        style={{
                          backgroundColor: statusAccent.startsWith('#') && statusAccent.length === 7 ? `${statusAccent}18` : undefined,
                          borderColor: statusAccent.startsWith('#') && statusAccent.length === 7 ? `${statusAccent}40` : undefined,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: statusAccent }}
                        />
                        {item.statusName}
                      </span>
                    </TableCell>
                    <TableCell>
                      {assignedName !== '-' ? (
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-semibold text-indigo-700">
                            {assignedName.slice(0, 1).toUpperCase()}
                          </span>
                          <span className="text-slate-700">{assignedName}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">تخصیص نیافته</span>
                      )}
                    </TableCell>
                    <TableCell className="text-left">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          asChild
                          className="h-8 px-2.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/70"
                        >
                          <Link to={`/crm-leads/${item.id}`}>
                            <Target className="h-3.5 w-3.5" />
                            <span>پرونده ۳۶۰</span>
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(item)}
                          className="h-8 px-2.5 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50/70"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          <span>ویرایش</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="py-16 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Inbox className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-800">
                      هیچ سرنخی یافت نشد
                    </p>
                    <p className="text-xs text-slate-500">
                      عبارت جستجو را تغییر دهید یا یک سرنخ جدید ثبت کنید.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit Lead Drawer */}
      <FormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editMode ? 'ویرایش سرنخ' : 'افزودن سرنخ جدید'}
        description="اطلاعات سازمان، منبع، وضعیت و کارشناس مسئول این فرصت فروش را تکمیل کنید."
        width="xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          className="space-y-6"
        >
          {/* Section 1: Core Lead Identity */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wide text-slate-400">
              اطلاعات پایه سرنخ
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="code">کد سرنخ</Label>
                <Input
                  id="code"
                  dir="ltr"
                  required
                  placeholder="LD-1405-001"
                  className="font-mono text-left tabular-nums"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="organizationId">سازمان</Label>
                <Select
                  required
                  value={formData.organizationId}
                  onValueChange={(value) =>
                    setFormData((prev) => {
                      const stillValid = prev.agentId
                        ? agents.some(
                            (a) => a.id === prev.agentId && a.organizationId === value,
                          )
                        : false;
                      return {
                        ...prev,
                        organizationId: value,
                        agentId: stillValid ? prev.agentId : undefined,
                      };
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب سازمان..." />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="agentId">نماینده سازمان</Label>
                <Select
                  value={formData.agentId || ''}
                  onValueChange={(value) => setFormData({ ...formData, agentId: value || undefined })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب نماینده..." />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredAgents.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadSourceId">منبع سرنخ</Label>
                <Select
                  required
                  value={formData.leadSourceId}
                  onValueChange={(value) => setFormData({ ...formData, leadSourceId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب منبع..." />
                  </SelectTrigger>
                  <SelectContent>
                    {leadSources.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 2: Pipeline & Assignment */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold tracking-wide text-slate-400">
              وضعیت پایپ‌لاین و ارجاع
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="temperature">دما</Label>
                <Select
                  value={formData.temperature}
                  onValueChange={(value) =>
                    setFormData({ ...formData, temperature: value as 'Cold' | 'Warm' | 'Hot' })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cold">سرد</SelectItem>
                    <SelectItem value="Warm">گرم</SelectItem>
                    <SelectItem value="Hot">داغ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="statusId">وضعیت</Label>
                <Select
                  required
                  value={formData.statusId}
                  onValueChange={(value) => setFormData({ ...formData, statusId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب وضعیت..." />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assignedUserId">کارشناس مسئول</Label>
                <Select
                  value={formData.assignedUserId || ''}
                  onValueChange={(value) =>
                    setFormData({ ...formData, assignedUserId: value || undefined })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کارشناس..." />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 3: Technical Profile & Notes */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold tracking-wide text-slate-400">
              مشخصات فنی و توضیحات تکمیلی
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="expertCount">تعداد کارشناسان</Label>
                <Input
                  id="expertCount"
                  type="number"
                  className="tabular-nums"
                  value={formData.expertCount}
                  onChange={(e) =>
                    setFormData({ ...formData, expertCount: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dataVolume">حجم داده‌ها</Label>
                <Input
                  id="dataVolume"
                  placeholder="مثلاً ۵۰ هزار پرونده"
                  value={formData.dataVolume || ''}
                  onChange={(e) => setFormData({ ...formData, dataVolume: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="currentSoftwareId">نرم‌افزار فعلی</Label>
                <Select
                  value={formData.currentSoftwareId || ''}
                  onValueChange={(value) =>
                    setFormData({ ...formData, currentSoftwareId: value || undefined })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب نرم‌افزار..." />
                  </SelectTrigger>
                  <SelectContent>
                    {softwares.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lossReasonId">دلیل عدم موفقیت</Label>
                <Select
                  value={formData.lossReasonId || ''}
                  onValueChange={(value) =>
                    setFormData({ ...formData, lossReasonId: value || undefined })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="در صورت از دست رفتن..." />
                  </SelectTrigger>
                  <SelectContent>
                    {lossReasons.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="statusDescription">توضیحات وضعیت</Label>
                <Input
                  id="statusDescription"
                  placeholder="توضیحات تکمیلی درباره وضعیت فعلی سرنخ..."
                  value={formData.statusDescription || ''}
                  onChange={(e) => setFormData({ ...formData, statusDescription: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="h-3.5 w-3.5" />
              {editMode ? 'ذخیره تغییرات' : 'افزودن سرنخ'}
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
