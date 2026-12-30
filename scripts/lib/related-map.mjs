/**
 * Which tools each tool page points to, by subject.
 *
 * Most source pages list the same five tools, whatever the page is about. The
 * build adds up to EXTRA_LINKS of these before the cards that the page already
 * has; nothing is removed.
 *
 * The first pattern that matches the slug wins. The order of `to` matters: the
 * first ones that the page does not link yet are used.
 */
export const EXTRA_LINKS = 4;

const GROUPS = [
  {
    match: /^(jpg|png|imagem|webp|bmp|svg|tiff|heic|psd)-para-pdf$/,
    to: [
      'png-para-pdf',
      'jpg-para-pdf',
      'imagem-para-pdf',
      'organizar-pdf',
      'heic-para-pdf',
      'cortar-pdf',
    ],
  },
  {
    match: /^(epub|mobi|fb2|cbz|xps)-para-pdf$|^pdf-para-cbz$/,
    to: [
      'epub-para-pdf',
      'mobi-para-pdf',
      'cbz-para-pdf',
      'organizar-pdf',
      'pdf-para-cbz',
    ],
  },
  {
    match: /^(xml|json|csv|markdown|email|txt)-para-pdf$/,
    to: [
      'word-para-pdf',
      'xml-para-pdf',
      'excel-para-pdf',
      'organizar-pdf',
      'markdown-para-pdf',
    ],
  },
  {
    match: /-para-pdf$/,
    to: [
      'word-para-pdf',
      'excel-para-pdf',
      'powerpoint-para-pdf',
      'pdf-para-word',
      'organizar-pdf',
    ],
  },
  {
    match: /^pdf-para-(jpg|png|webp|bmp|tiff|svg)$|^extrair-imagens-pdf$/,
    to: [
      'pdf-para-png',
      'pdf-para-jpg',
      'png-para-pdf',
      'cortar-pdf',
      'extrair-imagens-pdf',
    ],
  },
  {
    match: /^pdf-para-|^ocr-pdf$|^extrair-tabelas-pdf$|-para-ia$/,
    to: [
      'pdf-para-word',
      'pdf-para-excel',
      'ocr-pdf',
      'desbloquear-pdf',
      'pdf-para-texto',
    ],
  },
  {
    match: /senha|desbloquear|permissoes|assina|carimbo-tempo|reparar/,
    to: [
      'desbloquear-pdf',
      'remover-senha-pdf',
      'proteger-pdf-senha',
      'assinar-pdf',
      'editar-pdf',
    ],
  },
  {
    match: /metadados|anexos|anexar|anotacoes|achatar|formulario|preencher/,
    to: [
      'remover-metadados-pdf',
      'desbloquear-pdf',
      'preencher-pdf',
      'organizar-pdf',
      'assinar-pdf',
    ],
  },
  {
    match:
      /cortar|tamanho-pagina|dimensoes|endireitar|cor-|cores|preto-e-branco|scanner|rasterizar|vetorizar|poster|livreto|folha|pagina-unica/,
    to: [
      'cortar-pdf',
      'girar-pdf',
      'organizar-pdf',
      'ajustar-tamanho-pagina-pdf',
      'excluir-paginas-pdf',
    ],
  },
  {
    match: /./,
    to: [
      'organizar-pdf',
      'excluir-paginas-pdf',
      'extrair-paginas-pdf',
      'cortar-pdf',
      'girar-pdf',
      'numerar-paginas-pdf',
    ],
  },
];

/** The tools to add to a page that already links to `linked`. */
export function extraRelated(slug, linked, index) {
  const tools = new Map(index.map((tool) => [tool.slug, tool]));
  return GROUPS.find(({ match }) => match.test(slug))
    .to.filter((to) => to !== slug && !linked.has(to) && tools.has(to))
    .slice(0, EXTRA_LINKS)
    .map((to) => tools.get(to));
}

export const RELATED_TARGETS = [...new Set(GROUPS.flatMap(({ to }) => to))];
