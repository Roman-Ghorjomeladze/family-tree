import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { blogApi } from '@/services/blogApi';
import { useAuthStore } from '@/stores/authStore';
import styles from './BlogListPage.module.css';

type Tab = 'published' | 'my';

export function BlogListPage() {
  const { t } = useTranslation('blog');
  const { user } = useAuthStore();
  const [tab, setTab] = useState<Tab>('published');
  const [page, setPage] = useState(1);
  const [selectedTag, setSelectedTag] = useState<string | undefined>();

  const { data: publishedData, isLoading: publishedLoading } = useQuery({
    queryKey: ['blog-posts', page, selectedTag],
    queryFn: () => blogApi.listPosts(page, 20, undefined, selectedTag),
    enabled: tab === 'published',
  });

  const { data: myData, isLoading: myLoading } = useQuery({
    queryKey: ['my-blog-posts', page],
    queryFn: () => blogApi.getMyPosts(page, 20),
    enabled: tab === 'my' && !!user,
  });

  const data = tab === 'published' ? publishedData : myData;
  const isLoading = tab === 'published' ? publishedLoading : myLoading;
  const posts = data?.items || [];
  const meta = data?.meta;

  const handleTabChange = (newTab: Tab) => {
    setTab(newTab);
    setPage(1);
    setSelectedTag(undefined);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>{t('blog', 'Blog')}</h1>
        {user && (
          <Link to="/dashboard/blog/new" className={styles.newPostBtn}>
            {t('newPost', 'New Post')}
          </Link>
        )}
      </div>

      {user && (
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'published' ? styles.tabActive : ''}`}
            onClick={() => handleTabChange('published')}
          >
            {t('allPosts', 'All Posts')}
          </button>
          <button
            className={`${styles.tab} ${tab === 'my' ? styles.tabActive : ''}`}
            onClick={() => handleTabChange('my')}
          >
            {t('myPosts', 'My Posts')}
          </button>
        </div>
      )}

      {tab === 'published' && selectedTag && (
        <div className={styles.tagFilter}>
          <span>{t('filterTag', 'Tag')}: {selectedTag}</span>
          <button onClick={() => setSelectedTag(undefined)}>&times;</button>
        </div>
      )}

      {isLoading ? (
        <div className={styles.loading}>{t('loading', 'Loading...')}</div>
      ) : posts.length === 0 ? (
        <div className={styles.empty}>
          <p>{tab === 'my' ? t('noMyPosts', 'You have no posts yet') : t('noPosts', 'No posts yet')}</p>
        </div>
      ) : (
        <>
          <div className={styles.postGrid}>
            {posts.map((post: any) => (
              <Link
                key={post.id}
                to={tab === 'my' && post.status === 'draft'
                  ? `/dashboard/blog/edit/${post.id}`
                  : `/blog/${post.slug}`
                }
                className={styles.postCard}
              >
                {post.coverImageUrl && (
                  <img
                    src={post.coverImageUrl}
                    alt=""
                    className={styles.coverImage}
                  />
                )}
                <div className={styles.cardBody}>
                  <div className={styles.titleRow}>
                    <h2 className={styles.postTitle}>{post.title}</h2>
                    {post.status === 'draft' && (
                      <span className={styles.draftBadge}>{t('draft', 'Draft')}</span>
                    )}
                  </div>
                  {post.excerpt && (
                    <p className={styles.excerpt}>{post.excerpt}</p>
                  )}
                  <div className={styles.postMeta}>
                    <span>{post.author?.displayName}</span>
                    <span>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString()
                        : new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {post.tags?.length > 0 && (
                    <div className={styles.tags}>
                      {post.tags.map((tag: string) => (
                        <span
                          key={tag}
                          className={styles.tag}
                          onClick={(e) => {
                            e.preventDefault();
                            if (tab === 'published') setSelectedTag(tag);
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className={styles.stats}>
                    <span>{post.viewCount} {t('views', 'views')}</span>
                    <span>{post.likeCount} {t('likes', 'likes')}</span>
                    <span>{post.commentCount} {t('comments', 'comments')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {t('prev', 'Previous')}
              </button>
              <span>
                {page} / {meta.totalPages}
              </span>
              <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                {t('next', 'Next')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
