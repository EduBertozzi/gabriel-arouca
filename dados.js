/* =========================================================
   DADOS DO PORTFÓLIO — edite aqui
   Para trocar um vídeo do YouTube basta mudar o "id"
   (o código depois de watch?v= ou /shorts/ no link).
   ========================================================= */

// Favoritos — vídeos do Instagram mostrados no topo.
// "thumb" é a capa (arquivo na pasta img/).
const favoritos = [
  { url:"https://www.instagram.com/reel/DDstr2MpzZy/", thumb:"img/fav-01.webp", title:"A Oficina da Adam no TikTok Awards", sub:"Adam Mitch · 38 mil curtidas" },
  { url:"https://www.instagram.com/reel/DBAIUb9vKDq/", thumb:"img/fav-02.webp", title:"Burlesque no Halloween Sephora", sub:"Adam Mitch · 27 mil curtidas" },
  { url:"https://www.instagram.com/reel/C1mpaKSu8Mj/", thumb:"img/fav-03.webp", title:"Ainda dá tempo?", sub:"Adam Mitch · 11 mil curtidas" },
];

// Influenciadores com quem trabalhei.
// "photo" é o arquivo na pasta img/ (deixe "" para mostrar as iniciais de "mono").
const influencers = [
  { name:"Karen Bachini", handle:"@karenbachini", photo:"img/karen-bachini.webp", mono:"KB",
    instagram:"https://www.instagram.com/karenbachini/",
    desc:"Pioneira do conteúdo de beleza no Brasil. Maquiagem, resenhas e dicas — e fundadora da marca própria Karen Bachini Beauty.",
    stats:[{n:"2,8 mi",l:"YouTube"},{n:"1,4 mi",l:"Instagram"}] },
  { name:"Adam Mitch", handle:"@adammitch", photo:"img/adam-mitch.webp", mono:"AM",
    instagram:"https://www.instagram.com/adammitch/",
    desc:"Referência em maquiagem e moda. Testes icônicos, resenhas de produtos e fragrâncias no formato “see now, buy now”.",
    stats:[{n:"460 mil",l:"YouTube"},{n:"2 mi",l:"Instagram"}] },
];

// Vídeos do YouTube por criador. "shortsChannel" mostra o botão "Ver no canal" (deixe "" para esconder).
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
];

// Projetos autorais: um vídeo em destaque + os demais em grade.
const feature = {id:"X89Ewaanmh0", title:"If Nobody Cares — Official Music Video", sub:"Louis Nolasco · Direção, produção, gravação & edição"};
const autorais = [
  {id:"GoDb5Ptq83w", tag:"Live Performance", title:"Louis Nolasco — If Nobody Cares (Live)"},
  {id:"exWbVHdPd-c", tag:"Lyric Video", title:"Louis Nolasco — If Nobody Cares (Lyric)"},
];
