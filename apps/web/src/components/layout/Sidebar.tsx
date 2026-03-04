import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/stores/uiStore';
import { useLogout } from '@/features/auth/hooks/useAuth';
import styles from './Layout.module.css';

export function Sidebar() {
  const { t } = useTranslation();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const logout = useLogout();

  const navItems = [
    { to: '/', label: t('nav.dashboard'), icon: '🏠' },
    { to: '/trees', label: t('nav.myTrees'), icon: '🌳' },
    { to: '/educational', label: t('nav.educational'), icon: '📚' },
    { to: '/blog', label: t('nav.blog'), icon: '📝' },
    { to: '/search', label: t('nav.search'), icon: '🔍' },
    { to: '/notifications', label: t('nav.notifications'), icon: '🔔' },
    { to: '/pricing', label: t('nav.pricing', 'Pricing'), icon: '💎' },
    { to: '/settings', label: t('nav.settings'), icon: '⚙' },
  ];

  return (
    <>
      {sidebarOpen && (
        <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <button className={styles.logoutBtn} onClick={() => logout.mutate()}>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
