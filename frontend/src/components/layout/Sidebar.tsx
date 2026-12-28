import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Contact,
  Target,
  Calendar,
  Presentation,
  Database,
  BarChart3,
  PanelRightClose,
  PanelRightOpen,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const workspaceNavItems = [
  { href: '/dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { href: '/crm-worktable', label: 'کارتابل پیگیری', icon: Calendar },
  { href: '/crm-leads', label: 'سرنخ‌ها', icon: Target },
  { href: '/crm-demo-meetings', label: 'جلسات دمو', icon: Presentation },
  { href: '/reports', label: 'گزارش‌ها', icon: BarChart3 },
  { href: '/organizations', label: 'سازمان‌ها', icon: Building2 },
  { href: '/organization-agents', label: 'نمایندگان سازمان', icon: Contact },
];

const adminNavItems = [
  { href: '/users', label: 'کاربران', icon: Users },
  { href: '/base-data', label: 'اطلاعات پایه', icon: Database },
];

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle?: () => void;
}) {
  return (
    <aside
      className={cn(
        'fixed top-0 right-0 bottom-0 z-40 flex flex-col border-l border-slate-200/80 bg-white transition-all duration-200 ease-in-out',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-slate-200/80 px-3.5">
        <div className={cn('flex items-center gap-2.5 overflow-hidden', collapsed && 'justify-center w-full')}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-[0_1px_3px_rgba(79,70,229,0.35)]">
            <Layers className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-[13px] font-semibold tracking-tight text-slate-900">
                سامانه CRM
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                مدیریت ارتباط با مشتریان
              </span>
            </div>
          )}
        </div>
        {!collapsed && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="جمع کردن منو"
            title="جمع کردن منو"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-slate-400">
              عملیات فروش
            </p>
          )}
          {workspaceNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-150',
                    collapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-indigo-50/90 text-indigo-700 shadow-[inset_0_0_0_1px_rgba(79,70,229,0.12)]'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600',
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        <div className="space-y-1">
          {!collapsed ? (
            <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-slate-400">
              مدیریت و تنظیمات
            </p>
          ) : (
            <div className="mx-2 my-2 h-px bg-slate-200/80" />
          )}
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-150',
                    collapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-indigo-50/90 text-indigo-700 shadow-[inset_0_0_0_1px_rgba(79,70,229,0.12)]'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600',
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {collapsed && onToggle && (
        <div className="border-t border-slate-200/80 p-3 flex justify-center">
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="باز کردن منو"
            title="باز کردن منو"
          >
            <PanelRightOpen className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
}
