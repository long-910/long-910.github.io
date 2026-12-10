// Converts Zenn's `:::message` / `:::message alert` / `:::details title` blocks
// into styled containers. Handles both the "one paragraph" form
// (`:::message\ntext\n:::`) and the multi-block form separated by blank lines.
const OPEN = /^:::(message|details)(?:\s+(.*))?$/;

function textOf(node) {
  if (!node) return "";
  if (node.type === "text" || node.type === "inlineCode") return node.value;
  return (node.children || []).map(textOf).join("");
}

function makeContainer(kind, arg, children) {
  if (kind === "details") {
    return {
      type: "zennDetails",
      data: { hName: "details", hProperties: { className: ["zenn-details"] } },
      children: [
        { type: "paragraph", data: { hName: "summary" }, children: [{ type: "text", value: arg || "詳細" }] },
        ...children,
      ],
    };
  }
  const alert = (arg || "").trim() === "alert";
  return {
    type: "zennMessage",
    data: { hName: "aside", hProperties: { className: ["callout", alert ? "callout-alert" : "callout-info"] } },
    children,
  };
}

// Strip the first line (":::message") from a paragraph; returns remaining paragraph or null.
function stripFirstLine(para) {
  const kids = [...para.children];
  const first = kids[0];
  if (!first || first.type !== "text") return null;
  const nl = first.value.indexOf("\n");
  if (nl === -1) kids.shift();
  else kids[0] = { ...first, value: first.value.slice(nl + 1) };
  return kids.length ? { ...para, children: kids } : null;
}

// Strip a trailing ":::" line; returns [paragraph|null, closed:boolean]
function stripClosing(para) {
  const kids = [...para.children];
  const last = kids[kids.length - 1];
  if (!last || last.type !== "text") return [para, false];
  const m = last.value.match(/(^|\n):::\s*$/);
  if (!m) return [para, false];
  const v = last.value.slice(0, m.index);
  if (v) kids[kids.length - 1] = { ...last, value: v };
  else kids.pop();
  // drop a trailing break node left over
  while (kids.length && kids[kids.length - 1].type === "break") kids.pop();
  return [kids.length ? { ...para, children: kids } : null, true];
}

// The closing ":::" can be swallowed into the last paragraph of a list item
// (lazy continuation). Look for it at the end of the node's last descendant.
function stripClosingDeep(node) {
  if (node.type === "paragraph") return stripClosing(node);
  const kids = node.children;
  if (!kids || !kids.length) return [node, false];
  const [last, closed] = stripClosingDeep(kids[kids.length - 1]);
  if (!closed) return [node, false];
  const nextKids = last ? [...kids.slice(0, -1), last] : kids.slice(0, -1);
  return [nextKids.length ? { ...node, children: nextKids } : null, true];
}

function transform(parent) {
  if (!parent.children) return;
  const out = [];
  const nodes = parent.children;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const firstLine = node.type === "paragraph" ? textOf(node).split("\n")[0].trim() : "";
    const m = firstLine.match(OPEN);
    if (!m) {
      transform(node);
      out.push(node);
      continue;
    }
    const inner = [];
    let rest = stripFirstLine(node);
    let closed = false;
    if (rest) {
      const [p, c] = stripClosing(rest);
      if (p) inner.push(p);
      closed = c;
    }
    let j = i + 1;
    while (!closed && j < nodes.length) {
      const n = nodes[j];
      const [p, c] = stripClosingDeep(n);
      if (p) inner.push(p);
      closed = c;
      j++;
    }
    if (!closed) {
      // No closing marker: leave the content untouched.
      transform(node);
      out.push(node);
      continue;
    }
    inner.forEach(transform);
    out.push(makeContainer(m[1], m[2], inner));
    i = j - 1;
  }
  parent.children = out;
}

export function remarkZennMessage() {
  return (tree) => transform(tree);
}
