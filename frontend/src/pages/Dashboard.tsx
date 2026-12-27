import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LayoutDashboard,
  Users,
  Phone,
  Calendar,
} from 'lucide-react';

const statCards = [
  {
    title: 'مخاطبان',
    value: '0',
    icon: Users,
    change: 'بدون تغییر',
  },
  {
    title: 'پیگیری‌های امروز',
    value: '0',
    icon: Phone,
    change: 'بدون تغییر',
  },
  {
    title: 'تلاقات‌ها',
    value: '0',
    icon: Calendar,
    change: 'بدون تغییر',
  },
  {
    title: 'کل فروش',
    value: '0 تومان',
    icon: LayoutDashboard,
    change: 'بدون تغییر',
  },
];

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">داشبورد</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center justify-center text-center">
          <LayoutDashboard className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-sm font-medium text-foreground">داشبورد خالی</h3>
          <p className="text-sm text-muted-foreground mt-1">
            هیچ داده‌ای برای نمایش وجود ندارد. ابتدا مخاطبان جدید اضافه کنید.
          </p>
        </div>
      </div>
    </div>
  );
}
