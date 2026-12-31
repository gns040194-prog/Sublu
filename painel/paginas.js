// Páginas do painel: o padrão para todo app da Sublu (16/12/2026).
// Cada página responde a UMA pergunta de dono de app e diz que decisão ela ajuda a tomar.
// grupo e icone (marca/icones/svg) são do menu lateral.
// App novo usa as mesmas páginas; um bloco cuja função não existe no Supabase do app simplesmente não aparece.
export const PAGINAS = [
  {
    id: 'resumo',
    grupo: 'App',
    icone: 'inicio',
    titulo: 'Resumo',
    pergunta: 'O app está crescendo e as pessoas voltam?',
    ajuda: 'Os 4 sinais que mais importam, com a meta ao lado. Se estão na meta, vale divulgar mais; se não, vale arrumar o app antes.',
  },
  {
    id: 'chegada',
    grupo: 'App',
    icone: 'convidar',
    titulo: 'Chegada',
    pergunta: 'Quem chega vira conta?',
    ajuda: 'O caminho de quem abre o app sem conta até criar uma. Mostra onde as pessoas desistem.',
  },
  {
    id: 'uso',
    grupo: 'App',
    icone: 'celular',
    titulo: 'Uso',
    pergunta: 'Quem tem conta usa de verdade?',
    ajuda: 'O primeiro uso das contas novas e o que é usado no dia a dia. Recurso que ninguém usa é candidato a sair ou a ficar mais fácil de achar.',
  },
  {
    id: 'opiniao',
    grupo: 'App',
    icone: 'conversa',
    titulo: 'Opinião',
    pergunta: 'O que as pessoas acham e pedem?',
    ajuda: 'Nota, comentários e sugestões. Ajuda a escolher o que fazer em seguida.',
  },
  {
    id: 'divulgacao',
    grupo: 'Marketing',
    icone: 'link',
    titulo: 'Divulgação',
    pergunta: 'Qual rede traz gente?',
    ajuda: 'Um link para cada rede. Use sempre o link da rede onde vai postar, para saber de onde vieram as contas.',
  },
  {
    id: 'redes',
    grupo: 'Marketing',
    icone: 'megafone',
    titulo: 'Redes',
    pergunta: 'As redes estão trazendo gente?',
    ajuda: 'Primeiro o resultado, depois o que fazer. Os detalhes ficam embaixo.',
  },
]

/** Página do endereço (#chegada, #divulgacao…). Sem nada ou desconhecido: Resumo. */
export const paginaDoEndereco = (hash) => (PAGINAS.find((p) => '#' + p.id === String(hash || '').toLowerCase()) || PAGINAS[0]).id

/**
 * Sinal com meta: 'ok' (na meta), 'abaixo', ou 'poucos' (menos de `minimo` casos, cedo para julgar).
 * valor e meta na mesma unidade (ex.: 65 e 60 para %).
 */
export function sinal(valor, meta, casos, minimo = 3) {
  if (valor == null || !Number.isFinite(Number(valor))) return 'poucos'
  if (casos != null && Number(casos) < minimo) return 'poucos'
  return Number(valor) >= meta ? 'ok' : 'abaixo'
}
