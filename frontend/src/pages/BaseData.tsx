import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  provinceApi,
  departmentApi,
  permissionApi,
  organizationTypeApi,
  currentSoftwareApi,
  leadSourceApi,
  followUpResultApi,
  lossReasonApi,
  crmStatusApi,
} from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormDrawer } from '@/components/ui/form-drawer';
import { Plus, Save, RefreshCw, Edit2, Search, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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

type BaseDataType =
  | 'provinces'
  | 'departments'
  | 'permissions'
  | 'organization-types'
  | 'current-softwares'
  | 'lead-sources'
  | 'follow-up-results'
  | 'loss-reasons'
  | 'crm-statuses';

type BaseDataItem = {
  id: string;
  name: string;
  code?: string;
  description?: string;
  color?: string;
  sortOrder?: number;
};

const BASE_DATA_APIS: Record<BaseDataType, any> = {
  provinces: provinceApi,
  departments: departmentApi,
  permissions: permissionApi,
  'organization-types': organizationTypeApi,
  'current-softwares': currentSoftwareApi,
  'lead-sources': leadSourceApi,
  'follow-up-results': followUpResultApi,
  'loss-reasons': lossReasonApi,
  'crm-statuses': crmStatusApi,
};

type TabConfig = {
  label: string;
  columns: { key: string; label: string }[];
};

const TAB_CONFIGS: Record<BaseDataType, TabConfig> = {
  provinces: {
    label: 'استان‌ها',
    columns: [
      { key: 'name', label: 'نام استان' },
      { key: 'code', label: 'کد' },
    ],
  },
  departments: {
    label: 'واحدها',
    columns: [{ key: 'name', label: 'نام' }, { key: 'description', label: 'توضیحات' }],
  },
  permissions: {
    label: 'مجوزها',
    columns: [{ key: 'name', label: 'نام' }, { key: 'code', label: 'کد' }, { key: 'description', label: 'توضیحات' }],
  },
  'organization-types': {
    label: 'انواع سازمان',
    columns: [{ key: 'name', label: 'نام' }, { key: 'description', label: 'توضیحات' }],
  },
  'current-softwares': {
    label: 'نرم‌افزارها',
    columns: [{ key: 'name', label: 'نام' }, { key: 'description', label: 'توضیحات' }],
  },
  'lead-sources': {
    label: 'منابع سرنخ',
    columns: [{ key: 'name', label: 'نام' }, { key: 'description', label: 'توضیحات' }],
  },
  'follow-up-results': {
    label: 'نتایج پیگیری',
    columns: [{ key: 'name', label: 'نام' }, { key: 'description', label: 'توضیحات' }],
  },
  'loss-reasons': {
    label: 'دلیل عدم موفقیت',
    columns: [{ key: 'name', label: 'نام' }, { key: 'description', label: 'توضیحات' }],
  },
  'crm-statuses': {
    label: 'وضعیت‌های بازاریابی',
    columns: [
      { key: 'name', label: 'نام' },
      { key: 'color', label: 'رنگ' },
      { key: 'sortOrder', label: 'ترتیب' },
    ],
  },
};

const BASE_DATA_TYPES = Object.keys(TAB_CONFIGS) as BaseDataType[];

export default function BaseData() {
  const [activeType, setActiveType] = useState<BaseDataType>('provinces');
  const [items, setItems] = useState<BaseDataItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<BaseDataItem | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    code: '',
    description: '',
    color: '#6366f1',
    sortOrder: 0,
  });

  const api = BASE_DATA_APIS[activeType];
  const editingId = editingItem?.id ?? null;

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.list();
      setItems(response.data.map((item: any) => ({
        id: item.id,
        name: item.name,
        code: item.code,
        description: item.description,
        color: item.color,
        sortOrder: item.sortOrder,
      })));
    } catch (error: any) {
      toast.error('خطا در بارگذاری داده‌ها');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadItems();
  }, [loadItems, activeType]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormState({
      name: '',
      code: '',
      description: '',
      color: '#6366f1',
      sortOrder: items.length + 1,
    });
    setDrawerOpen(true);
  };

  const handleOpenEdit = (item: BaseDataItem) => {
    setEditingItem(item);
    setFormState({
      name: item.name || '',
      code: item.code || '',
      description: item.description || '',
      color: item.color || '#6366f1',
      sortOrder: item.sortOrder ?? 0,
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const name = formState.name.trim();
      const code = formState.code.trim();
      const description = formState.description.trim();

      let payload: Record<string, unknown>;
      if (activeType === 'provinces') {
        payload = { name, code };
      } else if (activeType === 'permissions') {
        payload = { name, code, ...(description ? { description } : {}) };
      } else if (activeType === 'crm-statuses') {
        payload = {
          name,
          ...(description ? { description } : {}),
          color: formState.color,
          sortOrder: formState.sortOrder,
        };
      } else {
        payload = { name, ...(description ? { description } : {}) };
      }

      if (editingId) {
        await api.update(editingId, { id: editingId, ...payload });
        toast.success('با موفقیت به‌روزرسانی شد');
      } else {
        await api.create(payload);
        toast.success('با موفقیت ذخیره شد');
      }
      setDrawerOpen(false);
      await loadItems();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'خطا در ذخیره'));
    } finally {
      setSubmitting(false);
    }
  };

  const config = TAB_CONFIGS[activeType];

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.code || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q),
    );
  }, [items, searchQuery]);

  const hasCode = config.columns.some((c) => c.key === 'code');
  const hasDescription = config.columns.some((c) => c.key === 'description');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              اطلاعات پایه — {config.label}
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {items.length} رکورد
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            مدیریت مقادیر مرجع، دسته‌بندی‌ها و تنظیمات استاندارد سیستم
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={loadItems} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </Button>
          <Button onClick={handleOpenAdd}>
            <Plus className="h-4 w-4" />
            افزودن مورد جدید
          </Button>
        </div>
      </div>

      {/* Category Switcher Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        {BASE_DATA_TYPES.map((typeKey) => {
          const isActive = activeType === typeKey;
          return (
            <button
              key={typeKey}
              type="button"
              onClick={() => {
                setActiveType(typeKey);
                setSearchQuery('');
              }}
              className={cn(
                'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer',
                isActive
                  ? 'bg-indigo-600 text-white shadow-[0_1px_2px_rgba(79,70,229,0.28)]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              {TAB_CONFIGS[typeKey].label}
            </button>
          );
        })}
      </div>

      {/* Search Bar + Table */}
      <div className="space-y-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder={`جستجو در ${config.label}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-9"
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {config.columns.map((col) => (
                  <TableHead key={col.key}>{col.label}</TableHead>
                ))}
                <TableHead className="w-24 text-left">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && items.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={config.columns.length + 1} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
                      <span className="text-xs">در حال بارگذاری داده‌ها...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    {config.columns.map((col) => {
                      const val = item[col.key as keyof BaseDataItem];
                      if (col.key === 'name') {
                        return (
                          <TableCell key={col.key} className="font-medium text-slate-900">
                            {val ?? '-'}
                          </TableCell>
                        );
                      }
                      if (col.key === 'code') {
                        return (
                          <TableCell key={col.key}>
                            {val ? (
                              <span
                                dir="ltr"
                                className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 tabular-nums"
                              >
                                {String(val)}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </TableCell>
                        );
                      }
                      if (col.key === 'color') {
                        const hex = String(val || '#6366f1');
                        return (
                          <TableCell key={col.key}>
                            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5">
                              <span
                                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                                style={{ backgroundColor: hex }}
                              />
                              <span dir="ltr" className="font-mono text-[11px] text-slate-600">
                                {hex}
                              </span>
                            </div>
                          </TableCell>
                        );
                      }
                      if (col.key === 'sortOrder') {
                        return (
                          <TableCell key={col.key} className="tabular-nums font-medium text-slate-600">
                            {val ?? 0}
                          </TableCell>
                        );
                      }
                      return (
                        <TableCell key={col.key} className="text-slate-600">
                          {val ?? '-'}
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-left">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEdit(item)}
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
                  <TableCell colSpan={config.columns.length + 1} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <Inbox className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-medium text-slate-800">
                        داده‌ای یافت نشد
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Add / Edit Base Data Drawer */}
      <FormDrawer
        open={drawerOpen}
        onOpenChange={(open) => setDrawerOpen(open)}
        title={editingItem ? `ویرایش در ${config.label}` : `افزودن به ${config.label}`}
        description="مقادیر این رکورد را تکمیل و ذخیره کنید."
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
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="name">نام</Label>
              <Input
                id="name"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
              />
            </div>

            {hasCode && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="code">کد</Label>
                <Input
                  id="code"
                  dir="ltr"
                  className="font-mono text-left"
                  value={formState.code}
                  onChange={(e) => setFormState({ ...formState, code: e.target.value })}
                />
              </div>
            )}

            {hasDescription && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="description">توضیحات</Label>
                <Input
                  id="description"
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                />
              </div>
            )}

            {activeType === 'crm-statuses' && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="color">رنگ نمایشی</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="color"
                      type="color"
                      className="h-9 w-14 cursor-pointer p-1"
                      value={formState.color}
                      onChange={(e) => setFormState({ ...formState, color: e.target.value })}
                    />
                    <span dir="ltr" className="font-mono text-xs text-slate-600">
                      {formState.color}
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sortOrder">ترتیب نمایش</Label>
                  <Input
                    id="sortOrder"
                    type="number"
                    className="tabular-nums"
                    value={formState.sortOrder}
                    onChange={(e) =>
                      setFormState({ ...formState, sortOrder: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="h-3.5 w-3.5" />
              ذخیره
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
