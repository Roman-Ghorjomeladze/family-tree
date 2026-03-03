import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useUIStore } from '@/stores/uiStore';
import { Theme } from '@family-tree/shared-types';
import styles from './Layout.module.css';

export function Header() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { toggleSidebar } = useUIStore();

  const themes = [Theme.LIGHT, Theme.DARK, Theme.SEPIA] as const;
  const languages = ['en', 'ka', 'ru'] as const;

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        {isAuthenticated && (
          <button className={styles.menuBtn} onClick={toggleSidebar} aria-label="Toggle menu">
            &#9776;
          </button>
        )}
        <Link to="/" className={styles.logo}>
          {t('appName')}
        </Link>
      </div>

      <div className={styles.headerRight}>
        <div className={styles.themeSwitch}>
          {themes.map((th) => (
            <button
              key={th}
              className={`${styles.themeBtn} ${theme === th ? styles.themeBtnActive : ''}`}
              onClick={() => setTheme(th)}
              title={t(`theme.${th}`)}
            >
              {th === Theme.LIGHT ? '☀' : th === Theme.DARK ? '☾' : '📜'}
            </button>
          ))}
        </div>

        <select
          className={styles.langSelect}
          value={i18n.language}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {t(`language.${lang}`)}
            </option>
          ))}
        </select>

        {isAuthenticated && user && (
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user.displayName}</span>
          </div>
        )}
      </div>
    </header>
  );
}
