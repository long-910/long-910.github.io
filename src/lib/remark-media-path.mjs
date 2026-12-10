// Prefix relative image URLs with the post's `media_subpath` (or legacy `img_path`),
// like Chirpy did.
function walk(node, fn) {
  fn(node);
  (node.children || []).forEach((c) => walk(c, fn));
}

export function remarkMediaPath() {
  return (tree, file) => {
    const fm = file.data?.astro?.frontmatter ?? {};
    const base = fm.media_subpath ?? fm.img_path;
    if (!base) return;
    walk(tree, (n) => {
      if (n.type === "image" && n.url && !/^([a-z]+:|\/|#|data:)/i.test(n.url)) {
        n.url = `${base.replace(/\/$/, "")}/${n.url}`;
      }
    });
  };
}
