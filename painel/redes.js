// Página Redes (22/12/2026): Instagram, Facebook, Threads, Kwai e TikTok num lugar só.
// O TikTok saiu em 21/12/2026 e voltou em 24/12/2026 (pedido do dono do app), digitado à mão como o Kwai.
// Lê admin_social_stats(p_dias) (ver supabase/redes-sociais.sql do Pós-Crédito), admin_link_views() e admin_link_signups()
// (ver supabase/links-por-rede.sql). Grava Kwai e TikTok à mão por admin_social_save (só administrador), um vídeo por linha.
// O placar de contas do app vem de admin_social_contas() (supabase/painel-redes-fase1.sql): lê auth.users na hora,
// com a meta de contas novas por mês — ninguém digita e ninguém precisa pedir atualização.
// Regra da página: número velho nunca parece de hoje. Todo número mostra quando foi coletado e de onde veio,
// e coleta que falhou vira alerta, nunca zero.

export const REDES_SOCIAIS = [
  { id: 'instagram', nome: 'Instagram', cor: '#34d399' },
  { id: 'facebook', nome: 'Facebook', cor: '#5eb0ef' },
  { id: 'threads', nome: 'Threads', cor: '#eef5f1' },
  { id: 'kwai', nome: 'Kwai', cor: '#fb923c', manual: true },
  // Sem link de divulgação: o TikTok saiu da página Divulgação em 21/12/2026 e ainda não voltou para lá.
  { id: 'tiktok', nome: 'TikTok', cor: '#f472b6', manual: true },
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

// ---------- HTML ----------
const sinalVar = (v, n) => (v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + n(Math.abs(v)))
const ponto = (cor, t = 10) => `<span class="ponto" style="width:${t}px;height:${t}px;background:${cor}"></span>`

/** HTML da página. ui = { n, esc } do painel. estado = { metrica: 'views'|'novos', salvo: texto ou '', videos: n, rede: 'kwai'|'tiktok' (formulário), filtro: id da rede ou '' (tabela) } */
export function redesHtml(r, ui, estado = {}) {
  const { n, esc } = ui
  const metrica = estado.metrica === 'novos' ? 'novos' : 'views'
  const nv = Math.max(1, Math.min(10, Number(estado.videos) || 1))
  const manual = REDES_MANUAIS.find((x) => x.id === estado.rede) || REDES_MANUAIS[0]
  const filtro = REDES_SOCIAIS.some((x) => x.id === estado.filtro) ? estado.filtro : ''
  const fmt = (v) => (v == null ? '—' : n(v))
  const alertasHtml = r.alertas.length ? `<section class="alertas" aria-label="Alertas de coleta">${r.alertas.map((a) => `
          <div class="alerta ${a.nivel}"><span class="ic" aria-hidden="true">${a.nivel === 'falha' ? '!' : '◷'}</span><div><b>${esc(a.titulo)}</b> <span>${esc(a.texto)}</span></div>${a.manual ? `<button class="link irManual" type="button"${a.rede ? ` data-rede="${esc(a.rede)}"` : ''}>Atualizar agora</button>` : ''}</div>`).join('')}
        </section>` : ''
  const cards = r.cards.map((c) => `
          <article class="card rede">
            <div class="rede-topo">${ponto(c.cor, 12)}<div class="grow"><b>${esc(c.nome)}</b>${c.conta ? `<span class="muted xs">${esc(c.conta)}</span>` : ''}</div>${c.origem ? `<span class="origem" style="color:${c.origem.cor};border-color:${c.origem.cor}55;background:${c.origem.cor}1f">${esc(c.origem.rotulo)}</span>` : ''}</div>
            <div><span class="muted xs">Seguidores</span>
              <div class="seg"><b>${fmt(c.seguidores)}</b>${c.seguidores != null ? `<span class="${c.var7 > 0 ? 'up' : 'muted'}">${c.var7 == null ? 'começou há menos de 7 dias' : `${sinalVar(c.var7, n)} em 7 dias`}</span>` : ''}</div>
              ${c.seguidores != null ? `<span class="muted xs">${c.var30 == null ? (c.desde ? `primeira coleta em ${esc(c.desde.slice(8, 10) + '/' + c.desde.slice(5, 7))}` : '') : `${sinalVar(c.var30, n)} em 30 dias`}</span>` : ''}
            </div>
            <div class="rede-dois">
              <div><span class="muted xs">Views em ${r.periodo} dias</span><b>${fmt(c.viewsPeriodo)}</b></div>
              <div><span class="muted xs">Contas pelo link</span><b>${c.contas == null ? '—' : n(c.contas)}</b></div>
            </div>${c.curtidasPerfil != null ? `
            <span class="muted xs">${n(c.curtidasPerfil)} curtidas no perfil</span>` : ''}
            <div class="selo-coleta ${c.frescor.estado}"><span aria-hidden="true">◷</span> ${esc(c.frescor.texto)}</div>
          </article>`).join('')

  const lista = metrica === 'views' ? r.views : r.novos
  const max = Math.max(1, ...lista.map((d) => d.total))
  const temNumero = lista.some((d) => d.partes.some((p) => p.n != null))
  const nome = (id) => r.cards.find((c) => c.id === id)
  const passo = Math.max(1, Math.round(r.dias.length / 4))
  const eixo = r.dias.filter((_, i) => i % passo === 0).map((d) => `<span>${esc(d.slice(8, 10) + '/' + d.slice(5, 7))}</span>`).join('')
  const grafico = `
        <section class="card" style="margin-top:12px">
          <div class="linha-titulo"><div class="grow"><h2 class="sem-margem">Evolução por dia · ${r.periodo} dias</h2><p class="ajuda">Barras empilhadas por rede. Dia sem coleta fica vazio, não zero.</p></div>
            <div class="seletor" role="group" aria-label="Número do gráfico"><button type="button" data-metrica="views" class="${metrica === 'views' ? 'on' : ''}">Views</button><button type="button" data-metrica="novos" class="${metrica === 'novos' ? 'on' : ''}">Seguidores novos</button></div></div>
          <div class="legenda">${REDES_SOCIAIS.map((x) => `<span>${ponto(x.cor)}${esc(x.nome)}</span>`).join('')}</div>
          ${temNumero ? `<div class="pilha-area">${r.marcos.map((m) => `<div class="marco" style="left:${(100 * m.pos).toFixed(1)}%" aria-hidden="true"><span>${esc(m.nome)}</span></div>`).join('')}
            <div class="pilha" role="img" aria-label="${metrica === 'views' ? 'Views' : 'Seguidores novos'} por dia em ${r.periodo} dias, empilhados por rede">${lista.map((d) => `<div class="dia" title="${esc(`${d.dia.slice(8, 10)}/${d.dia.slice(5, 7)}: ${d.partes.map((p) => `${nome(p.rede).nome} ${p.n == null ? 'sem coleta' : p.n}`).join(', ')}`)}">${d.partes.map((p) => (p.n > 0 ? `<i style="height:${((p.n / max) * 100).toFixed(1)}%;background:${nome(p.rede).cor}"></i>` : '')).join('')}</div>`).join('')}</div>
            <div class="axis">${eixo}<span>hoje</span></div></div>` : '<p class="muted sm">Ainda sem números neste período. O gráfico aparece depois das primeiras coletas.</p>'}
        </section>`

  const nada = '<td class="num muted">–</td>'
  const visiveis = r.posts.filter((p) => !filtro || p.rede === filtro)
  const comPosts = REDES_SOCIAIS.filter((x) => r.posts.some((p) => p.rede === x.id))
  const celula = (p, k) => (p[k] == null ? nada : p.exibido[k] ? `<td class="num${k === 'views' ? ' forte' : ''}" title="A rede mostra arredondado: ${esc(p.exibido[k])}">${esc(p.exibido[k])}<sup>*</sup></td>` : `<td class="num${k === 'views' ? ' forte' : ''}">${n(p[k])}</td>`)
  const posts = `
          <div class="card grow-2">
            <h2 class="sem-margem">Posts recentes · ranking por views</h2>
            <p class="ajuda">Uma linha por vídeo, números somados desde a publicação. "Últimas 24 h" é quanto o post ganhou de um dia para o outro.</p>
            ${comPosts.length > 1 ? `<div class="seletor filtro" role="group" aria-label="Rede da tabela"><button type="button" data-filtro="" class="${filtro ? '' : 'on'}">Todas</button>${comPosts.map((x) => `<button type="button" data-filtro="${x.id}" class="${filtro === x.id ? 'on' : ''}">${esc(x.nome)}</button>`).join('')}</div>` : ''}
            ${visiveis.length ? `<div class="rolar"><table class="t">
              <thead><tr><th scope="col">Post</th><th scope="col" class="num">Views</th><th scope="col" class="num">Likes</th><th scope="col" class="num">Coment.</th><th scope="col" class="num">Compart.</th><th scope="col" class="num">Salvos</th><th scope="col" class="num">Últimas 24 h</th></tr></thead>
              <tbody>${visiveis.map((p) => `<tr>
                <th scope="row"><div class="post">${ponto(p.cor, 8)}<div><div>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.titulo || 'Abrir o post')}</a>` : esc(p.titulo || 'Post')}</div><div class="muted xs">${esc(p.nomeRede)}${p.tipo ? ' · ' + esc(p.tipo) : ''}${p.dataPost ? ' · ' + esc(p.dataPost) : ''}${p.manual ? ' · digitado em ' + esc(p.dataNumero) : p.velho ? ' · número de ' + esc(p.dataNumero) : ''}${p.pago ? ' · <span class="pago">impulsionado (pago)</span>' : ''}</div></div></div></th>
                ${CAMPOS.map((k) => celula(p, k)).join('')}
                ${p.velho && !p.manual ? '<td class="num down xs">sem coleta</td>' : p.ganho_24h == null ? nada : `<td class="num ${p.ganho_24h > 0 ? 'up forte' : ''}">${sinalVar(p.ganho_24h, n)}</td>`}</tr>`).join('')}
              </tbody></table></div>` : '<p class="muted sm">Nenhum post coletado ainda.</p>'}
            <p class="muted xs">Nomes como a Meta entrega: Views, Likes, Accounts reached. "–" é número que a rede não mostra.${r.posts.some((p) => p.arredondado) ? ' * a rede mostra arredondado (ex.: 13.3K): o número exato não aparece na tela.' : ''}</p>
          </div>`

  const numero = (nomeCampo, rotulo, ex) => `<label>${rotulo}<input class="inp" name="${nomeCampo}" inputmode="text" placeholder="${ex}"></label>`
  const kwai = `
          <form class="card kwai" id="manual" autocomplete="off" novalidate style="border-color:${manual.cor}66">
            <div class="rede-topo">${ponto(manual.cor, 12)}<h2 class="sem-margem grow">Atualizar ${esc(manual.nome)} · 1 min</h2></div>
            <div class="seletor" role="group" aria-label="Rede do formulário">${REDES_MANUAIS.map((x) => `<button type="button" data-rede-form="${x.id}" class="${x.id === manual.id ? 'on' : ''}">${esc(x.nome)}</button>`).join('')}</div>
            <p class="ajuda">Abra o perfil ${esc((r.cards.find((c) => c.id === manual.id) || {}).conta || '@poscreditoapp')} no ${esc(manual.nome)} e copie os números como aparecem lá. Vale "13.3K". Deixe vazio o que a tela não mostra.</p>
            <div class="rede-dois"><label>Seguidores hoje<input class="inp" name="seguidores" inputmode="numeric" placeholder="Ex.: 81"></label><label>Curtidas no perfil<input class="inp" name="curtidas" inputmode="text" placeholder="Ex.: 557"></label></div>
            <div class="sub">Vídeos (um por linha, só os que mudaram)</div>
            ${Array.from({ length: nv }, (_, i) => `<fieldset class="video"><legend class="sr">Vídeo ${i + 1}</legend>
              <label>Nome do vídeo<input class="inp pequeno" name="nome" maxlength="80" placeholder="Ex.: Faltam 2 dias"></label>
              <label>Link (opcional)<input class="inp pequeno" name="link" inputmode="url" placeholder="Cole o link do vídeo"></label>
              <div class="rede-dois">${numero('views', 'Views', 'Ex.: 886')}${numero('likes', 'Likes', '')}</div>
              <div class="rede-tres">${numero('comments', 'Coment.', '')}${numero('shares', 'Compart.', '')}${numero('saves', 'Salvos', '')}</div>
              <label class="marca"><input type="checkbox" name="pago"> Impulsionado (pago)</label></fieldset>`).join('')}
            ${nv < 10 ? '<button type="button" class="mais" id="maisVideo">+ Outro vídeo</button>' : ''}
            <button type="submit" class="btn primary" id="salvarManual">${estado.salvo ? esc(estado.salvo) : `Salvar números do ${esc(manual.nome)}`}</button>
            <span class="err sm" id="manualErro" role="alert"></span>
            <p class="muted xs">Fica gravado com a data de hoje e a origem "manual". Só administrador do app consegue salvar.</p>
          </form>`

  const funil = r.funil.map((f) => {
    const base = Math.max(1, f.views || 0, f.visitas || 0)
    const barra = (v) => `<div class="trilho"><i style="width:${v ? Math.max(2, Math.round((100 * v) / base)) : 0}%;background:${f.cor}"></i></div>`
    const nota = f.coletaFalhando ? 'Views paradas: a coleta desta rede está falhando.'
      : f.views == null ? 'Sem views neste período.'
      : f.por100 == null ? 'Visitas pelo link aparecem depois do script do banco.'
      : `${String(f.por100).replace('.', ',')} visita${f.por100 === 1 ? '' : 's'} a cada 100 views${f.por100 < 1 && f.views > 1000 ? ': muitas views, poucas visitas, vale reforçar o link na bio' : ''}`
    return `
            <div class="funil">
              <div class="rede-topo">${ponto(f.cor)}<b class="grow">${esc(f.nome)}</b><span class="taxa ${typeof f.taxa === 'number' ? 'ok' : ''}">${f.taxa == null ? '—' : f.taxa === 'poucos' ? 'poucos casos' : String(f.taxa).replace('.', ',') + '% das visitas'}</span></div>
              <div class="etapa"><span class="muted">Views</span><b>${fmt(f.views)}</b></div>${barra(f.views)}
              <div class="etapa"><span class="muted">Visitas pelo link</span><b>${fmt(f.visitas)}</b></div>${barra(f.visitas)}
              <div class="etapa"><span class="muted">Contas criadas</span><b>${fmt(f.contas)}</b></div>${barra(f.contas)}
              <span class="muted xs">${esc(nota)}</span>
            </div>`
  }).join('')

  const sc = r.scorecard
  const scorecard = sc ? `
        <section class="card" style="margin-bottom:12px" aria-label="Contas no app">
          <div class="linha-titulo"><div class="grow"><h2 class="sem-margem">Contas no app</h2><p class="ajuda">Total e contas novas lidos na hora do banco do Pós-Crédito. Ninguém digita: o número se atualiza sozinho a cada abertura do painel.</p></div><span class="origem" style="color:#34d399;border-color:#34d39955;background:#34d3991f">Automático</span></div>
          <div class="rede-dois" style="margin-top:8px">
            <div><span class="muted xs">Contas no total</span><div class="seg"><b>${n(sc.total)}</b></div></div>
            <div><span class="muted xs">Novas neste mês · meta ${n(sc.meta)}</span><div class="seg"><b>${n(sc.novasMes)}</b><span class="${sc.batida ? 'up' : 'muted'}">${sc.batida ? 'meta do mês batida' : `faltam ${n(sc.faltam)} para a meta`}</span></div><span class="trilho"><i style="width:${Math.min(100, Math.round((100 * sc.novasMes) / Math.max(1, sc.meta)))}%;background:${sc.batida ? '#fbbf24' : '#34d399'}"></i></span></div>
          </div>
          <div class="rede-dois" style="margin-top:8px">
            <div><span class="muted xs">Novas em 30 dias</span><b>${sc.novas30d == null ? '—' : n(sc.novas30d)}</b></div>
            <div><span class="muted xs">Novas no mês passado</span><b>${sc.novasMesAnterior == null ? '—' : n(sc.novasMesAnterior)}</b></div>
          </div>
          ${sc.porRede.length ? `<p class="muted xs" style="margin-top:10px">Novas do mês por rede: ${sc.porRede.map((x) => `${ponto(x.cor, 8)} ${esc(x.nome)}: <b>${n(x.n)}</b>`).join(' · ')}</p>` : '<p class="muted xs" style="margin-top:10px">Nenhuma conta nova neste mês ainda.</p>'}
        </section>` : `
        <section class="card" style="margin-bottom:12px" aria-label="Contas no app">
          <h2 class="sem-margem">Contas no app</h2>
          <p class="ajuda">O placar automático de contas (total, novas no mês e a meta de 5 por mês, sem digitação) aparece depois que o script <code>painel-redes-fase1.sql</code> for rodado no Supabase do Pós-Crédito.</p>
        </section>`

  return `
        <div class="seletor periodo" role="group" aria-label="Período">${PERIODOS.map((p) => `<button type="button" data-periodo="${p}" class="${r.periodo === p ? 'on' : ''}">${p} dias</button>`).join('')}</div>
        ${alertasHtml}
        ${scorecard}
        <section class="redes-grid" aria-label="Redes">${cards}</section>
        ${grafico}
        <section class="lado" style="margin-top:12px">${posts}${kwai}</section>
        <section class="card" style="margin-top:12px">
          <h2 class="sem-margem">Das views até a conta · ${r.periodo} dias</h2>
          <p class="ajuda">Quanto de cada rede vira visita pelo link e depois conta criada. Só totais, nunca quem é quem. A taxa aparece a partir de 3 contas.</p>
          ${r.contando.visitas ? '' : '<p class="aviso sm">As visitas pelo link começam a contar depois que o script <code>links-por-rede.sql</code> for rodado no Supabase e a versão nova do app for publicada.</p>'}
          <div class="funis">${funil}</div>
        </section>
        <footer class="origens muted xs"><span>Origem do dado:</span>${Object.values(ORIGENS).filter((o) => o.rotulo !== 'Público').map((o) => `<span><b style="color:${o.cor}">${esc(o.rotulo)}</b> ${esc(o.explica)}</span>`).join('')}</footer>`
}
