import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { Person } from '@/services/personsApi';
import styles from './PersonNode.module.css';

interface PersonNodeData extends Record<string, unknown> {
  person: Person;
  isSelected?: boolean;
  onSelect?: (personId: string) => void;
}

function PersonNode({ data }: NodeProps) {
  const { person, isSelected, onSelect } = data as PersonNodeData;

  const fullName = [person.firstName, person.lastName].filter(Boolean).join(' ');
  const dates = [person.birthDate, person.deathDate].filter(Boolean).join(' — ');
  const isDeceased = !person.isLiving;

  const genderClass = person.gender === 'male'
    ? styles.male
    : person.gender === 'female'
    ? styles.female
    : '';

  return (
    <div
      className={`${styles.personNode} ${genderClass} ${isSelected ? styles.selected : ''} ${isDeceased ? styles.deceased : ''}`}
      onClick={() => onSelect?.(person.id)}
    >
      {/* Parent-child handles (top/bottom) */}
      <Handle type="target" position={Position.Top} id="top" className={styles.handle} />
      <Handle type="source" position={Position.Bottom} id="bottom" className={styles.handle} />

      {/* Spouse handles (left/right) */}
      <Handle type="source" position={Position.Right} id="right" className={styles.handle} />
      <Handle type="target" position={Position.Left} id="left" className={styles.handle} />

      <div className={styles.avatar}>
        {person.profile?.profilePhotoUrl ? (
          <img src={person.profile.profilePhotoUrl} alt={fullName} />
        ) : (
          <span className={styles.initials}>
            {person.firstName[0]}{person.lastName?.[0] || ''}
          </span>
        )}
      </div>

      <div className={styles.info}>
        <div className={styles.name}>{fullName}</div>
        {person.maidenName && (
          <div className={styles.maiden}>({person.maidenName})</div>
        )}
        {dates && <div className={styles.dates}>{dates}</div>}
        {person.birthPlace && (
          <div className={styles.place}>{person.birthPlace}</div>
        )}
      </div>
    </div>
  );
}

export default memo(PersonNode);
