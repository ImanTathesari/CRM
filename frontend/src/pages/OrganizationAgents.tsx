import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { OrganizationAgentDto } from '@/types/api';
import { organizationAgentApi, organizationApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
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

export default function OrganizationAgents() {
  const [items, setItems] = useState<OrganizationAgentDto[]>([]);
  const [organizations, setOrganizations] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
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
    setFormData({ organizationId: '', fullName: '', isPrimary: false });
    setDrawerOpen(true);
  };

  const handleEdit = (item: OrganizationAgentDto) => {
    setEditMode(true);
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
    try {
      toast.success(editMode ? 'نمایندگان با موفقیت به‌روزرسانی شد' : 'نمایندگان با موفقیت اضافه شد');
      setDrawerOpen(false);
      loadItems();
    } catch (error: any) {
      toast.error('خطا در ذخیره');
    }
  };

  const getOrgName = (id: string) => organizations.find((o) => o.id === id)?.name || '-';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">مدیریت نمایندگان سازمان</h1>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={loadItems} disabled={loading}>
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            افزودن نمایندگان
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>سازمان</TableHead>
              <TableHead>نام کامل</TableHead>
              <TableHead>عنوان شغلی</TableHead>
              <TableHead>موبایل</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>اولویت</TableHead>
              <TableHead className="w-24">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{getOrgName(item.organizationId)}</TableCell>
                <TableCell>{item.fullName}</TableCell>
                <TableCell>{item.roleTitle ?? '-'}</TableCell>
                <TableCell>{item.mobile ?? '-'}</TableCell>
                <TableCell>{item.email ?? '-'}</TableCell>
                <TableCell>
                  <Badge variant={item.isPrimary ? 'success' : 'outline'}>
                    {item.isPrimary ? 'اولی' : 'ثانویه'}
                  </Badge>
                </TableCell>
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
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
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
        title={editMode ? 'ویرایش نمایندگان' : 'افزودن نمایندگان جدید'}
        width="lg"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="organizationId">سازمان</Label>
              <Select
                required
                value={formData.organizationId}
                onValueChange={(value) => setFormData({ ...formData, organizationId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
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
            <div className="space-y-2">
              <Label htmlFor="fullName">نام کامل</Label>
              <Input
                id="fullName"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="roleTitle">عنوان شغلی</Label>
              <Input
                id="roleTitle"
                value={formData.roleTitle || ''}
                onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile">موبایل</Label>
              <Input
                id="mobile"
                type="tel"
                value={formData.mobile || ''}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">ایمیل</Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="isPrimary">اولویت</Label>
              <Select
                value={formData.isPrimary ? 'true' : 'false'}
                onValueChange={(value) => setFormData({ ...formData, isPrimary: value === 'true' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">اولی</SelectItem>
                  <SelectItem value="false">ثانویه</SelectItem>
                </SelectContent>
              </Select>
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
