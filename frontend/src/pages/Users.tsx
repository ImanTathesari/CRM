import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { UserDto, CreateUserRequest, UpdateUserRequest } from '@/types/api';
import { userApi, departmentApi } from '@/services/api';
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
  Shield,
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

const ROLE_LABELS: Record<string, string> = {
  Admin: 'مدیر کل',
  Manager: 'مدیر فروش',
  User: 'کارشناس فروش',
};

const ROLE_BADGE_VARIANTS: Record<string, 'default' | 'info' | 'secondary'> = {
  Admin: 'default',
  Manager: 'info',
  User: 'secondary',
};

export default function Users() {
  const [items, setItems] = useState<UserDto[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState<{
    username: string;
    email: string;
    password: string;
    role: string;
    departmentId?: string;
    isActive: boolean;
  }>({
    username: '',
    email: '',
    password: '',
    role: 'User',
    isActive: true,
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await userApi.list();
      setItems(response.data);
    } catch (error: any) {
      toast.error('خطا در بارگذاری کاربران');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
    departmentApi
      .list()
      .then((res) => {
        setDepartments(res.data.map((d: any) => ({ id: d.id, name: d.name })));
      })
      .catch(() => {});
  }, [loadItems]);

  const handleAdd = () => {
    setEditMode(false);
    setEditingId(null);
    setFormData({ username: '', email: '', password: '', role: 'User', isActive: true });
    setDrawerOpen(true);
  };

  const handleEdit = (item: UserDto) => {
    setEditMode(true);
    setEditingId(item.id);
    setFormData({
      username: item.username,
      email: item.email,
      password: '',
      role: item.role,
      departmentId: item.departmentId,
      isActive: item.isActive,
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const payload: UpdateUserRequest = {
          id: editingId,
          username: formData.username.trim(),
          email: formData.email.trim(),
          role: formData.role,
          departmentId: formData.departmentId || undefined,
          isActive: formData.isActive,
          ...(formData.password ? { password: formData.password } : {}),
        };
        await userApi.update(editingId, payload);
        toast.success('کاربر با موفقیت به‌روزرسانی شد');
      } else {
        const payload: CreateUserRequest = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
          departmentId: formData.departmentId || undefined,
          isActive: formData.isActive,
        };
        await userApi.create(payload);
        toast.success('کاربر با موفقیت اضافه شد');
      }
      setDrawerOpen(false);
      await loadItems();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ذخیره'));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.username.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (ROLE_LABELS[item.role] || item.role).toLowerCase().includes(q),
    );
  }, [items, searchQuery]);

  const activeCount = useMemo(() => items.filter((u) => u.isActive).length, [items]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              مدیریت کاربران
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {items.length} کاربر
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            مدیریت حساب‌های کاربری، سطوح دسترسی و وضعیت فعالیت تیم
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadItems} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            افزودن کاربر
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="جستجو در نام کاربری، ایمیل یا نقش..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-9"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {activeCount} فعال
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>کاربر</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>نقش</TableHead>
              <TableHead>واحد سازمانی</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead className="w-24 text-left">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-14 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                    <span className="text-xs">در حال بارگذاری کاربران...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                        {item.username.slice(0, 2).toUpperCase()}
                      </div>
                      <span dir="ltr" className="font-medium text-slate-900">
                        {item.username}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span dir="ltr" className="text-xs text-slate-600">
                      {item.email}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={ROLE_BADGE_VARIANTS[item.role] || 'secondary'}>
                      <Shield className="h-3 w-3" />
                      {ROLE_LABELS[item.role] || item.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.departmentId ? (
                      <span className="font-mono text-xs text-slate-500">
                        {item.departmentId}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? 'success' : 'destructive'}>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      {item.isActive ? 'فعال' : 'غیرفعال'}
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
                <TableCell colSpan={6} className="py-16 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Inbox className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-800">
                      کاربری یافت نشد
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit User Drawer */}
      <FormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editMode ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
        description="اطلاعات حساب کاربری و نقش دسترسی را مشخص کنید."
        width="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="username">نام کاربری</Label>
              <Input
                id="username"
                dir="ltr"
                required
                placeholder="username"
                className="text-left"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">ایمیل</Label>
              <Input
                id="email"
                type="email"
                dir="ltr"
                required
                placeholder="user@crm.local"
                className="text-left"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">رمز عبور</Label>
              <Input
                id="password"
                type="password"
                dir="ltr"
                required={!editMode}
                placeholder={editMode ? 'برای عدم تغییر خالی بگذارید' : '••••••••'}
                className="text-left"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="departmentId">واحد سازمانی</Label>
              <Select
                value={formData.departmentId || ''}
                onValueChange={(value) =>
                  setFormData({ ...formData, departmentId: value || undefined })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب واحد سازمانی..." />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role">نقش</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">مدیر کل</SelectItem>
                  <SelectItem value="Manager">مدیر فروش</SelectItem>
                  <SelectItem value="User">کارشناس فروش</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="isActive">وضعیت حساب</Label>
              <Select
                value={formData.isActive ? 'true' : 'false'}
                onValueChange={(value) => setFormData({ ...formData, isActive: value === 'true' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">فعال</SelectItem>
                  <SelectItem value="false">غیرفعال</SelectItem>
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
              {editMode ? 'ذخیره تغییرات' : 'افزودن کاربر'}
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
