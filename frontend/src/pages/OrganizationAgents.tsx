import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { OrganizationAgentDto } from '@/types/api';
import { organizationAgentApi, organizationApi } from '@/services/api';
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
  Phone,
  Mail,
  Building2,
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

export default function OrganizationAgents() {
  const [items, setItems] = useState<OrganizationAgentDto[]>([]);
  const [organizations, setOrganizations] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState<{
    organizationId: string;
    fullName: string;
    roleTitle?: string;
    mobile?: string;
    email?: string;
    isPrimary: boolean;
  }>({
    organizationId: '',
    fullName: '',
    isPrimary: false,
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await organizationAgentApi.list();
      setItems(response.data);
    } catch (error: any) {
      toast.error('خطا در بارگذاری نمایندگان');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
    organizationApi.list().then((res) => {
      setOrganizations(res.data.map((o: any) => ({ id: o.id, name: o.name })));
    });
  }, [loadItems]);

  const handleAdd = () => {
    setEditMode(false);
    setEditingId(null);
    setFormData({ organizationId: '', fullName: '', isPrimary: false });
    setDrawerOpen(true);
  };

  const handleEdit = (item: OrganizationAgentDto) => {
    setEditMode(true);
    setEditingId(item.id);
    setFormData({
      organizationId: item.organizationId,
      fullName: item.fullName,
      roleTitle: item.roleTitle || '',
      mobile: item.mobile || '',
      email: item.email || '',
      isPrimary: item.isPrimary,
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        organizationId: formData.organizationId,
        fullName: formData.fullName.trim(),
        roleTitle: formData.roleTitle?.trim() || undefined,
        mobile: formData.mobile?.trim() || undefined,
        email: formData.email?.trim() || undefined,
        isPrimary: formData.isPrimary,
      };
      if (editingId) {
        await organizationAgentApi.update(editingId, { id: editingId, ...payload });
        toast.success('نماینده با موفقیت به‌روزرسانی شد');
      } else {
        await organizationAgentApi.create(payload);
        toast.success('نماینده با موفقیت اضافه شد');
      }
      setDrawerOpen(false);
      await loadItems();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ذخیره'));
    } finally {
      setSubmitting(false);
    }
  };

  const getOrgName = useCallback(
    (id: string) => organizations.find((o) => o.id === id)?.name || '-',
    [organizations],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.fullName.toLowerCase().includes(q) ||
        getOrgName(item.organizationId).toLowerCase().includes(q) ||
        (item.roleTitle || '').toLowerCase().includes(q) ||
        (item.mobile || '').toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q),
    );
  }, [items, searchQuery, getOrgName]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              مدیریت نمایندگان سازمان
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {items.length} نماینده
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            اطلاعات رابط‌ها، تصمیم‌گیران و نمایندگان کلیدی هر سازمان
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadItems} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            افزودن نماینده
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="جستجو در نام نماینده، سازمان، سمت یا شماره تماس..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>نام کامل</TableHead>
              <TableHead>سازمان</TableHead>
              <TableHead>عنوان شغلی</TableHead>
              <TableHead>موبایل</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>اولویت</TableHead>
              <TableHead className="w-24 text-left">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="py-14 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                    <span className="text-xs">در حال بارگذاری نمایندگان...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                        {item.fullName.slice(0, 1)}
                      </div>
                      <span className="font-medium text-slate-900">{item.fullName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {getOrgName(item.organizationId)}
                    </span>
                  </TableCell>
                  <TableCell className="text-slate-600">{item.roleTitle ?? '-'}</TableCell>
                  <TableCell>
                    {item.mobile ? (
                      <span
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 text-xs text-slate-700 tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {item.mobile}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.email ? (
                      <span dir="ltr" className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {item.email}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isPrimary ? 'success' : 'secondary'}>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.isPrimary ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {item.isPrimary ? 'اصلی' : 'ثانویه'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-left">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(item)}
                        className="h-8 px-2.5 text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        <span>ویرایش</span>
                      </Button>
                    </div>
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
                      نماینده‌ای یافت نشد
                    </p>
                    <p className="text-xs text-slate-500">
                      می‌توانید برای هر سازمان یک یا چند نماینده تماس تعریف کنید.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit Agent Drawer */}
      <FormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editMode ? 'ویرایش نماینده سازمان' : 'افزودن نماینده جدید'}
        description="اطلاعات تماس و سمت نماینده را جهت ارتباط سریع ثبت کنید."
        width="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="organizationId">سازمان</Label>
              <Select
                required
                value={formData.organizationId}
                onValueChange={(value) => setFormData({ ...formData, organizationId: value })}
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
              <Label htmlFor="fullName">نام و نام خانوادگی</Label>
              <Input
                id="fullName"
                required
                placeholder="مثلاً علی رضایی"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="roleTitle">عنوان شغلی</Label>
              <Input
                id="roleTitle"
                placeholder="مثلاً مدیر فناوری اطلاعات"
                value={formData.roleTitle || ''}
                onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mobile">شماره موبایل</Label>
              <Input
                id="mobile"
                type="tel"
                dir="ltr"
                placeholder="09120000000"
                className="text-left tabular-nums"
                value={formData.mobile || ''}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">ایمیل</Label>
              <Input
                id="email"
                type="email"
                dir="ltr"
                placeholder="agent@company.com"
                className="text-left"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="isPrimary">اولویت تماس</Label>
              <Select
                value={formData.isPrimary ? 'true' : 'false'}
                onValueChange={(value) => setFormData({ ...formData, isPrimary: value === 'true' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">نماینده اصلی</SelectItem>
                  <SelectItem value="false">نماینده ثانویه</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="h-3.5 w-3.5" />
              {editMode ? 'ذخیره تغییرات' : 'افزودن نماینده'}
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
