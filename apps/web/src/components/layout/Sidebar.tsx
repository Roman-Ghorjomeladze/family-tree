import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/stores/uiStore';
import {
  DashboardIcon,
  TreeIcon,
  ExploreIcon,
  BlogIcon,
  SearchIcon,
  NotificationsIcon,
  SettingsIcon,
} from './SidebarIcons';
import styles from './Sidebar.module.css';

const navItems = [
  { to: '/dashboard', labelKey: 'nav.dashboard', Icon: DashboardIcon },
  { to: '/dashboard/trees', labelKey: 'nav.myTrees', Icon: TreeIcon },
  { to: '/dashboard/explore', labelKey: 'nav.explore', Icon: ExploreIcon },
  { to: '/dashboard/blog', labelKey: 'nav.blog', Icon: BlogIcon },
  { to: '/dashboard/search', labelKey: 'nav.search', Icon: SearchIcon },
  { to: '/dashboard/notifications', labelKey: 'nav.notifications', Icon: NotificationsIcon },
  { to: '/dashboard/settings', labelKey: 'nav.settings', Icon: SettingsIcon },
];

export function Sidebar() {
  const { t } = useTranslation();
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <>
      {sidebarOpen && (
        <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <nav className={styles.nav}>
          {navItems.map(({ to, labelKey, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <span className={styles.navIconWrap}>
                <Icon />
              </span>
              <span className={styles.navLabel}>{t(labelKey)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
