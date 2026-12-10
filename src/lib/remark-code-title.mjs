// Zenn writes code fences as ```lang:filename. Split that into the language
// (for highlighting) and a filename label shown above the block.
function walk(node, parent, fn) {
  (node.children || []).slice().forEach((c) => walk(c, node, fn));
  fn(node, parent);
}

export function remarkCodeTitle() {
  return (tree) => {
    walk(tree, null, (node, parent) => {
      if (node.type !== "code" || !node.lang || !node.lang.includes(":") || !parent) return;
      const i = node.lang.indexOf(":");
      const title = node.lang.slice(i + 1);
      node.lang = node.lang.slice(0, i) || null;
      if (!title) return;
      const idx = parent.children.indexOf(node);
      const esc = title.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
      parent.children.splice(idx, 0, { type: "html", value: `<div class="code-title">${esc}</div>` });
    });
  };
}
