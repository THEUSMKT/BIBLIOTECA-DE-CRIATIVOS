/* =========================================================================
   BIBLIOTECA DE CRIATIVOS · ARQUIVO DE DADOS
   -------------------------------------------------------------------------
   Este é o ÚNICO arquivo que precisa mudar para a biblioteca crescer.

   1) PROJETOS  → cada projeto vira uma aba na biblioteca.
                  Para renomear o "Projeto novo", troque só o campo "nome".
   2) ESSENCIA  → a sua essência. Ela aparece no topo do Professor e serve
                  de base para toda copy nova.
   3) CRIATIVOS → cada gravação de tela analisada vira um item da lista.
                  Copie o MODELO lá embaixo, cole dentro de "criativos: [ ]"
                  e preencha. O vídeo vai na pasta /videos.
   ========================================================================= */

window.BIBLIOTECA = {

  projetos: [
    {
      id: "pequenos-negocios",
      nome: "Divulgação de pequenos negócios",
      descricao: "Criativos de referência para divulgar comércios e prestadores de serviço locais.",
      cor: "#00e5ff"
    },
    {
      id: "projeto-novo",
      nome: "Projeto novo",            // ← troque pelo nome real quando quiser
      descricao: "Referências do projeto novo (gravações do meio da semana).",
      cor: "#b26bff"
    }
  ],

  essencia: {
    // Preencha com as suas palavras. Enquanto estiver vazio, a página mostra "a definir".
    quem_sou: "",          // ex.: "Gestor de tráfego que fala a língua do pequeno empresário"
    tom_de_voz: "",        // ex.: "direto, parceiro, sem enrolação"
    bordoes: [],           // ex.: ["Bora vender?", "Sem mágica, com método"]
    valores: [],           // ex.: ["resultado que dá pra medir", "transparência"]
    o_que_nunca_faco: []   // ex.: ["prometer milagre", "copy genérica"]
  },

  criativos: [
    /* -------------------------------------------------------------------
       MODELO (apague as barras e asteriscos para ativar, ou copie e cole)
       -------------------------------------------------------------------
    {
      id: "pn-001",                         // único, curto, sem espaço
      projeto: "pequenos-negocios",         // id de um projeto lá de cima
      titulo: "Dono mostrando o antes e depois",
      video: "videos/pn-001.mp4",           // arquivo na pasta /videos OU link do YouTube
      data: "2026-12-13",
      formato: "Reels 9:16 · 25s",
      nicho: "Barbearia",
      outros_nichos: ["Estética", "Lava-jato", "Pet shop"],
      gancho: "O que aparece/é dito nos 3 primeiros segundos",
      estrutura: ["Gancho", "Problema", "Virada", "Prova", "Chamada"],
      por_que_funciona: "Explicação curta do gatilho principal",
      o_que_reaproveitar: ["Corte rápido no 2º segundo", "Texto na tela grande"],
      copy_essencia: "A copy nova, já com a sua essência, pronta para gravar.",
      ideias: ["Variação 1", "Variação 2"],
      tags: ["antes e depois", "prova social"]
    },
    ------------------------------------------------------------------- */
  ]
};
