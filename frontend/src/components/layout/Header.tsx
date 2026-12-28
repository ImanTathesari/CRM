import { Search, Bell, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
  const { user, logout } = useAuth();
  const initials = (user?.username || 'ک').slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-6 backdrop-blur-md">
      <div className="flex flex-1 items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="جستجوی سریع در سیستم..."
            className="h-9 w-full rounded-lg border border-slate-200/90 bg-slate-50/70 pr-9 pl-12 text-[13px] text-slate-800 placeholder:text-slate-400 transition-all duration-150 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          <kbd className="pointer-events-none absolute left-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 sm:inline-block">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="اعلان‌ها"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-600 ring-2 ring-white" />
        </button>

        <div className="mx-1 h-5 w-px bg-slate-200/80" />

        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
            {initials}
          </div>
          <div className="hidden flex-col items-start md:flex">
            <p className="text-[13px] font-medium leading-tight text-slate-800">
              {user?.username || 'کاربر'}
            </p>
            {user?.email && (
              <p dir="ltr" className="text-[11px] leading-tight text-slate-400">
                {user.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            title="خروج از حساب"
            aria-label="خروج از حساب"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-slate-500 transition-colors hover:border-rose-200/80 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </div>
      </div>
    </header>
  );
}
