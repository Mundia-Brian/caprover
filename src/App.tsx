import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Toaster } from '@/components/ui/sonner';
import { useServerStore } from '@/store/store';
import { useShallow } from 'zustand/react/shallow';
export function AppLayout() {
  const { fetchServers, activeServerId, fetchApps } = useServerStore(
    useShallow((state) => ({
      fetchServers: state.fetchServers,
      activeServerId: state.activeServerId,
      fetchApps: state.fetchApps,
    }))
  );
  useEffect(() => {
    fetchServers();
  }, [fetchServers]);
  useEffect(() => {
    if (activeServerId) {
      fetchApps(activeServerId);
    }
  }, [activeServerId, fetchApps]);
  return (
    <div className="min-h-screen w-full bg-background text-foreground flex">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-screen-2xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
export default AppLayout;