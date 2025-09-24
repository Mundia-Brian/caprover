import { useState, useMemo } from 'react';
import { Package, Search, PlusCircle, ListFilter, Server, Box } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useServerStore } from '@/store/store';
import { useShallow } from 'zustand/react/shallow';
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { CaproverApp } from '@/types';
import { cn } from '@/lib/utils';
function AppCard({ app }: { app: CaproverApp }) {
  const getStatusColor = () => {
    if (app.isAppBuilding) return 'bg-yellow-500';
    if (app.instanceCount > 0) return 'bg-green-500';
    return 'bg-red-500';
  };
  const getStatusText = () => {
    if (app.isAppBuilding) return 'Building';
    if (app.instanceCount > 0) return 'Running';
    return 'Stopped';
  };
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/applications/${app.appName}`} className="block h-full">
        <Card className="h-full flex flex-col transition-all duration-200 hover:shadow-xl hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg truncate" title={app.appName}>{app.appName}</CardTitle>
              <div className="flex items-center gap-2 text-sm flex-shrink-0">
                <div className={cn('h-2 w-2 rounded-full', getStatusColor())} />
                <span>{getStatusText()}</span>
              </div>
            </div>
            <CardDescription className="line-clamp-2 h-10">
              {app.description || 'No description available.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col justify-end">
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between items-center">
                <span>Instances:</span>
                <span className="font-medium text-foreground">{app.instanceCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Persistent Data:</span>
                <Badge variant={app.hasPersistentData ? 'default' : 'secondary'}>
                  {app.hasPersistentData ? 'Yes' : 'No'}
                </Badge>
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-4 border-t">
            <div className="flex items-center gap-2 text-xs text-muted-foreground w-full">
              <Box className="h-4 w-4 flex-shrink-0" />
              <p className="truncate" title={app.deployedImageName}>{app.deployedImageName}</p>
            </div>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
function AppsGridSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full mt-2" />
            <Skeleton className="h-4 w-1/2 mt-1" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </CardContent>
          <CardFooter>
            <Skeleton className="h-4 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
export function AppsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { apps, isAppsLoading, activeServerId } = useServerStore(
    useShallow((state) => ({
      apps: state.apps,
      isAppsLoading: state.isAppsLoading,
      activeServerId: state.activeServerId,
    }))
  );
  const filteredApps = useMemo(() => {
    if (!searchQuery) return apps;
    return apps.filter(app =>
      app.appName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.deployedImageName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [apps, searchQuery]);
  const renderContent = () => {
    if (!activeServerId) {
      return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <Server className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No server selected</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Please select a server from the header to view applications.
          </p>
        </div>
      );
    }
    if (isAppsLoading) {
      return <AppsGridSkeleton />;
    }
    if (apps.length === 0) {
      return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <Package className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No applications found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            This server has no applications deployed yet.
          </p>
        </div>
      );
    }
    if (filteredApps.length === 0) {
      return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <Search className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No applications match your search</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different search term.
          </p>
        </div>
      );
    }
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence>
          {filteredApps.map((app) => (
            <AppCard key={app.appName} app={app} />
          ))}
        </AnimatePresence>
      </div>
    );
  };
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
          <p className="text-muted-foreground">
            Manage all applications on the selected server.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <ListFilter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button asChild className="transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
            <Link to="/marketplace">
              <PlusCircle className="mr-2 h-4 w-4" />
              Deploy App
            </Link>
          </Button>
        </div>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, description, or image..."
          className="pl-9"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      {renderContent()}
    </div>
  );
}