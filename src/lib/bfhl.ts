// Canonical /bfhl processing logic (frontend mirror of backend/utils/parser.js).
// Keep these two files in sync.

export type TreeNode = { [key: string]: TreeNode };

export interface Hierarchy {
  root: string;
  tree: TreeNode;
  depth?: number;
  has_cycle?: true;
}

export interface BfhlResponse {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  hierarchies: Hierarchy[];
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: {
    total_trees: number;
    total_cycles: number;
    largest_tree_root: string;
  };
}

export interface Identity {
  user_id: string;
  email_id: string;
  college_roll_number: string;
}

const EDGE_RE = /^([A-Z])->([A-Z])$/;

export function processBfhl(data: unknown, identity: Identity): BfhlResponse {
  const arr: string[] = Array.isArray(data) ? (data as string[]) : [];

  const invalid_entries: string[] = [];
  const duplicate_edges: string[] = [];
  const seenEdges = new Set<string>();
  const seenDup = new Set<string>();
  // Valid, non-duplicate edges in input order.
  const validEdges: Array<[string, string]> = [];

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
    const [, p, c] = m;
    if (p === c) {
      // self-loop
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

  // Build parent/children maps. Diamond: first encountered parent wins.
  const parentOf = new Map<string, string>();
  const children = new Map<string, string[]>();
  // Track first-seen order of nodes so we can deterministically order
  // hierarchies and pick roots for cyclic groups in input-encounter order.
  const firstSeenIndex = new Map<string, number>();
  let counter = 0;
  const see = (n: string) => {
    if (!firstSeenIndex.has(n)) firstSeenIndex.set(n, counter++);
  };

  for (const [p, c] of validEdges) {
    see(p);
    see(c);
    if (parentOf.has(c)) continue; // diamond — discard later parent
    parentOf.set(c, p);
    if (!children.has(p)) children.set(p, []);
    children.get(p)!.push(c);
  }

  // Build undirected adjacency to find weakly connected components.
  const adj = new Map<string, Set<string>>();
  const ensureAdj = (n: string) => {
    if (!adj.has(n)) adj.set(n, new Set());
    return adj.get(n)!;
  };
  for (const n of firstSeenIndex.keys()) ensureAdj(n);
  for (const [c, p] of parentOf.entries()) {
    ensureAdj(p).add(c);
    ensureAdj(c).add(p);
  }

  // Walk components in first-seen order so output order mirrors input order.
  const nodesInOrder = [...firstSeenIndex.entries()]
    .sort((a, b) => a[1] - b[1])
    .map(([n]) => n);

  const visited = new Set<string>();
  const components: string[][] = [];
  for (const start of nodesInOrder) {
    if (visited.has(start)) continue;
    const comp: string[] = [];
    const stack = [start];
    visited.add(start);
    while (stack.length) {
      const n = stack.pop()!;
      comp.push(n);
      for (const nb of adj.get(n) ?? []) {
        if (!visited.has(nb)) {
          visited.add(nb);
          stack.push(nb);
        }
      }
    }
    components.push(comp);
  }

  const hierarchies: Hierarchy[] = [];

  for (const comp of components) {
    const compSet = new Set(comp);
    // Roots within the component, kept in input-encounter order.
    const roots = comp
      .filter((n) => !parentOf.has(n))
      .sort((a, b) => firstSeenIndex.get(a)! - firstSeenIndex.get(b)!);

    if (roots.length === 0) {
      // Pure cycle — lexicographically smallest node is the root.
      const root = [...compSet].sort()[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    // Detect a cycle elsewhere in the component (some node not reachable
    // from any root through directed parent->child edges).
    const reachable = new Set<string>();
    const stack = [...roots];
    for (const r of roots) reachable.add(r);
    while (stack.length) {
      const n = stack.pop()!;
      for (const c of children.get(n) ?? []) {
        if (!reachable.has(c)) {
          reachable.add(c);
          stack.push(c);
        }
      }
    }
    const hasCycle = [...compSet].some((n) => !reachable.has(n));
    if (hasCycle) {
      // Pick root: first encountered root if any, else smallest node.
      const root = roots[0] ?? [...compSet].sort()[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    for (const root of roots) {
      const build = (n: string): TreeNode => {
        const obj: TreeNode = {};
        for (const c of children.get(n) ?? []) obj[c] = build(c);
        return obj;
      };
      const tree: TreeNode = { [root]: build(root) };
      const depth = computeDepth(tree[root]) + 1;
      hierarchies.push({ root, tree, depth });
    }
  }

  const trees = hierarchies.filter((h) => !h.has_cycle);
  const cycles = hierarchies.filter((h) => h.has_cycle);
  let largest_tree_root = "";
  if (trees.length) {
    const sorted = [...trees].sort((a, b) => {
      const dd = (b.depth ?? 0) - (a.depth ?? 0);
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

function computeDepth(node: TreeNode): number {
  const keys = Object.keys(node);
  if (keys.length === 0) return 0;
  let best = 0;
  for (const k of keys) {
    const d = computeDepth(node[k]) + 1;
    if (d > best) best = d;
  }
  return best;
}

// Used by the in-browser preview tester to split a textarea into entries.
export function parseInput(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
