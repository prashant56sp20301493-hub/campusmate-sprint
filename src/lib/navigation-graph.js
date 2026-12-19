/**
 * Pure JavaScript corridor-constrained indoor & outdoor navigation engine
 * using Dijkstra's shortest-path algorithm with polyline waypoints and
 * geometric walkable-region / blocked-void validation.
 */

export const UNVERIFIED_ROUTE_MESSAGE = "Walking route not yet verified for this location.";

function pointInRect(x, y, rect, pad = 0) {
  return x >= rect.x1 - pad && x <= rect.x2 + pad && y >= rect.y1 - pad && y <= rect.y2 + pad;
}

/**
 * Validates that every navigation node and every interpolated sample point along
 * every same-floor edge polyline sits strictly inside a verified walkable region
 * and never crosses a blocked courtyard void or restricted interior.
 */
export function validateNavigationGraph(nodes, edges, floorGeometry, sampleStep = 6) {
  const errors = [];
  const nodeMap = new Map();
  let samplesChecked = 0;

  for (const node of nodes) {
    nodeMap.set(node.id, node);
    const geom = floorGeometry[node.floorId];
    if (!geom) {
      errors.push(`Node ${node.id}: unknown floorId "${node.floorId}"`);
      continue;
    }
    const inWalkable = geom.walkableRegions.some((r) => pointInRect(node.x, node.y, r, 2));
    if (!inWalkable) {
      errors.push(`Node ${node.id} (${node.x},${node.y}) on ${node.floorId} is OUTSIDE all walkableRegions`);
    }
    const inBlocked = geom.blockedRegions.find((r) => pointInRect(node.x, node.y, r, -1));
    if (inBlocked) {
      errors.push(`Node ${node.id} (${node.x},${node.y}) on ${node.floorId} is INSIDE blockedRegion "${inBlocked.id}"`);
    }
  }

  for (const edge of edges) {
    const from = nodeMap.get(edge.fromNodeId);
    const to = nodeMap.get(edge.toNodeId);
    if (!from || !to) {
      errors.push(`Edge ${edge.id}: missing endpoint (${edge.fromNodeId} -> ${edge.toNodeId})`);
      continue;
    }
    if (edge.floorChange) {
      if (from.floorId === to.floorId) {
        errors.push(`Edge ${edge.id}: marked floorChange=true but both nodes are on ${from.floorId}`);
      }
      if (from.nodeType !== "STAIRCASE" || to.nodeType !== "STAIRCASE") {
        errors.push(`Edge ${edge.id}: floorChange edge must connect STAIRCASE landings only`);
      }
      continue;
    }
    if (from.floorId !== to.floorId) {
      errors.push(`Edge ${edge.id}: crosses floors (${from.floorId} -> ${to.floorId}) without floorChange=true`);
      continue;
    }
    const geom = floorGeometry[from.floorId];
    if (!geom) continue;
    const pts = [{ x: from.x, y: from.y }, ...(edge.waypoints || []), { x: to.x, y: to.y }];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.max(1, Math.ceil(segLen / sampleStep));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        samplesChecked++;
        const inWalkable = geom.walkableRegions.some((r) => pointInRect(px, py, r, 3));
        if (!inWalkable) {
          errors.push(
            `Edge ${edge.id} (${from.id}->${to.id}) leaves walkable corridor at (${px.toFixed(1)}, ${py.toFixed(1)}) on ${from.floorId}`
          );
          break;
        }
        const inBlocked = geom.blockedRegions.find((r) => pointInRect(px, py, r, -1));
        if (inBlocked) {
          errors.push(
            `Edge ${edge.id} (${from.id}->${to.id}) intersects blocked region "${inBlocked.id}" at (${px.toFixed(1)}, ${py.toFixed(1)})`
          );
          break;
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, samplesChecked };
}

/**
 * Computes shortest verified indoor path using Dijkstra's algorithm over
 * corridor, staircase, entrance, and doorway nodes. Returns polyline waypoints
 * for every segment so routes stay strictly inside walkable corridors.
 */
export function computeShortestIndoorRoute(nodes, edges, startNodeId, endNodeId) {
  const nodeMap = new Map();
  for (const n of nodes) nodeMap.set(n.id, n);

  if (!startNodeId || !endNodeId || !nodeMap.has(startNodeId) || !nodeMap.has(endNodeId)) {
    return {
      reachable: false,
      totalDistance: 0,
      floorTransitions: 0,
      steps: [],
      fallbackMessage: UNVERIFIED_ROUTE_MESSAGE,
    };
  }

  if (startNodeId === endNodeId) {
    const node = nodeMap.get(startNodeId);
    return {
      reachable: true,
      totalDistance: 0,
      floorTransitions: 0,
      steps: [
        {
          nodeId: node.id,
          code: node.code,
          label: node.label,
          floorId: node.floorId,
          floorLevel: node.floorLevel,
          floorName: node.floorName,
          nodeType: node.nodeType,
          x: node.x,
          y: node.y,
          waypointsFromPrev: [],
          instruction: `You are already at ${node.label} (${node.floorName}).`,
          floorChange: false,
        },
      ],
    };
  }

  const adj = new Map();
  for (const e of edges) {
    if (!adj.has(e.fromNodeId)) adj.set(e.fromNodeId, []);
    adj.get(e.fromNodeId).push(e);
  }

  const dist = new Map();
  const prev = new Map();
  const visited = new Set();
  for (const id of nodeMap.keys()) dist.set(id, Infinity);
  dist.set(startNodeId, 0);

  while (true) {
    let closestId = null;
    let bestDist = Infinity;
    for (const [id, d] of dist.entries()) {
      if (!visited.has(id) && d < bestDist) {
        bestDist = d;
        closestId = id;
      }
    }
    if (!closestId || closestId === endNodeId || bestDist === Infinity) break;
    visited.add(closestId);
    for (const edge of adj.get(closestId) || []) {
      const alt = bestDist + edge.distance;
      if (alt < (dist.get(edge.toNodeId) ?? Infinity)) {
        dist.set(edge.toNodeId, alt);
        prev.set(edge.toNodeId, { prevId: closestId, edge });
      }
    }
  }

  const finalDistance = dist.get(endNodeId) ?? Infinity;
  if (!Number.isFinite(finalDistance)) {
    return {
      reachable: false,
      totalDistance: 0,
      floorTransitions: 0,
      steps: [],
      fallbackMessage: UNVERIFIED_ROUTE_MESSAGE,
    };
  }

  const reversed = [];
  let cursor = endNodeId;
  let floorTransitions = 0;
  while (cursor && cursor !== startNodeId) {
    const link = prev.get(cursor);
    const node = nodeMap.get(cursor);
    if (!link) break;
    if (link.edge.floorChange) floorTransitions += 1;
    reversed.push({
      nodeId: node.id,
      code: node.code,
      label: node.label,
      floorId: node.floorId,
      floorLevel: node.floorLevel,
      floorName: node.floorName,
      nodeType: node.nodeType,
      x: node.x,
      y: node.y,
      waypointsFromPrev: Array.isArray(link.edge.waypoints) ? link.edge.waypoints : [],
      instruction: link.edge.instruction,
      floorChange: Boolean(link.edge.floorChange),
    });
    cursor = link.prevId;
  }

  const startNode = nodeMap.get(startNodeId);
  const steps = [
    {
      nodeId: startNode.id,
      code: startNode.code,
      label: startNode.label,
      floorId: startNode.floorId,
      floorLevel: startNode.floorLevel,
      floorName: startNode.floorName,
      nodeType: startNode.nodeType,
      x: startNode.x,
      y: startNode.y,
      waypointsFromPrev: [],
      instruction: `Start at ${startNode.label} (${startNode.floorName}).`,
      floorChange: false,
    },
    ...reversed.reverse(),
  ];

  // Segment the route by contiguous floor runs so the map UI can auto-switch floors
  const floorSegments = [];
  for (const step of steps) {
    const last = floorSegments[floorSegments.length - 1];
    if (!last || last.floorId !== step.floorId) {
      floorSegments.push({
        floorId: step.floorId,
        floorLevel: step.floorLevel,
        floorName: step.floorName,
        steps: [step],
      });
    } else {
      last.steps.push(step);
    }
  }

  return {
    reachable: true,
    totalDistance: Math.round(finalDistance),
    floorTransitions,
    steps,
    floorSegments,
  };
}

/**
 * Computes shortest outdoor pedestrian walkway path across the campus master plan.
 */
export function computeOutdoorRoute(masterPlan, startNodeId, endNodeId) {
  const nodeMap = new Map(masterPlan.nodes.map((n) => [n.id, n]));
  if (!nodeMap.has(startNodeId) || !nodeMap.has(endNodeId)) {
    return { reachable: false, steps: [], fallbackMessage: UNVERIFIED_ROUTE_MESSAGE };
  }
  if (startNodeId === endNodeId) {
    const n = nodeMap.get(startNodeId);
    return { reachable: true, steps: [{ ...n, waypointsFromPrev: [], instruction: `You are at ${n.label}.` }] };
  }
  const adj = new Map();
  const addEdge = (from, to, instruction, waypoints = []) => {
    const a = nodeMap.get(from);
    const b = nodeMap.get(to);
    const pts = [{ x: a.x, y: a.y }, ...waypoints, { x: b.x, y: b.y }];
    let d = 0;
    for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (!adj.has(from)) adj.set(from, []);
    adj.get(from).push({ to, dist: d, instruction, waypoints });
  };
  for (const [a, b, instr, wps = []] of masterPlan.edges) {
    addEdge(a, b, instr, wps);
    addEdge(b, a, `Walk back toward ${nodeMap.get(a).label}.`, [...wps].reverse());
  }
  const dist = new Map();
  const prev = new Map();
  const visited = new Set();
  for (const id of nodeMap.keys()) dist.set(id, Infinity);
  dist.set(startNodeId, 0);
  while (true) {
    let best = null;
    let bestD = Infinity;
    for (const [id, d] of dist.entries()) {
      if (!visited.has(id) && d < bestD) {
        best = id;
        bestD = d;
      }
    }
    if (!best || best === endNodeId || bestD === Infinity) break;
    visited.add(best);
    for (const edge of adj.get(best) || []) {
      if (bestD + edge.dist < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, bestD + edge.dist);
        prev.set(edge.to, { from: best, edge });
      }
    }
  }
  if (!Number.isFinite(dist.get(endNodeId))) {
    return { reachable: false, steps: [], fallbackMessage: UNVERIFIED_ROUTE_MESSAGE };
  }
  const rev = [];
  let cur = endNodeId;
  while (cur && cur !== startNodeId) {
    const l = prev.get(cur);
    if (!l) break;
    rev.push({ ...nodeMap.get(cur), waypointsFromPrev: l.edge.waypoints, instruction: l.edge.instruction });
    cur = l.from;
  }
  const start = nodeMap.get(startNodeId);
  return {
    reachable: true,
    steps: [{ ...start, waypointsFromPrev: [], instruction: `Start at ${start.label}.` }, ...rev.reverse()],
  };
}

/**
 * Formats a verified route into concise text suitable for grounding Gemini AI.
 */
export function formatRouteForAssistant(route) {
  if (!route || !route.reachable) return UNVERIFIED_ROUTE_MESSAGE;
  const lines = route.steps.map((s, idx) => `${idx + 1}. [${s.floorName}] ${s.instruction}`);
  return `Verified corridor walking route (${route.floorTransitions} staircase floor change(s)):\n${lines.join("\n")}`;
}
