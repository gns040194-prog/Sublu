// Projetos (apps) da Sublu que aparecem no painel.
// Para um app novo: copie o bloco, troque os dados e rode o "contrato do painel" (painel.sql) no Supabase dele.
// A "anon" é a chave PÚBLICA do Supabase (a mesma que já vai dentro do app) — nunca coloque a service_role aqui.
export const PROJETOS = [
  {
    id: 'poscredito',
    nome: 'Pós-Crédito',
    icone: '../poscredito.svg',
    iconePequeno: '../poscredito-pequeno.svg', // até 48 px
    app: 'https://poscredito.sublu.com.br',
    supabaseUrl: 'https://nkbhczojcednyzczbbkv.supabase.co',
    anon: 'sb_publishable_QzTc3OGt7LP0RhhESrdq9Q_jItgEj9o',
  },
]
