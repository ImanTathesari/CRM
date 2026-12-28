import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Users,
  Phone,
  Calendar,
  Target,
  Building2,
  Database,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

const statCards = [
  {
    title: 'مخاطبان',
    value: '0',
    icon: Users,
    change: 'بدون تغییر',
    iconBg: 'bg-indigo-50 text-indigo-600 ring-indigo-600/10',
  },
  {
    title: 'پیگیری‌های امروز',
    value: '0',
    icon: Phone,
    change: 'بدون تغییر',
    iconBg: 'bg-amber-50 text-amber-600 ring-amber-600/10',
  },
  {
    title: 'جلسات دمو',
    value: '0',
    icon: Calendar,
    change: 'بدون تغییر',
    iconBg: 'bg-sky-50 text-sky-600 ring-sky-600/10',
  },
  {
    title: 'کل فروش',
    value: '0 تومان',
    icon: LayoutDashboard,
    change: 'بدون تغییر',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-600/10',
  },
];

const quickActions = [
  {
    title: 'کارتابل پیگیری روزانه',
    description: 'مشاهده و ثبت نتیجه پیگیری‌های امروز و معوقه',
    href: '/crm-worktable',
    icon: Calendar,
    tone: 'bg-indigo-50 text-indigo-600',
  },
  {
    title: 'مدیریت سرنخ‌های فروش',
    description: 'ثبت سرنخ جدید، رصد وضعیت و پیگیری پایپ‌لاین',
    href: '/crm-leads',
    icon: Target,
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'سازمان‌ها و مشتریان',
    description: 'مدیریت پرونده سازمان‌ها و اطلاعات تماس آن‌ها',
    href: '/organizations',
    icon: Building2,
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    title: 'تنظیمات و اطلاعات پایه',
    description: 'پیکربندی استان‌ها، منابع سرنخ و وضعیت‌های بازاریابی',
    href: '/base-data',
    icon: Database,
    tone: 'bg-slate-100 text-slate-600',
  },
];

export function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            داشبورد اجرایی
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            نمای کلی عملکرد فروش، پیگیری‌های روزانه و وضعیت سرنخ‌ها
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/crm-worktable">
              <Calendar className="h-4 w-4 text-slate-500" />
              کارتابل امروز
            </Link>
          </Button>
          <Button asChild>
            <Link to="/crm-leads">
              <Target className="h-4 w-4" />
              مشاهده سرنخ‌ها
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, index) => (
          <Card
            key={index}
            className="hover:border-slate-300/90 hover:shadow-[0_2px_8px_rgba(15,23,42,0.05)]"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-xs font-medium text-slate-500">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset ${card.iconBg}`}
              >
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {card.value}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-[10px] font-medium">
                  {card.change}
                </Badge>
                <span className="text-[11px] text-slate-400">نسبت به ماه گذشته</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wide text-slate-500">
          دسترسی سریع بخش‌ها
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              to={action.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:border-indigo-200 hover:shadow-[0_4px_12px_rgba(79,70,229,0.06)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.tone}`}
                  >
                    <action.icon className="h-4 w-4" />
                  </div>
                  <ArrowLeft className="h-4 w-4 text-slate-300 transition-transform duration-150 group-hover:-translate-x-1 group-hover:text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-slate-900 group-hover:text-indigo-700">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Empty Analytics / Activity Panel */}
      <Card className="border-dashed border-slate-200 bg-white/70">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            گزارش تحلیلی آماده ثبت اولین داده‌هاست
          </h3>
          <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-slate-500">
            با ثبت سازمان‌ها، سرنخ‌های فروش و فعالیت‌های کارتابل، نمودارها و شاخص‌های کلیدی فروش به‌صورت خودکار در این بخش نمایش داده می‌شوند.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <Button size="sm" asChild>
              <Link to="/organizations">ثبت اولین سازمان</Link>
            </Button>
            <Button size="sm" variant="outline" asChild>
              <Link to="/crm-leads">رفتن به سرنخ‌ها</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
