# Sublu: site da marca

Regra de ouro de tudo que é Sublu: **S.U.B.L.U.: Simples, Útil, Bonito, Leve e Único.**
Este repositório é a página da marca (`sublu.com.br`), um HTML estático publicado pelo GitHub Pages (branch `main`, pasta raiz).
Os apps ficam em subdomínios: Pós-Crédito → `poscredito.sublu.com.br` (repositório Pos-Credito).
Escreva em português do Brasil, sem jargão, e confira o visual no celular antes de publicar.

## Cores da Sublu (paleta "Brasil elegante")
Confiança · noite · praia · elegante · jovem · brasileira · discreta (cada app tem a sua cor; a Sublu assina por cima).
- Traço do ícone: degradê `#34d399` → `#0f9f8f` · faísca (destaque): `#fbbf24` · brilho: `#10b981`
- Fundo escuro: `#0d2420` → `#061512` (páginas: `#07110e`, superfícies `#0f1d19`, linhas `#1f3a33`)
- Fundo claro (areia): `#f7f5ee` → `#ebe6d6`
- Nome "sublu" em cor única: `#eef5f1` (no escuro) / `#0d2420` (no claro)
- Arquivos: `sublu-icon.svg` (escuro), `sublu-icon-light.svg` (claro), `sublu-wordmark-white.svg`, `sublu-wordmark.svg`.

## Painel (`/painel`)
Página estática que lê os números de cada app da Sublu (seletor de projeto). Projetos ficam em `painel/projetos.js`
(URL do Supabase + chave **anon pública**; nunca a service_role).
**Contrato do painel** — todo app Sublu precisa ter no Supabase dele (ver `supabase/painel.sql` do Pós-Crédito):
- tabelas `app_admins`, `user_days` (1 registro por dia de uso, sem detalhes), `feedback`, `satisfaction`;
- funções `is_admin()`, `admin_stats()` (JSON com: usuarios, ativos_dia/semana/mes, voltaram_mes, instalado_pct, plataformas,
  diario[{dia, ativos}], novos_semanas[{semana, novos}], recursos{...}, satisfacao{respostas, media, nps, comentarios}, sugestoes{status: n};
  opcionais: contas_novas{n, media, mediana, com1, com5, com20, ja_vi, quero, episodios} (sem admins; médias/% só com 3+ contas) e ativos_estimados{semana, mes} (pelo que marcaram)),
  opcional: `admin_login_views()` (tabela de 30 dias: dia, aberturas da tela de login, contas_novas; ver `supabase/visitas-login.sql` do Pós-Crédito) para o bloco "Tela de entrada";
  `admin_feedback(p_status)` e `admin_set_feedback(p_id, p_status, p_note)` (status "feita" avisa quem sugeriu).
- Só números agregados no painel (LGPD); a política de privacidade do app precisa citar o registro diário, sugestões e pesquisa.
- Login no painel exige `https://sublu.com.br/painel/**` nas Redirect URLs do Supabase do app.

## Calculadora de prompt (`/calculadora`)
Página única e independente (`calculadora/index.html`, sem arquivos externos), para poder virar projeto próprio depois.
Avalia o pedido no navegador, por regras simples (as 4 regras: o que é e para quê; como é o pronto; o que eu não enxergo; os limites), sem chamar o Claude.
Mostra nota, o que falta, modelo e esforço indicados e se vale pedir um plano antes. Modelos e preços ficam nas constantes `M` e `REC` do script: atualize quando sair modelo novo.
