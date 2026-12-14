import { collectRollupMapIds } from "./mindmap/flow/ops";
import type { MapNode, MindMapDoc } from "./model/types";

// Automated multi-map roll-ups: a node bound to a source map (node.rollup) mirrors that map's
// branches. This refreshes every roll-up in a doc by loading its sources and grafting the latest —
// the automated cousin of cross-map branch paste (which is the manual version).

/** Resolve sources asynchronously. The canvas applies them to its current document
 * after the reads finish, so intervening edits remain intact. */
export async function loadRollupSources(
  doc: MindMapDoc,
  load: (id: string) => Promise<MindMapDoc | null>,
) {
  const ids = collectRollupMapIds(doc).filter((id) => id !== doc.id);
  const sources = new Map<string, MapNode[]>();
  const missing: string[] = [];
  for (const id of ids) {
    const src = await load(id).catch(() => null);
    if (src) sources.set(id, src.root.children);
    else missing.push(id);
  }
  return { sources, missing };
}
