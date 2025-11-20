'use client';

import Link from 'next/link';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  active?: boolean;
}

interface BottomNavigationProps {
  currentPath: string;
}

export default function BottomNavigation({ currentPath }: BottomNavigationProps) {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'ri-home-line', href: '/' },
    { id: 'attendance', label: 'Attendance', icon: 'ri-time-line', href: '/attendance' },
    { id: 'history', label: 'History', icon: 'ri-history-line', href: '/history' },
    { id: 'profile', label: 'Profile', icon: 'ri-user-line', href: '/profile' }
  ];

  return (
    <div className="fixed bottom-0 w-full bg-white border-t border-gray-200 z-50">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => (
          <Link key={item.id} href={item.href}>
            <div className={`flex flex-col items-center justify-center h-full ${
              currentPath === item.href ? 'text-blue-600' : 'text-gray-500'
            }`}>
              <div className="w-6 h-6 flex items-center justify-center mb-1">
                <i className={`${item.icon} text-lg`}></i>
              </div>
              <span className="text-xs">{item.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}