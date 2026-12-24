// Interruptores (Pós-Crédito): ligar e desligar partes do app sem mexer no código.
// Lê admin_flags() e grava com admin_set_flag(p_key, p_ligado) (ver supabase/interruptores.sql do Pós-Crédito).
// O app esconde a parte quando o interruptor está desligado ou quando não consegue ler.

// Interruptores conhecidos, na ordem da tela. Para um novo: entra aqui e na lista de admin_set_flag no banco.
export const INTERRUPTORES = [
  { key: 'pix', nome: 'Apoio por Pix', texto: 'Linha “Apoiar o desenvolvedor” no Perfil, para quem tem conta. No app da Play Store não aparece de qualquer jeito.' },
]

// Junta o que veio do banco com a lista. Sem linha no banco = desligado.
export function resumoInterruptores(s) {
  const f = s || {}
  return INTERRUPTORES.map((x) => ({ ...x, ligado: f[x.key]?.ligado === true, em: f[x.key]?.em || null }))
}

export function interruptoresHtml(lista, { esc }) {
  const quando = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '')
  return `
    <h2>Interruptores</h2>
    <div class="card"><ul class="rows">${lista.map((x) => `
      <li class="flag">
        <span><b>${esc(x.nome)}</b><br><span class="muted xs">${esc(x.texto)}${x.em ? ` · mudou em ${esc(quando(x.em))}` : ''}</span></span>
        <button class="sw ${x.ligado ? 'on' : ''}" role="switch" aria-checked="${x.ligado}" aria-label="${esc(x.nome)}" data-flag="${esc(x.key)}" data-to="${!x.ligado}"><i></i><em>${x.ligado ? 'Ligado' : 'Desligado'}</em></button>
      </li>`).join('')}
    </ul></div>
    <p class="muted xs">Vale na próxima vez que a pessoa abrir o app.</p>`
}
