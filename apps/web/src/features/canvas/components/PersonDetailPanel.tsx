import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MDEditor from '@uiw/react-md-editor';
import rehypeSanitize from 'rehype-sanitize';
import { personsApi, type Person, type PersonFact, type CreatePersonPayload } from '@/services/personsApi';
import { relationsApi, type Relation } from '@/services/relationsApi';
import { SearchSelect, type SearchSelectResult } from '@/components/common/SearchSelect';
import styles from './PersonDetailPanel.module.css';

interface PersonDetailPanelProps {
  personId: string;
  treeId: string;
  onClose: () => void;
  onDelete: (personId: string) => void;
  fullPage?: boolean;
  readOnly?: boolean;
}

export function PersonDetailPanel({ personId, treeId, onClose, onDelete, fullPage, readOnly }: PersonDetailPanelProps) {
  const { t } = useTranslation('trees');
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [newFactTitle, setNewFactTitle] = useState('');
  const [newFactContent, setNewFactContent] = useState('');
  const [showAddFact, setShowAddFact] = useState(false);
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [partnerForm, setPartnerForm] = useState({ targetPersonId: '', marriageDate: '', marriagePlace: '' });

  const { data: person } = useQuery({
    queryKey: ['person', personId],
    queryFn: () => personsApi.getById(personId),
  });

  const { data: facts = [] } = useQuery({
    queryKey: ['facts', personId],
    queryFn: () => personsApi.getFacts(personId),
  });

  const { data: relations = [] } = useQuery({
    queryKey: ['relations', treeId],
    queryFn: () => relationsApi.getByTree(treeId),
  });

  const { data: persons = [] } = useQuery({
    queryKey: ['persons', treeId],
    queryFn: () => personsApi.getByTree(treeId),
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

  const duplicatePersonMutation = useMutation({
    mutationFn: (payload: CreatePersonPayload) => personsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons', treeId] });
    },
  });

  const createPartnerMutation = useMutation({
    mutationFn: (data: { targetPersonId: string; marriageDate?: string; marriagePlace?: string }) =>
      relationsApi.create({
        treeId,
        sourcePersonId: personId,
        targetPersonId: data.targetPersonId,
        type: 'spouse',
        marriageDate: data.marriageDate || undefined,
        marriagePlace: data.marriagePlace || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relations', treeId] });
      setPartnerForm({ targetPersonId: '', marriageDate: '', marriagePlace: '' });
      setShowAddPartner(false);
    },
  });

  const deletePartnerMutation = useMutation({
    mutationFn: relationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relations', treeId] });
    },
  });

  const spouseRelations = useMemo(
    () => relations.filter((r: Relation) => r.type === 'spouse' && (r.sourcePersonId === personId || r.targetPersonId === personId)),
    [relations, personId],
  );

  const partners = useMemo(
    () =>
      spouseRelations.map((rel: Relation) => {
        const partnerId = rel.sourcePersonId === personId ? rel.targetPersonId : rel.sourcePersonId;
        const partnerPerson = persons.find((p: Person) => p.id === partnerId);
        return { relation: rel, person: partnerPerson };
      }),
    [spouseRelations, persons, personId],
  );

  const existingPartnerIds = useMemo(
    () => new Set(partners.map((p) => p.person?.id).filter(Boolean)),
    [partners],
  );

  const handlePartnerSearch = useCallback(
    async (query: string, page: number): Promise<SearchSelectResult> => {
      const result = await personsApi.searchByTree(treeId, query, page, 20);
      const filtered = result.items.filter(
        (p) => p.id !== personId && !existingPartnerIds.has(p.id),
      );
      return {
        items: filtered.map((p) => ({
          value: p.id,
          label: [p.firstName, p.lastName].filter(Boolean).join(' '),
        })),
        meta: result.meta,
      };
    },
    [treeId, personId, existingPartnerIds],
  );

  if (!person) return null;

  const fullName = [person.firstName, person.lastName].filter(Boolean).join(' ');

  const handleStartEdit = () => {
    setEditForm({
      firstName: person.firstName || '',
      lastName: person.lastName || '',
      maidenName: person.maidenName || '',
      gender: person.gender || '',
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

  const handleDuplicate = () => {
    if (!person) return;
    const payload: CreatePersonPayload = {
      treeId,
      firstName: person.firstName,
      lastName: person.lastName,
      maidenName: person.maidenName,
      gender: person.gender,
      birthDate: person.birthDate,
      deathDate: person.deathDate,
      birthPlace: person.birthPlace,
      deathPlace: person.deathPlace,
      isLiving: person.isLiving,
      biography: person.profile?.biography,
      positionX: person.positionX + 250,
      positionY: person.positionY,
    };
    duplicatePersonMutation.mutate(payload);
  };

  const mdEditorHeight = fullPage ? 400 : 200;

  return (
    <div className={`${styles.panel} ${fullPage ? styles.fullPagePanel : ''}`}>
      <div className={styles.header}>
        <h3 className={styles.name}>{fullName}</h3>
        <div className={styles.headerActions}>
          {!isEditing && !readOnly && (
            <>
              <button className={styles.iconBtn} onClick={handleDuplicate} title={t('duplicatePerson', 'Duplicate')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </button>
              <button className={styles.iconBtn} onClick={handleStartEdit} title={t('edit', 'Edit')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              {!fullPage && (
                <Link
                  to={`/dashboard/trees/${treeId}/person/${personId}`}
                  className={styles.iconBtn}
                  title={t('openFullPage', 'Open Full Page')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </Link>
              )}
            </>
          )}
          {fullPage ? (
            <button className={styles.backBtn} onClick={onClose}>
              &#8592; {t('backToTree', 'Back to Tree')}
            </button>
          ) : (
            <button className={styles.closeBtn} onClick={onClose}>&times;</button>
          )}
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
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label>{t('maidenName', 'Maiden Name')}</label>
              <input value={editForm.maidenName || ''} onChange={(e) => setEditForm({ ...editForm, maidenName: e.target.value })} />
            </div>
            <div className={styles.formField}>
              <label>{t('gender', 'Gender')}</label>
              <select
                value={editForm.gender || ''}
                onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                className={styles.select}
              >
                <option value="">{t('selectGender', 'Select...')}</option>
                <option value="male">{t('male', 'Male')}</option>
                <option value="female">{t('female', 'Female')}</option>
                <option value="other">{t('other', 'Other')}</option>
              </select>
            </div>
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
                height={mdEditorHeight}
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
          {person.gender && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>{t('gender', 'Gender')}:</span>
              <span>{t(person.gender, person.gender)}</span>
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
                <MDEditor.Markdown source={person.profile.biography} rehypePlugins={[rehypeSanitize]} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Partners Section */}
      <div className={styles.partnersSection}>
        <div className={styles.partnersHeader}>
          <h4>{partners.length > 1 ? t('partners', 'Partners') : t('partner', 'Partner')}</h4>
          {!readOnly && (
            <button className={styles.addPartnerBtn} onClick={() => setShowAddPartner(true)}>
              + {t('addPartner', 'Add Partner')}
            </button>
          )}
        </div>

        {partners.map(({ relation, person: partnerPerson }) => (
          <div key={relation.id} className={styles.partnerCard}>
            <div className={styles.partnerInfo}>
              <strong>{partnerPerson ? [partnerPerson.firstName, partnerPerson.lastName].filter(Boolean).join(' ') : '—'}</strong>
              {(relation.marriageDate || relation.marriagePlace) && (
                <div className={styles.partnerMeta}>
                  {relation.marriageDate && <span>{t('marriageDate', 'Married')}: {relation.marriageDate}</span>}
                  {relation.marriagePlace && <span>{t('marriagePlace', 'Place')}: {relation.marriagePlace}</span>}
                </div>
              )}
            </div>
            {!readOnly && (
              <button
                className={styles.removePartnerBtn}
                onClick={() => {
                  if (window.confirm(t('confirmRemovePartner', 'Remove this partner relationship?'))) {
                    deletePartnerMutation.mutate(relation.id);
                  }
                }}
              >
                {t('removePartner', 'Remove')}
              </button>
            )}
          </div>
        ))}

        {showAddPartner && (
          <div className={styles.addPartnerForm}>
            <div className={styles.formField}>
              <label>{t('selectPerson', 'Select person...')}</label>
              <SearchSelect
                value={partnerForm.targetPersonId}
                onChange={(value) => setPartnerForm({ ...partnerForm, targetPersonId: value })}
                onSearch={handlePartnerSearch}
                placeholder={t('searchPerson', 'Search by name...')}
                noResultsText={t('noPersonsFound', 'No persons found')}
                loadMoreText={t('loadMore', 'Load more')}
              />
            </div>
            <div className={styles.formRow}>
              <div className={styles.formField}>
                <label>{t('marriageDate', 'Marriage Date')}</label>
                <input
                  type="date"
                  value={partnerForm.marriageDate}
                  onChange={(e) => setPartnerForm({ ...partnerForm, marriageDate: e.target.value })}
                />
              </div>
              <div className={styles.formField}>
                <label>{t('marriagePlace', 'Marriage Place')}</label>
                <input
                  value={partnerForm.marriagePlace}
                  onChange={(e) => setPartnerForm({ ...partnerForm, marriagePlace: e.target.value })}
                />
              </div>
            </div>
            <div className={styles.formActions}>
              <button className={styles.cancelBtn} onClick={() => { setShowAddPartner(false); setPartnerForm({ targetPersonId: '', marriageDate: '', marriagePlace: '' }); }}>
                {t('cancel', 'Cancel')}
              </button>
              <button
                className={styles.saveBtn}
                onClick={() => createPartnerMutation.mutate(partnerForm)}
                disabled={!partnerForm.targetPersonId}
              >
                {t('add', 'Add')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Facts Section */}
      <div className={styles.factsSection}>
        <div className={styles.factsHeader}>
          <h4>{t('facts', 'Facts')}</h4>
          {!readOnly && (
            <button className={styles.addFactBtn} onClick={() => setShowAddFact(true)}>
              + {t('addFact', 'Add Fact')}
            </button>
          )}
        </div>

        {facts.map((fact: PersonFact) => (
          <FactCard
            key={fact.id}
            fact={fact}
            onUpdate={readOnly ? undefined : (data) => updateFactMutation.mutate({ factId: fact.id, data })}
            onDelete={readOnly ? undefined : () => deleteFactMutation.mutate(fact.id)}
            readOnly={readOnly}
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

      {!readOnly && (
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
      )}
    </div>
  );
}

function FactCard({
  fact,
  onUpdate,
  onDelete,
  readOnly,
}: {
  fact: PersonFact;
  onUpdate?: (data: Record<string, string | number>) => void;
  onDelete?: () => void;
  readOnly?: boolean;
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
          <button onClick={() => { onUpdate?.({ title, content }); setIsEditing(false); }}>Save</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.factCard}>
      <div className={styles.factHeader}>
        <strong>{fact.title}</strong>
        {!readOnly && (
          <div className={styles.factActions}>
            <button onClick={() => setIsEditing(true)}>Edit</button>
            <button onClick={onDelete}>Delete</button>
          </div>
        )}
      </div>
      <div data-color-mode="auto">
        <MDEditor.Markdown source={fact.content} rehypePlugins={[rehypeSanitize]} />
      </div>
    </div>
  );
}
