import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLogin } from '../hooks/useAuth';
import styles from './AuthForms.module.css';

export function LoginForm() {
  const { t } = useTranslation('auth');
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>{t('login.title')}</h1>
        <p className={styles.subtitle}>{t('login.subtitle')}</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>
              {t('login.email')}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>
              {t('login.password')}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.input}
              required
              autoComplete="current-password"
            />
          </div>

          {login.isError && (
            <p className={styles.error}>
              {t('errors.invalidCredentials')}
            </p>
          )}

          <button type="submit" className={styles.submitBtn} disabled={login.isPending}>
            {login.isPending ? '...' : t('login.submit')}
          </button>
        </form>

        <div className={styles.divider}>
          <span>{t('login.orContinueWith')}</span>
        </div>

        <button className={styles.googleBtn} type="button">
          {t('login.google')}
        </button>

        <div className={styles.links}>
          <Link to="/forgot-password" className={styles.link}>
            {t('login.forgotPassword')}
          </Link>
          <p>
            {t('login.noAccount')}{' '}
            <Link to="/register" className={styles.link}>
              {t('login.signUp')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
