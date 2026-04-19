import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { Theme } from '@family-tree/shared-types';
import apiClient from '@/services/apiClient';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  const { t, i18n } = useTranslation('settings');
  const { user, setUser } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const logoutMutation = useLogout();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');

  const { data: mySubData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => apiClient.get('/subscriptions/me').then((r) => r.data.data),
  });
  const currentPlan = mySubData?.subscription?.plan || 'free';
  const planName = currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1);

  const updateProfileMutation = useMutation({
    mutationFn: (data: Record<string, string>) =>
      apiClient.patch('/users/me', data).then((r) => r.data.data),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
    },
  });

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      displayName,
      bio,
    });
  };

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
    apiClient.patch('/users/me', { preferredLanguage: lang });
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    apiClient.patch('/users/me', { preferredTheme: newTheme });
  };

  return (
    <div className={styles.page}>
      <h1>{t('settings', 'Settings')}</h1>

      {/* Profile Section */}
      <section className={styles.section}>
        <h2>{t('profile', 'Profile')}</h2>
        <div className={styles.field}>
          <label>{t('email', 'Email')}</label>
          <input type="email" value={user?.email || ''} disabled />
        </div>
        <div className={styles.field}>
          <label>{t('displayName', 'Display Name')}</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label>{t('bio', 'Bio')}</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder={t('bioPlaceholder', 'Tell us about yourself...')}
          />
        </div>
        <button
          className={styles.saveBtn}
          onClick={handleSaveProfile}
          disabled={updateProfileMutation.isPending}
        >
          {updateProfileMutation.isPending
            ? t('saving', 'Saving...')
            : t('saveProfile', 'Save Profile')}
        </button>
        {updateProfileMutation.isSuccess && (
          <span className={styles.successMsg}>{t('saved', 'Saved!')}</span>
        )}
      </section>

      {/* Appearance Section */}
      <section className={styles.section}>
        <h2>{t('appearance', 'Appearance')}</h2>
        <div className={styles.field}>
          <label>{t('theme', 'Theme')}</label>
          <div className={styles.themeOptions}>
            {([Theme.LIGHT, Theme.DARK, Theme.SEPIA] as const).map((th) => (
              <button
                key={th}
                className={`${styles.themeBtn} ${theme === th ? styles.active : ''}`}
                onClick={() => handleThemeChange(th)}
              >
                <span className={`${styles.themePreview} ${styles[th]}`} />
                <span>{th.charAt(0).toUpperCase() + th.slice(1)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Language Section */}
      <section className={styles.section}>
        <h2>{t('language', 'Language')}</h2>
        <div className={styles.langOptions}>
          {[
            { code: 'en', label: 'English' },
            { code: 'ka', label: 'ქართული' },
            { code: 'ru', label: 'Русский' },
            { code: 'tr', label: 'Türkçe' },
          ].map((lang) => (
            <button
              key={lang.code}
              className={`${styles.langBtn} ${i18n.language === lang.code ? styles.active : ''}`}
              onClick={() => handleLanguageChange(lang.code)}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </section>

      {/* Connected Accounts */}
      <section className={styles.section}>
        <h2>{t('connectedAccounts', 'Connected Accounts')}</h2>
        <div className={styles.accountRow}>
          <div>
            <strong>Google</strong>
            <span className={styles.accountStatus}>
              {user?.googleId
                ? t('connected', 'Connected')
                : t('notConnected', 'Not connected')}
            </span>
          </div>
          {!user?.googleId && (
            <a
              href={`${import.meta.env.VITE_API_URL || '/api/v1'}/auth/google`}
              className={styles.connectBtn}
            >
              {t('connect', 'Connect')}
            </a>
          )}
        </div>
      </section>

      {/* Subscription Section */}
      <section className={styles.section}>
        <h2>{t('subscription', 'Subscription')}</h2>
        <div className={styles.planInfo}>
          <div>
            <div className={styles.planLabel}>{t('currentPlan', 'Current Plan')}</div>
            <div className={styles.planName}>{planName}</div>
          </div>
          {currentPlan === 'free' && (
            <Link to="/dashboard/pricing" className={styles.upgradeBtn}>
              {t('upgradePlan', 'Upgrade Plan')}
            </Link>
          )}
        </div>
      </section>

      {/* Logout Section */}
      <section className={styles.section}>
        <button
          className={styles.logoutBtn}
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
        >
          {logoutMutation.isPending ? t('loggingOut', 'Logging out...') : t('logout', 'Log Out')}
        </button>
      </section>
    </div>
  );
}
