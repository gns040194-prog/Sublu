/* Motor da calculadora de prompt (sublu.com.br/calculadora).
   Roda no navegador e no Node (testes: node calculadora/testes.js).
   Tudo por regras simples, sem chamar o Claude. Base: guias oficiais da Anthropic
   "Prompting best practices" e "Best practices for Claude Code" (dez/2026). */
(function (root) {
'use strict';

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const count = (t, re) => (t.match(re) || []).length;
const wordsOf = t => (t ? t.split(/\s+/).filter(Boolean).length : 0);

// abreviações e jeito de falar do dia a dia
const ABREV = [
 [/\bq\b/g, 'que'], [/\bvcs\b/g, 'voces'], [/\bvc\b/g, 'voce'], [/\bpq\b/g, 'porque'],
 [/\btbm\b|\btb\b/g, 'tambem'], [/\bpra\b/g, 'para'], [/\bpro\b/g, 'para o'], [/\bpros\b/g, 'para os'],
 [/\bta\b/g, 'esta'], [/\bto\b/g, 'estou'], [/\bmsg\b/g, 'mensagem'], [/\bhj\b/g, 'hoje'],
 [/\bdps\b/g, 'depois'], [/\bblz\b/g, 'beleza'], [/\bn\b/g, 'nao'], [/\bqdo\b/g, 'quando'],
 [/\bqto\b/g, 'quanto'], [/\bmto\b/g, 'muito'], [/\btd\b/g, 'tudo'], [/\bc\/\s/g, 'com '],
 [/\bdash\b/g, 'dashboard'], [/\bmerjado|mergeado|mergiado\b/g, 'merge feito']
];
const prep = raw => {
 let t = norm(raw.trim());
 for (const [re, to] of ABREV) t = t.replace(re, to);
 return t;
};

const V_IMP = 'crie|cria|monte|monta|faca|faz|escreva|escreve|analise|analisa|revise|revisa|corrija|corrige|resuma|resume|compare|compara|traduza|traduz|explique|explica|calcule|calcula|liste|gere|gera|desenvolva|desenvolve|ajuste|ajusta|melhore|melhora|organize|organiza|planeje|planeja|pesquise|procure|procura|encontre|encontra|sugira|sugere|mostre|prepare|prepara|redija|elabore|elabora|automatize|automatiza|implemente|implementa|arrume|arruma|adicione|adiciona|coloque|coloca|mande|manda|refatore|refatora|leia|aplique|aplica|troque|mude|muda|tire|tira|remova|remove|inclua|inclui|atualize|atualiza|implante|implanta|conserte|conserta|deixe|deixa|converta|converte|transforme|transforma|responda|responde|proponha|propoe|testa|publique|publica|valide|valida|verifique|verifica|confira|confere|investigue|investiga|descubra|descobre|separe|separa|classifique|classifica|padronize|padroniza|extraia|extrai|construa|constroi|ajude|bota|bote';
const V_INF = 'criar|montar|fazer|escrever|analisar|revisar|corrigir|resumir|comparar|traduzir|explicar|calcular|listar|gerar|desenvolver|ajustar|melhorar|organizar|planejar|pesquisar|procurar|encontrar|sugerir|preparar|elaborar|automatizar|implementar|arrumar|adicionar|colocar|mandar|refatorar|ler|aplicar|trocar|mudar|tirar|remover|incluir|atualizar|implantar|consertar|converter|transformar|responder|propor|testar|publicar|validar|verificar|conferir|construir|ajudar';

const R = {
 verb: new RegExp('\\b(' + V_IMP + '|' + V_INF + '|preciso|quero|queria|gostaria|ajuda|lista|teste|pesquisa|mostra|troca)\\b'),
 imp: new RegExp('\\b(' + V_IMP + ')\\b', 'g'),
 // pedido de fazer algo escrito como pergunta ("conseguimos criar...?", "pode montar...?")
 askDo: new RegExp('\\b(quero|queria|gostaria de|preciso|conseguimos|consegue|consegues|voce consegue|pode|podemos|poderia|da para|e possivel|tem como|vamos)\\s+(\\w+\\s+){0,2}(' + V_INF + ')\\b'),
 askStart: /^\s*(o que|qual|quais|quanto|quantos|quantas|quando|onde|como|por que|porque|quem|existe|vale a pena|diferenca entre|o que significa|me explica)\b/,
 why: /\b(para que|para eu|para (o|a|os|as|meu|minha|nosso|nossa|ser|usar|poder|apresentar|mandar|enviar|substituir|decidir|entender|ajudar|achar|facilitar|evitar|ganhar|economizar|reduzir|acompanhar)|porque|pois|objetivo|finalidade|a ideia e|serve para|vai servir|com o fim|meta e|quero usar|uso para)\b/,
 why2: /\bpara (um|uma)\b|\bpara \w+(ar|er|ir)\b/,
 done: /\b(formato|tabela|lista|planilha|excel|xlsx|csv|pdf|documento|slides?|apresentacao|em topicos|topicos|paragrafos?|palavras|linhas|caracteres|pronto e|pronto quando|esta pronto|fica pronto|deve ter|deve conter|precisa ter|com as colunas|entregue|entrega|resultado|saida|json|markdown|resumo de|passo a passo|grafico|dashboard|campos?|curto|curta|detalhado|com titulo|tom|em uma frase|bullet|pros e contras|comparativo|ranking|voltar a (rodar|funcionar)|funcionando|funcionar|(?<!nao )funciona|sem erro|teste|testes|aparecer|aparece|salvar|grava|codigo completo|so o trecho)\b/g,
 doneN: /\b\d+\s*(palavras|linhas|itens|topicos|slides|paginas|minutos|frases|paragrafos|opcoes|exemplos|colunas)\b/,
 ctx: /\b(contexto|hoje|atualmente|eu sou|sou (o|a|um|uma)|trabalho|minha empresa|meu time|minha equipe|o time|cliente|publico|dados|arquivo|anexo|anexa|anexada|anexado|anexei|segue|abaixo|base|colunas?|versao|ja tentei|tentei|tenho|uso|usamos|estou usando|o problema|erro|acontece|quando eu|situacao|cenario|historico|reuniao|projeto|transcricao|planilha atual|que usamos|colega|chefe|amigo|familia|artefato|que ja existe|existente|atual|hoje (o|a)|react|supabase|power bi|excel)\b/g,
 lim: /\b(nao|sem|evite|evitar|nunca|apenas|somente|so|no maximo|maximo|ate|prazo|orcamento|limite|regras?|restricao|mantenha|manter|obrigatorio|precisa ser|tem que|em portugues|portugues|ingles|pt-br|gratis|gratuito|pagas?)\b/g,
 // tirar frases negadas sobre as próprias regras ("não sei o formato", "sem contexto")
 negMeta: /\b(nao (sei|tenho|tem|ha|defini|pensei|sei qual)( (o|a|os|as|nenhum|nenhuma|um|uma))?|sem) (formato|contexto|limites?|regras?|ideia|objetivo|prazo|detalhes?|nocao)\b/g,
 vague: /\b(alguma coisa|qualquer coisa|algo legal|algo bom|sei la|sem ideia|nao sei por onde|o que voce acha|tipo assim|essas coisas|aquelas coisas|umas coisas|coisa (legal|boa)|faz ai|qualquer um|nao sei(?! (usar|como|se|qual|o que|onde|quando|fazer|mexer)))/g,
 // complexidade de verdade (não basta citar "app" ou "login")
 cx: /\b(sistema|do zero|arquitetura|integracao|integrar|refator\w*|migr\w*|inteiro|inteira|estrategia|profund\w*|banco de dados|autenticacao|deploy|multiplas|relatorio completo|completo|completa)\b/g,
 build: /\b((criar|montar|cria|crie|monte|monta|fazer|faz|faca|desenvolver|desenvolva|construir|construa)\s+(um|uma)\s+(\w+\s+){0,1}(app|aplicativo|sistema|site|calculadora|ferramenta|plataforma)|do zero|novo app|novo sistema|app novo|sistema novo|aplicativo novo|criar um (app|aplicativo|sistema|site)|cria um (app|aplicativo|sistema|site)|crie um (app|aplicativo|sistema|site)|monte um (app|aplicativo|sistema|site)|monta um (app|aplicativo|sistema|site)|refator\w*|migr\w*|arquitetura)\b/,
 change: /\b(adicion\w*|inclu\w*|coloc\w*|corrig\w*|corrij\w*|arrum\w*|consert\w*|ajust\w*|mud\w*|troc\w*|atualiz\w*|remov\w*|tir[ae]|tirar|implant\w*|na tela|da tela|nova tela|tela nova|botao|campo|filtro|coluna|cor|menu|cabecalho|layout)\b/,
 multi: /\b(todas as|todos os|varias|varios|cada)\s+(\w+\s+){0,2}(telas?|paginas?|modulos?|arquivos?|componentes?|formularios?)\b|\btelas\b.{0,40}\btelas\b/,
 seq: /\b(depois|em seguida|por fim|por ultimo|primeiro|etapas?|passo \d)\b/g,
 bug: /\b(bug|erro|nao (funciona|grava|salva|abre|carrega|aparece)|quebr\w*|travando|trava)\b/,
 // promessa de mandar depois ("vou mandar o print") não conta como enviado
 promise: /\b(vou|irei|iremos|vamos|eu vou|depois eu|ja ja eu|ja ja) (te |lhe )?(mandar|enviar|anexar|passar|colar|mando|envio)\b[^.;\n]*|\b(mando|envio|anexo) (o |a |um |uma )?(\w+ )?(depois|em seguida|ja ja)\b/g,
 // coisas que o Claude não viu ("os dados que trouxeram na daily")
 unseen: /\bque (o|a|os|as) (\w+ ){0,2}(trouxe|trouxeram|falou|falaram|pediu|pediram|mandou|mandaram|passou|passaram|disse|disseram)\b|\b(o )?que (combinamos|falamos|conversamos|decidimos|vimos)\b|\bcomo (eu )?(te )?(falei|disse|pedi)\b|\bo que (eu )?(te )?(passei|mandei|falei)\b|\baquel[ea] (arquivo|print|documento|planilha|tela|lista)\b/,
 // 4 extras
 example: /\b(igual (a|ao|as|aos|à)|parecid[oa]|exemplo|modelo de|referencia|print|imagem|anexo|anexei|mockup|no padrao|seguindo o padrao|mesmo (estilo|padrao|jeito)|como (a|o) (tela|pagina) de|como na|como no)\b/,
 keep: /\b(nao (mude|mexa|altere|toque|mexer|mudar|alterar|mexe|muda)|sem (mudar|mexer|alterar)|mantenha|manter|deixe como esta|o resto (fica|igual|como esta)|so (essa|esta|nessa|nesta|nesse|neste)|apenas (essa|esta|nessa|nesta|nesse|neste))\b/,
 deliver: /\b(codigo completo|so o trecho|apenas o trecho|so a parte|passo a passo|arquivo inteiro|diff|abra um pr|abre um pr|pull request|commit|direto no (arquivo|artefato|codigo)|atualize o artefato|atualiza o artefato|me mostre o codigo|so o codigo|em um arquivo)\b/,
 mixed: /\b(outra coisa|alem disso|aproveita e|aproveitando|tambem quero|e ainda|ah,? e)\b/
};

const T = {
 rapida: { n: 'Pergunta rápida', w: [80, 5, 10, 5], re: /\b(o que e|qual|quais|quanto|quando|significa|diferenca entre|como se|como faco|vale a pena|existe)\b/g },
 texto: { n: 'Escrita e texto', w: [25, 30, 25, 20], re: /\b(escreva|escrever|texto|e-?mail|mensagem|post|legenda|carta|resumo|resuma|resumir|traduza|traduzir|redacao|roteiro|revise o texto|redija|ata|comunicado|discurso|artigo|tom|responder|responda|resposta)\b/g },
 analise: { n: 'Análise de dados', w: [25, 25, 30, 20], re: /\b(analise|analisar|dados|planilha|power bi|dax|indicadores?|kpis?|relatorios?|tendencia|calcule|calcular|base de|numeros|metricas?|vendas|estoque|comparar|compare|dashboard)\b/g },
 codigo: { n: 'Código e apps', w: [25, 25, 30, 20], re: /\b(codigo|script|funcao|app|aplicativo|apps|site|bug|erro|sql|python|javascript|typescript|react|api|deploy|power apps|power automate|supabase|github|pr|componente|telas?|html|css|banco de dados|login|botao|layout|artefato|calculadora|ferramenta|performance|arquivos|repositorio|filtro|formulario|menu|crm)\b/g },
 pesquisa: { n: 'Pesquisa', w: [30, 25, 20, 25], re: /\b(pesquise|pesquisar|pesquisa|busque|buscar|procure|fontes|mercado|opcoes|melhores|noticias|atual|atuais|preco|precos|concorrentes|tendencias|onde comprar)\b/g }
};

// preço de saída por milhão de tokens na API (nov/2026)
const M = [{ k: 'haiku', n: 'Haiku 5.5', p: 0.5 }, { k: 'sonnet', n: 'Sonnet 5.5', p: 10 }, { k: 'opus', n: 'Opus 5.5', p: 20 }, { k: 'fable', n: 'Fable 5.2', p: 40 }];
// [modelo, esforço (0 baixo, 1 médio, 2 alto), motivo]; médio é o padrão dos modelos atuais
const REC = {
 rapida: [['haiku', 0, 'Pergunta direta: o menor modelo responde bem e quase não gasta.'], ['sonnet', 0, 'Pergunta com algum raciocínio: Sonnet com pouco esforço resolve.'], ['sonnet', 1, 'Pergunta que pede análise: Sonnet no esforço padrão; Opus ainda não compensa.']],
 texto: [['haiku', 0, 'Texto curto e simples: Haiku escreve bem e é o mais barato.'], ['sonnet', 0, 'Texto com tom e estrutura: Sonnet acerta o tom gastando pouco.'], ['sonnet', 1, 'Texto longo ou importante: Sonnet no esforço padrão. Opus só se for decisivo.']],
 analise: [['sonnet', 0, 'Análise pequena: Sonnet com pouco esforço dá conta.'], ['sonnet', 1, 'Análise com várias partes: Sonnet no esforço padrão.'], ['opus', 1, 'Muitos dados e conclusões que importam: Opus no esforço padrão.']],
 codigo: [['sonnet', 1, 'Mudança no que já existe: Sonnet no esforço padrão resolve e custa metade do Opus.'], ['opus', 1, 'Mudança em várias partes: Opus no esforço padrão.'], ['opus', 2, 'App ou sistema do zero, ou mudança na base dele: Opus com esforço alto erra menos e evita retrabalho.']],
 pesquisa: [['sonnet', 0, 'Busca simples: Sonnet com pouco esforço.'], ['sonnet', 1, 'Pesquisa comparando opções: Sonnet no esforço padrão.'], ['opus', 1, 'Pesquisa profunda com conclusão: Opus no esforço padrão.']]
};
const RULES = [
 { n: 'O que é e para quê', miss: 'Diga o que você quer e para que vai usar: o Claude acerta mais quando sabe o porquê.', hint: 'O que é e para quê: ' },
 { n: 'Como é o pronto', miss: 'Diga o formato e como saber que ficou pronto (ex.: "o filtro funciona junto com a busca").', hint: 'Como é o pronto: (formato, tamanho e como saber que ficou pronto)' },
 { n: 'O que eu não enxergo', miss: 'Dê o que o Claude não tem como ver: situação, dados, o que já tentou.', hint: 'O que você não enxerga: (contexto, dados, o que já tentei)' },
 { n: 'Os limites', miss: 'Diga as regras: o que pode, o que não pode, prazo.', hint: 'Limites: (regras, o que não mexer, prazo)' }
];

// textos de exemplo da própria página (entre parênteses): não valem como resposta
const HINTS = new Set(['ja esta no seu pedido', 'formato, tamanho e como saber que ficou pronto', 'contexto, dados, o que ja tentei',
 'regras, o que nao mexer, prazo', 'ex.: tabela com 3 colunas, texto de ate 150 palavras', 'o que nao fazer, regras, prazo']);
const NOTE = /^\s*(complete as partes entre parenteses.*|seu pedido (ja cobre|esta bom).*|o resumo do projeto vai junto.*|antes de fazer, me mostre um plano em topicos e espere meu ok\.?)\s*$/i;

function evaluate(rawIn, summaryIn) {
 // tira os textos de exemplo e os rótulos do modelo: só conta o que a pessoa escreveu
 let raw = (rawIn || '').replace(/\(([^()\n]{0,90})\)/g, (m, inner) => HINTS.has(norm(inner).trim().replace(/\s+/g, ' ')) ? '' : m);
 const hadPlanLine = /antes de fazer, me mostre um plano/i.test(norm(raw));
 // regra escrita no próprio campo ("Limites: ...") com conteúdo de verdade vale pelo menos "fraco"
 const floor = [0, 0, 0, 0];
 const LAB = [/^o que e e para que$/, /^como e o pronto$/, /^o que voce nao enxerga$/, /^limites$/];
 for (const line of norm(raw).split('\n')) {
  const m = line.match(/^\s*([^:]{4,30}):(.*)$/); if (!m) continue;
  const i = LAB.findIndex(re => re.test(m[1].trim())); if (i < 0) continue;
  const body = prep(m[2]).replace(R.promise, ' ');
  if (wordsOf(body) >= 4 && !isFiller(body)) floor[i] = .5;
 }
 // campos opcionais da aba Montar: o rótulo sozinho não conta, só o que vem depois dele
 const labEx = /^\s*exemplo ou refer[êe]ncia\s*:\s*\S/im.test(raw);
 const labEnt = /^\s*formato da entrega\s*:\s*\S/im.test(raw);
 raw = raw.replace(/^\s*(o que [ée] e para qu[êe]|como [ée] o pronto|o que voc[êe] n[ãa]o enxerga|limites|contexto do projeto|exemplo ou refer[êe]ncia|formato da entrega)\s*:/gim, '');
 raw = raw.split('\n').filter(l => !NOTE.test(norm(l))).join('\n');
 const t0 = prep(raw);
 const words = wordsOf(t0);
 if (!words) return null;
 const sum = prep(summaryIn || '');
 const sw = wordsOf(sum);
 const tokens = Math.round(raw.trim().length / 3.6);
 const sumTokens = Math.round((summaryIn || '').trim().length / 3.6);
 const promised = count(t0, R.promise) > 0;
 const t = t0.replace(R.negMeta, ' ').replace(R.promise, ' ');      // conta regras sem frases negadas nem promessas
 const unseen = R.unseen.test(t0) && !/\b(segue|abaixo|colei|anexei|em anexo|transcricao)\b/.test(t);
 const vague = count(t0, R.vague);

 // tipo do pedido
 const startsAsk = R.askStart.test(t0);
 const isAsk = /\?/.test(raw) || startsAsk;
 const askDo = R.askDo.test(t0);
 const doReq = count(t0, R.imp) > 0 || askDo;
 const canQuick = isAsk && words <= 25 && !(doReq && !startsAsk);
 let best = 'texto', bs = 0;
 for (const k in T) {
  if (k === 'rapida' && !canQuick) continue;
  let s = count(t0, T[k].re);
  if (k === 'rapida') s += 2 + (words <= 15 ? 1 : 0);
  if (k === 'codigo') s *= 1.2;
  if (s > bs) { bs = s; best = k; }
 }
 if (!bs) {
  const sk = sw ? Object.keys(T).filter(k => k !== 'rapida').map(k => [k, count(sum, T[k].re)]).sort((a, b) => b[1] - a[1])[0] : null;
  best = canQuick ? 'rapida' : sk && sk[1] ? sk[0] : 'texto';
 }

 // as 4 regras
 const f = [0, 0, 0, 0];
 f[0] = (R.verb.test(t0) ? .5 : 0) + (R.why.test(t) || R.why2.test(t) ? .4 : 0) + (words >= 12 ? .1 : 0);
 if (best === 'rapida') f[0] = Math.max(f[0], words >= 5 ? .9 : .7);
 const d = count(t, R.done) + count(t, /\b(pronto e|pronto quando|fica pronto quando|esta pronto quando)\b/g) + (R.doneN.test(t) ? 2 : 0); f[1] = [0, .5, .8, 1][Math.min(d, 3)];
 const c = count(t, R.ctx); f[2] = [0, .35, .6, .75][Math.min(c, 3)];
 if (/```|"[^"]{20,}"|\n\s*[-•*]\s/.test(raw)) f[2] += .15;
 if (/\d/.test(t)) f[2] += .05;
 if (!vague) { if (words >= 40) f[2] += .1; if (words >= 80) f[2] += .1; }
 const hasSummary = sw >= 5;
 if (hasSummary) f[2] += sw >= 40 ? .6 : sw >= 15 ? .45 : .25;
 const l = count(t, R.lim); f[3] = [0, .5, .8, 1][Math.min(l, 3)];
 for (let i = 0; i < 4; i++) f[i] = Math.max(f[i], floor[i]);
 if (unseen) f[2] = Math.min(f[2], .45);
 if (vague) { f[0] *= Math.max(0, 1 - .35 * vague); f[1] *= Math.max(0, 1 - .25 * vague); f[2] *= Math.max(0, 1 - .2 * vague); }
 // palavras soltas: muita palavra-chave e pouca frase
 const hits = count(t, R.done) + count(t, R.ctx) + count(t, R.lim);
 const stuffed = words >= 6 && hits / words > .45;
 for (let i = 0; i < 4; i++) f[i] = Math.min(1, stuffed ? f[i] * .25 : f[i]);

 // complexidade
 const steps = count(raw, /\n\s*([-•*]|\d+[.)])\s/g) + count(t0, R.seq);
 const multi = R.multi.test(t0);
 const build = R.build.test(t0);
 const change = R.change.test(t0) && !build;
 let lv = 1; if (words > 60) lv++; if (words > 150) lv++;
 lv += Math.min(2, count(t0, R.cx)); if (build) lv += 2; if (steps >= 3) lv++; if (multi) lv++;
 if (best === 'rapida') lv = Math.min(lv, words > 25 ? 2 : 1);
 let level = lv <= 1 ? 0 : lv <= 3 ? 1 : 2;
 // código mexendo no que já existe (tela, botão, campo): fica no Sonnet
 const routine = best === 'codigo' && change && !count(t0.replace(/\bcompleto\b/g, ''), R.cx);
 if (routine) level = 0;

 // nota: em pedido simples, contexto e limites pesam metade
 const w = T[best].w.map((x, i) => level === 0 && i >= 2 && !routine ? x / 2 : x), tw = w.reduce((a, x) => a + x, 0);
 let score = Math.round(f.reduce((a, x, i) => a + x * w[i], 0) * 100 / tw);
 const mixed = R.mixed.test(t0) || (count(t0, R.imp) >= 3 && count(t0, R.seq) === 0 && /[.;!?]\s+\S/.test(raw));
 if (mixed) score = Math.round(score * .85);
 const r = REC[best][level];
 let model = r[0], effort = r[1], why = r[2];
 if (best === 'codigo' && R.bug.test(t0)) why += ' Se o erro for difícil de achar, suba o esforço para alto.';
 if (routine && multi) why = 'Mesma mudança em várias telas: Sonnet no esforço padrão dá conta, com plano antes.';
 const missing = f.map((x, i) => ({ i, x, need: T[best].w[i] >= 20 })).filter(o => o.x < .5);

 // planejar antes de executar?
 let plan = 0, planWhy = 'Pedido direto, de uma etapa só: pode executar sem plano.';
 if (steps >= 3) { plan = 1; planWhy = 'Pedido em várias etapas: peça o plano primeiro e aprove antes de executar.' + (score < 40 ? ' E complete o pedido antes de mandar.' : ''); }
 else if (score < 40) { plan = 2; planWhy = 'Primeiro arrume o pedido: plano feito em cima de pedido vago também sai vago.'; }
 else if (level === 2 || multi || (best === 'codigo' && level >= 1 && !routine)) { plan = 1; planWhy = best === 'codigo' ? 'Mexe em várias partes do código: peça o plano, confira e só então mande executar. Errar no plano custa pouco; refazer código custa muito.' : 'Pedido grande ou com várias etapas: peça o plano primeiro e aprove antes de executar.'; }

 const followUp = /^\s*(ficou|esta|agora|tambem|e |mas |beleza|ok|show|perfeito|merge feito|feito|pronto|isso|ainda|mudou|deu certo|funcionou)/.test(t0) && words <= 30;
 if (followUp && plan === 2) { plan = 0; planWhy = 'Continuação de conversa: siga o plano que já foi combinado nela.'; }

 // 4 extras que ajudam (não mudam a nota, só orientam)
 const extras = [];
 const visual = best === 'codigo' || best === 'texto';
 if (visual) extras.push({ k: 'exemplo', n: 'Exemplo ou referência', ok: labEx || R.example.test(t) || R.example.test(sum), tip: promised ? 'Mande o print junto com o pedido: prometido para depois, o Claude começa sem ele.' : best === 'codigo' ? 'Mande um print ou diga "igual à tela X": vale mais que descrever.' : 'Cole um exemplo do tom ou formato que você quer.' });
 if (best === 'codigo' && change) extras.push({ k: 'naomexer', n: 'O que não mexer', ok: R.keep.test(t0), tip: 'Diga o que tem que ficar como está (ex.: "não mude o resto do layout").' });
 if (best === 'codigo') extras.push({ k: 'entrega', n: 'Formato da entrega', ok: labEnt || R.deliver.test(t0) || R.deliver.test(sum), tip: 'Diga se quer o código completo, só o trecho alterado ou direto no arquivo.' });
 extras.push({ k: 'umpor', n: 'Um pedido por vez', ok: !mixed, tip: 'Parece ter mais de uma tarefa misturada: mande uma por vez ou numere as etapas.' });

 // dicas para gastar menos na conversa
 const tips = [];
 if (followUp) tips.push('Parece continuação de uma conversa: aí o Claude já tem o contexto, e nota baixa aqui é normal. Diga só o que mudar.');
 if (askDo && isAsk) tips.push('Se você quer que ele faça, peça direto ("crie", "ajuste"). Escrito como pergunta ("consegue...?"), ele pode só sugerir.');
 if (score < 40 && !followUp) tips.push('Se ainda não sabe bem o que quer, peça: "Me faça perguntas até dar para escrever o pedido completo."');
 if (hasSummary) tips.push('Guarde esse resumo nas instruções do projeto no app do Claude, ou no CLAUDE.md no Claude Code: assim não precisa colar toda vez.');
 tips.push('Uma conversa nova para cada tarefa (no Claude Code, /clear): conversa longa relê tudo a cada mensagem e gasta mais.');
 if (best === 'codigo') tips.push('Mande o arquivo ou o print em vez de descrever, e só o que importa para a tarefa.');
 tips.push('Se corrigiu duas vezes e ainda não acertou, comece uma conversa nova com um pedido melhor em vez de uma terceira correção.');

 return { plan, planWhy, type: best, typeName: T[best].n, level, score, f, w: T[best].w, missing, model, effort, why, words, tokens, sumTokens, hasSummary, extras, tips: tips.slice(0, 3), mixed, stuffed, vague, followUp, routine, multi, steps, unseen, promised, hadPlanLine, bug: R.bug.test(t0) };
}

// aba Montar: um campo por regra + 3 opcionais. Monta o pedido e avalia com a mesma nota da aba Avaliar.
const FIELDS = [
 { k: 'oque', n: 'O que é e para quê', rule: 0, ph: 'Ex.: Adicionar um filtro por cidade na tela de clientes, para o time achar um cliente mais rápido.' },
 { k: 'pronto', n: 'Como é o pronto', rule: 1, ph: 'Ex.: O filtro aceita mais de uma cidade e funciona junto com a busca que já existe.' },
 { k: 'contexto', n: 'O que você não enxerga', rule: 2, ph: 'Ex.: A tela é em React e lista os clientes do Supabase. Hoje só tem busca por nome.' },
 { k: 'limites', n: 'Limites', rule: 3, ph: 'Ex.: Não use biblioteca nova, tudo em português, até sexta.' },
 { k: 'exemplo', n: 'Exemplo ou referência', ph: 'Ex.: Igual ao filtro da tela de pedidos (mande o print junto).' },
 { k: 'naoMexer', n: 'Não mexa em', ph: 'Ex.: O resto do layout e a busca atual.' },
 { k: 'entrega', n: 'Formato da entrega', ph: 'Ex.: Só o trecho alterado, com o nome do arquivo.' }
];
// resposta de enchimento ("ok", "sei lá", "-") vale como campo vazio
const FILLER = new Set(['ok', 'okay', 'sim', 'nao', 'nada', 'nenhum', 'nenhuma', 'sei la', 'nao sei', 'nao sei ainda', 'ainda nao sei', 'tanto faz', 'qualquer',
 'qualquer coisa', 'qualquer um', 'idk', 'na', 'n a', 'nd', 'tbd', 'a definir', 'depois', 'depois vejo', 'ver depois', 'vejo depois', 'teste', 'test', 'asdf',
 'normal', 'padrao', 'o de sempre', 'do jeito que for', 'voce decide', 'voce que sabe', 'sem', 'sem ideia', 'nenhuma ideia', 'nada ainda', 'nada por enquanto',
 'ja sabe', 'voce sabe', 'tudo', 'nada demais', 'nao tem', 'nao ha', 'nenhum limite', 'sem limites', 'sem limite', 'livre', 'xxx', 'xx']);
function isFiller(v) {
 const a = norm(v || '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
 const b = prep(a).replace(/\s+/g, ' ').trim();
 return a.replace(/[^a-z0-9]/g, '').length < 3 || FILLER.has(a) || FILLER.has(b) || /^(\w)\1*$/.test(a.replace(/\s/g, ''));
}
function build(fields, summary) {
 const lines = [], used = {}, filler = [];
 for (const fd of FIELDS) {
  const v = String((fields || {})[fd.k] || '').trim();
  if (!v) continue;
  if (isFiller(v)) { filler.push(fd.k); continue; }
  used[fd.k] = true;
  lines.push(fd.n + ': ' + v);
 }
 const text = lines.join('\n');
 return { text, used, filler, res: text ? evaluate(text, summary) : null };
}

const api = { evaluate, build, isFiller, FIELDS, M, REC, RULES, T };
root.SubluCalc = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
