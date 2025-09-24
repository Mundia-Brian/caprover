import {
  Bird,
  Menu,
  User,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Sidebar } from '@/components/layout/Sidebar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useServerStore } from '@/store/store';
import { useShallow } from 'zustand/react/shallow';
const getPageTitle = (pathname: string) => {
  const segment = pathname.split('/').filter(Boolean)[0] || 'dashboard';
  return segment.charAt(0).toUpperCase() + segment.slice(1);
};
export function Header() {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);
  const { servers, activeServerId, setActiveServerId } = useServerStore(
    useShallow((state) => ({
      servers: state.servers,
      activeServerId: state.activeServerId,
      setActiveServerId: state.setActiveServerId,
    }))
  );
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 sm:px-6">
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="outline">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <Sidebar isMobile />
          </SheetContent>
        </Sheet>
      </div>
      <h1 className="text-xl font-semibold">{pageTitle}</h1>
      <div className="ml-auto flex items-center gap-4">
        <div className="w-48">
          <Select
            value={activeServerId ?? ''}
            onValueChange={(value) => setActiveServerId(value)}
            disabled={servers.length === 0}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a server..." />
            </SelectTrigger>
            <SelectContent>
              {servers.length > 0 ? (
                servers.map((server) => (
                  <SelectItem key={server.id} value={server.id}>
                    {server.name}
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="no-servers" disabled>
                  No servers connected
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <User className="h-5 w-5" />
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}