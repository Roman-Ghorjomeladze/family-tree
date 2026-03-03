import { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PersonNode from './PersonNode';
import RelationEdge from './RelationEdge';
import { CanvasToolbar } from './CanvasToolbar';
import { AddPersonDialog } from './AddPersonDialog';
import { personsApi, type Person } from '@/services/personsApi';
import { relationsApi, type Relation } from '@/services/relationsApi';
import { getAutoLayout } from '../utils/autoLayout';
import styles from './FamilyTreeCanvas.module.css';

const nodeTypes = { person: PersonNode };
const edgeTypes = { relation: RelationEdge };

interface FamilyTreeCanvasInnerProps {
  treeId: string;
  selectedPersonId: string | null;
  onSelectPerson: (personId: string | null) => void;
}

function FamilyTreeCanvasInner({ treeId, selectedPersonId, onSelectPerson }: FamilyTreeCanvasInnerProps) {
  const queryClient = useQueryClient();
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const [showAddDialog, setShowAddDialog] = useState(false);

  const { data: persons = [] } = useQuery({
    queryKey: ['persons', treeId],
    queryFn: () => personsApi.getByTree(treeId),
  });

  const { data: relations = [] } = useQuery({
    queryKey: ['relations', treeId],
    queryFn: () => relationsApi.getByTree(treeId),
  });

  const initialNodes: Node[] = useMemo(
    () =>
      persons.map((person: Person) => ({
        id: person.id,
        type: 'person',
        position: { x: person.positionX, y: person.positionY },
        data: {
          person,
          isSelected: person.id === selectedPersonId,
          onSelect: onSelectPerson,
        },
      })),
    [persons, selectedPersonId, onSelectPerson],
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      relations.map((relation: Relation) => ({
        id: relation.id,
        source: relation.sourcePersonId,
        target: relation.targetPersonId,
        type: 'relation',
        data: {
          relation,
          onDelete: handleDeleteRelation,
        },
      })),
    [relations],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync nodes/edges when data changes
  useMemo(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);

  useMemo(() => {
    setEdges(initialEdges);
  }, [initialEdges, setEdges]);

  const createPersonMutation = useMutation({
    mutationFn: personsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons', treeId] });
    },
  });

  const updatePositionMutation = useMutation({
    mutationFn: ({ id, x, y }: { id: string; x: number; y: number }) =>
      personsApi.updatePosition(id, x, y),
  });

  const createRelationMutation = useMutation({
    mutationFn: relationsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relations', treeId] });
    },
  });

  const deleteRelationMutation = useMutation({
    mutationFn: relationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relations', treeId] });
    },
  });

  function handleDeleteRelation(relationId: string) {
    deleteRelationMutation.mutate(relationId);
  }

  const onNodeDragStop = useCallback(
    (_: unknown, node: Node) => {
      updatePositionMutation.mutate({
        id: node.id,
        x: node.position.x,
        y: node.position.y,
      });
    },
    [updatePositionMutation],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        createRelationMutation.mutate({
          treeId,
          sourcePersonId: connection.source,
          targetPersonId: connection.target,
          type: 'parent',
        });
      }
    },
    [treeId, createRelationMutation],
  );

  const onPaneClick = useCallback(() => {
    onSelectPerson(null);
  }, [onSelectPerson]);

  const handleAddPerson = useCallback(
    (data: { firstName: string; lastName?: string; gender?: string; birthDate?: string; isLiving?: boolean }) => {
      const lastNode = nodes[nodes.length - 1];
      const positionX = lastNode ? lastNode.position.x + 220 : 100;
      const positionY = lastNode ? lastNode.position.y : 100;

      createPersonMutation.mutate({
        treeId,
        ...data,
        positionX,
        positionY,
      });
    },
    [treeId, nodes, createPersonMutation],
  );

  const handleAutoLayout = useCallback(() => {
    const layoutedNodes = getAutoLayout(nodes, edges);
    setNodes(layoutedNodes);

    // Save positions
    layoutedNodes.forEach((node) => {
      updatePositionMutation.mutate({
        id: node.id,
        x: node.position.x,
        y: node.position.y,
      });
    });

    setTimeout(() => fitView({ padding: 0.2 }), 50);
  }, [nodes, edges, setNodes, fitView, updatePositionMutation]);

  return (
    <div className={styles.canvasContainer}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={onNodeDragStop}
        onConnect={onConnect}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        deleteKeyCode="Delete"
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={() => 'var(--color-primary)'}
          maskColor="var(--bg-secondary)"
          className={styles.minimap}
        />
      </ReactFlow>

      <CanvasToolbar
        onAddPerson={() => setShowAddDialog(true)}
        onAutoLayout={handleAutoLayout}
        onFitView={() => fitView({ padding: 0.2 })}
        onZoomIn={() => zoomIn()}
        onZoomOut={() => zoomOut()}
      />

      <AddPersonDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSubmit={handleAddPerson}
      />
    </div>
  );
}

interface FamilyTreeCanvasProps {
  treeId: string;
  selectedPersonId: string | null;
  onSelectPerson: (personId: string | null) => void;
}

export function FamilyTreeCanvas(props: FamilyTreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <FamilyTreeCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
