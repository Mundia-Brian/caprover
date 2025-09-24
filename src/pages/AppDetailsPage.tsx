import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useServerStore } from '@/store/store';
import { useShallow } from 'zustand/react/shallow';
import { ArrowLeft, Box, Settings, Trash2, RefreshCw, Power, Loader2, FileText, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AppLogsViewer } from '@/components/AppLogsViewer';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
function AppDetailsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-8 w-1/2" /></CardContent></Card>
      </div>
      <Card>
        <CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
export function AppDetailsPage() {
  const { appName } = useParams<{ appName: string }>();
  const navigate = useNavigate();
  const [isActionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [isLogsOpen, setLogsOpen] = useState(false);
  const [instanceCount, setInstanceCount] = useState(0);
  const {
    activeServerId,
    currentApp,
    isCurrentAppLoading,
    fetchAppDetails,
    restartApp,
    deleteApp,
    fetchAppLogs,
    scaleApp,
  } = useServerStore(
    useShallow((state) => ({
      activeServerId: state.activeServerId,
      currentApp: state.currentApp,
      isCurrentAppLoading: state.isCurrentAppLoading,
      fetchAppDetails: state.fetchAppDetails,
      restartApp: state.restartApp,
      deleteApp: state.deleteApp,
      fetchAppLogs: state.fetchAppLogs,
      scaleApp: state.scaleApp,
    }))
  );
  useEffect(() => {
    if (activeServerId && appName) {
      fetchAppDetails(activeServerId, appName);
    }
  }, [activeServerId, appName, fetchAppDetails]);
  useEffect(() => {
    if (currentApp) {
      setInstanceCount(currentApp.appDefinition.instanceCount);
    }
  }, [currentApp]);
  const handleAction = async (action: 'refresh' | 'restart' | 'delete') => {
    if (!activeServerId || !appName) return;
    setActionLoading(prev => ({ ...prev, [action]: true }));
    switch (action) {
      case 'refresh':
        await fetchAppDetails(activeServerId, appName);
        break;
      case 'restart':
        await restartApp(activeServerId, appName);
        break;
      case 'delete': {
        const success = await deleteApp(activeServerId, appName);
        if (success) {
          navigate('/applications');
        }
        break;
      }
    }
    setActionLoading(prev => ({ ...prev, [action]: false }));
  };
  const handleScale = async () => {
    if (!activeServerId || !appName || instanceCount === currentApp?.appDefinition.instanceCount) return;
    if (instanceCount < 0) {
      toast.error("Instance count cannot be negative.");
      return;
    }
    await scaleApp(activeServerId, appName, instanceCount);
  };
  if (isCurrentAppLoading && !currentApp) {
    return <AppDetailsSkeleton />;
  }
  if (!currentApp) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold">Application not found</h2>
        <p className="text-muted-foreground">
          The application "{appName}" could not be loaded or does not exist.
        </p>
        <Button asChild variant="link" className="mt-4">
          <Link to="/applications">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Applications
          </Link>
        </Button>
      </div>
    );
  }
  const { appDefinition, data } = currentApp;
  return (
    <>
      {appName && activeServerId && (
        <AppLogsViewer
          appName={appName}
          isOpen={isLogsOpen}
          onOpenChange={setLogsOpen}
          fetchLogs={() => fetchAppLogs(activeServerId, appName)}
        />
      )}
      <div className="space-y-8">
        <div>
          <Button asChild variant="ghost" className="mb-4 -ml-4">
            <Link to="/applications">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Applications
            </Link>
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{appDefinition.appName}</h1>
              <p className="text-muted-foreground">{appDefinition.description || 'No description provided.'}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" onClick={() => setLogsOpen(true)}><FileText className="mr-2 h-4 w-4" /> View Logs</Button>
              <Button variant="outline" onClick={() => handleAction('refresh')} disabled={isActionLoading.refresh}>
                {isActionLoading.refresh ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />} Refresh
              </Button>
              <Button onClick={() => handleAction('restart')} disabled={isActionLoading.restart}>
                {isActionLoading.restart ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Power className="mr-2 h-4 w-4" />} Restart
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isActionLoading.delete}>
                    {isActionLoading.delete ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />} Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the <strong>{appName}</strong> application and all of its data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleAction('delete')} className="bg-destructive hover:bg-destructive/90">
                      Yes, delete it
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Box className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appDefinition.isAppBuilding ? 'Building' : (appDefinition.instanceCount > 0 ? 'Running' : 'Stopped')}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Instances</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setInstanceCount(c => Math.max(0, c - 1))}><Minus className="h-4 w-4" /></Button>
              <Input
                type="number"
                value={instanceCount}
                onChange={(e) => setInstanceCount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-16 text-center text-lg font-bold"
              />
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setInstanceCount(c => c + 1)}><Plus className="h-4 w-4" /></Button>
              <Button size="sm" onClick={handleScale} disabled={instanceCount === appDefinition.instanceCount}>Update</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Image</CardTitle>
              <Box className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold truncate" title={data.imageName}>{data.imageName}</div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>General settings and properties of the application.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between p-2 rounded-md hover:bg-muted"><span>Persistent Data</span> <Badge variant={appDefinition.hasPersistentData ? 'default' : 'secondary'}>{appDefinition.hasPersistentData ? 'Enabled' : 'Disabled'}</Badge></div>
            <Separator />
            <div className="flex justify-between p-2 rounded-md hover:bg-muted"><span>Exposed as Web App</span> <Badge variant={!appDefinition.notExposedAsWebApp ? 'default' : 'secondary'}>{!appDefinition.notExposedAsWebApp ? 'Yes' : 'No'}</Badge></div>
            <Separator />
            <div className="flex justify-between p-2 rounded-md hover:bg-muted"><span>Captain Version</span> <Badge variant="outline">{appDefinition.captainVersion}</Badge></div>
          </CardContent>
        </Card>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Environment Variables</CardTitle>
              <CardDescription>Key-value pairs for application configuration.</CardDescription>
            </CardHeader>
            <CardContent>
              {appDefinition.envVars.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key</TableHead>
                      <TableHead>Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appDefinition.envVars.map(env => (
                      <TableRow key={env.key}>
                        <TableCell className="font-mono">{env.key}</TableCell>
                        <TableCell className="font-mono">**********</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No environment variables set.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Port Mappings</CardTitle>
              <CardDescription>Network ports exposed by the application.</CardDescription>
            </CardHeader>
            <CardContent>
              {appDefinition.ports.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Host Port</TableHead>
                      <TableHead>Container Port</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appDefinition.ports.map(port => (
                      <TableRow key={`${port.hostPort}-${port.containerPort}`}>
                        <TableCell>{port.hostPort}</TableCell>
                        <TableCell>{port.containerPort}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No ports mapped.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}