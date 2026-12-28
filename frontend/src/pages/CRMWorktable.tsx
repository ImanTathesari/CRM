import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CRMFollowUpDto } from '@/types/api';
import { crmFollowUpApi, followUpResultApi, userApi, departmentApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FormDrawer } from '@/components/ui/form-drawer';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import {
  CheckCircle2,
  Clock,
  Calendar,
  RefreshCw,
  AlertCircle,
  Search,
  Inbox,
  CalendarClock,
  Building2,
} from 'lucide-react';
import { toast } from 'sonner';

export default function CRMWorktable() {
  const [activeTab, setActiveTab] = useState('today');
  const [items, setItems] = useState<CRMFollowUpDto[]>([]);
  const [counts, setCounts] = useState({ today: 0, overdue: 0, future: 0, completed: 0 });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [assignedUserId, setAssignedUserId] = useState<string>('all');
  const [departmentId, setDepartmentId] = useState<string>('all');

  // Dropdowns
  const [results, setResults] = useState<{ id: string; name: string }[]>([]);
  const [users, setUsers] = useState<{ id: string; username: string }[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);

  // Modals
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [selectedFollowUp, setSelectedFollowUp] = useState<CRMFollowUpDto | null>(null);
  const [completeData, setCompleteData] = useState({
    completedAt: new Date().toISOString().slice(0, 16),
    followUpResultId: '',
    notes: '',
    scheduleNext: false,
    nextScheduledAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    nextNotes: '',
  });

  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(new Date().toISOString().slice(0, 16));

  const loadWorktable = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmFollowUpApi.worktable({
        tab: activeTab,
        assignedUserId: assignedUserId !== 'all' ? assignedUserId : undefined,
        departmentId: departmentId !== 'all' ? departmentId : undefined,
        search: search || undefined,
      });
      setItems(res.data.items);
      setCounts({
        today: res.data.todayCount,
        overdue: res.data.overdueCount,
        future: res.data.futureCount,
        completed: res.data.completedCount,
      });
    } catch (error) {
      toast.error('خطا در بارگذاری کارتابل پیگیری‌ها');
    } finally {
      setLoading(false);
    }
  }, [activeTab, assignedUserId, departmentId, search]);

  useEffect(() => {
    loadWorktable();
    Promise.all([
      followUpResultApi.list(),
      userApi.list(),
      departmentApi.list(),
    ]).then(([resRes, usersRes, deptRes]) => {
      setResults(resRes.data.map((r: any) => ({ id: r.id, name: r.name })));
      setUsers(usersRes.data);
      setDepartments(deptRes.data);
    });
  }, [loadWorktable]);

  const handleOpenComplete = (item: CRMFollowUpDto) => {
    setSelectedFollowUp(item);
    setCompleteData({
      completedAt: new Date().toISOString().slice(0, 16),
      followUpResultId: results[0]?.id || '',
      notes: item.notes || '',
      scheduleNext: false,
      nextScheduledAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
      nextNotes: '',
    });
    setCompleteModalOpen(true);
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFollowUp) return;
    try {
      await crmFollowUpApi.complete(selectedFollowUp.id, {
        completedAt: new Date(completeData.completedAt).toISOString(),
        followUpResultId: completeData.followUpResultId,
        notes: completeData.notes,
        scheduleNext: completeData.scheduleNext,
        nextScheduledAt: completeData.scheduleNext ? new Date(completeData.nextScheduledAt).toISOString() : undefined,
        nextNotes: completeData.nextNotes,
      });
      toast.success('نتیجه پیگیری با موفقیت ثبت شد');
      setCompleteModalOpen(false);
      loadWorktable();
    } catch (error) {
      toast.error('خطا در ثبت نتیجه پیگیری');
    }
  };

  const handleOpenReschedule = (item: CRMFollowUpDto) => {
    setSelectedFollowUp(item);
    setRescheduleDate(item.scheduledAt ? new Date(item.scheduledAt).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16));
    setRescheduleModalOpen(true);
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFollowUp) return;
    try {
      await crmFollowUpApi.reschedule(selectedFollowUp.id, {
        scheduledAt: new Date(rescheduleDate).toISOString(),
      });
      toast.success('زمان پیگیری تغییر یافت');
      setRescheduleModalOpen(false);
      loadWorktable();
    } catch (error) {
      toast.error('خطا در تغییر زمان پیگیری');
    }
  };

  const selectedItemAny = selectedFollowUp as any;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            کارتابل پیگیری‌ها
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            مدیریت، زمان‌بندی و ثبت نتیجه پیگیری‌های روزانه تیم فروش
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={loadWorktable} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          بروزرسانی
        </Button>
      </div>

      {/* Tabs + Filters Bar */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <TabsList className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto">
            <TabsTrigger value="today" className="gap-2">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              <span>امروز</span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                {counts.today}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="overdue"
              className="gap-2 data-[state=active]:text-rose-700"
            >
              <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
              <span>عقب‌افتاده</span>
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums">
                {counts.overdue}
              </span>
            </TabsTrigger>
            <TabsTrigger value="future" className="gap-2">
              <Calendar className="h-3.5 w-3.5 text-sky-500" />
              <span>آینده</span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                {counts.future}
              </span>
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>انجام‌شده</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums">
                {counts.completed}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Compact Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-0 flex-1 min-w-[220px] sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="جستجو در سازمان، کد سرنخ یا توضیحات..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 pr-9"
              />
            </div>
            <div className="min-w-0 w-[170px]">
              <Select value={assignedUserId} onValueChange={setAssignedUserId}>
                <SelectTrigger className="w-full min-w-0">
                  <SelectValue placeholder="کارشناس" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه کارشناسان</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-0 w-[170px]">
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger className="w-full min-w-0">
                  <SelectValue placeholder="واحد سازمانی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه واحدها</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Data Table Container */}
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>سازمان</TableHead>
                <TableHead>کد سرنخ</TableHead>
                <TableHead>نوبت</TableHead>
                <TableHead>زمان برنامه‌ریزی‌شده</TableHead>
                <TableHead>کارشناس</TableHead>
                <TableHead>وضعیت / نتیجه</TableHead>
                <TableHead className="text-left">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && items.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                      <span className="text-xs">در حال بارگذاری پیگیری‌ها...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : items.length > 0 ? (
                items.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/crm-leads/${item.crmLeadId}`}
                            className="block truncate font-medium text-slate-900 transition-colors hover:text-indigo-600"
                            title="مشاهده پرونده ۳۶۰ درجه سرنخ"
                          >
                            {item.organizationName}
                          </Link>
                          {item.notes && (
                            <p className="truncate text-[11px] text-slate-400 max-w-[220px]">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/crm-leads/${item.crmLeadId}`}
                        dir="ltr"
                        className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700 tabular-nums"
                        title="مشاهده پرونده ۳۶۰ درجه سرنخ"
                      >
                        {item.crmLeadCode}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200/80 tabular-nums">
                        #{item.sequenceNumber}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-700 tabular-nums">
                          {new Date(item.scheduledAt).toLocaleString('fa-IR')}
                        </span>
                        {activeTab === 'overdue' && item.overdueDays > 0 && (
                          <Badge variant="destructive" className="text-[10px] tabular-nums">
                            {item.overdueDays} روز تأخیر
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {item.assignedUserName ? (
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-semibold text-indigo-700">
                            {item.assignedUserName.slice(0, 1).toUpperCase()}
                          </span>
                          <span className="text-slate-700">{item.assignedUserName}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.status === 'Completed' ? (
                        <Badge variant="success">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {item.followUpResultName || 'انجام شد'}
                        </Badge>
                      ) : (
                        <Badge variant="warning">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          در انتظار پیگیری
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-left">
                      {item.status === 'Open' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleOpenComplete(item)}
                          >
                            ثبت نتیجه
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenReschedule(item)}
                          >
                            تغییر زمان
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">تکمیل شده</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <Inbox className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-medium text-slate-800">
                        هیچ پیگیری‌ای در این بخش ثبت نشده است
                      </p>
                      <p className="text-xs text-slate-500">
                        فیلترها را بررسی کنید یا پیگیری جدیدی از بخش سرنخ‌ها ایجاد نمایید.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Tabs>

      {/* Complete Follow-up Drawer */}
      <FormDrawer
        open={completeModalOpen}
        onOpenChange={setCompleteModalOpen}
        title="ثبت نتیجه پیگیری"
        description="نتیجه تماس و در صورت نیاز زمان پیگیری بعدی را در زنجیره ثبت کنید."
        width="lg"
      >
        <form onSubmit={handleCompleteSubmit} className="space-y-5">
          {selectedItemAny && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <div>
                <p className="text-xs text-slate-500">سازمان</p>
                <p className="text-[13px] font-semibold text-slate-900">
                  {selectedItemAny.organizationName || '-'}
                </p>
              </div>
              {selectedItemAny.crmLeadCode && (
                <span
                  dir="ltr"
                  className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-slate-200 tabular-nums"
                >
                  {selectedItemAny.crmLeadCode}
                </span>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="completedAt">زمان انجام واقعی</Label>
              <Input
                id="completedAt"
                type="datetime-local"
                dir="ltr"
                required
                className="tabular-nums"
                value={completeData.completedAt}
                onChange={(e) => setCompleteData({ ...completeData, completedAt: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="followUpResultId">نتیجه پیگیری</Label>
              <Select
                required
                value={completeData.followUpResultId}
                onValueChange={(val) => setCompleteData({ ...completeData, followUpResultId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب نتیجه..." />
                </SelectTrigger>
                <SelectContent>
                  {results.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">توضیحات مکالمه</Label>
              <Input
                id="notes"
                value={completeData.notes}
                onChange={(e) => setCompleteData({ ...completeData, notes: e.target.value })}
                placeholder="شرح گفتگو، نیاز مشتری یا نکات کلیدی..."
              />
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-4">
              <label
                htmlFor="scheduleNext"
                className="flex cursor-pointer items-center gap-2.5 select-none"
              >
                <input
                  type="checkbox"
                  id="scheduleNext"
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/30"
                  checked={completeData.scheduleNext}
                  onChange={(e) => setCompleteData({ ...completeData, scheduleNext: e.target.checked })}
                />
                <span className="text-[13px] font-semibold text-slate-800">
                  برنامه‌ریزی پیگیری بعدی
                </span>
              </label>

              {completeData.scheduleNext && (
                <div className="space-y-3.5 border-t border-slate-200/70 pt-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="nextScheduledAt">تاریخ و ساعت پیگیری بعدی</Label>
                    <Input
                      id="nextScheduledAt"
                      type="datetime-local"
                      dir="ltr"
                      className="tabular-nums bg-white"
                      required={completeData.scheduleNext}
                      value={completeData.nextScheduledAt}
                      onChange={(e) => setCompleteData({ ...completeData, nextScheduledAt: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="nextNotes">موضوع / توضیحات پیگیری بعدی</Label>
                    <Input
                      id="nextNotes"
                      className="bg-white"
                      value={completeData.nextNotes}
                      onChange={(e) => setCompleteData({ ...completeData, nextNotes: e.target.value })}
                      placeholder="هدف از پیگیری بعدی..."
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setCompleteModalOpen(false)}>
              لغو
            </Button>
            <Button type="submit">
              <CheckCircle2 className="h-4 w-4" />
              ذخیره و ثبت نتیجه
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Reschedule Drawer */}
      <FormDrawer
        open={rescheduleModalOpen}
        onOpenChange={setRescheduleModalOpen}
        title="تغییر زمان پیگیری"
        description="تاریخ و ساعت جدید انجام این پیگیری را مشخص کنید."
        width="sm"
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-5">
          {selectedItemAny && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <p className="text-xs text-slate-500">سازمان</p>
              <p className="text-[13px] font-semibold text-slate-900">
                {selectedItemAny.organizationName || '-'}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="rescheduleDate">تاریخ و ساعت جدید</Label>
            <Input
              id="rescheduleDate"
              type="datetime-local"
              dir="ltr"
              required
              className="tabular-nums"
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setRescheduleModalOpen(false)}>
              لغو
            </Button>
            <Button type="submit">
              <CalendarClock className="h-4 w-4" />
              ثبت زمان جدید
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
