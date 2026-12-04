// Testes da calculadora de prompt. Rodar: node calculadora/testes.js
// Cada caso: [nome, pedido, usa o resumo do projeto (1/0), o que se espera].
// Todo ajuste nas regras precisa continuar passando aqui; caso novo de erro vira linha nova.
const C = require('./motor.js');
const RESUMO = 'Artefato React que vai substituir o CRM da empresa. Telas: clientes, oportunidades, tarefas e relatórios. Todas as telas seguem o mesmo padrão de cabeçalho, filtros em cima e lista embaixo. Dados no Supabase. Entregar direto no artefato.';
const CASOS = [
 ["GUI1", "Conseguimos criar uma calculadora de esforço, modelo e qualidade de script como se fosse nosso sistema que montamos ?", 0, {type:'codigo',max:39,plan:2}],
 ["GUI2", "Quero montar uma calculadora para esforço, modelo e qualidade do promp no qual a pessoa escreve a solicitação colocando as regras de prompt e dependendo do do tipo de solicitação vai trazendo qual a qualidade disse e qual esforço ele deve usar do claude para consumir menos tokens e entregar com qualidade esse resultado para você?", 0, {type:'codigo',model:'opus',plan:1,min:40}],
 ["GUI4", "Ficou bom mas tem que ter uma bom layout para PC tbm blz", 0, {max:39,followUp:true,plan:0}],
 ["typo-code", "arruma o bug do login q ta dando erro", 0, {type:'codigo',model:'sonnet',max:39}],
 ["sem-acento", "crie uma medida dax que calcule o ticket medio por loja, para usar no relatorio mensal. retorne so a formula e uma explicacao de 2 linhas. a tabela vendas tem as colunas loja, valor e data. nao use calculate com filter all", 0, {type:'analise',model:'sonnet',min:80}],
 ["quick1", "O que é RLS no Supabase?", 0, {type:'rapida',model:'haiku',plan:0,min:70}],
 ["quick2", "quanto é 15% de 2300", 0, {type:'rapida',model:'haiku',min:70}],
 ["quick3", "como faço pra desfazer o ultimo commit no git", 0, {type:'rapida',model:'haiku',min:70}],
 ["quick-nonq", "Diferença entre Power Apps canvas e model-driven", 0, {type:'rapida',model:'haiku',min:70}],
 ["write1", "Escreva um e-mail para o fornecedor cobrando a entrega atrasada do pedido 4521, que era para dia 28. Tom educado mas firme, até 5 linhas. Não ameace cancelar.", 0, {type:'texto',model:'haiku',min:70}],
 ["write2", "me ajuda a responder esse cliente", 0, {type:'texto',max:39}],
 ["analysis2", "Analise a base de vendas de 2025 em anexo (colunas data, loja, produto, valor) para decidir quais 3 lojas recebem reforço de estoque em janeiro. Quero uma tabela com loja, motivo e número que justifica, e um resumo de 5 linhas. Não considere a loja 12, que fechou. Use só os dados do arquivo.", 0, {type:'analise',min:90}],
 ["research1", "Pesquise preço de scooter 125 automática usada em SP", 0, {type:'pesquisa',max:39}],
 ["research2", "Pesquise e compare 3 scooters automáticas de até 150cc para uso diário em São Paulo, para eu decidir qual comprar até março. Quero uma tabela com preço médio usado, consumo e manutenção. Só modelos à venda no Brasil, orçamento até 15 mil.", 0, {type:'pesquisa',min:70}],
 ["bigcode-vague", "faz um app de controle de estoque completo", 0, {type:'codigo',max:39,plan:2}],
 ["bigcode-mid", "Adiciona um botão de exportar CSV na tela de relatórios do meu app React. O CSV precisa ter as mesmas colunas da tabela. Não mude o layout.", 0, {type:'codigo',model:'sonnet',effort:1,plan:0,min:60}],
 ["refactor", "Refatore o módulo de autenticação inteiro do app para usar o Supabase Auth em vez do login próprio, migrando os usuários existentes, para acabar com as senhas guardadas no nosso banco. Pronto é todos os testes passando e os usuários conseguindo entrar sem trocar senha. Hoje uso React 19 e uma tabela users com hash bcrypt. Não pode derrubar o login em produção.", 0, {type:'codigo',model:'opus',effort:2,plan:1,min:85}],
 ["multistep", "Primeiro leia os arquivos do projeto, depois liste os problemas de performance, em seguida proponha correções e por fim aplique as 3 mais importantes.", 0, {type:'codigo',plan:1}],
 ["STUFF1", "formato tabela lista contexto dados arquivo não sem apenas regras prazo para que objetivo", 0, {max:39,stuffed:true}],
 ["STUFF2", "Faça algo legal para o meu projeto, porque quero, em formato de lista, contexto hoje, não sei, sem ideia", 0, {max:39}],
 ["NEG", "não sei o formato, não tenho contexto e não tenho limites, só faz alguma coisa", 0, {max:39}],
 ["LONGVAGUE", "Então, eu tava pensando aqui que seria legal a gente ter alguma coisa que ajudasse no dia a dia, sabe, tipo uma coisa que resolva aquelas coisas que a gente sempre faz e que dá trabalho, porque tem muita coisa que dá pra melhorar e eu acho que com IA dá pra fazer bastante coisa, o que você acha que dá pra fazer? Tenho várias ideias mas não sei por onde começar, uso bastante o Excel e o Power BI no trabalho e queria algo que economizasse tempo.", 0, {max:39}],
 ["whatsapp", "manda uma msg no whatsapp pra minha esposa dizendo que vou atrasar", 0, {type:'texto',max:39}],
 ["tela", "a tela do meu celular quebrou, vale a pena trocar ou comprar outro?", 0, {type:'rapida',model:'haiku'}],
 ["crm-filtro", "Na tela de clientes, adiciona um filtro por cidade em cima da lista, para achar cliente mais rápido. Pronto é o filtro funcionando junto com a busca que já existe. Não mude o resto do layout.", 1, {type:'codigo',model:'sonnet',effort:1,plan:0,min:85}],
 ["crm-filtro-ss", "Na tela de clientes, adiciona um filtro por cidade em cima da lista, para achar cliente mais rápido. Pronto é o filtro funcionando junto com a busca que já existe. Não mude o resto do layout.", 0, {type:'codigo',model:'sonnet',max:84}],
 ["crm-bug", "Corrige o botão salvar da tela de oportunidades, que não grava a data de fechamento. Pronto é salvar e a data aparecer na lista. Não mexa nas outras telas.", 1, {type:'codigo',model:'sonnet',effort:1,plan:0,min:60}],
 ["crm-nova", "Cria uma tela nova de tarefas do vendedor, igual ao padrão das outras telas, com lista, filtro por status e botão de concluir, para o time acompanhar o que falta fazer. Pronto é a tela no menu, salvando no Supabase.", 1, {type:'codigo',model:'sonnet',plan:0,min:60}],
 ["crm-multi", "Muda o cabeçalho de todas as telas de cadastro para o novo padrão de cores, para ficar igual ao site. Pronto é todas as telas com o cabeçalho novo e nada mais diferente. Não mude filtros nem listas.", 1, {type:'codigo',model:'sonnet',plan:1}],
 ["crm-vago", "arruma a tela de clientes", 1, {type:'codigo',model:'sonnet',max:39}],
 ["mixed", "Ajusta a cor do botão salvar. Cria um relatório de vendas por mês. Escreve um e-mail para o time avisando.", 0, {mixed:true}],
 ['exemplo-vago', 'Faz um relatório de vendas.', 0, {max: 39, plan: 2}],
 ['modelo-vazio', 'O que é e para quê: \nComo é o pronto: \nO que você não enxerga: \nLimites: ', 0, null],
// modelo da própria página colado de volta: texto entre parênteses não vale, print prometido não conta, "o que trouxeram na daily" o Claude não viu
 ['modelo-colado', "Contexto do projeto: Estamos criando um CRM para substituir o CRM antigo, conectado com toda a empresa e projetos\n\nO que é e para quê: Preciso atualizar uma tela do artefato CRM com os dados que os keyusers trouxeram na ultima daily sendo que é necessario colocar um filtro nas tabelas e as possibilidades de escolher mais de um dados.\n Como é o pronto: (já está no seu pedido)\n O que você não enxerga: (já está no seu pedido)\n Limites: (regras, o que não mexer, prazo)\n\nformato, atualização da pagina existente no artefato de clientes.\n irei mandar o print da tabela exata que precisamos atualizar", 0, {type: 'codigo', model: 'sonnet', effort: 1, plan: 0, min: 40, max: 69, unseen: true, promised: true, exemplo: false}],
 ['modelo-so-dicas', "O que é e para quê: \nComo é o pronto: (formato, tamanho e como saber que ficou pronto)\nO que você não enxerga: (contexto, dados, o que já tentei)\nLimites: (regras, o que não mexer, prazo)", 0, null],
 ['referencia-real', "Na tela de pedidos, adiciona um filtro por status igual ao da tela de clientes, para o time achar pedido parado. Pronto é poder marcar mais de um status no mesmo filtro. Não mude o resto da tela.", 0, {type: 'codigo', model: 'sonnet', plan: 0, min: 60, exemplo: true}],
];
// aba Montar: [nome, campos, usa o resumo (1/0), o que se espera]. filler = campos que não podem contar.
const O = 'Adicionar um filtro por cidade na tela de clientes, para o time achar um cliente mais rápido.';
const CHEIO = { oque: O, pronto: 'O filtro aceita mais de uma cidade e funciona junto com a busca que já existe.', contexto: 'A tela é em React e lista os clientes do Supabase. Hoje só tem busca por nome.', limites: 'Não use biblioteca nova, tudo em português, até sexta.' };
const MONTAR = [
 ["m-vazio", {}, 0, null],
 ["m-vazio-resumo", { oque: '', pronto: '  ', contexto: '', limites: '' }, 1, null],
 ["m-enchimento", { oque: 'ok', pronto: 'sei lá', contexto: 'nada', limites: '-' }, 0, null],
 ["m-enchimento-2", { oque: 'Não sei', pronto: 'tanto faz', contexto: 'n/a', limites: 'vc decide', exemplo: '...', naoMexer: 'xxx', entrega: '?' }, 1, null],
 ["m-so-oque", { oque: O }, 0, { type: 'codigo', model: 'sonnet', max: 49 }],
 ["m-so-oque-enchimento", { oque: O, pronto: 'ok', contexto: 'sei lá', limites: 'nada' }, 0, { max: 49, filler: 'pronto,contexto,limites' }],
 ["m-oque-sem-verbo", { oque: 'filtro de cidade' }, 0, { max: 39, plan: 2 }],
 ["m-completo", CHEIO, 0, { type: 'codigo', model: 'sonnet', effort: 1, plan: 0, min: 85 }],
 ["m-completo-extras", Object.assign({ exemplo: 'Igual ao filtro da tela de pedidos.', naoMexer: 'O resto do layout e a busca atual.', entrega: 'Só o trecho alterado, com o nome do arquivo.' }, CHEIO), 1, { min: 90, exemplo: true, entrega: true, naomexer: true }],
 ["m-texto", { oque: 'Escrever um e-mail para o fornecedor pedindo o novo prazo de entrega, porque o pedido atrasou.', pronto: 'Texto curto, até 120 palavras, tom educado.', contexto: 'O pedido 4471 era para dia 20 e não chegou.', limites: 'Não ameaçar cancelar.' }, 0, { type: 'texto', model: 'haiku', min: 85 }],
 ["m-app-do-zero", { oque: 'Criar um app do zero para controlar o estoque da loja, para substituir a planilha.', pronto: 'Login, cadastro de produtos, entrada e saída e painel por categoria, cada tela com teste.', contexto: 'Uso React e Supabase; a planilha tem código, nome, categoria e quantidade.', limites: 'Sem bibliotecas pagas, tudo em português.' }, 0, { type: 'codigo', model: 'opus', effort: 2, plan: 1, min: 85 }]
];

function confere(nome, r, esp) {
 const erros = [];
 if (esp === null) { if (r !== null) erros.push('devia vir vazio'); }
 else {
  if (!r) erros.push('veio vazio');
  else {
   if (esp.type && r.type !== esp.type) erros.push('tipo ' + r.type + ' (esperado ' + esp.type + ')');
   if (esp.model && r.model !== esp.model) erros.push('modelo ' + r.model + ' (esperado ' + esp.model + ')');
   if (esp.effort !== undefined && r.effort !== esp.effort) erros.push('esforço ' + r.effort + ' (esperado ' + esp.effort + ')');
   if (esp.plan !== undefined && r.plan !== esp.plan) erros.push('plano ' + r.plan + ' (esperado ' + esp.plan + ')');
   if (esp.min !== undefined && r.score < esp.min) erros.push('nota ' + r.score + ' (mínimo ' + esp.min + ')');
   if (esp.max !== undefined && r.score > esp.max) erros.push('nota ' + r.score + ' (máximo ' + esp.max + ')');
   for (const k of ['stuffed', 'mixed', 'followUp', 'unseen', 'promised']) if (esp[k] !== undefined && r[k] !== esp[k]) erros.push(k + ' ' + r[k]);
   for (const k of ['exemplo', 'naomexer', 'entrega']) if (esp[k] !== undefined) { const x = r.extras.find(e => e.k === k); if (!x || x.ok !== esp[k]) erros.push(k + ' ' + (x && x.ok)); }
  }
 }
 if (erros.length) { falhas++; console.log('FALHOU ' + nome + ': ' + erros.join('; ')); }
}
let falhas = 0;
for (const [nome, pedido, resumo, esp] of CASOS) confere(nome, C.evaluate(pedido, resumo ? RESUMO : ''), esp);
for (const [nome, campos, resumo, esp] of MONTAR) {
 const b = C.build(campos, resumo ? RESUMO : '');
 confere(nome, b.res, esp);
 if (esp && esp.filler && b.filler.join(',') !== esp.filler) { falhas++; console.log('FALHOU ' + nome + ': não contou ' + b.filler.join(',')); }
 // a mesma nota nas duas abas: o pedido montado colado em Avaliar dá o mesmo resultado
 if (b.res) { const a = C.evaluate(b.text, resumo ? RESUMO : ''); if (a.score !== b.res.score || a.model !== b.res.model) { falhas++; console.log('FALHOU ' + nome + ': Avaliar deu ' + a.score); } }
}
// o resumo do projeto precisa subir a nota do mesmo pedido
const a = C.evaluate(CASOS.find(c => c[0] === 'crm-filtro')[1], RESUMO).score, b = C.evaluate(CASOS.find(c => c[0] === 'crm-filtro')[1], '').score;
if (a <= b) { falhas++; console.log('FALHOU resumo: com resumo ' + a + ', sem ' + b); }
const total = CASOS.length + MONTAR.length + 1;
console.log(falhas ? falhas + ' caso(s) falharam de ' + total : 'Tudo certo: ' + total + ' casos passaram');
process.exit(falhas ? 1 : 0);
