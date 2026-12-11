# Skills de design (de terceiros)

Skills que o Claude Code usa quando trabalha neste site. Vieram do vídeo sobre as cinco skills de design do GitHub e foram copiadas sem alteração em 11/12/2026, da branch `main` de cada repositório original. Cada pasta tem o `LICENSE` do autor (todas MIT).

A identidade Sublu continua mandando: quando uma skill disser outra coisa sobre fontes, cores, fundo ou logo, valem o `CLAUDE.md` deste repositório e o guia da marca.

| Pasta | O que faz | Autor | Origem (commit) |
| --- | --- | --- | --- |
| `emil-design-eng` | Filosofia de design engineering: estados de clique, transições, detalhes de acabamento | Emil Kowalski | github.com/emilkowalski/skills, `skills/emil-design-eng` (8191efe) |
| `animate` | Monta uma animação do zero, decidindo antes se ela deve existir | Emil Kowalski | github.com/emilkowalski/skills, `skills/animate` (8191efe) |
| `web-design-engineer` | Processo de design para páginas e protótipos: referência antes de desenhar, rascunho cedo, crítica | ConardLi | github.com/ConardLi/garden-skills, `skills/web-design-engineer` (9830193) |
| `landing-page-design` | Landing page que converte: estrutura, texto e regras visuais | Elaya | github.com/elayadesign/ai-design-skills, `skills/landing-page-design` (456d9e0) |
| `build-awwwards-quality-sites` | Sites com direção de arte e movimento no nível Awwwards | Meng To | github.com/MengTo/Skills, `agent-skills/web-design/build-awwwards-quality-sites` (ff2e339) |
| `interface-review` | Revisa uma mudança (branch, PR ou arquivos alterados) atrás de problemas de interface. Só roda quando você chama `/interface-review` | Jakub Krehel | github.com/jakubkrehel/skills, `skills/interface-review` (db4bc36) |
| `better-interface` | Junta a revisão num relatório só; o `interface-review` depende dela | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-interface` (db4bc36) |
| `better-layout` | Agrupamento, alinhamento e layout que aguenta tela pequena e textos maiores | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-layout` (db4bc36) |
| `better-accessibility` | Teclado, foco, leitor de tela, formulários e zoom, pelas regras WCAG 2.2 | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-accessibility` (db4bc36) |
| `better-writing` | Textos da interface: botões, erros, telas vazias e confirmações | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-writing` (db4bc36) |
| `better-typography` | Como o texto aparece: escala de tamanhos, entrelinha, quebra e pontuação | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-typography` (db4bc36) |
| `better-colors` | Paleta, nomes de cores e contraste medido | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-colors` (db4bc36) |
| `better-ui` | Acabamento de cantos, sombras, alinhamento visual e ícones | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-ui` (db4bc36) |
| `better-motion` | Quando animar e com quais valores: duração, curva, entrada e saída | Jakub Krehel | github.com/jakubkrehel/skills, `skills/better-motion` (db4bc36) |

Ficaram de fora de propósito:
- As 25 receitas de estilo do `web-design-engineer` (`references/style-recipes/`). A skill só lê quando alguém pede um estilo de marca famosa ("estilo Linear").
- As skills `choreograph` e `pick-ui-library` do Emil, que `animate` e `emil-design-eng` citam de passagem.
- Os arquivos `agents/openai.yaml`, que são do Codex e não do Claude.

Para atualizar uma skill, copie de novo o `SKILL.md` (e os arquivos da pasta) do repositório original e troque o commit na tabela.
