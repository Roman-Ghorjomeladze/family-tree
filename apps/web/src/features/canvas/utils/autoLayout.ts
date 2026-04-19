import dagre from 'dagre';
import type { Node, Edge } from '@xyflow/react';

export const NODE_WIDTH = 200;
export const NODE_HEIGHT = 140;
const SPOUSE_GAP = 60;

/**
 * Compute the position for a couple connector node (top-left corner)
 * given the top-left positions of both spouse person nodes.
 */
export function getCoupleConnectorPosition(
  pos1: { x: number; y: number },
  pos2: { x: number; y: number },
): { x: number; y: number } {
  const leftX = Math.min(pos1.x, pos2.x);
  const rightX = Math.max(pos1.x, pos2.x);

  // Midpoint between right edge of left node and left edge of right node
  const midX = (leftX + NODE_WIDTH + rightX) / 2;
  // Average Y of both nodes + half node height (where side handles sit)
  const midY = (pos1.y + pos2.y) / 2 + NODE_HEIGHT / 2;

  // Return top-left for a ~2x2 node so bottom handle lands at (midX, midY)
  return { x: midX - 1, y: midY - 2 };
}

export function getAutoLayout(
  nodes: Node[],
  edges: Edge[],
  direction: 'TB' | 'LR' = 'TB',
): Node[] {
  // Separate person nodes from couple connectors
  const personNodes = nodes.filter((n) => n.type !== 'coupleConnector');
  const coupleNodes = nodes.filter((n) => n.type === 'coupleConnector');

  if (personNodes.length === 0) return [];

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    nodesep: 120,
    ranksep: 160,
    edgesep: 40,
    marginx: 60,
    marginy: 60,
  });

  // Separate spouse edges from hierarchy edges
  const spouseEdges = edges.filter(
    (e) => (e.data as any)?.relation?.type === 'spouse',
  );
  const nonSpouseEdges = edges.filter(
    (e) => !(e.data as any)?.relation || (e.data as any).relation.type !== 'spouse',
  );

  // For dagre, we treat each spouse group as a single "unit" to prevent
  // dagre from scattering them. One person (leader) is placed in dagre,
  // and all their spouses are positioned relative to the leader after layout.
  const spouseGroupLeader = new Map<string, string>(); // nodeId -> leaderId
  const spouseGroupMembers = new Map<string, string[]>(); // leaderId -> [leaderId, ...partnerIds]
  const seenPairs = new Set<string>();

  // First, find the person with the most hierarchy edges in each connected spouse group.
  // Build adjacency: person -> list of their spouses
  const spouseAdj = new Map<string, string[]>();
  spouseEdges.forEach((edge) => {
    const ids = [edge.source, edge.target].sort();
    const pairKey = `${ids[0]}-${ids[1]}`;
    if (seenPairs.has(pairKey)) return;
    seenPairs.add(pairKey);

    const srcList = spouseAdj.get(edge.source) || [];
    srcList.push(edge.target);
    spouseAdj.set(edge.source, srcList);

    const tgtList = spouseAdj.get(edge.target) || [];
    tgtList.push(edge.source);
    spouseAdj.set(edge.target, tgtList);
  });

  // For each person with spouses, the one with the most hierarchy connections is the leader
  const assignedToGroup = new Set<string>();
  spouseAdj.forEach((spouses, personId) => {
    if (assignedToGroup.has(personId)) return;

    // Collect all members: the person + their spouses
    const candidates = [personId, ...spouses];
    // Pick leader as the one with most hierarchy edges
    let leader = personId;
    let maxEdges = 0;
    candidates.forEach((cid) => {
      const count = nonSpouseEdges.filter(
        (e) => e.source === cid || e.target === cid,
      ).length;
      if (count > maxEdges) {
        maxEdges = count;
        leader = cid;
      }
    });

    const partners = candidates.filter((c) => c !== leader);
    spouseGroupLeader.set(leader, leader);
    partners.forEach((p) => spouseGroupLeader.set(p, leader));
    spouseGroupMembers.set(leader, [leader, ...partners]);
    candidates.forEach((c) => assignedToGroup.add(c));
  });

  // Add nodes to dagre — only leaders for spouse pairs, all others normally
  personNodes.forEach((node) => {
    const leader = spouseGroupLeader.get(node.id);
    if (leader && leader !== node.id) {
      // This is the partner (non-leader) — skip, will be placed relative to leader
      return;
    }
    // Use wider width for spouse groups to reserve space for all partners
    const members = spouseGroupMembers.get(node.id);
    const memberCount = members ? members.length : 1;
    const width = memberCount > 1
      ? NODE_WIDTH * memberCount + SPOUSE_GAP * (memberCount - 1)
      : NODE_WIDTH;
    g.setNode(node.id, { width, height: NODE_HEIGHT });
  });

  // Build a map from couple connector IDs to their constituent person IDs
  // so we can map couple-sourced edges back to real person nodes for dagre
  const couplePersonMap = new Map<string, { p1: string; p2: string }>();
  coupleNodes.forEach((node) => {
    const data = node.data as { person1Id?: string; person2Id?: string };
    if (data.person1Id && data.person2Id) {
      couplePersonMap.set(node.id, { p1: data.person1Id, p2: data.person2Id });
    }
  });

  // Redirect hierarchy edges to dagre-compatible person nodes
  // Edges sourced from couple connectors are mapped back to their leader person
  nonSpouseEdges.forEach((edge) => {
    let source = edge.source;
    let target = edge.target;

    // If source is a couple connector, resolve to one of its person nodes
    const coupleData = couplePersonMap.get(source);
    if (coupleData) {
      // Use the leader of the spouse pair (or p1 as fallback)
      source = spouseGroupLeader.get(coupleData.p1) || coupleData.p1;
    }

    // Same for target (unlikely but handle it)
    const coupleDataTarget = couplePersonMap.get(target);
    if (coupleDataTarget) {
      target = spouseGroupLeader.get(coupleDataTarget.p1) || coupleDataTarget.p1;
    }

    // Apply spouse group leader redirection
    source = spouseGroupLeader.get(source) || source;
    target = spouseGroupLeader.get(target) || target;

    // Skip self-loops that could arise from redirection
    if (source !== target) {
      g.setEdge(source, target);
    }
  });

  dagre.layout(g);

  // Build final positions
  const positions = new Map<string, { x: number; y: number }>();

  personNodes.forEach((node) => {
    const leader = spouseGroupLeader.get(node.id);

    if (leader && leader !== node.id) {
      // This is a partner — will be placed relative to leader below
      return;
    } else if (spouseGroupMembers.has(node.id)) {
      // This is a leader — place all group members horizontally
      const members = spouseGroupMembers.get(node.id)!;
      const nodePos = g.node(node.id);
      if (nodePos) {
        const totalWidth = NODE_WIDTH * members.length + SPOUSE_GAP * (members.length - 1);
        const startX = nodePos.x - totalWidth / 2 + NODE_WIDTH / 2;
        members.forEach((memberId, index) => {
          positions.set(memberId, {
            x: startX + index * (NODE_WIDTH + SPOUSE_GAP),
            y: nodePos.y,
          });
        });
      }
    } else {
      // Regular node — use dagre position directly
      const nodePos = g.node(node.id);
      if (nodePos) {
        positions.set(node.id, { x: nodePos.x, y: nodePos.y });
      }
    }
  });

  // Convert center positions to top-left positions for person nodes
  const layoutedPersonNodes = personNodes.map((node) => {
    const pos = positions.get(node.id);
    return {
      ...node,
      position: {
        x: (pos?.x ?? 0) - NODE_WIDTH / 2,
        y: (pos?.y ?? 0) - NODE_HEIGHT / 2,
      },
    };
  });

  // Reposition couple connector nodes at midpoints of their spouse pairs
  const personPositions = new Map<string, { x: number; y: number }>();
  layoutedPersonNodes.forEach((n) => personPositions.set(n.id, n.position));

  const layoutedCoupleNodes = coupleNodes.map((couple) => {
    const data = couple.data as { person1Id?: string; person2Id?: string };
    if (data.person1Id && data.person2Id) {
      const p1Pos = personPositions.get(data.person1Id);
      const p2Pos = personPositions.get(data.person2Id);
      if (p1Pos && p2Pos) {
        return { ...couple, position: getCoupleConnectorPosition(p1Pos, p2Pos) };
      }
    }
    return couple;
  });

  return [...layoutedPersonNodes, ...layoutedCoupleNodes];
}
