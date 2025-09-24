import { NavLink, useLocation } from 'react-router-dom';
import { Bird, Home, Package, Server, ShoppingCart, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
const navItems = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/applications', label: 'Applications', icon: Package },
  { to: '/servers', label: 'Servers', icon: Server },
  { to: '/marketplace', label: 'Marketplace', icon: ShoppingCart },
  { to: '/settings', label: 'Settings', icon: Settings },
];
interface SidebarProps {
  isMobile?: boolean;
}
export function Sidebar({ isMobile = false }: SidebarProps) {
  const location = useLocation();
  const baseLinkClasses = "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary";
  const activeLinkClasses = "bg-muted text-primary";
  const getLinkClass = ({ to }: { to: string }) => {
    const isActive = location.pathname === to || (to === '/applications' && location.pathname.startsWith('/applications/'));
    return cn(baseLinkClasses, isActive && activeLinkClasses);
  };
  const content = (
    <TooltipProvider>
      <aside className={cn(
        "hidden lg:flex flex-col h-full bg-muted/40 border-r",
        isMobile && "flex lg:hidden"
      )}>
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <NavLink to="/" className="flex items-center gap-2 font-semibold">
            <Bird className="h-6 w-6 text-blue-500" />
            <span className="">StratusDeck</span>
          </NavLink>
        </div>
        <nav className="flex-1 px-2 py-4 lg:px-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={getLinkClass({ to: item.to })}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto p-4">
          {/* Can add a card or user info here later */}
        </div>
      </aside>
    </TooltipProvider>
  );
  if (isMobile) {
    return content;
  }
  return (
    <div className="hidden lg:block w-64 flex-shrink-0">
      <div className="fixed top-0 left-0 h-full w-64">
        {content}
      </div>
      <div className="w-64" /> {/* Spacer for fixed sidebar */}
    </div>
  );
}