import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { OrganizationDto } from '@/types/api';
import { organizationApi, organizationTypeApi, provinceApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormDrawer } from '@/components/ui/form-drawer';
import {
  Edit2,
  Plus,
  Save,
  RefreshCw,
  Search,
  Building2,
  Globe,
  Phone,
  MapPin,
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

export default function Organizations() {
  const [items, setItems] = useState<OrganizationDto[]>([]);
  const [organizationTypes, setOrganizationTypes] = useState<{ id: string; name: string }[]>([]);
  const [provinces, setProvinces] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState<{
    name: string;
    organizationTypeId: string;
    website?: string;
    provinceId: string;
    address?: string;
    phone?: string;
  }>({
    name: '',
    organizationTypeId: '',
    provinceId: '',
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await organizationApi.list();
      setItems(response.data);
    } catch (error: any) {
      toast.error('خطا در بارگذاری سازمان‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    organizationTypeApi.list().then((res) => {
      setOrganizationTypes(res.data.map((t: any) => ({ id: t.id, name: t.name })));
    });
    provinceApi.list().then((res) => {
      setProvinces(res.data.map((p: any) => ({ id: p.id, name: p.name })));
    });
  }, []);

  const handleAdd = () => {
    setEditMode(false);
    setEditingId(null);
    setFormData({ name: '', organizationTypeId: '', provinceId: '' });
    setDrawerOpen(true);
  };

  const handleEdit = (item: OrganizationDto) => {
    setEditMode(true);
    setEditingId(item.id);
    setFormData({
      name: item.name,
      organizationTypeId: item.organizationTypeId,
      website: item.website || '',
      provinceId: item.provinceId,
      address: item.address || '',
      phone: item.phone || '',
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        organizationTypeId: formData.organizationTypeId,
        website: formData.website?.trim() || undefined,
        provinceId: formData.provinceId,
        address: formData.address?.trim() || undefined,
        phone: formData.phone?.trim() || undefined,
      };
      if (editingId) {
        await organizationApi.update(editingId, { id: editingId, ...payload });
        toast.success('سازمان با موفقیت به‌روزرسانی شد');
      } else {
        await organizationApi.create(payload);
        toast.success('سازمان با موفقیت اضافه شد');
      }
      setDrawerOpen(false);
      await loadItems();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ذخیره'));
    } finally {
      setSubmitting(false);
    }
  };

  const getOrgTypeName = useCallback(
    (id: string) => organizationTypes.find((t) => t.id === id)?.name || '-',
    [organizationTypes],
  );
  const getProvinceName = useCallback(
    (id: string) => provinces.find((p) => p.id === id)?.name || '-',
    [provinces],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        getOrgTypeName(item.organizationTypeId).toLowerCase().includes(q) ||
        getProvinceName(item.provinceId).toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.website || '').toLowerCase().includes(q),
    );
  }, [items, searchQuery, getOrgTypeName, getProvinceName]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              مدیریت سازمان‌ها
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {items.length} سازمان
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            بانک اطلاعاتی شرکت‌ها، نهادها و مشتریان حقوقی
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadItems} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            افزودن سازمان
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="جستجو بر اساس نام سازمان، استان، نوع یا تلفن..."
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
              <TableHead>نام سازمان</TableHead>
              <TableHead>نوع سازمان</TableHead>
              <TableHead>استان</TableHead>
              <TableHead>وب‌سایت</TableHead>
              <TableHead>تلفن</TableHead>
              <TableHead className="w-24 text-left">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-14 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                    <span className="text-xs">در حال بارگذاری سازمان‌ها...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-slate-900">{item.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{getOrgTypeName(item.organizationTypeId)}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {getProvinceName(item.provinceId)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {item.website ? (
                      <a
                        href={item.website.startsWith('http') ? item.website : `https://${item.website}`}
                        target="_blank"
                        rel="noreferrer"
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate max-w-[180px]">{item.website}</span>
                      </a>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.phone ? (
                      <span
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 text-xs text-slate-700 tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {item.phone}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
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
                      سازمانی یافت نشد
                    </p>
                    <p className="text-xs text-slate-500">
                      برای شروع، اولین سازمان را به سیستم اضافه کنید.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit Organization Drawer */}
      <FormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editMode ? 'ویرایش سازمان' : 'افزودن سازمان جدید'}
        description="مشخصات هویتی و اطلاعات تماس سازمان را وارد نمایید."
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
              <Label htmlFor="name">نام سازمان</Label>
              <Input
                id="name"
                required
                placeholder="مثلاً شرکت فناوران سپهر"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="organizationTypeId">نوع سازمان</Label>
              <Select
                required
                value={formData.organizationTypeId}
                onValueChange={(value) => setFormData({ ...formData, organizationTypeId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب نوع سازمان..." />
                </SelectTrigger>
                <SelectContent>
                  {organizationTypes.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="provinceId">استان</Label>
              <Select
                required
                value={formData.provinceId}
                onValueChange={(value) => setFormData({ ...formData, provinceId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب استان..." />
                </SelectTrigger>
                <SelectContent>
                  {provinces.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">تلفن ثابت</Label>
              <Input
                id="phone"
                type="tel"
                dir="ltr"
                placeholder="021-88000000"
                className="text-left tabular-nums"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">وب‌سایت</Label>
              <Input
                id="website"
                type="url"
                dir="ltr"
                placeholder="https://example.com"
                className="text-left"
                value={formData.website || ''}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address">نشانی دقیق</Label>
              <Input
                id="address"
                placeholder="آدرس کامل دفتر مرکزی سازمان..."
                value={formData.address || ''}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="h-3.5 w-3.5" />
              {editMode ? 'ذخیره تغییرات' : 'افزودن سازمان'}
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
