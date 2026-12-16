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
    // Links de divulgação (página Divulgação): um por rede. id = o que vai no ?de= do link (minúsculas, números e hífen).
    // Para pôr ou tirar uma rede, mude só esta lista. Não troque o id de uma rede já usada (a contagem é pelo id).
    redes: [
      { id: 'instagram', nome: 'Instagram' },
      { id: 'facebook', nome: 'Facebook' },
      { id: 'tiktok', nome: 'TikTok' },
      { id: 'whatsapp', nome: 'WhatsApp' },
    ],
  },
]
