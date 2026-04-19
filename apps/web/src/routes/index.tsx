import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';
import { TreeListPage } from '@/features/trees/pages/TreeListPage';
import { TreeViewPage } from '@/features/trees/pages/TreeViewPage';
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { GoogleCallback } from '@/features/auth/components/GoogleCallback';
import { BlogListPage } from '@/features/blog/pages/BlogListPage';
import { BlogViewPage } from '@/features/blog/pages/BlogViewPage';
import { BlogEditorPage } from '@/features/blog/pages/BlogEditorPage';
import { SearchPage } from '@/features/search/pages/SearchPage';
import { PricingPage } from '@/features/subscriptions/pages/PricingPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { LandingPage } from '@/features/landing/pages/LandingPage';
import { PersonDetailPage } from '@/features/canvas/components/PersonDetailPage';
import { ExplorePage } from '@/features/trees/pages/ExplorePage';
import { PublicTreeViewPage } from '@/features/trees/pages/PublicTreeViewPage';

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <h1>404</h1>
      <p>Page not found</p>
    </div>
  );
}

export const router = createBrowserRouter([
  // Public auth routes (no header)
  { path: '/login', element: <LoginForm /> },
  { path: '/register', element: <RegisterForm /> },
  { path: '/forgot-password', element: <ForgotPasswordForm /> },
  { path: '/auth/google/callback', element: <GoogleCallback /> },

  // Public routes with PublicHeader
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'blog', element: <BlogListPage /> },
      { path: 'blog/:slug', element: <BlogViewPage /> },
      { path: 'explore', element: <ExplorePage /> },
      { path: 'educational', element: <ExplorePage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'trees/:id', element: <PublicTreeViewPage /> },
    ],
  },

  // Protected routes with AppLayout (sidebar + header)
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'trees', element: <TreeListPage /> },
      { path: 'trees/:id', element: <TreeViewPage /> },
      { path: 'trees/:id/person/:personId', element: <PersonDetailPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'blog', element: <BlogListPage /> },
      { path: 'blog/new', element: <BlogEditorPage /> },
      { path: 'blog/edit/:id', element: <BlogEditorPage /> },
      { path: 'blog/:slug', element: <BlogViewPage /> },
      { path: 'explore', element: <ExplorePage /> },
      { path: 'educational', element: <ExplorePage /> },
      { path: 'pricing', element: <PricingPage /> },
    ],
  },

  { path: '*', element: <NotFound /> },
]);
