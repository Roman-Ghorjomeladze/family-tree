import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { treesApi, type Tree } from '@/services/treesApi';
import styles from './TreeListPage.module.css';

export function TreeListPage() {
  const { t } = useTranslation('trees');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPrivacy, setNewPrivacy] = useState('private');

  const { data: trees = [], isLoading } = useQuery({
    queryKey: ['trees'],
    queryFn: treesApi.list,
  });

  const createMutation = useMutation({
    mutationFn: treesApi.create,
    onSuccess: (tree) => {
      queryClient.invalidateQueries({ queryKey: ['trees'] });
      navigate(`/trees/${tree.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: treesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trees'] });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createMutation.mutate({
      name: newName.trim(),
      description: newDescription.trim() || undefined,
      privacy: newPrivacy,
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>{t('myTrees', 'My Family Trees')}</h1>
        <button className={styles.createBtn} onClick={() => setShowCreate(true)}>
          + {t('createTree', 'New Tree')}
        </button>
      </div>

      {showCreate && (
        <form className={styles.createForm} onSubmit={handleCreate}>
          <h3>{t('createTree', 'Create New Tree')}</h3>
          <div className={styles.field}>
            <label>{t('treeName', 'Tree Name')} *</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t('treeNamePlaceholder', 'e.g., Smith Family Tree')}
              autoFocus
              required
            />
          </div>
          <div className={styles.field}>
            <label>{t('description', 'Description')}</label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder={t('descriptionPlaceholder', 'Optional description...')}
              rows={3}
            />
          </div>
          <div className={styles.field}>
            <label>{t('privacy', 'Privacy')}</label>
            <select value={newPrivacy} onChange={(e) => setNewPrivacy(e.target.value)}>
              <option value="private">{t('private', 'Private')}</option>
              <option value="family_only">{t('familyOnly', 'Family Only')}</option>
              <option value="public">{t('public', 'Public')}</option>
            </select>
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={() => setShowCreate(false)}>
              {t('cancel', 'Cancel')}
            </button>
            <button type="submit" className={styles.submitBtn} disabled={createMutation.isPending}>
              {createMutation.isPending ? t('creating', 'Creating...') : t('create', 'Create')}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className={styles.loading}>{t('loading', 'Loading...')}</div>
      ) : trees.length === 0 ? (
        <div className={styles.empty}>
          <p>{t('noTrees', 'You haven\'t created any family trees yet.')}</p>
          <button className={styles.createBtn} onClick={() => setShowCreate(true)}>
            {t('createFirstTree', 'Create Your First Tree')}
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {trees.map((tree: Tree) => (
            <div
              key={tree.id}
              className={styles.treeCard}
              onClick={() => navigate(`/trees/${tree.id}`)}
            >
              <div className={styles.cardHeader}>
                <h3>{tree.name}</h3>
                <span className={`${styles.privacyBadge} ${styles[tree.privacy]}`}>
                  {tree.privacy}
                </span>
              </div>
              {tree.description && (
                <p className={styles.cardDescription}>{tree.description}</p>
              )}
              <div className={styles.cardFooter}>
                <span className={styles.personCount}>
                  {tree.personCount} {t('persons', 'persons')}
                </span>
                <span className={styles.date}>
                  {new Date(tree.updatedAt).toLocaleDateString()}
                </span>
              </div>
              <button
                className={styles.deleteCardBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(t('confirmDeleteTree', 'Delete this tree and all its data?'))) {
                    deleteMutation.mutate(tree.id);
                  }
                }}
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
