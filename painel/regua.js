// Régua nova do uso sem conta (27/12/2026, decisão do Gui) e a lista das contas novas dos últimos 3 dias.
// Régua: lê admin_visitor_path() (passo "marcou" = 1ª marcação sem conta em cada aparelho; "convite" = toque em
// Criar conta do convite; contas_regua_30d = contas vindas do uso sem conta desde o 1º dia do "marcou").
// Lista: lê admin_new_accounts_recent() (ver supabase/painel-regua-nova.sql do Pós-Crédito). Uma linha por conta,
// só com quando foi criada, por onde entrou, quantos títulos e quantos episódios: sem e-mail, nome, id ou nome de título.

export const META_VIRAM = 15 // contas a cada 100 aparelhos que marcaram sem conta (chute inicial; rever em 31/01/2027)
export const META_VOLTARAM = 50 // % das pessoas ativas no mês que voltaram em 2+ dias

const antes = (iso, dias) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - dias); return d.toISOString().slice(0, 10) }

// hoje = 'AAAA-MM-DD' no horário de São Paulo.
export function resumoRegua(s, hoje) {
  const dias = ((s && s.por_dia) || []).filter((x) => x.passo === 'marcou')
  const somaEntre = (de, ate) => dias.filter((x) => x.dia > de && x.dia <= ate).reduce((a, x) => a + Number(x.n || 0), 0)
  const p = (s && s.passos_30d) || {}
  const marcou30 = Number(p.marcou || 0), convite30 = Number(p.convite || 0)
  const contas = Number((s && s.contas_regua_30d) || 0)
  const primeiro = dias.map((x) => x.dia).sort()[0] || null
  return {
    semana: somaEntre(antes(hoje, 7), hoje),
    semanaAntes: somaEntre(antes(hoje, 14), antes(hoje, 7)),
    marcou30,
    convite30,
    contas,
    // com menos de 10 aparelhos a conta engana (1 conta já daria 10, 20, 50 por 100)
    por100: marcou30 >= 10 ? Math.round((100 * contas) / marcou30) : null,
    desde: primeiro,
    temCampo: s != null && 'contas_regua_30d' in s,
  }
}

const REDE = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', threads: 'Threads', kwai: 'Kwai', youtube: 'YouTube', whatsapp: 'WhatsApp' }

// Por onde a conta entrou, em português: "Google · veio do uso sem conta · link do Instagram".
export function porOnde(c) {
  const partes = [{ google: 'Google', email: 'E-mail' }[c.entrou] || 'Outro jeito']
  if (c.origem === 'visitante') partes.push('veio do uso sem conta')
  if (c.origem === 'divulgacao') partes.push('link de título')
  if (c.rede) partes.push('link do ' + (REDE[c.rede] || c.rede))
  return partes.join(' · ')
}

const quando = (iso) => {
  const d = new Date(iso)
  const f = (o) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...o }).format(d)
  return `${f({ day: '2-digit', month: '2-digit' })} às ${f({ hour: '2-digit', minute: '2-digit' })}`
}

// HTML do bloco "Contas novas · últimos 3 dias". ui = { n, esc } do painel.
export function contasRecentesHtml(lista, ui) {
  const { n, esc } = ui
  const t = '<h2>Contas novas · últimos 3 dias</h2><p class="ajuda">Para que serve: ver, conta por conta, se quem acabou de chegar começou a usar. Só a quantidade aparece, nunca quem é nem o nome dos títulos.</p>'
  const l = Array.isArray(lista) ? lista : []
  if (!l.length) return t + '<p class="muted sm">Nenhuma conta nova nos últimos 3 dias.</p>'
  const tit = (x) => `${n(x)} título${Number(x) === 1 ? '' : 's'}`
  const ep = (x) => `${n(x)} episódio${Number(x) === 1 ? '' : 's'}`
  return t + `
        <div class="card"><ul class="rows contas-recentes">${l.map((c) => `<li><span>${esc(quando(c.criada))}<span class="muted xs"> · ${esc(porOnde(c))}</span></span><b>${tit(c.titulos)} · ${ep(c.episodios)}</b></li>`).join('')}</ul></div>
        <p class="muted xs">${n(l.length)} conta${l.length === 1 ? '' : 's'}, da mais nova para a mais antiga, sem as suas. Horário de São Paulo.</p>`
}
