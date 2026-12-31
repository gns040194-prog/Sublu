// Testes do painel: páginas, bloco "Caminho até a conta" (M7 do Pós-Crédito), links de divulgação por rede e página Redes. Rode: node testes/painel.mjs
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
const { REDES_SOCIAIS, REDES_MANUAIS, frescor, alertas, resumoRedes, redesHtml, dadosDoKwai, dadosManuais, numeroDigitado, numeroDaTela, idDoNome, decisoes, totais, topoDoEixo } = await modulo('redes.js')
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
ok(PASSOS.map((x) => x.id).join() === 'inicio,topo,pedido-criar,pedido-entrar,convite', 'os 5 botões do app, na ordem do caminho (o convite por último)')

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

// 6. Páginas do painel: 6 páginas, Redes no fim, cada uma com pergunta e ajuda de uma frase.
ok(PAGINAS.map((p) => p.id).join() === 'resumo,chegada,uso,opiniao,divulgacao,redes', 'páginas na ordem, com Divulgação e Redes no fim')
ok(PAGINAS.every((p) => p.titulo && /\?$/.test(p.pergunta) && p.ajuda.length > 20), 'toda página tem título, pergunta e uma frase de ajuda')
ok(paginaDoEndereco('') === 'resumo' && paginaDoEndereco('#nada') === 'resumo', 'sem página no endereço: abre o Resumo')
ok(paginaDoEndereco('#divulgacao') === 'divulgacao' && paginaDoEndereco('#redes') === 'redes' && paginaDoEndereco('#Chegada') === 'chegada', 'endereço #pagina abre a página certa')
for (const p of PAGINAS) ok(new RegExp(`\\b${p.id}\\b`).test(painel.match(/const PAGINA = \{([^}]*)\}/)?.[1] || ''), 'painel desenha a página ' + p.id)
ok(painel.includes('class="paginas"') && painel.includes("addEventListener('hashchange'"), 'painel tem os atalhos das páginas e troca pelo endereço')
ok(sinal(65, 60, 10) === 'ok' && sinal(40, 60, 10) === 'abaixo' && sinal(100, 60, 2) === 'poucos' && sinal(null, 60) === 'poucos', 'sinal: na meta, abaixo e poucos dados')

// 7. Links de divulgação por rede.
const proj = PROJETOS.find((p) => p.id === 'poscredito')
ok(redesValidas(proj.redes).map((r) => r.id).join() === 'instagram,facebook,threads,kwai,tiktok,youtube,whatsapp', 'Pós-Crédito com as 7 redes (TikTok e YouTube desde 25/12), todas em formato aceito pelo app e pelo banco')
ok(redesValidas(proj.redes).length === proj.redes.length, 'nenhuma rede da lista fica de fora por formato errado')
{
  const d = resumoDivulgacao(proj.app, proj.redes, { tiktok: { total: 2, mes: 2, semana: 1, voltaram: null }, youtube: { total: 1, mes: 1, semana: 1, voltaram: null } }, null)
  const lt = d.linhas.find((l) => l.id === 'tiktok'), ly = d.linhas.find((l) => l.id === 'youtube')
  ok(lt.link === 'https://poscredito.sublu.com.br/?de=tiktok' && ly.link === 'https://poscredito.sublu.com.br/?de=youtube', 'links do TikTok e do YouTube no mesmo padrão (?de=tiktok, ?de=youtube)')
  ok(lt.total === 2 && ly.total === 1 && d.outras === 0, 'contas do TikTok e do YouTube na linha de cada um, não em "Outras redes"')
  const h = divulgacaoHtml(d, ui)
  ok(h.includes('data-link="https://poscredito.sublu.com.br/?de=tiktok"') && h.includes('data-link="https://poscredito.sublu.com.br/?de=youtube"'), 'TikTok e YouTube com botão Copiar')
  ok(/Copiar o link do TikTok/.test(h) && /Copiar o link do YouTube/.test(h), 'botão Copiar com o nome da rede para leitor de tela')
}
ok(linkDaRede('https://poscredito.sublu.com.br/', 'kwai') === 'https://poscredito.sublu.com.br/?de=kwai', 'link da rede = endereço do app com ?de=rede')
ok(redesValidas([{ id: 'Insta Gram' }, { id: 'x' }, { id: 'ok-1', nome: 'Ok' }]).length === 1, 'rede com nome fora do formato fica de fora')
const semScript = resumoDivulgacao(proj.app, proj.redes, null, null)
ok(!semScript.contando && semScript.linhas.length === 7 && semScript.total === 0, 'sem o script no banco: mostra os links, sem contar')
ok(/links-por-rede\.sql/.test(divulgacaoHtml(semScript, ui)), 'sem o script: avisa que a contagem começa depois de rodar o script')
const div = resumoDivulgacao(proj.app, proj.redes, { instagram: { total: 5, mes: 4, semana: 1, voltaram: 2 }, kwai: { total: 2, mes: 2, semana: 2, voltaram: null }, antiga: { total: 1, mes: 0, semana: 0 } }, { total: 3, mes: 1, semana: 0, voltaram: 1 })
ok(div.contando && div.total === 8 && div.mes === 6 && div.outras === 1, 'soma as redes (e as que saíram da lista)')
ok(div.melhor.id === 'instagram', 'aponta a rede que mais trouxe contas em 30 dias')
ok(div.linhas.find((l) => l.id === 'facebook').total === 0, 'rede sem conta aparece com 0')
const htmlDiv = divulgacaoHtml(div, ui)
for (const l of div.linhas) ok(htmlDiv.includes(`data-link="${l.link}"`), 'botão de copiar o link do ' + l.nome)
ok(htmlDiv.includes('Links de títulos') && !/links-por-rede\.sql/.test(htmlDiv), 'com o script: mostra os links de títulos e não mostra o aviso')
ok(!/@|e-?mail|user_id|ip\b/i.test(htmlDiv), 'divulgação: só números, nada que identifique alguém')
ok(painel.includes("ler('admin_link_signups')") && painel.includes("ler('admin_promo_signups')"), 'painel lê admin_link_signups e admin_promo_signups')

// 8. Página Redes: Instagram, Facebook, Threads, Kwai e TikTok (voltou em 24/12, à mão). Número velho nunca parece de hoje.
ok(REDES_SOCIAIS.map((r) => r.id).join() === 'instagram,facebook,threads,kwai,tiktok', 'Redes: as 5 redes, com o TikTok de volta')
ok(REDES_MANUAIS.map((r) => r.id).join() === 'kwai,tiktok', 'Redes: Kwai e TikTok digitados à mão')
ok(!/youtube/i.test(JSON.stringify(REDES_SOCIAIS)) && !/youtube/i.test(JSON.stringify(proj.contasNasRedes)) && proj.contasNasRedes.tiktok === '@poscreditoapp', 'YouTube fora da página Redes (só link de divulgação); TikTok com o nome da conta')
const agora = new Date('2026-12-22T15:00:00Z') // 12:00 em São Paulo
const rede = (rede, em, fonte, extra = {}) => ({ rede, ultimo: { em, dia: em.slice(0, 10), fonte }, ...extra })
ok(frescor(rede('instagram', '2026-12-22T06:10:00Z', 'api_meta'), agora).estado === 'ok', 'coletado hoje de madrugada: ok')
ok(/hoje, 03:10/.test(frescor(rede('instagram', '2026-12-22T06:10:00Z', 'api_meta'), agora).texto), 'mostra a hora da coleta no horário de São Paulo')
ok(frescor(rede('instagram', '2026-12-21T06:00:00Z', 'muse'), agora).estado === 'velho', 'coleta automática com mais de 30 h: velho')
ok(frescor(rede('facebook', '2026-12-18T06:00:00Z', 'api_meta'), agora).estado === 'falha', 'coleta automática com mais de 72 h: falha')
ok(frescor(rede('kwai', '2026-12-21T13:00:00Z', 'manual'), agora).estado === 'ok' && frescor(rede('kwai', '2026-12-18T13:00:00Z', 'manual'), agora).estado === 'velho' && frescor(rede('kwai', '2026-12-10T13:00:00Z', 'manual'), agora).estado === 'falha', 'Kwai à mão: ok até 2 dias, velho com 3+, falha com 10+')
ok(frescor(rede('threads', '2026-12-22T06:00:00Z', 'api_meta', { ultima_coleta: { em: '2026-12-22T09:00:00Z', ok: false, mensagem: 'token vencido' } }), agora).estado === 'falha', 'última tentativa falhou: falha na hora, mesmo com número de hoje')
ok(frescor({ rede: 'threads' }, agora).estado === 'sem', 'nunca coletado: sem número')
ok(/redes-sociais\.sql/.test(alertas(null, agora)[0].texto), 'sem o script no banco: avisa qual script rodar')
const st = {
  hoje: '2026-12-22',
  redes: [
    { rede: 'instagram', ultimo: { em: '2026-12-22T06:10:00Z', dia: '2026-12-22', fonte: 'api_meta' }, seguidores_ultimo: 412, seguidores_7d: 389, seguidores_30d: null, primeira_coleta: '2026-12-20' },
    { rede: 'facebook', ultimo: { em: '2026-12-17T06:00:00Z', dia: '2026-12-17', fonte: 'api_meta' }, seguidores_ultimo: 220, ultima_coleta: { em: '2026-12-22T06:00:00Z', ok: false, mensagem: 'token vencido' } },
    { rede: 'threads' },
    { rede: 'kwai', ultimo: { em: '2026-12-18T13:00:00Z', dia: '2026-12-18', fonte: 'manual' }, seguidores_ultimo: 59 },
  ],
  dias: [
    { dia: '2026-12-21', rede: 'instagram', seguidores: 400, views: 900 },
    { dia: '2026-12-22', rede: 'instagram', seguidores: 412, views: 1000 },
    { dia: '2026-12-18', rede: 'kwai', seguidores: 59, views: null, views_posts: 300 },
  ],
  posts: [{ rede: 'instagram', id: 'p1', url: 'https://www.instagram.com/p/abc/', titulo: 'Onde assistir <Duna>', tipo: 'reel', publicado_em: '2026-12-20T21:00:00Z', coletado_em: '2026-12-22T06:10:00Z', views: 800, likes: 40, comments: null, ganho_24h: 120 }],
}
const al = alertas(st, agora)
ok(al[0].nivel === 'falha' && /Facebook/.test(al[0].titulo) && /token vencido/.test(al[0].texto), 'alerta de falha vem primeiro e diz o motivo')
ok(al.some((a) => /Kwai/.test(a.titulo) && a.manual) && al.some((a) => /Threads/.test(a.titulo)), 'alertas: Kwai velho (com atalho para o formulário) e Threads sem número')
const rr = resumoRedes(st, { instagram: { mes: 30, semana: 5, tres_meses: 30 }, kwai: { mes: 4 } }, { instagram: { mes: 4 }, kwai: { mes: 1 } }, { dias: 30, agora, contasDoProjeto: { instagram: '@poscreditoapp' }, marcos: [{ dia: '2026-12-21', nome: 'Teste' }, { dia: '2027-01-10', nome: 'Futuro' }] })
const ig = rr.cards.find((c) => c.id === 'instagram')
ok(ig.seguidores === 412 && ig.var7 === 23 && ig.var30 == null && ig.viewsPeriodo === 1900 && ig.contas === 4 && ig.origem.rotulo === 'API Meta', 'card do Instagram: seguidores, +23 em 7 dias, views somadas, contas e origem')
ok(rr.cards.find((c) => c.id === 'threads').seguidores == null, 'rede sem coleta fica sem número, não zero')
ok(rr.cards.find((c) => c.id === 'kwai').viewsPeriodo === 300, 'Kwai sem views da conta usa o que os vídeos ganharam')
ok(rr.dias.length === 30 && rr.dias.at(-1) === '2026-12-22', 'gráfico: 30 dias até hoje')
const d21 = rr.views.find((x) => x.dia === '2026-12-21')
ok(d21.total === 900 && d21.partes.find((p) => p.rede === 'facebook').n == null, 'dia sem coleta fica vazio (null), não zero')
ok(rr.novos.find((x) => x.dia === '2026-12-22').partes.find((p) => p.rede === 'instagram').n === 12, 'seguidores novos = diferença de um dia para o outro')
const fIg = rr.funil.find((f) => f.id === 'instagram'), fKw = rr.funil.find((f) => f.id === 'kwai')
ok(fIg.visitas === 30 && fIg.taxa === 13.3 && fKw.taxa === 'poucos', 'funil: taxa de visitas que viram conta só com 3+ contas')
ok(rr.funil.find((f) => f.id === 'facebook').coletaFalhando, 'funil avisa quando a coleta da rede está falhando')
ok(rr.marcos.length === 1 && rr.marcos[0].nome === 'Teste', 'marcos: só os que estão no período')
ok(resumoRedes(st, null, null, { agora }).funil.every((f) => f.visitas == null && f.contas == null), 'sem as funções de links: funil sem números, nunca zero')
ok(resumoRedes(st, {}, {}, { dias: 999, agora }).periodo === 30, 'período fora de 7/30/90 volta para 30')
const hRedes = redesHtml(rr, ui, { metrica: 'views', videos: 2 })
ok(hRedes.includes('&lt;Duna&gt;') && !hRedes.includes('<Duna>'), 'título do post é escapado (não vira HTML)')
ok(['data-periodo="7"', 'data-periodo="90"', 'data-metrica="novos"', 'id="manual"', 'id="maisVideo"', 'irManual', 'data-rede-form="tiktok"'].every((x) => hRedes.includes(x)), 'página tem período, troca de número, formulário à mão (Kwai e TikTok) e atalho do alerta')
ok((hRedes.match(/class="video"/g) || []).length === 2, 'formulário mostra quantos vídeos foram pedidos')
ok(!/[\w.+-]+@[\w-]+\.[\w.]+|user_id|ip\b/i.test(hRedes), 'página Redes: só números, nada que identifique alguém')
ok(/links-por-rede\.sql/.test(redesHtml(resumoRedes(st, null, null, { agora }), ui)), 'sem contagem de visitas: avisa qual script rodar')
ok(/Ainda sem números neste período/.test(redesHtml(resumoRedes(null, null, null, { agora }), ui)), 'sem nenhum número: gráfico explica em vez de mostrar barras zeradas')
ok(numeroDigitado('1.234') === 1234 && numeroDigitado('59') === 59 && numeroDigitado('') === null && Number.isNaN(numeroDigitado('12a')), 'número digitado aceita 1.234 e recusa letras')
const kw = dadosDoKwai({ seguidores: '1.059', videos: [{ link: 'https://www.kwai.com/@poscreditoapp/video/123?x=1', views: '2.400', likes: '31' }, { link: '', views: '', likes: '' }] })
ok(kw.dados && kw.dados.seguidores === 1059 && kw.dados.posts.length === 1 && kw.dados.posts[0].id === 'https://www.kwai.com/@poscreditoapp/video/123' && kw.dados.posts[0].views === 2400, 'Kwai: seguidores e vídeo viram os dados do banco (vídeo vazio é ignorado)')
ok(/link completo/.test(dadosDoKwai({ seguidores: '', videos: [{ link: 'kwai.com/x', views: '1' }] }).erro), 'Kwai: link sem https é recusado com explicação')
ok(/Preencha/.test(dadosDoKwai({ seguidores: '', videos: [] }).erro) && /só números/.test(dadosDoKwai({ seguidores: 'abc' }).erro), 'Kwai: formulário vazio ou com letras é recusado')
ok(painel.includes("sb.rpc('admin_social_stats', { p_dias: dias })") && painel.includes("sb.rpc('admin_social_save', { p_rede: rede, p_dados: dados })") && painel.includes("ler('admin_link_views')"), 'painel lê admin_social_stats e admin_link_views e grava Kwai e TikTok por admin_social_save')
ok(!/coletor_social_save|sublu_coletor_/.test(painel), 'painel não usa a função nem a chave do coletor')

// 8b. Kwai e TikTok à mão, um vídeo por linha (24/12/2026): nome no lugar do link, número como a tela mostra, vazio fica vazio.
ok(numeroDaTela('13.3K').n === 13300 && numeroDaTela('13.3K').exibido === '13.3K' && numeroDaTela('1K').n === 1000 && numeroDaTela('13,3 mil').n === 13300 && numeroDaTela('2M').n === 2e6, 'número arredondado da tela (1K, 13.3K, 13,3 mil, 2M) vira número e guarda o texto da tela')
ok(numeroDaTela('1.234').n === 1234 && numeroDaTela('1.234').exibido == null && numeroDaTela('').n === null && Number.isNaN(numeroDaTela('12a').n) && Number.isNaN(numeroDaTela('1.2.3K').n), 'número exato não é marcado como arredondado; letras são recusadas')
// os mesmos ids do lançamento de 24/12 (supabase/lancamentos/redes-2026-12-24.sql do Pós-Crédito): digitar o mesmo nome depois soma no mesmo vídeo
ok(idDoNome('NÃO SAI DA SALA') === 'nome:nao-sai-da-sala' && idDoNome('Onde assistir Brad Pitt/Tony Ramos') === 'nome:onde-assistir-brad-pitt-tony-ramos' && idDoNome('46% Rotten Tomatoes') === 'nome:46-rotten-tomatoes' && idDoNome('Você pagou o ingresso') === 'nome:voce-pagou-o-ingresso' && idDoNome('  ') === '', 'nome do vídeo vira id estável, igual ao do lançamento de 24/12')
const tk = dadosManuais({ rede: 'tiktok', seguidores: '0', curtidas: '56', videos: [{ nome: 'NÃO SAI DA SALA', link: '', views: '13.3K', likes: '', comments: '', shares: '', saves: '', pago: true }, { nome: 'Onde assistir', views: '72', likes: '0', comments: '0' }, { nome: '', link: '', views: '' }] })
const tk1 = tk.dados && tk.dados.posts[0]
ok(tk.rede === 'tiktok' && tk.dados.seguidores === 0 && tk.dados.total_likes === 56 && tk.dados.posts.length === 2, 'TikTok: seguidores 0 e curtidas do perfil gravam; vídeo vazio é ignorado')
ok(tk1.id === 'nome:nao-sai-da-sala' && tk1.views === 13300 && tk1.likes === null && tk1.comments === null && tk1.url === undefined && tk1.raw.titulo === 'NÃO SAI DA SALA' && tk1.raw.exibido.views === '13.3K' && tk1.raw.pago === true, 'TikTok: vídeo sem link entra pelo nome, 13.3K com o texto da tela, pago marcado e campos vazios nulos (nunca zero)')
ok(tk.dados.posts[1].likes === 0 && tk.dados.posts[1].comments === 0 && tk.dados.posts[1].raw.pago === undefined, 'zero que a tela mostrou continua zero')
ok(/nome do vídeo/.test(dadosManuais({ rede: 'kwai', videos: [{ views: '10' }] }).erro) && /pelo menos um número/.test(dadosManuais({ rede: 'kwai', videos: [{ nome: 'Faltam 2 dias' }] }).erro) && /Escolha a rede/.test(dadosManuais({ rede: 'instagram', seguidores: '1' }).erro), 'à mão: vídeo sem nome, vídeo sem número e rede automática são recusados com explicação')
const hoje24 = new Date('2026-12-24T23:30:00Z')
const st24 = {
  hoje: '2026-12-24',
  redes: [{ rede: 'tiktok', ultimo: { em: '2026-12-24T23:00:00Z', dia: '2026-12-24', fonte: 'manual', total_likes: 56 }, seguidores_ultimo: 0 }],
  dias: [{ dia: '2026-12-24', rede: 'tiktok', seguidores: 0, views: null, views_posts: null }],
  posts: [
    { rede: 'tiktok', id: 'nome:nao-sai-da-sala', titulo: 'NÃO SAI DA SALA', coletado_em: '2026-12-24T23:00:00Z', fonte: 'manual', views: 13300, likes: null, exibido: { views: '13.3K' }, pago: true },
    { rede: 'kwai', id: 'nome:faltam-2-dias', titulo: 'Faltam 2 dias', coletado_em: '2026-12-24T23:00:00Z', fonte: 'manual', views: 886, likes: 40, exibido: null, pago: false },
  ],
}
const r24 = resumoRedes(st24, {}, {}, { agora: hoje24 })
const cTk = r24.cards.find((c) => c.id === 'tiktok')
ok(cTk.seguidores === 0 && cTk.curtidasPerfil === 56 && cTk.viewsPeriodo == null && cTk.frescor.estado === 'ok', 'card do TikTok: 0 seguidores, 56 curtidas, views do período vazias (não zero)')
ok(r24.funil.find((f) => f.id === 'tiktok').visitas === 0 && r24.funil.find((f) => f.id === 'kwai').visitas === 0, 'funil: TikTok e Kwai contam as visitas pelo link de divulgação (0 de verdade)')
const h24 = redesHtml(r24, ui, { rede: 'tiktok' })
ok(h24.includes('13.3K<sup>*</sup>') && /arredondado/.test(h24) && h24.includes('impulsionado (pago)') && (h24.match(/digitado em 24\/12/g) || []).length === 2, 'tabela: 13.3K como a rede mostra (com aviso de arredondado), pago marcado e data do lançamento em cada linha')
ok(h24.includes('Atualizar TikTok') && h24.includes('Salvar números do TikTok') && h24.includes('56 curtidas no perfil'), 'formulário no TikTok e curtidas do perfil no card')
ok(h24.includes('data-filtro="tiktok"') && !redesHtml(r24, ui, { filtro: 'tiktok' }).includes('>Faltam 2 dias<') && redesHtml(r24, ui, { filtro: 'kwai' }).includes('>Faltam 2 dias<'), 'tabela: filtro por rede mostra só os vídeos dela')
ok(!/[\w.+-]+@[\w-]+\.[\w.]+|user_id/i.test(h24), 'página Redes com TikTok: só números, nada que identifique alguém')
ok(painel.includes("lerManual()") && !/#kwai|kwaiErro|salvarKwai/.test(painel), 'painel usa o formulário à mão novo (sem restos do formulário só do Kwai)')

// 8d. Logo em fundo claro (manual v3): mesmo desenho dos arquivos oficiais, só com as cores do claro.
for (const f of ['logo-horizontal', 'monograma', 'wordmark']) {
  const le = (n) => fs.readFileSync(path.join(raiz, 'marca', n), 'utf8'), desenho = (t) => (t.match(/ (d|transform|viewBox|stroke-width)="[^"]*"/g) || []).join()
  const escuro = le(`sublu-${f}.svg`), claro = le(`sublu-${f}-claro.svg`)
  ok(desenho(claro) === desenho(escuro) && (claro.match(/#[0-9a-f]{6}/g) || []).every((c) => c === '#059669' || c === '#0b1f18'), `logo claro: ${f} com o mesmo desenho e só Esmeralda média e Tinta`)
}
ok(painel.includes('sublu-logo-horizontal-claro.svg') && painel.includes('sublu-monograma-claro.svg'), 'painel usa o logo para fundo claro')

// 8c. Decisões no topo da página Redes (31/12/2026): só o que os números sustentam.
{
  const post = (rede, views, extra = {}) => ({ rede, id: rede + views, titulo: 'Post ' + views, coletado_em: '2026-12-22T06:10:00Z', views, ...extra })
  const base = { ...st, posts: [post('tiktok', 13300, { pago: true }), post('instagram', 800, { shares: 55 }), post('kwai', 700)] }
  const x = resumoRedes(base, { instagram: { mes: 30 }, kwai: { mes: 0 }, tiktok: { mes: 0 } }, { instagram: { mes: 6 } }, { agora })
  const d = decisoes(x, ui.n)
  ok(d.map((y) => y.tipo + ':' + y.rede).join() === 'manter:instagram,arrumar:kwai,repetir:instagram', 'decisões: rede que traz contas, rede com views e sem visita, post para repetir (post pago não conta)')
  ok(/700 views e nenhuma visita/.test(d[1].texto) && /55 compartilhamentos/.test(d[2].texto), 'decisões: cada uma mostra o número que a sustenta')
  ok(decisoes(resumoRedes(null, null, null, { agora }), ui.n).length === 0, 'decisões: sem números, nenhuma recomendação inventada')
  const tt = totais(x), v = totais(resumoRedes(null, null, null, { agora }))
  ok(tt.contas === 6 && tt.visitas === 30 && tt.taxa === 20 && v.contas === null && v.views === null && v.seguidores === null, 'números do topo: somam as redes e ficam vazios (não zero) sem coleta')
  ok(topoDoEixo(1700) === 2000 && topoDoEixo(3) === 5 && topoDoEixo(1) === 1, 'eixo do gráfico com topo redondo')
  ok(PAGINAS.every((p) => p.grupo && fs.existsSync(path.join(raiz, 'marca', 'icones', 'svg', p.icone + '.svg'))), 'menu lateral: toda página tem grupo e um ícone que existe')
}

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
ok(painel.includes("sb.rpc('admin_flags')") && painel.includes("sb.rpc('admin_set_flag'") && painel.includes("bloco('interruptores')") && painel.includes('loadInterruptores()'), 'painel lê e grava os interruptores pelas funções de administrador')


// 9. Régua nova do uso sem conta (27/12/2026) e contas novas dos últimos 3 dias.
const { META_VIRAM, META_VOLTARAM, resumoRegua, porOnde, contasRecentesHtml } = await modulo('regua.js')
ok(META_VIRAM === 15 && META_VOLTARAM === 50, 'metas da régua nova: 15 por 100 e metade voltando')
const caminhoComMarcou = resumoCaminho({ passos_30d: { topo: 2, marcou: 40, convite: 3 }, por_dia: [{ dia: '2026-12-27', passo: 'marcou', n: 40 }, { dia: '2026-12-27', passo: 'topo', n: 2 }, { dia: '2026-12-27', passo: 'convite', n: 3 }] }, '2026-12-27')
ok(caminhoComMarcou.total === 5 && caminhoComMarcou.dias[0].n === 5, 'Caminho até a conta não soma o "marcou" como toque')
const rv = resumoRegua({ passos_30d: { marcou: 40, convite: 9 }, contas_regua_30d: 6, por_dia: [
  { dia: '2026-12-27', passo: 'marcou', n: 10 }, { dia: '2026-12-22', passo: 'marcou', n: 20 }, { dia: '2026-12-18', passo: 'marcou', n: 10 }, { dia: '2026-12-27', passo: 'topo', n: 99 },
] }, '2026-12-27')
ok(rv.semana === 30 && rv.semanaAntes === 10, 'usam sem conta: soma o "marcou" dos últimos 7 dias e dos 7 anteriores, sem os outros botões')
ok(rv.por100 === 15 && rv.convite30 === 9, 'viram conta: 6 contas de 40 aparelhos = 15 por 100')
ok(resumoRegua({ passos_30d: { marcou: 4 }, contas_regua_30d: 2, por_dia: [] }, '2026-12-27').por100 === null, 'com menos de 10 aparelhos, "viram conta" fica em branco (poucos dados)')
ok(resumoRegua(null, '2026-12-27').semana === 0, 'resposta vazia do banco não quebra a régua')
ok(sinal(rv.por100, META_VIRAM, 40, 10) === 'ok' && sinal(10, META_VIRAM, 40, 10) === 'abaixo', 'selo de "viram conta" segue a meta de 15')
ok(porOnde({ entrou: 'google', origem: 'visitante', rede: 'instagram' }) === 'Google · veio do uso sem conta · link do Instagram', 'por onde entrou, em português')
ok(porOnde({ entrou: 'email' }) === 'E-mail', 'conta de e-mail sem origem mostra só "E-mail"')
const lista = [
  { criada: '2026-12-26T23:59:19Z', entrou: 'google', origem: 'visitante', rede: 'instagram', titulos: 4, episodios: 1 },
  { criada: '2026-12-25T23:31:50Z', entrou: 'email', origem: null, rede: null, titulos: 1, episodios: 0 },
]
const lh = contasRecentesHtml(lista, ui)
ok(lh.includes('26/12 às 20:59') && lh.includes('25/12 às 20:31'), 'contas recentes: data e hora no horário de São Paulo')
ok(lh.includes('4 títulos · 1 episódio') && lh.includes('1 título · 0 episódios'), 'contas recentes: só quantidade de títulos e de episódios')
ok((lh.match(/<li>/g) || []).length === 2, 'contas recentes: uma linha por conta')
ok(!/@|e-?mail:|user_id|uuid|poster|tmdb/i.test(lh), 'contas recentes: nada que identifique alguém nem nome de título')
ok(/Nenhuma conta nova nos últimos 3 dias/.test(contasRecentesHtml([], ui)) && /Nenhuma conta nova/.test(contasRecentesHtml(null, ui)), 'contas recentes: sem contas, mensagem clara')
ok(painel.includes("ler('admin_new_accounts_recent')") && /function chegada\(\) \{[^}]*bloco\('recentes'\)[\s\S]{0,200}loadRecentes\(\)/.test(painel) && painel.includes('loadRecentes()'), 'página Chegada lê admin_new_accounts_recent e mostra o bloco')
ok(!/meta 18|meta 60%/.test(painel), 'régua antiga (18 por 100 visitas, 60% com título) saiu do painel')
ok(painel.includes('id="semconta"') && painel.includes('id="viramconta"'), 'Resumo mostra "usam sem conta" e "viram conta"')

console.log(falhas ? `\n${falhas} problema(s).` : '\nTudo certo.')
process.exit(falhas ? 1 : 0)
