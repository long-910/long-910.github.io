// Open external links in a new tab, and lazy-load images.
function walk(node, fn) {
  fn(node);
  (node.children || []).forEach((c) => walk(c, fn));
}

export function rehypeExternalLinks() {
  return (tree) => {
    walk(tree, (n) => {
      if (n.type !== "element") return;
      if (n.tagName === "a" && typeof n.properties?.href === "string" && /^https?:\/\//.test(n.properties.href)) {
        if (!n.properties.href.startsWith("https://910.jp")) {
          n.properties.target = "_blank";
          n.properties.rel = ["noopener", "noreferrer"];
        }
      }
      if (n.tagName === "img") {
        n.properties.loading = n.properties.loading ?? "lazy";
        n.properties.decoding = "async";
      }
      if (n.tagName === "table" && !n.data?.wrapped) {
        // wrap tables for horizontal scrolling on mobile
        const copy = { ...n, data: { ...(n.data || {}), wrapped: true } };
        n.tagName = "div";
        n.properties = { className: ["table-wrap"] };
        n.children = [copy];
      }
    });
  };
}
