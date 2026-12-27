import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { UserDto } from '@/types/api';
import { userApi } from '@/services/api';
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

const ROLE_LABELS: Record<string, string> = {
  Admin: 'مدیر کل',
  Manager: 'مدیر فروش',
  User: 'کارشناس فروش',
};

export default function Users() {
  const [items, setItems] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<{
    username: string;
    email: string;
    role: string;
    departmentId?: string;
    isActive: boolean;
  }>({
    username: '',
    email: '',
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
  }, [loadItems]);

  const handleAdd = () => {
    setEditMode(false);
    setFormData({ username: '', email: '', role: 'User', isActive: true });
    setDrawerOpen(true);
  };

  const handleEdit = (item: UserDto) => {
    setEditMode(true);
    setFormData({
      username: item.username,
      email: item.email,
      role: item.role,
      departmentId: item.departmentId,
      isActive: item.isActive,
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    try {
      toast.success(editMode ? 'کاربر با موفقیت به‌روزرسانی شد' : 'کاربر با موفقیت اضافه شد');
      setDrawerOpen(false);
      loadItems();
    } catch (error: any) {
      toast.error('خطا در ذخیره');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">مدیریت کاربران</h1>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={loadItems} disabled={loading}>
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            افزودن کاربر
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نام کاربری</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>نقش</TableHead>
              <TableHead>واحد سازمانی</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead className="w-24">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.username}</TableCell>
                <TableCell>{item.email}</TableCell>
                <TableCell>
                  <Badge variant="outline">{ROLE_LABELS[item.role] || item.role}</Badge>
                </TableCell>
                <TableCell>{item.departmentId ?? '-'}</TableCell>
                <TableCell>
                  <Badge variant={item.isActive ? 'success' : 'destructive'}>
                    {item.isActive ? 'فعال' : 'غیرفعال'}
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
        title={editMode ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
        width="lg"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="username">نام کاربری</Label>
              <Input
                id="username"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">ایمیل</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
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
            <div className="space-y-2">
              <Label htmlFor="isActive">وضعیت</Label>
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
