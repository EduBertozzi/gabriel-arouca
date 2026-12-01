/* =========================================================
   DADOS DO PORTFÓLIO: edite aqui
   Para trocar um vídeo do YouTube basta mudar o "id"
   (o código depois de watch?v= ou /shorts/ no link).
   ========================================================= */

// WhatsApp do botão flutuante. "numero" com DDI e DDD, só dígitos (ex.: "5511999998888").
// Vazio: o botão leva para a seção de Contato.
const whatsapp = {
  numero:"5573991059210",
  mensagem:"Oi, Gabriel! Vi seu portfólio e quero conversar sobre um projeto de vídeo.",
  balao:{titulo:"Oi! Tudo bem?", texto:"Tem um vídeo em mente? Me chama no WhatsApp."},
};

// Fotos da seção Sobre: duas por bloco de texto, na ordem (Quem sou, Processo, Formação).
// Em cada bloco, a primeira é a foto grande e a segunda é a pequena. "data" é a legenda acima da foto.
const fotosSobre = [
  {foto:"img/gabriel/ig-08.jpg", data:"Abr 2026"},
  {foto:"img/gabriel/ig-01.jpg", data:"Set 2026"},
  {foto:"img/gabriel-sobre.webp", data:"Ensaio"},
  {foto:"img/gabriel/ig-11.jpg", data:"2026"},
  {foto:"img/gabriel/ig-10.jpg", data:"Dez 2025"},
  {foto:"img/gabriel/ig-09.jpg", data:"No palco"},
];

// Grandes participações: uma linha logo depois da abertura.
// Convidadas ("id" = vídeo do YouTube que abre ao clicar) e clientes fixos ("link" = bloco deles em Trabalhos).
// "photo": retrato 3:4 (450×600) em img/participacoes/, só com a pessoa. "info" é a linha curta embaixo do nome.
// "credito" (opcional): para foto de licença livre, ex. credito:{autor:"...", licenca:"CC BY 3.0", url:"..."}; aparece embaixo da linha.
const participacoes = [
  {name:"Adam Mitch",      photo:"img/participacoes/adam-mitch.webp",      link:"#cliente-adam-mitch",    info:"2 mi no Instagram"},
  {name:"Blogueirinha",    photo:"img/participacoes/blogueirinha.webp",    id:"9pWC4b30EAc", info:"3 vídeos · 210 mil+"},
  {name:"Pabllo Vittar",   photo:"img/participacoes/pabllo-vittar.webp",   id:"NWixyuXV6Ho", info:"444 mil views"},
  {name:"Samara Checon",   photo:"img/participacoes/samara-checon.webp",   link:"#cliente-samara-checon", info:"485 mil no Instagram"},
  {name:"Ana Hickmann",    photo:"img/participacoes/ana-hickmann.webp",    id:"mGQjCTRIamc", info:"447 mil views"},
  {name:"Karen Bachini",   photo:"img/participacoes/karen-bachini.webp",   link:"#cliente-karen-bachini", info:"2,8 mi no YouTube"},
  {name:"Camila Coutinho", photo:"img/participacoes/camila-coutinho.webp", id:"DlGQk4jcbvQ", info:"44 mil views"},
];

// Favoritos: vídeos do Instagram mostrados no topo.
// "thumb" é a capa (arquivo na pasta img/).
// Vídeo ainda não postado: use "video" (arquivo na pasta video/) no lugar de "url" e ele toca no próprio site.
// Prévia no hover: se existir um arquivo com o mesmo nome terminando em "-previa.mp4" (trecho curto e leve), ele é usado; senão toca o vídeo inteiro.
const favoritos = [
  { url:"https://www.instagram.com/reel/Df-ZWaiIUY7/", thumb:"img/samara-natal.webp", title:"A Árvore de Natal Fashinista", sub:"Samara Checon · Natal 2026" },
  { url:"https://www.instagram.com/reel/DBAIUb9vKDq/", thumb:"img/fav-02.webp", title:"Burlesque no Halloween Sephora", sub:"Adam Mitch · 27 mil curtidas" },
  { video:"video/samara-filmes-de-natal-web.mp4", thumb:"img/samara-filmes-natal.webp", title:"Filmes de Natal para Maratonar", sub:"Samara Checon · Natal 2026" },
  { url:"https://www.instagram.com/reel/C1mpaKSu8Mj/", thumb:"img/fav-03.webp", title:"Ainda dá tempo?", sub:"Adam Mitch · 11 mil curtidas" },
];

// Influenciadores com quem trabalhei.
// "photo" é o arquivo na pasta img/ (deixe "" para mostrar as iniciais de "mono").
const influencers = [
  { name:"Karen Bachini", handle:"@karenbachini", photo:"img/karen-bachini.webp", mono:"KB",
    instagram:"https://www.instagram.com/karenbachini/",
    desc:"Pioneira do conteúdo de beleza no Brasil. Maquiagem, resenhas e dicas, e fundadora da marca própria Karen Bachini Beauty.",
    stats:[{n:"2,8 mi",l:"YouTube"},{n:"1,4 mi",l:"Instagram"}] },
  { name:"Adam Mitch", handle:"@adammitch", photo:"img/adam-mitch.webp", mono:"AM",
    instagram:"https://www.instagram.com/adammitch/",
    desc:"Referência em maquiagem e moda. Testes icônicos, resenhas de produtos e fragrâncias no formato “see now, buy now”.",
    stats:[{n:"460 mil",l:"YouTube"},{n:"2 mi",l:"Instagram"}] },
  { name:"Samara Checon", handle:"@samarachecon", photo:"img/samara-checon.webp", mono:"SC",
    instagram:"https://www.instagram.com/samarachecon/",
    desc:"Curadoria de escolhas: viagens, moda, beleza e cultura com repertório. Criadora da série DEEP, de análises que mudam como você escolhe.",
    stats:[{n:"485 mil",l:"Instagram"},{n:"8,9 mil",l:"Publicações"}] },
];

// Fotos de um ensaio na pasta img/ensaios/: nome-01.webp (grande) e nome-01-p.webp (prévia).
const ensaio = (nome, n) => Array.from({length:n}, (_, i) => {
  const b = `img/ensaios/${nome}-${String(i + 1).padStart(2, '0')}`;
  return {g:`${b}.webp`, p:`${b}-p.webp`};
});

// Vídeos por criador. "shortsChannel" mostra o botão "Ver no canal" / "Ver no Instagram" (deixe "" para esconder).
// Nos vídeos curtos: "id" = YouTube; "url" + "thumb" = Instagram; "video" + "thumb" = arquivo próprio que toca no site.
// Os primeiros 4 Shorts aparecem; os outros ficam no botão "Ver mais Shorts".
const clients = [
  { name:"Karen Bachini", role:"YouTube", shortsChannel:"",
    videos:[
      {id:"4FvhufM1K3s", tag:"YouTube", title:"Testando Produtos Baratinhos do Busca Busca"},
      {id:"qJEeTfBEqKA", tag:"YouTube", title:"Testando Produtos Novos"},
      {id:"O2uFmhOUZ4I", tag:"YouTube", title:"Hacks do TikTok: Dá Certo ou É Cilada?"},
    ],
    shorts:[
      {id:"RnvkUbh-PKo", title:"Oh My Blur da Ruby Rose"},
      {id:"LVGdxQzr5tE", title:"Paleta de Corretivo de 7 Reais"},
      {id:"5f2Njh4mNeI", title:"Sérum de Mamão da Max Love"},
      {id:"IsJK3aN7o78", title:"Máscara que Entrega Volume e é Baratinha"},
      {id:"QDG0pmk84Ps", title:"Testei a Base Viralizada Uodo"},
      {id:"_bQJT8VGtrM", title:"Iluminador no Bigode Chinês??"},
    ]},
  { name:"Adam Mitch", role:"YouTube", shortsChannel:"https://www.youtube.com/@AdamMitch/shorts",
    videos:[
      {id:"NWixyuXV6Ho", tag:"YouTube", title:"Maquia e Fala com Pabllo Vittar"},
      {id:"IDF3Lt4HEXs", tag:"YouTube", title:"Usei Errado o Pó Milionário Favorito da Karen"},
      {id:"NLy0ML6DQSo", tag:"YouTube", title:"Provando Comidas e Comprinhas pela Europa com Blogueirinha"},
      {id:"9pWC4b30EAc", tag:"YouTube", title:"Paramos a Disney Paris com Blogueirinha!!!"},
      {id:"0FTW5mOSogo", tag:"YouTube", title:"Oq Comprei na Europa?!"},
      {id:"2xhikow_ZIY", tag:"YouTube", title:"R$1748 nas Makes da Franciny Ehlke · super resenha"},
      {id:"N_ZFTdbPQ3g", tag:"YouTube", title:"Niina Secrets Neutrals: o bom, o ruim e o mais ou menos!"},
      {id:"ZiPSb9SEMLY", tag:"YouTube", title:"Bem Vindos ao Meu Novo Apartamento!"},
      {id:"DlGQk4jcbvQ", tag:"YouTube", title:"Maquia e Fala com Camila Coutinho"},
      {id:"mGQjCTRIamc", tag:"YouTube", title:"Maquia e Fala com Ana Hickmann"},
      {id:"6Ff8xnEVaV0", tag:"YouTube", title:"R$1400 na Sephora... O que Dá pra Comprar?!"},
      {id:"PdCyRF1aBVE", tag:"YouTube", title:"Maquiagem do Stranger Things? Testei Tudo!"},
      {id:"zHFhN73wK_Q", tag:"YouTube", title:"Reagindo à Blogueirinha Provando Comida sem Mim"},
      {id:"g1THObtEwPU", tag:"YouTube", title:"Comprei as Maquiagens da Tata Estaniecki"},
      {id:"P31qfABNvzg", tag:"YouTube", title:"Coleção Completa da BT Marble · super resenha"},
      {id:"4a7TOxcQWnQ", tag:"YouTube", title:"E a Coleção de Maquiagem da Bala 7Belo?!"},
      {id:"_PaWR1dNVNs", tag:"YouTube", title:"Caro vs. Barato: a Batalha dos Pós Rosa"},
      {id:"BOUvyrdWpjQ", tag:"YouTube", title:"Maquiagem pra Combinar com Meu Novo Cabelo"},
      {id:"i3U_mqqmuPA", tag:"YouTube", title:"Avalanche de Lançamentos da 25 de Março"},
      {id:"S0LHgqvQDeY", tag:"YouTube", title:"Testei as Novidades de Maquiagem Mais Pedidas"},
    ],
    shorts:[
      {id:"4iRkduSMJ70", title:"Meu Look Mais Lindo"},
      {id:"SWuzh8J2QAU", title:"Esse Perfume é uma Obra de Arte!"},
      {id:"kFRRwVyldLQ", title:"Batom de Mil Reais da Louis Vuitton"},
      {id:"jQPNczZL4dE", title:"Lançamentos Studio Fix · MAC"},
      {id:"LkmnFwASB4Q", title:"Qual?"},
      {id:"xCITvTYxbrI", title:"Obrigada Dior!"},
      {id:"K-H_IDVMMZw", title:"Glitter Obsessed · Bruna Tavares"},
      {id:"5AWxiw5jiOw", title:"Vocês Me Pagam, Meninas do TikTok Shop"},
      {id:"8JTfngSyRG0", title:"Testando Pó Colorido da Mari Maria"},
      {id:"RPfRXH9Kgn4", title:"GRWM"},
      {id:"8To8DoJgcgo", title:"Acho que Estou Apaixonada"},
      {id:"JoG19Jo2tiA", title:"Short · Adam Mitch"},
    ]},
  { name:"Samara Checon", role:"Instagram", shortsChannel:"https://www.instagram.com/samarachecon/",
    videos:[],
    shorts:[
      {url:"https://www.instagram.com/reel/Df-ZWaiIUY7/", thumb:"img/samara-natal.webp", title:"A Árvore de Natal Fashinista"},
      {video:"video/samara-filmes-de-natal-web.mp4", thumb:"img/samara-filmes-natal.webp", title:"Filmes de Natal para Maratonar"},
      {url:"https://www.instagram.com/reel/Ddok9L5o_Yt/", thumb:"img/samara-looks.webp", title:"Qual Look Mais Te Pegou?"},
      {url:"https://www.instagram.com/reel/Ddl_SnhIprn/", thumb:"img/samara-amaram.webp", title:"Quem Sair Assim Me Marca!"},
      {url:"https://www.instagram.com/reel/DdpPJvronNE/", thumb:"img/samara-unhas.webp", title:"A Batalha das Unhas"},
      {url:"https://www.instagram.com/reel/Ddrr6zdIp1W/", thumb:"img/samara-parte-trabalho.webp", title:"A Parte que Dá Trabalho"},
    ],
    // Ensaios de fotos: aparecem em "Fotografia" como montes de fotos que abrem no visualizador.
    // A primeira foto da lista é a capa. "url" (opcional) mostra o botão "Ver no Instagram".
    fotos:[
      {title:"Jaqueta Laço", sub:"Editorial de moda", fotos:ensaio("jaqueta-laco", 8)},
      {title:"Look Camisas", sub:"Editorial de moda", fotos:ensaio("look-camisas", 5)},
      {title:"Bastidores", sub:"Beleza e styling", fotos:ensaio("bastidores", 11)},
      {title:"The Rise of Red", sub:"Ensaio de Halloween", url:"https://www.instagram.com/p/DfDxh_DG6mq/", fotos:ensaio("rise-of-red", 11)},
    ]},
];

// Projetos autorais: um vídeo em destaque + os demais em grade.
const feature = {id:"X89Ewaanmh0", title:"If Nobody Cares | Official Music Video", sub:"Louis Nolasco · Direção, produção, gravação & edição"};
const autorais = [
  {id:"GoDb5Ptq83w", tag:"Live Performance", title:"Louis Nolasco | If Nobody Cares (Live)"},
  {id:"exWbVHdPd-c", tag:"Lyric Video", title:"Louis Nolasco | If Nobody Cares (Lyric)"},
];
