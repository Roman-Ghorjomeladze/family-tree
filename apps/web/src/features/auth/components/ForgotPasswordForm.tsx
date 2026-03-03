import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForgotPassword } from '../hooks/useAuth';
import styles from './AuthForms.module.css';

export function ForgotPasswordForm() {
  const { t } = useTranslation('auth');
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    forgotPassword.mutate(email);
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>{t('forgotPassword.title')}</h1>
        <p className={styles.subtitle}>{t('forgotPassword.subtitle')}</p>

        {forgotPassword.isSuccess ? (
          <div className={styles.successMessage}>
            <p>{t('forgotPassword.sent')}</p>
            <Link to="/login" className={styles.link}>
              {t('forgotPassword.backToLogin')}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>
                {t('forgotPassword.email')}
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

            <button type="submit" className={styles.submitBtn} disabled={forgotPassword.isPending}>
              {forgotPassword.isPending ? '...' : t('forgotPassword.submit')}
            </button>

            <div className={styles.links}>
              <Link to="/login" className={styles.link}>
                {t('forgotPassword.backToLogin')}
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
