# Sublu: site da marca

Regra de ouro de tudo que é Sublu: **S.U.B.L.U.: Simples, Útil, Bonito, Leve e Único.**
Este repositório é a página da marca (`sublu.com.br`), um HTML estático publicado pelo GitHub Pages (branch `main`, pasta raiz).
Os apps ficam em subdomínios: Pós-Crédito → `poscredito.sublu.com.br` (repositório Pos-Credito).
Escreva em português do Brasil, sem jargão, e confira o visual no celular antes de publicar.

## Identidade Sublu v3 e guia da marca (10/12/2026)
Valor central: a Sublu é **espontânea**. O nome nasceu num corredor de escola, e os apps nascem do mesmo jeito. Propósito: facilitar o dia a dia de alguém. Voz: direta, leve, próxima e honesta (um amigo que sabe fazer).
- Guia completo (PDF, 39 páginas): fora do repositório, na pasta da identidade v3 (`guia-da-marca/sublu-guia-da-marca.pdf`). Na dúvida, o guia manda.
- Logo: monograma com as cinco letras de SUBLU num hexágono de 60° (vértice para cima, verde esmeralda). No vazio entre as letras mora um coelho (versão "Orelhas separadas"); o rosto some abaixo de 32 px. Nome SUBLU desenhado à mão. **Não redesenhar, girar, esticar, contornar, pôr sombra ou trocar cores; nunca redigitar o nome com uma fonte.** A frase "Apps simples, úteis e bonitos" e a assinatura "Simples · Útil · Bonito · Leve · Único" são texto, fora do logo.
- Cores: Noite `#07110e` (fundo), Mata `#0e2019` e `#13291f` (cartões), linhas `#1b3a2e`, Névoa `#eef5f1` (texto), Sálvia `#9db3ab` (texto secundário), Tinta `#0b1f18` (texto sobre Esmeralda), Esmeralda `#10b981` (monograma no escuro, faixa de propósito), Esmeralda clara `#34d399` (botões e links), Esmeralda profunda `#047857`, Esmeralda média `#059669` (só o monograma em fundo claro), Dourado `#fbbf24` (a faísca: uma por tela, **nunca no logo**). Proporção: 70% Noite, 20% Névoa, 8% Esmeraldas, 2% Dourado.
- **Logo em fundo claro** (regra do manual v3, seção "Em fundo claro"): monograma em Esmeralda média `#059669` e nome em Tinta `#0b1f18`; a Esmeralda original some no branco. Arquivos com final `-claro` em `marca/`: `sublu-logo-horizontal-claro.svg`, `sublu-monograma-claro.svg`, `sublu-wordmark-claro.svg`. É o mesmo desenho dos oficiais, só muda a cor (os testes conferem). Horizontal a partir de 140 px de largura; abaixo disso, só o monograma.
- Fontes (Google Fonts): **Outfit** 500/600 para títulos e rótulos em maiúsculas com espaçamento largo; **Inter** 400/500 para texto.
- Grafismos do guia usados no site: grade de 60° (`marca/grade-60.svg`), colmeia de hexágonos (`marca/hexagonos.svg`), o coelho (`marca/coelho.svg`, o vazio do monograma, para selo), a faísca dourada e "o corte" (monograma gigante saindo da tela, mostrando pelo menos dois terços dele).
- Arquivos oficiais em `marca/` (cópia da identidade v3 com coelho): `sublu-logo-horizontal.svg` (topo e rodapé), `sublu-monograma.svg`, `sublu-wordmark.svg`, `favicon.svg`, `icone-180.png` (atalho no iPhone), `og-sublu.png` (prévia de link, 1200x630). `favicon.ico` fica na raiz.
- Ícones dos apps (27/12/2026): acervo próprio em `marca/icones/` (121 ícones, traço da Sublu, uma cor só que segue o texto). Cada app leva uma cópia só dos grupos que usa (Pós-Crédito: Comuns + Filmes e séries; Marcapágina: Comuns + Livros). Como mudar: `marca/icones/README.md`.
- A calculadora usa `marca/sublu-monograma.svg` + `marca/sublu-wordmark.svg` no topo; o painel usa os arquivos `-claro`. Os dois usam `marca/favicon.svg`. Os arquivos antigos da raiz (`sublu-icon*.svg`, `sublu-wordmark*.svg`, `sublu-icon.png`) não são mais usados pelas páginas, mas ficam porque links de fora podem apontar para eles.
- Skills de design de terceiros ficam em `.claude/skills/` (lista e origem no `README.md` de lá). Elas ajudam no processo, mas não mudam a marca: se uma delas pedir outra fonte, outra cor, fundo sem brilho ou mexer no logo, vale esta seção e o guia.
- Toda mudança na página inicial roda `node testes/site.js` (também roda no GitHub em todo PR): confere arquivos, textos da história, que o desenho do coelho usa o mesmo monograma de `marca/` e que o Dourado não entra no logo.
- O que só aparece na tela (texto sobre o monograma, tamanho de toque, leitor de tela) fica nos testes e2e em `tests/e2e/` (Playwright, roda no GitHub em todo PR que mexe na home). Para rodar no computador: `npm ci && npx playwright install chromium && npm run e2e`. Toda correção ou recurso novo da home ganha um teste lá.

## Painel (`/painel`)
Página estática que lê os números de cada app da Sublu (seletor de projeto). Projetos ficam em `painel/projetos.js`
(URL do Supabase + chave **anon pública**; nunca a service_role).
**Padrão do painel (16/12/2026), vale para todo app Sublu:** 5 páginas (lista em `painel/paginas.js`), trocadas pelos atalhos do topo e pelo endereço (`/painel#divulgacao`). Cada página responde a uma pergunta de dono de app e cada bloco tem uma linha "Para que serve" em português simples:
- **Resumo** (o app está crescendo e as pessoas voltam?): os 4 sinais da régua nova (27/12/2026, decisão do Gui; rever em 31/01/2027): usaram em 7 dias com tendência; voltaram 2+ dias no mês, meta 50%; aparelhos que marcaram algo sem conta em 7 dias, com tendência; viram conta a cada 100 aparelhos que marcaram sem conta, meta 15 (em branco com menos de 10 aparelhos). Metas em `painel/regua.js`. Saíram as regras de 18 contas por 100 visitas e de 60% com título. Depois vêm o tamanho do app e os gráficos por dia/semana.
- **Chegada** (quem chega vira conta?): Contas novas dos últimos 3 dias (uma linha por conta: quando foi criada, por onde entrou, quantos títulos e quantos episódios; nunca e-mail, nome, id ou nome de título), Uso sem conta, Caminho até a conta, Tela de entrada.
- **Uso** (quem tem conta usa de verdade?): Primeiro uso das contas novas, Uso dos recursos, Aparelhos.
- **Opinião** (o que acham e pedem?): Satisfação (NPS) e Sugestões.
- **Divulgação** (qual rede traz gente?, sempre a última): um link por rede (`app/?de=<rede>`, lista no campo `redes` de `painel/projetos.js`) com botão Copiar e as contas de cada um, mais os links de títulos. Código em `painel/divulgacao.js`.
Cada página só busca os números dela quando é aberta (função `ler`, uma vez por visita). Bloco cuja função não existe no Supabase do app não aparece. Número novo entra na página que responde à pergunta dele; se não couber em nenhuma, repense antes de criar página nova. Testes em `testes/painel.mjs`.
- **Redes** (as redes estão trazendo gente?, código em `painel/redes.js`): na ordem da decisão, 4 números (contas, visitas, views, seguidores), "O que fazer agora" (até 3 recomendações, função `decisoes`, só com número que as sustente), alertas, comparação das redes, posts e evolução. Formulário à mão e origem dos dados ficam recolhidos. Abre em 7 dias.
**Visual do painel (31/12/2026, pedido do Gui):** conteúdo claro, ocupando a tela toda, com menu lateral no PC (atalhos no topo no celular) e o logo na versão para fundo claro. O fundo claro vale só para o painel; o site segue 70% Noite. As cores das redes foram conferidas em conjunto para fundo branco e daltonismo.
**Contrato do painel** — todo app Sublu precisa ter no Supabase dele (ver `supabase/painel.sql` do Pós-Crédito):
- tabelas `app_admins`, `user_days` (1 registro por dia de uso, sem detalhes), `feedback`, `satisfaction`;
- funções `is_admin()`, `admin_stats()` (JSON com: usuarios, ativos_dia/semana/mes, voltaram_mes, instalado_pct, plataformas,
  diario[{dia, ativos}], novos_semanas[{semana, novos}], recursos{...}, satisfacao{respostas, media, nps, comentarios}, sugestoes{status: n};
  opcionais: contas_novas{n, media, mediana, com1, com5, com20, ja_vi, quero, episodios} (sem admins; médias/% só com 3+ contas) e ativos_estimados{semana, mes} (pelo que marcaram)),
  opcional: `admin_login_views()` (tabela de 30 dias: dia, aberturas da tela de login, contas_novas; ver `supabase/visitas-login.sql` do Pós-Crédito) para o bloco "Tela de entrada";
  opcional: `admin_promo_signups()` (JSON: total, mes, semana, voltaram (só com 3+ contas); ver `supabase/divulgacao.sql` do Pós-Crédito) para "Links de títulos" na página Divulgação;
  opcional: `admin_link_signups()` (JSON por rede: {instagram: {total, mes, semana, voltaram (só com 3+ contas)}}; ver `supabase/links-por-rede.sql` do Pós-Crédito) para os links por rede da página Divulgação. O app precisa guardar o `?de=` e chamar `count_link_signup(p_rede)` depois de criar a conta;
  opcional: `admin_visitor_stats()` (JSON: visitas[{dia, n}] 30 dias, visitas_30d, pedidos{motivo: n}, contas{total, mes, semana, com_titulo, voltaram, motivos} (os 3 últimos só com 3+ contas); ver `supabase/visitante.sql` do Pós-Crédito) para o bloco "Uso sem conta";
  opcional: `admin_visitor_path()` (JSON: passos_30d{inicio, topo, pedido-criar, pedido-entrar, convite, marcou: n}, por_dia[{dia, passo, n}] 30 dias, contas_visitante_30d, contas_regua_30d; ver `supabase/caminho-visitante.sql` e `supabase/painel-regua-nova.sql` do Pós-Crédito) para o bloco "Caminho até a conta" (código em `painel/caminho.js`) e para os 2 sinais do uso sem conta no Resumo (código em `painel/regua.js`; somem sem `contas_regua_30d`), testes em `testes/painel.mjs`;
  opcional: `admin_new_accounts_recent()` (JSON: lista das contas novas de 3 dias, sem admins, no máximo 50: [{criada, entrou (google/email/outro), origem (visitante/divulgacao/null), rede, titulos, episodios}]; ver `supabase/painel-regua-nova.sql` do Pós-Crédito) para o bloco "Contas novas · últimos 3 dias" da página Chegada. É a única lista conta por conta do painel: só quantidades, nada que identifique a pessoa;
  opcional: `admin_flags()` (JSON: {chave: {ligado, em}}) e `admin_set_flag(p_key, p_ligado)` (ver `supabase/interruptores.sql` do Pós-Crédito) para o bloco "Interruptores" (fim da página Resumo), que liga e desliga partes do app (hoje: apoio por Pix). Lista e textos em `painel/interruptores.js`; um interruptor novo entra lá e na lista de `admin_set_flag`;
  `admin_feedback(p_status)` e `admin_set_feedback(p_id, p_status, p_note)` (status "feita" avisa quem sugeriu).
- Só números agregados no painel (LGPD); a política de privacidade do app precisa citar o registro diário, sugestões e pesquisa.
- Login no painel exige `https://sublu.com.br/painel/**` nas Redirect URLs do Supabase do app.

## Calculadora de prompt (`/calculadora`)
Pasta independente (`calculadora/`), para poder virar projeto próprio depois: `index.html` (tela) e `motor.js` (regras).
Avalia o pedido no navegador, por regras simples, sem chamar o Claude. Base: guias oficiais da Anthropic
"Prompting best practices" e "Best practices for Claude Code" (a página lista de onde vem cada regra).
- Nota pelas 4 regras (o que é e para quê; como é o pronto; o que eu não enxergo; os limites) e 4 extras que só orientam
  (exemplo ou referência; o que não mexer; formato da entrega; um pedido por vez).
- Duas abas: **Avaliar pedido** (cola o texto, `evaluate`) e **Montar pedido** (um campo por regra + 3 opcionais, `build`).
  A aba Montar monta o texto e avalia com o mesmo `evaluate`: a nota tem que ser igual nas duas abas (os testes conferem).
  Campo vazio ou de enchimento ("ok", "sei lá", "-") não conta (`isFiller`). Os exemplos dos campos ficam em `FIELDS`, só como placeholder.
- Visual igual ao de sublu.com.br: fundo escuro com brilho verde, logo e títulos de seção pequenos em maiúsculas. No PC, nota e dicas à esquerda do resultado, modelo e plano à direita, pedido final embaixo; no celular, a nota fica numa pílula no rodapé.
- Resumo do projeto opcional: salvo só no `localStorage` do navegador, conta como contexto. Nunca enviar para lugar nenhum.
- Modelos e preços ficam nas constantes `M` e `REC` de `motor.js`: atualize quando sair modelo novo.
- Toda mudança nas regras roda `node calculadora/testes.js` (também roda no GitHub em todo PR). Caso novo de erro vira linha nova lá.
