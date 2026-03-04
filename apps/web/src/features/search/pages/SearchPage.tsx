import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { searchApi } from '@/services/searchApi';
import styles from './SearchPage.module.css';

export function SearchPage() {
  const { t } = useTranslation('search');
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'all' | 'posts' | 'users'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['search', query, activeTab],
    queryFn: () => {
      if (!query.trim()) return null;
      if (activeTab === 'posts') return searchApi.searchPosts(query);
      if (activeTab === 'users') return searchApi.searchUsers(query);
      return searchApi.globalSearch(query);
    },
    enabled: !!query.trim(),
  });

  const { data: popularTags } = useQuery({
    queryKey: ['popular-tags'],
    queryFn: () => searchApi.getPopularTags(20),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(query ? { q: query } : {});
  };

  const posts =
    activeTab === 'all'
      ? data?.posts?.items || []
      : activeTab === 'posts'
        ? data?.items || []
        : [];
  const users =
    activeTab === 'all'
      ? data?.users?.items || []
      : activeTab === 'users'
        ? data?.items || []
        : [];

  return (
    <div className={styles.page}>
      <h1>{t('search', 'Search')}</h1>

      <form onSubmit={handleSearch} className={styles.searchBar}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder', 'Search posts, users...')}
          className={styles.searchInput}
        />
        <button type="submit" className={styles.searchBtn}>
          {t('search', 'Search')}
        </button>
      </form>

      {!query.trim() && popularTags?.length > 0 && (
        <div className={styles.popularTags}>
          <h3>{t('popularTags', 'Popular Tags')}</h3>
          <div className={styles.tagCloud}>
            {popularTags.map((item: { tag: string; count: number }) => (
              <button
                key={item.tag}
                className={styles.tagItem}
                onClick={() => {
                  setQuery(item.tag);
                  setSearchParams({ q: item.tag });
                }}
              >
                {item.tag} ({item.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {query.trim() && (
        <>
          <div className={styles.tabs}>
            {(['all', 'posts', 'users'] as const).map((tab) => (
              <button
                key={tab}
                className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {t(tab, tab.charAt(0).toUpperCase() + tab.slice(1))}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className={styles.loading}>{t('searching', 'Searching...')}</div>
          ) : (
            <div className={styles.results}>
              {(activeTab === 'all' || activeTab === 'posts') &&
                posts.length > 0 && (
                  <div className={styles.section}>
                    {activeTab === 'all' && (
                      <h3>{t('posts', 'Posts')}</h3>
                    )}
                    {posts.map((post: any) => (
                      <Link
                        key={post.id}
                        to={`/blog/${post.slug}`}
                        className={styles.resultItem}
                      >
                        <h4>{post.title}</h4>
                        {post.excerpt && <p>{post.excerpt}</p>}
                        <span className={styles.resultMeta}>
                          {post.author?.displayName} &middot;{' '}
                          {post.publishedAt &&
                            new Date(post.publishedAt).toLocaleDateString()}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

              {(activeTab === 'all' || activeTab === 'users') &&
                users.length > 0 && (
                  <div className={styles.section}>
                    {activeTab === 'all' && (
                      <h3>{t('users', 'Users')}</h3>
                    )}
                    {users.map((user: any) => (
                      <div key={user.id} className={styles.userItem}>
                        <div className={styles.avatar}>
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt="" />
                          ) : (
                            <span>
                              {(user.displayName || '?').charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <strong>{user.displayName}</strong>
                          {user.bio && (
                            <p className={styles.userBio}>{user.bio}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              {posts.length === 0 && users.length === 0 && (
                <div className={styles.noResults}>
                  {t('noResults', 'No results found')}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
