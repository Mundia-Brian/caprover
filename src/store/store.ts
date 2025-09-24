import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { CaproverServer, CaproverAppDefinition, CaproverLog } from '@shared/types';
import { CaproverApp } from '@/types';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
interface ServerState {
  servers: CaproverServer[];
  activeServerId: string | null;
  isLoading: boolean;
  error: string | null;
  apps: CaproverApp[];
  isAppsLoading: boolean;
  currentApp: CaproverAppDefinition | null;
  isCurrentAppLoading: boolean;
}
interface ServerActions {
  fetchServers: () => Promise<void>;
  addServer: (server: Omit<CaproverServer, 'id'>) => Promise<CaproverServer | undefined>;
  deleteServer: (id: string) => Promise<void>;
  setActiveServerId: (id: string | null) => void;
  fetchApps: (serverId: string) => Promise<void>;
  fetchAppDetails: (serverId: string, appName: string) => Promise<void>;
  deployMarketplaceApp: (serverId: string, appName: string, templateId: string) => Promise<void>;
  restartApp: (serverId: string, appName: string) => Promise<void>;
  deleteApp: (serverId: string, appName: string) => Promise<boolean>;
  fetchAppLogs: (serverId: string, appName: string) => Promise<string | null>;
  scaleApp: (serverId: string, appName: string, instanceCount: number) => Promise<void>;
}
export const useServerStore = create<ServerState & ServerActions>()(
  immer((set, get) => ({
    servers: [],
    activeServerId: null,
    isLoading: false,
    error: null,
    apps: [],
    isAppsLoading: false,
    currentApp: null,
    isCurrentAppLoading: false,
    fetchServers: async () => {
      set({ isLoading: true, error: null });
      try {
        const servers = await api<CaproverServer[]>('/api/servers');
        set((state) => {
          state.servers = servers;
          state.isLoading = false;
          if (!state.activeServerId || !servers.some(s => s.id === state.activeServerId)) {
            state.activeServerId = servers.length > 0 ? servers[0].id : null;
          }
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch servers';
        set({ isLoading: false, error: errorMessage });
        toast.error(errorMessage);
      }
    },
    addServer: async (newServer) => {
      set({ isLoading: true });
      try {
        const createdServer = await api<CaproverServer>('/api/servers', {
          method: 'POST',
          body: JSON.stringify(newServer),
        });
        set((state) => {
          state.servers.push(createdServer);
          if (state.servers.length === 1) {
            state.activeServerId = createdServer.id;
          }
        });
        toast.success(`Server "${createdServer.name}" added successfully.`);
        return createdServer;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to add server';
        set({ error: errorMessage });
        toast.error(errorMessage);
      } finally {
        set({ isLoading: false });
      }
    },
    deleteServer: async (id: string) => {
      const originalServers = get().servers;
      set(state => {
        state.servers = state.servers.filter(s => s.id !== id);
        if (state.activeServerId === id) {
          state.activeServerId = state.servers.length > 0 ? state.servers[0].id : null;
        }
      });
      try {
        await api(`/api/servers/${id}`, { method: 'DELETE' });
        toast.success('Server deleted successfully.');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to delete server';
        toast.error(errorMessage);
        set({ servers: originalServers });
      }
    },
    setActiveServerId: (id: string | null) => {
      set({ activeServerId: id, currentApp: null });
    },
    fetchApps: async (serverId: string) => {
      if (!serverId) {
        set({ apps: [], isAppsLoading: false });
        return;
      }
      set({ isAppsLoading: true, error: null });
      try {
        const apps = await api<CaproverApp[]>(`/api/servers/${serverId}/apps`);
        set({ apps, isAppsLoading: false });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch applications';
        set({ isAppsLoading: false, error: errorMessage, apps: [] });
        toast.error(errorMessage);
      }
    },
    fetchAppDetails: async (serverId: string, appName: string) => {
      set({ isCurrentAppLoading: true, currentApp: null });
      try {
        const appDetails = await api<CaproverAppDefinition>(`/api/servers/${serverId}/apps/${appName}`);
        set({ currentApp: appDetails, isCurrentAppLoading: false });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `Failed to fetch details for ${appName}`;
        set({ isCurrentAppLoading: false, error: errorMessage });
        toast.error(errorMessage);
      }
    },
    deployMarketplaceApp: async (serverId: string, appName: string, templateId: string) => {
      const toastId = toast.loading(`Deploying ${appName}...`);
      try {
        await api(`/api/servers/${serverId}/deploy`, {
          method: 'POST',
          body: JSON.stringify({ appName, templateId }),
        });
        toast.success(`Successfully started deployment for ${appName}.`, { id: toastId });
        setTimeout(() => {
          get().fetchApps(serverId);
        }, 3000);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `Failed to deploy ${appName}`;
        toast.error(errorMessage, { id: toastId });
      }
    },
    restartApp: async (serverId: string, appName: string) => {
      const toastId = toast.loading(`Restarting ${appName}...`);
      try {
        await api(`/api/servers/${serverId}/apps/${appName}/restart`, {
          method: 'POST',
        });
        toast.success(`${appName} restarted successfully.`, { id: toastId });
        setTimeout(() => {
          get().fetchAppDetails(serverId, appName);
        }, 3000);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `Failed to restart ${appName}`;
        toast.error(errorMessage, { id: toastId });
      }
    },
    deleteApp: async (serverId: string, appName: string) => {
      const toastId = toast.loading(`Deleting ${appName}...`);
      try {
        await api(`/api/servers/${serverId}/apps/${appName}`, {
          method: 'DELETE',
        });
        toast.success(`${appName} deleted successfully.`, { id: toastId });
        set(state => {
          state.apps = state.apps.filter(app => app.appName !== appName);
          state.currentApp = null;
        });
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `Failed to delete ${appName}`;
        toast.error(errorMessage, { id: toastId });
        return false;
      }
    },
    fetchAppLogs: async (serverId: string, appName: string) => {
      try {
        const logData = await api<CaproverLog>(`/api/servers/${serverId}/apps/${appName}/logs`);
        return atob(logData.logs);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `Failed to fetch logs for ${appName}`;
        toast.error(errorMessage);
        return null;
      }
    },
    scaleApp: async (serverId: string, appName: string, instanceCount: number) => {
      const toastId = toast.loading(`Scaling ${appName} to ${instanceCount} instance(s)...`);
      try {
        await api(`/api/servers/${serverId}/apps/${appName}/scale`, {
          method: 'POST',
          body: JSON.stringify({ instanceCount }),
        });
        toast.success(`${appName} scaled successfully.`, { id: toastId });
        get().fetchAppDetails(serverId, appName);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `Failed to scale ${appName}`;
        toast.error(errorMessage, { id: toastId });
      }
    },
  }))
);