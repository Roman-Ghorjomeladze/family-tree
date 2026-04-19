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
  const [isEducational, setIsEducational] = useState(false);

  const { data: trees = [], isLoading } = useQuery({
    queryKey: ['trees'],
    queryFn: treesApi.list,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: treesApi.getFavorites,
  });

  const createMutation = useMutation({
    mutationFn: treesApi.create,
    onSuccess: (tree) => {
      queryClient.invalidateQueries({ queryKey: ['trees'] });
      navigate(`/dashboard/trees/${tree.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: treesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trees'] });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: treesApi.removeFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createMutation.mutate({
      name: newName.trim(),
      description: newDescription.trim() || undefined,
      privacy: newPrivacy,
      isEducational: isEducational || undefined,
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
          <div className={styles.field}>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={isEducational}
                onChange={(e) => setIsEducational(e.target.checked)}
              />
              {t('educational', 'Educational tree')}
            </label>
            <span className={styles.hint}>{t('educationalHint', 'Educational trees are publicly visible to all users')}</span>
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={() => { setShowCreate(false); setIsEducational(false); }}>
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
              onClick={() => navigate(`/dashboard/trees/${tree.id}`)}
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

      {favorites.length > 0 && (
        <>
          <div className={styles.favoritesHeader}>
            <h2>{t('favoriteTrees', 'Favorite Trees')}</h2>
            <span className={styles.favoriteCount}>{favorites.length}</span>
          </div>
          <div className={styles.grid}>
            {favorites.map((tree: Tree) => (
              <div
                key={tree.id}
                className={styles.treeCard}
                onClick={() => navigate(`/dashboard/trees/${tree.id}`)}
              >
                <div className={styles.cardHeader}>
                  <h3>{tree.name}</h3>
                  <button
                    className={styles.unfavoriteBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFavoriteMutation.mutate(tree.id);
                    }}
                    title={t('removeFromFavorites', 'Remove from favorites')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                </div>
                {tree.description && (
                  <p className={styles.cardDescription}>{tree.description}</p>
                )}
                <div className={styles.cardFooter}>
                  <span className={styles.personCount}>
                    {tree.personCount} {t('persons', 'persons')}
                  </span>
                  {tree.owner && (
                    <span className={styles.ownerName}>
                      {t('by', 'by')} {tree.owner.displayName}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
