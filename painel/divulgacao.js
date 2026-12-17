// Divulgação por rede (16/12/2026): um link para cada rede e quantas contas vieram de cada um.
// O link é o endereço do app com ?de=<rede> (ex.: https://poscredito.sublu.com.br/?de=instagram).
// O app guarda só o nome da rede no aparelho por 7 dias; ao criar a conta, o servidor marca a rede na conta.
// Lê admin_link_signups() (ver supabase/links-por-rede.sql do Pós-Crédito) e admin_promo_signups() (links de títulos).
// A lista de redes fica em painel/projetos.js (campo redes): para trocar, mude só lá.

const SLUG = /^[a-z0-9-]{2,20}$/

/** Link de uma rede: endereço do app + ?de=rede */
export const linkDaRede = (app, rede) => `${String(app).replace(/\/+$/, '')}/?de=${rede}`

/** Redes válidas da configuração (o mesmo formato que o app e o banco aceitam) */
export const redesValidas = (redes) => (redes || []).filter((r) => r && SLUG.test(r.id))

const num = (v) => Number(v || 0)

/**
 * Junta configuração e números do banco.
 * porRede: resposta de admin_link_signups() ({ instagram: {total, mes, semana, voltaram} }) ou null se a função não existe ainda.
 * titulos: resposta de admin_promo_signups() ou null.
 */
export function resumoDivulgacao(app, redes, porRede, titulos) {
  const dados = porRede || {}
  const linhas = redesValidas(redes).map((r) => {
    const x = dados[r.id] || {}
    return { id: r.id, nome: r.nome, link: linkDaRede(app, r.id), total: num(x.total), mes: num(x.mes), semana: num(x.semana), voltaram: x.voltaram == null ? null : num(x.voltaram) }
  })
  const outras = Object.keys(dados).filter((k) => !linhas.some((l) => l.id === k)).reduce((a, k) => a + num(dados[k].total), 0)
  const t = titulos ? { total: num(titulos.total), mes: num(titulos.mes), voltaram: titulos.voltaram == null ? null : num(titulos.voltaram) } : null
  const total = linhas.reduce((a, l) => a + l.total, 0) + outras
  const mes = linhas.reduce((a, l) => a + l.mes, 0)
  const melhor = linhas.filter((l) => l.mes > 0).sort((a, b) => b.mes - a.mes)[0] || null
  return { linhas, outras, titulos: t, total, mes, melhor, contando: porRede != null }
}

/** HTML da página. ui = { n, esc } do painel. */
export function divulgacaoHtml(r, ui) {
  const { n, esc } = ui
  const volt = (v, total) => (v == null ? (total ? ' · voltaram: aparece com 3+ contas' : '') : ` · ${n(v)} voltaram`)
  return `
        <div class="grid">
          <div class="card kpi"><b>${n(r.total)}</b><span>contas vindas dos links das redes</span></div>
          <div class="card kpi"><b>${n(r.mes)}</b><span>nos últimos 30 dias</span></div>
          <div class="card kpi"><b>${r.melhor ? esc(r.melhor.nome) : '—'}</b><span>rede que mais trouxe contas em 30 dias</span></div>
        </div>
        ${r.contando ? '' : '<p class="aviso sm">A contagem por rede começa depois que o script <code>links-por-rede.sql</code> for rodado no Supabase e a versão nova do app for publicada. Até lá, os links abrem o app normalmente, mas as contas não são contadas.</p>'}
        <h3>Links por rede</h3>
        <p class="ajuda">Para que serve: postar cada link só na sua rede (na bio, no story, no grupo). Assim dá para ver qual rede traz gente de verdade e onde vale gastar tempo.</p>
        <ul class="links">${r.linhas.map((l) => `
          <li class="card">
            <div class="topo"><b>${esc(l.nome)}</b><span class="conta"><b>${n(l.total)}</b> conta${l.total === 1 ? '' : 's'}</span></div>
            <div class="url"><code>${esc(l.link)}</code><button class="btn sm copiar" data-link="${esc(l.link)}" aria-label="Copiar o link do ${esc(l.nome)}">Copiar</button></div>
            <span class="muted xs">${n(l.mes)} nos últimos 30 dias · ${n(l.semana)} em 7 dias${volt(l.voltaram, l.total)}</span>
          </li>`).join('')}
        </ul>
        ${r.outras ? `<p class="muted xs">Outras redes (links que não estão mais na lista): ${n(r.outras)} conta${r.outras === 1 ? '' : 's'}.</p>` : ''}
        ${r.titulos ? `<h3>Links de títulos</h3>
        <p class="ajuda">Para que serve: os links de um filme ou série que você gera no app (Compartilhar &gt; Link de divulgação). Mostra se divulgar um título específico funciona.</p>
        <div class="card"><ul class="rows">
          <li><span>Contas criadas por links de títulos</span><b>${n(r.titulos.total)}</b></li>
          <li><span>Nos últimos 30 dias</span><b>${n(r.titulos.mes)}</b></li>
          <li><span>Voltaram (2+ dias)</span><b>${r.titulos.voltaram == null ? '—' : n(r.titulos.voltaram)}</b></li>
        </ul></div>` : ''}
        <p class="muted xs">Conta quem abriu o link e criou a conta em até 7 dias, no mesmo celular e navegador. Quem abre o link dentro do Instagram ou do TikTok e cria a conta em outro navegador não entra na conta. Nada identifica quem abriu o link; "voltaram" só aparece com 3 ou mais contas.</p>`
}
