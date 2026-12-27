import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { CRMLeadDto } from '@/types/api';
import {
  crmLeadApi,
  organizationApi,
  leadSourceApi,
  crmStatusApi,
  userApi,
  organizationAgentApi,
  currentSoftwareApi,
  lossReasonApi,
} from '@/services/api';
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

const TEMPERATURE_LABELS: Record<string, string> = {
  Cold: 'سرد',
  Warm: 'گرم',
  Hot: 'داغ',
};

const TEMPERATURE_COLORS: Record<string, string> = {
  Cold: '#e2e8f0',
  Warm: '#fef3c7',
  Hot: '#fee2e2',
};

type Option = { id: string; name: string };

export default function CRMLeads() {
  const [items, setItems] = useState<CRMLeadDto[]>([]);
  const [organizations, setOrganizations] = useState<Option[]>([]);
  const [leadSources, setLeadSources] = useState<Option[]>([]);
  const [statuses, setStatuses] = useState<{ id: string; name: string; color: string }[]>([]);
  const [users, setUsers] = useState<{ id: string; username: string }[]>([]);
  const [agents, setAgents] = useState<Option[]>([]);
  const [softwares, setSoftwares] = useState<Option[]>([]);
  const [lossReasons, setLossReasons] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<{
    code: string;
    organizationId: string;
    agentId?: string;
    leadSourceId: string;
    temperature: 'Cold' | 'Warm' | 'Hot';
    expertCount: number;
    dataVolume?: string;
    currentSoftwareId?: string;
    assignedUserId?: string;
    statusId: string;
    lossReasonId?: string;
    statusDescription?: string;
  }>({
    code: '',
    organizationId: '',
    leadSourceId: '',
    temperature: 'Cold',
    expertCount: 0,
    statusId: '',
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await crmLeadApi.list();
      setItems(response.data);
    } catch (error: any) {
      toast.error('خطا در بارگذاری سرنخ‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
    Promise.all([
      organizationApi.list(),
      leadSourceApi.list(),
      crmStatusApi.list(),
      userApi.list(),
      organizationAgentApi.list(),
      currentSoftwareApi.list(),
      lossReasonApi.list(),
    ]).then(([orgs, sources, stats, usersRes, agentsRes, softwaresRes, lossRes]) => {
      setOrganizations(orgs.data.map((o: any) => ({ id: o.id, name: o.name })));
      setLeadSources(sources.data.map((s: any) => ({ id: s.id, name: s.name })));
      setStatuses(stats.data.map((s: any) => ({ id: s.id, name: s.name, color: s.color })));
      setUsers(usersRes.data);
      setAgents(agentsRes.data.map((a: any) => ({ id: a.id, name: a.fullName })));
      setSoftwares(softwaresRes.data.map((s: any) => ({ id: s.id, name: s.name })));
      setLossReasons(lossRes.data.map((l: any) => ({ id: l.id, name: l.name })));
    });
  }, [loadItems]);

  const handleAdd = () => {
    setEditMode(false);
    setFormData({
      code: '',
      organizationId: '',
      leadSourceId: '',
      temperature: 'Cold',
      expertCount: 0,
      statusId: '',
    });
    setDrawerOpen(true);
  };

  const handleEdit = (item: CRMLeadDto) => {
    setEditMode(true);
    setFormData({
      code: item.code,
      organizationId: item.organizationId,
      agentId: item.agentId,
      leadSourceId: item.leadSourceId,
      temperature: item.temperature,
      expertCount: item.expertCount,
      dataVolume: item.dataVolume || '',
      currentSoftwareId: item.currentSoftwareId,
      assignedUserId: item.assignedUserId,
      statusId: item.statusId,
      lossReasonId: item.lossReasonId,
      statusDescription: item.statusDescription || '',
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    try {
      toast.success(editMode ? 'سرنخ با موفقیت به‌روزرسانی شد' : 'سرنخ با موفقیت اضافه شد');
      setDrawerOpen(false);
      loadItems();
    } catch (error: any) {
      toast.error('خطا در ذخیره');
    }
  };

  const getName = (list: Option[], id: string | undefined) =>
    id ? list.find((i) => i.id === id)?.name || '-' : '-';

  const getUserName = (id: string | undefined) =>
    id ? users.find((u) => u.id === id)?.username || '-' : '-';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">مدیریت سرنخ‌ها (CRM Leads)</h1>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={loadItems} disabled={loading}>
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            افزودن سرنخ
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>کد</TableHead>
              <TableHead>سازمان</TableHead>
              <TableHead>منبع</TableHead>
              <TableHead>دما</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>کاربر entrusted</TableHead>
              <TableHead className="w-24">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-mono text-xs">{item.code}</TableCell>
                <TableCell>{getName(organizations, item.organizationId)}</TableCell>
                <TableCell>{getName(leadSources, item.leadSourceId)}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`bg-[${TEMPERATURE_COLORS[item.temperature]}] text-[${item.temperature === 'Cold' ? '#475569' : item.temperature === 'Warm' ? '#92400e' : '#991b1b'}]`}
                  >
                    {TEMPERATURE_LABELS[item.temperature]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`bg-[${item.statusColor}] text-[${item.statusColor === '#fee2e2' ? '#991b1b' : item.statusColor === '#dcfce7' ? '#166534' : '#1e3a8a'}]`}>
                    {item.statusName}
                  </Badge>
                </TableCell>
                <TableCell>{getUserName(item.assignedUserId)}</TableCell>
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
        title={editMode ? 'ویرایش سرنخ' : 'افزودن سرنخ جدید'}
        width="xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="code">کد سرنخ</Label>
              <Input
                id="code"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              />
            </div>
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
              <Label htmlFor="leadSourceId">منبع سرنخ</Label>
              <Select
                required
                value={formData.leadSourceId}
                onValueChange={(value) => setFormData({ ...formData, leadSourceId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {leadSources.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="temperature">دما</Label>
              <Select
                value={formData.temperature}
                onValueChange={(value) => setFormData({ ...formData, temperature: value as 'Cold' | 'Warm' | 'Hot' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cold">سرد</SelectItem>
                  <SelectItem value="Warm">گرم</SelectItem>
                  <SelectItem value="Hot">داغ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="statusId">وضعیت</Label>
              <Select
                required
                value={formData.statusId}
                onValueChange={(value) => setFormData({ ...formData, statusId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="expertCount">تعداد کارشناسان</Label>
              <Input
                id="expertCount"
                type="number"
                value={formData.expertCount}
                onChange={(e) => setFormData({ ...formData, expertCount: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agentId">نماینده</Label>
              <Select
                value={formData.agentId || ''}
                onValueChange={(value) => setFormData({ ...formData, agentId: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dataVolume">حجم داده‌ها</Label>
              <Input
                id="dataVolume"
                value={formData.dataVolume || ''}
                onChange={(e) => setFormData({ ...formData, dataVolume: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="assignedUserId">کاربر entrusted</Label>
              <Select
                value={formData.assignedUserId || ''}
                onValueChange={(value) => setFormData({ ...formData, assignedUserId: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentSoftwareId">نرم‌افزار فعلی</Label>
              <Select
                value={formData.currentSoftwareId || ''}
                onValueChange={(value) => setFormData({ ...formData, currentSoftwareId: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {softwares.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lossReasonId">دلیل عدم موفقیت</Label>
              <Select
                value={formData.lossReasonId || ''}
                onValueChange={(value) => setFormData({ ...formData, lossReasonId: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  {lossReasons.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-3">
              <Label htmlFor="statusDescription">توضیحات وضعیت</Label>
              <Input
                id="statusDescription"
                value={formData.statusDescription || ''}
                onChange={(e) => setFormData({ ...formData, statusDescription: e.target.value })}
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
