// Membersihkan HTML materi dan menyediakan teks polos untuk pencarian.
const allowedTags = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "H2", "H3", "H4", "BLOCKQUOTE", "PRE", "CODE", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "IMG"]);
const htmlEscapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function cleanRichHtml(html: string): string {
  if (!/<(p|br|strong|b|em|i|u|ul|ol|li|h[1-6]|blockquote|pre|code|table|thead|tbody|tr|th|td|img|div|span|font|a|section)(\s|>|\/)/i.test(html)) {
    return html.split(/\r?\n/).map((line) => `<p>${line.replace(/[&<>"']/g, (char) => htmlEscapes[char]) || "<br>"}</p>`).join("");
  }
  const document = new DOMParser().parseFromString(html, "text/html");
  document.body.querySelectorAll("*").forEach((node) => {
    if (!allowedTags.has(node.tagName)) {
      node.replaceWith(...Array.from(node.childNodes));
      return;
    }
    Array.from(node.attributes).forEach((attribute) => {
      const isImageSource = node.tagName === "IMG" && attribute.name === "src" && /^data:image\/(png|jpeg|webp|gif);base64,/i.test(attribute.value);
      if (attribute.name !== "alt" && attribute.name !== "colspan" && !isImageSource) node.removeAttribute(attribute.name);
    });
  });
  return document.body.innerHTML;
}

export function richText(html: string): string {
  const document = new DOMParser().parseFromString(html, "text/html");
  document.querySelectorAll("img").forEach((image) => image.replaceWith(document.createTextNode(`[Gambar: ${image.alt || "tanpa keterangan"}]`)));
  return (document.body.textContent || "").replace(/\s+/g, " ").trim();
}
