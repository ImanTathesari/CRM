import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { OrganizationDto } from '@/types/api';
import { organizationApi, organizationTypeApi, provinceApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormDrawer } from '@/components/ui/form-drawer';
import { Edit2, Plus, Save, RefreshCw } from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function Organizations() {
  const [items, setItems] = useState<OrganizationDto[]>([]);
  const [organizationTypes, setOrganizationTypes] = useState<{ id: string; name: string }[]>([]);
  const [provinces, setProvinces] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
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
    setFormData({ name: '', organizationTypeId: '', provinceId: '' });
    setDrawerOpen(true);
  };

  const handleEdit = (item: OrganizationDto) => {
    setEditMode(true);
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
    try {
      toast.success(editMode ? 'سازمان با موفقیت به‌روزرسانی شد' : 'سازمان با موفقیت اضافه شد');
      setDrawerOpen(false);
      loadItems();
    } catch (error: any) {
      toast.error('خطا در ذخیره');
    }
  };

  const getOrgTypeName = (id: string) => organizationTypes.find((t) => t.id === id)?.name || '-';
  const getProvinceName = (id: string) => provinces.find((p) => p.id === id)?.name || '-';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">مدیریت سازمان‌ها</h1>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={loadItems} disabled={loading}>
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            افزودن سازمان
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نام سازمان</TableHead>
              <TableHead>نوع سازمان</TableHead>
              <TableHead>استان</TableHead>
              <TableHead>وب‌سایت</TableHead>
              <TableHead>تلفن</TableHead>
              <TableHead className="w-24">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.name}</TableCell>
                <TableCell>{getOrgTypeName(item.organizationTypeId)}</TableCell>
                <TableCell>{getProvinceName(item.provinceId)}</TableCell>
                <TableCell>{item.website ?? '-'}</TableCell>
                <TableCell>{item.phone ?? '-'}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(item)}
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  داده‌ای یافت نشد
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <FormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editMode ? 'ویرایش سازمان' : 'افزودن سازمان جدید'}
        width="lg"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">نام سازمان</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organizationTypeId">نوع سازمان</Label>
              <Select
                required
                value={formData.organizationTypeId}
                onValueChange={(value) => setFormData({ ...formData, organizationTypeId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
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
            <div className="space-y-2">
              <Label htmlFor="provinceId">استان</Label>
              <Select
                required
                value={formData.provinceId}
                onValueChange={(value) => setFormData({ ...formData, provinceId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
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
            <div className="space-y-2">
              <Label htmlFor="website">وب‌سایت</Label>
              <Input
                id="website"
                type="url"
                value={formData.website || ''}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">تلفن</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">آدرس</Label>
              <Input
                id="address"
                value={formData.address || ''}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              لغو
            </Button>
            <Button type="submit">
              <Save className="h-3 w-3 mr-2" />
              {editMode ? 'ذخیره تغییرات' : 'افزودن'}
            </Button>
          </div>
        </form>
      </FormDrawer>
    </div>
  );
}
