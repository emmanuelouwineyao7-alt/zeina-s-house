/**
 * Collection & Catalogue Logic
 * Boutique : ZEINA'S HOUSE
 */

// ==========================================================================
// 1. BASE DE DONNÉES DES PARFUMS
// ==========================================================================
const PERFUMES_DATA = [
  {
    id: 1,
    name: "Sauvage",
    brand: "Dior",
    family: "Fougère",
    size: "100ml",
    price: 95000,
    image: "../images/flacons/blue_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "Une composition d'une fraîcheur radicale, dictée par un nom qui sonne comme un manifeste. L'overdose de bergamote de Calabre se mêle au sillage boisé de l'ambroxan pour un sillage viril et noble.",
    notes: {
      top: "Bergamote de Calabre, Poivre",
      heart: "Lavande, Sichuan Poivre, Patchouli, Vétiver",
      base: "Ambroxan, Cèdre, Ladanum"
    }
  },
  {
    id: 2,
    name: "Bleu de Chanel",
    brand: "Chanel",
    family: "Boisé",
    size: "100ml",
    price: 105000,
    image: "../images/flacons/blue_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "L'éloge de la liberté masculine dans un boisé aromatique au sillage captivant. Une signature intemporelle dans un flacon d'un bleu profond et mystérieux.",
    notes: {
      top: "Pamplemousse, Citron, Menthe, Poivre rose",
      heart: "Gingembre, Noix de muscade, Jasmin",
      base: "Encens, Vétiver, Cèdre, Santal, Patchouli"
    }
  },
  {
    id: 3,
    name: "Libre",
    brand: "YSL",
    family: "Oriental",
    size: "90ml",
    price: 110000,
    image: "../images/flacons/pink_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "Le parfum d'une femme forte, audacieuse et libre d'expérimenter sa liberté sans limite. La tension entre la sensualité brûlante de la fleur d'oranger du Maroc et l'audace d'une lavande de France réinventée au féminin.",
    notes: {
      top: "Lavande, Mandarine, Cassis, Petit-grain",
      heart: "Lavande, Fleur d'oranger, Jasmin",
      base: "Vanille de Madagascar, Musc, Ambre gris, Cèdre"
    }
  },
  {
    id: 4,
    name: "La Nuit de L'Homme",
    brand: "YSL",
    family: "Boisé",
    size: "100ml",
    price: 85000,
    image: "../images/flacons/blue_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "Un parfum oriental frais, plein de tensions et de chocs olfactifs, où la fraîcheur de la cardamome et la force du cèdre rencontrent la sensualité de la coumarine.",
    notes: {
      top: "Cardamome",
      heart: "Bergamote, Cèdre de Virginie, Lavande",
      base: "Vétiver, Fève de tonka (Coumarine)"
    }
  },
  {
    id: 5,
    name: "Lost Cherry",
    brand: "Tom Ford",
    family: "Ambré",
    size: "50ml",
    price: 220000,
    image: "../images/flacons/gold_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Lost Cherry est un voyage corsé dans le autrefois interdit ; un parfum contrasté qui révèle une tentation séduisante de bonbons à l'extérieur et une chair douce à l'intérieur.",
    notes: {
      top: "Cerise noire, Amande amère, Liqueur de cerise",
      heart: "Griotte, Prune, Rose de Turquie, Jasmin Sambac",
      base: "Fève de tonka, Vanille, Cannelle, Benjoin, Santal, Cèdre, Clou de girofle"
    }
  },
  {
    id: 6,
    name: "Oud Wood",
    brand: "Tom Ford",
    family: "Boisé",
    size: "100ml",
    price: 240000,
    image: "../images/flacons/black_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "L'un des ingrédients les plus rares, précieux et chers de l'arsenal d'un parfumeur, le bois d'oud, est souvent brûlé dans les temples enveloppés d'encens du Bhoutan. Le bois de rose exotique et la cardamome cèdent la place à un mélange fumé de bois d'oud rare, de bois de santal et de vétiver.",
    notes: {
      top: "Palissandre du Brésil, Cardamome, Poivre du Sichuan",
      heart: "Bois d'oud, Santal, Vétiver",
      base: "Fève de tonka, Vanille, Ambre"
    }
  },
  {
    id: 7,
    name: "Khamrah",
    brand: "Lattafa",
    family: "Ambré",
    size: "100ml",
    price: 25000,
    image: "../images/flacons/gold_bottle.png",
    tag: "oriental",
    tagLabel: "Orient",
    description: "Khamrah est un parfum gourmand chaud et luxueux associant des épices précieuses, la douceur des dates et la chaleur boisée de la praline. Une fragrance d'Orient ultra-populaire et addictive.",
    notes: {
      top: "Cannelle, Noix de muscade, Bergamote",
      heart: "Dates, Praliné, Tubéreuse, Mahonial",
      base: "Vanille, Fève de tonka, Myrrhe, Bois d'ambre, Akigalawood"
    }
  },
  {
    id: 8,
    name: "Asad",
    brand: "Lattafa",
    family: "Ambré",
    size: "100ml",
    price: 22000,
    image: "../images/flacons/black_bottle.png",
    tag: "oriental",
    tagLabel: "Orient",
    description: "Lattafa Asad est une fragrance masculine intense et poivrée qui s'ouvre sur des notes piquantes et boisées, évoluant vers un cœur chaleureux de patchouli et une finale douce et vanillée.",
    notes: {
      top: "Poivre noir, Ananas, Tabac",
      heart: "Café, Patchouli, Iris",
      base: "Vanille, Ambre, Benjoin, Bois secs, Ciste"
    }
  },
  {
    id: 9,
    name: "Club de Nuit Intense Man",
    brand: "Armaf",
    family: "Boisé",
    size: "105ml",
    price: 30000,
    image: "../images/flacons/blue_bottle.png",
    tag: "oriental",
    tagLabel: "Orient",
    description: "Un sillage provocant et puissant pour homme, célèbre dans le monde entier pour son ouverture hespéridée fruitée vibrante et son cœur fumé de bouleau se terminant par un musc sophistiqué.",
    notes: {
      top: "Citron, Ananas, Bergamote, Cassis, Pomme",
      heart: "Bouleau, Jasmin, Rose",
      base: "Musc, Ambre gris, Patchouli, Vanille"
    }
  },
  {
    id: 10,
    name: "Aventus",
    brand: "Creed",
    family: "Chypré",
    size: "100ml",
    price: 260000,
    image: "../images/flacons/blue_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Le parfum exceptionnel Aventus s'inspire de la vie dramatique d'un empereur historique qui mena la guerre, la paix et la romance avec une égale magnitude. C'est l'essence masculine par excellence.",
    notes: {
      top: "Ananas, Bergamote, Cassis, Pomme",
      heart: "Bouleau, Patchouli, Jasmin du Maroc, Rose",
      base: "Musc, Mousse de chêne, Ambre gris, Vanille"
    }
  },
  {
    id: 11,
    name: "Baccarat Rouge 540",
    brand: "Maison Francis Kurkdjian",
    family: "Ambré",
    size: "70ml",
    price: 230000,
    image: "../images/flacons/gold_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Une alchimie poétique où les notes aériennes de jasmin et l'éclat du safran se mêlent aux facettes minérales de l'ambre gris et aux tonalités boisées du cèdre fraîchement coupé. Un parfum signature reconnaissable entre mille.",
    notes: {
      top: "Safran, Jasmin",
      heart: "Bois d'ambre, Ambre gris",
      base: "Résine de sapin, Cèdre"
    }
  },
  {
    id: 12,
    name: "Delina",
    brand: "Parfums de Marly",
    family: "Floral",
    size: "75ml",
    price: 195000,
    image: "../images/flacons/pink_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Un bouquet floral sculpté autour de la rose turque, sensuel et moderne. Une fragrance habillée de litchi doux, de pivoine fraîche et enveloppée de vanille chaleureuse pour une tenue exceptionnelle.",
    notes: {
      top: "Litchi, Rhubarbe, Bergamote, Noix de muscade",
      heart: "Rose de Turquie, Pivoine, Pétalia, Vanille",
      base: "Cachemire, Musc, Vétiver, Encens"
    }
  },
  {
    id: 13,
    name: "Y Eau de Parfum",
    brand: "YSL",
    family: "Fougère",
    size: "100ml",
    price: 90000,
    image: "../images/flacons/blue_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "Un parfum masculin sombre et clair, incarnant l'esprit d'accomplissement de la génération Y. La sauge et le géranium s'associent aux bois d'ambre sensuels pour créer une intensité mémorable.",
    notes: {
      top: "Pomme, Gingembre, Bergamote",
      heart: "Sauge, Baies de genévrier, Géranium",
      base: "Bois d'ambre, Fève de tonka, Cèdre, Vétiver, Encens"
    }
  },
  {
    id: 14,
    name: "Coco Mademoiselle",
    brand: "Chanel",
    family: "Chypré",
    size: "100ml",
    price: 115000,
    image: "../images/flacons/pink_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "L'essence d'une femme libre et audacieuse. Un chypré floral au caractère affirmé et d'une fraîcheur étonnante, rappelant le sillage d'une Parisienne rebelle et chic.",
    notes: {
      top: "Orange, Mandarine, Bergamote, Fleur d'oranger",
      heart: "Rose de Turquie, Jasmin, Mimosa, Ylang-ylang",
      base: "Patchouli, Musc blanc, Vanille, Vétiver, Tonka"
    }
  },
  {
    id: 15,
    name: "J'adore",
    brand: "Dior",
    family: "Floral",
    size: "100ml",
    price: 100000,
    image: "../images/flacons/pink_bottle.png",
    tag: "luxury",
    tagLabel: "Luxe",
    description: "L'ode aux femmes, à leur audace, à leur beauté. Un grand floral féminin de la Maison Dior, associant les plus belles fleurs des quatre coins du monde dans un bouquet harmonieux.",
    notes: {
      top: "Poire, Melon, Magnolia, Pêche, Mandarine",
      heart: "Jasmin, Tubéreuse, Rose, Orchidée, Prune, Violette",
      base: "Musc, Vanille, Mûre, Cèdre"
    }
  },
  {
    id: 16,
    name: "Interlude Man",
    brand: "Amouage",
    family: "Oriental",
    size: "100ml",
    price: 210000,
    image: "../images/flacons/black_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Inspiré par le chaos et le désordre, ce parfum oriental boisé et épicé masque un moment d'harmonie intime en son cœur. Célèbre pour son sillage de résines fumées extrêmement puissant et tenace.",
    notes: {
      top: "Origan, Piment, Bergamote",
      heart: "Encens, Opoponax, Ambre, Ciste",
      base: "Cuir, Oud, Patchouli, Santal"
    }
  },
  {
    id: 17,
    name: "Yara",
    brand: "Lattafa",
    family: "Floral",
    size: "100ml",
    price: 23000,
    image: "../images/flacons/pink_bottle.png",
    tag: "oriental",
    tagLabel: "Orient",
    description: "Yara est un parfum féminin ultra-populaire, doux, crémeux et fruité. Il évoque des notes de barbe à papa vanillée et de fruits tropicaux lactés, idéal pour les amatrices de senteurs sucrées.",
    notes: {
      top: "Héliotrope, Mandarine, Orchidée",
      heart: "Accord gourmand, Fruits tropicaux",
      base: "Vanille, Musc, Santal"
    }
  },
  {
    id: 18,
    name: "Fakhar Black",
    brand: "Lattafa",
    family: "Fougère",
    size: "100ml",
    price: 22000,
    image: "../images/flacons/blue_bottle.png",
    tag: "oriental",
    tagLabel: "Orient",
    description: "Fakhar Black capture l'élégance masculine avec une fraîcheur aromatique hespéridée s'ouvrant sur des notes juteuses de pomme, complétées par un cœur lavande sophistiqué et un sillage chaud de fève tonka.",
    notes: {
      top: "Pomme, Gingembre, Bergamote",
      heart: "Lavande, Sauge, Géranium, Fleur d'oranger",
      base: "Fève de tonka, Ambre, Cèdre, Patchouli"
    }
  },
  {
    id: 19,
    name: "Gris Dior",
    brand: "Dior",
    family: "Floral",
    size: "125ml",
    price: 195000,
    image: "../images/flacons/pink_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Gris Dior est l'écriture olfactive du gris couture emblématique de la Maison Dior. Une fragrance mixte chyprée-florale subtile et mystérieuse qui fusionne la fraîcheur hespéridée avec une mousse boisée humide.",
    notes: {
      top: "Bergamote, Pamplemousse",
      heart: "Rose de Grasse, Jasmin Sambac",
      base: "Mousse de chêne, Patchouli, Ambre, Musc blanc"
    }
  },
  {
    id: 20,
    name: "Angels' Share",
    brand: "Kilian Paris",
    family: "Ambré",
    size: "50ml",
    price: 185000,
    image: "../images/flacons/gold_bottle.png",
    tag: "niche",
    tagLabel: "Niche",
    description: "Inspiré de l'héritage de la famille Hennessy en matière de cognac, Angels' Share contient de l'essence de cognac véritable, de la cannelle, de la fève tonka et du bois de chêne pour une expérience liquoreuse, sucrée et boisée sans précédent.",
    notes: {
      top: "Cognac",
      heart: "Cannelle, Fève de tonka, Bois de chêne",
      base: "Vanille, Praliné, Santal"
    }
  }
];

// ==========================================================================
// 2. INITIALISATION ET GESTION DES FILTRES
// ==========================================================================
let currentFilters = {
  search: '',
  brand: 'all',
  family: 'all',
  sort: 'default'
};

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const productsGrid = document.getElementById('products-grid');
  const resultsCount = document.getElementById('results-count');
  const searchInput = document.getElementById('search-input');
  const brandSelect = document.getElementById('brand-select');
  const sortSelect = document.getElementById('sort-select');
  const familyTags = document.querySelectorAll('.tag-chip');
  const modal = document.getElementById('product-modal');
  const closeModalBtn = document.getElementById('close-modal');

  // Populate brand dropdown dynamically
  const populateBrands = () => {
    const brands = [...new Set(PERFUMES_DATA.map(p => p.brand))].sort();
    brands.forEach(brand => {
      const option = document.createElement('option');
      option.value = brand;
      option.textContent = brand;
      brandSelect.appendChild(option);
    });
  };

  // Format Price helper
  const formatPrice = (price) => {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  // Render Perfumes in Grid
  const renderPerfumes = (perfumes) => {
    productsGrid.innerHTML = '';
    
    if (perfumes.length === 0) {
      productsGrid.innerHTML = `
        <div class="no-results animate-fade">
          <p>Aucun parfum ne correspond à vos critères de recherche.</p>
          <button class="btn btn-outline" id="reset-filters-btn">Réinitialiser les filtres</button>
        </div>
      `;
      // Bind event to reset button
      document.getElementById('reset-filters-btn').addEventListener('click', resetAllFilters);
      resultsCount.textContent = "0 produit trouvé";
      return;
    }

    resultsCount.textContent = `${perfumes.length} ${perfumes.length > 1 ? 'produits trouvés' : 'produit trouvé'}`;

    perfumes.forEach(p => {
      const formattedPrice = formatPrice(p.price);
      const article = document.createElement('article');
      article.className = 'product-card';
      
      // Determine tag class
      let tagClass = 'tag-luxury';
      if (p.tag === 'niche') tagClass = 'tag-niche';
      if (p.tag === 'oriental') tagClass = 'tag-oriental';
      
      const tagHTML = p.tag ? `<span class="product-tag ${tagClass}">${p.tagLabel}</span>` : '';

      article.innerHTML = `
        <div class="product-image-wrapper">
          <img src="${p.image}" alt="Flacon ${p.name} de ${p.brand}" class="product-img" loading="lazy">
          ${tagHTML}
        </div>
        <div class="product-details">
          <div class="product-meta">
            <span class="product-brand">${p.brand}</span>
            <span class="product-size">${p.size}</span>
          </div>
          <h3 class="product-name">${p.name}</h3>
          <p class="product-family">${p.family}</p>
          <div class="product-bottom">
            <div class="product-price">${formattedPrice} FCFA</div>
            <div class="product-actions">
              <button class="btn-card-detail" data-id="${p.id}">
                Détail
              </button>
              <a href="${getWhatsAppProductLink(p.name, p.brand, formattedPrice)}" target="_blank" rel="noopener noreferrer" class="btn-card-whatsapp">
                <svg viewBox="0 0 448 512" fill="currentColor"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>
                Acheter
              </a>
            </div>
          </div>
        </div>
      `;
      productsGrid.appendChild(article);
    });

    // Rebind detail buttons click
    const detailButtons = productsGrid.querySelectorAll('.btn-card-detail');
    detailButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.getAttribute('data-id'));
        openProductModal(id);
      });
    });
  };

  // Filter & Sort Logic
  const filterAndSortPerfumes = () => {
    let filtered = [...PERFUMES_DATA];

    // 1. Text Search (Matches brand, name, olfactory family, description, notes)
    if (currentFilters.search) {
      const term = currentFilters.search.toLowerCase().trim();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.family.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.notes.top.toLowerCase().includes(term) ||
        p.notes.heart.toLowerCase().includes(term) ||
        p.notes.base.toLowerCase().includes(term)
      );
    }

    // 2. Brand Filter
    if (currentFilters.brand !== 'all') {
      filtered = filtered.filter(p => p.brand === currentFilters.brand);
    }

    // 3. Olfactory Family Filter
    if (currentFilters.family !== 'all') {
      filtered = filtered.filter(p => p.family === currentFilters.family);
    }

    // 4. Sorting
    if (currentFilters.sort === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (currentFilters.sort === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    }

    renderPerfumes(filtered);
  };

  // Reset Filters
  const resetAllFilters = () => {
    currentFilters = {
      search: '',
      brand: 'all',
      family: 'all',
      sort: 'default'
    };
    
    searchInput.value = '';
    brandSelect.value = 'all';
    sortSelect.value = 'default';
    
    familyTags.forEach(tag => {
      if (tag.getAttribute('data-family') === 'all') {
        tag.classList.add('active');
      } else {
        tag.classList.remove('active');
      }
    });

    filterAndSortPerfumes();
  };

  // ==========================================================================
  // EVENT LISTENERS FOR FILTERS
  // ==========================================================================
  searchInput.addEventListener('input', (e) => {
    currentFilters.search = e.target.value;
    filterAndSortPerfumes();
  });

  brandSelect.addEventListener('change', (e) => {
    currentFilters.brand = e.target.value;
    filterAndSortPerfumes();
  });

  sortSelect.addEventListener('change', (e) => {
    currentFilters.sort = e.target.value;
    filterAndSortPerfumes();
  });

  // Family Chips Event Binding
  familyTags.forEach(tag => {
    tag.addEventListener('click', (e) => {
      familyTags.forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      
      currentFilters.family = e.target.getAttribute('data-family');
      filterAndSortPerfumes();
    });
  });

  // ==========================================================================
  // 3. MODALE DÉTAIL PRODUIT
  // ==========================================================================
  const openProductModal = (id) => {
    const p = PERFUMES_DATA.find(item => item.id === id);
    if (!p) return;

    const modalBody = document.getElementById('modal-body-content');
    const formattedPrice = formatPrice(p.price);
    const waLink = getWhatsAppProductLink(p.name, p.brand, formattedPrice);

    modalBody.innerHTML = `
      <div class="modal-grid">
        <div class="modal-image-col">
          <img src="${p.image}" alt="Flacon ${p.name}">
        </div>
        <div class="modal-info-col">
          <span class="modal-brand">${p.brand}</span>
          <h2 class="modal-name">${p.name}</h2>
          <div class="modal-family-size">
            <span class="modal-family-tag">${p.family}</span>
            <span class="modal-size-tag">${p.size}</span>
          </div>
          <div class="modal-price">${formattedPrice} FCFA</div>
          <p class="modal-description">${p.description}</p>
          
          <div class="modal-notes-section">
            <h4>Notes Olfactives</h4>
            <div class="notes-timeline">
              <div class="note-item">
                <span class="note-type">Tête</span>
                <span class="note-val">${p.notes.top}</span>
              </div>
              <div class="note-item">
                <span class="note-type">Cœur</span>
                <span class="note-val">${p.notes.heart}</span>
              </div>
              <div class="note-item">
                <span class="note-type">Fond</span>
                <span class="note-val">${p.notes.base}</span>
              </div>
            </div>
          </div>
          
          <div class="modal-actions-row">
            <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
              <svg viewBox="0 0 448 512" fill="currentColor"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>
              Commander sur WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Stop background scrolling
  };

  const closeModal = () => {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Restore background scrolling
    
    // Clean URL query params without refreshing page
    const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.pushState({ path: cleanUrl }, '', cleanUrl);
  };

  closeModalBtn.addEventListener('click', closeModal);
  
  // Close modal on click outside content
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // ==========================================================================
  // 4. URL PARSER (Open modal if redirected from Homepage favorite)
  // ==========================================================================
  const checkUrlParams = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const idParam = urlParams.get('id');
    if (idParam) {
      const perfumeId = parseInt(idParam);
      openProductModal(perfumeId);
    }
  };

  // ==========================================================================
  // EXECUTION INITIALE
  // ==========================================================================
  populateBrands();
  filterAndSortPerfumes();
  checkUrlParams();
});
