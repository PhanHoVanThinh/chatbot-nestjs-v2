'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/services/api';
import toast from 'react-hot-toast';
import {
  MessageSquare, LayoutDashboard, Users, ShoppingBag,
  Bot, Zap, LogOut, ChevronDown, Building2,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { href: '/chat', label: 'Chat', icon: MessageSquare },
  { href: '/contacts', label: 'Khách hàng', icon: Users },
  { href: '/products', label: 'Sản phẩm', icon: ShoppingBag },
  { href: '/bots', label: 'Bot Config', icon: Bot },
  { href: '/automations', label: 'Automation', icon: Zap },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, currentOrg, orgs, setCurrentOrg, logout } = useAuthStore();
  const [showOrgMenu, setShowOrgMenu] = useState(false);

  const handleLogout = async () => {
    try {
      const rt = localStorage.getItem('refresh_token');
      if (rt) await authApi.logout(rt);
    } catch {}
    logout();
    router.push('/login');
    toast.success('Đã đăng xuất');
  };

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-700">
        <div className="bg-indigo-600 rounded-lg p-1.5">
          <MessageSquare className="w-5 h-5" />
        </div>
        <span className="font-bold text-lg">Chatbot SaaS</span>
      </div>

      {/* Org Selector */}
      <div className="px-4 py-3 border-b border-gray-700 relative">
        <button
          onClick={() => setShowOrgMenu(!showOrgMenu)}
          className="w-full flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2 transition text-sm"
        >
          <Building2 className="w-4 h-4 text-indigo-400" />
          <span className="flex-1 text-left truncate">{currentOrg?.name || 'Chọn workspace'}</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </button>
        {showOrgMenu && (
          <div className="absolute left-4 right-4 top-14 bg-gray-800 rounded-lg shadow-xl z-10 py-1">
            {orgs.map((org) => (
              <button
                key={org.id}
                onClick={() => {
                  setCurrentOrg(org);
                  localStorage.setItem('org_id', org.id);
                  setShowOrgMenu(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-700 transition ${currentOrg?.id === org.id ? 'text-indigo-400' : 'text-gray-200'}`}
              >
                {org.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-gray-700 px-4 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-bold">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.email}</p>
            <p className="text-xs text-gray-400">{currentOrg?.role || 'owner'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition py-1"
        >
          <LogOut className="w-4 h-4" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
