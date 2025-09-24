import { useMemo } from 'react';
import { Package, Server, Zap, Power, PowerOff, Loader } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useServerStore } from '@/store/store';
import { useShallow } from 'zustand/react/shallow';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
const COLORS = {
  running: 'hsl(var(--chart-2))',
  stopped: 'hsl(var(--destructive))',
  building: 'hsl(var(--chart-4))',
};
export function HomePage() {
  const { apps, isAppsLoading, activeServerId, servers } = useServerStore(
    useShallow((state) => ({
      apps: state.apps,
      isAppsLoading: state.isAppsLoading,
      activeServerId: state.activeServerId,
      servers: state.servers,
    }))
  );
  const activeServer = useMemo(() => {
    return servers.find(s => s.id === activeServerId);
  }, [servers, activeServerId]);
  const stats = useMemo(() => {
    const totalApps = apps.length;
    const runningApps = apps.filter(app => app.instanceCount > 0 && !app.isAppBuilding).length;
    const stoppedApps = apps.filter(app => app.instanceCount === 0 && !app.isAppBuilding).length;
    const buildingApps = apps.filter(app => app.isAppBuilding).length;
    return { totalApps, runningApps, stoppedApps, buildingApps };
  }, [apps]);
  const chartData = [
    { name: 'Running', value: stats.runningApps },
    { name: 'Stopped', value: stats.stoppedApps },
    { name: 'Building', value: stats.buildingApps },
  ].filter(item => item.value > 0);
  const renderContent = () => {
    if (!activeServerId) {
      return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <Server className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No Server Selected</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a server from the header to view its dashboard.
          </p>
        </div>
      );
    }
    if (isAppsLoading) {
      return (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
          </div>
          <Card className="mt-8"><CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
        </>
      );
    }
    return (
      <>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalApps}</div>
            </CardContent>
          </Card>
          <Card className="transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Running</CardTitle>
              <Power className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.runningApps}</div>
            </CardContent>
          </Card>
          <Card className="transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stopped</CardTitle>
              <PowerOff className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.stoppedApps}</div>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-8">
          <Card className="col-span-1 lg:col-span-4 transition-all duration-200 hover:shadow-lg">
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase() as keyof typeof COLORS]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--background))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No application data to display.
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="col-span-1 lg:col-span-3 transition-all duration-200 hover:shadow-lg">
            <CardHeader>
              <CardTitle>Server Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Server Name:</span>
                <span className="font-medium">{activeServer?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">URL:</span>
                <span className="font-medium">{activeServer?.url}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-medium inline-flex items-center text-green-500">
                  <Zap className="h-4 w-4 mr-1" /> Connected
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    );
  };
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          An overview of your currently selected CapRover server.
        </p>
      </div>
      {renderContent()}
    </div>
  );
}