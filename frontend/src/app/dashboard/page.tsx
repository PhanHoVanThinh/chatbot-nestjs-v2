'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { convApi, contactApi, productApi } from '@/services/api';
import { MessageSquare, Users, ShoppingBag, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const { currentOrg, user } = useAuthStore();
  const [stats, setStats] = useState({ convs: 0, contacts: 0, products: 0 });

  useEffect(() => {
    if (!currentOrg) return;
    Promise.all([
      convApi.getAll(currentOrg.id),
      contactApi.getAll(currentOrg.id),
      productApi.getAll(currentOrg.id),
    ]).then(([c, ct, p]) => {
      setStats({
        convs: c.data.data?.length || 0,
        contacts: ct.data.data?.length || 0,
        products: p.data.data?.length || 0,
      });
    }).catch(() => {});
  }, [currentOrg]);

  const cards = [
    { label: 'Hội thoại', value: stats.convs, icon: MessageSquare, color: 'bg-blue-500' },
    { label: 'Khách hàng', value: stats.contacts, icon: Users, color: 'bg-green-500' },
    { label: 'Sản phẩm', value: stats.products, icon: ShoppingBag, color: 'bg-purple-500' },
    { label: 'Tăng trưởng', value: '+12%', icon: TrendingUp, color: 'bg-orange-500' },
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Xin chào 👋
        </h1>
        <p className="text-gray-500 mt-1">
          Workspace: <span className="font-medium text-indigo-600">{currentOrg?.name || '—'}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className={`${color} rounded-lg p-2.5`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Bắt đầu nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: '💬 Mở Chat', desc: 'Xem hội thoại realtime với khách hàng', href: '/chat' },
            { title: '📇 CRM', desc: 'Quản lý danh sách khách hàng', href: '/contacts' },
            { title: '🛍️ Sản phẩm', desc: 'Thêm sản phẩm để AI tư vấn', href: '/products' },
          ].map((item) => (
            <a key={item.href} href={item.href}
              className="border border-gray-200 rounded-lg p-4 hover:border-indigo-400 hover:bg-indigo-50 transition cursor-pointer">
              <p className="font-medium text-gray-900">{item.title}</p>
              <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
