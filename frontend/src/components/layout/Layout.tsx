import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((prev) => !prev)} />
      <div
        className={cn(
          'flex min-h-screen min-w-0 flex-col transition-all duration-200 ease-in-out',
          collapsed ? 'mr-[72px]' : 'mr-64',
        )}
      >
        <Header />
        <main className="flex-1 min-w-0 p-6 lg:p-8">
          <div className="mx-auto w-full min-w-0 max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
