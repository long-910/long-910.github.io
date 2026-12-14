// Graph of how glossary terms relate, for /security-news/glossary/graph/.
// Nodes are terms; an edge joins two terms that the glossary lists as related, or that
// appear in the same news item (its weight is how many items they share).
// The layout is computed at build time so the page shows the graph before any script runs.
import { items, terms, type Term } from "./security-news";
import { forceLayout } from "./term-layout";

export interface GraphNode {
  id: string;
  term: string;
  en?: string;
  definition: string;
  /** News items that mention the term. */
  count: number;
  /** Category the term appears under most often (empty when it is in no item). */
  category: string;
  /** Position in the unit square, 0..1. */
  x: number;
  y: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  /** Listed as related in the glossary (either direction). */
  related: boolean;
  /** News items that mention both terms. */
  weight: number;
}

const key = (a: string, b: string) => (a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`);

export function buildEdges(ts: Term[] = terms, its = items): GraphEdge[] {
  const known = new Set(ts.map((t) => t.id));
  const edges = new Map<string, GraphEdge>();
  const get = (a: string, b: string) => {
    const k = key(a, b);
    let e = edges.get(k);
    if (!e) {
      const [source, target] = a < b ? [a, b] : [b, a];
      e = { source, target, related: false, weight: 0 };
      edges.set(k, e);
    }
    return e;
  };
  for (const t of ts) for (const r of t.related) if (r !== t.id && known.has(r)) get(t.id, r).related = true;
  for (const it of its) {
    const ids = [...new Set(it.terms)].filter((id) => known.has(id)).sort();
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) get(ids[i], ids[j]).weight++;
  }
  return [...edges.values()].sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));
}

export const nodeRadius = (count: number) => Math.round((6 + 3 * Math.sqrt(count)) * 10) / 10;
export const linkStrength = (e: GraphEdge) => (e.related ? 1 : 0.4) + 0.15 * e.weight;

/** Layout for the build: positions in the unit square, keyed by term id. */
export function layout(ids: string[], edges: GraphEdge[], counts: Map<string, number> = new Map()) {
  const index = new Map(ids.map((id, i) => [id, i]));
  const links = edges.map((e) => ({ a: index.get(e.source)!, b: index.get(e.target)!, strength: linkStrength(e) }));
  const pos = forceLayout(ids.length, links, { radius: ids.map((id) => nodeRadius(counts.get(id) ?? 0)) });
  return new Map(ids.map((id, i) => [id, pos[i]]));
}

export function buildGraph(ts: Term[] = terms, its = items): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const edges = buildEdges(ts, its);
  const ids = ts.map((t) => t.id).sort();
  const counts = new Map(ts.map((t) => [t.id, its.filter((it) => it.terms.includes(t.id)).length]));
  const pos = layout(ids, edges, counts);
  const nodes = ts.map((t) => {
    const mine = its.filter((it) => it.terms.includes(t.id));
    const byCat = new Map<string, number>();
    for (const it of mine) byCat.set(it.category, (byCat.get(it.category) ?? 0) + 1);
    const category = [...byCat].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? "";
    return {
      id: t.id,
      term: t.term,
      en: t.en && t.en !== t.term ? t.en : undefined,
      definition: t.definition,
      count: mine.length,
      category,
      ...pos.get(t.id)!,
    };
  });
  return { nodes, edges };
}

export const graph = buildGraph();
export const GRAPH_URL = "/security-news/glossary/graph/";
