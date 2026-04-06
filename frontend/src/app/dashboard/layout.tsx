'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import { useAuthStore } from '@/store/auth.store';
import { authApi, orgApi } from '@/services/api';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { setUser, setOrgs, setCurrentOrg, currentOrg } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) { router.push('/login'); return; }

    authApi.me()
      .then(async (res) => {
        setUser(res.data.data);
        const orgsRes = await orgApi.getAll();
        const orgs = orgsRes.data.data || [];
        setOrgs(orgs);
        if (orgs.length > 0 && !currentOrg) {
          setCurrentOrg(orgs[0]);
          localStorage.setItem('org_id', orgs[0].id);
        }
      })
      .catch(() => {
        router.push('/login');
      });
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
