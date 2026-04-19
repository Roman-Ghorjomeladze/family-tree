import { memo, useState } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getStraightPath,
  type EdgeProps,
} from '@xyflow/react';
import type { Relation } from '@/services/relationsApi';
import styles from './RelationEdge.module.css';

interface RelationEdgeData extends Record<string, unknown> {
  relation: Relation;
  onDelete?: (relationId: string) => void;
}

function RelationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps) {
  const { relation, onDelete } = (data || {}) as RelationEdgeData;
  const [showDelete, setShowDelete] = useState(false);

  const isSpouse = relation?.type === 'spouse';

  const [edgePath, labelX, labelY] = isSpouse
    ? getStraightPath({ sourceX, sourceY, targetX, targetY })
    : getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });

  const getEdgeColor = () => {
    switch (relation?.type) {
      case 'parent':
      case 'child':
        return 'var(--color-edge-parent)';
      case 'spouse':
        return 'var(--color-edge-spouse)';
      case 'sibling':
        return 'var(--color-edge-sibling)';
      default:
        return 'var(--color-border)';
    }
  };

  const getLabel = () => {
    if (!relation) return '';
    switch (relation.type) {
      case 'parent': return 'Parent';
      case 'child': return 'Child';
      case 'spouse': return relation.subType || 'Spouse';
      case 'sibling': return relation.subType || 'Sibling';
      default: return relation.type;
    }
  };

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: getEdgeColor(),
          strokeWidth: selected ? 3 : 2,
          strokeDasharray: relation?.type === 'spouse' ? 'none' : '5,5',
        }}
      />
      <EdgeLabelRenderer>
        <div
          className={`${styles.edgeLabel} ${selected ? styles.selected : ''}`}
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setShowDelete((s) => !s);
          }}
        >
          <span className={styles.labelText}>{getLabel()}</span>
          {showDelete && onDelete && (
            <button
              className={styles.deleteBtn}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(relation.id);
                setShowDelete(false);
              }}
            >
              ×
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export default memo(RelationEdge);
