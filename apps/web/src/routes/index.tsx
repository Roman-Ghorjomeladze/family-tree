import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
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
import { EducationalTreesPage } from '@/features/educational/pages/EducationalTreesPage';
import { PricingPage } from '@/features/subscriptions/pages/PricingPage';

function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome to Family Tree! Your dashboard will appear here.</p>
    </div>
  );
}

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <h1>404</h1>
      <p>Page not found</p>
    </div>
  );
}

export const router = createBrowserRouter([
  // Public auth routes
  { path: '/login', element: <LoginForm /> },
  { path: '/register', element: <RegisterForm /> },
  { path: '/forgot-password', element: <ForgotPasswordForm /> },
  { path: '/auth/google/callback', element: <GoogleCallback /> },

  // Protected routes
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'trees', element: <TreeListPage /> },
      { path: 'trees/:id', element: <TreeViewPage /> },
      { path: 'educational', element: <EducationalTreesPage /> },
      { path: 'blog', element: <BlogListPage /> },
      { path: 'blog/new', element: <BlogEditorPage /> },
      { path: 'blog/edit/:id', element: <BlogEditorPage /> },
      { path: 'blog/:slug', element: <BlogViewPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },

  { path: '*', element: <NotFound /> },
]);
