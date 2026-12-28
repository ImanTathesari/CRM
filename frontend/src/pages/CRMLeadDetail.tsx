import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CRMLead360Dto,
  CRMFollowUpDto,
  CRMDemoMeetingDto,
  CRMLeadTimelineItemDto,
  DemoMeetingStatus,
  DemoMeetingResultStatus,
} from '@/types/api';
import {
  crmLeadApi,
  crmContactApi,
  crmFollowUpApi,
  crmDemoMeetingApi,
  crmLeadAssignmentApi,
  crmStatusApi,
  lossReasonApi,
  userApi,
  organizationAgentApi,
  followUpResultApi,
} from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { BadgeProps } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { FormDrawer } from '@/components/ui/form-drawer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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
  RefreshCw,
  ArrowRight,
  UserPlus,
  PhoneCall,
  CalendarPlus,
  Presentation,
  Sparkles,
  CalendarClock,
  UserCheck,
  Inbox,
  Save,
  CheckCircle2,
  History,
  AlertTriangle,
  XCircle,
  Clock,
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

const TEMPERATURE_META: Record<
  string,
  { label: string; variant: BadgeProps['variant']; dot: string }
> = {
  Cold: { label: 'سرد', variant: 'secondary', dot: 'bg-slate-400' },
  Warm: { label: 'گرم', variant: 'warning', dot: 'bg-amber-500' },
  Hot: { label: 'داغ', variant: 'destructive', dot: 'bg-rose-500' },
};

const DEMO_STATUS_META: Record<
  DemoMeetingStatus,
  { label: string; variant: BadgeProps['variant']; dot: string }
> = {
  Scheduled: { label: 'برنامه‌ریزی‌شده', variant: 'info', dot: 'bg-sky-500' },
  Completed: { label: 'برگزار شده', variant: 'success', dot: 'bg-emerald-500' },
  NoShow: { label: 'عدم حضور', variant: 'warning', dot: 'bg-amber-500' },
  Cancelled: { label: 'لغو شده', variant: 'destructive', dot: 'bg-rose-500' },
};

const FOLLOWUP_STATUS_META: Record<
  string,
  { label: string; variant: BadgeProps['variant']; dot: string }
> = {
  Open: { label: 'در انتظار پیگیری', variant: 'warning', dot: 'bg-amber-500' },
  Completed: { label: 'انجام‌شده', variant: 'success', dot: 'bg-emerald-500' },
  Cancelled: { label: 'لغو شده', variant: 'secondary', dot: 'bg-slate-400' },
};

const TIMELINE_META: Record<
  string,
  { label: string; icon: typeof Sparkles; tone: string }
> = {
  created: {
    label: 'ایجاد سرنخ',
    icon: Sparkles,
    tone: 'bg-indigo-50 text-indigo-600 ring-indigo-600/10',
  },
  contact: {
    label: 'تماس',
    icon: PhoneCall,
    tone: 'bg-sky-50 text-sky-600 ring-sky-600/10',
  },
  followUp: {
    label: 'پیگیری',
    icon: CalendarClock,
    tone: 'bg-amber-50 text-amber-600 ring-amber-600/10',
  },
  demoMeeting: {
    label: 'جلسه دمو',
    icon: Presentation,
    tone: 'bg-violet-50 text-violet-600 ring-violet-600/10',
  },
  assignment: {
    label: 'ارجاع',
    icon: UserCheck,
    tone: 'bg-emerald-50 text-emerald-600 ring-emerald-600/10',
  },
  statusChange: {
    label: 'تغییر وضعیت',
    icon: RefreshCw,
    tone: 'bg-slate-100 text-slate-600 ring-slate-500/10',
  },
};

type Option = { id: string; name: string };
type UserOption = { id: string; username: string; role?: string; isActive?: boolean };
type AgentOption = {
  id: string;
  organizationId: string;
  fullName: string;
  roleTitle?: string;
  mobile?: string;
};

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

function InfoItem({
  label,
  children,
  ltr = false,
}: {
  label: string;
  children: React.ReactNode;
  ltr?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <div className="break-words text-[13px] text-slate-800">
        {ltr ? (
          <span dir="ltr" className="inline-block font-mono text-[12px] tabular-nums">
            {children}
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function EmptyRow({
  colSpan,
  title,
  description,
}: {
  colSpan: number;
  title: string;
  description?: string;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="py-14 text-center">
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Inbox className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">{title}</p>
          {description && <p className="text-xs text-slate-500">{description}</p>}
        </div>
      </TableCell>
    </TableRow>
  );
}

function TimelineStatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  if (status in DEMO_STATUS_META) {
    const meta = DEMO_STATUS_META[status as DemoMeetingStatus];
    return (
      <Badge variant={meta.variant}>
        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
        {meta.label}
      </Badge>
    );
  }
  if (status in FOLLOWUP_STATUS_META) {
    const meta = FOLLOWUP_STATUS_META[status];
    return (
      <Badge variant={meta.variant}>
        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
        {meta.label}
      </Badge>
    );
  }
  return <Badge variant="secondary">{status}</Badge>;
}

export default function CRMLeadDetail() {
  const { id } = useParams<{ id: string }>();

  const [data, setData] = useState<CRMLead360Dto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('timeline');

  // Reference data
  const [statuses, setStatuses] = useState<{ id: string; name: string; color: string }[]>([]);
  const [lossReasons, setLossReasons] = useState<Option[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [allAgents, setAllAgents] = useState<AgentOption[]>([]);
  const [results, setResults] = useState<Option[]>([]);

  // Quick action drawers
  const [statusDrawerOpen, setStatusDrawerOpen] = useState(false);
  const [statusForm, setStatusForm] = useState({
    statusId: '',
    lossReasonId: '',
    statusDescription: '',
  });

  const [assignDrawerOpen, setAssignDrawerOpen] = useState(false);
  const [assignForm, setAssignForm] = useState({
    toUserId: '',
    reason: '',
    transferOpenFollowUps: true,
  });

  const [contactDrawerOpen, setContactDrawerOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    organizationAgentId: '',
    contactAt: '',
    followUpResultId: '',
    notes: '',
  });

  const [followUpDrawerOpen, setFollowUpDrawerOpen] = useState(false);
  const [followUpForm, setFollowUpForm] = useState({
    scheduledAt: '',
    assignedUserId: '',
    notes: '',
  });

  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const [demoForm, setDemoForm] = useState({
    organizationAgentId: '',
    meetingAt: '',
    presenterUserId: '',
    notes: '',
  });

  // Follow-up quick actions
  const [selectedFollowUp, setSelectedFollowUp] = useState<CRMFollowUpDto | null>(null);
  const [completeDrawerOpen, setCompleteDrawerOpen] = useState(false);
  const [completeForm, setCompleteForm] = useState({
    completedAt: '',
    followUpResultId: '',
    notes: '',
    scheduleNext: false,
    nextScheduledAt: '',
    nextNotes: '',
  });
  const [rescheduleFollowUpOpen, setRescheduleFollowUpOpen] = useState(false);
  const [rescheduleFollowUpAt, setRescheduleFollowUpAt] = useState('');

  // Demo meeting actions
  const [selectedDemo, setSelectedDemo] = useState<CRMDemoMeetingDto | null>(null);
  const [demoResultDrawerOpen, setDemoResultDrawerOpen] = useState(false);
  const [demoResultForm, setDemoResultForm] = useState<{
    status: DemoMeetingResultStatus;
    result: string;
    notes: string;
  }>({
    status: 'Completed',
    result: '',
    notes: '',
  });
  const [demoRescheduleOpen, setDemoRescheduleOpen] = useState(false);
  const [demoRescheduleAt, setDemoRescheduleAt] = useState('');
  const [demoCancelOpen, setDemoCancelOpen] = useState(false);
  const [demoCancelForm, setDemoCancelForm] = useState({ reason: '', notes: '' });

  const load360 = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setLoadError('شناسه سرنخ نامعتبر است.');
      return;
    }
    setLoading(true);
    try {
      const response = await crmLeadApi.get360(id);
      setData(response.data);
      setLoadError(null);
    } catch (error: any) {
      const message = getErrorMessage(error, 'خطا در بارگذاری پرونده ۳۶۰ سرنخ');
      if (data) {
        toast.error(message);
      } else {
        setLoadError(message);
      }
    } finally {
      setLoading(false);
    }
  }, [id, data]);

  useEffect(() => {
    load360();
    // Only reload when the route id changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    Promise.all([
      crmStatusApi.list(),
      lossReasonApi.list(),
      userApi.list(),
      organizationAgentApi.list(),
      followUpResultApi.list(),
    ])
      .then(([statusRes, lossRes, userRes, agentRes, resultRes]) => {
        setStatuses(
          statusRes.data.map((s) => ({ id: s.id, name: s.name, color: s.color })),
        );
        setLossReasons(lossRes.data.map((l) => ({ id: l.id, name: l.name })));
        setUsers(
          userRes.data.map((u) => ({
            id: u.id,
            username: u.username,
            role: u.role,
            isActive: u.isActive,
          })),
        );
        setAllAgents(
          agentRes.data.map((a) => ({
            id: a.id,
            organizationId: a.organizationId,
            fullName: a.fullName,
            roleTitle: a.roleTitle,
            mobile: a.mobile,
          })),
        );
        setResults(resultRes.data.map((r) => ({ id: r.id, name: r.name })));
      })
      .catch(() => {
        // Reference data stays empty; pages still render with graceful fallbacks.
      });
  }, []);

  const lead = data?.lead;
  const orgAgents = useMemo(
    () => (lead ? allAgents.filter((a) => a.organizationId === lead.organizationId) : []),
    [allAgents, lead],
  );
  const assignableUsers = useMemo(
    () => users.filter((u) => u.id !== lead?.assignedUserId && u.isActive !== false),
    [users, lead?.assignedUserId],
  );
  const openFollowUpCount = useMemo(
    () => data?.followUps.filter((f) => f.status === 'Open').length ?? 0,
    [data],
  );

  const openStatusDrawer = () => {
    if (!lead) return;
    setStatusForm({
      statusId: lead.statusId,
      lossReasonId: lead.lossReasonId || '',
      statusDescription: lead.statusDescription || '',
    });
    setStatusDrawerOpen(true);
  };

  const openAssignDrawer = () => {
    if (!lead) return;
    setAssignForm({ toUserId: '', reason: '', transferOpenFollowUps: true });
    setAssignDrawerOpen(true);
  };

  const openContactDrawer = () => {
    if (!lead) return;
    const defaultAgent =
      lead.agentId && orgAgents.some((a) => a.id === lead.agentId) ? lead.agentId : '';
    setContactForm({
      organizationAgentId: defaultAgent,
      contactAt: toDateTimeLocal(new Date()),
      followUpResultId: results[0]?.id || '',
      notes: '',
    });
    setContactDrawerOpen(true);
  };

  const openFollowUpDrawer = () => {
    if (!lead) return;
    setFollowUpForm({
      scheduledAt: toDateTimeLocal(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      assignedUserId: lead.assignedUserId || '',
      notes: '',
    });
    setFollowUpDrawerOpen(true);
  };

  const openDemoDrawer = () => {
    if (!lead) return;
    const defaultAgent =
      lead.agentId && orgAgents.some((a) => a.id === lead.agentId) ? lead.agentId : '';
    setDemoForm({
      organizationAgentId: defaultAgent,
      meetingAt: toDateTimeLocal(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      presenterUserId: '',
      notes: '',
    });
    setDemoDrawerOpen(true);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || submitting) return;
    if (!statusForm.statusId) {
      toast.error('انتخاب وضعیت جدید الزامی است');
      return;
    }
    const selectedStatus = statuses.find((s) => s.id === statusForm.statusId);
    const isFailure = selectedStatus?.name.includes('ناموفق') ?? false;
    if (isFailure && !statusForm.lossReasonId) {
      toast.error('برای وضعیت ناموفق انتخاب دلیل عدم موفقیت الزامی است');
      return;
    }
    setSubmitting(true);
    try {
      await crmLeadApi.changeStatus(lead.id, {
        statusId: statusForm.statusId,
        lossReasonId: isFailure ? statusForm.lossReasonId : undefined,
        statusDescription: statusForm.statusDescription.trim() || undefined,
      });
      toast.success('وضعیت سرنخ با موفقیت تغییر یافت');
      setStatusDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در تغییر وضعیت سرنخ'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || submitting) return;
    if (!assignForm.toUserId) {
      toast.error('انتخاب کارشناس مقصد الزامی است');
      return;
    }
    setSubmitting(true);
    try {
      await crmLeadAssignmentApi.create({
        crmLeadId: lead.id,
        fromUserId: lead.assignedUserId || undefined,
        toUserId: assignForm.toUserId,
        reason: assignForm.reason.trim() || undefined,
        transferOpenFollowUps: assignForm.transferOpenFollowUps,
      });
      toast.success('سرنخ با موفقیت به کارشناس جدید ارجاع شد');
      setAssignDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ارجاع سرنخ'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || submitting) return;
    if (!contactForm.organizationAgentId) {
      toast.error('انتخاب نماینده سازمان الزامی است');
      return;
    }
    if (!contactForm.contactAt) {
      toast.error('زمان تماس را مشخص کنید');
      return;
    }
    if (!contactForm.followUpResultId) {
      toast.error('انتخاب نتیجه تماس الزامی است');
      return;
    }
    setSubmitting(true);
    try {
      await crmContactApi.create({
        crmLeadId: lead.id,
        organizationAgentId: contactForm.organizationAgentId,
        contactAt: toIso(contactForm.contactAt),
        followUpResultId: contactForm.followUpResultId,
        notes: contactForm.notes.trim() || undefined,
      });
      toast.success('تماس با موفقیت ثبت شد');
      setContactDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ثبت تماس'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || submitting) return;
    if (!followUpForm.scheduledAt) {
      toast.error('زمان پیگیری را مشخص کنید');
      return;
    }
    setSubmitting(true);
    try {
      await crmFollowUpApi.create({
        crmLeadId: lead.id,
        scheduledAt: toIso(followUpForm.scheduledAt),
        assignedUserId: followUpForm.assignedUserId || undefined,
        notes: followUpForm.notes.trim() || undefined,
      });
      toast.success('پیگیری با موفقیت زمان‌بندی شد');
      setFollowUpDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ثبت پیگیری'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || submitting) return;
    if (!demoForm.meetingAt) {
      toast.error('تاریخ و ساعت جلسه دمو را مشخص کنید');
      return;
    }
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.create({
        crmLeadId: lead.id,
        organizationAgentId: demoForm.organizationAgentId || undefined,
        meetingAt: toIso(demoForm.meetingAt),
        presenterUserId: demoForm.presenterUserId || undefined,
        status: 'Scheduled',
        notes: demoForm.notes.trim() || undefined,
      });
      toast.success('جلسه دمو با موفقیت زمان‌بندی شد');
      setDemoDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در زمان‌بندی جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  const openCompleteFollowUp = (item: CRMFollowUpDto) => {
    setSelectedFollowUp(item);
    setCompleteForm({
      completedAt: toDateTimeLocal(new Date()),
      followUpResultId: item.followUpResultId || results[0]?.id || '',
      notes: item.notes || '',
      scheduleNext: false,
      nextScheduledAt: toDateTimeLocal(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      nextNotes: '',
    });
    setCompleteDrawerOpen(true);
  };

  const handleCompleteFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFollowUp || submitting) return;
    if (!completeForm.completedAt) {
      toast.error('زمان انجام پیگیری را مشخص کنید');
      return;
    }
    if (!completeForm.followUpResultId) {
      toast.error('انتخاب نتیجه پیگیری الزامی است');
      return;
    }
    if (completeForm.scheduleNext && !completeForm.nextScheduledAt) {
      toast.error('تاریخ پیگیری بعدی را مشخص کنید');
      return;
    }
    setSubmitting(true);
    try {
      await crmFollowUpApi.complete(selectedFollowUp.id, {
        completedAt: toIso(completeForm.completedAt),
        followUpResultId: completeForm.followUpResultId,
        notes: completeForm.notes.trim() || undefined,
        scheduleNext: completeForm.scheduleNext,
        nextScheduledAt: completeForm.scheduleNext
          ? toIso(completeForm.nextScheduledAt)
          : undefined,
        nextNotes: completeForm.scheduleNext
          ? completeForm.nextNotes.trim() || undefined
          : undefined,
      });
      toast.success('نتیجه پیگیری با موفقیت ثبت شد');
      setCompleteDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ثبت نتیجه پیگیری'));
    } finally {
      setSubmitting(false);
    }
  };

  const openRescheduleFollowUp = (item: CRMFollowUpDto) => {
    setSelectedFollowUp(item);
    setRescheduleFollowUpAt(toDateTimeLocal(item.scheduledAt));
    setRescheduleFollowUpOpen(true);
  };

  const handleRescheduleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFollowUp || submitting) return;
    if (!rescheduleFollowUpAt) {
      toast.error('تاریخ و ساعت جدید را مشخص کنید');
      return;
    }
    setSubmitting(true);
    try {
      await crmFollowUpApi.reschedule(selectedFollowUp.id, {
        scheduledAt: toIso(rescheduleFollowUpAt),
      });
      toast.success('زمان پیگیری با موفقیت تغییر یافت');
      setRescheduleFollowUpOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در تغییر زمان پیگیری'));
    } finally {
      setSubmitting(false);
    }
  };

  const openDemoResultDrawer = (meeting: CRMDemoMeetingDto) => {
    setSelectedDemo(meeting);
    setDemoResultForm({
      status: 'Completed',
      result: meeting.result || '',
      notes: meeting.notes || '',
    });
    setDemoResultDrawerOpen(true);
  };

  const handleDemoResultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDemo || submitting) return;
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.recordResult(selectedDemo.id, {
        status: demoResultForm.status,
        result: demoResultForm.result.trim() || undefined,
        notes: demoResultForm.notes.trim() || undefined,
      });
      toast.success('نتیجه جلسه دمو با موفقیت ثبت شد');
      setDemoResultDrawerOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ثبت نتیجه جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  const openDemoReschedule = (meeting: CRMDemoMeetingDto) => {
    setSelectedDemo(meeting);
    setDemoRescheduleAt(toDateTimeLocal(meeting.meetingAt));
    setDemoRescheduleOpen(true);
  };

  const handleDemoRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDemo || submitting) return;
    if (!demoRescheduleAt) {
      toast.error('تاریخ و ساعت جدید جلسه را مشخص کنید');
      return;
    }
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.reschedule(selectedDemo.id, {
        meetingAt: toIso(demoRescheduleAt),
      });
      toast.success('زمان جلسه دمو با موفقیت تغییر یافت');
      setDemoRescheduleOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در تغییر زمان جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  const openDemoCancel = (meeting: CRMDemoMeetingDto) => {
    setSelectedDemo(meeting);
    setDemoCancelForm({ reason: '', notes: '' });
    setDemoCancelOpen(true);
  };

  const handleDemoCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDemo || submitting) return;
    setSubmitting(true);
    try {
      await crmDemoMeetingApi.cancel(selectedDemo.id, {
        reason: demoCancelForm.reason.trim() || undefined,
        notes: demoCancelForm.notes.trim() || undefined,
      });
      toast.success('جلسه دمو لغو شد');
      setDemoCancelOpen(false);
      await load360();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در لغو جلسه دمو'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 rounded-xl border border-slate-200/80 bg-white py-16 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <RefreshCw className="h-6 w-6 animate-spin text-indigo-500" />
        <span className="text-xs text-slate-500">در حال بارگذاری پرونده ۳۶۰ سرنخ...</span>
      </div>
    );
  }

  if (loadError || !data || !lead) {
    return (
      <div className="space-y-6">
        <Link
          to="/crm-leads"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-600"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          بازگشت به سرنخ‌ها
        </Link>
        <Card className="border-dashed border-slate-200">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-900">
                نمایش پرونده ۳۶۰ ممکن نیست
              </h2>
              <p className="max-w-md text-[13px] text-slate-500">
                {loadError || 'سرنخ مورد نظر یافت نشد یا دسترسی به آن مجاز نیست.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => load360()}>
                <RefreshCw className="h-3.5 w-3.5" />
                تلاش مجدد
              </Button>
              <Button size="sm" asChild>
                <Link to="/crm-leads">بازگشت به فهرست سرنخ‌ها</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tempMeta = TEMPERATURE_META[lead.temperature] || TEMPERATURE_META.Cold;
  const selectedStatus = statuses.find((s) => s.id === statusForm.statusId);
  const isFailureStatus = selectedStatus?.name.includes('ناموفق') ?? false;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <Link
            to="/crm-leads"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-600"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            بازگشت به سرنخ‌ها
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {lead.organizationName}
            </h1>
            <span
              dir="ltr"
              className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 tabular-nums"
            >
              {lead.code}
            </span>
            <Badge variant={tempMeta.variant}>
              <span className={`h-1.5 w-1.5 rounded-full ${tempMeta.dot}`} />
              {tempMeta.label}
            </Badge>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium leading-5 text-slate-700"
              style={{
                backgroundColor:
                  lead.statusColor && lead.statusColor.startsWith('#') && lead.statusColor.length === 7
                    ? `${lead.statusColor}18`
                    : undefined,
                borderColor:
                  lead.statusColor && lead.statusColor.startsWith('#') && lead.statusColor.length === 7
                    ? `${lead.statusColor}40`
                    : undefined,
              }}
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: lead.statusColor || '#6366f1' }}
              />
              {lead.statusName}
            </span>
          </div>
          <p className="text-[13px] text-slate-500">
            پرونده ۳۶۰ درجه سرنخ — خلاصه اطلاعات، تعاملات و سوابق این فرصت فروش
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => load360()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
        </div>
      </div>

      {/* Executive Summary Card */}
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {lead.isStagnant && (
                  <Badge variant="warning">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    سرنخ راکد
                  </Badge>
                )}
                {lead.statusIsClosed && (
                  <Badge variant="secondary">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    بسته‌شده
                  </Badge>
                )}
                {lead.lossReasonName && (
                  <Badge variant="destructive">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    دلیل عدم موفقیت: {lead.lossReasonName}
                  </Badge>
                )}
              </div>
              <p className="max-w-2xl text-xs leading-relaxed text-slate-500">
                {lead.statusDescription || 'توضیحی برای وضعیت فعلی ثبت نشده است.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={openStatusDrawer}>
                <RefreshCw className="h-3.5 w-3.5" />
                تغییر وضعیت
              </Button>
              <Button size="sm" variant="outline" onClick={openAssignDrawer}>
                <UserPlus className="h-3.5 w-3.5 text-emerald-600" />
                ارجاع سرنخ
              </Button>
              <Button size="sm" variant="outline" onClick={openContactDrawer}>
                <PhoneCall className="h-3.5 w-3.5 text-sky-600" />
                ثبت تماس
              </Button>
              <Button size="sm" variant="outline" onClick={openFollowUpDrawer}>
                <CalendarPlus className="h-3.5 w-3.5 text-amber-600" />
                ثبت پیگیری
              </Button>
              <Button size="sm" variant="outline" onClick={openDemoDrawer}>
                <Presentation className="h-3.5 w-3.5 text-violet-600" />
                زمان‌بندی دمو
              </Button>
            </div>
          </div>

          <div className="grid gap-x-6 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-2 xl:grid-cols-4">
            <InfoItem label="سازمان">
              <span className="font-medium text-slate-900">{lead.organizationName}</span>
            </InfoItem>
            <InfoItem label="نوع سازمان">{lead.organizationTypeName || '-'}</InfoItem>
            <InfoItem label="استان">{lead.provinceName || '-'}</InfoItem>
            <InfoItem label="تلفن سازمان" ltr>
              {lead.organizationPhone || '-'}
            </InfoItem>
            <InfoItem label="وب‌سایت" ltr>
              {lead.organizationWebsite ? (
                <a
                  href={
                    /^https?:\/\//i.test(lead.organizationWebsite)
                      ? lead.organizationWebsite
                      : `https://${lead.organizationWebsite}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:underline"
                >
                  {lead.organizationWebsite}
                </a>
              ) : (
                '-'
              )}
            </InfoItem>
            <InfoItem label="آدرس">{lead.organizationAddress || '-'}</InfoItem>
            <InfoItem label="نماینده اصلی سازمان">
              {lead.agentFullName ? (
                <div className="space-y-0.5">
                  <p className="font-medium text-slate-900">{lead.agentFullName}</p>
                  {lead.agentRoleTitle && (
                    <p className="text-[11px] text-slate-500">{lead.agentRoleTitle}</p>
                  )}
                </div>
              ) : (
                '-'
              )}
            </InfoItem>
            <InfoItem label="موبایل نماینده" ltr>
              {lead.agentMobile || '-'}
            </InfoItem>
            <InfoItem label="ایمیل نماینده" ltr>
              {lead.agentEmail || '-'}
            </InfoItem>
            <InfoItem label="منبع سرنخ">{lead.leadSourceName || '-'}</InfoItem>
            <InfoItem label="نرم‌افزار فعلی">{lead.currentSoftwareName || '-'}</InfoItem>
            <InfoItem label="کارشناس مسئول">
              {lead.assignedUserName ? (
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-semibold text-indigo-700">
                    {lead.assignedUserName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="font-medium text-slate-900">{lead.assignedUserName}</span>
                </div>
              ) : (
                <span className="text-slate-400">تخصیص نیافته</span>
              )}
            </InfoItem>
            <InfoItem label="تعداد کارشناسان">
              <span className="tabular-nums">{lead.expertCount}</span>
            </InfoItem>
            <InfoItem label="حجم داده‌ها">{lead.dataVolume || '-'}</InfoItem>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 md:grid-cols-3 xl:grid-cols-6">
            <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-400">تماس‌ها</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                {data.contacts?.length ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-400">پیگیری‌ها</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                {data.followUps?.length ?? 0}
                {openFollowUpCount > 0 && (
                  <span className="mr-1.5 text-[11px] font-medium text-amber-600">
                    ({openFollowUpCount} باز)
                  </span>
                )}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-400">جلسات دمو</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                {data.demoMeetings?.length ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-400">ارجاعات</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                {data.assignments?.length ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-400">اولین تماس</p>
              <p className="mt-0.5 text-xs font-medium text-slate-800 tabular-nums">
                {formatDate(lead.firstContactAt)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-400">پیگیری بعدی</p>
              <p className="mt-0.5 text-xs font-medium text-slate-800 tabular-nums">
                {formatDateTime(lead.nextFollowUpAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Segmented Content Tabs */}
      <Card>
        <CardContent className="space-y-2 p-5">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-2">
            <div className="overflow-x-auto pb-1">
              <TabsList className="flex w-max">
                <TabsTrigger value="timeline" className="gap-1.5">
                  <History className="h-3.5 w-3.5 text-indigo-500" />
                  تایم‌لاین یکپارچه
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {data.timeline?.length ?? 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="contacts" className="gap-1.5">
                  <PhoneCall className="h-3.5 w-3.5 text-sky-500" />
                  تماس‌ها
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {data.contacts?.length ?? 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="followups" className="gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5 text-amber-500" />
                  پیگیری‌ها
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {data.followUps?.length ?? 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="demos" className="gap-1.5">
                  <Presentation className="h-3.5 w-3.5 text-violet-500" />
                  جلسات دمو
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {data.demoMeetings?.length ?? 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="assignments" className="gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                  تاریخچه ارجاعات
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {data.assignments?.length ?? 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="statusHistory" className="gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                  تاریخچه وضعیت‌ها
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {data.statusHistory?.length ?? 0}
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Timeline */}
            <TabsContent value="timeline">
              {data.timeline?.length ?? 0 === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-14 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Inbox className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-800">رویدادی ثبت نشده است</p>
                  <p className="text-xs text-slate-500">
                    تعاملات جدید این سرنخ در تایم‌لاین نمایش داده می‌شوند.
                  </p>
                </div>
              ) : (
                <ol className="relative space-y-3 pr-10">
                  <span
                    className="absolute bottom-2 right-[15px] top-2 w-px bg-slate-200/80"
                    aria-hidden="true"
                  />
                  {data.timeline.map((item: CRMLeadTimelineItemDto, index: number) => {
                    const meta = TIMELINE_META[item.type] || TIMELINE_META.statusChange;
                    const Icon = meta.icon;
                    return (
                      <li
                        key={`${item.type}-${item.entityId ?? index}-${item.timestamp}`}
                        className="relative"
                      >
                        <span
                          className={`absolute right-0 top-0.5 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset ${meta.tone}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="secondary" className="text-[10px]">
                                {meta.label}
                              </Badge>
                              <span className="text-[13px] font-medium text-slate-900">
                                {item.title}
                              </span>
                              <TimelineStatusBadge status={item.status} />
                            </div>
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              {formatDateTime(item.timestamp)}
                            </span>
                          </div>
                          {item.description && (
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                              {item.description}
                            </p>
                          )}
                          {item.actorName && (
                            <p className="mt-2 text-[11px] text-slate-400">
                              توسط {item.actorName}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </TabsContent>

            {/* Contacts */}
            <TabsContent value="contacts">
              <div className="overflow-hidden rounded-xl border border-slate-200/80">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>زمان تماس</TableHead>
                      <TableHead>نماینده سازمان</TableHead>
                      <TableHead>نتیجه</TableHead>
                      <TableHead>توضیحات</TableHead>
                      <TableHead>ثبت‌کننده</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.contacts?.length ?? 0 === 0 ? (
                      <EmptyRow
                        colSpan={5}
                        title="هنوز تماسی ثبت نشده است"
                        description="اولین تماس خود را از دکمه «ثبت تماس» ثبت کنید."
                      />
                    ) : (
                      data.contacts.map((contact) => (
                        <TableRow key={contact.id}>
                          <TableCell className="whitespace-nowrap text-xs text-slate-700 tabular-nums">
                            {formatDateTime(contact.contactAt)}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-0.5">
                              <p className="font-medium text-slate-900">
                                {contact.organizationAgentName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {contact.organizationAgentRoleTitle || '-'}
                                {contact.organizationAgentMobile && (
                                  <>
                                    {' · '}
                                    <span dir="ltr" className="font-mono tabular-nums">
                                      {contact.organizationAgentMobile}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="info">
                              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                              {contact.followUpResultName || '-'}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[280px] whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                            {contact.notes || <span className="text-slate-400">-</span>}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-xs text-slate-700">
                            {contact.userName || '-'}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Follow-ups */}
            <TabsContent value="followups">
              <div className="overflow-hidden rounded-xl border border-slate-200/80">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>نوبت</TableHead>
                      <TableHead>زمان برنامه‌ریزی‌شده</TableHead>
                      <TableHead>کارشناس</TableHead>
                      <TableHead>وضعیت / نتیجه</TableHead>
                      <TableHead>توضیحات</TableHead>
                      <TableHead className="text-left">عملیات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.followUps?.length ?? 0 === 0 ? (
                      <EmptyRow
                        colSpan={6}
                        title="پیگیری‌ای ثبت نشده است"
                        description="برای این سرنخ یک پیگیری زمان‌بندی کنید."
                      />
                    ) : (
                      data.followUps.map((item) => {
                        const meta =
                          FOLLOWUP_STATUS_META[item.status] || FOLLOWUP_STATUS_META.Open;
                        return (
                          <TableRow key={item.id}>
                            <TableCell>
                              <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200/80 tabular-nums">
                                #{item.sequenceNumber}
                              </span>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-xs text-slate-700 tabular-nums">
                              {formatDateTime(item.scheduledAt)}
                            </TableCell>
                            <TableCell className="text-xs text-slate-700">
                              {item.assignedUserName || (
                                <span className="text-slate-400">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <Badge variant={meta.variant}>
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                  {meta.label}
                                </Badge>
                                {item.status === 'Completed' && (
                                  <span className="text-[11px] text-slate-500">
                                    {item.followUpResultName || 'نتیجه ثبت نشده'}
                                    {item.completedAt && (
                                      <span className="mr-1 text-slate-400 tabular-nums">
                                        · {formatDateTime(item.completedAt)}
                                      </span>
                                    )}
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[240px] whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                              {item.notes || <span className="text-slate-400">-</span>}
                            </TableCell>
                            <TableCell className="text-left">
                              {item.status === 'Open' ? (
                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                  <Button
                                    size="sm"
                                    onClick={() => openCompleteFollowUp(item)}
                                    className="h-8"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    ثبت نتیجه
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openRescheduleFollowUp(item)}
                                    className="h-8"
                                  >
                                    <Clock className="h-3.5 w-3.5" />
                                    تغییر زمان
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">بسته‌شده</span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Demo Meetings */}
            <TabsContent value="demos">
              <div className="space-y-3">
                <div className="flex justify-end">
                  <Button size="sm" variant="outline" onClick={openDemoDrawer}>
                    <CalendarPlus className="h-3.5 w-3.5 text-violet-600" />
                    زمان‌بندی جلسه دمو
                  </Button>
                </div>
                <div className="overflow-hidden rounded-xl border border-slate-200/80">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>زمان جلسه</TableHead>
                        <TableHead>ارائه‌دهنده</TableHead>
                        <TableHead>نماینده سازمان</TableHead>
                        <TableHead>وضعیت</TableHead>
                        <TableHead>نتیجه / توضیحات</TableHead>
                        <TableHead className="text-left">عملیات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.demoMeetings?.length ?? 0 === 0 ? (
                        <EmptyRow
                          colSpan={6}
                          title="جلسه دمو ثبت نشده است"
                          description="یک جلسه دمو برای این سرنخ زمان‌بندی کنید."
                        />
                      ) : (
                        data.demoMeetings.map((meeting) => {
                          const meta = DEMO_STATUS_META[meeting.status];
                          return (
                            <TableRow key={meeting.id}>
                              <TableCell className="whitespace-nowrap text-xs text-slate-700 tabular-nums">
                                {formatDateTime(meeting.meetingAt)}
                              </TableCell>
                              <TableCell className="text-xs text-slate-700">
                                {meeting.presenterUserName || (
                                  <span className="text-slate-400">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {meeting.organizationAgentName ? (
                                  <div className="space-y-0.5">
                                    <p className="text-xs font-medium text-slate-900">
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
                                  <p className="whitespace-pre-wrap text-slate-500">
                                    {meeting.notes}
                                  </p>
                                )}
                                {!meeting.result && !meeting.notes && (
                                  <span className="text-slate-400">-</span>
                                )}
                              </TableCell>
                              <TableCell className="text-left">
                                {meeting.status === 'Scheduled' ? (
                                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                                    <Button
                                      size="sm"
                                      onClick={() => openDemoResultDrawer(meeting)}
                                      className="h-8"
                                    >
                                      ثبت نتیجه
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => openDemoReschedule(meeting)}
                                      className="h-8"
                                    >
                                      تغییر زمان
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => openDemoCancel(meeting)}
                                      className="h-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                    >
                                      لغو
                                    </Button>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">-</span>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            {/* Assignment History */}
            <TabsContent value="assignments">
              <div className="overflow-hidden rounded-xl border border-slate-200/80">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>زمان ارجاع</TableHead>
                      <TableHead>از کارشناس</TableHead>
                      <TableHead>به کارشناس</TableHead>
                      <TableHead>انتقال پیگیری‌های باز</TableHead>
                      <TableHead>دلیل</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.assignments?.length ?? 0 === 0 ? (
                      <EmptyRow
                        colSpan={5}
                        title="ارجاعی ثبت نشده است"
                        description="سابقه ارجاع این سرنخ در این بخش نمایش داده می‌شود."
                      />
                    ) : (
                      data.assignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="whitespace-nowrap text-xs text-slate-700 tabular-nums">
                            {formatDateTime(assignment.assignedAt)}
                          </TableCell>
                          <TableCell className="text-xs text-slate-700">
                            {assignment.fromUserName || '-'}
                          </TableCell>
                          <TableCell className="text-xs font-medium text-slate-900">
                            {assignment.toUserName || '-'}
                          </TableCell>
                          <TableCell>
                            {assignment.transferOpenFollowUps ? (
                              <Badge variant="success">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                منتقل شد
                              </Badge>
                            ) : (
                              <Badge variant="secondary">
                                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                منتقل نشد
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[280px] text-xs leading-relaxed text-slate-600">
                            {assignment.reason || <span className="text-slate-400">-</span>}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Status History */}
            <TabsContent value="statusHistory">
              <div className="overflow-hidden rounded-xl border border-slate-200/80">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>زمان تغییر</TableHead>
                      <TableHead>از وضعیت</TableHead>
                      <TableHead>به وضعیت</TableHead>
                      <TableHead>دلیل عدم موفقیت</TableHead>
                      <TableHead>توضیحات</TableHead>
                      <TableHead>کاربر</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.statusHistory?.length ?? 0 === 0 ? (
                      <EmptyRow
                        colSpan={6}
                        title="تاریخچه وضعیتی ثبت نشده است"
                        description="تغییرات وضعیت سرنخ در این بخش ثبت می‌شود."
                      />
                    ) : (
                      data.statusHistory.map((history) => (
                        <TableRow key={history.id}>
                          <TableCell className="whitespace-nowrap text-xs text-slate-700 tabular-nums">
                            {formatDateTime(history.changedAt)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{history.fromStatusName || '-'}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="default">{history.toStatusName || '-'}</Badge>
                          </TableCell>
                          <TableCell>
                            {history.lossReasonName ? (
                              <Badge variant="destructive">
                                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                {history.lossReasonName}
                              </Badge>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[260px] whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                            {history.reason || <span className="text-slate-400">-</span>}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-xs text-slate-700">
                            {history.changedByUserName || '-'}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Change Status Drawer */}
      <FormDrawer
        open={statusDrawerOpen}
        onOpenChange={setStatusDrawerOpen}
        title="تغییر وضعیت سرنخ"
        description="وضعیت جدید سرنخ را انتخاب کنید. تغییرات به‌صورت خودکار در تاریخچه ثبت می‌شود."
        width="md"
      >
        <form onSubmit={handleStatusSubmit} className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">سازمان</p>
              <p className="text-[13px] font-semibold text-slate-900">
                {lead.organizationName}
              </p>
            </div>
            <span
              dir="ltr"
              className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
            >
              {lead.code}
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="changeStatusId">وضعیت جدید</Label>
            <Select
              value={statusForm.statusId}
              onValueChange={(value) =>
                setStatusForm((prev) => ({
                  ...prev,
                  statusId: value,
                  lossReasonId: statuses
                    .find((s) => s.id === value)
                    ?.name.includes('ناموفق')
                    ? prev.lossReasonId
                    : '',
                }))
              }
            >
              <SelectTrigger id="changeStatusId">
                <SelectValue placeholder="انتخاب وضعیت..." />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem key={status.id} value={status.id}>
                    {status.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isFailureStatus && (
            <div className="space-y-1.5">
              <Label htmlFor="changeLossReasonId">
                دلیل عدم موفقیت <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={statusForm.lossReasonId}
                onValueChange={(value) =>
                  setStatusForm((prev) => ({ ...prev, lossReasonId: value }))
                }
              >
                <SelectTrigger id="changeLossReasonId">
                  <SelectValue placeholder="انتخاب دلیل عدم موفقیت..." />
                </SelectTrigger>
                <SelectContent>
                  {lossReasons.map((reason) => (
                    <SelectItem key={reason.id} value={reason.id}>
                      {reason.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-slate-400">
                برای وضعیت ناموفق انتخاب دلیل عدم موفقیت الزامی است.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="statusDescription">توضیحات وضعیت</Label>
            <textarea
              id="statusDescription"
              className={TEXTAREA_CLASS}
              value={statusForm.statusDescription}
              onChange={(e) =>
                setStatusForm((prev) => ({ ...prev, statusDescription: e.target.value }))
              }
              placeholder="توضیح کوتاه درباره علت تغییر وضعیت..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStatusDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="h-3.5 w-3.5" />
              ذخیره وضعیت
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Assign Lead Drawer */}
      <FormDrawer
        open={assignDrawerOpen}
        onOpenChange={setAssignDrawerOpen}
        title="ارجاع سرنخ"
        description="سرنخ را به کارشناس دیگری منتقل کنید و سابقه ارجاع را ثبت نمایید."
        width="md"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">کارشناس فعلی</p>
              <p className="text-[13px] font-semibold text-slate-900">
                {lead.assignedUserName || 'تخصیص نیافته'}
              </p>
            </div>
            <span
              dir="ltr"
              className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
            >
              {lead.code}
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="assignToUserId">
              کارشناس مقصد <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={assignForm.toUserId}
              onValueChange={(value) =>
                setAssignForm((prev) => ({ ...prev, toUserId: value }))
              }
            >
              <SelectTrigger id="assignToUserId">
                <SelectValue placeholder="انتخاب کارشناس مقصد..." />
              </SelectTrigger>
              <SelectContent>
                {assignableUsers.length === 0 ? (
                  <SelectItem value="__none" disabled>
                    کارشناس دیگری در دسترس نیست
                  </SelectItem>
                ) : (
                  assignableUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.username}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="assignReason">دلیل ارجاع</Label>
            <textarea
              id="assignReason"
              className={TEXTAREA_CLASS}
              value={assignForm.reason}
              onChange={(e) =>
                setAssignForm((prev) => ({ ...prev, reason: e.target.value }))
              }
              placeholder="دلیل یا توضیح ارجاع سرنخ..."
            />
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
            <label
              htmlFor="transferOpenFollowUps"
              className="flex cursor-pointer select-none items-start gap-2.5"
            >
              <input
                type="checkbox"
                id="transferOpenFollowUps"
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/30"
                checked={assignForm.transferOpenFollowUps}
                onChange={(e) =>
                  setAssignForm((prev) => ({
                    ...prev,
                    transferOpenFollowUps: e.target.checked,
                  }))
                }
              />
              <span className="space-y-0.5">
                <span className="block text-[13px] font-semibold text-slate-800">
                  انتقال پیگیری‌های باز به کارشناس جدید
                </span>
                <span className="block text-[11px] leading-relaxed text-slate-500">
                  در صورت فعال بودن، پیگیری‌های در انتظار این سرنخ به کارشناس مقصد واگذار می‌شوند.
                </span>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAssignDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting || assignableUsers.length === 0}>
              <UserPlus className="h-3.5 w-3.5" />
              ثبت ارجاع
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Record Contact Drawer */}
      <FormDrawer
        open={contactDrawerOpen}
        onOpenChange={setContactDrawerOpen}
        title="ثبت تماس"
        description="جزئیات تماس با نماینده سازمان این سرنخ را ثبت کنید."
        width="md"
      >
        <form onSubmit={handleContactSubmit} className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">سازمان</p>
              <p className="text-[13px] font-semibold text-slate-900">
                {lead.organizationName}
              </p>
            </div>
            <span
              dir="ltr"
              className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
            >
              {lead.code}
            </span>
          </div>

          {orgAgents.length === 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              برای سازمان این سرنخ نماینده‌ای ثبت نشده است. ابتدا از بخش «نمایندگان سازمان»
              نماینده اضافه کنید.
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="contactAgentId">
              نماینده سازمان <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={contactForm.organizationAgentId}
              onValueChange={(value) =>
                setContactForm((prev) => ({ ...prev, organizationAgentId: value }))
              }
            >
              <SelectTrigger id="contactAgentId">
                <SelectValue placeholder="انتخاب نماینده..." />
              </SelectTrigger>
              <SelectContent>
                {orgAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.fullName}
                    {agent.roleTitle ? ` — ${agent.roleTitle}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contactAt">
                زمان تماس <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="contactAt"
                type="datetime-local"
                dir="ltr"
                className="tabular-nums"
                value={contactForm.contactAt}
                onChange={(e) =>
                  setContactForm((prev) => ({ ...prev, contactAt: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contactResultId">
                نتیجه تماس <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={contactForm.followUpResultId}
                onValueChange={(value) =>
                  setContactForm((prev) => ({ ...prev, followUpResultId: value }))
                }
              >
                <SelectTrigger id="contactResultId">
                  <SelectValue placeholder="انتخاب نتیجه..." />
                </SelectTrigger>
                <SelectContent>
                  {results.map((result) => (
                    <SelectItem key={result.id} value={result.id}>
                      {result.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contactNotes">توضیحات مکالمه</Label>
            <textarea
              id="contactNotes"
              className={TEXTAREA_CLASS}
              value={contactForm.notes}
              onChange={(e) =>
                setContactForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="شرح گفتگو، نیاز مشتری یا نکات کلیدی..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setContactDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button
              type="submit"
              disabled={
                submitting ||
                orgAgents.length === 0 ||
                !contactForm.organizationAgentId ||
                !contactForm.followUpResultId
              }
            >
              <PhoneCall className="h-3.5 w-3.5" />
              ثبت تماس
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Create Follow-up Drawer */}
      <FormDrawer
        open={followUpDrawerOpen}
        onOpenChange={setFollowUpDrawerOpen}
        title="ثبت پیگیری"
        description="یک پیگیری جدید برای این سرنخ زمان‌بندی کنید."
        width="md"
      >
        <form onSubmit={handleFollowUpSubmit} className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">سازمان</p>
              <p className="text-[13px] font-semibold text-slate-900">
                {lead.organizationName}
              </p>
            </div>
            <span
              dir="ltr"
              className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
            >
              {lead.code}
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="followUpScheduledAt">
              زمان پیگیری <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="followUpScheduledAt"
              type="datetime-local"
              dir="ltr"
              className="tabular-nums"
              value={followUpForm.scheduledAt}
              onChange={(e) =>
                setFollowUpForm((prev) => ({ ...prev, scheduledAt: e.target.value }))
              }
            />
            {followUpForm.scheduledAt && !Number.isNaN(new Date(followUpForm.scheduledAt).getTime()) && (
              <p className="text-[11px] text-slate-400 tabular-nums">
                {new Date(followUpForm.scheduledAt).toLocaleString('fa-IR')}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="followUpAssignedUserId">کارشناس مسئول پیگیری</Label>
            <Select
              value={followUpForm.assignedUserId}
              onValueChange={(value) =>
                setFollowUpForm((prev) => ({ ...prev, assignedUserId: value }))
              }
            >
              <SelectTrigger id="followUpAssignedUserId">
                <SelectValue placeholder="پیش‌فرض: کارشناس مسئول سرنخ" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-slate-400">
              در صورت عدم انتخاب، پیگیری به کارشناس مسئول فعلی سرنخ اختصاص می‌یابد.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="followUpNotes">موضوع / توضیحات</Label>
            <textarea
              id="followUpNotes"
              className={TEXTAREA_CLASS}
              value={followUpForm.notes}
              onChange={(e) =>
                setFollowUpForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="هدف از پیگیری یا نکات مهم..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFollowUpDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <CalendarPlus className="h-3.5 w-3.5" />
              ثبت پیگیری
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Schedule Demo Drawer */}
      <FormDrawer
        open={demoDrawerOpen}
        onOpenChange={setDemoDrawerOpen}
        title="زمان‌بندی جلسه دمو"
        description="جلسه نمایش نرم‌افزار برای سازمان این سرنخ را زمان‌بندی کنید."
        width="md"
      >
        <form onSubmit={handleDemoCreateSubmit} className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">سرنخ / سازمان</p>
              <p className="text-[13px] font-semibold text-slate-900">
                {lead.organizationName}
              </p>
            </div>
            <span
              dir="ltr"
              className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
            >
              {lead.code}
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="demoAgentId">نماینده سازمان</Label>
            <Select
              value={demoForm.organizationAgentId}
              onValueChange={(value) =>
                setDemoForm((prev) => ({ ...prev, organizationAgentId: value }))
              }
            >
              <SelectTrigger id="demoAgentId">
                <SelectValue placeholder="پیش‌فرض: نماینده اصلی سرنخ" />
              </SelectTrigger>
              <SelectContent>
                {orgAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.fullName}
                    {agent.roleTitle ? ` — ${agent.roleTitle}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="demoMeetingAt">
                تاریخ و ساعت جلسه <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="demoMeetingAt"
                type="datetime-local"
                dir="ltr"
                className="tabular-nums"
                value={demoForm.meetingAt}
                onChange={(e) =>
                  setDemoForm((prev) => ({ ...prev, meetingAt: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="demoPresenterId">ارائه‌دهنده</Label>
              <Select
                value={demoForm.presenterUserId}
                onValueChange={(value) =>
                  setDemoForm((prev) => ({ ...prev, presenterUserId: value }))
                }
              >
                <SelectTrigger id="demoPresenterId">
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

          {demoForm.meetingAt && !Number.isNaN(new Date(demoForm.meetingAt).getTime()) && (
            <p className="text-[11px] text-slate-400 tabular-nums">
              زمان انتخاب‌شده: {new Date(demoForm.meetingAt).toLocaleString('fa-IR')}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="demoNotes">توضیحات</Label>
            <textarea
              id="demoNotes"
              className={TEXTAREA_CLASS}
              value={demoForm.notes}
              onChange={(e) =>
                setDemoForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="نکات هماهنگی یا توضیحات جلسه..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDemoDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <Presentation className="h-3.5 w-3.5" />
              زمان‌بندی دمو
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Complete Follow-up Drawer */}
      <FormDrawer
        open={completeDrawerOpen}
        onOpenChange={setCompleteDrawerOpen}
        title="ثبت نتیجه پیگیری"
        description="نتیجه پیگیری را ثبت کنید و در صورت نیاز پیگیری بعدی را زمان‌بندی نمایید."
        width="lg"
      >
        <form onSubmit={handleCompleteFollowUpSubmit} className="space-y-5">
          {selectedFollowUp && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <div>
                <p className="text-xs text-slate-500">
                  پیگیری نوبت #{selectedFollowUp.sequenceNumber}
                </p>
                <p className="text-[13px] font-semibold text-slate-900">
                  {selectedFollowUp.organizationName || lead.organizationName}
                </p>
              </div>
              <span
                dir="ltr"
                className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
              >
                {selectedFollowUp.crmLeadCode || lead.code}
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="completeAt">
                زمان انجام واقعی <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="completeAt"
                type="datetime-local"
                dir="ltr"
                className="tabular-nums"
                value={completeForm.completedAt}
                onChange={(e) =>
                  setCompleteForm((prev) => ({ ...prev, completedAt: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="completeResultId">
                نتیجه پیگیری <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={completeForm.followUpResultId}
                onValueChange={(value) =>
                  setCompleteForm((prev) => ({ ...prev, followUpResultId: value }))
                }
              >
                <SelectTrigger id="completeResultId">
                  <SelectValue placeholder="انتخاب نتیجه..." />
                </SelectTrigger>
                <SelectContent>
                  {results.map((result) => (
                    <SelectItem key={result.id} value={result.id}>
                      {result.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="completeNotes">توضیحات مکالمه</Label>
            <textarea
              id="completeNotes"
              className={TEXTAREA_CLASS}
              value={completeForm.notes}
              onChange={(e) =>
                setCompleteForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="شرح گفتگو، نیاز مشتری یا نکات کلیدی..."
            />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
            <label
              htmlFor="scheduleNextFollowUp"
              className="flex cursor-pointer select-none items-center gap-2.5"
            >
              <input
                type="checkbox"
                id="scheduleNextFollowUp"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/30"
                checked={completeForm.scheduleNext}
                onChange={(e) =>
                  setCompleteForm((prev) => ({
                    ...prev,
                    scheduleNext: e.target.checked,
                  }))
                }
              />
              <span className="text-[13px] font-semibold text-slate-800">
                برنامه‌ریزی پیگیری بعدی
              </span>
            </label>

            {completeForm.scheduleNext && (
              <div className="space-y-3.5 border-t border-slate-200/70 pt-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="nextScheduledAt">
                    تاریخ و ساعت پیگیری بعدی <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id="nextScheduledAt"
                    type="datetime-local"
                    dir="ltr"
                    className="bg-white tabular-nums"
                    value={completeForm.nextScheduledAt}
                    onChange={(e) =>
                      setCompleteForm((prev) => ({
                        ...prev,
                        nextScheduledAt: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nextNotes">موضوع / توضیحات پیگیری بعدی</Label>
                  <Input
                    id="nextNotes"
                    className="bg-white"
                    value={completeForm.nextNotes}
                    onChange={(e) =>
                      setCompleteForm((prev) => ({ ...prev, nextNotes: e.target.value }))
                    }
                    placeholder="هدف از پیگیری بعدی..."
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCompleteDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <CheckCircle2 className="h-4 w-4" />
              ذخیره و ثبت نتیجه
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Reschedule Follow-up Drawer */}
      <FormDrawer
        open={rescheduleFollowUpOpen}
        onOpenChange={setRescheduleFollowUpOpen}
        title="تغییر زمان پیگیری"
        description="تاریخ و ساعت جدید انجام این پیگیری را مشخص کنید."
        width="sm"
      >
        <form onSubmit={handleRescheduleFollowUpSubmit} className="space-y-5">
          {selectedFollowUp && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <p className="text-xs text-slate-500">
                پیگیری نوبت #{selectedFollowUp.sequenceNumber}
              </p>
              <p className="text-[13px] font-semibold text-slate-900">
                {selectedFollowUp.organizationName || lead.organizationName}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="rescheduleFollowUpAt">
              تاریخ و ساعت جدید <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="rescheduleFollowUpAt"
              type="datetime-local"
              dir="ltr"
              className="tabular-nums"
              value={rescheduleFollowUpAt}
              onChange={(e) => setRescheduleFollowUpAt(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRescheduleFollowUpOpen(false)}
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

      {/* Record Demo Result Drawer */}
      <FormDrawer
        open={demoResultDrawerOpen}
        onOpenChange={setDemoResultDrawerOpen}
        title="ثبت نتیجه جلسه دمو"
        description="نتیجه برگزاری جلسه دمو را مشخص کنید."
        width="md"
      >
        <form onSubmit={handleDemoResultSubmit} className="space-y-5">
          {selectedDemo && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <div>
                <p className="text-xs text-slate-500">
                  {formatDateTime(selectedDemo.meetingAt)}
                </p>
                <p className="text-[13px] font-semibold text-slate-900">
                  {selectedDemo.organizationName}
                </p>
              </div>
              <span
                dir="ltr"
                className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
              >
                {selectedDemo.crmLeadCode}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="demoResultStatus">
              نتیجه جلسه <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={demoResultForm.status}
              onValueChange={(value) =>
                setDemoResultForm((prev) => ({
                  ...prev,
                  status: value as DemoMeetingResultStatus,
                }))
              }
            >
              <SelectTrigger id="demoResultStatus">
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
            <Label htmlFor="demoResultText">نتیجه / جمع‌بندی جلسه</Label>
            <Input
              id="demoResultText"
              value={demoResultForm.result}
              onChange={(e) =>
                setDemoResultForm((prev) => ({ ...prev, result: e.target.value }))
              }
              placeholder="مثلاً: جلسه برگزار شد و مشتری برای مرحله بعد اعلام آمادگی کرد..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="demoResultNotes">توضیحات</Label>
            <textarea
              id="demoResultNotes"
              className={TEXTAREA_CLASS}
              value={demoResultForm.notes}
              onChange={(e) =>
                setDemoResultForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="جزئیات بیشتر درباره جلسه..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDemoResultDrawerOpen(false)}
            >
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <CheckCircle2 className="h-4 w-4" />
              ثبت نتیجه جلسه
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Reschedule Demo Drawer */}
      <FormDrawer
        open={demoRescheduleOpen}
        onOpenChange={setDemoRescheduleOpen}
        title="تغییر زمان جلسه دمو"
        description="فقط جلسات برنامه‌ریزی‌شده قابل جابه‌جایی هستند."
        width="sm"
      >
        <form onSubmit={handleDemoRescheduleSubmit} className="space-y-5">
          {selectedDemo && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <p className="text-xs text-slate-500">{selectedDemo.organizationName}</p>
              <p className="text-[13px] font-semibold text-slate-900 tabular-nums">
                زمان فعلی: {formatDateTime(selectedDemo.meetingAt)}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="demoRescheduleAt">
              تاریخ و ساعت جدید <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="demoRescheduleAt"
              type="datetime-local"
              dir="ltr"
              className="tabular-nums"
              value={demoRescheduleAt}
              onChange={(e) => setDemoRescheduleAt(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDemoRescheduleOpen(false)}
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

      {/* Cancel Demo Drawer */}
      <FormDrawer
        open={demoCancelOpen}
        onOpenChange={setDemoCancelOpen}
        title="لغو جلسه دمو"
        description="لغو جلسه را با ذکر دلیل ثبت کنید."
        width="sm"
      >
        <form onSubmit={handleDemoCancelSubmit} className="space-y-5">
          {selectedDemo && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <p className="text-xs text-slate-500">{selectedDemo.organizationName}</p>
              <p className="text-[13px] font-semibold text-slate-900 tabular-nums">
                زمان جلسه: {formatDateTime(selectedDemo.meetingAt)}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="demoCancelReason">دلیل لغو</Label>
            <Input
              id="demoCancelReason"
              value={demoCancelForm.reason}
              onChange={(e) =>
                setDemoCancelForm((prev) => ({ ...prev, reason: e.target.value }))
              }
              placeholder="مثلاً: درخواست مشتری برای تعویق..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="demoCancelNotes">توضیحات</Label>
            <textarea
              id="demoCancelNotes"
              className={TEXTAREA_CLASS}
              value={demoCancelForm.notes}
              onChange={(e) =>
                setDemoCancelForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="توضیحات تکمیلی..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDemoCancelOpen(false)}
            >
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
