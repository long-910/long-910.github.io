// Render ```mermaid code blocks (excluded from Shiki) as diagrams on the client.
export async function renderMermaid() {
  const blocks = [
    ...document.querySelectorAll<HTMLElement>(
      '#post-content pre[data-language="mermaid"], #post-content pre.mermaid, #post-content code.language-mermaid',
    ),
  ];
  if (!blocks.length) return;
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({ startOnLoad: false, theme: "default", securityLevel: "strict" });
  let i = 0;
  for (const el of blocks) {
    const pre = el.tagName === "CODE" ? (el.parentElement as HTMLElement) : el;
    const src = (pre.querySelector("code") ?? pre).textContent ?? "";
    const host = document.createElement("div");
    host.className = "mermaid";
    try {
      const { svg } = await mermaid.render(`mmd-${i++}`, src);
      host.innerHTML = svg;
      pre.replaceWith(host);
    } catch (e) {
      console.warn("mermaid render failed", e);
    }
  }
}
