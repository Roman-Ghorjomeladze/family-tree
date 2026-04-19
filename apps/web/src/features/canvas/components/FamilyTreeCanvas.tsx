import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
  type Connection,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PersonNode from './PersonNode';
import RelationEdge from './RelationEdge';
import CoupleConnectorNode from './CoupleConnectorNode';
import { CanvasToolbar } from './CanvasToolbar';
import { AddPersonDialog } from './AddPersonDialog';
import { personsApi, type Person } from '@/services/personsApi';
import { relationsApi, type Relation } from '@/services/relationsApi';
import { getAutoLayout, NODE_WIDTH, NODE_HEIGHT, getCoupleConnectorPosition } from '../utils/autoLayout';
import styles from './FamilyTreeCanvas.module.css';

const nodeTypes = { person: PersonNode, coupleConnector: CoupleConnectorNode };
const edgeTypes = { relation: RelationEdge };

// Stable empty arrays to prevent new references on every render while queries load
const EMPTY_PERSONS: Person[] = [];
const EMPTY_RELATIONS: Relation[] = [];

interface FamilyTreeCanvasInnerProps {
  treeId: string;
  selectedPersonId: string | null;
  onSelectPerson: (personId: string | null) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  readOnly?: boolean;
}

function FamilyTreeCanvasInner({ treeId, selectedPersonId, onSelectPerson, isFullscreen, onToggleFullscreen, readOnly }: FamilyTreeCanvasInnerProps) {
  const queryClient = useQueryClient();
  const { fitView, zoomIn, zoomOut, setNodes, setEdges, getNodes, getEdges } = useReactFlow();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const initialFitDoneRef = useRef(false);

  // Keep stable references for callbacks used in node/edge data
  const onSelectPersonRef = useRef(onSelectPerson);
  onSelectPersonRef.current = onSelectPerson;
  const selectedPersonIdRef = useRef(selectedPersonId);
  selectedPersonIdRef.current = selectedPersonId;

  const { data: persons = EMPTY_PERSONS } = useQuery({
    queryKey: ['persons', treeId],
    queryFn: () => personsApi.getByTree(treeId),
  });

  const { data: relations = EMPTY_RELATIONS } = useQuery({
    queryKey: ['relations', treeId],
    queryFn: () => relationsApi.getByTree(treeId),
  });

  const deleteRelationMutation = useMutation({
    mutationFn: relationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relations', treeId] });
    },
  });

  const handleDeleteRelation = useCallback(
    (relationId: string) => {
      deleteRelationMutation.mutate(relationId);
    },
    [deleteRelationMutation],
  );

  // Compute spouse pair info from relations (supports multiple spouses per person)
  const spouseInfo = useMemo(() => {
    const spouseRels = relations.filter((r) => r.type === 'spouse');
    // First couple per person — used for parent-child edge routing
    const personToCouple = new Map<string, string>();
    // All couples per person — used for drag updates
    const personToCouples = new Map<string, string[]>();
    const couples: { coupleId: string; p1: string; p2: string }[] = [];
    const seenCouples = new Set<string>();

    spouseRels.forEach((rel) => {
      const ids = [rel.sourcePersonId, rel.targetPersonId].sort();
      const coupleId = `couple-${ids[0]}-${ids[1]}`;

      // Deduplicate in case of duplicate spouse relations
      if (seenCouples.has(coupleId)) return;
      seenCouples.add(coupleId);

      couples.push({ coupleId, p1: ids[0], p2: ids[1] });

      // Store first couple per person for parent-child routing
      if (!personToCouple.has(rel.sourcePersonId)) {
        personToCouple.set(rel.sourcePersonId, coupleId);
      }
      if (!personToCouple.has(rel.targetPersonId)) {
        personToCouple.set(rel.targetPersonId, coupleId);
      }

      // Store all couples per person for drag updates
      for (const pid of [rel.sourcePersonId, rel.targetPersonId]) {
        const arr = personToCouples.get(pid) || [];
        arr.push(coupleId);
        personToCouples.set(pid, arr);
      }
    });

    return { personToCouple, personToCouples, couples };
  }, [relations]);

  const spouseInfoRef = useRef(spouseInfo);
  spouseInfoRef.current = spouseInfo;

  // Track when ReactFlow is fully initialized (has viewport dimensions)
  const [rfReady, setRfReady] = useState(false);
  const onRfInit = useCallback(() => setRfReady(true), []);

  // Sync nodes from server data (persons + couple connector nodes)
  useEffect(() => {
    // Person nodes
    const personNodes: Node[] = persons.map((person: Person) => ({
      id: person.id,
      type: 'person' as const,
      position: { x: person.positionX, y: person.positionY },
      data: {
        person,
        isSelected: person.id === selectedPersonIdRef.current,
        onSelect: (id: string | null) => onSelectPersonRef.current(id),
      },
    }));

    // Couple connector nodes at the midpoint of each spouse pair
    const personMap = new Map(persons.map((p) => [p.id, p]));
    const coupleNodes: Node[] = spouseInfo.couples
      .map(({ coupleId, p1, p2 }) => {
        const person1 = personMap.get(p1);
        const person2 = personMap.get(p2);
        if (!person1 || !person2) return null;

        const pos = getCoupleConnectorPosition(
          { x: person1.positionX, y: person1.positionY },
          { x: person2.positionX, y: person2.positionY },
        );

        return {
          id: coupleId,
          type: 'coupleConnector' as const,
          position: pos,
          draggable: false,
          selectable: false,
          focusable: false,
          data: { person1Id: p1, person2Id: p2 },
        } as Node;
      })
      .filter((n): n is Node => n !== null);

    setNodes([...personNodes, ...coupleNodes]);
  }, [persons, spouseInfo, setNodes]);

  // Fit view once after both ReactFlow is ready and real data has loaded
  useEffect(() => {
    if (rfReady && persons.length > 0 && !initialFitDoneRef.current) {
      initialFitDoneRef.current = true;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          fitView({ padding: 0.2 });
        });
      });
    }
  }, [rfReady, persons, fitView]);

  // Update selection without rebuilding nodes
  useEffect(() => {
    setNodes((nodes) =>
      nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isSelected: node.id === selectedPersonId,
        },
      })),
    );
  }, [selectedPersonId, setNodes]);

  // Sync edges from server data — redirect parent-child edges through couple connectors
  const handleDeleteRelationRef = useRef(handleDeleteRelation);
  handleDeleteRelationRef.current = handleDeleteRelation;
  const readOnlyRef = useRef(readOnly);
  readOnlyRef.current = readOnly;

  useEffect(() => {
    const { personToCouple } = spouseInfoRef.current;
    const coupleChildEdges = new Set<string>(); // dedup couple→child edges
    const deleteHandler = readOnlyRef.current ? undefined : (id: string) => handleDeleteRelationRef.current(id);

    const edges = relations
      .map((relation: Relation) => {
        const isSpouse = relation.type === 'spouse';

        if (isSpouse) {
          return {
            id: relation.id,
            source: relation.sourcePersonId,
            target: relation.targetPersonId,
            sourceHandle: 'right',
            targetHandle: 'left',
            type: 'relation' as const,
            data: {
              relation,
              onDelete: deleteHandler,
            },
          };
        }

        // For parent-child edges, redirect source to couple connector if the parent has a spouse
        if (relation.type === 'parent') {
          const coupleId = personToCouple.get(relation.sourcePersonId);
          if (coupleId) {
            // Deduplicate: only one edge per couple→child pair
            const dedupKey = `${coupleId}->${relation.targetPersonId}`;
            if (coupleChildEdges.has(dedupKey)) {
              return null;
            }
            coupleChildEdges.add(dedupKey);

            return {
              id: relation.id,
              source: coupleId,
              target: relation.targetPersonId,
              sourceHandle: 'bottom',
              targetHandle: 'top',
              type: 'relation' as const,
              data: {
                relation,
                onDelete: deleteHandler,
              },
            };
          }
        }

        // Default: direct edge from source to target
        return {
          id: relation.id,
          source: relation.sourcePersonId,
          target: relation.targetPersonId,
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'relation' as const,
          data: {
            relation,
            onDelete: deleteHandler,
          },
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    setEdges(edges);
  }, [relations, setEdges]);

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

  // Update couple connector positions in real-time during drag (handles multiple spouses)
  const onNodeDrag = useCallback(
    (_event: React.MouseEvent, draggedNode: Node) => {
      if (draggedNode.type === 'coupleConnector') return;

      const coupleIds = spouseInfoRef.current.personToCouples.get(draggedNode.id);
      if (!coupleIds || coupleIds.length === 0) return;

      const allNodes = getNodes();
      const updates = new Map<string, { x: number; y: number }>();

      for (const coupleId of coupleIds) {
        const couple = spouseInfoRef.current.couples.find((c) => c.coupleId === coupleId);
        if (!couple) continue;

        const spouseId = couple.p1 === draggedNode.id ? couple.p2 : couple.p1;
        const spouseNode = allNodes.find((n) => n.id === spouseId);
        if (!spouseNode) continue;

        updates.set(coupleId, getCoupleConnectorPosition(draggedNode.position, spouseNode.position));
      }

      if (updates.size > 0) {
        setNodes((nodes) =>
          nodes.map((n) => {
            const newPos = updates.get(n.id);
            return newPos ? { ...n, position: newPos } : n;
          }),
        );
      }
    },
    [getNodes, setNodes],
  );

  const onNodeDragStop = useCallback(
    (_: unknown, _node: Node, nodes: Node[]) => {
      // Save positions for person nodes only (not couple connectors)
      nodes
        .filter((n) => n.type !== 'coupleConnector')
        .forEach((n) => {
          updatePositionMutation.mutate({
            id: n.id,
            x: n.position.x,
            y: n.position.y,
          });
        });
    },
    [updatePositionMutation],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        // Ignore connections involving couple connector nodes
        if (connection.source.startsWith('couple-') || connection.target.startsWith('couple-')) return;

        // Determine relation type from the handles used
        const isSpouseConnection =
          connection.sourceHandle === 'right' || connection.sourceHandle === 'left' ||
          connection.targetHandle === 'right' || connection.targetHandle === 'left';

        if (!isSpouseConnection) {
          // Blood-line enforcement: prevent parent-child connections for non-blood-line persons.
          // A "non-blood-line" person has spouse relations but no parent/child relations
          // (they were brought into the tree only through marriage).
          const isNonBloodLine = (personId: string) => {
            const hasSpouseRel = relations.some(
              (r) => r.type === 'spouse' && (r.sourcePersonId === personId || r.targetPersonId === personId),
            );
            const hasParentChildRel = relations.some(
              (r) =>
                (r.type === 'parent' || r.type === 'child') &&
                (r.sourcePersonId === personId || r.targetPersonId === personId),
            );
            return hasSpouseRel && !hasParentChildRel;
          };

          if (isNonBloodLine(connection.source) || isNonBloodLine(connection.target)) {
            return;
          }
        }

        createRelationMutation.mutate({
          treeId,
          sourcePersonId: connection.source,
          targetPersonId: connection.target,
          type: isSpouseConnection ? 'spouse' : 'parent',
        });
      }
    },
    [treeId, createRelationMutation, relations],
  );

  const onPaneClick = useCallback(() => {
    onSelectPerson(null);
  }, [onSelectPerson]);

  const handleAddPerson = useCallback(
    (data: { firstName: string; lastName?: string; gender?: string; birthDate?: string; isLiving?: boolean }) => {
      const currentNodes = getNodes();
      const personNodes = currentNodes.filter((n) => n.type !== 'coupleConnector');
      const lastNode = personNodes[personNodes.length - 1];
      const positionX = lastNode ? lastNode.position.x + 220 : 100;
      const positionY = lastNode ? lastNode.position.y : 100;

      createPersonMutation.mutate({
        treeId,
        ...data,
        positionX,
        positionY,
      });
    },
    [treeId, getNodes, createPersonMutation],
  );

  const handleAutoLayout = useCallback(() => {
    const currentNodes = getNodes();
    const currentEdges = getEdges();
    const layoutedNodes = getAutoLayout(currentNodes, currentEdges);
    setNodes(layoutedNodes);

    // Save positions for person nodes only (not couple connectors)
    layoutedNodes
      .filter((node) => node.type !== 'coupleConnector')
      .forEach((node) => {
        updatePositionMutation.mutate({
          id: node.id,
          x: node.position.x,
          y: node.position.y,
        });
      });

    setTimeout(() => fitView({ padding: 0.2 }), 50);
  }, [getNodes, getEdges, setNodes, fitView, updatePositionMutation]);

  return (
    <div className={styles.canvasContainer}>
      <ReactFlow
        defaultNodes={[]}
        defaultEdges={[]}
        onInit={onRfInit}
        onNodeDrag={readOnly ? undefined : onNodeDrag}
        onNodeDragStop={readOnly ? undefined : onNodeDragStop}
        onConnect={readOnly ? undefined : onConnect}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={!readOnly}
        nodesConnectable={!readOnly}
        selectNodesOnDrag={false}
        minZoom={0.1}
        maxZoom={2}
        deleteKeyCode={readOnly ? null : 'Delete'}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={(node) => node.type === 'coupleConnector' ? 'transparent' : 'var(--color-primary)'}
          maskColor="var(--bg-secondary)"
          className={styles.minimap}
        />
      </ReactFlow>

      {!readOnly && (
        <CanvasToolbar
          onAddPerson={() => setShowAddDialog(true)}
          onAutoLayout={handleAutoLayout}
          onFitView={() => fitView({ padding: 0.2 })}
          onZoomIn={() => zoomIn()}
          onZoomOut={() => zoomOut()}
          isFullscreen={isFullscreen}
          onToggleFullscreen={onToggleFullscreen}
        />
      )}

      {!readOnly && (
        <AddPersonDialog
          open={showAddDialog}
          onClose={() => setShowAddDialog(false)}
          onSubmit={handleAddPerson}
        />
      )}
    </div>
  );
}

interface FamilyTreeCanvasProps {
  treeId: string;
  selectedPersonId: string | null;
  onSelectPerson: (personId: string | null) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  readOnly?: boolean;
}

export function FamilyTreeCanvas(props: FamilyTreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <FamilyTreeCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
