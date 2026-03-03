import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MDEditor from '@uiw/react-md-editor';
import { personsApi, type Person, type PersonFact } from '@/services/personsApi';
import styles from './PersonDetailPanel.module.css';

interface PersonDetailPanelProps {
  personId: string;
  treeId: string;
  onClose: () => void;
  onDelete: (personId: string) => void;
}

export function PersonDetailPanel({ personId, treeId, onClose, onDelete }: PersonDetailPanelProps) {
  const { t } = useTranslation('trees');
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [newFactTitle, setNewFactTitle] = useState('');
  const [newFactContent, setNewFactContent] = useState('');
  const [showAddFact, setShowAddFact] = useState(false);

  const { data: person } = useQuery({
    queryKey: ['person', personId],
    queryFn: () => personsApi.getById(personId),
  });

  const { data: facts = [] } = useQuery({
    queryKey: ['facts', personId],
    queryFn: () => personsApi.getFacts(personId),
  });

  const updatePersonMutation = useMutation({
    mutationFn: (data: Record<string, string | boolean | undefined>) =>
      personsApi.update(personId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['person', personId] });
      queryClient.invalidateQueries({ queryKey: ['persons', treeId] });
      setIsEditing(false);
    },
  });

  const createFactMutation = useMutation({
    mutationFn: (data: { title: string; content: string }) =>
      personsApi.createFact(personId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facts', personId] });
      setNewFactTitle('');
      setNewFactContent('');
      setShowAddFact(false);
    },
  });

  const updateFactMutation = useMutation({
    mutationFn: ({ factId, data }: { factId: string; data: Record<string, string | number> }) =>
      personsApi.updateFact(factId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facts', personId] });
    },
  });

  const deleteFactMutation = useMutation({
    mutationFn: personsApi.deleteFact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facts', personId] });
    },
  });

  const deletePersonMutation = useMutation({
    mutationFn: () => personsApi.delete(personId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons', treeId] });
      onDelete(personId);
    },
  });

  if (!person) return null;

  const fullName = [person.firstName, person.lastName].filter(Boolean).join(' ');

  const handleStartEdit = () => {
    setEditForm({
      firstName: person.firstName || '',
      lastName: person.lastName || '',
      maidenName: person.maidenName || '',
      birthDate: person.birthDate || '',
      deathDate: person.deathDate || '',
      birthPlace: person.birthPlace || '',
      deathPlace: person.deathPlace || '',
      biography: person.profile?.biography || '',
      occupation: person.profile?.occupation || '',
      nationality: person.profile?.nationality || '',
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updatePersonMutation.mutate(editForm);
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.name}>{fullName}</h3>
        <div className={styles.headerActions}>
          {!isEditing && (
            <button className={styles.editBtn} onClick={handleStartEdit}>
              {t('edit', 'Edit')}
            </button>
          )}
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>
      </div>

      {isEditing ? (
        <div className={styles.editForm}>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label>{t('firstName', 'First Name')}</label>
              <input value={editForm.firstName || ''} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} />
            </div>
            <div className={styles.formField}>
              <label>{t('lastName', 'Last Name')}</label>
              <input value={editForm.lastName || ''} onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })} />
            </div>
          </div>
          <div className={styles.formField}>
            <label>{t('maidenName', 'Maiden Name')}</label>
            <input value={editForm.maidenName || ''} onChange={(e) => setEditForm({ ...editForm, maidenName: e.target.value })} />
          </div>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label>{t('birthDate', 'Birth Date')}</label>
              <input type="date" value={editForm.birthDate || ''} onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })} />
            </div>
            <div className={styles.formField}>
              <label>{t('deathDate', 'Death Date')}</label>
              <input type="date" value={editForm.deathDate || ''} onChange={(e) => setEditForm({ ...editForm, deathDate: e.target.value })} />
            </div>
          </div>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label>{t('birthPlace', 'Birth Place')}</label>
              <input value={editForm.birthPlace || ''} onChange={(e) => setEditForm({ ...editForm, birthPlace: e.target.value })} />
            </div>
            <div className={styles.formField}>
              <label>{t('deathPlace', 'Death Place')}</label>
              <input value={editForm.deathPlace || ''} onChange={(e) => setEditForm({ ...editForm, deathPlace: e.target.value })} />
            </div>
          </div>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label>{t('occupation', 'Occupation')}</label>
              <input value={editForm.occupation || ''} onChange={(e) => setEditForm({ ...editForm, occupation: e.target.value })} />
            </div>
            <div className={styles.formField}>
              <label>{t('nationality', 'Nationality')}</label>
              <input value={editForm.nationality || ''} onChange={(e) => setEditForm({ ...editForm, nationality: e.target.value })} />
            </div>
          </div>
          <div className={styles.formField}>
            <label>{t('biography', 'Biography')}</label>
            <div data-color-mode="auto">
              <MDEditor
                value={editForm.biography || ''}
                onChange={(val) => setEditForm({ ...editForm, biography: val || '' })}
                height={200}
                preview="live"
              />
            </div>
          </div>
          <div className={styles.formActions}>
            <button className={styles.cancelBtn} onClick={() => setIsEditing(false)}>
              {t('cancel', 'Cancel')}
            </button>
            <button className={styles.saveBtn} onClick={handleSave}>
              {t('save', 'Save')}
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.details}>
          {person.maidenName && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>{t('maidenName', 'Maiden Name')}:</span>
              <span>{person.maidenName}</span>
            </div>
          )}
          {person.birthDate && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>{t('birthDate', 'Born')}:</span>
              <span>{person.birthDate} {person.birthPlace ? `— ${person.birthPlace}` : ''}</span>
            </div>
          )}
          {person.deathDate && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>{t('deathDate', 'Died')}:</span>
              <span>{person.deathDate} {person.deathPlace ? `— ${person.deathPlace}` : ''}</span>
            </div>
          )}
          {person.profile?.occupation && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>{t('occupation', 'Occupation')}:</span>
              <span>{person.profile.occupation}</span>
            </div>
          )}
          {person.profile?.biography && (
            <div className={styles.biography}>
              <h4>{t('biography', 'Biography')}</h4>
              <div data-color-mode="auto">
                <MDEditor.Markdown source={person.profile.biography} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Facts Section */}
      <div className={styles.factsSection}>
        <div className={styles.factsHeader}>
          <h4>{t('facts', 'Facts')}</h4>
          <button className={styles.addFactBtn} onClick={() => setShowAddFact(true)}>
            + {t('addFact', 'Add Fact')}
          </button>
        </div>

        {facts.map((fact: PersonFact) => (
          <FactCard
            key={fact.id}
            fact={fact}
            onUpdate={(data) => updateFactMutation.mutate({ factId: fact.id, data })}
            onDelete={() => deleteFactMutation.mutate(fact.id)}
          />
        ))}

        {showAddFact && (
          <div className={styles.addFactForm}>
            <input
              placeholder={t('factTitle', 'Fact title')}
              value={newFactTitle}
              onChange={(e) => setNewFactTitle(e.target.value)}
            />
            <div data-color-mode="auto">
              <MDEditor
                value={newFactContent}
                onChange={(val) => setNewFactContent(val || '')}
                height={150}
                preview="live"
              />
            </div>
            <div className={styles.formActions}>
              <button className={styles.cancelBtn} onClick={() => setShowAddFact(false)}>
                {t('cancel', 'Cancel')}
              </button>
              <button
                className={styles.saveBtn}
                onClick={() => createFactMutation.mutate({ title: newFactTitle, content: newFactContent })}
                disabled={!newFactTitle.trim() || !newFactContent.trim()}
              >
                {t('save', 'Save')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.dangerZone}>
        <button
          className={styles.deleteBtn}
          onClick={() => {
            if (window.confirm(t('confirmDeletePerson', 'Delete this person?'))) {
              deletePersonMutation.mutate();
            }
          }}
        >
          {t('deletePerson', 'Delete Person')}
        </button>
      </div>
    </div>
  );
}

function FactCard({
  fact,
  onUpdate,
  onDelete,
}: {
  fact: PersonFact;
  onUpdate: (data: Record<string, string | number>) => void;
  onDelete: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(fact.title);
  const [content, setContent] = useState(fact.content);

  if (isEditing) {
    return (
      <div className={styles.factCard}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <div data-color-mode="auto">
          <MDEditor
            value={content}
            onChange={(val) => setContent(val || '')}
            height={120}
            preview="live"
          />
        </div>
        <div className={styles.factActions}>
          <button onClick={() => setIsEditing(false)}>Cancel</button>
          <button onClick={() => { onUpdate({ title, content }); setIsEditing(false); }}>Save</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.factCard}>
      <div className={styles.factHeader}>
        <strong>{fact.title}</strong>
        <div className={styles.factActions}>
          <button onClick={() => setIsEditing(true)}>Edit</button>
          <button onClick={onDelete}>Delete</button>
        </div>
      </div>
      <div data-color-mode="auto">
        <MDEditor.Markdown source={fact.content} />
      </div>
    </div>
  );
}
