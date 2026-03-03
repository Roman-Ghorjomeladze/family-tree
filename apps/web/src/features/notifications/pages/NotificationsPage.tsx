import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { notificationsApi, type Notification } from '@/services/notificationsApi';
import styles from './NotificationsPage.module.css';

export function NotificationsPage() {
  const { t } = useTranslation('common');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
  });

  const markReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
  });

  const notifications = data?.items || [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>{t('notifications', 'Notifications')}</h1>
        {notifications.some((n: Notification) => !n.isRead) && (
          <button
            className={styles.markAllBtn}
            onClick={() => markAllReadMutation.mutate()}
          >
            {t('markAllRead', 'Mark all as read')}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className={styles.loading}>{t('loading', 'Loading...')}</div>
      ) : notifications.length === 0 ? (
        <div className={styles.empty}>
          <p>{t('noNotifications', 'No notifications yet.')}</p>
        </div>
      ) : (
        <div className={styles.list}>
          {notifications.map((notification: Notification) => (
            <div
              key={notification.id}
              className={`${styles.item} ${!notification.isRead ? styles.unread : ''}`}
              onClick={() => {
                if (!notification.isRead) {
                  markReadMutation.mutate(notification.id);
                }
              }}
            >
              <div className={styles.itemIcon}>
                {getIcon(notification.type)}
              </div>
              <div className={styles.itemContent}>
                <div className={styles.itemTitle}>{notification.title}</div>
                {notification.message && (
                  <div className={styles.itemMessage}>{notification.message}</div>
                )}
                <div className={styles.itemTime}>
                  {new Date(notification.createdAt).toLocaleString()}
                </div>
              </div>
              {!notification.isRead && <div className={styles.dot} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getIcon(type: string) {
  switch (type) {
    case 'relation_request':
      return '👥';
    case 'request_accepted':
      return '✅';
    case 'request_rejected':
      return '❌';
    case 'collaboration_invite':
      return '🤝';
    case 'comment':
      return '💬';
    case 'like':
      return '❤️';
    case 'tree_update':
      return '🌳';
    default:
      return '🔔';
  }
}
