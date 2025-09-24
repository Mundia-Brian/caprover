import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css';
import AppLayout from '@/App';
import { HomePage } from '@/pages/HomePage';
import { AppsPage } from '@/pages/AppsPage';
import { ServersPage } from '@/pages/ServersPage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AppDetailsPage } from '@/pages/AppDetailsPage';
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/applications", element: <AppsPage /> },
      { path: "/applications/:appName", element: <AppDetailsPage /> },
      { path: "/servers", element: <ServersPage /> },
      { path: "/marketplace", element: <MarketplacePage /> },
      { path: "/settings", element: <SettingsPage /> },
    ],
  },
]);
// Do not touch this code
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
);