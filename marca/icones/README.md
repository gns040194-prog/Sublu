# Ícones da Sublu

Acervo próprio de ícones dos apps da Sublu, desenhado para o Pós-Crédito e o Marcapágina (27/12/2026, aprovado pelo Gui).
Nada copiado de bibliotecas prontas.

![Folha no tema escuro](folha-escuro.png)

## O traço
- Grade de 24 x 24, traço de 2, pontas retas e junções arredondadas (o mesmo jeito das letras da Sublu).
- Diagonais de 30° e 60°, como a grade da marca.
- Uma cor só: `currentColor`. O ícone pega a cor do texto, então funciona no tema escuro e no claro sem arquivo extra.
- Partes cheias (coração cheio, estrela, ponta de seta) usam `fill="currentColor"` sem traço.
- Sem hexágono, esmeralda ou dourado dentro do ícone: a cor de destaque, quando houver, vem de fora (CSS do app).

## O que tem aqui
- `icones.js`: todos os 121 ícones (`ICONES[nome]` é o desenho de dentro do `<svg>`), mais a função `svg(nome, tamanho, rotulo)` que devolve o `<svg>` pronto, para páginas sem React (como o Marcapágina).
- `svg/<nome>.svg`: um arquivo por ícone, para usar em imagem, no Figma ou em qualquer outro lugar.
- `folha-escuro.png` e `folha-claro.png`: a folha com todos, nos dois temas.
- `fonte/`: de onde tudo sai. `acervo.py` tem os desenhos; `gerar_js.py` gera `icones.js` e `svg/`; `folha.py` gera as folhas (precisa de `cairosvg`).

## Grupos
- **Comuns** (70): `inicio`, `buscar`, `juntos`, `perfil`, `convidar`, `numeros`, `voltar`, `avancar`, `fechar`, `mais`, `opcoes`, `confirmar`, `seta`, `seta-cima`, `seta-baixo`, `coracao`, `coracao-cheio`, `estrela`, `estrela-cheia`, `faisca`, `sino`, `sino-desligado`, `compartilhar`, `editar`, `apagar`, `sair`, `sincronizar`, `baixar`, `importar`, `instalar`, `personalizar`, `ordenar`, `filtrar`, `sobre`, `cadeado`, `documento`, `chave`, `email`, `conversa`, `ideia`, `problema`, `tutorial`, `olho`, `olho-fechado`, `nao-curto`, `apoiar`, `relogio`, `calendario`, `calendario-mais`, `limpar`, `alerta`, `ampulheta`, `local`, `microfone`, `presente`, `megafone`, `bolha`, `match`, `listas`, `copiar`, `link`, `sem-internet`, `rosto-feliz`, `rosto-neutro`, `rosto-triste`, `sol-nascendo`, `sol`, `lua`, `tema`, `celular`.
- **Filmes e séries** (30): `minha-lista`, `filme`, `serie`, `temporada`, `fim`, `cancelada`, `pipoca`, `ingresso`, `play`, `cena`, `camera`, `tv-ao-vivo`, `acao`, `comedia`, `terror`, `suspense`, `drama`, `ficcao`, `fantasia`, `romance`, `crime`, `misterio`, `anime`, `animacao`, `familia`, `guerra`, `historia`, `faroeste`, `musica`, `infantil`.
- **Livros** (21): `livro`, `livro-aberto`, `estante`, `quero-ler`, `lendo`, `lido`, `abandonei`, `pagina`, `adicionar-livro`, `codigo-barras`, `foto`, `autor`, `editora`, `tradutor`, `edicao`, `saga`, `virou-filme`, `citacao`, `meta`, `cronometro`, `marca-texto`.

## Como os apps usam
Cada app leva uma **cópia** só dos grupos que usa (os apps não importam nada um do outro nem deste site).
- Pós-Crédito: `src/icones.js` com Comuns e Filmes e séries, desenhado por `src/components/Icone.jsx`.
- Marcapágina: quando for usar, copiar Comuns e Livros.

Para mudar ou criar um ícone:
1. Mude `fonte/acervo.py`.
2. Rode `python3 fonte/gerar_js.py` e `python3 fonte/folha.py` aqui em `marca/icones`.
3. Gere a cópia do app, por exemplo: `python3 fonte/gerar_js.py ../../../Pos-Credito/src/icones.js Comuns "Filmes e séries"`.
4. `node testes/site.js` confere o acervo.

## Onde não usar ícone
O emoji que a pessoa escolhe (por exemplo, o das listas) e os textos que vão para o WhatsApp ou o compartilhar continuam emoji, porque saem do app.
