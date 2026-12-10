# Sublu: site da marca

Regra de ouro de tudo que é Sublu: **S.U.B.L.U.: Simples, Útil, Bonito, Leve e Único.**
Este repositório é a página da marca (`sublu.com.br`), um HTML estático publicado pelo GitHub Pages (branch `main`, pasta raiz).
Os apps ficam em subdomínios: Pós-Crédito → `poscredito.sublu.com.br` (repositório Pos-Credito).
Escreva em português do Brasil, sem jargão, e confira o visual no celular antes de publicar.

## Identidade Sublu v3 (definida em 10/12/2026)
Valor central: a Sublu é **espontânea**. O nome veio do nada, e os apps nascem do mesmo jeito. Detalhes leves e brincalhões, nada de cara de empresa rígida.
- Logo: monograma SUBLU (as cinco letras dividindo traços, grade isométrica de 60°, vértice para cima, verde esmeralda) com o nome SUBLU desenhado à mão. **Não redesenhar, girar, esticar ou trocar cores.** A frase "Apps simples, úteis e bonitos" pode ser texto do site, mas não faz parte do logo.
- Cores: Noite `#07110e` (fundo), Mata `#0e2019` (cartões), linhas `#1d3a30`, Névoa `#eef5f1` (texto), Sálvia `#9db3ab` (texto secundário), Esmeralda `#10b981` (monograma no escuro), Esmeralda clara `#34d399` (botões e links), Esmeralda média `#059669` (monograma no fundo claro), Dourado `#fbbf24` (a faísca: raro, um destaque por tela, **nunca no logo**). Proporção: 70% Noite, 20% Névoa, 8% Esmeraldas, 2% Dourado.
- Fontes (Google Fonts): **Outfit** 500/600 para títulos e rótulos em maiúsculas; **Inter** 400/500 para texto.
- Arquivos oficiais em `marca/` (cópia da identidade v3): `sublu-logo-horizontal.svg` (topo), `sublu-monograma.svg`, `sublu-wordmark.svg`, `favicon.svg`, `icone-180.png` (atalho no iPhone), `og-sublu.png` (prévia de link, 1200x630). `favicon.ico` fica na raiz.
- Painel e calculadora usam `marca/sublu-monograma.svg` + `marca/sublu-wordmark.svg` no topo e `marca/favicon.svg`. Os arquivos antigos da raiz (`sublu-icon*.svg`, `sublu-wordmark*.svg`, `sublu-icon.png`) não são mais usados pelas páginas, mas ficam porque links de fora podem apontar para eles.
- Toda mudança na página inicial roda `node testes/site.js` (também roda no GitHub em todo PR): confere arquivos, textos da história e que o Dourado não entra no logo.

## Painel (`/painel`)
Página estática que lê os números de cada app da Sublu (seletor de projeto). Projetos ficam em `painel/projetos.js`
(URL do Supabase + chave **anon pública**; nunca a service_role).
**Contrato do painel** — todo app Sublu precisa ter no Supabase dele (ver `supabase/painel.sql` do Pós-Crédito):
- tabelas `app_admins`, `user_days` (1 registro por dia de uso, sem detalhes), `feedback`, `satisfaction`;
- funções `is_admin()`, `admin_stats()` (JSON com: usuarios, ativos_dia/semana/mes, voltaram_mes, instalado_pct, plataformas,
  diario[{dia, ativos}], novos_semanas[{semana, novos}], recursos{...}, satisfacao{respostas, media, nps, comentarios}, sugestoes{status: n};
  opcionais: contas_novas{n, media, mediana, com1, com5, com20, ja_vi, quero, episodios} (sem admins; médias/% só com 3+ contas) e ativos_estimados{semana, mes} (pelo que marcaram)),
  opcional: `admin_login_views()` (tabela de 30 dias: dia, aberturas da tela de login, contas_novas; ver `supabase/visitas-login.sql` do Pós-Crédito) para o bloco "Tela de entrada";
  opcional: `admin_promo_signups()` (JSON: total, mes, semana, voltaram (só com 3+ contas); ver `supabase/divulgacao.sql` do Pós-Crédito) para o bloco "Links de divulgação";
  opcional: `admin_visitor_stats()` (JSON: visitas[{dia, n}] 30 dias, visitas_30d, pedidos{motivo: n}, contas{total, mes, semana, com_titulo, voltaram, motivos} (os 3 últimos só com 3+ contas); ver `supabase/visitante.sql` do Pós-Crédito) para o bloco "Uso sem conta";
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
