// Testes do bloco "Caminho até a conta" do painel (M7 do Pós-Crédito). Rode: node testes/painel.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = fs.readFileSync(path.join(raiz, 'painel', 'caminho.js'), 'utf8')
const { PASSOS, resumoCaminho, caminhoHtml } = await import('data:text/javascript,' + encodeURIComponent(src))
const painel = fs.readFileSync(path.join(raiz, 'painel', 'index.html'), 'utf8')

let falhas = 0
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg); if (!c) falhas++ }
const ui = {
  n: (v) => String(Number(v || 0)),
  esc: (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  bars: (list, key) => `<div class="chart">${list.map((x) => `<div data-n="${x[key]}"></div>`).join('')}</div>`,
  fmtD: (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7),
}

// 1. Os 4 botões contados no app, na ordem do caminho.
ok(PASSOS.map((x) => x.id).join() === 'inicio,topo,pedido-criar,pedido-entrar', 'os 4 passos do app, na ordem do caminho')

// 2. Sem toques: mensagem clara, sem números soltos.
const vazio = resumoCaminho({ passos_30d: {}, por_dia: [], contas_visitante_30d: 0 }, '2026-12-14')
ok(vazio.total === 0 && vazio.dias.length === 0, 'sem toques: total 0 e sem dias')
ok(/Ninguém sem conta tocou ainda/.test(caminhoHtml(vazio, ui)), 'sem toques: mostra a mensagem de que ninguém tocou')
ok(resumoCaminho(null, '2026-12-14').total === 0, 'resposta vazia do banco não quebra o bloco')

// 3. Com toques: totais por botão, dias sem toque com zero, até hoje.
const s = {
  passos_30d: { inicio: 3, topo: 2, 'pedido-criar': 1 },
  por_dia: [
    { dia: '2026-12-16', passo: 'topo', n: 2 },
    { dia: '2026-12-14', passo: 'inicio', n: 3 },
    { dia: '2026-12-14', passo: 'pedido-criar', n: 1 },
  ],
  contas_visitante_30d: 1,
}
const r = resumoCaminho(s, '2026-12-17')
ok(r.total === 6, 'soma os toques dos 30 dias')
ok(r.passos.find((x) => x.id === 'pedido-entrar').n === 0, 'botão sem toque aparece com 0')
ok(r.dias.map((x) => x.dia + ':' + x.n).join() === '2026-12-14:4,2026-12-15:0,2026-12-16:2,2026-12-17:0', 'por dia: junta os botões, põe zero nos dias sem toque e vai até hoje')
ok(r.contas === 1, 'contas criadas vindo do uso sem conta')
const html = caminhoHtml(r, ui)
for (const x of PASSOS) ok(html.includes(ui.esc(x.rotulo)), 'mostra o botão ' + x.id)
ok(!/@|e-?mail|user_id|ip\b/i.test(html), 'só números: nada que identifique alguém')

// 4. Nunca passa de 31 dias no gráfico, mesmo com dado antigo.
ok(resumoCaminho({ passos_30d: { topo: 1 }, por_dia: [{ dia: '2026-10-01', passo: 'topo', n: 1 }] }, '2026-12-14').dias.length <= 31, 'gráfico limitado a 31 dias')

// 5. O painel chama a função certa, só com a chave pública.
ok(painel.includes("sb.rpc('admin_visitor_path')"), 'painel lê admin_visitor_path')
ok(painel.includes('<div id="caminho"></div>') && painel.includes('loadCaminho()'), 'painel tem o bloco e carrega ele')
const projetos = fs.readFileSync(path.join(raiz, 'painel', 'projetos.js'), 'utf8')
ok(!/eyJ|sb_secret_/.test(projetos), 'painel/projetos.js só com a chave pública (sem service_role nem chave secreta)')

// 6. Interruptores: o Pix começa desligado, liga e desliga só pelas funções de administrador.
const isrc = fs.readFileSync(path.join(raiz, 'painel', 'interruptores.js'), 'utf8')
const { INTERRUPTORES, resumoInterruptores, interruptoresHtml } = await import('data:text/javascript,' + encodeURIComponent(isrc))
ok(INTERRUPTORES.some((x) => x.key === 'pix'), 'interruptores: tem o do Pix')
ok(resumoInterruptores(null).every((x) => x.ligado === false), 'interruptores: sem resposta do banco, tudo desligado')
ok(resumoInterruptores({}).find((x) => x.key === 'pix').ligado === false, 'interruptores: sem linha no banco, Pix desligado')
const ligado = resumoInterruptores({ pix: { ligado: true, em: '2026-12-24T17:00:00Z' } })
ok(ligado.find((x) => x.key === 'pix').ligado === true, 'interruptores: lê o Pix ligado')
const ih = interruptoresHtml(ligado, ui)
ok(/aria-checked="true"[^>]*data-flag="pix" data-to="false"/.test(ih) && ih.includes('Ligado'), 'interruptores: ligado mostra "Ligado" e o toque desliga')
const dh = interruptoresHtml(resumoInterruptores({ pix: { ligado: false } }), ui)
ok(/data-flag="pix" data-to="true"/.test(dh) && dh.includes('Desligado'), 'interruptores: desligado mostra "Desligado" e o toque liga')
ok(!/@|e-?mail|user_id/i.test(ih), 'interruptores: nada que identifique alguém')
ok(painel.includes("sb.rpc('admin_flags')") && painel.includes("sb.rpc('admin_set_flag'") && painel.includes('<div id="interruptores"></div>'), 'painel lê e grava os interruptores pelas funções de administrador')

console.log(falhas ? `\n${falhas} problema(s).` : '\nTudo certo.')
process.exit(falhas ? 1 : 0)
