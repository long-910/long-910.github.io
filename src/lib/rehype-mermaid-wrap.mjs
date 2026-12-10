// rehype-mermaid replaces each ```mermaid block with an inline <svg>. Wrap it in
// <div class="mermaid"> so it gets the light "card" background in both themes
// and scrolls horizontally on small screens.
function walk(node, fn) {
  (node.children || []).forEach((c, i) => {
    fn(c, node, i);
    walk(c, fn);
  });
}

export function rehypeMermaidWrap() {
  return (tree) => {
    walk(tree, (n, parent, i) => {
      if (n.type !== "element" || n.tagName !== "svg") return;
      const id = String(n.properties?.id ?? "");
      if (!id.startsWith("mermaid-") || (parent.properties?.className || []).includes("mermaid")) return;
      parent.children[i] = {
        type: "element",
        tagName: "div",
        properties: { className: ["mermaid"], role: "img", ariaLabel: n.properties.ariaRoledescription ?? "diagram" },
        children: [n],
      };
    });
  };
}
