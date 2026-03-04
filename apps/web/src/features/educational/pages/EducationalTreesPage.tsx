import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { treesApi } from '@/services/treesApi';
import styles from './EducationalTreesPage.module.css';

export function EducationalTreesPage() {
  const { t } = useTranslation('trees');

  const { data: trees, isLoading } = useQuery({
    queryKey: ['educational-trees'],
    queryFn: () => treesApi.getEducational(),
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>{t('educationalTrees', 'Educational Trees')}</h1>
        <p className={styles.subtitle}>
          {t(
            'educationalDescription',
            'Explore historically significant family trees and dynasties',
          )}
        </p>
      </div>

      {isLoading ? (
        <div className={styles.loading}>{t('loading', 'Loading...')}</div>
      ) : !trees || trees.length === 0 ? (
        <div className={styles.empty}>
          <p>{t('noEducationalTrees', 'No educational trees available yet')}</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {trees.map((tree: any) => (
            <Link
              key={tree.id}
              to={`/trees/${tree.id}`}
              className={styles.card}
            >
              {tree.coverImageUrl && (
                <img
                  src={tree.coverImageUrl}
                  alt=""
                  className={styles.coverImage}
                />
              )}
              <div className={styles.cardBody}>
                <h2>{tree.name}</h2>
                {tree.description && <p>{tree.description}</p>}
                <div className={styles.cardFooter}>
                  <span>
                    {tree.personCount} {t('persons', 'persons')}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
