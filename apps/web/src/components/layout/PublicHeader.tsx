import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { Theme } from '@family-tree/shared-types';
import { LogoIcon } from './LogoIcon';
import styles from './Layout.module.css';

export function PublicHeader() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const themes = [Theme.LIGHT, Theme.DARK, Theme.SEPIA] as const;
  const languages = ['en', 'ka', 'ru', 'tr'] as const;

  const initials = useMemo(() => {
    if (!user?.displayName) return '';
    const parts = user.displayName.trim().split(/\s+/);
    const first = parts[0]?.[0]?.toUpperCase() || '';
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() || '' : '';
    return last ? `${first}.${last}` : first;
  }, [user?.displayName]);

  return (
    <header className={`${styles.header} ${styles.publicHeader}`}>
      <div className={styles.headerLeft}>
        <Link to={isAuthenticated ? '/dashboard' : '/'} className={styles.logo}>
          <LogoIcon size={30} />
          {t('appName')}
        </Link>
      </div>

      <nav className={`${styles.publicNav} ${mobileMenuOpen ? styles.publicNavOpen : ''}`}>
        {!isAuthenticated && (
          <a
            href="#features"
            className={styles.publicNavLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            {t('nav.features')}
          </a>
        )}
        <Link
          to={isAuthenticated ? '/dashboard/blog' : '/blog'}
          className={styles.publicNavLink}
          onClick={() => setMobileMenuOpen(false)}
        >
          {t('nav.blog')}
        </Link>
        <Link
          to={isAuthenticated ? '/dashboard/explore' : '/explore'}
          className={styles.publicNavLink}
          onClick={() => setMobileMenuOpen(false)}
        >
          {t('nav.explore')}
        </Link>
        <Link
          to={isAuthenticated ? '/dashboard/pricing' : '/pricing'}
          className={styles.publicNavLink}
          onClick={() => setMobileMenuOpen(false)}
        >
          {t('nav.pricing')}
        </Link>
      </nav>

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

        {isAuthenticated && user ? (
          <div className={styles.authButtons}>
            <Link to="/dashboard" className={styles.loginBtn}>
              {t('nav.dashboard', 'Dashboard')}
            </Link>
            <button
              className={styles.avatarBtn}
              onClick={() => navigate('/dashboard/settings')}
              title={user.displayName}
            >
              {initials}
            </button>
          </div>
        ) : (
          <div className={styles.authButtons}>
            <Link to="/login" className={styles.loginBtn}>
              {t('nav.login')}
            </Link>
            <Link to="/register" className={styles.signUpBtn}>
              {t('nav.signUp')}
            </Link>
          </div>
        )}

        <button
          className={styles.mobileMenuBtn}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? '\u2715' : '\u2630'}
        </button>
      </div>
    </header>
  );
}
