import { ChevronRight } from "lucide-react";
import type { TreeNode } from "@/lib/bfhl";

interface TreeViewProps {
  tree: TreeNode;
  level?: number;
}

export const TreeView = ({ tree, level = 0 }: TreeViewProps) => {
  const keys = Object.keys(tree);
  if (keys.length === 0) return null;

  return (
    <ul className="space-y-1">
      {keys.map((key) => {
        const children = tree[key];
        const hasChildren = Object.keys(children).length > 0;
        return (
          <li key={key} className="relative">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-2 font-mono text-sm font-semibold ${
                  level === 0
                    ? "bg-gradient-primary text-primary-foreground shadow-glow"
                    : "bg-secondary text-secondary-foreground border border-border"
                }`}
              >
                {key}
              </span>
              {hasChildren && (
                <ChevronRight className="h-3 w-3 text-muted-foreground" />
              )}
            </div>
            {hasChildren && (
              <div className="ml-3 mt-1 border-l border-border pl-4">
                <TreeView tree={children} level={level + 1} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
