// Testes do painel: páginas, bloco "Caminho até a conta" (M7 do Pós-Crédito) e links de divulgação por rede. Rode: node testes/painel.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = fs.readFileSync(path.join(raiz, 'painel', 'caminho.js'), 'utf8')
const { PASSOS, resumoCaminho, caminhoHtml } = await import('data:text/javascript,' + encodeURIComponent(src))
const painel = fs.readFileSync(path.join(raiz, 'painel', 'index.html'), 'utf8')
const modulo = async (nome) => import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(raiz, 'painel', nome), 'utf8')))
const { PAGINAS, paginaDoEndereco, sinal } = await modulo('paginas.js')
const { linkDaRede, redesValidas, resumoDivulgacao, divulgacaoHtml } = await modulo('divulgacao.js')
const projetosSrc = fs.readFileSync(path.join(raiz, 'painel', 'projetos.js'), 'utf8')
const { PROJETOS } = await import('data:text/javascript,' + encodeURIComponent(projetosSrc))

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
ok(painel.includes("ler('admin_visitor_path')"), 'painel lê admin_visitor_path')
ok(painel.includes("bloco('caminho')") && painel.includes('loadCaminho()'), 'painel tem o bloco e carrega ele')
ok(!/eyJ|sb_secret_/.test(projetosSrc), 'painel/projetos.js só com a chave pública (sem service_role nem chave secreta)')

// 6. Páginas do painel: 5 páginas, Divulgação no fim, cada uma com pergunta e ajuda de uma frase.
ok(PAGINAS.map((p) => p.id).join() === 'resumo,chegada,uso,opiniao,divulgacao', 'páginas na ordem, com Divulgação no fim')
ok(PAGINAS.every((p) => p.titulo && /\?$/.test(p.pergunta) && p.ajuda.length > 20), 'toda página tem título, pergunta e uma frase de ajuda')
ok(paginaDoEndereco('') === 'resumo' && paginaDoEndereco('#nada') === 'resumo', 'sem página no endereço: abre o Resumo')
ok(paginaDoEndereco('#divulgacao') === 'divulgacao' && paginaDoEndereco('#Chegada') === 'chegada', 'endereço #pagina abre a página certa')
for (const p of PAGINAS) ok(new RegExp(`\\b${p.id}\\b`).test(painel.match(/const PAGINA = \{([^}]*)\}/)?.[1] || ''), 'painel desenha a página ' + p.id)
ok(painel.includes('class="paginas"') && painel.includes("addEventListener('hashchange'"), 'painel tem os atalhos das páginas e troca pelo endereço')
ok(sinal(65, 60, 10) === 'ok' && sinal(40, 60, 10) === 'abaixo' && sinal(100, 60, 2) === 'poucos' && sinal(null, 60) === 'poucos', 'sinal: na meta, abaixo e poucos dados')

// 7. Links de divulgação por rede.
const proj = PROJETOS.find((p) => p.id === 'poscredito')
ok(redesValidas(proj.redes).map((r) => r.id).join() === 'instagram,facebook,tiktok,whatsapp', 'Pós-Crédito com as 4 redes, todas em formato aceito pelo app e pelo banco')
ok(linkDaRede('https://poscredito.sublu.com.br/', 'tiktok') === 'https://poscredito.sublu.com.br/?de=tiktok', 'link da rede = endereço do app com ?de=rede')
ok(redesValidas([{ id: 'Insta Gram' }, { id: 'x' }, { id: 'ok-1', nome: 'Ok' }]).length === 1, 'rede com nome fora do formato fica de fora')
const semScript = resumoDivulgacao(proj.app, proj.redes, null, null)
ok(!semScript.contando && semScript.linhas.length === 4 && semScript.total === 0, 'sem o script no banco: mostra os links, sem contar')
ok(/links-por-rede\.sql/.test(divulgacaoHtml(semScript, ui)), 'sem o script: avisa que a contagem começa depois de rodar o script')
const div = resumoDivulgacao(proj.app, proj.redes, { instagram: { total: 5, mes: 4, semana: 1, voltaram: 2 }, tiktok: { total: 2, mes: 2, semana: 2, voltaram: null }, antiga: { total: 1, mes: 0, semana: 0 } }, { total: 3, mes: 1, semana: 0, voltaram: 1 })
ok(div.contando && div.total === 8 && div.mes === 6 && div.outras === 1, 'soma as redes (e as que saíram da lista)')
ok(div.melhor.id === 'instagram', 'aponta a rede que mais trouxe contas em 30 dias')
ok(div.linhas.find((l) => l.id === 'facebook').total === 0, 'rede sem conta aparece com 0')
const htmlDiv = divulgacaoHtml(div, ui)
for (const l of div.linhas) ok(htmlDiv.includes(`data-link="${l.link}"`), 'botão de copiar o link do ' + l.nome)
ok(htmlDiv.includes('Links de títulos') && !/links-por-rede\.sql/.test(htmlDiv), 'com o script: mostra os links de títulos e não mostra o aviso')
ok(!/@|e-?mail|user_id|ip\b/i.test(htmlDiv), 'divulgação: só números, nada que identifique alguém')
ok(painel.includes("ler('admin_link_signups')") && painel.includes("ler('admin_promo_signups')"), 'painel lê admin_link_signups e admin_promo_signups')

console.log(falhas ? `\n${falhas} problema(s).` : '\nTudo certo.')
process.exit(falhas ? 1 : 0)
