// Sanitização do HTML do banco de questões antes de renderizar (defesa contra
// XSS: o conteúdo veio de importações externas). Lista de permissões: só
// marcação de texto, tabela e imagem; nada de script, estilo, evento ou iframe.
const TAGS = new Set(["p", "br", "b", "strong", "i", "em", "u", "s", "sub", "sup", "span", "div", "ul", "ol", "li", "table", "thead", "tbody", "tr", "td", "th", "img", "blockquote", "pre", "code", "h1", "h2", "h3", "h4", "hr", "a"]);
const ATRIBUTOS = { img: ["src", "alt", "width", "height"], a: ["href"], td: ["colspan", "rowspan"], th: ["colspan", "rowspan"] };

const urlSegura = (url) => /^(https?:|data:image\/(png|jpe?g|gif|webp);)/i.test(String(url || "").trim());

export const sanitizar = (html) => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const limpar = (no) => {
    for (const filho of [...no.childNodes]) {
      if (filho.nodeType === Node.ELEMENT_NODE) {
        const tag = filho.tagName.toLowerCase();
        if (!TAGS.has(tag)) {
          // Tag não permitida: mantém só o texto (exceto script/style, descartados).
          if (["script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math"].includes(tag)) {
            filho.remove();
          } else {
            limpar(filho); // limpa os filhos ANTES de subi-los de nível
            filho.replaceWith(...filho.childNodes);
          }
          continue;
        }
        for (const attr of [...filho.attributes]) {
          const permitido = (ATRIBUTOS[tag] || []).includes(attr.name);
          if (!permitido || ((attr.name === "src" || attr.name === "href") && !urlSegura(attr.value))) filho.removeAttribute(attr.name);
        }
        if (tag === "a") {
          filho.setAttribute("target", "_blank");
          filho.setAttribute("rel", "noopener noreferrer");
        }
        if (tag === "img") filho.setAttribute("loading", "lazy");
        limpar(filho);
      } else if (filho.nodeType !== Node.TEXT_NODE) {
        filho.remove();
      }
    }
  };
  const raiz = doc.body.firstChild;
  limpar(raiz);
  return raiz.innerHTML;
};
