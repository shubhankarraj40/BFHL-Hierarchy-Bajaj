import { describe, it, expect } from "vitest";
import { processBfhl } from "@/lib/bfhl";

const id = {
  user_id: "johndoe_17091999",
  email_id: "john.doe@college.edu",
  college_roll_number: "21CS1001",
};

describe("processBfhl - spec example", () => {
  const input = [
    "A->B", "A->C", "B->D", "C->E", "E->F",
    "X->Y", "Y->Z", "Z->X",
    "P->Q", "Q->R",
    "G->H", "G->H", "G->I",
    "hello", "1->2", "A->",
  ];

  const out = processBfhl(input, id);

  it("returns invalid entries", () => {
    expect(out.invalid_entries).toEqual(["hello", "1->2", "A->"]);
  });

  it("returns duplicate edges once", () => {
    expect(out.duplicate_edges).toEqual(["G->H"]);
  });

  it("builds A tree with depth 4", () => {
    const a = out.hierarchies.find((h) => h.root === "A");
    expect(a).toBeTruthy();
    expect(a!.depth).toBe(4);
    expect(a!.tree).toEqual({ A: { B: { D: {} }, C: { E: { F: {} } } } });
    expect(a!.has_cycle).toBeUndefined();
  });

  it("detects cycle for X/Y/Z", () => {
    const x = out.hierarchies.find((h) => h.has_cycle);
    expect(x).toBeTruthy();
    expect(x!.root).toBe("X");
    expect(x!.tree).toEqual({});
  });

  it("builds P tree depth 3", () => {
    const p = out.hierarchies.find((h) => h.root === "P");
    expect(p!.depth).toBe(3);
  });

  it("builds G tree depth 2", () => {
    const g = out.hierarchies.find((h) => h.root === "G");
    expect(g!.depth).toBe(2);
    expect(g!.tree).toEqual({ G: { H: {}, I: {} } });
  });

  it("summary", () => {
    expect(out.summary.total_trees).toBe(3);
    expect(out.summary.total_cycles).toBe(1);
    expect(out.summary.largest_tree_root).toBe("A");
  });
});

describe("edge cases", () => {
  it("self-loop is invalid", () => {
    const out = processBfhl(["A->A"], id);
    expect(out.invalid_entries).toContain("A->A");
    expect(out.hierarchies).toHaveLength(0);
  });

  it("multi-char nodes invalid", () => {
    const out = processBfhl(["AB->C", "a->b"], id);
    expect(out.invalid_entries).toEqual(["AB->C", "a->b"]);
  });

  it("diamond: first parent wins", () => {
    const out = processBfhl(["A->C", "B->C"], id);
    // C's parent is A; B is its own root with no children
    const a = out.hierarchies.find((h) => h.root === "A");
    const b = out.hierarchies.find((h) => h.root === "B");
    expect(a!.tree).toEqual({ A: { C: {} } });
    expect(b!.tree).toEqual({ B: {} });
  });

  it("largest tiebreak lexicographic", () => {
    const out = processBfhl(["A->B", "C->D"], id);
    expect(out.summary.largest_tree_root).toBe("A");
  });

  it("trims whitespace", () => {
    const out = processBfhl(["  A->B  "], id);
    expect(out.invalid_entries).toEqual([]);
    expect(out.hierarchies[0].root).toBe("A");
  });
});
