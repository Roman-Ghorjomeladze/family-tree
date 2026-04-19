import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { collaborationApi, type Collaborator } from '@/services/collaborationApi';
import { usersApi, type UserSearchResult } from '@/services/usersApi';
import { useDebounce } from '@/hooks/useDebounce';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import styles from './CollaboratorsPanel.module.css';

interface CollaboratorsPanelProps {
  treeId: string;
  isOwner: boolean;
  onClose: () => void;
}

export function CollaboratorsPanel({ treeId, isOwner, onClose }: CollaboratorsPanelProps) {
  const { t } = useTranslation('trees');
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [removeTarget, setRemoveTarget] = useState<Collaborator | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  const { data: collaborators = [] } = useQuery({
    queryKey: ['collaborators', treeId],
    queryFn: () => collaborationApi.getCollaborators(treeId),
  });

  const { data: searchResults = [], isFetching: isSearching } = useQuery({
    queryKey: ['user-search', debouncedQuery],
    queryFn: () => usersApi.search(debouncedQuery, 10),
    enabled: debouncedQuery.length >= 2,
  });

  const collaboratorUserIds = useMemo(
    () => new Set(collaborators.map((c) => c.userId)),
    [collaborators],
  );

  const filteredResults = useMemo(
    () => searchResults.filter((u) => !collaboratorUserIds.has(u.id)),
    [searchResults, collaboratorUserIds],
  );

  const inviteMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      collaborationApi.invite(treeId, userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', treeId] });
      setSearchQuery('');
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      collaborationApi.updateRole(treeId, userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', treeId] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (userId: string) => collaborationApi.remove(treeId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', treeId] });
      setRemoveTarget(null);
    },
  });

  const handleInvite = useCallback(
    (user: UserSearchResult) => {
      inviteMutation.mutate({ userId: user.id, role: inviteRole });
    },
    [inviteMutation, inviteRole],
  );

  const handleRoleChange = useCallback(
    (userId: string, role: string) => {
      updateRoleMutation.mutate({ userId, role });
    },
    [updateRoleMutation],
  );

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h3>{t('collaborators', 'Collaborators')}</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            &times;
          </button>
        </div>

        {isOwner && (
          <div className={styles.inviteSection}>
            <div className={styles.inviteRow}>
              <input
                type="text"
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchUsers', 'Search by name or email...')}
              />
              <select
                className={styles.roleSelect}
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
              >
                <option value="viewer">{t('viewer', 'Viewer')}</option>
                <option value="editor">{t('editor', 'Editor')}</option>
              </select>
            </div>

            {debouncedQuery.length >= 2 && (
              <div className={styles.searchResults}>
                {isSearching ? (
                  <div className={styles.searchStatus}>
                    {t('loading', 'Loading...')}
                  </div>
                ) : filteredResults.length === 0 ? (
                  <div className={styles.searchStatus}>
                    {t('noUsersFound', 'No users found')}
                  </div>
                ) : (
                  filteredResults.map((user) => (
                    <div key={user.id} className={styles.searchItem}>
                      <div className={styles.userAvatar}>
                        {user.avatarUrl ? (
                          <img src={user.avatarUrl} alt={user.displayName} />
                        ) : (
                          <span>{user.displayName[0]?.toUpperCase()}</span>
                        )}
                      </div>
                      <div className={styles.userInfo}>
                        <span className={styles.userName}>{user.displayName}</span>
                        <span className={styles.userEmail}>{user.email}</span>
                      </div>
                      <button
                        className={styles.inviteBtn}
                        onClick={() => handleInvite(user)}
                        disabled={inviteMutation.isPending}
                      >
                        {t('inviteUser', 'Invite')}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        <div className={styles.collaboratorList}>
          {collaborators.length === 0 ? (
            <div className={styles.empty}>
              {t('noCollaborators', 'No collaborators yet')}
            </div>
          ) : (
            collaborators.map((collab) => (
              <div key={collab.id} className={styles.collaboratorItem}>
                <div className={styles.userAvatar}>
                  {collab.user.avatarUrl ? (
                    <img src={collab.user.avatarUrl} alt={collab.user.displayName} />
                  ) : (
                    <span>{collab.user.displayName[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div className={styles.userInfo}>
                  <span className={styles.userName}>{collab.user.displayName}</span>
                  <span className={styles.userEmail}>{collab.user.email}</span>
                </div>
                {isOwner ? (
                  <div className={styles.collaboratorActions}>
                    <select
                      className={styles.roleSelect}
                      value={collab.role}
                      onChange={(e) => handleRoleChange(collab.userId, e.target.value)}
                    >
                      <option value="viewer">{t('viewer', 'Viewer')}</option>
                      <option value="editor">{t('editor', 'Editor')}</option>
                    </select>
                    <button
                      className={styles.removeBtn}
                      onClick={() => setRemoveTarget(collab)}
                      title={t('removeCollaborator', 'Remove')}
                    >
                      &times;
                    </button>
                  </div>
                ) : (
                  <span className={styles.roleBadge}>{collab.role}</span>
                )}
              </div>
            ))
          )}
        </div>

        <ConfirmDialog
          open={!!removeTarget}
          title={t('removeCollaborator', 'Remove Collaborator')}
          message={
            removeTarget
              ? `${t('removeCollaboratorConfirm', 'Remove')} ${removeTarget.user.displayName}?`
              : ''
          }
          confirmLabel={t('removeCollaborator', 'Remove')}
          cancelLabel={t('cancel', 'Cancel')}
          variant="danger"
          onConfirm={() => {
            if (removeTarget) {
              removeMutation.mutate(removeTarget.userId);
            }
          }}
          onCancel={() => setRemoveTarget(null)}
        />
      </div>
    </div>
  );
}
