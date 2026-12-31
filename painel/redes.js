// Página Redes (22/12/2026): Instagram, Facebook, Threads, Kwai e TikTok num lugar só.
// O TikTok saiu em 21/12/2026 e voltou em 24/12/2026 (pedido do dono do app), digitado à mão como o Kwai.
// Lê admin_social_stats(p_dias) (ver supabase/redes-sociais.sql do Pós-Crédito), admin_link_views() e admin_link_signups()
// (ver supabase/links-por-rede.sql). Grava Kwai e TikTok à mão por admin_social_save (só administrador), um vídeo por linha.
// O placar de contas do app vem de admin_social_contas() (supabase/painel-redes-fase1.sql): lê auth.users na hora,
// com a meta de contas novas por mês — ninguém digita e ninguém precisa pedir atualização.
// Regra da página: número velho nunca parece de hoje. Todo número mostra quando foi coletado e de onde veio,
// e coleta que falhou vira alerta, nunca zero.

// Cores conferidas para fundo branco e para daltonismo, na ordem da pilha: não troque uma sem conferir o conjunto.
export const REDES_SOCIAIS = [
  { id: 'instagram', nome: 'Instagram', cor: '#ee7fac' },
  { id: 'facebook', nome: 'Facebook', cor: '#257de0' },
  { id: 'threads', nome: 'Threads', cor: '#008a17' },
  { id: 'kwai', nome: 'Kwai', cor: '#f47230', manual: true },
  // Sem link de divulgação: o TikTok saiu da página Divulgação em 21/12/2026 e ainda não voltou para lá.
  { id: 'tiktok', nome: 'TikTok', cor: '#6a4ce2', manual: true },
]
/** Redes digitadas à mão no formulário da página (sem acesso oficial) */
export const REDES_MANUAIS = REDES_SOCIAIS.filter((r) => r.manual)
// Ordem das barras empilhadas (de baixo para cima)
const PILHA = ['kwai', 'tiktok', 'instagram', 'facebook', 'threads']

export const ORIGENS = {
  api_meta: { rotulo: 'API Meta', cor: '#34d399', explica: 'coletado pela Meta, 1x por dia de madrugada' },
  muse: { rotulo: 'Muse', cor: '#c4b5fd', explica: 'lido pelo Muse enquanto a coleta oficial não existe' },
  manual: { rotulo: 'Manual', cor: '#fb923c', explica: 'digitado por você no painel' },
  publico: { rotulo: 'Público', cor: '#9db3ab', explica: 'lido no perfil público' },
}

export const PERIODOS = [7, 30, 90]
const CHAVE_PERIODO = { 7: 'semana', 30: 'mes', 90: 'tres_meses' }

const H = 3600e3
const num = (v) => (v == null || !Number.isFinite(Number(v)) ? null : Number(v))

/** 'AAAA-MM-DD' e 'HH:MM' de um instante, no horário de São Paulo */
export function emSP(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(d)).map((x) => [x.type, x.value]))
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` }
}
const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
const diasEntre = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5)
const somaDia = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }

/**
 * Quão novo é o último número de uma rede.
 * estado: 'ok' | 'velho' (amarelo) | 'falha' (vermelho) | 'sem' (nunca coletado).
 * Coleta automática: velho depois de 30 h, falha depois de 72 h. À mão (Kwai, TikTok): velho com 3+ dias, falha com 10+.
 * Se a última tentativa de coleta falhou (e é mais nova que o último número), é falha na hora.
 */
export function frescor(rede, agora = new Date()) {
  const u = rede && rede.ultimo
  const c = rede && rede.ultima_coleta
  if (!u) {
    if (c && c.ok === false) return { estado: 'falha', texto: 'Nenhum número ainda · coleta falhando' }
    return { estado: 'sem', texto: 'Nenhuma coleta ainda' }
  }
  const em = emSP(u.em), hoje = emSP(agora).dia
  const d = diasEntre(em.dia, hoje)
  const horas = (new Date(agora) - new Date(u.em)) / H
  const falhou = c && c.ok === false && new Date(c.em) >= new Date(u.em)
  const manual = u.fonte === 'manual'
  const quando = d === 0 ? `hoje, ${em.hora}` : d === 1 ? `ontem, ${em.hora}` : `há ${d} dias (${ddmm(em.dia)})`
  if (falhou) return { estado: 'falha', texto: `Número de ${ddmm(em.dia)} · coleta falhando` }
  if (manual) {
    const estado = d >= 10 ? 'falha' : d >= 3 ? 'velho' : 'ok'
    return { estado, texto: `Digitado ${quando}` }
  }
  const estado = horas > 72 ? 'falha' : horas > 30 ? 'velho' : 'ok'
  return { estado, texto: `Coletado ${quando}` }
}

/** Alertas do topo da página: falha primeiro, depois número velho e redes sem coleta. Nunca um zero calado. */
export function alertas(stats, agora = new Date()) {
  if (!stats) return [{ nivel: 'aviso', titulo: 'A página Redes ainda não tem de onde ler.', texto: 'Ela começa a mostrar números depois que o script redes-sociais.sql for rodado no Supabase do Pós-Crédito.' }]
  const out = [], sem = []
  for (const r of stats.redes || []) {
    const info = REDES_SOCIAIS.find((x) => x.id === r.rede)
    if (!info) continue
    const f = frescor(r, agora), c = r.ultima_coleta
    if (f.estado === 'falha') {
      const desde = r.ultimo ? ` desde ${ddmm(emSP(r.ultimo.em).dia)}` : ''
      const motivo = c && c.ok === false && c.mensagem ? ` A última tentativa disse: “${c.mensagem}”.` : ''
      out.push({ nivel: 'falha', rede: r.rede, titulo: `${info.nome} sem números novos${desde}.`, texto: `${motivo} O card mostra o último número bom, marcado como antigo.`.trim(), manual: !!(r.ultimo && r.ultimo.fonte === 'manual') })
    } else if (f.estado === 'velho') {
      const manual = r.ultimo.fonte === 'manual'
      out.push({ nivel: 'aviso', rede: r.rede, titulo: `${info.nome} ${manual ? 'atualizado' : 'coletado'} ${f.texto.replace(/^(Digitado|Coletado) /, '')}.`, texto: manual ? `O ${info.nome} não tem acesso oficial, então os números entram à mão. Leva 30 segundos.` : 'A coleta diária não trouxe número novo. Vale conferir se ela rodou.', manual })
    } else if (f.estado === 'sem') sem.push(info)
  }
  if (sem.length) out.push({ nivel: 'aviso', titulo: `Ainda sem números: ${sem.map((x) => x.nome).join(', ')}.`, texto: 'Aparecem depois da primeira coleta (ou, no Kwai e no TikTok, do primeiro envio do formulário abaixo).', manual: sem.some((x) => x.manual) })
  return out.sort((a, b) => (a.nivel === b.nivel ? 0 : a.nivel === 'falha' ? -1 : 1))
}

/** Views do dia de uma linha: a da conta, ou (sem ela, como no Kwai e no TikTok) o que os posts ganharam. null = sem número. */
const viewsDoDia = (x) => (num(x.views) != null ? num(x.views) : num(x.views_posts))

/**
 * Placar de contas do app, do admin_social_contas() (Fase 1): total, novas no mês, meta e o recorte por rede.
 * Retorna null quando a leitura não veio (script painel-redes-fase1.sql ainda não rodou) — a página mostra
 * o aviso no lugar do número, nunca um zero inventado.
 */
export function resumoContasApp(dados) {
  if (!dados || typeof dados !== 'object') return null
  const total = num(dados.total_contas), novasMes = num(dados.novas_mes_atual)
  if (total == null || novasMes == null) return null
  const meta = num(dados.meta_mensal) ?? 5
  const faltam = num(dados.faltam_meta) ?? Math.max(meta - novasMes, 0)
  const porRede = Object.entries(dados.por_rede_mes || {}).map(([id, v]) => {
    const info = REDES_SOCIAIS.find((x) => x.id === id)
    return { id, nome: info ? info.nome : id === 'sem-rede' ? 'Sem rede marcada' : id, cor: info ? info.cor : '#9db3ab', n: num(v) ?? 0 }
  }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)
  return { total, novasMes, novasMesAnterior: num(dados.novas_mes_anterior), novas30d: num(dados.novas_30d), meta, faltam, batida: faltam <= 0 && novasMes > 0, porRede }
}

/**
 * Junta tudo no formato da página.
 * stats: admin_social_stats(dias) ou null; visitas: admin_link_views() ou null; contas: admin_link_signups() ou null.
 * contasDoProjeto: textos das contas (ex.: { instagram: '@poscreditoapp' }), de painel/projetos.js.
 * contasApp: admin_social_contas() ou null (placar automático de contas do app, Fase 1).
 */
export function resumoRedes(stats, visitas, contas, { dias = 30, agora = new Date(), contasDoProjeto = {}, marcos = [], contasApp = null } = {}) {
  const periodo = PERIODOS.includes(Number(dias)) ? Number(dias) : 30
  const hoje = (stats && stats.hoje) || emSP(agora).dia
  const chave = CHAVE_PERIODO[periodo]
  const linhas = (stats && stats.dias) || []
  const porRede = Object.fromEntries(((stats && stats.redes) || []).map((r) => [r.rede, r]))
  const lista = Array.from({ length: periodo }, (_, i) => somaDia(hoje, i - periodo + 1))

  // série por dia: views e seguidores novos (diferença de um dia com número para o seguinte)
  const serie = {}
  for (const r of REDES_SOCIAIS) {
    const minhas = linhas.filter((x) => x.rede === r.id).sort((a, b) => (a.dia < b.dia ? -1 : 1))
    const views = {}, novos = {}
    let ant = null
    for (const x of minhas) {
      const v = viewsDoDia(x)
      if (v != null) views[x.dia] = v
      const s = num(x.seguidores)
      if (s != null) { if (ant != null) novos[x.dia] = s - ant; ant = s }
    }
    serie[r.id] = { views, novos }
  }
  const dia = (metrica) => lista.map((d) => {
    const partes = PILHA.map((id) => ({ rede: id, n: serie[id][metrica][d] ?? null }))
    return { dia: d, partes, total: partes.reduce((a, p) => a + Math.max(0, p.n || 0), 0) }
  })

  const cards = REDES_SOCIAIS.map((info) => {
    const r = porRede[info.id] || { rede: info.id }
    const f = frescor(r, agora)
    const seg = num(r.seguidores_ultimo)
    const var7 = seg != null && num(r.seguidores_7d) != null ? seg - num(r.seguidores_7d) : null
    const var30 = seg != null && num(r.seguidores_30d) != null ? seg - num(r.seguidores_30d) : null
    const vs = Object.entries(serie[info.id].views).filter(([d]) => d >= lista[0])
    const viewsPeriodo = vs.length ? vs.reduce((a, [, v]) => a + v, 0) : null
    const c = contas ? num((contas[info.id] || {})[chave]) ?? 0 : null
    return {
      ...info, conta: contasDoProjeto[info.id] || '', origem: r.ultimo ? ORIGENS[r.ultimo.fonte] || null : null,
      seguidores: seg, var7, var30, desde: r.primeira_coleta || null, viewsPeriodo, contas: c, frescor: f,
      curtidasPerfil: r.ultimo ? num(r.ultimo.total_likes) : null,
    }
  })

  const funil = REDES_SOCIAIS.map((info) => {
    const card = cards.find((x) => x.id === info.id)
    const v = visitas ? num((visitas[info.id] || {})[chave]) ?? 0 : null
    const c = card.contas
    const taxa = c != null && v ? (c >= 3 ? Math.round((1000 * c) / v) / 10 : 'poucos') : null
    const por100 = card.viewsPeriodo && v != null ? Math.round((1000 * v) / card.viewsPeriodo) / 10 : null
    return { ...info, views: card.viewsPeriodo, visitas: v, contas: c, taxa, por100, coletaFalhando: card.frescor.estado === 'falha' }
  }).sort((a, b) => (b.views || 0) + (b.visitas || 0) * 50 - ((a.views || 0) + (a.visitas || 0) * 50))

  const posts = ((stats && stats.posts) || []).filter((p) => REDES_SOCIAIS.some((r) => r.id === p.rede)).map((p) => {
    const card = cards.find((x) => x.id === p.rede)
    const exibido = p.exibido && typeof p.exibido === 'object' ? Object.fromEntries(CAMPOS.filter((k) => typeof p.exibido[k] === 'string' && p.exibido[k]).map((k) => [k, p.exibido[k].slice(0, 12)])) : {}
    return { ...p, nomeRede: card.nome, cor: card.cor, velho: (new Date(agora) - new Date(p.coletado_em)) / H > 30, dataPost: p.publicado_em ? ddmm(emSP(p.publicado_em).dia) : null, dataNumero: ddmm(emSP(p.coletado_em).dia), manual: p.fonte === 'manual', pago: p.pago === true, exibido, arredondado: Object.keys(exibido).length > 0 }
  })

  const marcosNoPeriodo = (marcos || []).filter((m) => m && m.dia >= lista[0] && m.dia <= hoje).map((m) => ({ ...m, pos: lista.indexOf(m.dia) / lista.length }))
  return { periodo, hoje, dias: lista, views: dia('views'), novos: dia('novos'), cards, funil, posts, alertas: alertas(stats, agora), marcos: marcosNoPeriodo, lendo: stats != null, contando: { visitas: visitas != null, contas: contas != null }, scorecard: resumoContasApp(contasApp) }
}

/** Campos de um vídeo, na ordem da tabela */
export const CAMPOS = ['views', 'likes', 'comments', 'shares', 'saves']

/**
 * Número como a tela da rede mostra. Aceita "1.234", "1 234", "1234" e os arredondados "1K", "13.3K", "13,3 mil", "2M".
 * Vazio = null; qualquer outra coisa = NaN. Arredondado vem com o texto da tela em `exibido` (o painel avisa que não é exato).
 */
export function numeroDaTela(t) {
  const s = String(t ?? '').trim()
  if (!s) return { n: null }
  if (/^\d{1,3}([.\s]\d{3})*$|^\d+$/.test(s)) return { n: Number(s.replace(/[.\s]/g, '')) }
  const m = s.match(/^(\d+(?:[.,]\d{1,2})?)\s*(k|mil|m|mi)$/i)
  if (!m) return { n: NaN }
  const mult = /^(k|mil)$/i.test(m[2]) ? 1e3 : 1e6
  return { n: Math.round(Number(m[1].replace(',', '.')) * mult), exibido: s.replace(/\s+/g, ' ').slice(0, 12) }
}
/** Número digitado (aceita "1.234", "1 234", "1234" e "13.3K"); vazio = null; qualquer outra coisa = NaN */
export function numeroDigitado(t) { return numeroDaTela(t).n }

/** Nome do vídeo em id estável: "NÃO SAI DA SALA" → "nome:nao-sai-da-sala" (mesmo nome = mesmo vídeo, para ver quanto ganhou) */
export function idDoNome(nome) {
  const slug = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90)
  return slug ? 'nome:' + slug : ''
}

/**
 * Formulário "à mão" (Kwai ou TikTok) → dados para admin_social_save(rede, dados).
 * f = { rede: 'kwai', seguidores: '81', curtidas: '557', videos: [{ nome, link, views, likes, comments, shares, saves, pago }] }.
 * Vídeo sem nada é ignorado; vídeo pela metade, não. Campo vazio fica vazio no banco (nunca zero).
 */
export function dadosManuais(f) {
  const info = REDES_MANUAIS.find((r) => r.id === (f && f.rede))
  if (!info) return { erro: 'Escolha a rede (Kwai ou TikTok).' }
  const seg = numeroDigitado(f.seguidores), curt = numeroDigitado(f.curtidas)
  if (Number.isNaN(seg)) return { erro: 'Seguidores: use só números (ex.: 1.234).' }
  if (Number.isNaN(curt)) return { erro: 'Curtidas do perfil: use só números (ex.: 1.234 ou 13.3K).' }
  const posts = []
  for (const [i, v] of (f.videos || []).entries()) {
    const nome = String(v.nome || '').trim().slice(0, 80), link = String(v.link || '').trim()
    const lidos = Object.fromEntries(CAMPOS.map((k) => [k, numeroDaTela(v[k])]))
    const temNumero = CAMPOS.some((k) => lidos[k].n != null)
    if (!nome && !link && !temNumero) continue
    if (link && !/^https:\/\/\S+$/i.test(link)) return { erro: `Vídeo ${i + 1}: cole o link completo do vídeo (começa com https://) ou deixe o link vazio.` }
    if (!nome && !link) return { erro: `Vídeo ${i + 1}: escreva o nome do vídeo (ou cole o link).` }
    const ruim = CAMPOS.find((k) => Number.isNaN(lidos[k].n))
    if (ruim) return { erro: `Vídeo ${i + 1}: use só números (ex.: 1.234 ou 13.3K).` }
    if (!temNumero) return { erro: `Vídeo ${i + 1}: falta pelo menos um número (views, likes...).` }
    const id = link ? link.split(/[?#]/)[0].replace(/\/+$/, '').slice(0, 100) : idDoNome(nome)
    if (!id) return { erro: `Vídeo ${i + 1}: o nome precisa ter letras ou números.` }
    const post = { id }
    if (link) post.url = link.slice(0, 500)
    for (const k of CAMPOS) post[k] = lidos[k].n
    const exibido = Object.fromEntries(CAMPOS.filter((k) => lidos[k].exibido).map((k) => [k, lidos[k].exibido]))
    const raw = {}
    if (nome) raw.titulo = nome
    if (Object.keys(exibido).length) raw.exibido = exibido
    if (v.pago) raw.pago = true
    if (Object.keys(raw).length) post.raw = raw
    posts.push(post)
  }
  if (seg == null && curt == null && !posts.length) return { erro: 'Preencha os seguidores ou pelo menos um vídeo.' }
  const dados = { posts }
  if (seg != null) dados.seguidores = seg
  if (curt != null) dados.total_likes = curt
  return { rede: info.id, dados }
}
/** Compatível com o formulário antigo (só Kwai, vídeo com link) */
export const dadosDoKwai = (f) => dadosManuais({ ...f, rede: 'kwai' })

// ---------- Decisões ----------
const somaDosPosts = (posts, rede) => posts.filter((p) => p.rede === rede && !p.pago).reduce((a, p) => a + (p.views || 0), 0)
const cortado = (t) => { const s = String(t).trim(); return s.length >= 78 ? s.replace(/\s+\S*$/, '') + '…' : s } // o banco corta em 80 letras
const vg = (v) => String(v).replace('.', ',')
/**
 * O que fazer agora, tirado dos números da página (no máximo 3). Só entra o que os dados sustentam:
 * 1. a rede que mais trouxe contas; 2. a rede com muitas views e quase nenhuma visita; 3. o post sem impulso com mais views.
 */
export function decisoes(r, n = String) {
  const out = []
  const melhor = r.funil.filter((f) => f.contas > 0).sort((a, b) => b.contas - a.contas)[0]
  if (melhor) out.push({ tipo: 'manter', rede: melhor.id, titulo: `Priorize o ${melhor.nome}`, texto: `Trouxe ${n(melhor.contas)} conta${melhor.contas === 1 ? '' : 's'} em ${r.periodo} dias${typeof melhor.taxa === 'number' ? `: ${vg(melhor.taxa)}% de quem visitou o app pelo link` : ''}.` })
  // views dos posts sem impulso desde a publicação: no Kwai e no TikTok as views do período só contam o ganho entre duas digitações
  const vazando = r.funil.map((f) => ({ ...f, soma: Math.max(f.views || 0, somaDosPosts(r.posts, f.id)) })).filter((f) => f.id !== melhor?.id && f.soma >= 500 && f.visitas != null && f.visitas / f.soma < 0.002).sort((a, b) => b.soma - a.soma)[0]
  if (vazando) out.push({ tipo: 'arrumar', rede: vazando.id, titulo: `Confira o link do ${vazando.nome}`, texto: `Os posts somam ${n(vazando.soma)} views e ${vazando.visitas ? `só ${n(vazando.visitas)} visita${vazando.visitas === 1 ? '' : 's'}` : 'nenhuma visita registrada'} pelo link. Veja se a bio usa o link que termina em de=${vazando.id}.` })
  const post = r.posts.filter((p) => !p.pago && p.views >= 100 && p.titulo).sort((a, b) => b.views - a.views)[0]
  if (post) out.push({ tipo: 'repetir', rede: post.rede, titulo: 'Repita o que funcionou', texto: `“${cortado(post.titulo)}” (${post.nomeRede}) teve ${n(post.views)} views${post.shares ? ` e ${n(post.shares)} compartilhamento${post.shares === 1 ? '' : 's'}` : ''}, sem impulso.` })
  return out
}
const ICONE_DECISAO = { manter: 'meta', arrumar: 'link', repetir: 'sincronizar' }

/** Somas do topo. null = nenhuma rede tem o número (nunca zero inventado). */
export function totais(r) {
  const soma = (l) => { const v = l.filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null }
  const views = soma(r.cards.map((c) => c.viewsPeriodo)), visitas = soma(r.funil.map((f) => f.visitas)), contas = soma(r.funil.map((f) => f.contas))
  return { views, visitas, contas, seguidores: soma(r.cards.map((c) => c.seguidores)), var7: soma(r.cards.map((c) => c.var7)), taxa: contas >= 3 && visitas ? Math.round((1000 * contas) / visitas) / 10 : null }
}

// ---------- HTML ----------
const sinalVar = (v, n) => (v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + n(Math.abs(v)))
const ponto = (cor, t = 10) => `<span class="ponto" style="width:${t}px;height:${t}px;background:${cor}"></span>`
const icone = (nome) => `<span class="ico" aria-hidden="true" style="--i:url('../marca/icones/svg/${nome}.svg')"></span>`
/** Topo redondo para o eixo: 1, 2 ou 5 vezes uma potência de 10 */
export function topoDoEixo(max) { const p = 10 ** Math.floor(Math.log10(Math.max(1, max))); return [1, 2, 5, 10].map((x) => x * p).find((x) => x >= max) }
const POSTS_VISIVEIS = 6

/**
 * HTML da página, na ordem da decisão: 4 números, o que fazer agora, comparação das redes, evolução e posts; o resto fica recolhido.
 * ui = { n, esc } do painel. estado = { metrica: 'views'|'novos', salvo, videos, rede (formulário), filtro (tabela de posts), todos (posts), formAberto }
 */
export function redesHtml(r, ui, estado = {}) {
  const { n, esc } = ui
  const metrica = estado.metrica === 'novos' ? 'novos' : 'views'
  const nv = Math.max(1, Math.min(10, Number(estado.videos) || 1))
  const manual = REDES_MANUAIS.find((x) => x.id === estado.rede) || REDES_MANUAIS[0]
  const filtro = REDES_SOCIAIS.some((x) => x.id === estado.filtro) ? estado.filtro : ''
  const fmt = (v) => (v == null ? '—' : n(v))
  const t = totais(r), sc = r.scorecard

  const alertasHtml = r.alertas.length ? `<section class="alertas" aria-label="Alertas de coleta">${r.alertas.map((a) => `
          <div class="alerta ${a.nivel}"><span class="ic" aria-hidden="true">!</span><div><b>${esc(a.titulo)}</b> <span>${esc(a.texto)}</span></div>${a.manual ? `<button class="link irManual" type="button"${a.rede ? ` data-rede="${esc(a.rede)}"` : ''}>Atualizar agora</button>` : ''}</div>`).join('')}
        </section>` : ''

  const kpi = (rotulo, valor, nota, classe = '') => `<div class="card kpi ${classe}"><span>${rotulo}</span><b>${valor}</b><small>${nota}</small></div>`
  const numeros = `
        <section class="grid quatro" aria-label="Números principais">
          ${kpi('Contas novas vindas das redes', fmt(t.contas), sc ? `No app todo: ${n(sc.total)} contas, ${n(sc.novasMes)} novas no mês (meta ${n(sc.meta)})` : 'O total do app aparece depois do script painel-redes-fase1.sql', 'principal')}
          ${kpi('Visitas ao app pelo link', fmt(t.visitas), t.taxa != null ? `${vg(t.taxa)}% viraram conta` : 'A taxa aparece com 3 contas ou mais')}
          ${kpi('Views nas redes', fmt(t.views), t.views && t.visitas != null ? `${vg(Math.round((1000 * t.visitas) / t.views) / 10)} visitas ao app a cada 100 views` : 'Soma das redes com número')}
          ${kpi('Seguidores', fmt(t.seguidores), t.var7 == null ? 'A variação aparece com 7 dias de coleta' : `${sinalVar(t.var7, n)} em 7 dias, nas redes com histórico`)}
        </section>`

  const dec = decisoes(r, n)
  const fazer = dec.length ? `
        <section aria-label="O que fazer agora"><h2>O que fazer agora</h2>
          <div class="decisoes">${dec.map((d) => `<div class="card decisao ${d.tipo}">${icone(ICONE_DECISAO[d.tipo])}<div><b>${esc(d.titulo)}</b><p>${esc(d.texto)}</p></div></div>`).join('')}</div>
        </section>` : ''

  const linhas = [...r.funil].sort((a, b) => (b.contas || 0) - (a.contas || 0) || (b.visitas || 0) - (a.visitas || 0) || (b.views || 0) - (a.views || 0))
  const comparacao = `
        <section class="card"><h2 class="sem-margem">Comparação das redes</h2><p class="ajuda">Em ${r.periodo} dias, da que mais traz contas para a que menos traz. "—" é número que ainda não foi coletado.</p>
          ${r.contando.visitas ? '' : '<p class="aviso sm">As visitas pelo link começam a contar depois que o script <code>links-por-rede.sql</code> for rodado no Supabase e a versão nova do app for publicada.</p>'}
          <table class="t empilha"><thead><tr><th scope="col">Rede</th><th scope="col" class="num">Contas novas</th><th scope="col" class="num">Visitas pelo link</th><th scope="col" class="num">Views</th><th scope="col" class="num">Visitas a cada 100 views</th><th scope="col" class="num">Seguidores</th><th scope="col">Dados</th></tr></thead>
          <tbody>${linhas.map((f) => { const c = r.cards.find((x) => x.id === f.id); return `<tr>
            <th scope="row"><div class="post">${ponto(c.cor, 10)}<div><b>${esc(c.nome)}</b>${c.conta ? `<div class="muted xs">${esc(c.conta)}</div>` : ''}</div></div></th>
            <td class="num forte" data-l="Contas novas">${fmt(f.contas)}</td>
            <td class="num" data-l="Visitas pelo link">${fmt(f.visitas)}</td>
            <td class="num" data-l="Views"><span>${fmt(f.views)}${c.manual && somaDosPosts(r.posts, c.id) ? `<div class="muted xs">posts somam ${n(somaDosPosts(r.posts, c.id))}</div>` : ''}</span></td>
            <td class="num" data-l="Visitas a cada 100 views">${f.por100 == null ? '—' : vg(f.por100)}</td>
            <td class="num" data-l="Seguidores"><span>${fmt(c.seguidores)}${c.var7 ? ` <span class="${c.var7 > 0 ? 'up' : 'down'} xs">${sinalVar(c.var7, n)} em 7 dias</span>` : ''}${c.curtidasPerfil != null ? `<div class="muted xs">${n(c.curtidasPerfil)} curtidas no perfil</div>` : ''}</span></td>
            <td data-l="Dados"><span class="selo-coleta ${c.frescor.estado}">${esc(c.frescor.texto)}</span></td></tr>` }).join('')}</tbody></table>
        </section>`

  const lista = metrica === 'views' ? r.views : r.novos
  const max = topoDoEixo(Math.max(1, ...lista.map((d) => d.total)))
  const temNumero = lista.some((d) => d.partes.some((p) => p.n != null))
  const nome = (id) => r.cards.find((c) => c.id === id)
  const passo = Math.max(1, Math.ceil(r.dias.length / 7))
  const dm = (d) => esc(d.slice(8, 10) + '/' + d.slice(5, 7))
  const grafico = `
        <section class="card">
          <div class="linha-titulo"><div class="grow"><h2 class="sem-margem">Evolução por dia</h2><p class="ajuda">Kwai e TikTok entram no dia em que foram digitados. Dia sem coleta fica vazio.</p></div>
            <div class="seletor" role="group" aria-label="Número do gráfico"><button type="button" data-metrica="views" aria-pressed="${metrica === 'views'}" class="${metrica === 'views' ? 'on' : ''}">Views</button><button type="button" data-metrica="novos" aria-pressed="${metrica === 'novos'}" class="${metrica === 'novos' ? 'on' : ''}">Seguidores novos</button></div></div>
          <div class="legenda">${REDES_SOCIAIS.map((x) => `<span>${ponto(x.cor)}${esc(x.nome)}</span>`).join('')}</div>
          ${temNumero ? `<div class="plot"><div class="eixo-y" aria-hidden="true"><span>${n(max)}</span><span>${max >= 2 ? n(max / 2) : ''}</span><span>0</span></div>
            <div class="pilha" role="img" aria-label="${metrica === 'views' ? 'Views' : 'Seguidores novos'} por dia em ${r.periodo} dias, empilhados por rede">${lista.map((d, i) => { const m = r.marcos.find((x) => x.dia === d.dia); return `<div class="dia${i > lista.length / 2 ? ' fim' : ''}" tabindex="0">${m ? `<span class="marco">${esc(m.nome)}</span>` : ''}<div class="barra">${d.partes.map((p) => (p.n > 0 ? `<i style="height:${((p.n / max) * 100).toFixed(1)}%;background:${nome(p.rede).cor}"></i>` : '')).join('')}</div><span class="rot">${i % passo === 0 ? dm(d.dia) : ''}</span>
              <div class="dica"><b>${dm(d.dia)} · ${n(d.total)}</b>${d.partes.filter((p) => p.n != null).map((p) => `<span>${ponto(nome(p.rede).cor, 8)}${esc(nome(p.rede).nome)} <b>${n(p.n)}</b></span>`).join('') || '<span>Sem coleta</span>'}</div></div>` }).join('')}</div></div>` : '<p class="muted sm">Ainda sem números neste período. O gráfico aparece depois das primeiras coletas.</p>'}
        </section>`

  const nada = (rot) => `<td class="num muted" data-l="${rot}">—</td>`
  const ROTULOS = { views: 'Views', likes: 'Curtidas', comments: 'Comentários', shares: 'Compart.', saves: 'Salvos' }
  const visiveis = r.posts.filter((p) => !filtro || p.rede === filtro)
  const mostrados = estado.todos ? visiveis : visiveis.slice(0, POSTS_VISIVEIS)
  const comPosts = REDES_SOCIAIS.filter((x) => r.posts.some((p) => p.rede === x.id))
  const celula = (p, k) => (p[k] == null ? nada(ROTULOS[k]) : `<td class="num${k === 'views' ? ' forte' : ''}" data-l="${ROTULOS[k]}"${p.exibido[k] ? ` title="A rede mostra arredondado: ${esc(p.exibido[k])}"` : ''}><span>${p.exibido[k] ? `${esc(p.exibido[k])}<sup>*</sup>` : n(p[k])}</span></td>`)
  const posts = `
        <section class="card">
          <div class="linha-titulo"><div class="grow"><h2 class="sem-margem">Posts com mais views</h2><p class="ajuda">Números somados desde a publicação.</p></div>
            ${comPosts.length > 1 ? `<div class="seletor filtro" role="group" aria-label="Rede da tabela"><button type="button" data-filtro="" aria-pressed="${!filtro}" class="${filtro ? '' : 'on'}">Todas</button>${comPosts.map((x) => `<button type="button" data-filtro="${x.id}" aria-pressed="${filtro === x.id}" class="${filtro === x.id ? 'on' : ''}">${esc(x.nome)}</button>`).join('')}</div>` : ''}</div>
          ${visiveis.length ? `<table class="t empilha posts">
            <thead><tr><th scope="col">Post</th>${CAMPOS.map((k) => `<th scope="col" class="num">${ROTULOS[k]}</th>`).join('')}<th scope="col" class="num">Em 24 h</th></tr></thead>
            <tbody>${mostrados.map((p) => `<tr>
              <th scope="row"><div class="post">${ponto(p.cor, 8)}<div><div class="titulo">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.titulo ? cortado(p.titulo) : 'Abrir o post')}</a>` : esc(p.titulo ? cortado(p.titulo) : 'Post')}</div><div class="muted xs">${esc(p.nomeRede)}${p.tipo ? ' · ' + esc(p.tipo) : ''}${p.dataPost ? ' · ' + esc(p.dataPost) : ''}${p.manual ? ' · digitado em ' + esc(p.dataNumero) : p.velho ? ' · número de ' + esc(p.dataNumero) : ''}${p.pago ? ' · <span class="pago">impulsionado (pago)</span>' : ''}</div></div></div></th>
              ${CAMPOS.map((k) => celula(p, k)).join('')}
              ${p.velho && !p.manual ? '<td class="num muted xs" data-l="Em 24 h">sem coleta</td>' : p.ganho_24h == null ? nada('Em 24 h') : `<td class="num ${p.ganho_24h > 0 ? 'up' : ''}" data-l="Em 24 h">${sinalVar(p.ganho_24h, n)}</td>`}</tr>`).join('')}
            </tbody></table>` : '<p class="muted sm">Nenhum post coletado ainda.</p>'}
          ${visiveis.length > POSTS_VISIVEIS ? `<button type="button" class="btn sm" id="todosPosts">${estado.todos ? 'Mostrar menos' : `Ver todos os ${n(visiveis.length)} posts`}</button>` : ''}
          ${mostrados.some((p) => p.arredondado) ? '<p class="muted xs">* A rede mostra arredondado (ex.: 13.3K).</p>' : ''}
        </section>`

  const numero = (nomeCampo, rotulo, ex) => `<label>${rotulo}<input class="inp" name="${nomeCampo}" inputmode="text" placeholder="${ex}"></label>`
  const formulario = `
        <details class="card recolhe" id="formManual"${estado.formAberto ? ' open' : ''}><summary>Atualizar ${esc(manual.nome)} à mão</summary>
          <form class="manual" id="manual" autocomplete="off" novalidate>
            <div class="seletor" role="group" aria-label="Rede do formulário">${REDES_MANUAIS.map((x) => `<button type="button" data-rede-form="${x.id}" aria-pressed="${x.id === manual.id}" class="${x.id === manual.id ? 'on' : ''}">${esc(x.nome)}</button>`).join('')}</div>
            <p class="ajuda">Abra o perfil ${esc((r.cards.find((c) => c.id === manual.id) || {}).conta || '@poscreditoapp')} no ${esc(manual.nome)} e copie os números como aparecem lá. Vale "13.3K". Deixe vazio o que a tela não mostra; nunca estime.</p>
            <div class="rede-dois"><label>Seguidores hoje<input class="inp" name="seguidores" inputmode="numeric" placeholder="Ex.: 81"></label><label>Curtidas no perfil<input class="inp" name="curtidas" inputmode="text" placeholder="Ex.: 557"></label></div>
            <b class="sm">Vídeos que mudaram</b>
            ${Array.from({ length: nv }, (_, i) => `<fieldset class="video"><legend class="sr">Vídeo ${i + 1}</legend>
              <div class="rede-dois"><label>Nome do vídeo<input class="inp" name="nome" maxlength="80" placeholder="Ex.: Faltam 2 dias"></label>
              <label>Link (opcional)<input class="inp" name="link" inputmode="url" placeholder="Cole o link do vídeo"></label></div>
              <div class="rede-cinco">${numero('views', 'Views', 'Ex.: 886')}${numero('likes', 'Curtidas', '')}${numero('comments', 'Coment.', '')}${numero('shares', 'Compart.', '')}${numero('saves', 'Salvos', '')}</div>
              <label class="marca"><input type="checkbox" name="pago"> Impulsionado (pago)</label></fieldset>`).join('')}
            ${nv < 10 ? '<button type="button" class="mais" id="maisVideo">+ Outro vídeo</button>' : ''}
            <button type="submit" class="btn primary" id="salvarManual">${estado.salvo ? esc(estado.salvo) : `Salvar números do ${esc(manual.nome)}`}</button>
            <span class="err sm" id="manualErro" role="alert"></span>
            <p class="muted xs">Fica gravado com a data de hoje e a origem "manual". Só administrador do app consegue salvar.</p>
          </form></details>`

  return `
        <div class="seletor periodo" role="group" aria-label="Período">${PERIODOS.map((p) => `<button type="button" data-periodo="${p}" aria-pressed="${r.periodo === p}" class="${r.periodo === p ? 'on' : ''}">${p} dias</button>`).join('')}</div>
        <div class="pilha-blocos">
        ${numeros}
        ${fazer}
        ${alertasHtml}
        ${comparacao}
        <div class="lado">${posts}${grafico}</div>
        ${formulario}
        <details class="card recolhe"><summary>De onde vem cada número</summary>
          <ul class="rows">${Object.values(ORIGENS).filter((o) => o.rotulo !== 'Público').map((o) => `<li><b>${esc(o.rotulo)}</b><span>${esc(o.explica)}</span></li>`).join('')}<li><b>Contas e visitas</b><span>lidas na hora do banco do app; só totais, nunca quem é quem</span></li></ul></details>
        </div>`
}
