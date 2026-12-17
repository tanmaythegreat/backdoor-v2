'use client';

import { useAuthStore } from '@/lib/stores/auth-store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { useEffect } from 'react';

const AdminRouteLayout = ({ children }: { children: React.ReactNode }) => {
  const { role, isLoggedIn, _hasHydrated } = useAuthStore();
  const router = useRouter();

  const isAuthorized = _hasHydrated && isLoggedIn && role === 'admin';

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!isLoggedIn || role !== 'admin') {
      toast.error('You are not authorized to access this page');
      router.replace('/dashboard');
    }
  }, [_hasHydrated, isLoggedIn, role, router]);

  if (!isAuthorized) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Spinner className="m-auto size-8 bg-muted" />
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminRouteLayout;
