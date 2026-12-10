(function () {
  'use strict';
  const ZH = window.ZH;
  const { icon } = ZH;
  const { getProducts } = ZH.store;
  const { productCardHtml } = ZH.components;

/** Page Collection : recherche, filtres, tri et modale produit. */


const collectionState = {
  search: '',
  brand: 'all',
  family: 'all',
  sort: 'default',
}

function getBrands() {
  return [...new Set(getProducts().map((perfume) => perfume.brand))].sort((a, b) => a.localeCompare(b))
}

function getFilteredProducts() {
  const term = collectionState.search.toLowerCase().trim()

  let result = getProducts().filter((perfume) => {
    if (collectionState.brand !== 'all' && perfume.brand !== collectionState.brand) return false
    if (collectionState.family !== 'all' && perfume.family !== collectionState.family) return false
    if (!term) return true

    return [perfume.name, perfume.brand, perfume.family, perfume.description]
      .some((field) => String(field).toLowerCase().includes(term))
  })

  if (collectionState.sort === 'price-asc') result = [...result].sort((a, b) => a.price - b.price)
  if (collectionState.sort === 'price-desc') result = [...result].sort((a, b) => b.price - a.price)

  return result
}

function setupCollectionPage() {
  const search = document.getElementById('search-input')
  const brand = document.getElementById('brand-select')
  const sort = document.getElementById('sort-select')
  search.value = collectionState.search
  brand.innerHTML = '<option value="all">Toutes les marques</option>'
  getBrands().forEach((item) => {
    const option = document.createElement('option')
    option.value = item
    option.textContent = item
    brand.appendChild(option)
  })
  brand.value = collectionState.brand
  sort.value = collectionState.sort
  document.getElementById('collection-search-icon').innerHTML = icon('search', 'search-icon')
  document.querySelectorAll('.tag-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.family === collectionState.family)
  })
}

function mountCollection() {
  refreshGrid()
}

function refreshGrid() {
  const grid = document.getElementById('products-grid')
  const count = document.getElementById('results-count')
  if (!grid || !count) return

  const products = getFilteredProducts()
  count.textContent = `${products.length} ${products.length > 1 ? 'produits trouvés' : 'produit trouvé'}`

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results animate-fade">
        <p>Aucun parfum ne correspond à vos critères de recherche.</p>
        <button type="button" class="btn btn-outline" data-action="reset-filters">Réinitialiser les filtres</button>
      </div>
    `
    return
  }

  grid.innerHTML = products
    .map((perfume) => productCardHtml(perfume, { detailButton: true }))
    .join('')
}

function resetAllFilters() {
  collectionState.search = ''
  collectionState.brand = 'all'
  collectionState.family = 'all'
  collectionState.sort = 'default'

  const search = document.getElementById('search-input')
  const brand = document.getElementById('brand-select')
  const sort = document.getElementById('sort-select')
  if (search) search.value = ''
  if (brand) brand.value = 'all'
  if (sort) sort.value = 'default'

  document.querySelectorAll('.tag-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.family === 'all')
  })

  refreshGrid()
}

function handleCollectionClick(target) {
  const action = target.dataset.action

  if (action === 'open-product') {
    window.location.hash = `#detail-${target.dataset.id}`
    return true
  }

  if (action === 'set-family') {
    collectionState.family = target.dataset.family || 'all'
    document.querySelectorAll('.tag-chip').forEach((chip) => {
      chip.classList.toggle('active', chip === target)
    })
    refreshGrid()
    return true
  }

  if (action === 'reset-filters') {
    resetAllFilters()
    return true
  }

  return false
}

function handleCollectionInput(target) {
  if (target.id !== 'search-input') return false
  collectionState.search = target.value
  refreshGrid()
  return true
}

function handleCollectionChange(target) {
  if (target.id === 'brand-select') {
    collectionState.brand = target.value
  } else if (target.id === 'sort-select') {
    collectionState.sort = target.value
  } else {
    return false
  }

  refreshGrid()
  return true
}

  ZH.registerPage({
    render: setupCollectionPage,
    mount() { mountCollection(); },
    handleClick: handleCollectionClick,
    handleInput: handleCollectionInput,
    handleChange: handleCollectionChange,
  });
})();
