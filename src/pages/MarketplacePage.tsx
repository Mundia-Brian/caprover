import { useState } from 'react';
import { Search, ExternalLink, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { marketplaceApps } from '@/lib/caprover-mock-data';
import { AnimatePresence, motion } from 'framer-motion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServerStore } from '@/store/store';
import { useShallow } from 'zustand/react/shallow';
import { MarketplaceApp } from '@/types';
function DeployDialog({ app, isOpen, onOpenChange }: { app: MarketplaceApp | null; isOpen: boolean; onOpenChange: (open: boolean) => void; }) {
  const [appName, setAppName] = useState('');
  const [selectedServerId, setSelectedServerId] = useState<string | undefined>(undefined);
  const { servers, activeServerId, deployMarketplaceApp } = useServerStore(
    useShallow((state) => ({
      servers: state.servers,
      activeServerId: state.activeServerId,
      deployMarketplaceApp: state.deployMarketplaceApp,
    }))
  );
  const handleDeploy = async () => {
    if (!app || !selectedServerId || !appName) return;
    await deployMarketplaceApp(selectedServerId, appName, app.name.toLowerCase());
    onOpenChange(false);
  };
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deploy {app?.name}</DialogTitle>
          <DialogDescription>Configure and deploy this application to one of your servers.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="appName">Application Name</Label>
            <Input id="appName" value={appName} onChange={(e) => setAppName(e.target.value)} placeholder="e.g., my-wordpress-blog" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="server">Deploy to Server</Label>
            <Select onValueChange={setSelectedServerId} defaultValue={activeServerId ?? undefined}>
              <SelectTrigger id="server">
                <SelectValue placeholder="Select a server..." />
              </SelectTrigger>
              <SelectContent>
                {servers.map((server) => (
                  <SelectItem key={server.id} value={server.id}>
                    {server.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
          <Button onClick={handleDeploy} disabled={!appName || !selectedServerId}>Deploy</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
export function MarketplacePage() {
  const [selectedApp, setSelectedApp] = useState<MarketplaceApp | null>(null);
  const [isDeployDialogOpen, setDeployDialogOpen] = useState(false);
  const { servers } = useServerStore(useShallow(s => ({ servers: s.servers })));
  const handleDeployClick = (app: MarketplaceApp) => {
    setSelectedApp(app);
    setDeployDialogOpen(true);
  };
  return (
    <>
      <DeployDialog app={selectedApp} isOpen={isDeployDialogOpen} onOpenChange={setDeployDialogOpen} />
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
          <p className="text-muted-foreground">Deploy one-click applications to your servers.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search marketplace..." className="pl-9" />
        </div>
        {servers.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <Server className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No Servers Connected</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Please add a server on the Servers page to deploy applications.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence>
              {marketplaceApps.map((app, index) => (
                <motion.div
                  key={app.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card className="h-full flex flex-col transition-all duration-200 hover:shadow-xl hover:-translate-y-1">
                    <CardHeader className="flex-row items-start gap-4">
                      <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-muted rounded-lg">
                        <img src={app.logoUrl} alt={`${app.name} logo`} className="h-8 w-8 object-contain" />
                      </div>
                      <div>
                        <CardTitle>{app.name}</CardTitle>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {app.tags.map(tag => (
                            <Badge key={tag} variant="secondary">{tag}</Badge>
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <CardDescription>{app.description}</CardDescription>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <Button variant="outline" asChild>
                        <a href={app.officialUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Official Site
                        </a>
                      </Button>
                      <Button onClick={() => handleDeployClick(app)}>Deploy</Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </>
  );
}