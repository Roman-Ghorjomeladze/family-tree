import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import apiClient from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import styles from './PricingPage.module.css';

export function PricingPage() {
  const { t } = useTranslation('common');
  const { user } = useAuthStore();

  const { data: plansData } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () =>
      apiClient.get('/subscriptions/plans').then((r) => r.data.data),
  });

  const { data: mySubData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () =>
      apiClient.get('/subscriptions/me').then((r) => r.data.data),
    enabled: !!user,
  });

  const plans = plansData?.plans || [];
  const currentPlan = mySubData?.subscription?.plan || 'free';

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>{t('pricing', 'Pricing')}</h1>
        <p className={styles.subtitle}>
          {t('choosePlan', 'Choose the plan that fits your family')}
        </p>
      </div>

      <div className={styles.planGrid}>
        {plans.map((plan: any) => (
          <div
            key={plan.id}
            className={`${styles.planCard} ${
              plan.id === 'premium' ? styles.featured : ''
            } ${currentPlan === plan.id ? styles.current : ''}`}
          >
            {plan.id === 'premium' && (
              <div className={styles.badge}>{t('popular', 'Popular')}</div>
            )}

            <h2 className={styles.planName}>{plan.name}</h2>

            <div className={styles.price}>
              {plan.price === 0 ? (
                <span className={styles.priceAmount}>{t('free', 'Free')}</span>
              ) : (
                <>
                  <span className={styles.priceAmount}>
                    ${plan.price}
                  </span>
                  <span className={styles.priceInterval}>
                    /{plan.interval}
                  </span>
                </>
              )}
            </div>

            <ul className={styles.features}>
              {plan.features.map((feature: string, i: number) => (
                <li key={i}>{feature}</li>
              ))}
            </ul>

            {currentPlan === plan.id ? (
              <button className={styles.currentBtn} disabled>
                {t('currentPlan', 'Current Plan')}
              </button>
            ) : plan.price > 0 ? (
              <button className={styles.upgradeBtn}>
                {t('upgrade', 'Upgrade')}
              </button>
            ) : (
              <button className={styles.freeBtn} disabled>
                {t('included', 'Included')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
