import { memo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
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

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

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
        >
          <span className={styles.labelText}>{getLabel()}</span>
          {selected && onDelete && (
            <button
              className={styles.deleteBtn}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(relation.id);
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
