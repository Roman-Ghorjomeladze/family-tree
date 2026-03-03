import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { treesApi } from '@/services/treesApi';
import { FamilyTreeCanvas } from '@/features/canvas/components/FamilyTreeCanvas';
import { PersonDetailPanel } from '@/features/canvas/components/PersonDetailPanel';
import styles from './TreeViewPage.module.css';

export function TreeViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('trees');
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  const { data: tree, isLoading, error } = useQuery({
    queryKey: ['tree', id],
    queryFn: () => treesApi.getById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className={styles.loading}>{t('loading', 'Loading...')}</div>;
  }

  if (error || !tree || !id) {
    return (
      <div className={styles.error}>
        <p>{t('treeNotFound', 'Tree not found')}</p>
        <button onClick={() => navigate('/trees')}>{t('backToTrees', 'Back to Trees')}</button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => navigate('/trees')}>
          &#8592; {t('back', 'Back')}
        </button>
        <h2 className={styles.treeName}>{tree.name}</h2>
        <div className={styles.treeInfo}>
          <span className={styles.personCount}>
            {tree.personCount} {t('persons', 'persons')}
          </span>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.canvasWrapper}>
          <FamilyTreeCanvas
            treeId={id}
            selectedPersonId={selectedPersonId}
            onSelectPerson={setSelectedPersonId}
          />
        </div>

        {selectedPersonId && (
          <PersonDetailPanel
            personId={selectedPersonId}
            treeId={id}
            onClose={() => setSelectedPersonId(null)}
            onDelete={() => setSelectedPersonId(null)}
          />
        )}
      </div>
    </div>
  );
}
