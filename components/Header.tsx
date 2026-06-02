"use client";

import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Bell, Moon, Sun, UserCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Header() {
  const pathname = usePathname();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check initial theme
    if (document.documentElement.classList.contains('dark')) {
      setIsDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  };

  const getPageTitle = () => {
    switch (pathname) {
      case '/': return 'Dashboard';
      case '/pos': return 'Point of Sale (POS)';
      case '/products': return 'Products';
      case '/orders': return 'Orders';
      case '/inventory': return 'Inventory';
      default: return 'Retail POS';
    }
  };

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/20 pl-14 pr-4 lg:h-[60px] lg:px-6">
      <div className="flex flex-1 items-center justify-between">
        <h1 className="text-lg font-semibold md:text-xl truncate">{getPageTitle()}</h1>
        
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={toggleTheme}>
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="sr-only">Toggle theme</span>
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
            <Bell className="h-4 w-4" />
            <span className="sr-only">Toggle notifications</span>
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full">
            <UserCircle className="h-6 w-6" />
            <span className="sr-only">Toggle user menu</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
