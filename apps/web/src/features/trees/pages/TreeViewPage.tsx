import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { treesApi } from '@/services/treesApi';
import { useAuthStore } from '@/stores/authStore';
import { FamilyTreeCanvas } from '@/features/canvas/components/FamilyTreeCanvas';
import { PersonDetailPanel } from '@/features/canvas/components/PersonDetailPanel';
import { CollaboratorsPanel } from '@/features/trees/components/CollaboratorsPanel';
import styles from './TreeViewPage.module.css';

export function TreeViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('trees');
  const currentUser = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCollaborators, setShowCollaborators] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  const toggleFullscreen = useCallback(() => setIsFullscreen((v) => !v), []);

  // Escape key exits fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFullscreen]);

  const { data: tree, isLoading, error } = useQuery({
    queryKey: ['tree', id],
    queryFn: () => treesApi.getById(id!),
    enabled: !!id,
  });

  const updateTreeMutation = useMutation({
    mutationFn: (name: string) => treesApi.update(id!, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tree', id] });
      queryClient.invalidateQueries({ queryKey: ['trees'] });
      setIsEditingName(false);
    },
  });

  const handleStartEditName = () => {
    if (!isOwner || !tree) return;
    setEditName(tree.name);
    setIsEditingName(true);
    setTimeout(() => nameInputRef.current?.select(), 0);
  };

  const handleSaveName = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== tree?.name) {
      updateTreeMutation.mutate(trimmed);
    } else {
      setIsEditingName(false);
    }
  };

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveName();
    } else if (e.key === 'Escape') {
      setIsEditingName(false);
    }
  };

  if (isLoading) {
    return <div className={styles.loading}>{t('loading', 'Loading...')}</div>;
  }

  if (error || !tree || !id) {
    return (
      <div className={styles.error}>
        <p>{t('treeNotFound', 'Tree not found')}</p>
        <button onClick={() => navigate('/dashboard/trees')}>{t('backToTrees', 'Back to Trees')}</button>
      </div>
    );
  }

  const isOwner = currentUser?.id === tree.ownerId;

  return (
    <div className={`${styles.page} ${isFullscreen ? styles.fullscreen : ''}`}>
      {!isFullscreen && (
        <div className={styles.topBar}>
          <button className={styles.backBtn} onClick={() => navigate('/dashboard/trees')}>
            &#8592; {t('back', 'Back')}
          </button>
          {isEditingName ? (
            <input
              ref={nameInputRef}
              className={styles.treeNameInput}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={handleNameKeyDown}
              onBlur={handleSaveName}
              maxLength={200}
              autoFocus
            />
          ) : (
            <h2
              className={`${styles.treeName} ${isOwner ? styles.treeNameEditable : ''}`}
              onClick={handleStartEditName}
              title={isOwner ? t('clickToEdit', 'Click to edit') : undefined}
            >
              {tree.name}
            </h2>
          )}
          <div className={styles.treeInfo}>
            <span className={styles.personCount}>
              {tree.personCount} {t('persons', 'persons')}
            </span>
            <button
              className={styles.collabBtn}
              onClick={() => setShowCollaborators(true)}
              title={t('collaborators', 'Collaborators')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className={styles.content}>
        <div className={styles.canvasWrapper}>
          <FamilyTreeCanvas
            key={id}
            treeId={id}
            selectedPersonId={selectedPersonId}
            onSelectPerson={setSelectedPersonId}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
          />
        </div>

        {selectedPersonId && !isFullscreen && (
          <PersonDetailPanel
            personId={selectedPersonId}
            treeId={id}
            onClose={() => setSelectedPersonId(null)}
            onDelete={() => setSelectedPersonId(null)}
          />
        )}
      </div>

      {showCollaborators && (
        <CollaboratorsPanel
          treeId={id}
          isOwner={isOwner}
          onClose={() => setShowCollaborators(false)}
        />
      )}
    </div>
  );
}
