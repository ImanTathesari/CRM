import { Search, Bell, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 h-12 border-b border-border bg-background/95 backdrop-blur z-40 flex items-center justify-between px-4">
      <div className="flex items-center flex-1">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="جستجو سریع..."
            className="pl-8 pr-4 h-9 w-full rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-1 text-muted-foreground hover:text-foreground">
          <Bell className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 pl-4 border-l border-border">
          <div className="hidden md:flex flex-col items-start">
            <p className="text-sm font-medium text-foreground">{user?.username || 'کاربر'}</p>
            <p className="text-xs text-muted-foreground">{user?.email || ''}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <User className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
