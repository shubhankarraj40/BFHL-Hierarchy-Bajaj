// Canonical /bfhl processing logic. CommonJS so it runs on any Node host
// (Render, Railway, Fly, Vercel serverless) without a build step.

const EDGE_RE = /^([A-Z])->([A-Z])$/;

function processBfhl(data, identity) {
  const arr = Array.isArray(data) ? data : [];

  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const seenDup = new Set();
  const validEdges = [];

  for (const raw of arr) {
    const original = typeof raw === "string" ? raw : "";
    const entry = original.trim();
    if (entry.length === 0) {
      invalid_entries.push(original);
      continue;
    }
    const m = entry.match(EDGE_RE);
    if (!m) {
      invalid_entries.push(entry);
      continue;
    }
    const p = m[1];
    const c = m[2];
    if (p === c) {
      invalid_entries.push(entry);
      continue;
    }
    const key = `${p}->${c}`;
    if (seenEdges.has(key)) {
      if (!seenDup.has(key)) {
        duplicate_edges.push(key);
        seenDup.add(key);
      }
      continue;
    }
    seenEdges.add(key);
    validEdges.push([p, c]);
  }

  const parentOf = new Map();
  const children = new Map();
  const firstSeenIndex = new Map();
  let counter = 0;
  const see = (n) => {
    if (!firstSeenIndex.has(n)) firstSeenIndex.set(n, counter++);
  };

  for (const [p, c] of validEdges) {
    see(p);
    see(c);
    if (parentOf.has(c)) continue;
    parentOf.set(c, p);
    if (!children.has(p)) children.set(p, []);
    children.get(p).push(c);
  }

  const adj = new Map();
  const ensureAdj = (n) => {
    if (!adj.has(n)) adj.set(n, new Set());
    return adj.get(n);
  };
  for (const n of firstSeenIndex.keys()) ensureAdj(n);
  for (const [c, p] of parentOf.entries()) {
    ensureAdj(p).add(c);
    ensureAdj(c).add(p);
  }

  const nodesInOrder = [...firstSeenIndex.entries()]
    .sort((a, b) => a[1] - b[1])
    .map(([n]) => n);

  const visited = new Set();
  const components = [];
  for (const start of nodesInOrder) {
    if (visited.has(start)) continue;
    const comp = [];
    const stack = [start];
    visited.add(start);
    while (stack.length) {
      const n = stack.pop();
      comp.push(n);
      for (const nb of adj.get(n) || []) {
        if (!visited.has(nb)) {
          visited.add(nb);
          stack.push(nb);
        }
      }
    }
    components.push(comp);
  }

  const hierarchies = [];

  for (const comp of components) {
    const compSet = new Set(comp);
    const roots = comp
      .filter((n) => !parentOf.has(n))
      .sort((a, b) => firstSeenIndex.get(a) - firstSeenIndex.get(b));

    if (roots.length === 0) {
      const root = [...compSet].sort()[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    const reachable = new Set();
    const stack = [...roots];
    for (const r of roots) reachable.add(r);
    while (stack.length) {
      const n = stack.pop();
      for (const c of children.get(n) || []) {
        if (!reachable.has(c)) {
          reachable.add(c);
          stack.push(c);
        }
      }
    }
    const hasCycle = [...compSet].some((n) => !reachable.has(n));
    if (hasCycle) {
      const root = roots[0] || [...compSet].sort()[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    for (const root of roots) {
      const build = (n) => {
        const obj = {};
        for (const c of children.get(n) || []) obj[c] = build(c);
        return obj;
      };
      const tree = { [root]: build(root) };
      const depth = computeDepth(tree[root]) + 1;
      hierarchies.push({ root, tree, depth });
    }
  }

  const trees = hierarchies.filter((h) => !h.has_cycle);
  const cycles = hierarchies.filter((h) => h.has_cycle);
  let largest_tree_root = "";
  if (trees.length) {
    const sorted = [...trees].sort((a, b) => {
      const dd = (b.depth || 0) - (a.depth || 0);
      if (dd !== 0) return dd;
      return a.root.localeCompare(b.root);
    });
    largest_tree_root = sorted[0].root;
  }

  return {
    user_id: identity.user_id,
    email_id: identity.email_id,
    college_roll_number: identity.college_roll_number,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees: trees.length,
      total_cycles: cycles.length,
      largest_tree_root,
    },
  };
}

function computeDepth(node) {
  const keys = Object.keys(node);
  if (keys.length === 0) return 0;
  let best = 0;
  for (const k of keys) {
    const d = computeDepth(node[k]) + 1;
    if (d > best) best = d;
  }
  return best;
}

module.exports = { processBfhl };
