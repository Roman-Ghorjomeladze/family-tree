import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';
import { TreeListPage } from '@/features/trees/pages/TreeListPage';
import { TreeViewPage } from '@/features/trees/pages/TreeViewPage';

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
      { path: 'educational', element: <div><h1>Educational Trees</h1><p>Coming soon...</p></div> },
      { path: 'blog', element: <div><h1>Blog</h1><p>Coming soon...</p></div> },
      { path: 'search', element: <div><h1>Search</h1><p>Coming soon...</p></div> },
      { path: 'notifications', element: <div><h1>Notifications</h1><p>Coming soon...</p></div> },
      { path: 'settings', element: <div><h1>Settings</h1><p>Coming soon...</p></div> },
    ],
  },

  { path: '*', element: <NotFound /> },
]);
