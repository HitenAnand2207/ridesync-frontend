'use client';

import { Bell, Menu, Moon, Sun, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

const toggleTheme = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
};

export default function Header() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const open = openOn === pathname; // Following a link closes the menu.
  const userId = user?.id;

  // Checked on navigation, not on a timer, so an idle tab lets the free database sleep.
  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.get<{ unread: number }>('/notifications').then(
      (res) => active && setUnread(pathname === '/notifications' ? 0 : res.unread),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [userId, pathname]);

  const links = [
    { href: '/board', label: 'Find a cab' },
    { href: '/groups/create', label: 'Start a group' },
    ...(user ? [{ href: '/trips', label: 'My trips' }, { href: '/profile', label: user.name.split(' ')[0] }] : []),
    ...(!user && !loading ? [{ href: '/login', label: 'Sign in' }, { href: '/register', label: 'Create account' }] : []),
  ];
  const item = 'block rounded px-3 py-3 font-semibold text-white focus-visible:outline-white md:py-2';

  return (
    <header className="bg-black text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 px-4 py-2 sm:px-6">
        <Link href="/" className="sign mr-auto py-1 text-3xl text-[#ffc21a] focus-visible:outline-white">RideSync</Link>
        <nav
          id="menu"
          aria-label="Main"
          className={`${open ? 'block' : 'hidden'} order-last w-full pb-2 md:order-none md:flex md:w-auto md:pb-0`}
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className={`${item} ${pathname === href ? 'underline decoration-[#ffc21a] decoration-[3px] underline-offset-8' : 'hover:underline hover:underline-offset-8'}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        {user && (
          <Link href="/notifications" aria-label={unread ? `Alerts, ${unread} unread` : 'Alerts'} className="relative p-3 focus-visible:outline-white">
            <Bell size={20} aria-hidden />
            {unread > 0 && (
              <span aria-hidden className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-[#ffc21a] px-1 text-center text-sm font-bold leading-5 text-black">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>
        )}
        <button onClick={toggleTheme} aria-label="Switch between light and dark" className="p-3 focus-visible:outline-white">
          <Sun size={20} aria-hidden className="hidden [[data-theme=dark]_&]:block" />
          <Moon size={20} aria-hidden className="[[data-theme=dark]_&]:hidden" />
        </button>
        <button
          className="p-3 focus-visible:outline-white md:hidden"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>
    </header>
  );
}
