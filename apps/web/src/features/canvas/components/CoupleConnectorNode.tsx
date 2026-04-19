import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

/**
 * Invisible node placed at the midpoint of a spouse connection line.
 * Parent-child edges are routed through this node so that children
 * visually connect from the center between both parents.
 */
function CoupleConnectorNode(_props: NodeProps) {
  return (
    <div style={{ width: 2, height: 2 }}>
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        isConnectable={false}
        style={{
          background: 'transparent',
          border: 'none',
          width: 1,
          height: 1,
          minWidth: 0,
          minHeight: 0,
        }}
      />
    </div>
  );
}

export default memo(CoupleConnectorNode);
