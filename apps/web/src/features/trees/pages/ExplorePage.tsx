import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { treesApi, type Tree } from '@/services/treesApi';
import { useAuthStore } from '@/stores/authStore';
import styles from './ExplorePage.module.css';

type Filter = 'all' | 'community' | 'educational';

export function ExplorePage() {
  const { t } = useTranslation('trees');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(1);
  const limit = 12;

  const { data: publicData, isLoading: publicLoading } = useQuery({
    queryKey: ['public-trees', page],
    queryFn: () => treesApi.getPublic(page, limit),
  });

  const { data: educationalTrees = [], isLoading: eduLoading } = useQuery({
    queryKey: ['educational-trees'],
    queryFn: () => treesApi.getEducational(),
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: treesApi.getFavorites,
    enabled: isAuthenticated,
  });

  const favoriteIds = new Set(favorites.map((f: Tree) => f.id));

  const addFavoriteMutation = useMutation({
    mutationFn: treesApi.addFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: treesApi.removeFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const toggleFavorite = (e: React.MouseEvent, treeId: string) => {
    e.stopPropagation();
    if (!isAuthenticated) return;
    if (favoriteIds.has(treeId)) {
      removeFavoriteMutation.mutate(treeId);
    } else {
      addFavoriteMutation.mutate(treeId);
    }
  };

  const publicTrees = publicData?.trees || [];
  const meta = publicData?.meta;

  const displayTrees = useMemo(() => {
    if (filter === 'educational') return educationalTrees;
    if (filter === 'community') return publicTrees;
    // 'all': educational first, then public (deduplicated)
    const eduIds = new Set(educationalTrees.map((tr) => tr.id));
    const filtered = publicTrees.filter((tr) => !eduIds.has(tr.id));
    return [...educationalTrees, ...filtered];
  }, [filter, publicTrees, educationalTrees]);

  const isLoading = filter === 'educational' ? eduLoading : filter === 'community' ? publicLoading : publicLoading || eduLoading;
  const showPagination = filter !== 'educational' && meta && meta.totalPages > 1;

  const handleFilterChange = (newFilter: Filter) => {
    setFilter(newFilter);
    setPage(1);
  };

  const handleTreeClick = (treeId: string) => {
    if (isAuthenticated) {
      navigate(`/dashboard/trees/${treeId}`);
    } else {
      navigate(`/trees/${treeId}`);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>{t('exploreTrees', 'Explore Trees')}</h1>
        <p className={styles.subtitle}>
          {t('exploreDescription', 'Discover family trees shared by the community')}
        </p>
      </div>

      <div className={styles.tabs}>
        {(['all', 'community', 'educational'] as const).map((f) => (
          <button
            key={f}
            className={`${styles.tab} ${filter === f ? styles.tabActive : ''}`}
            onClick={() => handleFilterChange(f)}
          >
            {t(`filter${f.charAt(0).toUpperCase() + f.slice(1)}`, f)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className={styles.loading}>{t('loading', 'Loading...')}</div>
      ) : displayTrees.length === 0 ? (
        <div className={styles.empty}>
          <p>
            {filter === 'educational'
              ? t('noEducationalTrees', 'No educational trees available yet')
              : t('noPublicTrees', 'No public trees yet')}
          </p>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {displayTrees.map((tree: Tree) => (
              <div
                key={tree.id}
                className={styles.card}
                onClick={() => handleTreeClick(tree.id)}
              >
                {tree.coverImageUrl && (
                  <img src={tree.coverImageUrl} alt="" className={styles.coverImage} />
                )}
                <div className={styles.cardBody}>
                  <div className={styles.cardTop}>
                    <h2>{tree.name}</h2>
                    <button
                      className={`${styles.favoriteBtn} ${favoriteIds.has(tree.id) ? styles.favorited : ''}`}
                      onClick={(e) => toggleFavorite(e, tree.id)}
                      title={
                        !isAuthenticated
                          ? t('loginToFavorite', 'Log in to favorite')
                          : favoriteIds.has(tree.id)
                          ? t('removeFromFavorites', 'Remove from favorites')
                          : t('addToFavorites', 'Add to favorites')
                      }
                    >
                      {favoriteIds.has(tree.id) ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {tree.description && <p className={styles.cardDescription}>{tree.description}</p>}
                  <div className={styles.cardFooter}>
                    <span className={styles.personCount}>
                      {tree.personCount} {t('persons', 'persons')}
                      {tree.isEducational && (
                        <span className={styles.educationalBadge}>
                          {t('filterEducational', 'Educational')}
                        </span>
                      )}
                    </span>
                    {tree.owner && (
                      <span className={styles.ownerName}>
                        {t('by', 'by')} {tree.owner.displayName}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {showPagination && (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                &larr;
              </button>
              <span className={styles.pageInfo}>
                {page} / {meta.totalPages}
              </span>
              <button
                className={styles.pageBtn}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={page >= meta.totalPages}
              >
                &rarr;
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
