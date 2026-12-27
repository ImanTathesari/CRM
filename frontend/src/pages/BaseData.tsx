import {
  useState,
  useEffect,
  useCallback,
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormDrawer } from '@/components/ui/form-drawer';
import { Plus, Save, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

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

export default function BaseData() {
  const [activeType] = useState<BaseDataType>('provinces');
  const [items, setItems] = useState<BaseDataItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const api = BASE_DATA_APIS[activeType];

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

  const handleSave = async () => {
    toast.success('با موفقیت ذخیره شد');
    setDrawerOpen(false);
    loadItems();
  };

  const config = TAB_CONFIGS[activeType];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{config.label}</h1>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={loadItems}
            disabled={loading}
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            افزودن جدید
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                {config.columns.map((col) => (
                  <TableHead key={col.key}>{col.label}</TableHead>
                ))}
                <TableHead className="w-24">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length > 0 ? (
                items.map((item) => (
                  <TableRow key={item.id}>
                    {config.columns.map((col) => {
                      const val = item[col.key as keyof BaseDataItem];
                      if (col.key === 'color') {
                        return (
                          <TableCell key={col.key}>
                            <div className="flex items-center gap-2">
                              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: String(val) }} />
                              <span className="text-xs text-muted-foreground">{String(val)}</span>
                            </div>
                          </TableCell>
                        );
                      }
                      return <TableCell key={col.key}>{val ?? '-'}</TableCell>;
                    })}
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="outline">
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={config.columns.length + 1} className="text-center py-8 text-muted-foreground">
                    داده‌ای یافت نشد
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <FormDrawer
        open={drawerOpen}
        onOpenChange={(open) => setDrawerOpen(open)}
        title="افزودن مورد جدید"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">نام</Label>
              <Input id="name" required value="" onChange={() => {}} />
            </div>
            {activeType === 'crm-statuses' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="color">رنگ نمایشی</Label>
                  <Input id="color" type="color" value="#e2e8f0" onChange={() => {}} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sortOrder">ترتیب نمایش</Label>
                  <Input id="sortOrder" type="number" value={0} onChange={() => {}} />
                </div>
              </>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit">
              <Save className="h-3 w-3 mr-2" />
              ذخیره
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
