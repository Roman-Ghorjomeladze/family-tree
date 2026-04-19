import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LogoIcon } from '@/components/layout/LogoIcon';
import styles from './LandingPage.module.css';

const FEATURES = [
  { key: 'canvas', icon: '🎨' },
  { key: 'relations', icon: '🔗' },
  { key: 'collaboration', icon: '👥' },
  { key: 'blog', icon: '📝' },
  { key: 'educational', icon: '🏛️' },
  { key: 'multilingual', icon: '🌍' },
] as const;

const STEPS = ['step1', 'step2', 'step3'] as const;

const STATS = [
  { key: 'families', value: '2,500+' },
  { key: 'trees', value: '8,000+' },
  { key: 'people', value: '120,000+' },
  { key: 'countries', value: '45+' },
] as const;

export function LandingPage() {
  const { t } = useTranslation('landing');

  return (
    <div className={styles.landing}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>{t('hero.title')}</h1>
          <p className={styles.heroSubtitle}>{t('hero.subtitle')}</p>
          <div className={styles.heroCta}>
            <Link to="/register" className={styles.ctaPrimary}>
              {t('hero.getStarted')}
            </Link>
            <a href="#features" className={styles.ctaSecondary}>
              {t('hero.learnMore')}
            </a>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <LogoIcon className={styles.heroLogo} />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className={styles.features}>
        <h2 className={styles.sectionTitle}>{t('features.heading')}</h2>
        <div className={styles.featuresGrid}>
          {FEATURES.map(({ key, icon }) => (
            <div key={key} className={styles.featureCard}>
              <span className={styles.featureIcon}>{icon}</span>
              <h3 className={styles.featureTitle}>{t(`features.${key}.title`)}</h3>
              <p className={styles.featureDescription}>{t(`features.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className={styles.howItWorks}>
        <h2 className={styles.sectionTitle}>{t('howItWorks.heading')}</h2>
        <div className={styles.stepsGrid}>
          {STEPS.map((step, index) => (
            <div key={step} className={styles.stepCard}>
              <div className={styles.stepNumber}>{index + 1}</div>
              <h3 className={styles.stepTitle}>{t(`howItWorks.${step}.title`)}</h3>
              <p className={styles.stepDescription}>{t(`howItWorks.${step}.description`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className={styles.stats}>
        <h2 className={styles.sectionTitle}>{t('stats.heading')}</h2>
        <div className={styles.statsGrid}>
          {STATS.map(({ key, value }) => (
            <div key={key} className={styles.statCard}>
              <div className={styles.statValue}>{value}</div>
              <div className={styles.statLabel}>{t(`stats.${key}`)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>{t('cta.heading')}</h2>
        <p className={styles.ctaSubtitle}>{t('cta.subtitle')}</p>
        <Link to="/register" className={styles.ctaPrimary}>
          {t('cta.button')}
        </Link>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <span className={styles.footerLogo}>
              <LogoIcon size={28} />
              Family Trees
            </span>
            <p className={styles.footerDescription}>{t('footer.description')}</p>
          </div>
          <div className={styles.footerLinks}>
            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>{t('footer.product')}</h4>
              <Link to="/pricing" className={styles.footerLink}>{t('nav.pricing', { ns: 'common' })}</Link>
              <Link to="/blog" className={styles.footerLink}>{t('nav.blog', { ns: 'common' })}</Link>
              <Link to="/educational" className={styles.footerLink}>{t('nav.educational', { ns: 'common' })}</Link>
            </div>
            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>{t('footer.legal')}</h4>
              <a href="#" className={styles.footerLink}>{t('footer.terms')}</a>
              <a href="#" className={styles.footerLink}>{t('footer.privacy')}</a>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>&copy; {new Date().getFullYear()} {t('footer.copyright')}</span>
        </div>
      </footer>
    </div>
  );
}
