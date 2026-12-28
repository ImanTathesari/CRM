import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CRMLeadDto,
  CRMDemoMeetingDto,
  DemoMeetingStatus,
  DemoMeetingResultStatus,
} from '@/types/api';
import {
  crmDemoMeetingApi,
  crmLeadApi,
  organizationAgentApi,
  userApi,
} from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { BadgeProps } from '@/components/ui/badge';
import { FormDrawer } from '@/components/ui/form-drawer';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import {
  Plus,
  RefreshCw,
  Search,
  CalendarDays,
  List as ListIcon,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Save,
  CheckCircle2,
  CalendarClock,
  XCircle,
  AlertTriangle,
  Edit2,
  RotateCcw,
} from 'lucide-react';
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

const TEXTAREA_CLASS =
  'flex min-h-[84px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] leading-6 text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all duration-150 placeholder:text-slate-400 hover:border-slate-300 focus-visible:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400';

const DEMO_STATUS_META: Record<
  DemoMeetingStatus,
  { label: string; variant: BadgeProps['variant']; dot: string }
> = {
  Scheduled: { label: 'برنامه‌ریزی‌شده', variant: 'info', dot: 'bg-sky-500' },
  Completed: { label: 'برگزار شده', variant: 'success', dot: 'bg-emerald-500' },
  NoShow: { label: 'عدم حضور', variant: 'warning', dot: 'bg-amber-500' },
  Cancelled: { label: 'لغو شده', variant: 'destructive', dot: 'bg-rose-500' },
};

const EVENT_STYLE: Record<
  DemoMeetingStatus,
  { container: string; dot: string; time: string }
> = {
  Scheduled: {
    container: 'border-sky-200 bg-sky-50/70 text-sky-900 hover:border-sky-300',
    dot: 'bg-sky-500',
    time: 'text-sky-700',
  },
  Completed: {
    container: 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:border-emerald-300',
    dot: 'bg-emerald-500',
    time: 'text-emerald-700',
  },
  NoShow: {
    container: 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300',
    dot: 'bg-amber-500',
    time: 'text-amber-700',
  },
  Cancelled: {
    container: 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300',
    dot: 'bg-rose-400',
    time: 'text-slate-400',
  },
};

type AgentOption = {
  id: string;
  organizationId: string;
  fullName: string;
  roleTitle?: string;
};
type UserOption = { id: string; username: string };

const PERSIAN_MONTH_DAY = new Intl.DateTimeFormat('fa-IR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
const PERSIAN_MONTH_YEAR = new Intl.DateTimeFormat('fa-IR', {
  year: 'numeric',
  month: 'long',
});
const PERSIAN_WEEKDAY_SHORT = new Intl.DateTimeFormat('fa-IR', { weekday: 'short' });
const PERSIAN_DAY = new Intl.DateTimeFormat('fa-IR', { day: 'numeric' });
const JALALI_PARTS_FORMATTER = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

const WEEKDAY_LABELS = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
];

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function toDateTimeLocal(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function toIso(localValue: string): string {
  return new Date(localValue).toISOString();
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function startOfDayIso(date: Date): string {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0).toISOString();
}

function endOfDayIso(date: Date): string {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  ).toISOString();
}

function getJalaliParts(date: Date): { jy: number; jm: number; jd: number } {
  const parts = JALALI_PARTS_FORMATTER.formatToParts(date);
  const getPart = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? '0');
  return { jy: getPart('year'), jm: getPart('month'), jd: getPart('day') };
}

function jalaliMonthStart(date: Date): Date {
  const { jd } = getJalaliParts(date);
  return addDays(startOfLocalDay(date), 1 - jd);
}

function jalaliMonthInfo(date: Date) {
  const start = jalaliMonthStart(date);
  const guess = addDays(start, 31);
  const guessParts = getJalaliParts(guess);
  const nextStart = addDays(guess, 1 - guessParts.jd);
  const daysInMonth = Math.round((nextStart.getTime() - start.getTime()) / 86400000);
  const offset = (start.getDay() + 1) % 7; // Saturday is the first day of the week.
  return { start, nextStart, daysInMonth, offset };
}

function jalaliWeekStart(date: Date): Date {
  const day = startOfLocalDay(date);
  const offset = (day.getDay() + 1) % 7;
  return addDays(day, -offset);
}

function formatDateTime(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDate(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
}

const ONE_HOUR_MS = 60 * 60 * 1000;

function computeOverlappingIds(items: CRMDemoMeetingDto[]): Set<string> {
  const ids = new Set<string>();
  const sorted = items
    .map((item) => ({
      id: item.id,
      time: new Date(item.meetingAt).getTime(),
      key: dateKey(new Date(item.meetingAt)),
    }))
    .filter((item) => !Number.isNaN(item.time))
    .sort((a, b) => a.time - b.time);

  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (sorted[j].key !== sorted[i].key) break;
      if (sorted[j].time - sorted[i].time >= ONE_HOUR_MS) break;
      ids.add(sorted[i].id);
      ids.add(sorted[j].id);
    }
  }
  return ids;
}

export default function CRMDemoMeetings() {
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [calendarMode, setCalendarMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());

  // Filters
  const [search, setSearch] = useState('');
  const [presenterUserId, setPresenterUserId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Data
  const [leads, setLeads] = useState<CRMLeadDto[]>([]);
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [listItems, setListItems] = useState<CRMDemoMeetingDto[]>([]);
  const [calendarItems, setCalendarItems] = useState<CRMDemoMeetingDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Create / Edit drawer
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<CRMDemoMeetingDto | null>(null);
  const [form, setForm] = useState<{
    crmLeadId: string;
    organizationAgentId: string;
    meetingAt: string;
    presenterUserId: string;
    status: DemoMeetingStatus;
    result: string;
    notes: string;
  }>({
    crmLeadId: '',
    organizationAgentId: '',
    meetingAt: '',
    presenterUserId: '',
    status: 'Scheduled',
    result: '',
    notes: '',
  });

  // Record result drawer
  const [resultMeeting, setResultMeeting] = useState<CRMDemoMeetingDto | null>(null);
  const [resultDrawerOpen, setResultDrawerOpen] = useState(false);
  const [resultForm, setResultForm] = useState<{
    status: DemoMeetingResultStatus;
    result: string;
    notes: string;
  }>({
    status: 'Completed',
    result: '',
    notes: '',
  });

  // Reschedule drawer
  const [rescheduleMeeting, setRescheduleMeeting] = useState<CRMDemoMeetingDto | null>(null);
  const [rescheduleDrawerOpen, setRescheduleDrawerOpen] = useState(false);
  const [rescheduleAt, setRescheduleAt] = useState('');

  // Cancel drawer
  const [cancelMeeting, setCancelMeeting] = useState<CRMDemoMeetingDto | null>(null);
  const [cancelDrawerOpen, setCancelDrawerOpen] = useState(false);
  const [cancelForm, setCancelForm] = useState({ reason: '', notes: '' });

  const calendarModel = useMemo(() => {
    if (calendarMode === 'week') {
      const start = jalaliWeekStart(cursorDate);
      const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
      const end = days[6];
      return {
        start,
        end,
        days,
        title: `${PERSIAN_MONTH_DAY.format(start)} تا ${PERSIAN_MONTH_DAY.format(end)}`,
        monthStart: start,
        monthEnd: end,
      };
    }

    const info = jalaliMonthInfo(cursorDate);
    const gridStart = addDays(info.start, -info.offset);
    const cellCount = Math.ceil((info.offset + info.daysInMonth) / 7) * 7;
    const days = Array.from({ length: cellCount }, (_, index) => addDays(gridStart, index));
    const monthEnd = addDays(info.nextStart, -1);
    return {
      start: gridStart,
      end: days[days.length - 1],
      days,
      title: PERSIAN_MONTH_YEAR.format(info.start),
      monthStart: info.start,
      monthEnd,
    };
  }, [calendarMode, cursorDate]);

  const calendarStartIso = useMemo(
    () => startOfDayIso(calendarModel.start),
    [calendarModel.start],
  );
  const calendarEndIso = useMemo(() => endOfDayIso(calendarModel.end), [calendarModel.end]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const response = await crmDemoMeetingApi.list({
        search: search.trim() || undefined,
        presenterUserId: presenterUserId !== 'all' ? presenterUserId : undefined,
        status: statusFilter !== 'all' ? (statusFilter as DemoMeetingStatus) : undefined,
        from: fromDate ? startOfDayIso(new Date(`${fromDate}T00:00:00`)) : undefined,
        to: toDate ? endOfDayIso(new Date(`${toDate}T00:00:00`)) : undefined,
      });
      setListItems(response.data);
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در بارگذاری جلسات دمو'));
    } finally {
      setLoading(false);
    }
  }, [search, presenterUserId, statusFilter, fromDate, toDate]);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const response = await crmDemoMeetingApi.calendar(calendarStartIso, calendarEndIso, {
        presenterUserId: presenterUserId !== 'all' ? presenterUserId : undefined,
        status: statusFilter !== 'all' ? (statusFilter as DemoMeetingStatus) : undefined,
      });
      setCalendarItems(response.data);
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در بارگذاری تقویم جلسات دمو'));
    } finally {
      setLoading(false);
    }
  }, [calendarStartIso, calendarEndIso, presenterUserId, statusFilter]);

  useEffect(() => {
    if (view === 'list') {
      loadList();
    } else {
      loadCalendar();
    }
  }, [view, loadList, loadCalendar]);

  useEffect(() => {
    Promise.all([crmLeadApi.list(), organizationAgentApi.list(), userApi.list()])
      .then(([leadRes, agentRes, userRes]) => {
        setLeads(leadRes.data);
        setAgents(
          agentRes.data.map((agent) => ({
            id: agent.id,
            organizationId: agent.organizationId,
            fullName: agent.fullName,
            roleTitle: agent.roleTitle,
          })),
        );
        setUsers(userRes.data.map((user) => ({ id: user.id, username: user.username })));
      })
      .catch(() => {
        // Keep dropdowns empty if reference data cannot be loaded.
      });
  }, []);

  const reloadCurrent = useCallback(async () => {
    if (view === 'list') {
      await loadList();
    } else {
      await loadCalendar();
    }
  }, [view, loadList, loadCalendar]);

  const filteredCalendarItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return calendarItems;
    return calendarItems.filter((meeting) =>
      [
        meeting.crmLeadCode,
        meeting.organizationName,
        meeting.organizationAgentName,
        meeting.presenterUserName,
        meeting.notes,
        meeting.result,
      ].some((value) => (value || '').toLowerCase().includes(term)),
    );
  }, [calendarItems, search]);

  const calendarEventsByDay = useMemo(() => {
    const map = new Map<string, CRMDemoMeetingDto[]>();
    filteredCalendarItems.forEach((meeting) => {
      const date = new Date(meeting.meetingAt);
      if (Number.isNaN(date.getTime())) return;
      const key = dateKey(date);
      const existing = map.get(key) || [];
      existing.push(meeting);
      map.set(key, existing);
    });
    map.forEach((events) =>
      events.sort((a, b) => new Date(a.meetingAt).getTime() - new Date(b.meetingAt).getTime()),
    );
    return map;
  }, [filteredCalendarItems]);

  const calendarOverlappingIds = useMemo(
    () => computeOverlappingIds(filteredCalendarItems),
    [filteredCalendarItems],
  );

  const listOverlappingIds = useMemo(
    () => computeOverlappingIds(listItems),
    [listItems],
  );

  const todayKey = dateKey(new Date());

  const selectedLead = useMemo(
    () => leads.find((lead) => lead.id === form.crmLeadId),
    [leads, form.crmLeadId],
  );
  const formAgents = useMemo(
    () =>
      selectedLead
        ? agents.filter((agent) => agent.organizationId === selectedLead.organizationId)
        : [],
    [agents, selectedLead],
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    presenterUserId !== 'all' ||
    statusFilter !== 'all' ||
    fromDate !== '' ||
    toDate !== '';

  const resetFilters = () => {
    setSearch('');
    setPresenterUserId('all');
    setStatusFilter('all');
    setFromDate('');
    setToDate('');
  };

  const shiftCalendar = (direction: -1 | 1) => {
    setCursorDate((prev) => {
      if (calendarMode === 'week') return addDays(prev, direction * 7);
      const info = jalaliMonthInfo(prev);
      return direction === 1 ? info.nextStart : addDays(info.start, -1);
    });
  };

  const openCreateDrawer = () => {
    setEditingMeeting(null);
    setForm({
      crmLeadId: '',
      organizationAgentId: '',
      meetingAt: toDateTimeLocal(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      presenterUserId: '',
      status: 'Scheduled',
      result: '',
      notes: '',
    });
    setFormDrawerOpen(true);
  };

  const openEditDrawer = (meeting: CRMDemoMeetingDto) => {
    setEditingMeeting(meeting);
    setForm({
      crmLeadId: meeting.crmLeadId,
      organizationAgentId: meeting.organizationAgentId || '',
      meetingAt: toDateTimeLocal(meeting.meetingAt),
      presenterUserId: meeting.presenterUserId || '',
      status: meeting.status,
      result: meeting.result || '',
      notes: meeting.notes || '',
    });
    setFormDrawerOpen(true);
  };

  const handleFormLeadChange = (leadId: string) => {
    const lead = leads.find((item) => item.id === leadId);
    const defaultAgent =
      lead?.agentId &&
      agents.some(
        (agent) => agent.id === lead.agentId && agent.organizationId === lead.organizationId,
      )
        ? lead.agentId
        : '';
    setForm((prev) => ({
      ...prev,
      crmLeadId: leadId,
      organizationAgentId: defaultAgent,
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.crmLeadId) {
      toast.error('انتخاب سرنخ الزامی است');
      return;
    }
    if (!form.meetingAt) {
      toast.error('تاریخ و ساعت جلسه را مشخص کنید');
      return;
    }

    const payload = {
      crmLeadId: form.crmLeadId,
      organizationAgentId: form.organizationAgentId || undefined,
      meetingAt: toIso(form.meetingAt),
      presenterUserId: form.presenterUserId || undefined,
      status: form.status,
      result: form.result.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };

    setSubmitting(true);
    try {
      if (editingMeeting) {
        await crmDemoMeetingApi.update(editingMeeting.id, {
          id: editingMeeting.id,
          ...payload,
        });
        toast.success('جلسه دمو با موفقیت ویرایش شد');
      } else {
        await crmDemoMeetingApi.create(payload);
        toast.success('جلسه دمو با موفقیت زمان‌بندی شد');
      }
      setFormDrawerOpen(false);
      await reloadCurrent();
    } catch (error: any) {
      toast.error(
        getErrorMessage(
          error,
          editingMeeting ? 'خطا در ویرایش جلسه دمو' : 'خطا در زمان‌بندی جلسه دمو',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openResultDrawer = (meeting: CRMDemoMeetingDto) => {
    setResultMeeting(meeting);
    setResultForm({
      status: 'Completed',
      result: meeting.result || '',
      notes: meeting.notes || '',
    });
    setResultDrawerOpen(true);
  };

  const handleResultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultMeeting || submitting) return;
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.recordResult(resultMeeting.id, {
        status: resultForm.status,
        result: resultForm.result.trim() || undefined,
        notes: resultForm.notes.trim() || undefined,
      });
      toast.success('نتیجه جلسه دمو با موفقیت ثبت شد');
      setResultDrawerOpen(false);
      await reloadCurrent();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ثبت نتیجه جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  const openRescheduleDrawer = (meeting: CRMDemoMeetingDto) => {
    if (meeting.status !== 'Scheduled') {
      toast.error('فقط جلسات برنامه‌ریزی‌شده قابل تغییر زمان هستند');
      return;
    }
    setRescheduleMeeting(meeting);
    setRescheduleAt(toDateTimeLocal(meeting.meetingAt));
    setRescheduleDrawerOpen(true);
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleMeeting || submitting) return;
    if (!rescheduleAt) {
      toast.error('تاریخ و ساعت جدید جلسه را مشخص کنید');
      return;
    }
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.reschedule(rescheduleMeeting.id, {
        meetingAt: toIso(rescheduleAt),
      });
      toast.success('زمان جلسه دمو با موفقیت تغییر یافت');
      setRescheduleDrawerOpen(false);
      await reloadCurrent();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در تغییر زمان جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  const openCancelDrawer = (meeting: CRMDemoMeetingDto) => {
    setCancelMeeting(meeting);
    setCancelForm({ reason: '', notes: '' });
    setCancelDrawerOpen(true);
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelMeeting || submitting) return;
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.cancel(cancelMeeting.id, {
        reason: cancelForm.reason.trim() || undefined,
        notes: cancelForm.notes.trim() || undefined,
      });
      toast.success('جلسه دمو لغو شد');
      setCancelDrawerOpen(false);
      await reloadCurrent();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در لغو جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  const renderCalendarEvent = (meeting: CRMDemoMeetingDto, compact: boolean) => {
    const style = EVENT_STYLE[meeting.status];
    const overlapping = calendarOverlappingIds.has(meeting.id);
    return (
      <button
        key={meeting.id}
        type="button"
        onClick={() => openEditDrawer(meeting)}
        title={
          overlapping
            ? 'احتمال هم‌پوشانی زمانی با جلسه دیگر — برای مشاهده جزئیات کلیک کنید'
            : 'برای مشاهده و ویرایش جلسه کلیک کنید'
        }
        className={`w-full rounded-lg border p-1.5 text-right transition-all duration-150 ${style.container} ${
          overlapping ? 'ring-2 ring-amber-300/80 ring-offset-1' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className={`flex items-center gap-1 text-[10px] font-medium tabular-nums ${style.time}`}>
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
            {formatTime(meeting.meetingAt)}
          </span>
          {overlapping && (
            <AlertTriangle
              className="h-3 w-3 shrink-0 text-amber-500"
              aria-label="احتمال هم‌پوشانی زمانی"
            />
          )}
        </div>
        <p
          className={`mt-0.5 truncate font-medium ${
            compact ? 'text-[11px]' : 'text-xs'
          } ${meeting.status === 'Cancelled' ? 'line-through' : ''}`}
        >
          {meeting.organizationName}
        </p>
        {!compact && (
          <>
            <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500 tabular-nums">
              {meeting.crmLeadCode}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-slate-500">
              {meeting.presenterUserName ? `ارائه‌دهنده: ${meeting.presenterUserName}` : 'بدون ارائه‌دهنده'}
            </p>
          </>
        )}
      </button>
    );
  };

  const totalShown = view === 'list' ? listItems.length : filteredCalendarItems.length;
  const overlappingCount =
    view === 'list' ? listOverlappingIds.size : calendarOverlappingIds.size;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              جلسات دمو
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {totalShown} جلسه
            </Badge>
            {overlappingCount > 0 && (
              <Badge variant="warning" className="tabular-nums">
                <AlertTriangle className="h-3 w-3" />
                {overlappingCount} جلسه با هم‌پوشانی زمانی
              </Badge>
            )}
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            مدیریت زمان‌بندی، برگزاری و پیگیری جلسات نمایش نرم‌افزار
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={reloadCurrent} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
          <Button size="sm" onClick={openCreateDrawer}>
            <Plus className="h-4 w-4" />
            زمان‌بندی جلسه دمو
          </Button>
        </div>
      </div>

      {/* View Toggle + Filters Toolbar */}
      <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as 'calendar' | 'list')}
          >
            <TabsList>
              <TabsTrigger value="calendar" className="gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-indigo-500" />
                نمای تقویم
              </TabsTrigger>
              <TabsTrigger value="list" className="gap-1.5">
                <ListIcon className="h-3.5 w-3.5 text-slate-500" />
                نمای لیست
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {view === 'calendar' && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">نمای تقویم:</span>
              <Tabs
                value={calendarMode}
                onValueChange={(value) => setCalendarMode(value as 'month' | 'week')}
              >
                <TabsList>
                  <TabsTrigger value="month">ماهانه</TabsTrigger>
                  <TabsTrigger value="week">هفتگی</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="جستجو بر اساس سازمان، کد سرنخ، توضیحات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9"
            />
          </div>
          <div className="min-w-0 w-[180px]">
            <Select value={presenterUserId} onValueChange={setPresenterUserId}>
              <SelectTrigger className="w-full min-w-0">
                <SelectValue placeholder="ارائه‌دهنده" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه ارائه‌دهنده‌ها</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.username}
                  </SelectItem>
                ))}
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
                {(Object.keys(DEMO_STATUS_META) as DemoMeetingStatus[]).map((status) => (
                  <SelectItem key={status} value={status}>
                    {DEMO_STATUS_META[status].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {view === 'list' && (
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="whitespace-nowrap text-[11px] text-slate-500 shrink-0">از تاریخ</span>
                <Input
                  type="date"
                  dir="ltr"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-[150px] shrink-0 min-w-0 tabular-nums"
                />
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="whitespace-nowrap text-[11px] text-slate-500 shrink-0">تا تاریخ</span>
                <Input
                  type="date"
                  dir="ltr"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-[150px] shrink-0 min-w-0 tabular-nums"
                />
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <Button
              size="sm"
              variant="ghost"
              onClick={resetFilters}
              className="text-slate-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              حذف فیلترها
            </Button>
          )}
        </div>
      </div>

      {/* Calendar View */}
      {view === 'calendar' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => shiftCalendar(-1)}
                aria-label="دوره قبل"
              >
                <ChevronRight className="h-3.5 w-3.5" />
                قبلی
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setCursorDate(new Date())}>
                امروز
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => shiftCalendar(1)}
                aria-label="دوره بعد"
              >
                بعدی
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-500" />}
              <span className="text-sm font-semibold tracking-tight text-slate-900 tabular-nums">
                {calendarModel.title}
              </span>
            </div>
          </div>

          {calendarMode === 'month' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-7 gap-2">
                {WEEKDAY_LABELS.map((label) => (
                  <div
                    key={label}
                    className="rounded-lg bg-slate-50/75 py-2 text-center text-[11px] font-semibold text-slate-500"
                  >
                    {label}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {calendarModel.days.map((day) => {
                  const key = dateKey(day);
                  const events = calendarEventsByDay.get(key) || [];
                  const isToday = key === todayKey;
                  const isInMonth =
                    day.getTime() >= calendarModel.monthStart.getTime() &&
                    day.getTime() <= calendarModel.monthEnd.getTime();
                  return (
                    <div
                      key={key}
                      title={PERSIAN_MONTH_DAY.format(day)}
                      className={`min-h-[122px] rounded-xl border p-2 transition-colors ${
                        isToday
                          ? 'border-indigo-300 bg-indigo-50/30'
                          : 'border-slate-200/80 bg-white'
                      } ${isInMonth ? '' : 'bg-slate-50/50'}`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-1">
                        <span
                          className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-md px-1 text-[11px] font-semibold tabular-nums ${
                            isToday
                              ? 'bg-indigo-600 text-white'
                              : isInMonth
                                ? 'text-slate-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {PERSIAN_DAY.format(day)}
                        </span>
                        {events.length > 0 && (
                          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 tabular-nums">
                            {events.length}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        {events.map((meeting) => renderCalendarEvent(meeting, true))}
                      </div>
                    </div>
                  );
                })}
              </div>
              {!loading && filteredCalendarItems.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-white/70 py-10 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Inbox className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-800">
                    جلسه دمویی در این بازه یافت نشد
                  </p>
                  <p className="text-xs text-slate-500">
                    فیلترها را تغییر دهید یا یک جلسه دمو جدید زمان‌بندی کنید.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-7">
              {calendarModel.days.map((day) => {
                const key = dateKey(day);
                const events = calendarEventsByDay.get(key) || [];
                const isToday = key === todayKey;
                return (
                  <div
                    key={key}
                    className={`flex min-h-[240px] flex-col rounded-xl border p-2.5 ${
                      isToday
                        ? 'border-indigo-300 bg-indigo-50/30'
                        : 'border-slate-200/80 bg-white'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-1 border-b border-slate-100 pb-2">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-medium text-slate-500">
                          {PERSIAN_WEEKDAY_SHORT.format(day)}
                        </span>
                        <span
                          className={`text-sm font-semibold tabular-nums ${
                            isToday ? 'text-indigo-700' : 'text-slate-900'
                          }`}
                        >
                          {PERSIAN_DAY.format(day)}
                        </span>
                      </div>
                      {events.length > 0 && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums">
                          {events.length}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {events.length === 0 ? (
                        <p className="pt-4 text-center text-[11px] text-slate-300">بدون جلسه</p>
                      ) : (
                        events.map((meeting) => renderCalendarEvent(meeting, false))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>زمان جلسه</TableHead>
                <TableHead>سازمان / سرنخ</TableHead>
                <TableHead>نماینده سازمان</TableHead>
                <TableHead>ارائه‌دهنده</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>نتیجه / توضیحات</TableHead>
                <TableHead className="text-left">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && listItems.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                      <span className="text-xs">در حال بارگذاری جلسات دمو...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : listItems.length > 0 ? (
                listItems.map((meeting) => {
                  const meta = DEMO_STATUS_META[meeting.status];
                  const overlapping = listOverlappingIds.has(meeting.id);
                  return (
                    <TableRow key={meeting.id}>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="whitespace-nowrap text-xs font-medium text-slate-800 tabular-nums">
                            {formatIntegerDate(meeting.meetingAt)}
                          </span>
                          <span className="whitespace-nowrap text-[11px] text-slate-500 tabular-nums">
                            {formatTime(meeting.meetingAt)}
                          </span>
                          {overlapping && (
                            <span
                              className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20"
                              title="فاصله زمانی کمتر از یک ساعت با جلسه دیگر"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              هم‌پوشانی زمانی
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Link
                            to={`/crm-leads/${meeting.crmLeadId}`}
                            className="text-[13px] font-medium text-slate-900 transition-colors hover:text-indigo-600"
                          >
                            {meeting.organizationName}
                          </Link>
                          <div>
                            <span
                              dir="ltr"
                              className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 tabular-nums"
                            >
                              {meeting.crmLeadCode}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {meeting.organizationAgentName ? (
                          <div className="space-y-0.5">
                            <p className="text-xs font-medium text-slate-800">
                              {meeting.organizationAgentName}
                            </p>
                            {meeting.organizationAgentRoleTitle && (
                              <p className="text-[11px] text-slate-500">
                                {meeting.organizationAgentRoleTitle}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-slate-700">
                        {meeting.presenterUserName || (
                          <span className="text-slate-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={meta.variant}>
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[240px] text-xs leading-relaxed text-slate-600">
                        {meeting.result && (
                          <p className="text-slate-700">{meeting.result}</p>
                        )}
                        {meeting.notes && (
                          <p className="whitespace-pre-wrap text-slate-500">{meeting.notes}</p>
                        )}
                        {!meeting.result && !meeting.notes && (
                          <span className="text-slate-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-left">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {meeting.status === 'Scheduled' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => openResultDrawer(meeting)}
                                className="h-8"
                              >
                                ثبت نتیجه
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openRescheduleDrawer(meeting)}
                                className="h-8"
                              >
                                تغییر زمان
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => openCancelDrawer(meeting)}
                                className="h-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                              >
                                لغو
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditDrawer(meeting)}
                            className="h-8 w-8 p-0 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            title="ویرایش جلسه"
                            aria-label="ویرایش جلسه"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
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
                        هیچ جلسه دمویی یافت نشد
                      </p>
                      <p className="text-xs text-slate-500">
                        فیلترها را تغییر دهید یا یک جلسه دمو جدید زمان‌بندی کنید.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / Edit Demo Meeting Drawer */}
      <FormDrawer
        open={formDrawerOpen}
        onOpenChange={setFormDrawerOpen}
        title={editingMeeting ? 'ویرایش جلسه دمو' : 'زمان‌بندی جلسه دمو'}
        description={
          editingMeeting
            ? 'اطلاعات جلسه دمو را ویرایش کنید.'
            : 'جلسه نمایش نرم‌افزار را برای سرنخ مورد نظر زمان‌بندی کنید.'
        }
        width="lg"
      >
        <form onSubmit={handleFormSubmit} className="space-y-5">
          {editingMeeting && editingMeeting.status === 'Scheduled' && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="mb-2 text-xs font-medium text-slate-600">اقدامات سریع جلسه</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setFormDrawerOpen(false);
                    openResultDrawer(editingMeeting);
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ثبت نتیجه
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setFormDrawerOpen(false);
                    openRescheduleDrawer(editingMeeting);
                  }}
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  تغییر زمان
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => {
                    setFormDrawerOpen(false);
                    openCancelDrawer(editingMeeting);
                  }}
                >
                  <XCircle className="h-3.5 w-3.5" />
                  لغو جلسه
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="meetingLeadId">
              سرنخ <span className="text-rose-500">*</span>
            </Label>
            <Select value={form.crmLeadId} onValueChange={handleFormLeadChange}>
              <SelectTrigger id="meetingLeadId">
                <SelectValue placeholder="انتخاب سرنخ..." />
              </SelectTrigger>
              <SelectContent>
                {leads.map((lead) => (
                  <SelectItem key={lead.id} value={lead.id}>
                    {lead.organizationName} ({lead.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {leads.length === 0 && (
              <p className="text-[11px] text-amber-600">
                سرنخی در دسترس نیست؛ ابتدا از بخش سرنخ‌ها یک سرنخ ایجاد کنید.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="meetingAgentId">نماینده سازمان</Label>
            <Select
              value={form.organizationAgentId}
              onValueChange={(value) =>
                setForm((prev) => ({ ...prev, organizationAgentId: value }))
              }
            >
              <SelectTrigger id="meetingAgentId">
                <SelectValue
                  placeholder={
                    form.crmLeadId
                      ? 'پیش‌فرض: نماینده اصلی سرنخ'
                      : 'ابتدا سرنخ را انتخاب کنید'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {formAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.fullName}
                    {agent.roleTitle ? ` — ${agent.roleTitle}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedLead && formAgents.length === 0 && (
              <p className="text-[11px] text-slate-400">
                برای سازمان این سرنخ نماینده‌ای ثبت نشده است؛ جلسه بدون نماینده نیز قابل ثبت است.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="meetingAtInput">
                تاریخ و ساعت جلسه <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="meetingAtInput"
                type="datetime-local"
                dir="ltr"
                className="tabular-nums"
                value={form.meetingAt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, meetingAt: e.target.value }))
                }
              />
              {form.meetingAt && !Number.isNaN(new Date(form.meetingAt).getTime()) && (
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {new Date(form.meetingAt).toLocaleString('fa-IR')}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="meetingPresenterId">ارائه‌دهنده</Label>
              <Select
                value={form.presenterUserId}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, presenterUserId: value }))
                }
              >
                <SelectTrigger id="meetingPresenterId">
                  <SelectValue placeholder="انتخاب ارائه‌دهنده..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {editingMeeting && (
            <div className="space-y-1.5">
              <Label htmlFor="meetingStatus">وضعیت جلسه</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, status: value as DemoMeetingStatus }))
                }
              >
                <SelectTrigger id="meetingStatus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(DEMO_STATUS_META) as DemoMeetingStatus[]).map((status) => (
                    <SelectItem key={status} value={status}>
                      {DEMO_STATUS_META[status].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {(editingMeeting ? form.status !== 'Scheduled' : false) && (
            <div className="space-y-1.5">
              <Label htmlFor="meetingResult">نتیجه / جمع‌بندی جلسه</Label>
              <Input
                id="meetingResult"
                value={form.result}
                onChange={(e) => setForm((prev) => ({ ...prev, result: e.target.value }))}
                placeholder="نتیجه برگزاری یا لغو جلسه..."
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="meetingNotes">توضیحات</Label>
            <textarea
              id="meetingNotes"
              className={TEXTAREA_CLASS}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="نکات هماهنگی یا توضیحات جلسه..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setFormDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit" disabled={submitting || leads.length === 0}>
              <Save className="h-3.5 w-3.5" />
              {editingMeeting ? 'ذخیره تغییرات' : 'زمان‌بندی جلسه'}
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Record Result Drawer */}
      <FormDrawer
        open={resultDrawerOpen}
        onOpenChange={setResultDrawerOpen}
        title="ثبت نتیجه جلسه دمو"
        description="نتیجه برگزاری جلسه نمایش نرم‌افزار را ثبت کنید."
        width="md"
      >
        <form onSubmit={handleResultSubmit} className="space-y-5">
          {resultMeeting && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <div>
                <p className="text-xs text-slate-500">
                  {formatDateTime(resultMeeting.meetingAt)}
                </p>
                <p className="text-[13px] font-semibold text-slate-900">
                  {resultMeeting.organizationName}
                </p>
              </div>
              <span
                dir="ltr"
                className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
              >
                {resultMeeting.crmLeadCode}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="resultStatus">
              نتیجه جلسه <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={resultForm.status}
              onValueChange={(value) =>
                setResultForm((prev) => ({
                  ...prev,
                  status: value as DemoMeetingResultStatus,
                }))
              }
            >
              <SelectTrigger id="resultStatus">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Completed">برگزار شده</SelectItem>
                <SelectItem value="NoShow">عدم حضور</SelectItem>
                <SelectItem value="Cancelled">لغو شده</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="resultText">نتیجه / جمع‌بندی جلسه</Label>
            <Input
              id="resultText"
              value={resultForm.result}
              onChange={(e) => setResultForm((prev) => ({ ...prev, result: e.target.value }))}
              placeholder="مثلاً: جلسه برگزار شد و مشتری برای مرحله بعد اعلام آمادگی کرد..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="resultNotes">توضیحات</Label>
            <textarea
              id="resultNotes"
              className={TEXTAREA_CLASS}
              value={resultForm.notes}
              onChange={(e) => setResultForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="جزئیات بیشتر درباره جلسه..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setResultDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <CheckCircle2 className="h-4 w-4" />
              ثبت نتیجه جلسه
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Reschedule Drawer */}
      <FormDrawer
        open={rescheduleDrawerOpen}
        onOpenChange={setRescheduleDrawerOpen}
        title="تغییر زمان جلسه دمو"
        description="فقط جلسات برنامه‌ریزی‌شده قابل جابه‌جایی هستند."
        width="sm"
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-5">
          {rescheduleMeeting && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <p className="text-xs text-slate-500">{rescheduleMeeting.organizationName}</p>
              <p className="text-[13px] font-semibold text-slate-900 tabular-nums">
                زمان فعلی: {formatDateTime(rescheduleMeeting.meetingAt)}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="rescheduleAtInput">
              تاریخ و ساعت جدید <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="rescheduleAtInput"
              type="datetime-local"
              dir="ltr"
              className="tabular-nums"
              value={rescheduleAt}
              onChange={(e) => setRescheduleAt(e.target.value)}
            />
            {rescheduleAt && !Number.isNaN(new Date(rescheduleAt).getTime()) && (
              <p className="text-[11px] text-slate-400 tabular-nums">
                {new Date(rescheduleAt).toLocaleString('fa-IR')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRescheduleDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <CalendarClock className="h-4 w-4" />
              ثبت زمان جدید
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Cancel Drawer */}
      <FormDrawer
        open={cancelDrawerOpen}
        onOpenChange={setCancelDrawerOpen}
        title="لغو جلسه دمو"
        description="لغو جلسه را با ذکر دلیل ثبت کنید."
        width="sm"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-5">
          {cancelMeeting && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <p className="text-xs text-slate-500">{cancelMeeting.organizationName}</p>
              <p className="text-[13px] font-semibold text-slate-900 tabular-nums">
                زمان جلسه: {formatDateTime(cancelMeeting.meetingAt)}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cancelReason">دلیل لغو</Label>
            <Input
              id="cancelReason"
              value={cancelForm.reason}
              onChange={(e) => setCancelForm((prev) => ({ ...prev, reason: e.target.value }))}
              placeholder="مثلاً: درخواست مشتری برای تعویق..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cancelNotes">توضیحات</Label>
            <textarea
              id="cancelNotes"
              className={TEXTAREA_CLASS}
              value={cancelForm.notes}
              onChange={(e) => setCancelForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="توضیحات تکمیلی..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setCancelDrawerOpen(false)}>
              بازگشت
            </Button>
            <Button type="submit" variant="destructive" disabled={submitting}>
              <XCircle className="h-4 w-4" />
              ثبت لغو جلسه
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}

function formatIntegerDate(value?: string | null): string {
  return formatDate(value);
}
