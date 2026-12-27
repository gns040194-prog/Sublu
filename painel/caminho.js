// Caminho até a conta (M7 do Pós-Crédito): toques de quem está sem conta nos botões que levam à conta.
// Lê admin_visitor_path() (ver supabase/caminho-visitante.sql do Pós-Crédito). Só totais por dia, sem saber quem tocou.

// Ordem do caminho, do primeiro contato ao pedido de conta.
export const PASSOS = [
  { id: 'inicio', rotulo: '“Criar conta grátis” da apresentação do Início' },
  { id: 'topo', rotulo: '“Entrar” do topo' },
  { id: 'pedido-criar', rotulo: '“Criar conta grátis” do pedido de conta' },
  { id: 'pedido-entrar', rotulo: '“Já tenho conta” do pedido de conta' },
  { id: 'convite', rotulo: '“Criar conta” do convite (depois de marcar algo sem conta)' },
]

const proxDia = (iso) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10) }

// Junta os números do banco no formato do bloco. hoje = 'AAAA-MM-DD' no horário de São Paulo.
export function resumoCaminho(s, hoje) {
  const p = (s && s.passos_30d) || {}
  const passos = PASSOS.map((x) => ({ ...x, n: Number(p[x.id] || 0) }))
  const porDia = {}
  const botoes = new Set(PASSOS.map((x) => x.id))
  for (const x of ((s && s.por_dia) || []).filter((y) => botoes.has(y.passo))) porDia[x.dia] = (porDia[x.dia] || 0) + Number(x.n || 0)
  const comToque = Object.keys(porDia).filter((d) => porDia[d] > 0).sort()
  const dias = []
  if (comToque.length) {
    // do 1º dia com toque até hoje, com zero nos dias sem toque (no máximo 30 dias)
    for (let d = comToque[0], i = 0; d <= hoje && i < 31; d = proxDia(d), i++) dias.push({ dia: d, n: porDia[d] || 0 })
  }
  // soma só os botões: o passo "marcou" (1ª marcação sem conta) não é toque e fica na régua (regua.js)
  return { total: passos.reduce((a, x) => a + x.n, 0), passos, dias, contas: Number((s && s.contas_visitante_30d) || 0) }
}

// HTML do bloco. ui = { n, esc, bars, fmtD } do painel.
export function caminhoHtml(r, ui) {
  const { n, esc, bars, fmtD } = ui
  if (!r.total && !r.contas) return '<h2>Caminho até a conta</h2><p class="muted sm">Ninguém sem conta tocou ainda nos botões de criar conta ou entrar (o contador começou em 14/12/2026).</p>'
  const max = Math.max(1, ...r.passos.map((x) => x.n))
  return `
        <h2>Caminho até a conta · 30 dias</h2>
        <p class="ajuda">Para que serve: ver em qual botão as pessoas tocam antes de criar a conta. Muitos toques e poucas contas mostram que elas desistem na tela de entrar.</p>
        <div class="grid">
          <div class="card kpi"><b>${n(r.total)}</b><span>toques sem conta nos botões de criar conta ou entrar</span></div>
          <div class="card kpi"><b>${n(r.contas)}</b><span>contas criadas vindo do uso sem conta</span></div>
        </div>
        <div class="card caminho" style="margin-top:10px"><b>Onde tocaram</b> <span class="muted xs">· na ordem do caminho</span>
          <ul class="rows">${r.passos.map((x) => `<li><span>${esc(x.rotulo)}<span class="trilho"><i style="width:${Math.round((100 * x.n) / max)}%"></i></span></span><b>${n(x.n)}</b></li>`).join('')}</ul>
        </div>
        ${r.dias.length ? `<div class="card" style="margin-top:10px"><b>Toques por dia</b> <span class="muted xs">· toque ou passe o mouse numa barra para ver o dia</span>${bars(r.dias, 'n', (x) => `${fmtD(x.dia)} · toques`)}<div class="axis"><span>${fmtD(r.dias[0].dia)}</span><span>hoje</span></div></div>` : ''}
        <p class="muted xs">Cada botão conta uma vez por aba, só de quem está sem conta, e nada identifica quem tocou.</p>`
}
