/**
 * House ad copy and markup, shared by the build (static HTML injected by
 * scripts/lib/inject-tool-links.mjs) and the browser (rotation in promos.ts).
 */

/** @typedef {import('../types/promo-type.ts').Promo} Promo */
/** @typedef {import('../types/promo-type.ts').PromoSlot} PromoSlot */
/** @typedef {import('../types/promo-type.ts').PromoCreative} PromoCreative */

/** @type {readonly Promo[]} */
const ALL_PROMOS = [
  {
    id: 'fastformat',
    name: 'FastFormat',
    creatives: [
      {
        id: 'tcc',
        title: 'Esse PDF é do seu TCC?',
        body: 'O FastFormat formata o trabalho nas normas ABNT: capa, sumário, margens, citações e referências.',
      },
      {
        id: 'margens',
        title: 'Seu TCC na ABNT, da capa às referências',
        body: 'Você escreve. O FastFormat aplica as margens, monta o sumário e gera o PDF para entregar.',
      },
      {
        id: 'sumario',
        title: 'Mudou um título? O sumário se atualiza',
        body: 'Seções, figuras e tabelas são numeradas sozinhas enquanto você escreve.',
      },
      {
        id: 'referencias',
        title: 'Cole o DOI e a referência sai em ABNT',
        body: 'Ela fica guardada na sua biblioteca, pronta para citar no texto.',
      },
      {
        id: 'gratis',
        title: 'Comece seu trabalho em ABNT de graça',
        body: 'Crie a conta grátis, escolha um modelo e escreva com a formatação já aplicada.',
      },
      {
        id: 'disciplina',
        title: 'Trabalho de disciplina também pede ABNT',
        body: 'Artigo, relatório, monografia ou TCC: escolha o modelo e comece a escrever.',
      },
      {
        id: 'orientador',
        title: 'O orientador mandou refazer a formatação?',
        body: 'Passe o texto para um modelo ABNT e deixe capa, margens e citações com o FastFormat.',
      },
      {
        id: 'instituicoes',
        title: 'Usado em mais de 3.500 instituições',
        body: 'Estudantes e professores escrevem TCC, dissertação, tese e artigo no FastFormat.',
      },
    ],
    cta: 'Formatar na ABNT',
    url: 'https://fastformat.co/accounts/signup/',
    campaign: 'pdf_academic_cta',
  },
  {
    id: 'fastconcursos',
    name: 'FastConcursos',
    creatives: [
      {
        id: 'graduacao',
        title: 'Qual concurso aceita a sua graduação?',
        body: 'Veja as vagas abertas para o seu curso, com salário, datas e o que cai na prova.',
      },
      {
        id: 'vagas',
        title: 'Concursos abertos para o seu curso',
        body: 'Filtre por graduação, estado e salário e descubra onde você pode concorrer.',
      },
      {
        id: 'formou',
        title: 'Terminou a faculdade? Veja onde concorrer',
        body: 'Escolha a sua graduação e encontre os concursos com inscrições abertas.',
      },
      {
        id: 'cronograma',
        title: 'Escolha a vaga e receba o cronograma',
        body: 'Os assuntos do edital já vêm distribuídos até a véspera da prova.',
      },
      {
        id: 'peso',
        title: 'Qual matéria vale mais na sua prova?',
        body: 'O FastConcursos mostra o peso de cada disciplina na nota da vaga que você escolher.',
      },
      {
        id: 'erros',
        title: 'A questão que você errou volta para revisão',
        body: 'Você resolve de novo antes de esquecer, com o comentário que explica o gabarito.',
      },
      {
        id: 'gratis',
        title: 'Estude para concurso sem pagar',
        body: 'O plano grátis tem o cronograma da sua vaga e 10 questões comentadas por dia.',
        url: 'https://fastformat.co/concursos/planos/',
      },
      {
        id: 'simulado',
        title: 'Simulado com o tempo e a nota do edital',
        body: 'Nos primeiros 7 dias tudo fica liberado, inclusive os simulados.',
        url: 'https://fastformat.co/concursos/planos/',
      },
    ],
    cta: 'Ver concursos',
    url: 'https://fastformat.co/concursos/',
    campaign: 'pdf_house_promo',
  },
  {
    id: 'quantovouganhar',
    name: 'Quanto Vou Ganhar',
    creatives: [
      {
        id: 'pergunta',
        title: 'Quanto ganha um delegado da PF no primeiro ano?',
        body: 'Simule o salário bruto e líquido de cargos públicos, da posse à aposentadoria.',
      },
      // R$ figures: gross first-year pay without allowances, 2026 table, as
      // shown on the linked pages. Update them when the table changes.
      {
        id: 'valor',
        title: 'Delegado da PF começa com R$ 27.832 por mês',
        body: 'Valor bruto de 2026, sem auxílios. Simule o líquido e a carreira até a aposentadoria.',
        url: 'https://quantovouganhar.com.br/pf/delegado/',
      },
      {
        id: 'agente',
        title: 'Agente da PF: R$ 14.710 no primeiro ano',
        body: 'Valor bruto de 2026, sem auxílios. Veja quanto sobra depois dos descontos.',
        url: 'https://quantovouganhar.com.br/pf/agente/',
      },
      {
        id: 'liquido',
        title: 'Quanto do salário de servidor cai na conta?',
        body: 'Veja o líquido de cada cargo depois da previdência e do imposto de renda.',
      },
      {
        id: 'carreira',
        title: 'Quem começa melhor nem sempre termina melhor',
        body: 'Compare o salário do mesmo cargo em órgãos diferentes, do início ao fim da carreira.',
      },
      {
        id: 'cargos',
        title: 'Mais de 380 cargos públicos para simular',
        body: 'Busque pelo cargo ou pelo órgão e veja o salário ano a ano, pela tabela oficial.',
      },
      {
        id: 'edital',
        title: 'Esse concurso compensa o seu esforço?',
        body: 'Veja quanto o cargo paga no começo e no fim da carreira antes de escolher o edital.',
      },
      {
        id: 'professor',
        title: 'Em qual rede o salário de professor cresce mais?',
        body: 'Compare o primeiro ano e o fim da carreira nas redes de ensino do simulador.',
      },
    ],
    cta: 'Simular salário',
    url: 'https://quantovouganhar.com.br/',
    campaign: 'pdf_house_promo',
  },
  {
    id: 'capitulos',
    disabled: true,
    name: 'Capítulos',
    creatives: [
      {
        id: 'comecar',
        title: 'Quer ler a Bíblia toda e não sabe como começar?',
        body: 'Escolha quantos capítulos ler por dia e o Capítulos mostra a leitura de hoje.',
      },
      // New Year text: remove it at the end of January 2027.
      {
        id: 'ano-2027',
        title: 'Leia a Bíblia inteira em 2027',
        body: 'São 3 ou 4 capítulos por dia, cerca de 10 minutos. O plano já vem dividido, dia a dia.',
        url: 'https://capitulos.app/plano-de-leitura/1-ano/',
      },
      {
        id: 'gratis',
        title: 'A Bíblia inteira, grátis e sem cadastro',
        body: 'Leia no celular, marque os capítulos e veja quanto falta para terminar.',
      },
    ],
    cta: 'Criar meu plano',
    url: 'https://capitulos.app/',
    campaign: 'pdf_house_promo',
  },
  {
    id: 'lexquest',
    name: 'LexQuest',
    creatives: [
      {
        id: 'palavra',
        title: 'Você leu a lei. Na prova, a palavra some.',
        body: 'Complete as palavras que faltam na Constituição e revise antes de esquecer. Grátis, sem cadastro.',
      },
      {
        id: 'oab',
        title: 'Vai fazer a OAB? Treine a letra da lei',
        body: 'O LexQuest marca no texto da Constituição os dispositivos que já caíram no Exame de Ordem.',
      },
      {
        id: 'plano',
        title: 'A Constituição inteira em lições de 5 minutos',
        body: 'Informe a data da prova e o LexQuest divide as lições pelos dias que você tem.',
      },
    ],
    cta: 'Montar meu plano',
    url: 'https://lexquest.com.br/',
    campaign: 'pdf_house_promo',
  },
];

/** @type {readonly Promo[]} */
export const PROMOS = ALL_PROMOS.filter((promo) => !promo.disabled);

/**
 * @param {Promo} promo
 * @param {PromoSlot} slot
 * @param {string} tool
 * @param {PromoCreative} creative
 */
export function promoHref(promo, slot, tool, creative) {
  const url = new URL(creative.url ?? promo.url);
  url.searchParams.set('utm_source', 'pdf_tools');
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', promo.campaign);
  url.searchParams.set('utm_content', tool);
  url.searchParams.set('utm_term', `${slot}-${creative.id}`);
  return url.toString();
}

/**
 * A new tab keeps the files loaded in the tool.
 *
 * @param {Promo} promo
 * @param {PromoSlot} slot
 * @param {string} tool
 * @param {string} base
 * @param {PromoCreative} creative
 */
export function renderPromo(
  promo,
  slot,
  tool,
  base,
  creative = promo.creatives[0]
) {
  const href = promoHref(promo, slot, tool, creative).replace(/&/g, '&amp;');
  const images = `${base}images/promos/${promo.id}`;
  return `<aside class="promo promo-${slot}" data-promo="${promo.id}" data-promo-slot="${slot}" aria-label="${promo.name}">
    <a class="promo-link" href="${href}" target="_blank" rel="noopener">
      <img class="promo-art" src="${images}-art.svg" alt="" width="320" height="220" />
      <span class="promo-brand"><img src="${images}-logo.svg" alt="" width="32" height="32" />${promo.name}</span>
      <strong class="promo-title">${creative.title}</strong>
      <span class="promo-body">${creative.body}</span>
      <span class="promo-cta">${promo.cta}</span>
    </a>
  </aside>`;
}
