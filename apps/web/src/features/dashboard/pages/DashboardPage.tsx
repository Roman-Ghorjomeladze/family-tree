import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { treesApi } from '@/services/treesApi';
import { blogApi } from '@/services/blogApi';
import { useAuthStore } from '@/stores/authStore';
import apiClient from '@/services/apiClient';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const { data: trees } = useQuery({
    queryKey: ['my-trees'],
    queryFn: () => treesApi.list(),
  });

  const { data: recentPosts } = useQuery({
    queryKey: ['recent-blog-posts'],
    queryFn: () => blogApi.listPosts(1, 5),
  });

  const { data: unreadCount } = useQuery({
    queryKey: ['unread-notifications'],
    queryFn: () =>
      apiClient.get('/notifications/unread-count').then((r) => r.data.data),
  });

  const { data: subData } = useQuery({
    queryKey: ['my-subscription-dash'],
    queryFn: () =>
      apiClient.get('/subscriptions/me').then((r) => r.data.data),
  });

  const treeCount = trees?.length || 0;
  const totalPersons = trees?.reduce((sum: number, t: any) => sum + (t.personCount || 0), 0) || 0;
  const plan = subData?.subscription?.plan || 'free';

  return (
    <div className={styles.page}>
      <h1 className={styles.greeting}>
        {t('dashboard.welcome', 'Welcome back')}, {user?.displayName}!
      </h1>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>🌳</span>
          <div>
            <div className={styles.statValue}>{treeCount}</div>
            <div className={styles.statLabel}>{t('dashboard.trees', 'Family Trees')}</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>👤</span>
          <div>
            <div className={styles.statValue}>{totalPersons}</div>
            <div className={styles.statLabel}>{t('dashboard.persons', 'People')}</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>🔔</span>
          <div>
            <div className={styles.statValue}>{unreadCount?.count || 0}</div>
            <div className={styles.statLabel}>{t('dashboard.notifications', 'Notifications')}</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>💎</span>
          <div>
            <div className={styles.statValue} style={{ textTransform: 'capitalize' }}>
              {plan}
            </div>
            <div className={styles.statLabel}>{t('dashboard.plan', 'Plan')}</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.section}>
        <h2>{t('dashboard.quickActions', 'Quick Actions')}</h2>
        <div className={styles.actionsGrid}>
          <Link to="/trees" className={styles.actionCard}>
            <span>🌳</span>
            <span>{t('dashboard.viewTrees', 'View My Trees')}</span>
          </Link>
          <Link to="/blog/new" className={styles.actionCard}>
            <span>📝</span>
            <span>{t('dashboard.writePost', 'Write a Post')}</span>
          </Link>
          <Link to="/search" className={styles.actionCard}>
            <span>🔍</span>
            <span>{t('dashboard.search', 'Search')}</span>
          </Link>
          <Link to="/educational" className={styles.actionCard}>
            <span>📚</span>
            <span>{t('dashboard.explore', 'Explore History')}</span>
          </Link>
        </div>
      </div>

      {/* Recent Trees */}
      {trees && trees.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>{t('dashboard.recentTrees', 'Your Trees')}</h2>
            <Link to="/trees">{t('dashboard.viewAll', 'View all')}</Link>
          </div>
          <div className={styles.treeList}>
            {trees.slice(0, 4).map((tree: any) => (
              <Link key={tree.id} to={`/trees/${tree.id}`} className={styles.treeItem}>
                <div className={styles.treeInfo}>
                  <strong>{tree.name}</strong>
                  <span>{tree.personCount} {t('dashboard.people', 'people')}</span>
                </div>
                <span className={styles.treeDate}>
                  {new Date(tree.updatedAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Blog Posts */}
      {recentPosts?.items?.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>{t('dashboard.recentPosts', 'Recent Blog Posts')}</h2>
            <Link to="/blog">{t('dashboard.viewAll', 'View all')}</Link>
          </div>
          <div className={styles.postList}>
            {recentPosts.items.slice(0, 3).map((post: any) => (
              <Link key={post.id} to={`/blog/${post.slug}`} className={styles.postItem}>
                <strong>{post.title}</strong>
                <div className={styles.postMeta}>
                  <span>{post.author?.displayName}</span>
                  <span>{post.viewCount} {t('dashboard.views', 'views')}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
