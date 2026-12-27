import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function Layout() {
  const [collapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} />
      <div className={collapsed ? 'ml-16' : 'ml-64'}>
        <Header />
        <main className="pt-12 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
